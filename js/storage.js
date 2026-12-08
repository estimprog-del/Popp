// ============================================================
// Popp! · Persistencia local (localStorage con manejo de errores)
// ============================================================

const PREFIX = 'popp.';
const VERSION = 1;

export const DEFAULT_SETTINGS = Object.freeze({
  theme: 'neon',
  background: 'auto',
  crt: false,
  difficulty: 'normal',
  musicVol: 60,
  sfxVol: 80,
  touchControls: 'auto',
  accessibility: false,
  muted: false,
});

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function drop(key) {
  try { localStorage.removeItem(PREFIX + key); } catch { /* almacenamiento no disponible */ }
}

// ---------- Ajustes ----------
export function loadSettings() {
  const stored = read('settings', null);
  const merged = { ...DEFAULT_SETTINGS, ...(stored && typeof stored === 'object' ? stored : {}) };
  return sanitizeSettings(merged);
}

export function sanitizeSettings(s) {
  return {
    theme: s.theme === 'retro' ? 'retro' : 'neon',
    background: ['auto', 'sunset', 'grid', 'ruins', 'space'].includes(s.background) ? s.background : 'auto',
    crt: Boolean(s.crt),
    difficulty: ['easy', 'normal', 'hardcore'].includes(s.difficulty) ? s.difficulty : 'normal',
    musicVol: clampInt(s.musicVol, 0, 100, 60),
    sfxVol: clampInt(s.sfxVol, 0, 100, 80),
    touchControls: ['auto', 'always', 'hidden'].includes(s.touchControls) ? s.touchControls : 'auto',
    accessibility: Boolean(s.accessibility),
    muted: Boolean(s.muted),
  };
}

export function saveSettings(settings) {
  return write('settings', { version: VERSION, ...settings });
}

// ---------- Récords ----------
export function loadHighScore() {
  const v = read('highscore', 0);
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

export function saveHighScore(score) {
  return write('highscore', Math.max(0, Math.floor(score)));
}

export function clearHighScore() {
  drop('highscore');
}

// ---------- Consentimiento ----------
export function loadConsent() {
  const c = read('consent', null);
  if (!c || typeof c !== 'object') return null;
  return { ads: Boolean(c.ads), ts: Number(c.ts) || null, version: Number(c.version) || 1 };
}

export function saveConsent(ads) {
  return write('consent', { ads: Boolean(ads), ts: Date.now(), version: 1 });
}

export function clearConsent() {
  drop('consent');
}

// ---------- Utilidades ----------
function clampInt(v, min, max, fallback) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
