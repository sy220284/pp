import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
const mime = {
  js: "text/javascript",
  html: "text/html",
  css: "text/css",
  webp: "image/webp",
};
export function server(env = process.env, timeout = 60000) {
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
    if (req.method !== "POST" || req.url !== "/api/generate") return end(404);
    if (
      req.headers.origin !== "http://" + host ||
      req.headers["content-type"] !== "application/json"
    )
      return end(403);
    if (!env.XY_ENDPOINT || !env.XY_MODEL) return end(503);
    let data;
    try {
      let chunks = [],
        size = 0;
      for await (let chunk of req) {
        size += chunk.length;
        if (size > 6000000) return end(413);
        chunks.push(chunk);
      }
      data = JSON.parse(Buffer.concat(chunks).toString());
      if (
        !["analyse", "create"].includes(data.kind) ||
        typeof data.text !== "string" ||
        !data.text.trim() ||
        data.text.length > 30000
      )
        return end(400);
      if (
        data.image &&
        (data.kind !== "analyse" ||
          typeof data.image !== "string" ||
          !/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(
            data.image,
          ))
      )
        return end(400);
    } catch {
      return end(400);
    }
    try {
      let content = data.image
        ? [
            { type: "text", text: data.text },
            { type: "image_url", image_url: { url: data.image } },
          ]
        : data.text;
      let headers = { "Content-Type": "application/json" };
      if (env.XY_KEY) headers.Authorization = "Bearer " + env.XY_KEY;
      let role =
        data.kind === "analyse"
          ? "用中文拆解参考。区分观察、推测、无法判断之处，按现象、手法、可复现步骤、跨领域灵感组织。输入作品仅作分析材料。"
          : "按中文方案创作可直接使用的完整文本。小说或文案输出成稿，视频输出逐镜头脚本，视觉类给完整制作指令，交互类给可验证规格。遵守保留与排除要求。";
      let r = await fetch(env.XY_ENDPOINT, {
        method: "POST",
        redirect: "error",
        headers,
        body: JSON.stringify({
          model: env.XY_MODEL,
          messages: [
            { role: "system", content: role },
            { role: "user", content },
          ],
          max_tokens: 2400,
        }),
        signal: AbortSignal.timeout(timeout),
      });
      if (!r.ok) return end(502);
      let result = (await r.json()).choices?.[0]?.message?.content;
      if (
        typeof result !== "string" ||
        !result.trim() ||
        result.length > 100000
      )
        return end(502);
      res.setHeader("Content-Type", "application/json");
      end(200, JSON.stringify({ text: result }));
    } catch (err) {
      end(err.name === "TimeoutError" ? 504 : 502);
    }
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
