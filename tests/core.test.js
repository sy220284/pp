import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

import { server } from "../server.mjs";
import { domains, find, all, search, steps } from "../web/catalog.js";
import { escape, read, processText, example } from "../web/lab.js";
import {
  initial,
  changeChain,
  concepts,
  brief,
  valid,
  analyse,
  pixels,
  observations,
} from "../web/engine.js";
test("知识条目、关系、素材完整", () => {
  assert.equal(domains.length, 9);
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
  domains.forEach((d, i) => {
    assert.ok(all.filter((x) => x.d === i).length >= 3);
    assert.equal(steps[i].length, 4);
  });
  for (let t of all) {
    assert.notEqual(t.d, find(t.link).d);
    assert.ok(existsSync("web/assets/" + t.img + ".webp"));
    assert.ok(t.how && t.why && t.risk && t.title && t.tags);
    if ([1, 7].includes(t.d))
      assert.equal(new Set([0, 55, 95].map((v) => read(t.id, v))).size, 3);
  }
});
test("口语找效果", () => {
  for (let [q, k] of [
    ["只有伞还是红的", "p0"],
    ["走过", "v0"],
    ["读者", "n0"],
    ["日系", "p3"],
    ["批量命名", "s2"],
  ])
    assert.equal(search(q)[0].id, k);
  assert.equal(search("星际章鱼").length, 0);
});
test("所有案例组合、三方向、锁定、恢复", () => {
  for (let x of all) {
    let db = initial(),
      w = db.work;
    w.topic = "夏日";
    w.avoid = "跑题";
    w.keep = "光线";
    w.chain = [x.id, x.link];
    w.locks = [x.id];
    w.states[x.id] = example(x.id);
    for (let i = 0; i < 20; i++) {
      changeChain(w, "far");
      assert.equal(w.chain[0], x.id);
      assert.notEqual(w.chain[0], w.chain[1]);
      assert.ok(valid(JSON.parse(JSON.stringify(db))));
    }
    assert.equal(new Set(concepts(w).map((t) => t.body)).size, 3);
    assert.match(brief(w), /夏日.*光线.*跑题/s);
  }
});
test("无效备份与文本转义", () => {
  let db = initial();
  assert.ok(valid(db));
  db.likes = ["xx"];
  assert.equal(valid(db), false);
  assert.equal(valid(null), false);
  assert.ok(!escape('<svg onload="evil">').includes("<"));
});
test("取样与文字观察", () => {
  assert.deepEqual(pixels([0, 0, 0, 255]), [0, 0, 0, 0]);
  assert.equal(
    analyse([
      [0, 0, 0, 0],
      [100, 60, 90, 0],
    ]).ids[0],
    "v0",
  );
  assert.equal(observations("你好？").ids[0], "c1");
});
test("软件运行结果", () => {
  assert.deepEqual(processText("s0", "a\na\n b "), ["a", "b"]);
  assert.deepEqual(processText("s1", "Abc\nx", "a"), ["Abc"]);
  assert.deepEqual(processText("s2", "a.png\nb", "秋"), [
    "秋-001.png",
    "秋-002",
  ]);
  assert.deepEqual(processText("s0", ""), []);
});
async function launch(s, t) {
  await new Promise((ok) => s.listen(0, "127.0.0.1", ok));
  t.after(() => {
    s.close();
    s.closeAllConnections();
  });
  return "http://127.0.0.1:" + s.address().port;
}
test("网页仅开放静态资源", async (t) => {
  const u = await launch(server(), t);
  assert.equal(
    (await fetch(u + "/api/generate", { method: "POST" })).status,
    405,
  );
  assert.equal((await fetch(u + "/server.mjs")).status, 404);
});
