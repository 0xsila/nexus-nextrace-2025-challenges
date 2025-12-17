
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const FLAG_PATH = path.join(__dirname, 'flag.txt');
let FLAG = 'CTF{missing_flag}';
try {
  FLAG = fs.readFileSync(FLAG_PATH, 'utf8').trim();
} catch (e) {
  console.warn('Warning: cannot read flag.txt — create flag.txt with your flag string.');
}


app.post('/api/verify', (req, res) => {
  const { password } = req.body || {};
  const ok = (password === 'correct-horse-battery-staple');
  res.json({ authorized: ok });
});

app.get('/api/get-file', (req, res) => {
  const header = String(req.get('x-client-authorized') || '').toLowerCase();
  if (header === 'true') {
    
    res.type('text/plain').send(FLAG);
  } else {
    res.status(403).type('text/plain').send('forbidden');
  }
});

const PORT = process.env.PORT || 3008;
app.listen(PORT, () => console.log(`CTF server running on http://localhost:${PORT}`));
