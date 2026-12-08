// ============================================================
// Popp! · 10 niveles progresivos
// Coordenadas en espacio lógico 720 × 960.
// size: 'S' | 'M' | 'L' | 'XL' · type: 'normal' | 'fast' | 'bonus'
//       | 'zigzag' | 'armored' | 'triple'
// platform.kind: 'solid' (indestructible) | 'brick' (destructible)
// ============================================================

import { W, SIZES } from './config.js';
import { mulberry32, hashString } from './rng.js';

export const LEVELS = [
  {
    name: 'Primer impacto',
    speed: 1,
    balls: [
      { x: 280, y: 230, size: 'XL', vx: 175, vy: 40 },
      { x: 470, y: 380, size: 'L', vx: -150, vy: -30 },
    ],
    platforms: [],
  },
  {
    name: 'Doble filo',
    speed: 1.03,
    balls: [
      { x: 360, y: 170, size: 'XL', vx: 195, vy: 30 },
      { x: 190, y: 300, size: 'L', vx: -165, vy: 20 },
      { x: 540, y: 300, size: 'L', vx: 155, vy: -50 },
    ],
    platforms: [
      { x: 270, y: 490, w: 180, h: 20, kind: 'solid' },
    ],
  },
  {
    name: 'Ruinas',
    speed: 1.06,
    balls: [
      { x: 220, y: 190, size: 'L', vx: 180, vy: 20, type: 'zigzag' },
      { x: 500, y: 230, size: 'M', vx: -185, vy: 30 },
      { x: 170, y: 350, size: 'M', vx: 150, vy: -40 },
      { x: 530, y: 120, size: 'XL', vx: -140, vy: 40, type: 'bonus' },
    ],
    platforms: [
      { x: 100, y: 430, w: 190, h: 20, kind: 'brick', hp: 2 },
      { x: 430, y: 550, w: 200, h: 20, kind: 'brick', hp: 2 },
    ],
  },
  {
    name: 'Lluvia',
    speed: 1.09,
    balls: [
      { x: 150, y: 170, size: 'M', vx: 190, vy: 20 },
      { x: 360, y: 130, size: 'XL', vx: -170, vy: 30 },
      { x: 570, y: 170, size: 'M', vx: -160, vy: -20 },
      { x: 250, y: 330, size: 'M', vx: 175, vy: 20 },
      { x: 480, y: 330, size: 'M', vx: -180, vy: 30 },
    ],
    platforms: [
      { x: 295, y: 265, w: 130, h: 18, kind: 'solid' },
      { x: 160, y: 640, w: 160, h: 20, kind: 'brick', hp: 1 },
      { x: 400, y: 640, w: 160, h: 20, kind: 'brick', hp: 1 },
    ],
  },
  {
    name: 'Nido',
    speed: 1.12,
    balls: [
      { x: 360, y: 150, size: 'XL', vx: 185, vy: 20 },
      { x: 180, y: 260, size: 'L', vx: -175, vy: 30, type: 'armored' },
      { x: 540, y: 260, size: 'M', vx: 165, vy: -20 },
      { x: 360, y: 380, size: 'S', vx: -140, vy: 10 },
    ],
    platforms: [
      { x: 60, y: 410, w: 140, h: 20, kind: 'solid' },
      { x: 520, y: 410, w: 140, h: 20, kind: 'brick', hp: 2 },
    ],
  },
  {
    name: 'Fortaleza',
    speed: 1.15,
    balls: [
      { x: 250, y: 160, size: 'XL', vx: 200, vy: 20 },
      { x: 480, y: 210, size: 'XL', vx: -195, vy: 30 },
      { x: 360, y: 300, size: 'M', vx: 150, vy: -30 },
      { x: 140, y: 330, size: 'M', vx: -160, vy: 20 },
    ],
    platforms: [
      { x: 240, y: 400, w: 240, h: 18, kind: 'brick', hp: 2 },
      { x: 240, y: 418, w: 18, h: 130, kind: 'brick', hp: 2 },
      { x: 462, y: 418, w: 18, h: 130, kind: 'brick', hp: 2 },
    ],
  },
  {
    name: 'Rápidas',
    speed: 1.18,
    balls: [
      { x: 170, y: 180, size: 'L', vx: 210, vy: 20, type: 'fast' },
      { x: 550, y: 200, size: 'M', vx: -215, vy: 30, type: 'fast' },
      { x: 360, y: 260, size: 'M', vx: 170, vy: -20 },
      { x: 300, y: 120, size: 'S', vx: -150, vy: 20 },
    ],
    platforms: [
      { x: 120, y: 490, w: 180, h: 18, kind: 'brick', hp: 1 },
      { x: 420, y: 490, w: 180, h: 18, kind: 'brick', hp: 1 },
    ],
  },
  {
    name: 'Laberinto',
    speed: 1.21,
    balls: [
      { x: 360, y: 140, size: 'XL', vx: 190, vy: 20, type: 'triple' },
      { x: 160, y: 240, size: 'L', vx: -185, vy: 30 },
      { x: 560, y: 240, size: 'M', vx: 175, vy: -30 },
    ],
    platforms: [
      { x: 80, y: 300, w: 200, h: 18, kind: 'solid' },
      { x: 440, y: 300, w: 200, h: 18, kind: 'solid' },
      { x: 260, y: 530, w: 200, h: 18, kind: 'solid' },
      { x: 50, y: 710, w: 150, h: 18, kind: 'brick', hp: 1 },
      { x: 520, y: 710, w: 150, h: 18, kind: 'brick', hp: 1 },
    ],
  },
  {
    name: 'Enjambre',
    speed: 1.25,
    balls: [
      { x: 200, y: 150, size: 'L', vx: 200, vy: 20 },
      { x: 520, y: 150, size: 'L', vx: -200, vy: 20, type: 'bonus' },
      { x: 150, y: 280, size: 'M', vx: 180, vy: 30, type: 'armored' },
      { x: 570, y: 280, size: 'M', vx: -180, vy: 30 },
      { x: 300, y: 210, size: 'S', vx: 140, vy: -20, type: 'zigzag' },
      { x: 420, y: 210, size: 'S', vx: -140, vy: -20 },
    ],
    platforms: [
      { x: 300, y: 430, w: 120, h: 16, kind: 'solid' },
      { x: 120, y: 590, w: 140, h: 16, kind: 'brick', hp: 1 },
      { x: 460, y: 590, w: 140, h: 16, kind: 'brick', hp: 1 },
    ],
  },
  {
    name: 'El gran Popp!',
    speed: 1.3,
    boss: { x: 360, y: 230, hp: 12 },
    balls: [
      { x: 150, y: 160, size: 'M', vx: 170, vy: 20 },
      { x: 570, y: 160, size: 'M', vx: -170, vy: 20 },
      { x: 360, y: 430, size: 'S', vx: 120, vy: -20, type: 'bonus' },
    ],
    platforms: [
      { x: 130, y: 330, w: 160, h: 18, kind: 'brick', hp: 2 },
      { x: 430, y: 330, w: 160, h: 18, kind: 'brick', hp: 2 },
      { x: 300, y: 570, w: 120, h: 16, kind: 'solid' },
    ],
  },
];

