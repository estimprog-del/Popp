// ============================================================
// Popp! · Tarjeta de puntuación compartible (Canvas → PNG)
// ============================================================

import { drawBackground } from './backgrounds.js';
import { resolveBackground } from './config.js';
import { t, getLanguage } from './i18n.js';

const TAU = Math.PI * 2;

const fmt = (n) => Math.max(0, Math.floor(Number(n) || 0))
  .toLocaleString(getLanguage() === 'en' ? 'en-US' : 'es-ES');

function roundRect(g, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}

function drawHeroBall(g, x, y, r, theme) {
  const main = theme === 'retro' ? '#ff5e5b' : '#ff2e88';
  const glow = theme === 'retro' ? '#ffb000' : '#2de2e6';

  g.save();
  g.shadowColor = main;
  g.shadowBlur = 60;
  const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  grad.addColorStop(0, '#ffe6b0');
  grad.addColorStop(0.35, main);
  grad.addColorStop(1, '#4a0a2e');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.shadowBlur = 0;

  g.lineWidth = 8;
  g.strokeStyle = 'rgba(255,255,255,.45)';
  g.stroke();

  // Grieta tipo rayo
  const pts = [
    [x + r * 0.35, y - r * 0.72], [x + r * 0.05, y - r * 0.15],
    [x + r * 0.3, y - r * 0.08], [x - r * 0.2, y + r * 0.35],
    [x + r * 0.02, y + r * 0.42], [x - r * 0.3, y + r * 0.85],
  ];
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(10,2,20,.85)';
  g.lineWidth = r * 0.16;
  g.beginPath();
  pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  g.stroke();
  g.strokeStyle = glow;
  g.shadowColor = glow;
  g.shadowBlur = 24;
  g.lineWidth = r * 0.07;
  g.stroke();
  g.strokeStyle = '#fff';
  g.lineWidth = r * 0.025;
  g.stroke();
  g.restore();
}

/**
 * Genera la tarjeta como Blob PNG.
 * @returns {Promise<Blob>}
 */
