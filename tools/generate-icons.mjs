#!/usr/bin/env node
// ============================================================
// Popp! · Generador de iconos PNG (192 y 512) sin dependencias.
// Usa el módulo nativo zlib de Node para escribir PNG reales.
// Uso: node tools/generate-icons.mjs
// ============================================================

import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'assets');

// ---------- Codificador PNG ----------
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filtro None
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride)
      .copy(raw, y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bits por canal
  ihdr[9] = 6;  // RGBA
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- Utilidades de pintura ----------
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));

function blend(px, i, r, g, b, a) {
  if (a <= 0) return;
  const da = px[i + 3] / 255;
  const oa = a + da * (1 - a);
  if (oa <= 0) return;
  px[i] = (r * a + px[i] * da * (1 - a)) / oa;
  px[i + 1] = (g * a + px[i + 1] * da * (1 - a)) / oa;
  px[i + 2] = (b * a + px[i + 2] * da * (1 - a)) / oa;
  px[i + 3] = oa * 255;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
  t = clamp01(t);
  const qx = x1 + dx * t;
  const qy = y1 + dy * t;
  return Math.hypot(px - qx, py - qy);
}

// Puntos de la grieta en coordenadas normalizadas (diseño 512)
const CRACK = [
  [0.586, 0.25], [0.523, 0.387], [0.59, 0.402], [0.469, 0.531],
  [0.523, 0.547], [0.402, 0.656], [0.453, 0.672], [0.383, 0.766],
];

