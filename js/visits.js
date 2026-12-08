// ============================================================
// Popp! · Contador anónimo de visitas (Abacus)
// https://abacus.jasoncameron.dev
// Sin cookies ni identificadores: solo suma una visita y muestra
// el total. Si la red o el servicio fallan, el contador permanece
// oculto y el juego no se ve afectado.
// ============================================================

const ABACUS_BASE = 'https://abacus.jasoncameron.dev';

// Namespace y clave del contador. El namespace identifica el sitio
// (se recomienda el dominio) y la clave, este juego en concreto.
// Cámbialos si publicas Popp! en otro dominio o quieres otro contador.
export const COUNTER_NAMESPACE = 'estimprog-del.github.io';
export const COUNTER_KEY = 'popp-visits';

// Marca de sesión para no contar dos veces la misma visita al recargar.
// Vive en sessionStorage y se borra al cerrar la pestaña.
const SESSION_FLAG = 'popp.visits.counted';
const REQUEST_TIMEOUT = 6000;

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', '0.0.0.0']);

/** ¿Es un entorno local donde no queremos sumar visitas? */
export function isLocalHost(hostname = '') {
  const host = String(hostname).trim().toLowerCase();
  return host === ''
    || LOCAL_HOSTS.has(host)
    || host.endsWith('.localhost')
    || host.endsWith('.local')
    || host.endsWith('.test');
}

/** Formatea el total para mostrarlo (1234 → «1.234»). */
export function formatVisits(value) {
  return Math.max(0, Math.floor(Number(value) || 0)).toLocaleString('es-ES');
}

/** Extrae el valor numérico de una respuesta de Abacus, o null si no es válida. */
export function parseAbacusValue(payload) {
  let data = payload;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch { return null; }
  }
  const value = Number(data?.value);
  return Number.isFinite(value) && value >= 0 ? Math.floor(value) : null;
}

function readSessionFlag(storage) {
  try { return storage?.getItem(SESSION_FLAG) === '1'; } catch { return false; }
}

function writeSessionFlag(storage) {
  try { storage?.setItem(SESSION_FLAG, '1'); } catch { /* almacenamiento no disponible */ }
}

async function requestCounter(url, fetchFn) {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT) : null;
  try {
    const res = await fetchFn(url, controller ? { signal: controller.signal } : undefined);
    if (!res?.ok) return null;
    return parseAbacusValue(await res.json());
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Suma una visita (una vez por sesión) y pinta el total en la pantalla
 * de inicio. En hosts locales solo consulta el total, nunca lo suma.
 * Devuelve el número mostrado o null si no hay contador.
 */
export async function initVisitCounter({
  hostname = globalThis.location?.hostname ?? '',
  protocol = globalThis.location?.protocol ?? 'https:',
  storage = globalThis.sessionStorage,
  fetchFn = globalThis.fetch?.bind(globalThis),
  element = globalThis.document?.getElementById('visit-counter') ?? null,
  valueElement = globalThis.document?.getElementById('visit-count') ?? null,
  baseUrl = ABACUS_BASE,
  namespace = COUNTER_NAMESPACE,
  key = COUNTER_KEY,
} = {}) {
  if (!element || !valueElement || typeof fetchFn !== 'function') return null;
  if (protocol === 'file:') return null;

  // En localhost (o similar) solo leemos: así puedes previsualizar el
  // contador sin ensuciar el de producción.
  const action = isLocalHost(hostname) || readSessionFlag(storage) ? 'get' : 'hit';
  const url = `${baseUrl}/${action}/${encodeURIComponent(namespace)}/${encodeURIComponent(key)}`;

  const value = await requestCounter(url, fetchFn);
  if (value === null) return null;

  if (action === 'hit') writeSessionFlag(storage);

  valueElement.textContent = formatVisits(value);
  element.classList?.remove('hidden');
  return value;
}
