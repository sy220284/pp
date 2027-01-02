import test from "node:test";
import assert from "node:assert/strict";
import {
  shelves,
  courseList,
  lessonAt,
  sampleFor,
  letterPair,
  subjectPack,
  mergePack,
  checkPack,
} from "../web/course.js";
import { directions, branches } from "../web/knowledge.js";
import { find } from "../web/catalog.js";
import { simulateChoice, runLesson } from "../web/tryouts.js";
import {
  practiceWork,
  guidedWork,
  valid,
  initial,
  brief,
  concepts,
  trial,
  observations,
  changeChain,
} from "../web/engine.js";
import { directionIndex, conflict, personalAngle } from "../web/ideas.js";
import { lightZones, assessReference } from "../web/feedback.js";
test("九领域 · 每组主对照、每个换题组合的关联、保存及双版差异", () => {
  for (const b of branches)
    assert.ok(
      directions.some((t) => b.ids.includes(t.ids[0])),
      b.key,
    );
  const expected = [300, 300, 260, 200, 150, 200, 150, 150, 150];
  const allKeys = new Set();
  for (const { d } of shelves) {
    const list = [...courseList(d)];
    assert.equal(list.length, expected[d]);
    const seen = new Set(),
      pairs = new Set();
    for (const card of list) {
      assert.ok(!allKeys.has(card.key));
      allKeys.add(card.key);
      for (const id of card.ids) assert.equal(find(id).d, d);
      for (const v of [
        card.branch,
        card.name,
        card.goal,
        card.principle,
        card.make,
        card.transfer,
        card.trap,
      ])
        assert.ok(v?.trim(), card.key);
      const pair = [];
      for (const side of [0, 1]) {
        const practice = { key: card.key, side },
          db = initial();
        if ([3, 4].includes(d)) {
          const a = simulateChoice(card.scene, d, card.i, side);
          practice.state = a.state;
          let state = a.state;
          for (const action of [
            "pick0",
            "pick1",
            "pick2",
            "alt",
            "submit",
            "alt",
          ]) {
            const result = simulateChoice(
              card.scene,
              d,
              card.i,
              side,
              state,
              action,
            );
            state = result.state;
            assert.doesNotMatch(result.html, /undefined|NaN/);
          }
          pair.push(a.html);
        } else pair.push(sampleFor(card, side));
        const w = (db.work = practiceWork(card, practice, {}));
        assert.ok(valid(JSON.parse(JSON.stringify(db))));
        const draft = brief(w);
        assert.ok(draft.includes(sampleFor(card, side, practice)), card.key);
        assert.doesNotMatch(draft, /undefined|\[object Object\]|NaN/);
      }
      assert.notEqual(pair[0], pair[1], card.key);
      assert.ok(!pairs.has(pair.join("/")), card.key);
      pairs.add(pair.join("/"));
      pair.forEach((v) => seen.add(v));
    }
    if ([1, 7].includes(d)) assert.equal(seen.size, expected[d] * 2);
  }
  assert.equal(allKeys.size, 1860);
});
test("迁移 · 全部专题四批十二方向，改题后丢弃旧例并尊重排除项", () => {
  for (const c of directions) {
    const w = guidedWork(c, {});
    const original = w.topic;
    const paths = new Set(),
      previews = new Set();
    for (let r = 0; r < 4; r++) {
      w.round = r;
      for (let a = 0; a < 3; a++) {
        w.angle = a;
        paths.add(directionIndex(w));
        w.topic = "师父把最后一炉火交给徒弟";
        w.keep = "炉火";
        w.avoid = "钥匙、车票";
        const first = brief(w);
        assert.ok(first.includes(w.topic) && first.includes("炉火"));
        assert.doesNotMatch(first.split("\n\n避开 · ")[0], /钥匙|车票/);
        assert.ok(!first.includes(original), c.key);
        previews.add(trial(w));
        w.topic = "深夜书店最后一位客人";
        w.keep = "";
        assert.notEqual(
          brief(w).replaceAll(w.topic, "题目"),
          first.replaceAll("师父把最后一炉火交给徒弟", "题目"),
        );
      }
    }
    assert.equal(paths.size, 12);
    assert.equal(previews.size, 12, c.key);
  }
});
test("个人偏好可停用，锁定冲突可识别，创作细节随版本恢复", () => {
  const db = initial(),
    w = (db.work = guidedWork(
      directions.find((c) => c.key === "porch"),
      {},
    ));
  db.tastes = [1, 7];
  assert.equal(personalAngle(0, db), 1);
  db.personal = false;
  assert.equal(personalAngle(0, db), 0);
  w.slots = {
    role: "余舟",
    place: "山门",
    turn: "山门开在海底",
    event: "海水涌出",
    act: "余舟抬起手",
    line: "别往前走。",
    goal: "回家",
  };
  w.keep = "红伞";
  w.avoid = "红伞、烈日";
  assert.deepEqual(conflict(w), ["红伞"]);
  w.avoid = "窗台";
  w.locks = [w.chain[0]];
  assert.ok(valid(JSON.parse(JSON.stringify(db))));
  assert.match(brief(w), /余舟.*回家/);
  changeChain(w, "far");
  assert.equal(w.chain[0], "n7");
  assert.ok(valid(db));
  w.round = 7;
  assert.ok(!valid(db));
});
test("专题包增量更新、回退拦截、未知链接和错误备份隔离", () => {
  let list = [];
  for (let d = 0; d < 9; d++) list = mergePack(list, subjectPack(d));
  assert.equal(list.length, 9);
  const p = subjectPack(1);
  assert.throws(() => mergePack(list, p));
  p.version = 2;
  p.entries[0].note = "<img onerror=0>";
  const next = mergePack(list, p);
  assert.equal(next.length, 9);
  assert.notEqual(next.at(-1).entries[0].note, list[1].entries[0].note);
  p.entries[0].key = "../bad";
  assert.ok(!checkPack(p));
  assert.equal(lessonAt("p-100-1"), null);
  const db = initial();
  db.packs = list;
  assert.ok(valid(db));
  db.work.practice = { key: "p-0-1", side: 2 };
  assert.ok(!valid(db));
});
test("参考分析 · 领域约束、文字线索和九宫格位置", () => {
  const pixels = new Uint8Array(64 * 64 * 4);
  pixels.fill(255, 64 * 4 * 43);
  const grid = lightZones(pixels);
  assert.equal(grid[8], 255);
  assert.equal(grid[0], 0);
  const text = "“回去吧。”\n三年前。\n今天。";
  for (let i = 0; i < 9; i++) {
    const result = assessReference(text, [], [], i, observations(text));
    assert.ok(result.items.length >= 3);
    assert.ok(result.items.every((x) => find(x.id).d === i));
  }
  assert.deepEqual(runLesson(13, "老王\n杜青\n---\n杜青\n刘先生"), [
    "移除 老王",
    "新增 刘先生",
  ]);
  assert.deepEqual(runLesson(1, "A\nB\nA"), ["B", "A"]);
  assert.deepEqual(runLesson(7, "abc\nDef", "bc"), ["abc"]);
});
test("开发集 · 口语提问的前三条含预期手法", async () => {
  const { readFile } = await import("node:fs/promises");
  const { search } = await import("../web/catalog.js");
  const { queries } = JSON.parse(
    await readFile(new URL("speech.json", import.meta.url)),
  );
  for (const { text, accept } of queries)
    assert.ok(
      search(text)
        .slice(0, 3)
        .some((x) => accept.includes(x.id)),
      text,
    );
});