// ---------- Render del icono ----------
function render(size) {
  const SS = size <= 192 ? 4 : 2;
  const S = size * SS;
  const px = new Uint8ClampedArray(S * S * 4);

  const cx = 0.5 * S;
  const cy = 0.4766 * S;
  const R = 0.246 * S;

  // Fondo con degradado y halo central
  for (let y = 0; y < S; y++) {
    const v = y / S;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const glow = Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.46) * 2.0);
      const i = (y * S + x) * 4;
      px[i] = 9 + v * 3 + glow * glow * 54;
      px[i + 1] = 2 + glow * glow * 12;
      px[i + 2] = 22 - v * 8 + glow * glow * 66;
      px[i + 3] = 255;
    }
  }

  // Rayos diagonales suaves
  for (let y = 0; y < S; y++) {
    const v = y / S;
    if (v < 0.45) continue;
    const fade = (1 - (v - 0.45) / 0.55) * 0.16;
    for (let x = 0; x < S; x++) {
      const u = x / S;
      const d1 = Math.abs((u - 0.5) - (v - 0.46) * 0.55);
      const d2 = Math.abs((u - 0.5) + (v - 0.46) * 0.4);
      const d = Math.min(d1, d2);
      if (d < 0.14) {
        const a = (1 - d / 0.14) * fade;
        blend(px, (y * S + x) * 4, 45, 226, 230, a);
      }
    }
  }

  // Halo de la esfera
  const haloR = R * 1.85;
  for (let y = Math.max(0, Math.floor(cy - haloR)); y < Math.min(S, cy + haloR); y++) {
    for (let x = Math.max(0, Math.floor(cx - haloR)); x < Math.min(S, cx + haloR); x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d > haloR) continue;
      const a = Math.pow(1 - d / haloR, 2) * 0.42;
      blend(px, (y * S + x) * 4, 255, 46, 136, a);
    }
  }

  // Cuerpo de la esfera
  for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
    for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d > R) continue;
      const nx = dx / R;
      const ny = dy / R;

      const hl = clamp01(1 - Math.hypot(nx + 0.38, ny + 0.42) / 1.32);
      let r; let g; let b;
      if (hl < 0.6) {
        const k = hl / 0.6;
        r = lerp(92, 255, k);
        g = lerp(8, 46, k);
        b = lerp(48, 136, k);
      } else {
        const k = (hl - 0.6) / 0.4;
        r = 255;
        g = lerp(46, 214, k);
        b = lerp(136, 140, k);
      }

      // Sombra del hemisferio inferior derecho
      const shadow = Math.max(0, nx * 0.55 + ny * 0.8) * 0.34;
      r *= 1 - shadow; g *= 1 - shadow; b *= 1 - shadow;

      // Borde luminoso
      const rim = clamp01((d / R - 0.92) / 0.08);
      r = lerp(r, 255, rim * 0.4);
      g = lerp(g, 190, rim * 0.4);
      b = lerp(b, 220, rim * 0.4);

      const i = (y * S + x) * 4;
      px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = 255;
    }
  }

  // Grieta: capas (sombra, halo cian, núcleo blanco)
  const layers = [
    { halfW: 0.021 * S, color: [16, 3, 26], alpha: 0.92, glow: 0 },
    { halfW: 0.017 * S, color: [45, 226, 230], alpha: 0.5, glow: 1 },
    { halfW: 0.0075 * S, color: [45, 226, 230], alpha: 0.95, glow: 0 },
    { halfW: 0.0032 * S, color: [255, 255, 255], alpha: 1, glow: 0 },
  ];
  for (const layer of layers) {
    for (let s = 0; s < CRACK.length - 1; s++) {
      const [ux1, uy1] = CRACK[s];
      const [ux2, uy2] = CRACK[s + 1];
      const x1 = ux1 * S; const y1 = uy1 * S;
      const x2 = ux2 * S; const y2 = uy2 * S;
      const pad = layer.halfW * (layer.glow ? 2.4 : 1.2) + 2;
      const minX = Math.max(0, Math.floor(Math.min(x1, x2) - pad));
      const maxX = Math.min(S - 1, Math.ceil(Math.max(x1, x2) + pad));
      const minY = Math.max(0, Math.floor(Math.min(y1, y2) - pad));
      const maxY = Math.min(S - 1, Math.ceil(Math.max(y1, y2) + pad));
      const reach = layer.halfW * (layer.glow ? 2.4 : 1);
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const d = distToSegment(x + 0.5, y + 0.5, x1, y1, x2, y2);
          if (d > reach) continue;
          const k = 1 - d / reach;
          const a = layer.alpha * (layer.glow ? k * k : Math.min(1, k * 2.2));
          blend(px, (y * S + x) * 4, layer.color[0], layer.color[1], layer.color[2], a);
        }
      }
    }
  }

  // Chispas
  const sparks = [
    [0.617, 0.297, 0.011, [255, 209, 102]],
    [0.645, 0.344, 0.0065, [255, 209, 102]],
    [0.368, 0.703, 0.009, [255, 209, 102]],
    [0.34, 0.66, 0.0055, [45, 226, 230]],
    [0.558, 0.586, 0.006, [255, 255, 255]],
  ];
  for (const [ux, uy, ur, col] of sparks) {
    const sx = ux * S; const sy = uy * S; const sr = ur * S;
    for (let y = Math.floor(sy - sr); y <= Math.ceil(sy + sr); y++) {
      for (let x = Math.floor(sx - sr); x <= Math.ceil(sx + sr); x++) {
        if (x < 0 || y < 0 || x >= S || y >= S) continue;
        const d = Math.hypot(x - sx, y - sy);
        if (d > sr) continue;
        blend(px, (y * S + x) * 4, col[0], col[1], col[2], 1 - d / sr);
      }
    }
  }

  // Scanlines + viñeta
  const lineStep = Math.max(2, Math.round(3 * SS));
  for (let y = 0; y < S; y++) {
    const scan = y % lineStep === 0 ? 0.93 : 1;
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      const u = x / S;
      const v = y / S;
      const vig = 1 - Math.pow(Math.hypot(u - 0.5, v - 0.5) * 1.2, 2.4) * 0.5;
      px[i] *= scan * vig;
      px[i + 1] *= scan * vig;
      px[i + 2] *= scan * vig;
    }
  }

  // Downsample (supersampling)
  const out = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0; let g = 0; let b = 0; let a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const i = ((y * SS + sy) * S + (x * SS + sx)) * 4;
          r += px[i]; g += px[i + 1]; b += px[i + 2]; a += px[i + 3];
        }
      }
      const n = SS * SS;
      const o = (y * size + x) * 4;
      out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n; out[o + 3] = a / n;
    }
  }
  return out;
}

// ---------- Main ----------
mkdirSync(OUT_DIR, { recursive: true });
for (const size of [192, 512]) {
  const rgba = render(size);
  const png = encodePNG(size, size, rgba);
  const file = join(OUT_DIR, `icon-${size}.png`);
  writeFileSync(file, png);
  console.log(`✔ ${file} (${png.length} bytes)`);
}
console.log('Iconos generados.');
