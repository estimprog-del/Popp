// ============================================================
// Popp! · Fondos procedurales en Canvas
// 4 escenarios (atardecer, grid cyberpunk, ruinas, espacio) en
// dos paletas (retro / neón). La capa estática se cachea; la
// animación se pinta en cada frame con funciones deterministas.
// ============================================================

const MAX_CACHE = 6;
const cache = new Map();

/**
 * Pinta un fondo completo.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} w ancho lógico
 * @param {number} h alto lógico
 * @param {'sunset'|'grid'|'ruins'|'space'} id
 * @param {number} time segundos
 * @param {'retro'|'neon'} theme
 */
export function drawBackground(ctx, w, h, id, time, theme) {
  const painter = PAINTERS[id] || PAINTERS.sunset;
  const key = `${id}|${Math.round(w)}x${Math.round(h)}|${theme}`;
  let base = cache.get(key);
  if (!base) {
    base = document.createElement('canvas');
    base.width = Math.max(1, Math.round(w));
    base.height = Math.max(1, Math.round(h));
    const g = base.getContext('2d');
    painter(g, base.width, base.height, theme, 'static', 0);
    cache.set(key, base);
    if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
  }
  ctx.drawImage(base, 0, 0, w, h);
  painter(ctx, w, h, theme, 'anim', time);
}

/** Pinta solo una capa estática (para previsualizaciones pequeñas). */
export function drawBackgroundStatic(ctx, w, h, id, theme) {
  (PAINTERS[id] || PAINTERS.sunset)(ctx, w, h, theme, 'static', 0);
}

// ---------- utilidades ----------
const TAU = Math.PI * 2;

function rnd(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function disc(g, x, y, r) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}

function ellipse(g, x, y, rx, ry, rot = 0) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, TAU);
  g.fill();
}

function starField(g, w, h, count, color, maxY, seedBase = 1) {
  g.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = rnd(seedBase + i * 3.1) * w;
    const y = rnd(seedBase + i * 7.7 + 13) * maxY;
    const r = 0.5 + rnd(seedBase + i * 1.3 + 5) * 1.6;
    g.globalAlpha = 0.25 + rnd(seedBase + i * 2.9) * 0.7;
    disc(g, x, y, r);
  }
  g.globalAlpha = 1;
}

function vignette(g, w, h, strength = 0.55) {
  const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, `rgba(0,0,0,${strength})`);
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
}

// ---------- Paletas ----------
const PAL = {
  sunset: {
    retro: {
      skyTop: '#1b0b2e', skyMid: '#6d2453', skyLow: '#ff8a4c',
      sun: '#ffd166', sunEdge: '#ff9d5c', glow: 'rgba(255,150,80,',
      far: '#5c1f4a', near: '#2b0e2a', ground: '#160818',
      cloud: 'rgba(255,190,150,', star: '#ffe9c7',
    },
    neon: {
      skyTop: '#07021a', skyMid: '#2a0a4a', skyLow: '#ff2e88',
      sun: '#ffb000', sunEdge: '#ff2e88', glow: 'rgba(255,46,136,',
      far: '#3a1266', near: '#0d0420', ground: '#08020f',
      cloud: 'rgba(255,46,136,', star: '#d9f6ff',
    },
  },
  grid: {
    retro: {
      skyTop: '#12071c', skyMid: '#3a1030', glow: 'rgba(255,94,91,',
      sun: '#ffb000', sunLine: '#3a1030', grid: 'rgba(55,214,196,',
      building: '#1b0b20', window: '#ffcd75', star: '#ffe9c7', ground: '#0a040d',
    },
    neon: {
      skyTop: '#05010f', skyMid: '#1a0535', glow: 'rgba(255,46,136,',
      sun: '#ff2e88', sunLine: '#1a0535', grid: 'rgba(45,226,230,',
      building: '#0b0418', window: '#2de2e6', star: '#cfe9ff', ground: '#030108',
    },
  },
  ruins: {
    retro: {
      skyTop: '#0e0a1f', skyMid: '#3c1a3a', moon: '#ffd9a0', glow: 'rgba(255,217,160,',
      temple: '#1c0f1a', templeLight: '#4a2738', fog: 'rgba(255,170,120,', dust: '#ffd9a0',
      ground: '#120811', star: '#ffe9c7', flame: '#ffb000',
    },
    neon: {
      skyTop: '#05020f', skyMid: '#1b0a33', moon: '#a9e8ff', glow: 'rgba(169,232,255,',
      temple: '#0d0620', templeLight: '#2a1452', fog: 'rgba(120,80,255,', dust: '#9fe8ff',
      ground: '#07030f', star: '#cfe9ff', flame: '#2de2e6',
    },
  },
  space: {
    retro: {
      bg: '#0b0518', neb1: 'rgba(255,94,91,', neb2: 'rgba(255,176,0,', neb3: 'rgba(55,214,196,',
      star: '#ffe9c7', planet: '#ff8a4c', ring: '#ffb000', shade: '#3a1030',
    },
    neon: {
      bg: '#03010a', neb1: 'rgba(255,46,136,', neb2: 'rgba(160,108,255,', neb3: 'rgba(45,226,230,',
      star: '#e9f9ff', planet: '#a06cff', ring: '#2de2e6', shade: '#1a0b36',
    },
  },
};

