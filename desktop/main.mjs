import { app, BrowserWindow, ipcMain, dialog, shell } from "electron";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { runCodex } from "./codex.mjs";
import { Projects } from "./store.mjs";
let win, store, active;
const entry = pathToFileURL(join(import.meta.dirname, "../ui/index.html")).href;
function trusted(e) {
  return (
    e.sender === win?.webContents &&
    e.senderFrame === e.sender.mainFrame &&
    e.senderFrame.url.split("#")[0] === entry
  );
}
function handle(name, fn) {
  ipcMain.handle(name, async (e, arg) => {
    if (!trusted(e)) throw Error("非法来源");
    return fn(arg);
  });
}
async function codex(kind, payload) {
  if (active) throw Error("当前请求还在进行");
  const control = (active = new AbortController());
  const exe = join(
    import.meta.dirname,
    "../runtime/bin",
    process.platform === "win32" ? "codex.exe" : "codex",
  );
  try {
    return await runCodex({
      exe,
      kind,
      payload,
      cwd: join(app.getPath("userData"), "scratch"),
      signal: control.signal,
      timeout: kind === "status" ? 12000 : 180000,
      onProgress: (d) => win?.webContents.send("delta", d),
      onLogin: (url) => shell.openExternal(url),
    });
  } finally {
    if (active === control) active = null;
  }
}
if (
  !app.commandLine.hasSwitch("user-data-dir") &&
  !app.requestSingleInstanceLock()
)
  app.quit();
else {
  app.on("second-instance", () => win?.focus());
  app.whenReady().then(() => {
    const base = app.getPath("userData");
    process.env.CODEX_HOME = join(base, "codex");
    store = new Projects(join(base, "projects"));
    handle("projects", () => store.summary());
    handle("create", (n) => store.create(n));
    handle("select", (id) => store.select(id));
    handle("attach", async () => {
      const { filePaths } = await dialog.showOpenDialog(win, {
        properties: ["openFile"],
        filters: [
          {
            name: "图片与视频",
            extensions: ["jpg", "jpeg", "png", "webp", "mp4", "webm"],
          },
        ],
      });
      if (filePaths.length) store.attach(filePaths[0]);
      return store.summary();
    });
    handle("asset", async (id) => {
      let { file, name } = store.asset(id);
      return { name, bytes: await readFile(file) };
    });
    for (const kind of ["status", "login"]) handle(kind, () => codex(kind));
    handle("run", (p) => codex("task", p));
    handle("cancel", () => active?.abort());
    for (const k of ["load", "save"])
      ipcMain.on(k, (e, value) => {
        try {
          if (!trusted(e)) throw Error();
          e.returnValue =
            k === "load" ? store.load() : (store.save(value), true);
        } catch {
          e.returnValue = false;
        }
      });
    win = new BrowserWindow({
      title: "寻意",
      width: 1440,
      height: 950,
      minWidth: 980,
      minHeight: 660,
      autoHideMenuBar: true,
      webPreferences: {
        preload: join(import.meta.dirname, "preload.cjs"),
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
        webviewTag: false,
      },
    });
    win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    win.webContents.on("will-navigate", (e, url) => {
      if (url.split("#")[0] !== entry) e.preventDefault();
    });
    win.webContents.session.setPermissionRequestHandler((_, __, cb) =>
      cb(false),
    );
    win.webContents.on("will-attach-webview", (e) => e.preventDefault());
    win.webContents.on("did-start-navigation", (_, __, inPage) => {
      if (!inPage) active?.abort();
    });
    win.on("closed", () => {
      win = null;
      app.quit();
    });
    win.loadURL(entry);
  });
  app.on("before-quit", () => {
    active?.abort();
    store?.close();
    store = null;
  });
}
