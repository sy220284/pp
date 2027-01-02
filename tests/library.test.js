import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { all, domains, find, search } from "../web/catalog.js";
import { phrases, contexts } from "../web/phrases.js";
import { trails, currentTrail } from "../web/trails.js";
import { recipe } from "../web/recipes.js";
import { example, processText, prototype } from "../web/lab.js";
import { initial, brief, valid, changeChain } from "../web/engine.js";

test("扩库校验 · 编号、素材、做法与跨领域引用", () => {
  assert.equal(new Set(all.map((t) => t.title)).size, all.length);
  const images = readdirSync("web/assets").filter((f) => f.endsWith(".webp"));
  const seen = new Set();
  for (const f of images) {
    const bytes = readFileSync("web/assets/" + f);
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", f);
    assert.ok(!seen.has(bytes.toString("base64")), f);
    seen.add(bytes.toString("base64"));
    assert.ok(
      all.some((t) => t.img + ".webp" === f),
      f,
    );
  }
  for (let d = 0; d < domains.length; d++)
    assert.ok(all.filter((t) => t.d === d).length >= 7);
  for (const t of all) {
    assert.match(t.id, /^[pnvubfhcs]\d+$/);
    const { usage, make, transfer } = recipe(t.id);
    for (const str of [
      t.title,
      t.group,
      t.name,
      t.tags,
      t.why,
      t.how,
      t.risk,
      usage,
      make,
      transfer,
    ])
      assert.ok(str?.trim(), t.id);
    assert.notEqual(t.d, find(t.link).d);
    if ([3, 4].includes(t.d)) {
      const s = example(t.id);
      const states = [prototype(t, s), prototype(t, { ...s, on: true })];
      assert.notEqual(...states);
      states.forEach((state) => assert.doesNotMatch(state, /undefined/));
    }
  }
});
test("口语索引 · 每种说法首位命中，口语长句能找到对应案例", () => {
  assert.deepEqual(Object.keys(phrases).sort(), all.map((t) => t.id).sort());
  for (const x of all) {
    assert.ok(contexts[x.id]?.trim(), x.id);
    for (const q of phrases[x.id].split(" "))
      assert.equal(search(q)[0]?.id, x.id, q);
  }
  for (const [q, id] of [
    ["我想写两个人话里有话的那种感觉", "n7"],
    ["要那种踩到哪里就变彩色的效果", "v0"],
    ["怎么让花在前面糊掉后面清楚", "p7"],
    ["我想让电脑帮我把重复的名字删掉", "s0"],
    ["为什么头发会有一圈金边", "p1"],
    ["不想加墙但窗边想有个阅读角", "h2"],
  ])
    assert.ok(
      search(q)
        .slice(0, 3)
        .some((t) => t.id === id),
      q,
    );
});
test("全部跟做练习 · 步骤生成、进度往返、替换后清空和坏数据拦截", () => {
  domains.forEach((_, d) =>
    assert.equal(trails.filter((t) => t.domain === d).length, 3),
  );
  for (const t of trails) {
    const d = t.domain;
    const db = initial(),
      w = db.work;
    assert.equal(new Set(t.ids).size, 3);
    assert.equal(t.actions.length, 3);
    Object.assign(w, {
      mode: 1,
      chain: [...t.ids],
      topic: t.topic,
      done: [false, true],
    });
    for (const id of t.ids) {
      assert.equal(find(id).d, d);
      w.states[id] = example(id);
    }
    assert.ok(valid(JSON.parse(JSON.stringify(db))));
    const draft = brief(w);
    for (const step of [...t.actions, t.check]) assert.ok(draft.includes(step));
    changeChain(w, "far");
    assert.deepEqual(w.done, []);
    assert.equal(currentTrail(w), undefined);
    w.done = ["false"];
    assert.equal(valid(db), false);
  }
});
test("软件实操 · 自然排序、频次、格式和编号", () => {
  assert.deepEqual(processText("s3", "图10\n图2"), ["图2", "图10"]);
  assert.deepEqual(processText("s4", "乙\n甲\n甲"), ["甲 × 2", "乙 × 1"]);
  assert.deepEqual(processText("s5", "AB123\nA12"), [
    "通过 · AB123",
    "检查 · A12",
  ]);
  assert.deepEqual(processText("s6", "a\n \nb"), ["01　a", "02　b"]);
});

