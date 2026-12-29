/**
 * Security-hardened revision of the supplied AJAX Pets reference exercise.
 * Original coursework bytes remain in Git history. This is a local teaching
 * server, not a production portfolio backend.
 */
"use strict";

const express = require("express");
const { rateLimit } = require("express-rate-limit");
const path = require("node:path");

const PORT = 8080;
const imageRoot = path.resolve(__dirname, "../../../../assets/pets");
const puppyPaths = generateImagePaths("puppy", 49);
const kittyPaths = generateImagePaths("kitty", 13);

function createApp({ limit = 180, windowMs = 60_000 } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", false);

  // This single-user loopback gallery needs only one bounded rate bucket.
  // It covers pages, assets, API calls and rejected paths; caller-supplied
  // forwarded addresses cannot create new buckets or bypass the quota.
  const limiter = rateLimit({
    windowMs,
    limit,
    keyGenerator: () => "local-gallery",
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many requests. Try again shortly." }
  });
  app.use(limiter);

  // Serve only the public teaching files by exact route. Never mount the
  // exercise directory (which also contains server source and manifests).
  for (const [route, filename] of [
    ["/", "ajaxpets.html"],
    ["/ajaxpets.html", "ajaxpets.html"],
    ["/ajaxpets.css", "ajaxpets.css"],
    ["/ajaxpets.js", "ajaxpets.js"]
  ]) {
    app.get(route, (_req, res) => {
      res.sendFile(filename, { root: __dirname, dotfiles: "deny" });
    });
  }

  // Every image route and filename comes from fixed, known gallery data.
  // Request paths are never used to construct filesystem paths.
  for (const imagePath of new Set([...puppyPaths, ...kittyPaths])) {
    const filename = path.basename(imagePath);
    app.get(imagePath, (_req, res) => {
      res.sendFile(filename, { root: imageRoot, dotfiles: "deny" });
    });
  }

  app.get("/api/pets", (req, res) => {
    const animal = req.query.animal;
    if (animal === "puppy") return res.json(puppyPaths);
    if (animal === "kitty") return res.json(kittyPaths);
    return res.status(400).json({ error: "Invalid animal type. Must be 'puppy' or 'kitty'." });
  });

  app.use((_req, res) => res.status(404).json({ error: "Not found." }));
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    return res.status(error.status === 404 ? 404 : 500)
      .json({ error: error.status === 404 ? "Not found." : "Request could not be served." });
  });
  return app;
}

/** Generate the fixed image paths for the supplied gallery dataset. */
function generateImagePaths(base, count) {
  const imagePaths = [];
  for (let i = 1; i <= count; i++) {
    imagePaths.push(`/images/${base}${i.toString().padStart(2, "0")}.jpg`);
  }
  if (base === "puppy") {
    imagePaths.push(...[1, 2, 3, 4, 5, 6, 7, 9].map(i => `/images/puppy${i}.jpg`));
  }
  return imagePaths;
}

if (require.main === module) {
  createApp().listen(PORT, "127.0.0.1", () => {
    console.log(`Local teaching server listening at http://127.0.0.1:${PORT}/`);
  });
}
module.exports = { createApp };