export async function createScoreCard({
  score = 0,
  level = 1,
  pops = 0,
  highScore = 0,
  isRecord = false,
  theme = 'neon',
  background = 'auto',
} = {}) {
  const w = 1080;
  const h = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('Canvas no disponible');

  const accent = theme === 'retro' ? '#ffb000' : '#ff2e88';
  const accent2 = theme === 'retro' ? '#37d6c4' : '#2de2e6';
  const fontUI = '"Segoe UI", system-ui, -apple-system, Arial, sans-serif';
  const fontMono = 'ui-monospace, "Cascadia Mono", Consolas, monospace';

  // Fondo procedural del juego
  drawBackground(g, w, h, resolveBackground(background, level), 0, theme);

  // Velo
  const veil = g.createLinearGradient(0, 0, 0, h);
  veil.addColorStop(0, 'rgba(5,3,12,.78)');
  veil.addColorStop(0.5, 'rgba(5,3,12,.5)');
  veil.addColorStop(1, 'rgba(5,3,12,.88)');
  g.fillStyle = veil;
  g.fillRect(0, 0, w, h);

  // Marco
  g.strokeStyle = theme === 'retro' ? 'rgba(255,176,0,.55)' : 'rgba(45,226,230,.45)';
  g.lineWidth = 6;
  roundRect(g, 44, 44, w - 88, h - 88, 22);
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.08)';
  g.lineWidth = 2;
  roundRect(g, 60, 60, w - 120, h - 120, 16);
  g.stroke();

  g.textAlign = 'center';
  g.textBaseline = 'middle';

  // Logo
  const logoGrad = g.createLinearGradient(0, 130, 0, 260);
  logoGrad.addColorStop(0, '#ffffff');
  logoGrad.addColorStop(0.5, accent);
  logoGrad.addColorStop(1, accent2);
  g.fillStyle = logoGrad;
  g.font = `900 128px ${fontUI}`;
  g.shadowColor = accent;
  g.shadowBlur = 40;
  g.fillText('Popp!', w / 2, 200);
  g.shadowBlur = 0;

  // Lema
  g.fillStyle = 'rgba(255,255,255,.72)';
  g.font = `600 30px ${fontUI}`;
  if ('letterSpacing' in g) g.letterSpacing = '10px';
  g.fillText(t('home.tagline').toUpperCase(), w / 2, 292);
  if ('letterSpacing' in g) g.letterSpacing = '0px';

  // Esfera protagonista
  drawHeroBall(g, w / 2, 430, 86, theme);

  // Insignia de récord
  if (isRecord) {
    const bw = 430;
    const bh = 68;
    const bx = (w - bw) / 2;
    const by = 540;
    const bg = g.createLinearGradient(bx, 0, bx + bw, 0);
    bg.addColorStop(0, accent2);
    bg.addColorStop(1, accent);
    g.fillStyle = bg;
    roundRect(g, bx, by, bw, bh, 34);
    g.fill();
    g.fillStyle = '#12061a';
    g.font = `900 30px ${fontMono}`;
    g.fillText(t('card.newRecord'), w / 2, by + bh / 2 + 1);
  }

  // Panel de estadísticas
  const px = 130;
  const py = 640;
  const pw = w - 260;
  const ph = 470;
  g.fillStyle = 'rgba(8,4,18,.72)';
  g.strokeStyle = 'rgba(255,255,255,.14)';
  g.lineWidth = 2.5;
  roundRect(g, px, py, pw, ph, 26);
  g.fill();
  g.stroke();

  // Puntuación grande
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.font = `700 26px ${fontMono}`;
  if ('letterSpacing' in g) g.letterSpacing = '8px';
  g.fillText(t('card.score'), w / 2, py + 70);
  if ('letterSpacing' in g) g.letterSpacing = '0px';

  g.fillStyle = '#ffffff';
  g.font = `900 108px ${fontMono}`;
  g.shadowColor = accent;
  g.shadowBlur = 30;
  g.fillText(fmt(score), w / 2, py + 172);
  g.shadowBlur = 0;

  // Separador
  g.strokeStyle = 'rgba(255,255,255,.12)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(px + 60, py + 250);
  g.lineTo(px + pw - 60, py + 250);
  g.stroke();

  // Tres estadísticas
  const cols = [
    { label: t('card.level'), value: String(level) },
    { label: t('card.pops'), value: fmt(pops) },
    { label: t('card.best'), value: fmt(highScore) },
  ];
  const colW = pw / 3;
  cols.forEach((c, i) => {
    const cx2 = px + colW * i + colW / 2;
    g.fillStyle = 'rgba(255,255,255,.5)';
    g.font = `700 22px ${fontMono}`;
    if ('letterSpacing' in g) g.letterSpacing = '4px';
    g.fillText(c.label, cx2, py + 315);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.fillStyle = i === 2 ? accent2 : '#ffffff';
    g.font = `900 54px ${fontMono}`;
    g.fillText(c.value, cx2, py + 380);
  });

  // Pie
  g.fillStyle = 'rgba(255,255,255,.62)';
  g.font = `700 28px ${fontMono}`;
  g.fillText('estimprog-del.github.io/Popp', w / 2, 1200);

  g.fillStyle = 'rgba(255,255,255,.4)';
  g.font = `500 22px ${fontUI}`;
  g.fillText(t('card.footer'), w / 2, 1250);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo crear la imagen'))), 'image/png');
  });
}

/**
 * Comparte la tarjeta (Web Share con archivos) o la descarga como fallback.
 * @returns {Promise<'shared'|'downloaded'|'cancelled'>}
 */
export async function shareScoreCard(data) {
  const blob = await createScoreCard(data);
  const file = new File([blob], 'popp-score.png', { type: 'image/png' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Popp!', text: t('share.cardText') });
      return 'shared';
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled';
      // fallback a descarga
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'popp-score.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'downloaded';
}
