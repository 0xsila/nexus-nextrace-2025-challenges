// app.js
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple endpoint that returns the flag
// It does not try to be secure — the challenge is frontend manipulation.
app.post('/flag', (req, res) => {
  // basic check: only respond if request body contains the expected key
  // (frontend will send this when button is clicked)
  if (req.body && req.body.request === 'get-flag') {
    return res.json({ flag: 'nexus{1n5p3ct_c4n_d000_4_l0t_0f_th1ng55555}' });
  }
  return res.status(400).json({ error: 'bad request' });
});

const PORT = process.env.PORT || 3011;
app.listen(PORT, () => console.log(`CTF server running on http://localhost:${PORT}`));
