// ============================================================
// Popp! · Renderer Canvas 2D
// Dibuja el campo lógico 720×960 escalado sin deformar.
// ============================================================

import { W, H, SIZES } from './config.js';
import { drawBackground } from './backgrounds.js';

const TAU = Math.PI * 2;

const PALETTES = {
  neon: {
    ball: ['#a06cff', '#2de2e6', '#ff9f1c', '#ff2e88'],
    ballEdge: 'rgba(255,255,255,.6)',
    fast: '#ff2e88',
    bonus: '#ffd166',
    player: '#2de2e6',
    playerAccent: '#ff2e88',
    playerDark: '#12062a',
    harpoon: '#7df9ff',
    platformSolid: '#2a1548',
    platformSolidEdge: '#a06cff',
    platformBrick: '#641b3c',
    platformBrickEdge: '#ff2e88',
    text: '#ffffff',
    veil: 'rgba(4,2,10,.34)',
  },
  retro: {
    ball: ['#37d6c4', '#8ee36a', '#ffb000', '#ff5e5b'],
    ballEdge: '#1b0b20',
    fast: '#ff5e5b',
    bonus: '#ffe9c7',
    player: '#ffb000',
    playerAccent: '#ff5e5b',
    playerDark: '#2b0e2a',
    harpoon: '#ffe9c7',
    platformSolid: '#3a1b33',
    platformSolidEdge: '#37d6c4',
    platformBrick: '#6d2a33',
    platformBrickEdge: '#ffb000',
    text: '#ffe9c7',
    veil: 'rgba(10,4,12,.3)',
  },
};

const A11Y_BALL = ['#00e5ff', '#ffe600', '#ff8a00', '#ff2bd6'];

// ---------- utilidades de color ----------
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function shade(hex, amt) {
  const { r, g, b } = hexToRgb(hex);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + (amt > 0 ? (255 - v) : v) * amt)));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}
