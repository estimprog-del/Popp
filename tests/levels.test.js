import test from 'node:test';
import assert from 'node:assert/strict';

import { LEVELS, makeDailyLevel } from '../js/levels.js';
import { SIZES } from '../js/config.js';

const SIZE_INDEX = { S: 0, M: 1, L: 2, XL: 3 };

function overlapsPlatform(x, y, r, platforms) {
  for (const p of platforms) {
    const nx = Math.max(p.x, Math.min(x, p.x + p.w));
    const ny = Math.max(p.y, Math.min(y, p.y + p.h));
    if (Math.hypot(x - nx, y - ny) < r) return true;
  }
  return false;
}

test('hay al menos 10 niveles definidos', () => {
  assert.ok(LEVELS.length >= 10);
});

test('cada nivel tiene nombre, velocidad y esferas válidas dentro del campo', () => {
  for (const level of LEVELS) {
    assert.equal(typeof level.name, 'string');
    assert.ok(level.name.length > 0);
    assert.ok(level.speed >= 1);
    assert.ok(Array.isArray(level.balls));
    for (const b of level.balls) {
      assert.ok(['S', 'M', 'L', 'XL'].includes(b.size), `tamaño inválido en ${level.name}`);
      assert.ok(['normal', 'fast', 'bonus', 'zigzag', 'armored', 'triple'].includes(b.type || 'normal'));
      assert.ok(b.x > 0 && b.x < 720, `x fuera del campo en ${level.name}`);
      assert.ok(b.y > 0 && b.y < 960, `y fuera del campo en ${level.name}`);
    }
  }
});

test('las plataformas caben dentro del campo', () => {
  for (const level of LEVELS) {
    for (const p of level.platforms || []) {
      assert.ok(p.x >= 0 && p.x + p.w <= 720, `plataforma fuera de ancho en ${level.name}`);
      assert.ok(p.y >= 0 && p.y + p.h <= 960, `plataforma fuera de alto en ${level.name}`);
      assert.ok(['solid', 'brick'].includes(p.kind));
      if (p.kind === 'brick') assert.ok((p.hp || 1) >= 1);
    }
  }
});

test('ninguna esfera aparece superpuesta a una plataforma', () => {
  for (const level of LEVELS) {
    const platforms = level.platforms || [];
    for (const b of level.balls) {
      const r = SIZES[SIZE_INDEX[b.size]].r;
      assert.equal(overlapsPlatform(b.x, b.y, r - 1, platforms), false, `solapamiento en ${level.name}`);
    }
  }
});

// OJO: valida solo los datos del nivel; el jefe aún no se instancia en game.js.
test('el nivel 10 define la configuración del jefe', () => {
  assert.ok(LEVELS[9].boss, 'el nivel 10 debe definir un jefe');
  assert.ok(LEVELS[9].boss.hp > 0);
});

test('el desafío diario es determinista para la misma fecha', () => {
  const a = makeDailyLevel('2026-12-08');
  const b = makeDailyLevel('2026-12-08');
  const c = makeDailyLevel('2026-12-09');
  assert.deepEqual(a.balls, b.balls);
  assert.deepEqual(a.platforms, b.platforms);
  assert.notDeepEqual(a.balls, c.balls);
  assert.ok(a.daily);
});

test('el desafío diario no solapa esferas con plataformas', () => {
  for (const day of ['2026-01-01', '2026-06-15', '2026-12-08', '2027-03-30']) {
    const level = makeDailyLevel(day);
    for (const b of level.balls) {
      const r = SIZES[SIZE_INDEX[b.size]].r;
      assert.equal(overlapsPlatform(b.x, b.y, r - 1, level.platforms), false, `solape en ${day}`);
    }
  }
});
