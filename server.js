// Minimal, fast static file server for the Velcomx site (no dependencies).
// Adds gzip compression + cache headers so local previews mirror a real CDN.
const http = require("http");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = __dirname;
const PORT = process.env.PORT || 4173;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

// Text types worth compressing.
const COMPRESSIBLE = new Set([".html", ".css", ".js", ".json", ".svg", ".xml", ".txt", ".webmanifest"]);
// Fingerprint-free assets still benefit from a sensible cache policy.
const LONG_CACHE = new Set([".css", ".js", ".svg", ".png", ".jpg", ".ico", ".woff2"]);

http
  .createServer((req, res) => {
    let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    if (urlPath === "/") urlPath = "/index.html";
    let filePath = path.join(ROOT, path.normalize(urlPath));
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    // Clean URLs: "/privacy" serves "/privacy/index.html" (matches static-host behaviour).
    if (!path.extname(filePath)) {
      try {
        if (fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, "index.html");
      } catch (_) {
        /* fall through to the 404 below */
      }
    }
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        res.end("<h1>404</h1>");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const headers = {
        "Content-Type": TYPES[ext] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": LONG_CACHE.has(ext)
          ? "public, max-age=31536000, immutable"
          : "public, max-age=0, must-revalidate",
      };

      const acceptsGzip = /\bgzip\b/.test(req.headers["accept-encoding"] || "");
      if (acceptsGzip && COMPRESSIBLE.has(ext)) {
        zlib.gzip(data, (gzErr, gzipped) => {
          if (gzErr) {
            res.writeHead(200, headers);
            res.end(data);
            return;
          }
          headers["Content-Encoding"] = "gzip";
          headers["Vary"] = "Accept-Encoding";
          res.writeHead(200, headers);
          res.end(gzipped);
        });
      } else {
        res.writeHead(200, headers);
        res.end(data);
      }
    });
  })
  .listen(PORT, "127.0.0.1", () => {
    console.log(`Velcomx site running at http://127.0.0.1:${PORT}`);
  });
