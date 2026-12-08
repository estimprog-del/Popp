// ============================================================
// Popp! · PWA: Service Worker e instalación
// ============================================================

let deferredPrompt = null;

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!(location.protocol === 'https:' || local)) return; // SW requiere contexto seguro
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service Worker no registrado:', err);
    });
  });
}

export function setupInstallPrompt({ onAvailable, onInstalled } = {}) {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    onAvailable?.();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    onInstalled?.();
  });
}

export function canInstall() {
  return Boolean(deferredPrompt);
}

export async function promptInstall() {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  try {
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    return choice.outcome === 'accepted';
  } catch {
    deferredPrompt = null;
    return false;
  }
}

// ------------------------------------------------------------
// Actualizaciones: aviso discreto SOLO en el menú principal
// ------------------------------------------------------------
let updateRegistration = null;
let onUpdateReady = null;

/** Empieza a observar si hay una versión nueva esperando. */
export function watchForUpdates(cb) {
  if (!('serviceWorker' in navigator)) return;
  onUpdateReady = cb;
  navigator.serviceWorker.ready.then((reg) => {
    updateRegistration = reg;
    if (reg.waiting && navigator.serviceWorker.controller) onUpdateReady?.();
    reg.addEventListener('updatefound', () => {
      const installing = reg.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        // Solo hay actualización si ya había una versión controlando la página.
        if (installing.state === 'installed' && navigator.serviceWorker.controller) {
          onUpdateReady?.();
        }
      });
    });
  }).catch(() => {});
}

/** Busca actualizaciones. Debe llamarse solo desde la pantalla principal. */
export async function checkForUpdate() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const reg = updateRegistration || await navigator.serviceWorker.ready;
    updateRegistration = reg;
    await reg.update();
  } catch {
    // sin red o SW no disponible: se ignora
  }
}

/** Aplica la actualización esperando y recarga cuando toma el control. */
export function applyUpdate() {
  if (!updateRegistration || !updateRegistration.waiting) {
    location.reload();
    return;
  }
  updateRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
}
