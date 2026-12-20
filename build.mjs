import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const srcDir = join(process.cwd(), 'src');
const base = readFileSync(join(srcDir, 'shell.html'), 'utf8');
const scripts = ['catalog.js', 'scenes.js', 'cymatics.js', 'nodes.js', 'render.js', 'app.js']
  .map((name) => readFileSync(join(srcDir, name), 'utf8'))
  .join('\n');
const style = readFileSync(join(srcDir, 'style.css'), 'utf8');

const output = base
  .replace('/* STYLES */', () => style)
  .replace('/* APPLICATION */', () => scripts.replace(/<\/script/gi, '<\\/script'));

writeFileSync(join(process.cwd(), 'index.html'), output, 'utf8');
console.log('Built index.html from src/ successfully.');
