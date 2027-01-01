const { contextBridge, ipcRenderer: ipc } = require("electron");
contextBridge.exposeInMainWorld("studio", {
  projects: () => ipc.invoke("projects"),
  create: (n) => ipc.invoke("create", n),
  select: (id) => ipc.invoke("select", id),
  attach: () => ipc.invoke("attach"),
  asset: (id) => ipc.invoke("asset", id),
  load: () => ipc.sendSync("load"),
  save: (state) => ipc.sendSync("save", state),
  status: () => ipc.invoke("status"),
  login: () => ipc.invoke("login"),
  cancel: () => ipc.invoke("cancel"),
  run: (p) => ipc.invoke("run", p),
  stream: (callback) => {
    const listener = (_, text) => callback(text);
    ipc.on("delta", listener);
    return () => ipc.removeListener("delta", listener);
  },
});
