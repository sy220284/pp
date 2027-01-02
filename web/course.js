import {
  plots,
  storyCuts,
  storyPair,
  briefs,
  copyCuts,
  copyPair,
} from "./writing.js";
import {
  errands,
  interfaceCuts,
  productCuts,
  simulateChoice,
  datasets,
  dataCuts,
  runLesson,
  sampleData,
} from "./tryouts.js";
import {
  photos,
  outfits,
  spaces,
  films,
  photoCuts,
  outfitCuts,
  spaceCuts,
  timeCuts,
} from "./optics.js";
import { find, domains } from "./catalog.js";
import { subjectOf } from "./knowledge.js";
import { recipe } from "./recipes.js";

export const shelves = [
  photos,
  plots,
  films,
  errands,
  errands,
  outfits,
  spaces,
  briefs,
  datasets,
].map((scenes, d) => ({
  d,
  scenes,
  cuts: [
    photoCuts,
    storyCuts,
    timeCuts,
    interfaceCuts,
    productCuts,
    outfitCuts,
    spaceCuts,
    copyCuts,
    dataCuts,
  ][d],
}));
export const lessonKey = (d, s, i) => "pnvubfhcs"[d] + "-" + s + "-" + i;
export function lessonAt(key) {
  if (typeof key !== "string" || !/^([pnvubfhcs])-\d{1,2}-\d{1,2}$/.test(key))
    return null;
  const [prefix, sceneNo, opNo] = key.split("-"),
    d = "pnvubfhcs".indexOf(prefix),
    s = +sceneNo,
    i = +opNo;
  const { scenes, cuts } = shelves[d],
    scene = scenes[s],
    cut = cuts[i];
  if (!scene || !cut || key !== lessonKey(d, s, i)) return null;
  const [name, goal, method] = cut;
  const anchor = [0, 2, 5, 6].includes(d) ? scene[4] : method;
  const ids = [...new Set([anchor, method])];
  const base = find(method),
    branchInfo = subjectOf.get(method);
  return {
    key,
    d,
    i,
    s,
    name,
    scene,
    ids,
    goal,
    topic: scene[0],
    branch: branchInfo.name,
    principle: base.why,
    make: recipe(method).make,
    trap: base.risk,
    transfer: recipe(method).transfer,
  };
}
export function* courseList(d) {
  const { scenes, cuts } = shelves[d];
  for (let s = 0; s < scenes.length; s++)
    for (let i = 0; i < cuts.length; i++) yield lessonAt(lessonKey(d, s, i));
}
export function lessonSearch(q) {
  const term = q.trim().toLowerCase();
  if (term.length < 2) return [];
  const results = [];
  for (const { d, scenes, cuts } of shelves) {
    const s = scenes.findIndex(
      (scene) =>
        scene[0].toLowerCase().includes(term) ||
        term.includes(scene[0].toLowerCase()),
    );
    const i = cuts.findIndex(
      (cut) =>
        cut[0].toLowerCase().includes(term) ||
        term.includes(cut[0].toLowerCase()),
    );
    if (s >= 0 || i >= 0)
      results.push(lessonAt(lessonKey(d, Math.max(0, s), Math.max(0, i))));
  }
  return results;
}
export function letterPair({ scene, i, d }) {
  return d === 1 ? storyPair(scene, i) : copyPair(scene, i);
}
export function sampleFor(card, side, practice = {}) {
  const { scene, d, i } = card;
  if ([1, 7].includes(d)) return letterPair(card)[side];
  if ([3, 4].includes(d))
    return simulateChoice(scene, d, i, side, practice.state).description;
  if (d === 8) {
    const rows = practice.rows ?? sampleData(scene, i);
    return side
      ? runLesson(i, rows, practice.needle).join("\n") || "没有匹配项"
      : rows;
  }
  return (
    card.topic +
    " · " +
    card.name +
    " · " +
    (side ? "B" : "A") +
    "\n" +
    card.goal +
    (d === 2 ? "\n观察位置 " + (practice.at ?? 35) + "%" : "")
  );
}
export function validPractice(p) {
  if (p === undefined) return true;
  if (!p || !lessonAt(p.key) || ![0, 1].includes(p.side)) return false;
  const st = p.state;
  return (
    (p.at === undefined ||
      (Number.isFinite(p.at) && p.at >= 0 && p.at <= 100)) &&
    (p.rows === undefined ||
      (typeof p.rows === "string" && p.rows.length <= 4000)) &&
    (p.needle === undefined ||
      (typeof p.needle === "string" && p.needle.length <= 40)) &&
    (st === undefined ||
      (!!st &&
        Array.isArray(st.chosen) &&
        st.chosen.length <= 3 &&
        st.chosen.every((v) => [0, 1, 2].includes(v)) &&
        typeof st.alt === "boolean" &&
        typeof st.sent === "boolean" &&
        [0, 1, 2].includes(st.count) &&
        [-1, 0, 1, 2].includes(st.removed) &&
        typeof st.note === "string" &&
        st.note.length <= 80))
  );
}
// 增量内容包只接受纯文本导读与练习索引，不加载脚本或外部资源。
export function checkPack(p) {
  return (
    !!p &&
    p.format === "findmind.lessons/1" &&
    typeof p.id === "string" &&
    /^[a-z0-9-]{1,42}$/.test(p.id) &&
    typeof p.title === "string" &&
    p.title.trim().length > 0 &&
    p.title.length <= 60 &&
    Number.isSafeInteger(p.version) &&
    p.version > 0 &&
    Array.isArray(p.entries) &&
    p.entries.length > 0 &&
    p.entries.length <= 350 &&
    p.entries.every(
      (x) =>
        x &&
        lessonAt(x.key) &&
        typeof x.note === "string" &&
        x.note.length <= 300,
    ) &&
    new Set(p.entries.map((x) => x.key)).size === p.entries.length
  );
}
export function mergePack(list, p) {
  if (!checkPack(p)) throw Error("内容包格式或练习编号有误");
  const previous = list.find((x) => x.id === p.id);
  if (previous?.version >= p.version) throw Error("本机已有相同或更新的版本");
  const result = [
    ...list.filter((x) => x.id !== p.id),
    {
      id: p.id,
      title: p.title,
      version: p.version,
      format: p.format,
      entries: p.entries.map(({ key, note }) => ({ key, note })),
    },
  ];
  if (result.length > 24 || JSON.stringify(result).length > 600000)
    throw Error("内容包过多，请先移除不用的包");
  return result;
}
export function subjectPack(d) {
  return {
    format: "findmind.lessons/1",
    id: "field-" + d,
    version: 1,
    title: domains[d] + "专题",
    entries: Array.from(courseList(d), (t) => ({
      key: t.key,
      note: t.topic + " · " + t.goal,
    })),
  };
}