// ---------- Atardecer / Monte Fuji ----------
function paintSunset(g, w, h, theme, phase, t) {
  const p = PAL.sunset[theme];
  const horizon = h * 0.7;
  const sunX = w * 0.5;
  const sunY = h * 0.46;
  const sunR = Math.min(w, h) * 0.17;

  if (phase === 'static') {
    const sky = g.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, p.skyTop);
    sky.addColorStop(0.5, p.skyMid);
    sky.addColorStop(1, p.skyLow);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, horizon + 2);
    g.fillStyle = p.ground;
    g.fillRect(0, horizon, w, h - horizon);

    starField(g, w, h * 0.42, 60, p.star, h * 0.42, 11);

    // Halo del sol
    const halo = g.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 2.6);
    halo.addColorStop(0, p.glow + '0.38)');
    halo.addColorStop(1, p.glow + '0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, w, horizon);

    // Sol con gradiente
    const sunGrad = g.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
    sunGrad.addColorStop(0, p.sun);
    sunGrad.addColorStop(1, p.sunEdge);
    g.fillStyle = sunGrad;
    disc(g, sunX, sunY, sunR);

    // Bandas clásicas del sol synthwave
    for (let i = 0; i < 5; i++) {
      const yy = sunY + sunR * (0.18 + i * 0.17);
      const thick = sunR * (0.035 + i * 0.022);
      g.fillStyle = p.skyMid;
      g.globalAlpha = 0.85;
      g.fillRect(sunX - sunR, yy, sunR * 2, thick);
    }
    g.globalAlpha = 1;

    // Montañas lejanas
    g.fillStyle = p.far;
    g.beginPath();
    g.moveTo(0, horizon);
    for (let x = 0; x <= w; x += w / 8) {
      const y = horizon - h * (0.06 + rnd(x + 3) * 0.07);
      g.lineTo(x, y);
    }
    g.lineTo(w, horizon);
    g.closePath();
    g.fill();

    // Monte Fuji
    const peakX = w * 0.52;
    const peakY = h * 0.38;
    g.fillStyle = p.near;
    g.beginPath();
    g.moveTo(w * 0.06, horizon);
    g.quadraticCurveTo(w * 0.34, h * 0.5, peakX, peakY);
    g.quadraticCurveTo(w * 0.7, h * 0.5, w * 0.94, horizon);
    g.lineTo(w * 0.94, horizon + 2);
    g.lineTo(w * 0.06, horizon + 2);
    g.closePath();
    g.fill();

    // Nieve de la cima con borde dentado
    const capY = peakY + h * 0.05;
    g.fillStyle = theme === 'retro' ? '#f4d7c6' : '#e9d9ff';
    g.globalAlpha = 0.85;
    g.beginPath();
    g.moveTo(peakX, peakY);
    g.lineTo(peakX + w * 0.055, capY);
    let zig = 0;
    for (let x = peakX + w * 0.055; x >= peakX - w * 0.055; x -= w * 0.014) {
      g.lineTo(x, capY + (zig % 2 ? -h * 0.012 : h * 0.012));
      zig++;
    }
    g.closePath();
    g.fill();
    g.globalAlpha = 1;

    // Suelo y colinas cercanas
    g.fillStyle = p.ground;
    g.beginPath();
    g.moveTo(0, horizon);
    g.quadraticCurveTo(w * 0.3, horizon - h * 0.03, w * 0.55, horizon + h * 0.01);
    g.quadraticCurveTo(w * 0.8, horizon + h * 0.04, w, horizon - h * 0.01);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.closePath();
    g.fill();

    // Nubes
    for (let i = 0; i < 5; i++) {
      const cx = rnd(i * 5.3 + 2) * w;
      const cy = h * (0.1 + rnd(i * 2.1) * 0.22);
      const cw = w * (0.08 + rnd(i + 9) * 0.12);
      g.fillStyle = p.cloud + '0.28)';
      ellipse(g, cx, cy, cw, cw * 0.16);
      ellipse(g, cx + cw * 0.45, cy - cw * 0.06, cw * 0.62, cw * 0.12);
    }

    vignette(g, w, h, 0.45);
  } else {
    // Halo pulsante
    const pulse = 0.85 + Math.sin(t * 1.3) * 0.15;
    const halo = g.createRadialGradient(sunX, sunY, sunR * 0.5, sunX, sunY, sunR * 2.4 * pulse);
    halo.addColorStop(0, p.glow + '0.16)');
    halo.addColorStop(1, p.glow + '0)');
    g.fillStyle = halo;
    g.fillRect(0, 0, w, horizon);

    // Nubes a la deriva
    for (let i = 0; i < 3; i++) {
      const cw = w * (0.1 + rnd(i + 21) * 0.1);
      const span = w + cw * 4;
      const cx = ((rnd(i * 7.1 + 4) * span + t * (6 + i * 3)) % span) - cw * 2;
      const cy = h * (0.16 + i * 0.11);
      g.fillStyle = p.cloud + '0.2)';
      ellipse(g, cx, cy, cw, cw * 0.14);
      ellipse(g, cx + cw * 0.5, cy - cw * 0.05, cw * 0.6, cw * 0.1);
    }
  }
}