import { queries } from "./queries.js";
test("口语长句回归 · 过滤泛词，保留场景、动作与具体效果", () => {
  for (const [q, ids] of queries)
    assert.ok(ids.split(" ").includes(search(q)[0]?.id), q);
});

import { simulate, readingValue, markers } from "../web/tasks.js";
import { workshops } from "../web/workshops.js";
test("九领域新增内容完整，示例与参数匹配", () => {
  for (let d = 0; d < 9; d++)
    assert.equal(workshops.filter((t) => t.d === d).length, 6);
  for (const t of workshops) {
    assert.ok(all.includes(t));
    assert.ok(t.param.trim());
    assert.ok(t.spoken.split(" ").length >= 2);
    assert.ok(t.sample.every((val) => !val.includes("undefined")));
    if ([3, 4].includes(t.d)) {
      for (let v of [0, 55, 100])
        for (let on of [true, false]) {
          const w = initial().work;
          w.chain = [t.id];
          w.states[t.id] = { ...example(t.id), v, on };
          assert.ok(brief(w).includes(readingValue(t, v)));
          assert.ok(brief(w).includes(simulate(t.id, v, on).join("\n")));
        }
    }
  }
});
test("导出、计价和路线决策覆盖临界值", () => {
  assert.ok(simulate("u9", 100, true).join("").includes("剩余 0 张"));
  assert.match(simulate("u12", 0, true).join(""), /0 项/);
  assert.match(simulate("u12", 0, false).join(""), /1 项/);
  assert.ok(simulate("b8", 0, true).includes("不足两杯"));
  assert.equal(readingValue(find("b12"), 55), "30 分钟");
  assert.match(simulate("b12", 55, false).join(""), /迟到 5 分钟/);
  assert.match(simulate("b12", 55, true).join(""), /余 12 分钟/);
});
test("新软件工具按原文替换、核对名单、分组、金额、待办和尾批", () => {
  assert.deepEqual(processText("s7", "a.b\naxb", ".→$&"), ["a$&b", "axb"]);
  assert.match(processText("s7", "one", "→")[0], /旧词/);
  assert.deepEqual(processText("s8", "甲\n甲\n乙\n---\n乙\n丙"), [
    "新增 · 丙",
    "移除 · 甲",
  ]);
  assert.deepEqual(processText("s9", "素材.JPG\na.b.jpg\n.hidden"), [
    "jpg · 素材.JPG、a.b.jpg",
    "无后缀 · .hidden",
  ]);
  assert.deepEqual(processText("s10", "0.1\n0.2"), ["合计 0.30 元"]);
  assert.deepEqual(processText("s10", "0.1\n2.345"), ["第 2 项格式有误"]);
  assert.deepEqual(processText("s11", "[x] 已读\n[ ] 待办\n无标记"), [
    "[ ] 待办",
    "无标记",
  ]);
  assert.deepEqual(processText("s12", "甲\n乙\n丙", "2"), [
    "第 1 组\n1. 甲\n2. 乙",
    "第 2 组\n3. 丙",
  ]);
  assert.match(processText("s12", "甲", "0")[0], /整数/);
});
test("所有短片都有按时间排序的观察点和对应导出说明", () => {
  for (const x of all.filter((t) => t.d === 2)) {
    const w = initial().work;
    w.chain = [x.id];
    w.states[x.id] = example(x.id);
    const draft = brief(w);
    assert.equal(markers[x.id].length, 3);
    let prev = -1;
    for (const [at, label] of markers[x.id]) {
      assert.ok(at > prev && at <= 100);
      prev = at;
      assert.ok(draft.includes(label));
    }
  }
});
