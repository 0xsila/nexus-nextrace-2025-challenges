// app.js
// Header tampering CTF (no cookies).
// Frontend will send an X-Admin: false header when calling /admin.
// Player must intercept the request and change it to X-Admin: true.

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3006;

// serve static files from public
app.use(express.static(path.join(__dirname, 'public')));

// Admin route: allowed only when incoming request contains header "X-Admin: true"
app.get('/admin', (req, res) => {
  const incoming = req.get('X-Admin');
  if (incoming === 'true') {
    const flagPath = path.join(__dirname, 'protected', 'flag.txt');
    const flag = fs.existsSync(flagPath) ? fs.readFileSync(flagPath, 'utf8').trim() : 'FLAG{missing_flag}';
    return res.send(`<!doctype html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Admin Panel</title>
          <meta name="viewport" content="width=device-width,initial-scale=1">
          <link rel="stylesheet" href="/styles.css">
        </head>
        <body>
          <nav class="nav">
            <div class="container nav-inner">
              <a class="brand" href="/">Acme Web</a>
              <div class="nav-links">
                <a href="/">Home</a>
                <a href="/admin">Admin</a>
              </div>
            </div>
          </nav>

          <main class="container">
            <section class="card admin-card">
              <h1>Admin Panel</h1>
              <p class="muted">Sensitive system controls and logs.</p>
              <div class="flag-box">
                <h3>FLAG</h3>
                <pre>${flag}</pre>
              </div>

              <h3>Recent activity</h3>
              <ul class="log-list">
                <li>2025-10-21 18:00 — Backup completed</li>
                <li>2025-10-21 16:12 — New user created: jdoe</li>
                <li>2025-10-20 22:50 — System update applied</li>
              </ul>

              <p><a class="btn" href="/">Return to site</a></p>
            </section>
          </main>

          <footer class="footer">
            <div class="container">© Acme Web — internal dashboard</div>
          </footer>
        </body>
      </html>`);
  }

  // not authorized
  return res.status(403).send(`<!doctype html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>403 Forbidden</title>
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <link rel="stylesheet" href="/styles.css">
      </head>
      <body>
        <nav class="nav">
          <div class="container nav-inner">
            <a class="brand" href="/">Acme Web</a>
            <div class="nav-links">
              <a href="/">Home</a>
              <a href="/admin">Admin</a>
            </div>
          </div>
        </nav>

        <main class="container">
          <section class="card">
            <h1>403 — Forbidden</h1>
            <p class="muted">You do not have permission to access this resource.</p>
            <p><a class="btn" href="/">Return to site</a></p>
          </section>
        </main>

        <footer class="footer">
          <div class="container">© Acme Web</div>
        </footer>
      </body>
    </html>`);
});

// fallback to index.html for other routes (SPA-style)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Header tampering CTF running at http://localhost:${PORT}`);
});
