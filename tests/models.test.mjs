import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const src = join(root, 'src');

test('all 62 visual plug-in models produce finite, distinct, parameter-responsive geometry', () => {
  const code = ['catalog.js', 'scenes.js']
    .map((x) => readFileSync(join(src, x), 'utf8'))
    .join('\n');

  const result = vm.runInNewContext(
    code +
      `
const inspect = (z) => {
  if (typeof z === 'number' && !Number.isFinite(z)) throw Error('Non-finite value');
  if (typeof z === 'function') return Array.from({ length: 65 }, (_, i) => inspect(z(i / 64)));
  if (Array.isArray(z)) return z.map(inspect);
  if (z !== null && typeof z === 'object') {
    return Object.fromEntries(Object.entries(z).map(([k, v]) => [k, inspect(v)]));
  }
  return z;
};
({
  specs: catalog.map((s) => {
    const base = s.controls.map((c) => c.value);
    const fingerprint = JSON.stringify(inspect(frame(s, base, 0.8, 'Vocal', false)));
    for (const p of ['Vocal', 'Drums', 'Mix']) {
      for (const b of [false, true]) {
        for (const field of ['min', 'max', 'value']) {
          inspect(frame(s, s.controls.map((c) => c[field]), 1.2, p, b));
        }
      }
    }
    const varied = s.controls.some((c, i) => {
      const other = [...base];
      other[i] = c.value === c.max ? c.min : c.max;
      return JSON.stringify(inspect(frame(s, other, 0.8, 'Vocal', false))) !== fingerprint;
    });
    return { id: s.id, name: s.name, group: s.group, controls: s.controls.length, fingerprint, varied };
  }),
});`
  );

  assert.equal(result.specs.length, 62);
  assert.equal(new Set(result.specs.map((z) => z.id)).size, 62);
  assert.equal(new Set(result.specs.map((z) => z.fingerprint)).size, 62);
  assert.deepEqual(
    Array.from({ length: 7 }, (_, i) => result.specs.filter((s) => s.group === i).length),
    [10, 10, 15, 8, 8, 10, 1]
  );
  assert.ok(result.specs.every((s) => s.controls === 3 && s.varied));
});

test('built index.html contains synced title, meta tags, styles, and application code', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('<title>JD Studio 285 · Visual Plug-in Suite</title>'));
  assert.ok(html.includes('property="og:title"'));
  assert.ok(!html.includes('/* STYLES */'));
  assert.ok(!html.includes('/* APPLICATION */'));
});
