// ============================================================
// Popp! · Lógica del juego
// Estados: idle → playing ⇄ paused → levelComplete / gameOver
// ============================================================

import {
  W, H, SIZES, PLAYER, DIFFICULTIES, MAX_BALLS,
  COMBO_WINDOW, COMBO_MAX_MULT, LEVEL_TIME_TARGET, WEAPONS, POWERUPS,
  resolveBackground,
} from './config.js';
import { Ball, Harpoon, PowerUp, FloatingText, spawnBurst } from './entities.js';
import { getLevel, levelNumberFor, loopFor } from './levels.js';
import { loadHighScore, saveHighScore } from './storage.js';
import { buzz } from './haptics.js';

const BALL_TINT = {
  neon: ['#a06cff', '#2de2e6', '#ff9f1c', '#ff2e88'],
  retro: ['#37d6c4', '#8ee36a', '#ffb000', '#ff5e5b'],
};

const POWERUP_TINT = {
  gem: '#2de2e6',
  clock: '#8bd8ff',
  dynamite: '#ff8c69',
  shield: '#4ade80',
  oneup: '#ff2e88',
  double: '#ffb000',
  anchor: '#a06cff',
  laser: '#ff2e88',
};

const SIZE_INDEX = { S: 0, M: 1, L: 2, XL: 3 };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Game {
  constructor({ renderer, input, audio, settings, onEvent = () => {} }) {
    this.renderer = renderer;
    this.input = input;
    this.audio = audio;
    this.settings = settings;
    this.onEvent = onEvent;

    this.state = 'idle';
    this.balls = [];
    this.harpoons = [];
    this.powerUps = [];
    this.particles = [];
    this.texts = [];
    this.platforms = [];

    this.player = this._makePlayer();

    this.score = 0;
    this.highScore = loadHighScore();
    this.lives = 3;
    this.levelIndex = 0;
    this.levelStartScore = 0;
    this.levelStartPops = 0;
    this.pops = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.freezeTime = 0;
    this.weapon = { type: 'simple', timeLeft: Infinity };
    this.fireCooldown = 0;
    this.clearDelay = 0;
    this.elapsed = 0;
    this.shake = 0;
    this.difficulty = DIFFICULTIES.normal;
    this._intensity = -1;
  }

  // ----------------------------------------------------------
  // Configuración de partida
  // ----------------------------------------------------------
  get theme() { return this.settings.theme; }

  get backgroundId() {
    return resolveBackground(this.settings.background, levelNumberFor(this.levelIndex));
  }

  _makePlayer() {
    return {
      x: W / 2,
      y: H - PLAYER.bottomOffset - PLAYER.h,
      w: PLAYER.w,
      h: PLAYER.h,
      shield: false,
      invuln: 0,
      moveDir: 0,
      recoil: 0,
    };
  }

  startRun() {
    this.difficulty = DIFFICULTIES[this.settings.difficulty] || DIFFICULTIES.normal;
    this.score = 0;
    this.pops = 0;
    this.lives = this.difficulty.lives;
    this.levelIndex = 0;
    this.startLevel(0);
  }

  startLevel(index) {
    const level = getLevel(index);
    const loop = loopFor(index);
    const speedScale = level.speed * this.difficulty.ballSpeed * (1 + loop * 0.12);

    this.levelIndex = index;
    this.levelStartScore = this.score;
    this.levelStartPops = this.pops;
    this.platforms = level.platforms.map((p) => ({
      ...p,
      maxHp: p.hp || 1,
      dead: false,
    }));
    this.balls = level.balls.map((b) => {
      const size = SIZE_INDEX[b.size] ?? 1;
      const type = b.type || 'normal';
      const typeBoost = type === 'fast' ? 1.32 : 1;
      const minSpeed = 240 * speedScale;
      let vx = (b.vx || 140) * speedScale * typeBoost;
      let vy = (b.vy || 20) * speedScale;
      if (Math.hypot(vx, vy) < minSpeed) {
        const k = minSpeed / Math.max(1, Math.hypot(vx, vy));
        vx *= k; vy *= k;
      }
      return new Ball({ x: b.x, y: b.y, size, type, vx, vy });
    });

    this.harpoons = [];
    this.powerUps = [];
    this.particles = [];
    this.texts = [];
    this.player = this._makePlayer();
    this.player.invuln = 1.1;
    this.weapon = { type: 'simple', timeLeft: Infinity };
    this.combo = 0;
    this.comboTimer = 0;
    this.freezeTime = 0;
    this.fireCooldown = 0;
    this.clearDelay = 0;
    this.elapsed = 0;
    this.shake = 0;
    this._intensity = -1;

    this.state = 'playing';
    this.audio.setIntensity(0);
    this.audio.startMusic();
    this.onEvent('levelStart', { level: levelNumberFor(index), loop, name: level.name });
  }

  nextLevel() {
    this.startLevel(this.levelIndex + 1);
  }

  retryLevel() {
    this.score = this.levelStartScore;
    this.pops = this.levelStartPops;
    this.lives = this.difficulty.lives;
    this.startLevel(this.levelIndex);
  }

  /** Reinicia el nivel en curso sin tocar vidas (desde pausa). */
  restartLevel() {
    this.score = this.levelStartScore;
    this.pops = this.levelStartPops;
    this.startLevel(this.levelIndex);
  }

  get levelDisplay() { return this.levelIndex + 1; }
  get levelName() { return getLevel(this.levelIndex).name; }

  newGame() {
    this.startRun();
  }

  quitToMenu() {
    this.state = 'idle';
    this.audio.stopMusic();
    this.input.reset();
    this.onEvent('quit');
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.audio.stopMusic();
    this.input.reset();
    this.onEvent('pause');
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.audio.startMusic();
    this.onEvent('resume');
  }

  togglePause() {
    if (this.state === 'playing') this.pause();
    else if (this.state === 'paused') this.resume();
  }

  // ----------------------------------------------------------
  // Bucle de actualización
  // ----------------------------------------------------------
  update(dt) {
    if (this.state !== 'playing') return;
    this.elapsed += dt;

    // Temporizadores
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.weapon.timeLeft !== Infinity) {
      this.weapon.timeLeft -= dt;
      if (this.weapon.timeLeft <= 0) this.weapon = { type: 'simple', timeLeft: Infinity };
    }
    if (this.freezeTime > 0) this.freezeTime = Math.max(0, this.freezeTime - dt);
    this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    if (this.player.invuln > 0) this.player.invuln -= dt;
    if (this.player.recoil > 0) this.player.recoil -= dt;
    this.shake = Math.max(0, this.shake - dt * 46);

    // Jugador: teclado/botones o arrastre del dedo sobre el campo
    let dir = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
    if (dir === 0 && this.input.dragX != null) {
      const delta = this.input.dragX - this.player.x;
      if (Math.abs(delta) > 5) dir = Math.max(-1, Math.min(1, delta / 55));
    }
    if (dir !== 0) {
      this.player.x = clamp(
        this.player.x + dir * PLAYER.speed * dt,
        PLAYER.w / 2 + 10,
        W - PLAYER.w / 2 - 10,
      );
    }
    this.player.moveDir += (dir - this.player.moveDir) * Math.min(1, dt * 14);

    // Disparo (mantener pulsado repite)
    if (this.input.fire && this.fireCooldown <= 0) this.shoot();

    // Esferas
    const world = { platforms: this.platforms, frozen: this.freezeTime > 0 };
    for (const b of this.balls) b.update(dt, world);

    // Arpones
    for (const hp of this.harpoons) {
      if (hp.dead) continue;
      hp.update(dt);
      if (!hp.dead) this._collideHarpoon(hp, dt);
    }
    this.harpoons = this.harpoons.filter((hp) => !hp.dead);

    // Esfera ↔ jugador
    const px = this.player.x - this.player.w / 2;
    const py = this.player.y;
    for (const b of this.balls) {
      if (b.dead) continue;
      if (circleRect(b.x, b.y, b.r, px, py, this.player.w, this.player.h)) {
        this.hitPlayer();
        break;
      }
    }

    // Power-ups
    for (const p of this.powerUps) {
      if (p.dead) continue;
      p.update(dt);
      if (!p.dead && circleRect(p.x, p.y, p.r, px, py, this.player.w, this.player.h)) {
        this.collectPowerUp(p);
      }
    }

    // Partículas y textos
    for (const p of this.particles) p.update(dt);
    for (const t of this.texts) t.update(dt);

    // Limpieza
    this.balls = this.balls.filter((b) => !b.dead);
    this.powerUps = this.powerUps.filter((p) => !p.dead);
    this.particles = this.particles.filter((p) => !p.dead);
    this.texts = this.texts.filter((t) => !t.dead);

    // Nivel completado
    if (this.balls.length === 0) {
      this.clearDelay += dt;
      if (this.clearDelay > 0.7) this.completeLevel();
    } else {
      this.clearDelay = 0;
    }

    // Intensidad musical según esferas restantes
    const n = this.balls.length;
    const intensity = n <= 2 ? 2 : n <= 5 ? 1 : 0;
    if (intensity !== this._intensity) {
      this._intensity = intensity;
      this.audio.setIntensity(intensity);
    }
  }

  // ----------------------------------------------------------
  // Disparo
  // ----------------------------------------------------------
  shoot() {
    const type = this.weapon.type;
    const cables = this.harpoons.filter((h) => !h.dead && !h.isLaser).length;

    if (type === 'laser') {
      this.harpoons.push(new Harpoon({ x: this.player.x, baseY: this.player.y, type: 'laser' }));
      this.fireCooldown = 0.09;
      this.audio.playSfx('laser');
    } else {
      const max = type === 'double' ? 2 : 1;
      if (cables >= max) return;
      this.harpoons.push(new Harpoon({ x: this.player.x, baseY: this.player.y, type }));
      this.fireCooldown = type === 'anchor' ? 0.5 : 0.22;
      this.audio.playSfx('shoot');
    }
    this.player.recoil = 0.1;
  }

  // ----------------------------------------------------------
  // Colisión arpón ↔ plataformas / esferas
  // ----------------------------------------------------------
  _collideHarpoon(hp, dt) {
    const anchored = hp.state === 'anchored';
    const swept = anchored ? 0 : Math.max(18, hp.speed * dt);
    const segTop = anchored ? 0 : hp.tipY;
    const segBottom = anchored ? hp.baseY : hp.tipY + swept;

    // Plataformas
    for (const p of this.platforms) {
      if (p.dead) continue;
      if (hp.x < p.x - 2 || hp.x > p.x + p.w + 2) continue;
      if (segBottom < p.y || segTop > p.y + p.h) continue;
      hp.dead = true;
      if (p.kind === 'brick') {
        p.hp -= 1;
        this.audio.playSfx('break');
        spawnBurst(this.particles, hp.x, p.y + p.h / 2, '#ffb000', 9, 230, 2.6);
        if (p.hp <= 0) {
          p.dead = true;
          this.shake = Math.max(this.shake, 6);
        }
      }
      return;
    }

    // Esferas
    for (const b of this.balls) {
      if (b.dead || b.spawnGrace > 0) continue;
      const closestY = clamp(b.y, segTop, segBottom);
      const dist = Math.hypot(b.x - hp.x, b.y - closestY);
      if (dist < b.r + 7) {
        this.popBall(b);
        hp.dead = true;
        return;
      }
    }
  }

  // ----------------------------------------------------------
  // Reventar esfera
  // ----------------------------------------------------------
  popBall(ball) {
    if (ball.dead) return;
    ball.dead = true;
    this.pops++;

    this.combo = Math.min(this.combo + 1, COMBO_MAX_MULT);
    this.comboTimer = COMBO_WINDOW;
    const mult = this.combo;
    const pts = SIZES[ball.size].score * mult;
    this.addScore(pts);

    const color = this._ballColor(ball);
    spawnBurst(this.particles, ball.x, ball.y, color, 10 + ball.size * 6, 260 + ball.size * 90, 2.6 + ball.size * 0.7);
    this.texts.push(new FloatingText({
      x: ball.x,
      y: ball.y - 12,
      text: mult > 1 ? `+${pts} ×${mult}` : `+${pts}`,
      color,
      size: 14 + ball.size * 2.5,
    }));
    this.audio.playSfx('pop', { size: ball.size });
    buzz(8 + ball.size * 4);
    this.shake = Math.min(12, this.shake + 1.5 + ball.size * 0.7);

    const children = ball.split();
    for (const c of children) {
      if (this.balls.length < MAX_BALLS) this.balls.push(c);
    }

    if (Math.random() < (ball.type === 'bonus' ? 0.42 : 0.2)) {
      this.spawnPowerUp(ball.x, ball.y, this.pickPowerUp());
    }
  }

  addScore(n) {
    this.score += n;
    if (this.score > this.highScore) this.highScore = this.score;
  }

  _ballColor(ball) {
    const theme = this.theme === 'retro' ? 'retro' : 'neon';
    if (ball.type === 'fast') return theme === 'retro' ? '#ff5e5b' : '#ff2e88';
    if (ball.type === 'bonus') return theme === 'retro' ? '#ffe9c7' : '#ffd166';
    return BALL_TINT[theme][ball.size];
  }

  // ----------------------------------------------------------
  // Power-ups
  // ----------------------------------------------------------
  pickPowerUp() {
    const entries = Object.entries(POWERUPS);
    const total = entries.reduce((acc, [, v]) => acc + v.weight, 0);
    let roll = Math.random() * total;
    for (const [key, v] of entries) {
      roll -= v.weight;
      if (roll <= 0) return key;
    }
    return 'gem';
  }

  spawnPowerUp(x, y, kind) {
    this.powerUps.push(new PowerUp({ x, y, kind }));
  }

  collectPowerUp(p) {
    p.dead = true;
    buzz(16);
    const col = POWERUP_TINT[p.kind] || '#fff';
    spawnBurst(this.particles, p.x, p.y, col, 12, 220, 2.6);
    switch (p.kind) {
      case 'gem':
        this.addScore(250);
        this.texts.push(new FloatingText({ x: p.x, y: p.y - 8, text: '+250', color: col }));
        this.audio.playSfx('coin');
        break;
      case 'clock':
        this.freezeTime = 5;
        this.texts.push(new FloatingText({ x: p.x, y: p.y - 8, text: '¡CONGELADO!', color: col, size: 20 }));
        this.audio.playSfx('freeze');
        break;
      case 'dynamite':
        this.useDynamite();
        break;
      case 'shield':
        this.player.shield = true;
        this.texts.push(new FloatingText({ x: p.x, y: p.y - 8, text: 'ESCUDO', color: col }));
        this.audio.playSfx('shield');
        break;
      case 'oneup':
        this.lives++;
        this.texts.push(new FloatingText({ x: p.x, y: p.y - 8, text: '1UP', color: col, size: 22 }));
        this.audio.playSfx('oneup');
        break;
      case 'double':
      case 'anchor':
      case 'laser':
        this.setWeapon(p.kind);
        this.texts.push(new FloatingText({ x: p.x, y: p.y - 8, text: WEAPONS[p.kind].label.toUpperCase(), color: col, size: 18 }));
        break;
      default:
        break;
    }
  }

  setWeapon(type) {
    this.weapon = { type, timeLeft: WEAPONS[type].duration };
    this.audio.playSfx('powerup');
  }

  useDynamite() {
    this.audio.playSfx('explosion');
    this.shake = 14;
    const added = [];
    for (const b of this.balls) {
      if (b.dead) continue;
      b.dead = true;
      spawnBurst(this.particles, b.x, b.y, this._ballColor(b), 9, 300, 3);
      if (b.size === 0) {
        this.addScore(100);
        continue;
      }
      for (let i = 0; i < 2; i++) {
        if (this.balls.length + added.length >= MAX_BALLS) break;
        added.push(new Ball({
          x: b.x + (i ? 10 : -10),
          y: b.y,
          size: 0,
          type: b.type,
          vx: (i ? 1 : -1) * (170 + Math.random() * 130),
          vy: -(280 + Math.random() * 150),
        }));
      }
    }
    this.balls.push(...added);
    this.texts.push(new FloatingText({ x: W / 2, y: H * 0.4, text: '¡BOOM!', color: '#ff8c69', size: 30 }));
  }

  // ----------------------------------------------------------
  // Daño al jugador
  // ----------------------------------------------------------
  hitPlayer() {
    if (this.player.invuln > 0 || this.state !== 'playing') return;
    this.combo = 0;
    this.comboTimer = 0;
    this.shake = 16;

    if (this.player.shield) {
      this.player.shield = false;
      this.player.invuln = 1;
      spawnBurst(this.particles, this.player.x, this.player.y, '#4ade80', 18, 300, 3);
      this.texts.push(new FloatingText({ x: this.player.x, y: this.player.y - 14, text: '¡Escudo roto!', color: '#4ade80' }));
      this.audio.playSfx('shield');
      return;
    }

    this.lives--;
    this.audio.playSfx('hurt');
    buzz([60, 40, 80]);
    spawnBurst(this.particles, this.player.x, this.player.y + 16, '#ff5e5b', 20, 340, 3.4);
    this.player.invuln = 2.2;
    this._pushBallsAway();

    if (this.lives <= 0) {
      this.lives = 0;
      this.gameOver();
    }
  }

  /** Separa las esferas del jugador tras un impacto para evitar daños en cadena. */
  _pushBallsAway() {
    const px = this.player.x - this.player.w / 2;
    const py = this.player.y;
    for (const b of this.balls) {
      if (b.dead) continue;
      if (circleRect(b.x, b.y, b.r, px - 12, py - 12, this.player.w + 24, this.player.h + 24)) {
        const dir = Math.sign(b.x - this.player.x) || 1;
        b.vx += dir * 150;
        b.vy = -Math.max(360, Math.abs(b.vy));
      }
    }
  }

  // ----------------------------------------------------------
  // Fin de nivel / partida
  // ----------------------------------------------------------
  completeLevel() {
    if (this.state !== 'playing') return;
    const timeBonus = 500 + Math.max(0, Math.round((LEVEL_TIME_TARGET - this.elapsed) * 10));
    this.addScore(timeBonus);
    this.state = 'levelComplete';
    this.audio.stopMusic();
    this.audio.playSfx('levelclear');
    buzz([20, 30, 20, 30, 60]);
    saveHighScore(this.highScore);
    this.onEvent('levelComplete', {
      level: levelNumberFor(this.levelIndex),
      time: this.elapsed,
      timeBonus,
      score: this.score,
    });
  }

  gameOver() {
    if (this.state === 'gameOver') return;
    this.state = 'gameOver';
    this.audio.stopMusic();
    this.audio.playSfx('gameover');
    buzz(200);
    const isRecord = this.score > 0 && this.score >= this.highScore;
    saveHighScore(this.highScore);
    this.onEvent('gameOver', {
      score: this.score,
      highScore: this.highScore,
      level: levelNumberFor(this.levelIndex),
      pops: this.pops,
      isRecord,
    });
  }

  // ----------------------------------------------------------
  // Render
  // ----------------------------------------------------------
  render(time) {
    this.renderer.render(this, time);
  }
}

// ---------- helpers ----------
function circleRect(cx, cy, cr, rx, ry, rw, rh) {
  const nx = clamp(cx, rx, rx + rw);
  const ny = clamp(cy, ry, ry + rh);
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < cr * cr;
}
