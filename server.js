const express = require('express');
const path = require('node:path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const rootDir = __dirname;

app.disable('x-powered-by');
app.use(express.static(rootDir, { index: 'index.html' }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(rootDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`JD Studio 285 Visual Plug-in Suite listening on http://${HOST}:${PORT}`);
});