// ---------- Ciudad cyberpunk / Grid neón ----------
function paintGrid(g, w, h, theme, phase, t) {
  const p = PAL.grid[theme];
  const horizon = h * 0.6;
  const sunX = w * 0.5;
  const sunR = Math.min(w, h) * 0.2;

  if (phase === 'static') {
    const sky = g.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, p.skyTop);
    sky.addColorStop(1, p.skyMid);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, horizon);
    g.fillStyle = p.ground;
    g.fillRect(0, horizon, w, h - horizon);

    starField(g, w, h * 0.45, 80, p.star, h * 0.45, 31);

    // Sol partido
    const sunGrad = g.createLinearGradient(0, horizon - sunR * 2, 0, horizon);
    sunGrad.addColorStop(0, p.sun);
    sunGrad.addColorStop(1, p.glow + '0.6)');
    g.fillStyle = sunGrad;
    disc(g, sunX, horizon, sunR);
    for (let i = 0; i < 6; i++) {
      const yy = horizon - sunR * (0.25 + i * 0.14);
      g.fillStyle = p.skyMid;
      g.globalAlpha = 0.9;
      g.fillRect(sunX - sunR, yy, sunR * 2, sunR * (0.03 + i * 0.018));
    }
    g.globalAlpha = 1;

    // Horizonte brillante
    const hg = g.createLinearGradient(0, horizon - 3, 0, horizon + 40);
    hg.addColorStop(0, p.glow + '0.55)');
    hg.addColorStop(1, p.glow + '0)');
    g.fillStyle = hg;
    g.fillRect(0, horizon - 3, w, 44);

    // Skyline
    g.fillStyle = p.building;
    for (let i = 0; i < 22; i++) {
      const bw = w * (0.025 + rnd(i * 2.3) * 0.045);
      const bx = (i / 22) * w + rnd(i * 5.7) * w * 0.02;
      const bh = h * (0.05 + rnd(i * 3.1 + 7) * 0.16);
      g.fillRect(bx, horizon - bh, bw, bh + 2);
      // Ventanas
      const cols = Math.max(1, Math.floor(bw / 9));
      const rows = Math.max(1, Math.floor(bh / 12));
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          if (rnd(i * 17 + c * 5 + r * 3.3) > 0.62) {
            g.fillStyle = p.window;
            g.globalAlpha = 0.35 + rnd(i + c + r) * 0.5;
            g.fillRect(bx + 3 + c * 9, horizon - bh + 5 + r * 12, 2.5, 4);
          }
        }
      }
      g.fillStyle = p.building;
      g.globalAlpha = 1;
    }

    vignette(g, w, h, 0.5);
  } else {
    const scroll = (t * 0.55) % 1;

    // Rejilla en perspectiva
    g.save();
    g.lineWidth = Math.max(1, w / 900);
    // Verticales
    for (let k = -9; k <= 9; k++) {
      const bx = w / 2 + k * (w / 5);
      const grad = g.createLinearGradient(0, horizon, 0, h);
      grad.addColorStop(0, p.grid + '0.05)');
      grad.addColorStop(1, p.grid + '0.5)');
      g.strokeStyle = grad;
      g.beginPath();
      g.moveTo(w / 2 + k * 6, horizon);
      g.lineTo(bx, h);
      g.stroke();
    }
    // Horizontales en movimiento (profundidad)
    for (let i = 0; i < 16; i++) {
      const z = (i + scroll) / 16;
      const y = horizon + (h - horizon) * (z * z);
      g.strokeStyle = p.grid + (0.08 + z * 0.45) + ')';
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    g.restore();

    // Brillo pulsante del horizonte
    const pulse = 0.25 + Math.sin(t * 2) * 0.08;
    const hg = g.createLinearGradient(0, horizon - 2, 0, horizon + 34);
    hg.addColorStop(0, p.glow + pulse + ')');
    hg.addColorStop(1, p.glow + '0)');
    g.fillStyle = hg;
    g.fillRect(0, horizon - 2, w, 38);

    // Estrellas parpadeantes
    g.fillStyle = p.star;
    for (let i = 0; i < 26; i++) {
      const x = rnd(100 + i * 3.7) * w;
      const y = rnd(200 + i * 7.3) * h * 0.42;
      g.globalAlpha = 0.15 + 0.6 * Math.abs(Math.sin(t * (0.6 + rnd(i) * 1.4) + i));
      disc(g, x, y, 0.7 + rnd(i + 4) * 1.1);
    }
    g.globalAlpha = 1;
  }
}

