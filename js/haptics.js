// ============================================================
// Popp! · Háptica móvil (Vibration API, no crítica)
// ============================================================

let enabled = true;

export function setHapticsEnabled(value) {
  enabled = Boolean(value);
}

/**
 * Vibra si el dispositivo lo soporta y el usuario no lo ha desactivado.
 * @param {number|number[]} pattern milisegundos o patrón [vibra, pausa, ...]
 */
export function buzz(pattern) {
  if (!enabled) return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try { navigator.vibrate(pattern); } catch { /* no soportado */ }
}
