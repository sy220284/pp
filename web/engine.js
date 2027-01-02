import { findDirection, comparisons, preset } from "./knowledge.js";
import { simulate, readingValue, fields, markers } from "./tasks.js";
import { currentTrail } from "./trails.js";
import { recipe } from "./recipes.js";
import { all, find, domains, steps, search } from "./catalog.js";
import { example, read, processText, params } from "./lab.js";
export const fresh = () => ({
  chain: [],
  locks: [],
  states: {},
  topic: "",
  keep: "",
  avoid: "",
  parent: "",
  mode: 0,
  angle: 0,
  draft: "",
});
export const initial = () => ({
  schema: 1,
  likes: [],
  history: [],
  seen: [],
  personal: true,
  work: fresh(),
});
export function valid(db) {
  const arr = (a, n = Infinity) =>
    Array.isArray(a) &&
    a.length <= n &&
    a.every((k) => !!find(k)) &&
    new Set(a).size === a.length;
  const str = (v) => typeof v === "string" && v.length < 500000;
  function check(w) {
    return (
      w &&
      arr(w.chain, 4) &&
      (w.direction === undefined ||
        findDirection(w.direction)?.ids.join() === w.chain.join()) &&
      arr(w.locks, 4) &&
      w.locks.every((k) => w.chain.includes(k)) &&
      [0, 1, 2, 3].includes(w.mode) &&
      (w.done === undefined ||
        (Array.isArray(w.done) &&
          w.done.length <= 4 &&
          w.done.every((d) => typeof d === "boolean" || d === null))) &&
      [0, 1, 2].includes(w.angle) &&
      [w.topic, w.keep, w.avoid, w.parent, w.draft].every(str) &&
      w.states &&
      typeof w.states === "object" &&
      !Array.isArray(w.states) &&
      Object.entries(w.states).every(
        ([k, s]) =>
          find(k) &&
          s &&
          [s.v, s.time].every(
            (v) => Number.isFinite(v) && v >= 0 && v <= 100,
          ) &&
          [0.5, 1, 2].includes(s.speed) &&
          (s.studyCopy === undefined || typeof s.studyCopy === "boolean") &&
          typeof s.on === "boolean" &&
          str(s.input) &&
          str(s.q),
      ) &&
      w.chain.every((k) => Object.hasOwn(w.states, k))
    );
  }
  return !!(
    db &&
    db.schema === 1 &&
    typeof db.personal === "boolean" &&
    arr(db.likes) &&
    arr(db.seen) &&
    check(db.work) &&
    Array.isArray(db.history) &&
    db.history.every(
      (z) =>
        check(z) &&
        z.chain.length &&
        /^[a-z0-9-]{1,60}$/.test(z.id) &&
        typeof z.id === "string" &&
        Number.isFinite(z.at),
    )
  );
}
export function changeChain(w, kind) {
  let before = w.chain.join();
  let pool = all.filter((x) => !w.chain.includes(x.id));
  if (!w.chain.length) w.chain = ["v0"];
  w.chain = w.chain.map((k) => {
    if (w.locks.includes(k)) return k;
    let candidates = pool.filter((x) => kind === "far" || x.d === find(k).d);
    if (!candidates.length) return k;
    let pick = candidates[Math.floor(Math.random() * candidates.length)];
    pool = pool.filter((x) => x !== pick);
    return pick.id;
  });
  if (before !== w.chain.join()) {
    w.done = [];
    delete w.direction;
  }
  for (let k of w.chain) w.states[k] ??= example(k);
}
export function observations(text) {
  let rows = text.trim().split(/\n+/),
    q = (text.match(/[?？]/g) || []).length,
    mean =
      text.length /
      Math.max(1, text.split(/[。！？!?]/).filter((v) => v.trim()).length);
  let hits = search(text.slice(0, 200));
  return {
    facts: `${rows.length} 段，共 ${text.length} 个字符，${q} 处问号。每句约 ${Math.round(mean)} 字。`,
    ids: [
      ...new Set([
        q ? "c1" : mean < 14 ? "n3" : "n2",
        ...hits.map((t) => t.id),
        "n0",
        "c0",
      ]),
    ].slice(0, 4),
  };
}
export function pixels(a) {
  let sum = 0,
    sat = 0,
    sq = 0,
    warm = 0;
  for (let i = 0; i < a.length; i += 4) {
    let [r, g, b] = [a[i], a[i + 1], a[i + 2]],
      l = r * 0.3 + g * 0.59 + b * 0.11;
    sum += l;
    sq += l * l;
    sat += Math.max(r, g, b) - Math.min(r, g, b);
    warm += r - b;
  }
  let n = a.length / 4;
  return [
    sum / n,
    Math.sqrt(Math.max(0, sq / n - (sum / n) ** 2)),
    sat / n,
    warm / n,
  ];
}
export function analyse(samples) {
  let avg = samples[0].map((_, i) =>
    Math.round(samples.reduce((sum, a) => sum + a[i], 0) / samples.length),
  );
  let [l, c, s, w] = avg;
  return {
    facts: `取样 ${samples.length} 帧。平均亮度 ${l}/255，亮度标准差 ${c}，通道差均值 ${s}，红蓝均值差 ${w}。${samples.length > 1 ? "各帧亮度 " + samples.map((z) => Math.round(z[0])).join("、") + "。" : ""}`,
    ids: [
      ...new Set([
        ...(samples.length > 1
          ? [samples.at(-1)[2] > samples[0][2] + 10 ? "v0" : "v2"]
          : []),
        l < 100 ? "h1" : w > 10 ? "p1" : "p3",
        c > 60 ? "p4" : "p2",
        s < 45 ? "p0" : "f1",
      ]),
    ],
  };
}
const starters = [
  "最后一班海边列车",
  "雨夜送错的一封信",
  "一座逐渐醒来的小镇",
  "随身的阅读清单",
  "忙碌早晨的一杯咖啡",
  "初秋周末散步",
  "临窗的休息角",
  "清晨的小店",
  "旅行素材整理",
];
export function concepts(w) {
  let x = find(w.chain[0]),
    topic = w.topic.trim() || starters[x.d],
    idea = recipe(x.id).transfer;
  let ideas = [
    [
      "换一个观看位置",
      "从一个不起眼的细节进入，再看到全貌。",
      "把结果放在第一句，再让旁观者拼回经过。",
      "沿着一个角落出发，直到变化覆盖全屏。",
      "从第一次打开的空状态开始，只露出最重要的动作。",
      "把场景搬到只能单手操作的路上，删去一次确认。",
      "先从局部纹理选定质感，再用全身比例收尾。",
      "沿进门到落座的路径安排视觉重点。",
      "用一个真实使用者的口吻讲出一个小麻烦。",
      "先摆出期望结果，再让使用者填入一条原始数据。",
    ],
    [
      "颠倒预期",
      "让通常处于背景的物件成为唯一清晰的主体。",
      "把帮手改成阻碍者，给他一个合理的秘密。",
      "从完成状态倒放，直到只剩最初的触发点。",
      "把展开变成主动收拢，保留一个随时恢复的入口。",
      "先模拟做错一步，再把恢复放在手边。",
      "让最不起眼的小配件决定整套衣服的颜色。",
      "先布置夜间的一束光，再定白天的家具位置。",
      "先告诉读者什么可以省掉，最后再点出产品。",
      "先让程序处理空数据，再演示一键恢复。",
    ],
    [
      "加入限制",
      "只用两种主色，把环境压缩到一个边角。",
      "限制在一分钟内，主角只能通过行动回答。",
      "全片用一个固定镜头，让内部变化承担节奏。",
      "不增加新页面，只在原位置切换反馈。",
      "为第一次使用只保留一项预设和一个撤销。",
      "限制为三件单品，用材质差制造层次。",
      "不添新家具，只通过移动座位改善采光。",
      "用不到二十个字给出一个具体邀请。",
      "只保留本地处理与纯文本输入，列出两组边界样例。",
    ],
  ];
  return ideas.map((a) => ({
    name: a[0],
    body: `《${topic}》 · ${a[1 + x.d]}${a === ideas[1] ? " " + idea + "。" : ""}${w.chain.length > 1 ? " 借用" + aName(w) + "。" : ""}`,
  }));
}
function aName(w) {
  return w.chain
    .slice(1)
    .map((k) => find(k).name)
    .join("、");
}
export function guidedWork(t, states) {
  const work = {
    ...fresh(),
    mode: 1,
    topic: t.topic,
    chain: [...t.ids],
    states: { ...states },
  };
  for (const k of t.ids) work.states[k] ??= example(k);
  if (t.key) {
    work.direction = t.key;
    const first = t.ids[0];
    work.states[first] = { ...example(first), ...preset(t, 1) };
    if (comparisons[t.key].copy) work.states[first].studyCopy = true;
  }
  return work;
}
export function brief(w) {
  const lesson = currentTrail(w);
  const x = find(w.chain[0]),
    s = w.states[x.id],
    k = concepts(w)[w.angle];
  let sample = [
    "用光与构图参考",
    "试读样例",
    "时间表",
    "交互规则",
    "任务验证",
    "造型建议",
    "空间建议",
    "文案样例",
    "运行样例",
  ][x.d];
  let specific = [
    x.how,
    () => read(x.id, s.v),
    () =>
      markers[x.id]
        .map(([at, label]) => (at * 0.06).toFixed(2) + " 秒 · " + label)
        .join("\n") +
      "\n播放 " +
      s.speed +
      " 倍。",
    x.how + "，每次操作后更新可见反馈。",
    x.how + "。异常时保留上一次选择。",
    x.how + "，同时检查整体轮廓。",
    x.how + "，以实地尺寸复核。",
    () => read(x.id, s.v),
    () => processText(x.id, s.input, s.q).join("\n"),
  ][x.d];
  if (x.spoken && [3, 4].includes(x.d))
    specific = [x.how, x.sample[+s.on], ...simulate(x.id, s.v, s.on)].join(
      "\n",
    );
  const reference = lesson?.key && comparisons[lesson.key].copy?.[1];
  if (reference && s.studyCopy) specific = reference;
  if (lesson?.key && !x.spoken && [3, 4].includes(x.d))
    specific = [x.how, x.sample[+s.on]].join("\n");
  return [
    domains[x.d] + "创作方案 · " + k.name,
    k.body,
    lesson?.key &&
      "参考方向 · " +
        lesson.title +
        "《" +
        lesson.topic +
        "》\n对照观察 · " +
        lesson.before +
        " " +
        lesson.after,
    reference && !s.studyCopy && "对照 B 版（参考）\n" + reference,
    "主手法 · " + x.name + "。" + x.why + "。",
    "制作步骤 · " + recipe(x.id).make,
    lesson &&
      lesson.actions
        .map(
          (task, i) => i + 1 + ". " + task + " · " + recipe(lesson.ids[i]).make,
        )
        .join("\n"),
    ...(lesson?.key ? [] : w.chain.slice(1)).map((id) => {
      let y = find(id);
      return (
        "借鉴" +
        domains[y.d] +
        "中的" +
        y.name +
        "。" +
        y.why +
        "。迁移尝试：" +
        recipe(id).transfer +
        "。"
      );
    }),
    "实验设置 · " +
      w.chain
        .map((id) => {
          let a = w.states[id];
          if (reference && id === x.id && a.studyCopy)
            return x.name + " / 对照 B 版";
          if (find(id).d === 8)
            return (
              find(id).name +
              (fields[id] ? " / " + fields[id][0] + " " + a.q : "")
            );
          if (find(id).spoken && [3, 4].includes(find(id).d))
            return (
              find(id).name +
              " / " +
              params[id] +
              " " +
              readingValue(find(id), a.v) +
              " · " +
              find(id).sample[+a.on]
            );
          return (
            find(id).name +
            " / " +
            (params[id] || "变体") +
            " " +
            readingValue(find(id), a.v) +
            (a.on ? "，已触发" : "")
          );
        })
        .join("；"),
    w.keep && "保留 · " + w.keep,
    w.avoid && "避开 · " + w.avoid,
    sample + "\n" + (typeof specific === "function" ? specific() : specific),
    "验收 · " + (lesson?.check || steps[x.d][3]) + " 注意" + x.risk + "。",
  ]
    .filter(Boolean)
    .join("\n\n");
}
