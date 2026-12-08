#!/usr/bin/env node
// ============================================================
// Popp! · Genera js/ads-config.js a partir de .env
// Una web estática no puede leer .env en tiempo de ejecución:
// este script lo convierte en un archivo público de configuración.
// Uso: npm run config
// ============================================================

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENV_PATH = join(ROOT, '.env');
const OUT_PATH = join(ROOT, 'js', 'ads-config.js');

let client = '';
let slot = '';

if (existsSync(ENV_PATH)) {
  const text = readFileSync(ENV_PATH, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    if (m[1] === 'ADSENSE_CLIENT') client = m[2].replace(/^['"]|['"]$/g, '').trim();
    if (m[1] === 'ADSENSE_SLOT') slot = m[2].replace(/^['"]|['"]$/g, '').trim();
  }
}

// Solo caracteres válidos de un ID/slot de AdSense
const safe = client.replace(/[^a-zA-Z0-9_-]/g, '');
const safeSlot = slot.replace(/[^a-zA-Z0-9_-]/g, '');

mkdirSync(join(ROOT, 'js'), { recursive: true });
writeFileSync(
  OUT_PATH,
  `// Generado automáticamente por tools/build-config.mjs a partir de .env
// No editar a mano. El ID de AdSense es público (aparece en el HTML servido).
window.POPP_ADSENSE_CLIENT = ${JSON.stringify(safe)};
window.POPP_ADSENSE_SLOT = ${JSON.stringify(safeSlot)};
`,
  'utf8',
);

console.log(safe
  ? `✔ AdSense configurado: ${safe}${safeSlot ? ` · slot ${safeSlot}` : ''}`
  : '✔ ads-config.js generado sin cliente AdSense (vacío)');
