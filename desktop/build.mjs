import { build } from "vite";
import { cp, readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import { resolve } from "node:path";
const pkg = JSON.parse(await readFile("package.json"));
const root = "dist/client";
await rm(root, { recursive: true, force: true });
await mkdir(root, { recursive: true });
await build({
  root: "web",
  base: "./",
  publicDir: false,
  plugins: [
    {
      name: "workspace",
      transformIndexHtml: {
        order: "pre",
        handler: (html) =>
          html
            .replace(
              "</body>",
              '<script type="module" src="/workspace.tsx"></script></body>',
            )
            .replace("<head>", "<head>")
            .replace(
              "<title>",
              `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; media-src 'self' blob:; connect-src 'none'; base-uri 'none'"><title>`,
            ),
      },
    },
  ],
  build: { outDir: resolve(root, "ui"), emptyOutDir: true },
});
await cp("web/assets", root + "/ui/assets", { recursive: true });
await cp("desktop", root + "/desktop", {
  recursive: true,
  filter: (s) => !s.endsWith("build.mjs"),
});
let vendor =
  "node_modules/@openai/codex-" +
  process.platform +
  "-" +
  process.arch +
  "/vendor";
const dir = (await readdir(vendor))[0];
await cp(vendor + "/" + dir, root + "/runtime", { recursive: true });
await writeFile(
  root + "/package.json",
  JSON.stringify({
    name: "findmind",
    productName: "FindMind",
    version: pkg.version,
    main: "desktop/main.mjs",
    type: "module",
  }),
);
await cp("docs/third-party.md", root + "/NOTICE.md");
await cp("docs/Apache-2.0.txt", root + "/Apache-2.0.txt");
