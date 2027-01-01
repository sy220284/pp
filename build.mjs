// 仅针对本仓库的无依赖、单向导入模块。构建结果不含网关或模型配置。
import { mkdir, readFile, writeFile } from "node:fs/promises";
const load = (name) =>
  readFile(new URL("./web/" + name, import.meta.url), "utf8");
const names = ["catalog", "lab", "recipes", "engine", "app"];
const assets = await Promise.all(
  Array.from(
    { length: 18 },
    async (_, i) =>
      "data:image/webp;base64," +
      (
        await readFile(new URL("./web/assets/" + i + ".webp", import.meta.url))
      ).toString("base64"),
  ),
);
let js = "const assets=" + JSON.stringify(assets) + ";\n";
for (let name of names) {
  let code = await load(name + ".js");
  code = code
    .replace(/import\s*\{[^}]+\}\s*from\s*['"][^'"]+['"];?/g, "")
    .replace(/^export /gm, "");
  if (name === "lab")
    code = code.replace(
      /const picture\s*=\s*[^;\n]+/,
      "const picture = i => assets[i]",
    );
  if (name === "app") code = "const e=escape;\n" + code;
  js += code + "\n;\n";
}
let style = await load("style.css");
let html = (await load("index.html"))
  .replace(/<link[^>]+style\.css[^>]*>/, () => "<style>" + style + "</style>")
  .replace(
    /<script[^>]+app\.js[^>]*><\/script>/,
    () => '<script type="module">' + js + "</script>",
  );
await mkdir("dist", { recursive: true });
await writeFile("dist/FindMind.html", html);
console.log("离线页面已生成 dist/FindMind.html");