/** Número de nivel visible (1-10) a partir del índice de partida. */
export function levelNumberFor(index) {
  return (index % LEVELS.length) + 1;
}

/** Ronda (loop) actual: 0 para la primera vuelta de 10 niveles. */
export function loopFor(index) {
  return Math.floor(index / LEVELS.length);
}

export function getLevel(index) {
  return LEVELS[index % LEVELS.length];
}

// ------------------------------------------------------------
// Desafío diario: nivel generado de forma determinista
// ------------------------------------------------------------
const SIZE_INDEX = { S: 0, M: 1, L: 2, XL: 3 };
const DAILY_TYPES = ['normal', 'normal', 'fast', 'zigzag', 'bonus', 'armored', 'triple'];
const DAILY_SIZES = ['M', 'L', 'M', 'XL', 'S'];

function overlapsPlatform(x, y, r, platforms) {
  for (const p of platforms) {
    const nx = Math.max(p.x, Math.min(x, p.x + p.w));
    const ny = Math.max(p.y, Math.min(y, p.y + p.h));
    if (Math.hypot(x - nx, y - ny) < r + 4) return true;
  }
  return false;
}

/**
 * Genera el nivel del día. La misma fecha produce siempre el mismo nivel
 * para todos los jugadores.
 */
export function makeDailyLevel(seedDate) {
  const rng = mulberry32(hashString('popp-daily-' + seedDate));
  const speed = 1.04 + rng() * 0.2;

  const platforms = [];
  const pCount = 1 + Math.floor(rng() * 2);
  for (let i = 0; i < pCount; i++) {
    const pw = 140 + Math.floor(rng() * 110);
    const x = 40 + rng() * (W - 80 - pw);
    const y = 360 + rng() * 300;
    platforms.push({
      x,
      y,
      w: pw,
      h: 18,
      kind: rng() > 0.5 ? 'solid' : 'brick',
      hp: rng() > 0.5 ? 2 : 1,
    });
  }

  const balls = [];
  const count = 4 + Math.floor(rng() * 3);
  for (let i = 0; i < count; i++) {
    const size = DAILY_SIZES[Math.floor(rng() * DAILY_SIZES.length)];
    const type = DAILY_TYPES[Math.floor(rng() * DAILY_TYPES.length)];
    const r = SIZES[SIZE_INDEX[size]].r;
    let x = 130 + rng() * (W - 260);
    let y = 130 + rng() * 220;
    for (let tries = 0; tries < 14 && overlapsPlatform(x, y, r, platforms); tries++) {
      y = Math.max(110, y - 60);
      if (y <= 115) {
        x = 130 + rng() * (W - 260);
        y = 140 + rng() * 120;
      }
    }
    balls.push({
      x,
      y,
      size,
      type,
      vx: (rng() > 0.5 ? 1 : -1) * (150 + rng() * 100),
      vy: -40 + rng() * 80,
    });
  }

  return { name: 'Desafío diario', speed, balls, platforms, daily: true };
}
