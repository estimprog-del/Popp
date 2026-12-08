// ============================================================
// Popp! · Persistencia local (localStorage con manejo de errores)
// ============================================================

import { SKINS, TRAILS } from './config.js';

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
  haptics: true,
  language: 'auto',
  skin: 'classic',
  trail: 'none',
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
    haptics: s.haptics !== false,
    language: ['auto', 'es', 'en'].includes(s.language) ? s.language : 'auto',
    skin: SKINS.some((k) => k.id === s.skin) ? s.skin : 'classic',
    trail: TRAILS.some((k) => k.id === s.trail) ? s.trail : 'none',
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

// ---------- Perfil (gemas, desbloqueos y reto diario) ----------
export const DEFAULT_PROFILE = Object.freeze({
  gems: 0,
  skins: ['classic'],
  trails: ['none'],
  daily: null, // { date: 'YYYY-MM-DD', best: number }
});

export function sanitizeProfile(p) {
  const validSkins = SKINS.map((s) => s.id);
  const validTrails = TRAILS.map((t) => t.id);
  const uniq = (arr, valid) => [...new Set((Array.isArray(arr) ? arr : []).filter((id) => valid.includes(id)))];
  const skins = uniq(['classic', ...(Array.isArray(p?.skins) ? p.skins : [])], validSkins);
  const trails = uniq(['none', ...(Array.isArray(p?.trails) ? p.trails : [])], validTrails);
  const daily = p?.daily && typeof p.daily === 'object' && p.daily.date
    ? { date: String(p.daily.date).slice(0, 10), best: Math.max(0, Math.floor(Number(p.daily.best) || 0)) }
    : null;
  return {
    gems: Math.max(0, Math.floor(Number(p?.gems) || 0)),
    skins: skins.length ? skins : ['classic'],
    trails: trails.length ? trails : ['none'],
    daily,
  };
}

export function loadProfile() {
  const stored = read('profile', null);
  return sanitizeProfile({ ...DEFAULT_PROFILE, ...(stored && typeof stored === 'object' ? stored : {}) });
}

export function saveProfile(profile) {
  return write('profile', sanitizeProfile(profile));
}

// ---------- Utilidades ----------
function clampInt(v, min, max, fallback) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
