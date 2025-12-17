// app.js (final)
const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3009;

// Secret flag
const FLAG = 'nexus{D0nt_l3tt_th3m_cl34n_ur_C4Ch3}';

// Simulated cache state
let cached = true;

// Disable ETag generation app-wide
app.set('etag', false);

// Helper: read any of the allowed override headers (case-insensitive)
function getOverrideHeader(req) {
  return (
    req.get('http-method-override') ||
    req.get('x-http-method-override') ||
    req.get('http-method-overide') || // accept common misspelling
    ''
  );
}

// Early middleware: handle PURGE blocking and GET+override purge BEFORE static assets
app.use((req, res, next) => {
  // Log incoming request method and relevant headers for debugging
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - Host: ${req.get('host')} - Override: ${getOverrideHeader(req)}`);

  // 1) Block raw PURGE method
  if (req.method === 'PURGE') {
    res.status(405);
    res.set('Content-Type', 'text/plain; charset=utf-8');
    return res.send('not that easy , but u r in the Right way\n');
  }

  // 2) If GET + override=PURGE -> process purge and return purge-like response (no homepage)
  const override = getOverrideHeader(req).toUpperCase();
  if (req.method === 'GET' && override === 'PURGE' && req.path === '/') {
    // simulate clearing cache
    cached = false;
    console.log(`[+] Simulated purge by ${req.ip} at ${new Date().toISOString()}`);

    // Ensure the purge response is never cached and always returned as full content
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    res.set('Content-Type', 'text/plain; charset=utf-8');

    return res.status(200).send(`Purged\nFLAG: ${FLAG}\n`);
  }

  // 3) If homepage and currently "cached", serve cached placeholder immediately (simulate cache hit)
  if (req.method === 'GET' && req.path === '/' && cached) {
    // serve placeholder directly: bypass static middleware for the homepage cached state
    return res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }

  // 4) otherwise continue to static middleware (assets or origin generation)
  next();
});

// Serve static assets (images, css, etc.). Disable ETag/lastModified here too for consistency.
app.use(express.static(path.join(__dirname, 'public'), {
  etag: false,
  lastModified: false
}));

// If a previous purge happened, the first "origin" GET will regenerate and re-cache
app.get('/', (req, res) => {
  // regenerate/cache once, then set cached = true
  cached = true;
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Simple fallback for other paths
app.use((req, res) => res.status(404).send('Not Found'));

// Start server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
