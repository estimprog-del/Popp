// ============================================================
// Popp! · Punto de entrada y bucle principal
// ============================================================

import { loadSettings } from './storage.js';
import { W } from './config.js';
import { AudioEngine } from './audio.js';
import { Renderer } from './renderer.js';
import { Input } from './input.js';
import { Game } from './game.js';
import { UI } from './ui.js';
import { initVisitCounter } from './visits.js';
import { registerServiceWorker } from './pwa.js';

const settings = loadSettings();
const audio = new AudioEngine(settings);
const renderer = new Renderer(document.getElementById('game'));

let ui;

const input = new Input({
  onPause: () => {
    if (ui?.anyModalOpen()) ui.closeTopModal();
    else game.togglePause();
  },
  onMute: () => ui?.toggleMute(),
  onGesture: () => audio.ensure(),
});

const game = new Game({
  renderer,
  input,
  audio,
  settings,
  onEvent: (type, payload) => ui?.handleGameEvent(type, payload),
});

ui = new UI({ settings, audio, game, renderer });

input.attach({
  left: document.querySelector('[data-touch="left"]'),
  right: document.querySelector('[data-touch="right"]'),
  fire: document.querySelector('[data-touch="fire"]'),
}, document.getElementById('game'), W);

ui.init();
initVisitCounter();
registerServiceWorker();

// Escalado responsive del campo de juego
const wrap = document.getElementById('canvas-wrap');
if (wrap && 'ResizeObserver' in window) {
  const ro = new ResizeObserver(() => {
    if (ui.isGameVisible()) renderer.resize();
  });
  ro.observe(wrap);
}
window.addEventListener('resize', () => {
  if (ui.isGameVisible()) renderer.resize();
});

// Pausa automática al perder el foco de la pestaña
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'playing') game.pause();
});

// Bucle principal con deltaTime acotado
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  const t = now / 1000;

  ui.drawMenuBackground(t);

  if (game.state === 'playing') game.update(dt);
  if (ui.isGameVisible() && game.state !== 'idle') game.render(t);
  ui.updateHUD(game);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Hook de depuración (útil para pruebas automatizadas)
window.__POPP__ = { game, ui, audio, settings, renderer };
