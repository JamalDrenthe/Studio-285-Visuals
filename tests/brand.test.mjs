import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root));
const asset = 'assets/brand/';

test('workspace uses one JD mark with local social, browser and app assets', () => {
  const html = read('index.html').toString();
  assert.equal((html.match(/<img class="brand-mark" src="\.\/assets\/brand\/jdlogo-dark-transparent\.png"/g) || []).length, 2);
  assert.doesNotMatch(html, /Google AI Studio|assets\/aistudio|GEMINI_API_KEY|class="stamp"|\bSparkles\b/i);
  const local = [...html.matchAll(/(?:src|href|content)="\.\/(assets\/brand\/[^"]+)"/g)];
  assert.ok(local.length >= 8);
  for (const [, file] of local) assert.ok(existsSync(fileURLToPath(new URL(file, root))), file);
  const manifest = JSON.parse(read(asset+'site.webmanifest'));
  for (const item of manifest.icons) {
    const bytes = read(asset+item.src), [w,h] = item.sizes.split('x').map(Number);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [w,h], item.src);
  }
  for (const [file, w, h] of [['jdlogo-dark-transparent.png',256,162],['jdlogo-mark-light.png',256,162],['apple-touch-icon.png',180,180],['og-image.png',1200,630],['social-avatar.png',1000,1000]]) {
    const bytes=read(asset+file);
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)], [w,h], file);
  }
});

test('both workspace views and all three modes are present in the rebuilt artifact', () => {
  const html = read('index.html').toString();
  for (const id of ['workbench','node-page','stage-dock','mode-2d','mode-3d','mode-4d']) assert.ok(html.includes('id="'+id+'"'), id);
  assert.doesNotMatch(html,/\/\* (STYLES|APPLICATION) \*\//);
});
