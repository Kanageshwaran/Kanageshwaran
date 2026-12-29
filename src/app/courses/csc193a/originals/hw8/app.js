'use strict';
// Security-hardened coursework revision. Original bytes remain in Git history.
// This local teaching API is not a production portfolio backend.
const express = require('express');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('json escape', true);
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  /* Exercise 1: Splendid Circles. Keep the original numeric teaching behavior. */
  app.get('/math/circle/:r', function(req, res) {
    const r = Number(req.params.r);
    if (isNaN(r)) {
      return res.type('text/plain').status(400).send('Error: radius must be a number.');
    }
    return res.json({ area: Math.PI * r * r, circumference: Math.PI * 2 * r });
  });

  /* Exercise 2: Hello, you! Respond with escaped JSON, not executable HTML. */
  app.get('/hello/name', function(req, res) {
    const first = req.query.first;
    const last = req.query.last;
    const missing = [];

    if (typeof first !== 'string' || !first.trim()) missing.push('first');
    if (typeof last !== 'string' || !last.trim()) missing.push('last');
    if (missing.length > 0) {
      return res.status(400).json({ error: 'Missing or invalid required GET parameters: ' + missing.join(', ') });
    }
    if (first.length > 60 || last.length > 60 || /[\u0000-\u001f\u007f]/u.test(first + last)) {
      return res.status(400).json({ error: 'Names must contain 1-60 characters without control characters.' });
    }

    // Express JSON serialization escapes HTML metacharacters when json escape
    // is enabled; the response is application/json and nosniff prevents MIME
    // reinterpretation. No caller-supplied input is sent as HTML.
    return res.json({ message: `Hello ${first} ${last}` });
  });

  return app;
}

if (require.main === module) {
  const PORT = process.env.PORT || 8000;
  createApp().listen(PORT, '127.0.0.1');
}
module.exports = { createApp };
