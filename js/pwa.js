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
