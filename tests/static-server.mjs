import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("out");
const port = Number(process.env.TEST_PORT || 3074);
const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".woff2": "font/woff2", ".ttf": "font/ttf",
  ".ico": "image/x-icon", ".pdf": "application/pdf",
};
let active = 0;
const waiting = [];
async function slot() {
  if (active >= 8) await new Promise((resolve) => waiting.push(resolve));
  active++;
  return () => { active--; waiting.shift()?.(); };
}
http.createServer(async (req, res) => {
  const release = await slot();
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405).end(); return;
    }
    const pathname = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
    let target = path.resolve(root, "." + pathname);
    if (target !== root && !target.startsWith(root + path.sep)) {
      res.writeHead(403).end(); return;
    }
    try {
      if ((await stat(target)).isDirectory()) target = path.join(target, "index.html");
      const body = await readFile(target);
      res.writeHead(200, { "Content-Type": mime[path.extname(target)] || "application/octet-stream", "Content-Length": body.length, "Cache-Control": "no-store" });
      res.end(req.method === "HEAD" ? undefined : body);
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
      const body = await readFile(path.join(root, "404", "index.html"));
      res.writeHead(404, { "Content-Type": mime[".html"], "Content-Length": body.length });
      res.end(req.method === "HEAD" ? undefined : body);
    }
  } catch (error) {
    res.writeHead(500).end("Local test server error");
    process.stderr.write(String(error) + "\n");
  } finally {
    release();
  }
}).listen(port, "127.0.0.1", () => process.stdout.write(`Serving ${root} on http://127.0.0.1:${port}\n`));