function rgba(hex, a) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
function roundRect(g, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.scale = 1;
    this.dpr = 1;
    this.cssW = 0;
    this.cssH = 0;
  }

  resize() {
    const wrap = this.canvas.parentElement;
    if (!wrap) return;
    const availW = Math.max(120, wrap.clientWidth - 12);
    const availH = Math.max(160, wrap.clientHeight - 12);
    const scale = Math.min(availW / W, availH / H);
    this.cssW = Math.max(1, Math.floor(W * scale));
    this.cssH = Math.max(1, Math.floor(H * scale));
    this.canvas.style.width = `${this.cssW}px`;
    this.canvas.style.height = `${this.cssH}px`;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.cssW * this.dpr);
    this.canvas.height = Math.round(this.cssH * this.dpr);
    this.scale = scale;
    this.ctx.setTransform(this.dpr * scale, 0, 0, this.dpr * scale, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
  }

  // ============================================================
  // Render principal
  // ============================================================
  render(game, time) {
    const g = this.ctx;
    if (!g) return;
    g.save();
    if (game.shake > 0.1) {
      g.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    }

    drawBackground(g, W, H, game.backgroundId, time, game.theme);
    g.fillStyle = PALETTES[game.theme].veil;
    g.fillRect(0, 0, W, H);

    this.drawPlatforms(g, game);
    this.drawPowerUps(g, game, time);
    this.drawHarpoons(g, game, time);
    this.drawBalls(g, game, time);
    this.drawPlayer(g, game, time);
    this.drawParticles(g, game);
    this.drawTexts(g, game);

    if (game.freezeTime > 0) this.drawFreeze(g, game, time);

    // Marco del campo
    g.strokeStyle = rgba('#ffffff', 0.08);
    g.lineWidth = 2;
    g.strokeRect(1, 1, W - 2, H - 2);

    g.restore();
  }

  pal(theme) { return PALETTES[theme] || PALETTES.neon; }

  // ---------- Plataformas ----------
  drawPlatforms(g, game) {
    const pal = this.pal(game.theme);
    for (const p of game.platforms) {
      if (p.dead) continue;
      g.save();
      if (game.theme === 'neon') {
        g.shadowColor = p.kind === 'solid' ? pal.platformSolidEdge : pal.platformBrickEdge;
        g.shadowBlur = 14;
      }
      const grad = g.createLinearGradient(0, p.y, 0, p.y + p.h);
      if (p.kind === 'solid') {
        grad.addColorStop(0, shade(pal.platformSolid, 0.3));
        grad.addColorStop(0.5, pal.platformSolid);
        grad.addColorStop(1, shade(pal.platformSolid, -0.35));
      } else {
        grad.addColorStop(0, shade(pal.platformBrick, 0.28));
        grad.addColorStop(0.5, pal.platformBrick);
        grad.addColorStop(1, shade(pal.platformBrick, -0.35));
      }
      g.fillStyle = grad;
      roundRect(g, p.x, p.y, p.w, p.h, game.theme === 'retro' ? 0 : 5);
      g.fill();
      g.shadowBlur = 0;

      g.strokeStyle = p.kind === 'solid' ? pal.platformSolidEdge : pal.platformBrickEdge;
      g.lineWidth = game.theme === 'retro' ? 3 : 1.6;
      g.globalAlpha = 0.9;
      g.stroke();
      g.globalAlpha = 1;

      // Detalles
      if (p.kind === 'solid') {
        g.fillStyle = rgba('#ffffff', 0.12);
        for (let x = p.x + 8; x < p.x + p.w - 6; x += 18) {
          g.fillRect(x, p.y + p.h / 2 - 1.5, 4, 3);
        }
      } else {
        // Ladrillos
        g.strokeStyle = rgba('#000000', 0.28);
        g.lineWidth = 1;
        const bh = Math.max(8, p.h / 2);
        for (let row = 0; row < 2; row++) {
          const off = row % 2 ? 12 : 0;
          for (let x = p.x + off; x < p.x + p.w; x += 24) {
            g.strokeRect(x, p.y + row * bh, 24, bh);
          }
        }
        // Grietas según daño
        const dmg = (p.maxHp || p.hp) - p.hp;
        if (dmg > 0) {
          g.strokeStyle = 'rgba(0,0,0,.55)';
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(p.x + p.w * 0.3, p.y);
          g.lineTo(p.x + p.w * 0.36, p.y + p.h * 0.6);
          g.lineTo(p.x + p.w * 0.28, p.y + p.h);
          g.stroke();
        }
      }
      g.restore();
    }
  }

  // ---------- Esferas ----------
  drawBalls(g, game, time) {
    for (const b of game.balls) {
      if (!b.dead) this.drawBall(g, b, game, time);
    }
  }

  drawBall(g, b, game, time) {
    const pal = this.pal(game.theme);
    const a11y = game.settings.accessibility;
    let color = a11y ? A11Y_BALL[b.size] : pal.ball[b.size];
    if (b.type === 'fast') color = a11y ? '#ff2bd6' : pal.fast;
    if (b.type === 'bonus') color = a11y ? '#ffffff' : pal.bonus;

    const x = game.theme === 'retro' ? Math.round(b.x) : b.x;
    const y = game.theme === 'retro' ? Math.round(b.y) : b.y;
    const r = b.r;

    // Estela para esferas rápidas
    if (b.type === 'fast') {
      const sp = Math.hypot(b.vx, b.vy) || 1;
      for (let i = 1; i <= 3; i++) {
        g.globalAlpha = 0.12 / i;
        g.fillStyle = color;
        g.beginPath();
        g.arc(x - (b.vx / sp) * i * 10, y - (b.vy / sp) * i * 10, r * (1 - i * 0.16), 0, TAU);
        g.fill();
      }
      g.globalAlpha = 1;
    }

    g.save();
    if (game.theme === 'neon') {
      g.shadowColor = color;
      g.shadowBlur = 20;
    }

    const grad = g.createRadialGradient(x - r * 0.34, y - r * 0.4, r * 0.08, x, y, r * 1.02);
    grad.addColorStop(0, shade(color, 0.55));
    grad.addColorStop(0.45, color);
    grad.addColorStop(1, shade(color, -0.38));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
    g.shadowBlur = 0;

    // Borde
    g.lineWidth = game.theme === 'retro' ? Math.max(3, r * 0.13) : 1.8;
    g.strokeStyle = game.theme === 'retro' ? pal.ballEdge : rgba('#ffffff', 0.55);
    g.stroke();

    // Brillo
    g.fillStyle = 'rgba(255,255,255,.5)';
    g.beginPath();
    g.ellipse(x - r * 0.35, y - r * 0.42, r * 0.24, r * 0.13, -0.65, 0, TAU);
    g.fill();

    // Marcas de tipo
    if (b.type === 'fast') {
      g.strokeStyle = 'rgba(255,255,255,.85)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x + r * 0.1, y - r * 0.55);
      g.lineTo(x - r * 0.22, y - r * 0.05);
      g.lineTo(x + r * 0.1, y - r * 0.05);
      g.lineTo(x - r * 0.12, y + r * 0.5);
      g.stroke();
    } else if (b.type === 'bonus') {
      this.drawStar(g, x, y, r * 0.5, r * 0.22, 5, 'rgba(30,10,0,.6)');
    }

    // Patrones de accesibilidad
    if (a11y) this.drawBallPattern(g, b, x, y);

    g.restore();
  }

  drawBallPattern(g, b, x, y) {
    const r = b.r;
    g.save();
    g.beginPath();
    g.arc(x, y, r * 0.94, 0, TAU);
    g.clip();
    g.strokeStyle = 'rgba(0,0,0,.42)';
    g.fillStyle = 'rgba(0,0,0,.42)';

    if (b.size === 3) {
      g.lineWidth = 3;
      g.beginPath(); g.arc(x, y, r * 0.62, 0, TAU); g.stroke();
      g.beginPath(); g.arc(x, y, r * 0.32, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.stroke();
    } else if (b.size === 2) {
      g.lineWidth = 3;
      for (let i = -3; i <= 3; i++) {
        g.beginPath();
        g.moveTo(x - r + i * 12, y - r);
        g.lineTo(x - r + i * 12 + r * 2, y + r);
        g.stroke();
      }
    } else if (b.size === 1) {
      for (let i = -2; i <= 2; i++) {
        for (let j = -2; j <= 2; j++) {
          if ((i + j) % 2 === 0) {
            g.beginPath();
            g.arc(x + i * 10, y + j * 10, 2.2, 0, TAU);
            g.fill();
          }
        }
      }
    } else {
      g.lineWidth = 3;
      g.beginPath(); g.arc(x, y, r * 0.4, 0, TAU); g.stroke();
      g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill();
    }
    g.restore();
  }

  drawStar(g, x, y, outer, inner, points, color) {
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const rad = i % 2 === 0 ? outer : inner;
      const a = (i / (points * 2)) * TAU - Math.PI / 2;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  }

  // ---------- Jugador ----------
  drawPlayer(g, game, time) {
    const p = game.player;
    if (!p) return;
    if (p.invuln > 0 && Math.floor(time * 14) % 2 === 0) return;

    const pal = this.pal(game.theme);
    const x = p.x;
    const top = p.y;
    const w = p.w;
    const h = p.h;
    const dir = p.moveDir || 0;
    const recoil = p.recoil > 0 ? Math.min(1, p.recoil / 0.1) : 0;

    g.save();
    if (game.theme === 'neon') {
      g.shadowColor = pal.player;
      g.shadowBlur = 18;
    }

    // Sombra/base
    g.fillStyle = pal.playerDark;
    roundRect(g, x - w / 2, top + h - 16, w, 16, game.theme === 'retro' ? 0 : 7);
    g.fill();
    g.strokeStyle = pal.playerAccent;
    g.lineWidth = game.theme === 'retro' ? 3 : 1.5;
    g.globalAlpha = 0.65;
    g.stroke();
    g.globalAlpha = 1;

    // Ruedas
    g.fillStyle = pal.playerAccent;
    for (const dx of [-w * 0.32, w * 0.32]) {
      g.beginPath(); g.arc(x + dx, top + h - 4, 5.5, 0, TAU); g.fill();
    }

    // Cúpula del cañón
    const bodyGrad = g.createLinearGradient(x, top - 12, x, top + h - 12);
    bodyGrad.addColorStop(0, shade(pal.player, 0.45));
    bodyGrad.addColorStop(0.6, pal.player);
    bodyGrad.addColorStop(1, shade(pal.player, -0.35));
    g.fillStyle = bodyGrad;
    g.beginPath();
    g.moveTo(x - w * 0.3, top + h - 12);
    g.quadraticCurveTo(x - w * 0.34, top - 4, x, top - 4);
    g.quadraticCurveTo(x + w * 0.34, top - 4, x + w * 0.3, top + h - 12);
    g.closePath();
    g.fill();
    g.strokeStyle = game.theme === 'retro' ? pal.playerDark : rgba('#ffffff', 0.4);
    g.lineWidth = game.theme === 'retro' ? 3 : 1.4;
    g.stroke();

    // Cañón
    g.save();
    g.translate(x, top + 4);
    g.rotate(dir * 0.1);
    const barrelH = 24 - recoil * 7;
    const barrelGrad = g.createLinearGradient(-6, 0, 6, 0);
    barrelGrad.addColorStop(0, shade(pal.player, -0.25));
    barrelGrad.addColorStop(0.5, shade(pal.player, 0.55));
    barrelGrad.addColorStop(1, shade(pal.player, -0.3));
    g.fillStyle = barrelGrad;
    roundRect(g, -5.5, -barrelH, 11, barrelH + 8, 5);
    g.fill();
    g.strokeStyle = game.theme === 'retro' ? pal.playerDark : rgba('#ffffff', 0.35);
    g.lineWidth = game.theme === 'retro' ? 2.5 : 1;
    g.stroke();
    // Boca del cañón
    g.fillStyle = pal.playerAccent;
    roundRect(g, -4.5, -barrelH - 2, 9, 5, 2.5);
    g.fill();
    g.restore();

    // Ojos
    const eyeY = top + 18;
    const look = dir * 2.2;
    for (const ex of [-8, 8]) {
      g.fillStyle = '#fff';
      g.beginPath(); g.arc(x + ex, eyeY, 4.6, 0, TAU); g.fill();
      g.fillStyle = pal.playerDark;
      g.beginPath(); g.arc(x + ex + look, eyeY + 0.8, 2.2, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)';
      g.beginPath(); g.arc(x + ex + look - 0.7, eyeY - 0.4, 0.7, 0, TAU); g.fill();
    }

    g.shadowBlur = 0;

    // Escudo
    if (p.shield) {
      const pulse = 0.65 + Math.sin(time * 5) * 0.12;
      g.strokeStyle = rgba('#4ade80', pulse);
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, top + h / 2 - 6, w * 0.62, 0, TAU);
      g.stroke();
      g.fillStyle = rgba('#4ade80', 0.08);
      g.fill();
    }
    g.restore();
  }

  // ---------- Arpones ----------
  drawHarpoons(g, game, time) {
    const pal = this.pal(game.theme);
    for (const hp of game.harpoons) {
      if (hp.dead) continue;
      g.save();
      if (game.theme === 'neon') {
        g.shadowColor = pal.harpoon;
        g.shadowBlur = 16;
      }

      if (hp.isLaser) {
        const grad = g.createLinearGradient(hp.x, hp.tipY, hp.x, hp.tipY + 60);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.25, pal.harpoon);
        grad.addColorStop(1, rgba('#ff2e88', 0));
        g.strokeStyle = grad;
        g.lineWidth = 5;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(hp.x, hp.tipY);
        g.lineTo(hp.x, hp.tipY + 54);
        g.stroke();
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(hp.x, hp.tipY, 3.5, 0, TAU);
        g.fill();
      } else {
        const topY = hp.state === 'anchored' ? 0 : hp.tipY;
        // Cable
        const grad = g.createLinearGradient(hp.x, hp.baseY, hp.x, topY);
        grad.addColorStop(0, rgba('#ffffff', 0.15));
        grad.addColorStop(0.5, pal.harpoon);
        grad.addColorStop(1, '#ffffff');
        g.strokeStyle = grad;
        g.lineWidth = game.theme === 'retro' ? 3 : 2.2;
        g.beginPath();
        g.moveTo(hp.x, hp.baseY);
        g.lineTo(hp.x, topY);
        g.stroke();

        // Punta / garfio
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.moveTo(hp.x, topY - 9);
        g.lineTo(hp.x + 7, topY + 2);
        g.lineTo(hp.x + 2.4, topY + 1);
        g.lineTo(hp.x, topY + 5);
        g.lineTo(hp.x - 2.4, topY + 1);
        g.lineTo(hp.x - 7, topY + 2);
        g.closePath();
        g.fill();

        // Ancla clavada
        if (hp.state === 'anchored') {
          const remain = 1 - hp.anchorTime / hp.anchorDuration;
          g.fillStyle = pal.harpoon;
          g.globalAlpha = 0.35 + Math.sin(time * 8) * 0.15;
          roundRect(g, hp.x - 10, 0, 20, 10, 3);
          g.fill();
          g.globalAlpha = 1;
          g.strokeStyle = rgba('#ffffff', 0.6);
          g.lineWidth = 2;
          g.beginPath();
          g.arc(hp.x, hp.baseY - 14, 10, -Math.PI / 2, -Math.PI / 2 + TAU * remain);
          g.stroke();
        }
      }
      g.restore();
    }
  }

  // ---------- Power-ups ----------
  drawPowerUps(g, game, time) {
    for (const p of game.powerUps) {
      if (p.dead) continue;
      const { color } = POWERUP_COLORS[p.kind] || { color: '#fff' };
      const bob = Math.sin(p.phase) * 3;
      const x = p.x;
      const y = p.y + bob;

      g.save();
      if (game.theme === 'neon') { g.shadowColor = color; g.shadowBlur = 16; }
      // Burbuja
      const grad = g.createRadialGradient(x - 5, y - 6, 2, x, y, p.r + 4);
      grad.addColorStop(0, rgba('#ffffff', 0.28));
      grad.addColorStop(0.55, rgba(color, 0.22));
      grad.addColorStop(1, rgba(color, 0.06));
      g.fillStyle = grad;
      g.beginPath(); g.arc(x, y, p.r + 4, 0, TAU); g.fill();
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.globalAlpha = 0.85;
      g.stroke();
      g.globalAlpha = 1;
      g.shadowBlur = 0;

      // Anillo giratorio
      g.strokeStyle = rgba(color, 0.55);
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(x, y, p.r + 8, time * 1.6, time * 1.6 + Math.PI * 1.2);
      g.stroke();

      this.drawPowerIcon(g, p.kind, x, y, color, game.theme);
      g.restore();
    }
  }

  drawPowerIcon(g, kind, x, y, color, theme) {
    g.save();
    g.lineWidth = 2;
    g.strokeStyle = color;
    g.fillStyle = color;
    switch (kind) {
      case 'gem':
        g.beginPath();
        g.moveTo(x, y - 9); g.lineTo(x + 8, y - 1); g.lineTo(x, y + 10); g.lineTo(x - 8, y - 1);
        g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,.55)';
        g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 8, y - 1); g.lineTo(x, y + 1); g.closePath(); g.fill();
        break;
      case 'clock': // reloj de arena
        g.beginPath();
        g.moveTo(x - 7, y - 9); g.lineTo(x + 7, y - 9); g.lineTo(x + 1.5, y); g.lineTo(x + 7, y + 9); g.lineTo(x - 7, y + 9); g.lineTo(x - 1.5, y);
        g.closePath(); g.stroke();
        g.beginPath(); g.moveTo(x - 4.5, y + 5.5); g.lineTo(x + 4.5, y + 5.5); g.lineTo(x, y + 1); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(x - 4.5, y - 5.5); g.lineTo(x + 4.5, y - 5.5); g.lineTo(x, y - 1); g.closePath(); g.fill();
        break;
      case 'dynamite':
        g.save();
        g.translate(x, y);
        g.rotate(-0.35);
        g.fillStyle = '#ff5e5b';
        roundRect(g, -5, -9, 10, 18, 3); g.fill();
        g.fillStyle = 'rgba(255,255,255,.4)';
        g.fillRect(-5, -3, 10, 2.5);
        g.strokeStyle = '#ffcd75'; g.lineWidth = 1.8;
        g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(6, -14, 2, -17); g.stroke();
        g.restore();
        g.fillStyle = '#ffe66d';
        g.beginPath(); g.arc(x + 2.5, y - 17, 2.4, 0, TAU); g.fill();
        break;
      case 'shield':
        g.beginPath();
        g.moveTo(x, y - 10); g.lineTo(x + 8, y - 6); g.lineTo(x + 7, y + 3); g.quadraticCurveTo(x + 5, y + 9, x, y + 11);
        g.quadraticCurveTo(x - 5, y + 9, x - 7, y + 3); g.lineTo(x - 8, y - 6); g.closePath();
        g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1; g.stroke();
        break;
      case 'oneup':
        g.font = '900 9px ui-monospace, monospace';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('1UP', x, y + 0.5);
        break;
      case 'double':
        for (const dx of [-4.5, 4.5]) {
          g.beginPath();
          g.moveTo(x + dx, y + 8); g.lineTo(x + dx, y - 5);
          g.stroke();
          g.beginPath();
          g.moveTo(x + dx - 3.5, y - 3); g.lineTo(x + dx, y - 9); g.lineTo(x + dx + 3.5, y - 3);
          g.fill();
        }
        break;
      case 'anchor':
        g.beginPath(); g.arc(x, y - 6, 3.2, 0, TAU); g.stroke();
        g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x, y + 9); g.stroke();
        g.beginPath(); g.moveTo(x - 6, y + 2); g.lineTo(x + 6, y + 2); g.stroke();
        g.beginPath(); g.arc(x, y + 2, 7, 0.2, Math.PI - 0.2); g.stroke();
        break;
      case 'laser':
        g.beginPath();
        g.moveTo(x + 2, y - 10); g.lineTo(x - 6, y + 1); g.lineTo(x - 1, y + 1); g.lineTo(x - 3, y + 10); g.lineTo(x + 7, y - 2); g.lineTo(x + 1.5, y - 2);
        g.closePath(); g.fill();
        break;
      default:
        break;
    }
    g.restore();
  }

  // ---------- Partículas ----------
  drawParticles(g, game) {
    g.save();
    if (game.theme === 'neon') g.globalCompositeOperation = 'lighter';
    for (const p of game.particles) {
      if (p.dead) continue;
      const a = Math.max(0, p.life / p.maxLife);
      g.globalAlpha = a;
      g.fillStyle = p.color;
      g.beginPath();
      g.arc(p.x, p.y, p.size * (0.4 + a * 0.8), 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    g.restore();
  }

  // ---------- Textos flotantes ----------
  drawTexts(g, game) {
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const t of game.texts) {
      if (t.dead) continue;
      const a = Math.max(0, t.life / t.maxLife);
      g.globalAlpha = a;
      g.font = `900 ${t.size}px ui-monospace, monospace`;
      g.lineWidth = 4;
      g.strokeStyle = 'rgba(0,0,0,.55)';
      g.strokeText(t.text, t.x, t.y);
      g.fillStyle = t.color;
      g.fillText(t.text, t.x, t.y);
    }
    g.globalAlpha = 1;
    g.restore();
  }

  // ---------- Congelado ----------
  drawFreeze(g, game, time) {
    const ending = game.freezeTime < 1.6;
    const blink = ending ? (Math.sin(time * 18) > 0 ? 0.05 : 0.14) : 0.1;
    g.fillStyle = `rgba(139,216,255,${blink})`;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = `rgba(139,216,255,${0.3 + blink})`;
    g.lineWidth = 4;
    g.strokeRect(2, 2, W - 4, H - 4);
    // Copos
    g.fillStyle = 'rgba(220,245,255,.8)';
    for (let i = 0; i < 16; i++) {
      const x = ((i * 97 + time * 14) % W);
      const y = ((i * 173 + time * 26) % H);
      this.drawSnowflake(g, x, y, 5 + (i % 3) * 2);
    }
  }

  drawSnowflake(g, x, y, r) {
    g.save();
    g.translate(x, y);
    g.strokeStyle = 'rgba(220,245,255,.75)';
    g.lineWidth = 1.4;
    for (let i = 0; i < 3; i++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(-r, 0); g.lineTo(r, 0);
      g.stroke();
    }
    g.restore();
  }
}

const POWERUP_COLORS = {
  gem: { color: '#2de2e6' },
  clock: { color: '#8bd8ff' },
  dynamite: { color: '#ff8c69' },
  shield: { color: '#4ade80' },
  oneup: { color: '#ff2e88' },
  double: { color: '#ffb000' },
  anchor: { color: '#a06cff' },
  laser: { color: '#ff2e88' },
};
