import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
const mime = {
  js: "text/javascript",
  html: "text/html",
  css: "text/css",
  webp: "image/webp",
};
export function server() {
  return createServer(async (req, res) => {
    const end = (code, msg = "") => {
      res.writeHead(code);
      res.end(msg);
    };
    const host = req.headers.host;
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return end(403);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; media-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'",
    );
    if (req.method === "GET") {
      let file = req.url.split("?")[0].slice(1) || "index.html";
      if (!/^(index\.html|[a-z]+\.js|style\.css|assets\/\d+\.webp)$/.test(file))
        return end(404);
      try {
        let data = await readFile(new URL("./web/" + file, import.meta.url));
        res.setHeader("Content-Type", mime[file.split(".").pop()]);
        return end(200, data);
      } catch {
        return end(404);
      }
    }
    return end(405);
  });
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const port = Number(process.env.PORT || 4170);
  server().listen(port, "127.0.0.1", () =>
    console.log("寻意 http://127.0.0.1:" + port),
  );
}
