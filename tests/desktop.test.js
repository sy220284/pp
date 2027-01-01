import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough, Writable } from "node:stream";
import { EventEmitter } from "node:events";
import { Projects } from "../desktop/store.mjs";
import { runCodex, turnInput } from "../desktop/codex.mjs";
function temp(t) {
  let path = mkdtempSync(join(tmpdir(), "pp-"));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}
test("项目和素材隔离，重启后恢复", (t) => {
  let root = temp(t),
    p = new Projects(root),
    first = p.id;
  p.attach("web/assets/0.webp");
  let a = p.summary().assets[0];
  p.save('{"schema":1}');
  p.create("另一个");
  assert.equal(p.load(), null);
  assert.throws(() => p.asset(a.id));
  p.select(first);
  p.close();
  p = new Projects(root);
  assert.equal(p.load(), '{"schema":1}');
  assert.equal(p.asset(a.id).name, "0.webp");
  p.close();
});
test("Codex 消息、增量、审批拒绝、完成和取消", async (t) => {
  let frames = [],
    launch = () => {
      let c = new EventEmitter();
      c.stdout = new PassThrough();
      c.stdin = new Writable({
        write(chunk, _, next) {
          let data = JSON.parse(chunk.toString());
          frames.push(data);
          let result = {
            initialize: {},
            "account/read": { account: {} },
            "thread/start": { thread: { id: "th" } },
            "turn/start": { turn: { id: "one" } },
          }[data.method];
          const notify = (m) => c.stdout.write(JSON.stringify(m) + "\n");
          if (result) notify({ id: data.id, result });
          if (data.method === "turn/start")
            setImmediate(() => {
              notify({
                id: 32,
                method: "item/commandExecution/requestApproval",
                params: {},
              });
              notify({
                method: "item/agentMessage/delta",
                params: { threadId: "th", delta: "草稿" },
              });
              notify({
                method: "turn/completed",
                params: {
                  threadId: "th",
                  turn: { id: "one", status: "completed" },
                },
              });
            });
          next();
        },
      });
      return c;
    };
  let options = {
    launch,
    cwd: temp(t),
    kind: "task",
    payload: { kind: "create", text: "写一段" },
  };
  let parts = [];
  assert.deepEqual(
    await runCodex({ ...options, onProgress: (v) => parts.push(v) }),
    { text: "草稿" },
  );
  assert.deepEqual(parts, ["草稿"]);
  assert.equal(
    frames.find((f) => f.method === "thread/start").params.sandbox,
    "read-only",
  );
  assert.ok(frames.find((f) => f.id === 32).error);
  const ac = new AbortController();
  await assert.rejects(
    runCodex({ ...options, signal: ac.signal, onProgress: () => ac.abort() }),
    /取消/,
  );
  assert.ok(frames.some((f) => f.method === "turn/interrupt"));
  assert.throws(() =>
    turnInput({ kind: "analyse", text: "分析", image: "file:///abc" }),
  );
  assert.equal(
    turnInput({
      kind: "analyse",
      text: "分析",
      image: "data:image/png;base64,YQ==",
    })[1].type,
    "image",
  );
});
