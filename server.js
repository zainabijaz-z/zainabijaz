const express = require('express');
const path = require('path');

const loginHandler = require('./api/login');
const logoutHandler = require('./api/logout');
const ghHandler = require('./api/gh');

const app = express();
const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '5mb' }));

// Security and cache headers matching vercel.json
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

app.use('/admin', (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// Mount existing serverless API handlers
function wrap(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res)).catch(next);
  };
}

app.all('/api/login', wrap(loginHandler));
app.all('/api/logout', wrap(logoutHandler));
app.all('/api/gh', wrap(ghHandler));

// Serve public static assets and directories explicitly (keeps /api and /tools private)
app.use('/admin', express.static(path.join(ROOT, 'admin'), { dotfiles: 'deny', index: ['index.html'] }));
app.use('/assets', express.static(path.join(ROOT, 'assets'), { dotfiles: 'deny' }));
app.use('/data', express.static(path.join(ROOT, 'data'), { dotfiles: 'deny' }));

const PUBLIC_ROOT_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/og-image-v2.jpg', 'og-image-v2.jpg'],
  ['/robots.txt', 'robots.txt'],
  ['/sitemap.xml', 'sitemap.xml'],
]);

app.get(Array.from(PUBLIC_ROOT_FILES.keys()), (req, res) => {
  res.sendFile(path.join(ROOT, PUBLIC_ROOT_FILES.get(req.path)));
});

app.use((req, res) => {
  res.status(404).type('text/plain').send('Not Found');
});

app.use((err, req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body.' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Payload too large.' });
  }
  console.error(err);
  if (!res.headersSent) {
    res.status(500).json({ error: 'Server error.' });
  }
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
