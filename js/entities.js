// ============================================================
// Popp! · Entidades: esferas, arpones, power-ups y partículas
// ============================================================

import { W, H, SIZES, GRAVITY, BASE_BALL_SPEED } from './config.js';

let nextId = 1;

// ------------------------------------------------------------
// Esfera
// ------------------------------------------------------------
export class Ball {
  constructor({ x, y, size = 0, type = 'normal', vx = 0, vy = 0 }) {
    this.id = nextId++;
    this.x = x;
    this.y = y;
    this.size = size; // 0 S · 1 M · 2 L · 3 XL
    this.type = type; // normal | fast | bonus | zigzag | armored | triple
    this.r = SIZES[size].r;
    this.vx = vx;
    this.vy = vy;
    this.dead = false;
    this.spawnGrace = 0.2;
    this.wobble = Math.random() * Math.PI * 2;
    this.maxHp = type === 'armored' ? 2 : 1;
    this.hp = this.maxHp;
    this.flash = 0;
    this.zigTimer = 0;
    this.boss = false;
    this.phase = 1;
  }

  get speed() {
    return Math.hypot(this.vx, this.vy);
  }

  update(dt, world) {
    if (this.dead) return;
    if (this.spawnGrace > 0) this.spawnGrace -= dt;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt);
    this.wobble += dt * 3;
    if (world.frozen) return;

    // Variante zigzag: invierte la dirección horizontal cada 0,5 s
    if (this.type === 'zigzag') {
      this.zigTimer += dt;
      if (this.zigTimer >= 0.5) {
        this.zigTimer = 0;
        this.vx = -this.vx;
      }
    }

    // Subpasos para evitar tunneling con velocidades altas
    const speed = this.speed;
    const steps = Math.min(10, Math.max(1, Math.ceil((speed * dt) / Math.max(6, this.r * 0.7))));
    const sdt = dt / steps;
    for (let i = 0; i < steps; i++) this._integrate(sdt, world);
  }

  _integrate(dt, world) {
    this.vy += GRAVITY * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Paredes
    if (this.x - this.r < 0) { this.x = this.r; this.vx = Math.abs(this.vx); }
    else if (this.x + this.r > W) { this.x = W - this.r; this.vx = -Math.abs(this.vx); }

    // Techo y suelo (rebote elástico perfecto)
    if (this.y - this.r < 0) { this.y = this.r; this.vy = Math.abs(this.vy); }
    else if (this.y + this.r > H) { this.y = H - this.r; this.vy = -Math.abs(this.vy); }

    // El jefe se mantiene en la zona alta del campo
    if (this.boss) {
      const bossFloor = H * 0.58;
      if (this.y + this.r > bossFloor) {
        this.y = bossFloor - this.r;
        this.vy = -Math.abs(this.vy);
      }
    }

    // Plataformas
    for (const p of world.platforms) {
      if (p.dead) continue;
      this._collideRect(p);
    }
  }

  _collideRect(p) {
    const nx = Math.max(p.x, Math.min(this.x, p.x + p.w));
    const ny = Math.max(p.y, Math.min(this.y, p.y + p.h));
    const dx = this.x - nx;
    const dy = this.y - ny;
    const d2 = dx * dx + dy * dy;
    if (d2 >= this.r * this.r) return;

    if (d2 > 0.0001) {
      const d = Math.sqrt(d2);
      const pen = this.r - d;
      const ux = dx / d;
      const uy = dy / d;
      this.x += ux * pen;
      this.y += uy * pen;
      const vn = this.vx * ux + this.vy * uy;
      if (vn < 0) {
        this.vx -= 2 * vn * ux;
        this.vy -= 2 * vn * uy;
      }
    } else {
      // Centro dentro del rectángulo: empuja por el eje de menor penetración
      const left = this.x - p.x;
      const right = p.x + p.w - this.x;
      const top = this.y - p.y;
      const bottom = p.y + p.h - this.y;
      const m = Math.min(left, right, top, bottom);
      if (m === left) { this.x = p.x - this.r; this.vx = -Math.abs(this.vx); }
      else if (m === right) { this.x = p.x + p.w + this.r; this.vx = Math.abs(this.vx); }
      else if (m === top) { this.y = p.y - this.r; this.vy = -Math.abs(this.vy); }
      else { this.y = p.y + p.h + this.r; this.vy = Math.abs(this.vy); }
    }
  }

  /** Devuelve las esferas hijas (2, 3 si es "triple", o [] si es S). */
  split(speedScale = 1, rng = Math.random) {
    if (this.size <= 0) return [];
    const childSize = this.size - 1;
    const base = Math.max(this.speed * 1.04, BASE_BALL_SPEED * 0.72) * speedScale;
    const speed = Math.min(base + 26, 980);
    const childType = this.type === 'triple' || this.type === 'armored' ? 'normal' : this.type;
    const dirs = this.type === 'triple' ? [-1, 0, 1] : [-1, 1];
    const out = [];
    for (const dir of dirs) {
      const spread = dirs.length === 3 ? 0.72 : 0.62 + rng() * 0.16;
      const angle = (-Math.PI / 2) + dir * spread;
      out.push(new Ball({
        x: this.x + dir * this.r * 0.35,
        y: this.y,
        size: childSize,
        type: childType,
        vx: Math.cos(angle) * speed + this.vx * 0.12,
        vy: Math.sin(angle) * speed,
      }));
    }
    return out;
  }
}

