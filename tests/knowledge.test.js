import test from "node:test";
import assert from "node:assert/strict";
import {
  branches,
  directions,
  comparisons,
  subjectOf,
  exploreKnowledge,
  preset,
} from "../web/knowledge.js";
import { relatedDirections, outputFor } from "../web/atlas.js";
import { find, all, domains, search } from "../web/catalog.js";
import { currentTrail, trails } from "../web/trails.js";
import {
  guidedWork,
  brief,
  initial,
  valid,
  changeChain,
} from "../web/engine.js";
test("知识树 · 每项手法只有一个主目录，所有分支都有对照", () => {
  assert.equal(
    new Set([...branches, ...directions].map((x) => x.key)).size,
    branches.length + directions.length,
  );
  assert.deepEqual(
    branches.flatMap((t) => t.ids).sort(),
    all.map((t) => t.id).sort(),
  );
  domains.forEach((_, d) =>
    assert.ok(branches.filter((t) => t.domain === d).length >= 5),
  );
  for (const b of branches) {
    assert.ok(relatedDirections(b).length, b.key);
    for (const id of b.ids) {
      assert.equal(subjectOf.get(id), b);
      assert.equal(find(id).d, b.domain);
    }
    for (const s of [b.goal, b.name, b.principle, b.problem, b.repair])
      assert.ok(s.trim());
  }
});
test("知识搜索 · 目标、分支、风格名与口头说法", () => {
  for (const b of branches)
    for (const s of [b.name, b.goal])
      assert.equal(exploreKnowledge(s)[0].key, b.key);
  for (const t of directions)
    for (const s of [t.title, t.topic, ...t.tags.split(" ")])
      assert.equal(exploreKnowledge(s)[0].key, t.key);
  assert.equal(exploreKnowledge("我想要那种克制白描的感觉")[0].key, "porch");
  assert.deepEqual(exploreKnowledge("星际章鱼"), []);
});
test("对照样例 · 操作值不同，B 版能生成、保存和恢复，改组合移除旧目标", () => {
  assert.deepEqual(
    Object.keys(comparisons).sort(),
    directions.map((t) => t.key).sort(),
  );
  for (const t of directions) {
    assert.equal(new Set(t.ids).size, 3);
    assert.equal(t.actions.length, 3);
    for (const k of t.ids) assert.equal(find(k).d, t.domain);
    if (comparisons[t.key].raw)
      assert.equal(outputFor(t, 0), preset(t, 1).input);
    else assert.notDeepEqual(preset(t, 0), preset(t, 1));
    assert.notEqual(outputFor(t, 0), outputFor(t, 1));
    const db = initial(),
      w = (db.work = guidedWork(t, {}));
    assert.equal(currentTrail(w), t);
    w.draft = brief(w);
    for (const v of [t.title, t.check, ...t.actions])
      assert.ok(w.draft.includes(v));
    if ([1, 7, 8].includes(t.domain))
      assert.ok(w.draft.includes(outputFor(t, 1)));
    w.done = [true];
    db.history.push({ ...structuredClone(w), at: 1, id: "first" });
    assert.ok(valid(JSON.parse(JSON.stringify(db))));
    changeChain(w, "far");
    assert.equal(w.direction, undefined);
    assert.equal(currentTrail(w), undefined);
    assert.equal(currentTrail(db.history[0]), t);
    w.direction = "missing";
    assert.equal(valid(db), false);
  }
});
test("同一组手法的旧练习与新对照保持各自题目", () => {
  const card = directions.find((t) => t.key === "invite");
  const old = trails.find((t) => t.ids.join() === card.ids.join());
  const a = guidedWork(old, {}),
    b = guidedWork(card, a.states);
  assert.equal(currentTrail(a), old);
  assert.equal(currentTrail(b), card);
  assert.notEqual(brief(a), brief(b));
});

test("每个手法至少用进一个实际创作任务", () => {
  const used = new Set([...directions, ...trails].flatMap((t) => t.ids));
  assert.deepEqual(
    all.filter((t) => !used.has(t.id)).map((t) => t.name),
    [],
  );
  for (let d = 0; d < domains.length; d++)
    assert.ok(directions.filter((t) => t.domain === d).length >= 5);
});

test("口语搜索 · 对照和案例用同一组题目与别名", () => {
  for (const t of directions)
    for (const q of [t.title, t.topic, ...t.tags.split(" ")])
      assert.equal(search(q)[0]?.id, t.ids[0], q);
  for (const [q, key] of [
    ["为什么筛选后什么都没了", "filter"],
    ["我想写那种明明在分手却没有人哭的情节", "porch"],
    ["湖里只留一条小船", "lake"],
    ["想看太阳变成橙子的效果", "citrus"],
    ["想让人知道快递到哪了", "parcel"],
    ["温柔穿搭", "berry"],
    ["小房间想要床下放个书桌", "loft"],
    ["不要把这段通知写得那么冷冰冰", "delay"],
    ["章节第10章排在了第2章前面", "chapters"],
  ]) {
    const t = exploreKnowledge(q)[0];
    assert.equal(t?.key, key, q);
    assert.equal(search(q)[0]?.id, t.ids[0], q);
  }
  assert.deepEqual(exploreKnowledge("为什么我不知道想要什么"), []);
  assert.ok(search("为什么筛选后什么都没了").every((x) => x.d === 3));
  assert.ok(search("小说").length >= 14);
});