// ---------- Templo antiguo / Ruinas ----------
function paintRuins(g, w, h, theme, phase, t) {
  const p = PAL.ruins[theme];
  const horizon = h * 0.78;
  const moonX = w * 0.76;
  const moonY = h * 0.2;
  const moonR = Math.min(w, h) * 0.075;

  if (phase === 'static') {
    const sky = g.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, p.skyTop);
    sky.addColorStop(1, p.skyMid);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, horizon);
    g.fillStyle = p.ground;
    g.fillRect(0, horizon, w, h - horizon);

    starField(g, w, h * 0.6, 90, p.star, h * 0.6, 71);

    // Luna con halo
    const halo = g.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 3.2);
    halo.addColorStop(0, p.glow + '0.3)');
    halo.addColorStop(1, p.glow + '0)');
    g.fillStyle = halo;
    g.fillRect(moonX - moonR * 3.2, moonY - moonR * 3.2, moonR * 6.4, moonR * 6.4);
    g.fillStyle = p.moon;
    disc(g, moonX, moonY, moonR);
    g.fillStyle = p.skyTop;
    g.globalAlpha = 0.25;
    disc(g, moonX + moonR * 0.35, moonY - moonR * 0.2, moonR * 0.16);
    disc(g, moonX - moonR * 0.3, moonY + moonR * 0.28, moonR * 0.1);
    g.globalAlpha = 1;

    // Montañas lejanas
    g.fillStyle = p.temple;
    g.globalAlpha = 0.55;
    g.beginPath();
    g.moveTo(0, horizon);
    for (let x = 0; x <= w; x += w / 6) g.lineTo(x, horizon - h * (0.07 + rnd(x + 9) * 0.08));
    g.lineTo(w, horizon);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;

    // Plataforma / escalinata
    g.fillStyle = p.temple;
    g.fillRect(w * 0.12, horizon - h * 0.035, w * 0.76, h * 0.035);
    g.fillRect(w * 0.18, horizon - h * 0.065, w * 0.64, h * 0.03);
    g.fillRect(w * 0.24, horizon - h * 0.09, w * 0.52, h * 0.025);

    // Columnas
    const colCount = 5;
    for (let i = 0; i < colCount; i++) {
      const cx = w * (0.27 + i * 0.115);
      const broken = i === 1 || i === 3;
      const ch = h * (broken ? 0.2 : 0.3);
      const cw = w * 0.032;
      g.fillStyle = p.temple;
      g.fillRect(cx - cw / 2, horizon - h * 0.09 - ch, cw, ch);
      // Capitel
      g.fillRect(cx - cw * 0.85, horizon - h * 0.09 - ch, cw * 1.7, h * 0.014);
      // Brillo lateral
      g.fillStyle = p.templeLight;
      g.globalAlpha = 0.5;
      g.fillRect(cx - cw / 2, horizon - h * 0.09 - ch, cw * 0.25, ch);
      g.globalAlpha = 1;
    }

    // Arco roto central
    g.strokeStyle = p.temple;
    g.lineWidth = w * 0.02;
    g.beginPath();
    g.arc(w * 0.5, horizon - h * 0.09, w * 0.19, Math.PI * 1.06, Math.PI * 1.94);
    g.stroke();
    // Dintel partido
    g.fillStyle = p.temple;
    g.fillRect(w * 0.3, horizon - h * 0.3, w * 0.17, h * 0.018);
    g.fillRect(w * 0.55, horizon - h * 0.3, w * 0.15, h * 0.018);

    // Suelo
    const gr = g.createLinearGradient(0, horizon, 0, h);
    gr.addColorStop(0, p.ground);
    gr.addColorStop(1, '#000');
    g.fillStyle = gr;
    g.fillRect(0, horizon, w, h - horizon);

    vignette(g, w, h, 0.55);
  } else {
    // Niebla a la deriva
    for (let i = 0; i < 3; i++) {
      const span = w + 300;
      const x = ((rnd(i * 4.7) * span + t * (7 + i * 4)) % span) - 150;
      const y = h * (0.68 + i * 0.08);
      const rx = w * (0.3 + i * 0.08);
      const grad = g.createRadialGradient(x, y, 0, x, y, rx);
      grad.addColorStop(0, p.fog + '0.12)');
      grad.addColorStop(1, p.fog + '0)');
      g.fillStyle = grad;
      ellipse(g, x, y, rx, rx * 0.18);
    }

    // Polvo flotante
    g.fillStyle = p.dust;
    for (let i = 0; i < 34; i++) {
      const seed = i * 3.7;
      const x = (rnd(seed) * w + Math.sin(t * 0.4 + i) * 18 + w) % w;
      const y = (rnd(seed + 1) * h * 0.72 + Math.cos(t * 0.3 + i * 2) * 12 + h) % (h * 0.78);
      g.globalAlpha = 0.1 + 0.3 * Math.abs(Math.sin(t * 0.8 + i));
      disc(g, x, y, 0.8 + rnd(i) * 1.4);
    }
    g.globalAlpha = 1;

    // Antorchas
    for (const fx of [0.25, 0.75]) {
      const x = w * fx;
      const y = horizon - h * 0.12;
      const flick = 0.7 + Math.sin(t * 9 + fx * 20) * 0.18 + Math.sin(t * 23 + fx) * 0.08;
      const grad = g.createRadialGradient(x, y, 2, x, y, 46 * flick);
      grad.addColorStop(0, p.flame + 'cc');
      grad.addColorStop(0.4, p.flame + '44');
      grad.addColorStop(1, p.flame + '00');
      g.fillStyle = grad;
      disc(g, x, y, 48 * flick);
      g.fillStyle = p.flame;
      g.globalAlpha = 0.9;
      ellipse(g, x, y, 3.2, 7 * flick);
      g.globalAlpha = 1;
    }
  }
}