// ------------------------------------------------------------
// Arpón
// ------------------------------------------------------------
export class Harpoon {
  /**
   * @param {'simple'|'double'|'anchor'|'laser'} type
   */
  constructor({ x, baseY, type = 'simple' }) {
    this.id = nextId++;
    this.x = x;
    this.baseY = baseY;
    this.tipY = baseY - 18;
    this.type = type;
    this.isLaser = type === 'laser';
    this.state = 'flying'; // flying | anchored
    this.anchorTime = 0;
    this.anchorDuration = 3;
    this.dead = false;
    this.speed = this.isLaser ? 2900 : 1900;
    this.maxLife = this.isLaser ? 0.6 : Infinity;
    this.life = 0;
  }

  update(dt) {
    if (this.dead) return;
    this.life += dt;
    if (this.life > this.maxLife) { this.dead = true; return; }

    if (this.state === 'flying') {
      this.tipY -= this.speed * dt;
      if (this.tipY <= 0) {
        this.tipY = 0;
        if (this.type === 'anchor') this.state = 'anchored';
        else this.dead = true;
      }
    } else if (this.state === 'anchored') {
      this.anchorTime += dt;
      if (this.anchorTime >= this.anchorDuration) this.dead = true;
    }
  }
}

// ------------------------------------------------------------
// Power-up
// ------------------------------------------------------------
export class PowerUp {
  constructor({ x, y, kind }) {
    this.id = nextId++;
    this.x = x;
    this.y = y;
    this.kind = kind;
    this.r = 16;
    this.phase = Math.random() * Math.PI * 2;
    this.vy = 112;
    this.dead = false;
    this.age = 0;
  }

  update(dt) {
    this.age += dt;
    this.phase += dt * 3;
    this.y += this.vy * dt;
    this.x += Math.sin(this.phase * 0.7) * 22 * dt;
    if (this.y - this.r > H + 20) this.dead = true;
  }
}

// ------------------------------------------------------------
// Partículas
// ------------------------------------------------------------
export class Particle {
  constructor({ x, y, vx, vy, life = 0.7, color = '#fff', size = 3, gravity = 380 }) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.maxLife = life;
    this.color = color;
    this.size = size;
    this.gravity = gravity;
    this.dead = false;
  }

  update(dt) {
    this.life -= dt;
    if (this.life <= 0) { this.dead = true; return; }
    this.vy += this.gravity * dt;
    this.vx *= 0.985;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
}

export function spawnBurst(list, x, y, color, count = 14, power = 320, size = 3.4) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = power * (0.25 + Math.random() * 0.9);
    list.push(new Particle({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 60,
      life: 0.4 + Math.random() * 0.6,
      color,
      size: size * (0.5 + Math.random()),
      gravity: 420,
    }));
  }
}

// ------------------------------------------------------------
// Texto flotante
// ------------------------------------------------------------
export class FloatingText {
  constructor({ x, y, text, color = '#fff', life = 0.9, size = 18 }) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = life;
    this.maxLife = life;
    this.size = size;
    this.dead = false;
  }

  update(dt) {
    this.life -= dt;
    this.y -= 44 * dt;
    if (this.life <= 0) this.dead = true;
  }
}
