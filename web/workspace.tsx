import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
type ListItem = { id: string; name: string };
type ProjectInfo = { id: string; list: ListItem[]; assets: ListItem[] };
interface Studio {
  projects(): Promise<ProjectInfo>;
  create(name: string): Promise<void>;
  select(id: string): Promise<void>;
  attach(): Promise<ProjectInfo>;
  asset(id: string): Promise<{ name: string; bytes: Uint8Array }>;
  status(): Promise<{ ready: boolean; version: string }>;
  login(): Promise<{ ready: boolean }>;
  cancel(): Promise<void>;
}
declare global {
  interface Window {
    studio: Studio;
  }
}
const api = window.studio;
function Workspace() {
  const [info, setInfo] = useState<ProjectInfo>(),
    [status, setStatus] = useState("检测中"),
    [name, setName] = useState(""),
    [error, setError] = useState(""),
    [login, setLogin] = useState(false);
  async function safely(fn: () => Promise<void>) {
    try {
      setError("");
      await fn();
    } catch (err) {
      setError(String(err).split("Error: ").pop() || "操作失败");
    }
  }
  async function check() {
    try {
      const { ready } = await api.status();
      setStatus(ready ? "已连接" : "未登录");
    } catch {
      setStatus("未连接");
    }
  }
  useEffect(() => {
    void safely(async () => setInfo(await api.projects()));
    void check();
  }, []);
  async function sign() {
    setLogin(true);
    try {
      await api.login();
      setStatus("已连接");
    } finally {
      setLogin(false);
    }
  }
  async function openAsset(id: string) {
    let { name, bytes } = await api.asset(id);
    let ext = name.split(".").pop()!.toLowerCase();
    let type = ["mp4", "webm"].includes(ext)
      ? "video/" + ext
      : "image/" + (ext === "jpg" ? "jpeg" : ext);
    window.dispatchEvent(
      new CustomEvent("importAsset", {
        detail: new File([new Uint8Array(bytes)], name, { type }),
      }),
    );
  }
  return (
    <>
      <div className="rail-title">项目空间</div>
      <select
        aria-label="切换项目"
        value={info?.id || ""}
        onChange={(e) => {
          const id = e.target.value;
          void safely(async () => {
            await api.select(id);
            location.reload();
          });
        }}
      >
        {info?.list.map((t) => (
          <option value={t.id} key={t.id}>
            {t.name}
          </option>
        ))}
      </select>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim())
            void safely(async () => {
              await api.create(name);
              location.reload();
            });
        }}
      >
        <input
          aria-label="项目名称"
          placeholder="新项目名称"
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button disabled={!name.trim()} aria-label="新建项目">
          ＋
        </button>
      </form>
      <div className="rail-title">项目素材 · {info?.assets.length || 0}</div>
      <button
        onClick={() => void safely(async () => setInfo(await api.attach()))}
      >
        导入图片或短片
      </button>
      <div className="asset-list">
        {info?.assets.map((a) => (
          <button
            key={a.id}
            title={"分析 " + a.name}
            onClick={() => void safely(() => openAsset(a.id))}
          >
            {a.name}
          </button>
        ))}
      </div>
      <div className="rail-title">Codex · {status}</div>
      {login ? (
        <button onClick={() => api.cancel()}>取消登录</button>
      ) : status === "未登录" ? (
        <button className="active" onClick={() => void safely(sign)}>
          登录 Codex
        </button>
      ) : (
        <button onClick={() => void check()}>检查连接</button>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
let rail = document.createElement("div");
rail.id = "workspace";
document.querySelector("aside")!.appendChild(rail);
document.body.classList.add("desktop");
createRoot(rail).render(<Workspace />);
