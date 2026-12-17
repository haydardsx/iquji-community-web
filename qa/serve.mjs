import { createReadStream, existsSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const root = resolve("preview/doc_build");
if (!existsSync(resolve(root, "review-full.html")))
  throw new Error("Build Preview before running browser tests.");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
};

createServer((request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  const route = pathname.endsWith("/") ? pathname + "index.html" : pathname;
  const file = resolve(root, "." + (extname(route) ? route : route + ".html"));
  if (!file.startsWith(root + sep) || !existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.setHeader(
    "Content-Type",
    types[extname(file)] ?? "application/octet-stream",
  );
  createReadStream(file)
    .on("error", () => response.destroy())
    .pipe(response);
}).listen(4389, "127.0.0.1");
