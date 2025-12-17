// app.js — minimal realistic HPP + IDOR demo (no external logger, no tokens/auth)
// WARNING: intentionally vulnerable. Run only in a controlled lab.

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3007;

/* ---------------------------
   Minimal middleware
   --------------------------- */
// tiny request logger (no external deps)
app.use((req, res, next) => {
  console.log(`[REQ] ${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// body parsing (may produce arrays for duplicate params)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// serve static files if you have a public folder (optional)
app.use(express.static(path.join(__dirname, 'public')));

/* ---------------------------
   Simulated DB
   --------------------------- */
const books = {
  1: { id: 1, title: 'Secret Ledger', author: 'Unknown', summary: 'Restricted access. Admins only.', cover: '/cover-secret.svg' },
  2: { id: 2, title: 'Node.js for Novices', author: 'A. Dev', summary: 'A beginner guide to Node.js', cover: '/cover-node.svg' },
  3: { id: 3, title: 'HTTP: The Good Parts', author: 'C. Net', summary: 'Deep dive into HTTP semantics', cover: '/cover-http.svg' }
};

/* ---------------------------
   Helpers (unchanged vulnerable behavior)
   --------------------------- */
function asArray(v) {
  if (typeof v === 'undefined' || v === null) return [];
  return Array.isArray(v) ? v : [v];
}
function toNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

/* ---------------------------
   Vulnerable authorization middleware
   - Now: only forbids single-param requests equal to 1
   - Allows any other first value or any duplicated params
   --------------------------- */
function authorizeByFirst(req, res, next) {
  const raw = req.query.book;
  const arr = asArray(raw);
  const first = toNum(arr[0]);

  console.log('[AUTH] raw=', raw, 'first=', first, 'len=', arr.length);

  // No book param provided
  if (arr.length === 0) {
    return res.status(400).type('text/plain').send('missing book');
  }

  // If there is exactly one param and it's 1 => forbid direct access to secret
  if (arr.length === 1 && first === 1) {
    return res.status(403).type('text/html').send('<h1>not that easy bro</h1>');
  }

  // Otherwise allow (this intentionally keeps HPP vulnerability)
  return next();
}

/* ---------------------------
   /view route (vulnerable logic kept)
   - Auth via authorizeByFirst
   - Resource selection uses second param if present
   --------------------------- */
app.get('/view', authorizeByFirst, (req, res) => {
  const raw = req.query.book;
  const arr = asArray(raw);

  const resourceRaw = arr.length >= 2 ? arr[1] : arr[0];
  const resourceId = toNum(resourceRaw);

  console.log('[VIEW] raw=', raw, 'resource=', resourceId);

  if (!resourceId || !books[resourceId]) {
    return res.status(404).type('text/plain').send('Not found');
  }

  if (resourceId === 1) {
    const flagFile = path.join(__dirname, 'protected', 'flag.txt');
    let flag = 'FLAG{missing_flag}';
    try {
      if (fs.existsSync(flagFile)) {
        flag = fs.readFileSync(flagFile, 'utf8').trim();
      }
    } catch (err) {
      console.error('Error reading flag file:', err);
    }

    return res.type('html').send(`<!doctype html>
      <html><head><meta charset="utf-8"><title>${books[resourceId].title}</title></head>
      <body style="font-family:Arial,Helvetica,sans-serif;padding:20px">
        <h1>${books[resourceId].title}</h1>
        <img src="${books[resourceId].cover}" alt="cover" style="width:120px;display:block;margin:10px 0">
        <p><strong>Author:</strong> ${books[resourceId].author}</p>
        <p>${books[resourceId].summary}</p>
        <p><strong>FLAG:</strong> ${flag}</p>
      </body></html>`);
  }

  return res.type('html').send(`<!doctype html>
    <html><head><meta charset="utf-8"><title>${books[resourceId].title}</title></head>
    <body style="font-family:Arial,Helvetica,sans-serif;padding:20px">
      <a href="/">← Back</a>
      <h1>${books[resourceId].title}</h1>
      <img src="${books[resourceId].cover}" alt="cover" style="width:120px;display:block;margin:10px 0">
      <p><strong>Author:</strong> ${books[resourceId].author}</p>
      <p>${books[resourceId].summary}</p>
    </body></html>`);
});

/* ---------------------------
   SVG covers (unchanged)
   --------------------------- */
app.get('/cover-node.svg', (req, res) => {
  res.type('image/svg+xml').send(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='260'><rect width='100%' height='100%' fill='#0ea5e9'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='20' fill='white'>Node.js\\nfor\\nNovices</text></svg>`);
});
app.get('/cover-http.svg', (req, res) => {
  res.type('image/svg+xml').send(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='260'><rect width='100%' height='100%' fill='#60a5fa'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='20' fill='white'>HTTP:\\nThe\\nGood Parts</text></svg>`);
});
app.get('/cover-secret.svg', (req, res) => {
  res.type('image/svg+xml').send(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='260'><rect width='100%' height='100%' fill='#f97316'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='18' fill='white'>Secret\\nLedger</text></svg>`);
});

/* ---------------------------
   Debug endpoint to inspect raw received params
   --------------------------- */
app.get('/debug/params', (req, res) => {
  res.json({
    query: req.query,
    body: req.body,
    note: "If query.book is an array you may be able to trigger HPP issues on other endpoints"
  });
});

/* ---------------------------
   Start server
   --------------------------- */
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Bookshelf HPP-IDOR running at http://localhost:${PORT}`);
});
