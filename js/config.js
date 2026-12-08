// ============================================================
// Popp! · Configuración global y constantes de diseño
// ============================================================

/** Resolución lógica del campo de juego. El render escala sin deformar. */
export const W = 720;
export const H = 960;

/** Tamaños de esfera, de pequeña a gigante. */
export const SIZES = [
  { key: 'S', r: 16, score: 200 },
  { key: 'M', r: 24, score: 150 },
  { key: 'L', r: 34, score: 100 },
  { key: 'XL', r: 48, score: 50 },
];

export const GRAVITY = 1250;
export const BASE_BALL_SPEED = 430;
export const MAX_BALLS = 160;

export const PLAYER = {
  w: 74,
  h: 46,
  speed: 560,
  bottomOffset: 26,
};

export const DIFFICULTIES = {
  easy:   { label: 'Fácil',           lives: 4, ballSpeed: 0.84 },
  normal: { label: 'Normal',          lives: 3, ballSpeed: 1 },
  hardcore: { label: 'Arcade Hardcore', lives: 2, ballSpeed: 1.22 },
};

export const THEMES = ['retro', 'neon'];

export const BACKGROUND_IDS = ['sunset', 'grid', 'ruins', 'space'];
export const BACKGROUNDS = [
  { id: 'auto',   label: 'Automático (cambia cada 2 niveles)' },
  { id: 'sunset', label: 'Atardecer Retro / Monte Fuji' },
  { id: 'grid',   label: 'Ciudad Cyberpunk / Grid Neón' },
  { id: 'ruins',  label: 'Templo Antiguo / Ruinas' },
  { id: 'space',  label: 'Espacio Profundo / Nebulosa' },
];

/** Resuelve el fondo según el ajuste y el nivel actual. */
export function resolveBackground(setting, levelNumber) {
  if (setting !== 'auto' && BACKGROUND_IDS.includes(setting)) return setting;
  const idx = Math.floor(Math.max(0, levelNumber - 1) / 2) % BACKGROUND_IDS.length;
  return BACKGROUND_IDS[idx];
}

export const POWERUPS = {
  gem:      { label: 'Gema', weight: 26, color: '#2de2e6' },
  clock:    { label: 'Reloj', weight: 13, color: '#8bd8ff' },
  dynamite: { label: 'Dinamita', weight: 10, color: '#ff8c69' },
  shield:   { label: 'Escudo', weight: 12, color: '#4ade80' },
  oneup:    { label: '1UP', weight: 5, color: '#ff2e88' },
  double:   { label: 'Doble arpón', weight: 12, color: '#ffb000' },
  anchor:   { label: 'Ancla', weight: 11, color: '#a06cff' },
  laser:    { label: 'Láser', weight: 11, color: '#ff2e88' },
};

export const WEAPONS = {
  simple: { label: 'Arpón simple', duration: Infinity },
  double: { label: 'Doble arpón', duration: 22 },
  anchor: { label: 'Ancla', duration: 22 },
  laser:  { label: 'Láser rápido', duration: 12 },
};

export const COMBO_WINDOW = 2.6;
export const COMBO_MAX_MULT = 9;
export const LEVEL_TIME_TARGET = 100; // segundos para bonus de tiempo

/** Skins del cañón. body/accent null = paleta del tema. */
export const SKINS = [
  { id: 'classic', name: 'Clásico', price: 0, body: null, accent: null },
  { id: 'gold', name: 'Oro arcade', price: 30, body: '#ffd166', accent: '#ff8c42' },
  { id: 'candy', name: 'Chicle', price: 50, body: '#ff8fc7', accent: '#7df9ff' },
  { id: 'toxic', name: 'Tóxico', price: 70, body: '#a3ff6b', accent: '#2de2e6' },
];

/** Estelas del jugador. */
export const TRAILS = [
  { id: 'none', name: 'Sin estela', price: 0 },
  { id: 'spark', name: 'Chispas', price: 25 },
  { id: 'neon', name: 'Neón', price: 45 },
];

/** Medallas al completar nivel según tiempo empleado (segundos). */
export const MEDALS = [
  { id: 'gold', maxTime: 45, bonus: 3000 },
  { id: 'silver', maxTime: 70, bonus: 1500 },
  { id: 'bronze', maxTime: 100, bonus: 500 },
];

export function medalForTime(seconds) {
  return MEDALS.find((m) => seconds <= m.maxTime) || null;
}