// ---------- Espacio profundo / Nebulosa ----------
function paintSpace(g, w, h, theme, phase, t) {
  const p = PAL.space[theme];
  const planetX = w * 0.78;
  const planetY = h * 0.24;
  const planetR = Math.min(w, h) * 0.11;

  if (phase === 'static') {
    g.fillStyle = p.bg;
    g.fillRect(0, 0, w, h);

    // Nebulosas
    const blobs = [
      { x: 0.28, y: 0.3, r: 0.42, c: p.neb1, a: 0.22 },
      { x: 0.72, y: 0.62, r: 0.5, c: p.neb2, a: 0.18 },
      { x: 0.5, y: 0.85, r: 0.38, c: p.neb3, a: 0.14 },
      { x: 0.82, y: 0.18, r: 0.3, c: p.neb3, a: 0.12 },
    ];
    for (const b of blobs) {
      const grad = g.createRadialGradient(w * b.x, h * b.y, 0, w * b.x, h * b.y, Math.max(w, h) * b.r);
      grad.addColorStop(0, b.c + b.a + ')');
      grad.addColorStop(1, b.c + '0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
    }

    starField(g, w, h, 150, p.star, h, 131);

    // Planeta con anillo
    const halo = g.createRadialGradient(planetX, planetY, planetR * 0.7, planetX, planetY, planetR * 2.2);
    halo.addColorStop(0, p.ring + '33');
    halo.addColorStop(1, p.ring + '00');
    g.fillStyle = halo;
    disc(g, planetX, planetY, planetR * 2.2);

    g.save();
    g.translate(planetX, planetY);
    g.rotate(-0.32);
    g.strokeStyle = p.ring;
    g.globalAlpha = 0.55;
    g.lineWidth = Math.max(1.5, planetR * 0.06);
    g.beginPath();
    g.ellipse(0, 0, planetR * 1.9, planetR * 0.5, 0, 0, TAU);
    g.stroke();
    g.globalAlpha = 0.25;
    g.lineWidth = Math.max(1, planetR * 0.03);
    g.beginPath();
    g.ellipse(0, 0, planetR * 2.25, planetR * 0.62, 0, 0, TAU);
    g.stroke();
    g.restore();

    const pg = g.createRadialGradient(planetX - planetR * 0.35, planetY - planetR * 0.35, planetR * 0.1, planetX, planetY, planetR);
    pg.addColorStop(0, p.planet);
    pg.addColorStop(0.7, p.planet);
    pg.addColorStop(1, p.shade);
    g.fillStyle = pg;
    disc(g, planetX, planetY, planetR);
    g.globalAlpha = 0.22;
    g.fillStyle = p.shade;
    ellipse(g, planetX + planetR * 0.15, planetY + planetR * 0.3, planetR * 0.8, planetR * 0.18, 0.2);
    ellipse(g, planetX - planetR * 0.2, planetY - planetR * 0.1, planetR * 0.55, planetR * 0.12, -0.1);
    g.globalAlpha = 1;

    vignette(g, w, h, 0.5);
  } else {
    // Titileo
    g.fillStyle = p.star;
    for (let i = 0; i < 40; i++) {
      const x = rnd(500 + i * 3.1) * w;
      const y = rnd(700 + i * 7.7) * h;
      g.globalAlpha = 0.15 + 0.65 * Math.abs(Math.sin(t * (0.5 + rnd(i) * 1.5) + i * 1.7));
      disc(g, x, y, 0.6 + rnd(i + 3) * 1.2);
    }
    g.globalAlpha = 1;

    // Cometa ocasional
    const cycle = t % 7;
    if (cycle > 5.6 && cycle < 6.6) {
      const k = (cycle - 5.6) / 1;
      const cx = w * (0.15 + k * 0.5);
      const cy = h * (0.18 + k * 0.2);
      const grad = g.createLinearGradient(cx, cy, cx - 120, cy - 60);
      grad.addColorStop(0, p.star);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = grad;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx - 120, cy - 60);
      g.stroke();
    }

    // Polvo estelar lento
    g.fillStyle = p.star;
    for (let i = 0; i < 18; i++) {
      const x = (rnd(900 + i) * w + t * (2 + i % 3)) % w;
      const y = (rnd(950 + i) * h - t * (1 + (i % 2))) % h;
      g.globalAlpha = 0.12 + 0.2 * Math.abs(Math.sin(t + i));
      disc(g, x, (y + h) % h, 0.8);
    }
    g.globalAlpha = 1;
  }
}

const PAINTERS = {
  sunset: paintSunset,
  grid: paintGrid,
  ruins: paintRuins,
  space: paintSpace,
};
