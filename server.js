const express = require('express');
const fs = require('node:fs');
const path = require('node:path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const rootDir = __dirname;

function buildIndexFromSrc() {
  const srcDir = path.join(rootDir, 'src');
  const base = fs.readFileSync(path.join(srcDir, 'shell.html'), 'utf8');
  const scripts = ['catalog.js', 'scenes.js', 'cymatics.js', 'nodes.js', 'render.js', 'app.js']
    .map((name) => fs.readFileSync(path.join(srcDir, name), 'utf8'))
    .join('\n');
  const style = fs.readFileSync(path.join(srcDir, 'style.css'), 'utf8');
  const output = base
    .replace('/* STYLES */', () => style)
    .replace('/* APPLICATION */', () => scripts.replace(/<\/script/gi, '<\\/script'));
  fs.writeFileSync(path.join(rootDir, 'index.html'), output, 'utf8');
}

buildIndexFromSrc();

app.disable('x-powered-by');
app.get('/', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, must-revalidate');
  res.sendFile(path.join(rootDir, 'index.html'));
});
app.use(express.static(rootDir, {
  index: 'index.html',
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('index.html')) {
      res.setHeader('Cache-Control', 'no-store, must-revalidate');
    }
  }
}));

app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, must-revalidate');
  res.sendFile(path.join(rootDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`JD Studio 285 Visual Plug-in Suite listening on http://${HOST}:${PORT}`);
});
