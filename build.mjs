// 仅针对本仓库的无依赖、单向导入模块。构建结果不含网关或模型配置。
import { readdir, mkdir, readFile, writeFile } from "node:fs/promises";
const load = (name) =>
  readFile(new URL("./web/" + name, import.meta.url), "utf8");
const names = [
  "knowledge",
  "workshops",
  "phrases",
  "trails",
  "collection",
  "studies",
  "tasks",
  "effects",
  "catalog",
  "lab",
  "recipes",
  "writing",
  "tryouts",
  "optics",
  "course",
  "ideas",
  "engine",
  "practice",
  "feedback",
  "compare",
  "atlas",
  "app",
];
const assets = {};
for (const file of (
  await readdir(new URL("./web/assets/", import.meta.url))
).sort()) {
  if (!/^\d+\.webp$/.test(file)) continue;
  const data = await readFile(new URL("./web/assets/" + file, import.meta.url));
  assets[parseInt(file, 10)] =
    "data:image/webp;base64," + data.toString("base64");
}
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
