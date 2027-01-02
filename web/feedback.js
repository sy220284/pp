import { variations, directionIndex, voices, conflict } from "./ideas.js";
import { trial } from "./engine.js";
import { lessonAt, sampleFor } from "./course.js";
import { escape } from "./lab.js";
import { find, domains } from "./catalog.js";
const choicesForFeedback = [
  ["都不喜欢", "batch"],
  ["接近了，少改一点", "near"],
  ["太普通了", "contrast"],
  ["太复杂了", "simple"],
  ["上一步更好", "back"],
];
export function craftBar(w, db, undo) {
  const j = directionIndex(w),
    liked = db.tastes?.includes(j);
  const problem = conflict(w);
  const preview = problem.length
    ? "保留项与排除项有冲突 · " + problem.join("、")
    : trial(w);
  return `<div class="craft-tools">
 <small>方向 ${(w.round || 0) + 1} / 4 · 每次只改你选的部分</small>
 <div class="wrap">${choicesForFeedback.map(([label, k]) => '<button data-op="feedback" data-val="' + k + '" ' + (k === "back" && !undo ? "disabled" : "") + ">" + label + "</button>").join("")}</div>
 <div class="wrap">${voices.map((label, i) => '<button data-op="tone" data-val="' + i + '" aria-pressed="' + (i === (w.voice ?? 0)) + '" class="' + (i === (w.voice ?? 0) ? "active" : "") + '">' + label + "</button>").join("")}</div>
 <div class="wrap"><button data-op="duel">说不上来，比较两版</button>
 ${db.personal ? '<button data-op="taste" data-val="' + j + '">' + (liked ? "忘记这个偏好" : "记住「" + variations[j][0] + "」") + "</button>" : ""}</div></div>
 <h3>当前试作 · 本机规则</h3>
 <div class="trial">${escape(preview)}</div>
 ${w.practice && w.topic === lessonAt(w.practice.key).topic ? "<details><summary>查看选中的练习结果</summary><pre>" + escape(sampleFor(lessonAt(w.practice.key), w.practice.side, w.practice)) + "</pre></details>" : ""}`;
}
export function feedbackView(w) {
  const alt = (w.angle + 1) % 3;
  return (
    '<p>保持题材和手法不变，只换构思。选择会更新试作，原草稿保留到你确认替换。</p><div class="duals">' +
    [w.angle, alt]
      .map((angle, i) => {
        const item = { ...w, angle };
        return (
          "<article><b>" +
          ["A", "B"][i] +
          " · " +
          variations[directionIndex(item)][0] +
          "</b><pre>" +
          escape(trial(item)) +
          '</pre><button data-op="prefer" data-val="' +
          angle +
          '">更喜欢这一版</button></article>'
        );
      })
      .join("") +
    '</div><button data-op="feedback" data-val="batch">这两版都不喜欢</button>'
  );
}
export function tasteSettings(db) {
  return (
    '<h3>常用创意方向</h3><p>只记住主动标记的方向，换一批时优先选用。关闭推荐也会暂停偏好。当前题材、保留与排除项仅随作品保存。</p><div class="wrap">' +
    (db.tastes || [])
      .map(
        (i) =>
          '<button data-op="taste" data-val="' +
          i +
          '">' +
          variations[i][0] +
          " ×</button>",
      )
      .join("") +
    '</div><button data-op="forgettastes">清空方向偏好</button>'
  );
}
export function selection(w) {
  return { angle: w.angle, voice: w.voice ?? 0, round: w.round ?? 0 };
}
export function assessReference(text, samples, grid, d, baseline) {
  const ids = new Set(),
    facts = [baseline.facts],
    reasons = [];
  const offer = (id, why) => {
    if (!ids.has(id)) {
      ids.add(id);
      reasons.push(why);
    }
  };
  if (text) {
    const quoted = (text.match(/[“「]/g) || []).length;
    const jumps = (
      text.match(/从前|后来|那年|多年|之前|之后|翌日|当年|曾经|小时候/g) || []
    ).length;
    const prompts = (
      text.match(/点击|报名|订阅|转发|下单|回复|领取|参加|预约/g) || []
    ).length;
    const lines = text.split(/\n|[。！？]/).filter((s) => s.trim());
    const short = lines.filter((l) => l.trim().length <= 8).length;
    facts.push(
      "引号开头 " +
        quoted +
        " 处，时间提示 " +
        jumps +
        " 处，行动提示 " +
        prompts +
        " 处。" +
        lines.length +
        " 个片段中有 " +
        short +
        " 个不超过八字。",
    );
    if (quoted) offer("n11", "有引语，比较不同人物的说话习惯");
    if (jumps) offer("n12", "找出时间跳跃前后的同一物件");
    if (prompts) offer("c2", "检查结尾有没有多个行动要求");
    if (short > 1) offer("n3", "把短句接成长句比较速度");
  }
  if (grid?.length) {
    const zones = grid[0],
      range = Math.max(...zones) - Math.min(...zones);
    const where = [
      "左上",
      "上方",
      "右上",
      "左侧",
      "中央",
      "右侧",
      "左下",
      "下方",
      "右下",
    ][zones.indexOf(Math.max(...zones))];
    facts.push(
      "首帧九宫格最亮处在" +
        where +
        "，最亮和最暗区域相差 " +
        range +
        " 级。最亮处不一定是主体。",
    );
    if (range > 50) offer("h6", "分区亮度不同，可试着沿亮度梯度观察空间");
    if (where !== "中央") offer("p9", "亮区偏离中心，比较取景时保留多少空白");
    if (samples.length > 1) {
      const diff = grid
        .slice(1)
        .map((g, i) =>
          Math.round(
            g.reduce((n, x, j) => n + Math.abs(x - grid[i][j]), 0) / 9,
          ),
        );
      facts.push(
        "相邻取样的分区平均亮度变化 " +
          diff.join("、") +
          "。仅据三帧无法确认剪辑点或运镜。",
      );
      offer(
        Math.max(...diff) > 40 ? "v8" : "v7",
        "把画面变化作为比较剪辑与连续运动的起点",
      );
    }
  }
  if (d >= 0) {
    const anchors = [
      ["p8", "p5", "p7"],
      ["n5", "n13", "n9"],
      ["v10", "v8", "v7"],
      ["u7", "u8", "u5"],
      ["b7", "b12", "b6"],
      ["f0", "f2", "f7"],
      ["h0", "h4", "h1"],
      ["c7", "c10", "c12"],
      ["s5", "s8", "s12"],
    ][d];
    const related = baseline.ids.filter((id) => find(id).d === d);
    for (const id of [...related, ...anchors])
      offer(id, "按所选领域，试试" + find(id).title);
  }
  for (const id of baseline.ids)
    offer(id, "根据文字或取样特征联想，需对照确认");
  const list = [...ids]
    .map((id, i) => ({ id, why: reasons[i] }))
    .filter((a) => d < 0 || find(a.id).d === d)
    .slice(0, 5);
  return { facts: facts.join("\n"), items: list };
}
export function lightZones(data) {
  const totals = Array(9).fill(0),
    counts = Array(9).fill(0);
  for (let i = 0; i < 4096; i++) {
    const j =
      Math.floor(((i % 64) * 3) / 64) +
      3 * Math.floor((Math.floor(i / 64) * 3) / 64);
    totals[j] +=
      data[4 * i] * 0.3 + data[4 * i + 1] * 0.59 + data[4 * i + 2] * 0.11;
    counts[j]++;
  }
  return totals.map((n, j) => Math.round(n / counts[j]));
}
export function analysisPrompt(d) {
  return (
    (d < 0
      ? "自行判断作品类型"
      : domains[d] +
        " · " +
        [
          "构图、光色、主体、动作和景别",
          "叙述视角、节奏、动机、伏笔与声口",
          "事件、分镜、运镜和节奏，缺帧时列为未知",
          "阅读顺序、组件、状态和反馈",
          "人群、场景、核心任务与功能取舍",
          "版型、配色、纹理和层次",
          "空间、动线、灯光及材质",
          "受众、开场、语气和行动",
          "输入、功能流程、异常与验收条件",
        ][d]) +
    "。逐项引用证据，说明不确定性。每项给出可复现步骤和可单独改变的一处变量。"
  );
}
