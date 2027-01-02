import { labPanel, activateLabPanel, labOptions } from "./compare.js";
import { trial, practiceWork, forgetTask } from "./engine.js";
import {
  activateCourse,
  courseView,
  chosenPractice,
  goCourse,
  packView,
} from "./practice.js";
import { lessonAt, lessonSearch, mergePack, subjectPack } from "./course.js";
import { personalAngle, conflict, writingFields } from "./ideas.js";
import {
  craftBar,
  feedbackView,
  selection,
  tasteSettings,
  assessReference,
  lightZones,
  analysisPrompt,
} from "./feedback.js";
import { branches, directions, findDirection, subjectOf } from "./knowledge.js";
import {
  caseLinks,
  ideaChoices,
  searchLinks,
  treeView,
  studyView,
  prepareStudy,
} from "./atlas.js";
import { fields, readingValue, markers } from "./tasks.js";
import { trails, currentTrail } from "./trails.js";
import { recipe } from "./recipes.js";
import { all, domains, find, steps, same, search } from "./catalog.js";
import {
  picture,
  escape as e,
  paint,
  preload,
  example,
  read,
  params,
  prototype,
  processText,
} from "./lab.js";
import {
  guidedWork,
  initial,
  fresh,
  valid,
  changeChain,
  concepts,
  brief,
  observations,
  pixels,
  analyse,
} from "./engine.js";
const $ = (s) => document.querySelector(s),
  root = $("main"),
  dlg = $("dialog"),
  query = $("#query");
const routes = ["discover", "wiki", "lab", "studio", "mine"],
  labels = ["发现", "百科", "实验室", "创作", "我的"];
const icons = {
  discover: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M16 8l-3 5-5 3 3-5Z",
  wiki: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  lab: "M8 3h8m-6 0v6L3 19q-1 2 2 2h14q3 0 2-2L14 9V3M7 14h10",
  studio: "M12 4H4v16h16v-8M8 16l1-5L18 2l4 4-9 9Z",
  mine: "M17 8a5 5 0 1 1-10 0 5 5 0 0 1 10 0M3 21q1-7 9-7t9 7",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2 6 6 6",
  camera:
    "M3 9V5h5m8 0h5v4m0 6v4h-5m-8 0H3v-4M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  save: "M6 3h12v18l-6-4-6 4Z",
  swap: "M4 10Q8 0 19 7l2 3m-6 0h6V4M20 14Q16 24 5 17l-2-3m6 0H3v6",
};
const icon = (k) =>
  `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
$("#lens").innerHTML = icon("search");
$("#recognize").insertAdjacentHTML("afterbegin", icon("camera"));
const storage = window.studio
  ? {
      getItem() {
        let record = window.studio.load();
        if (record === false) throw Error();
        return record;
      },
      setItem(_, record) {
        if (!window.studio.save(record)) throw Error();
      },
    }
  : {
      getItem: (k) => window.localStorage.getItem(k),
      setItem: (k, v) => window.localStorage.setItem(k, v),
    };
let db = initial(),
  timer,
  writeOK = true;
function toast(text) {
  let t = dlg.open ? $("#msg") : $("#notice");
  t.textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => (t.textContent = ""), 3200);
}
try {
  let old = storage.getItem("xy.v1");
  if (old) {
    let val = JSON.parse(old);
    if (valid(val)) db = val;
    else throw Error();
  }
} catch {
  writeOK = false;
  toast("本地记录不可读，暂不覆盖。可在我的页面导出。");
}
function save() {
  try {
    if (!writeOK) throw Error();
    storage.setItem("xy.v1", JSON.stringify(db));
  } catch {
    toast("未能写入浏览器，请在我的页面导出备份。");
  }
}
let undoPick = null,
  referenceFacts = "",
  grids = [],
  pendingPractice = null;
let w = db.work,
  route,
  id,
  x,
  domain = -1,
  tab = 0,
  wd = 0,
  shuffle = 0,
  focus = "v0",
  oldRoute = "",
  paused = true,
  original = false,
  last = 0,
  frame = 0,
  playing = [],
  refFile = null,
  branch = "",
  prefTab = 0;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const button = (name, op, arg = "", style = "") =>
  `<button class="${style}" data-op="${op}" data-val="${arg}">${name}</button>`;
const tabs = (items, op, index) =>
  `<div class="tabs">${items.map((l, i) => button(l, op, i, i === index ? "active" : "")).join("")}</div>`;
const a = (name, url, style = "") =>
  `<a href="#${url}" class="btn ${style}">${name}</a>`;
const empty = (msg) =>
  `<div class="empty"><h2>${msg}</h2>${a("去发现", "discover", "primary")} ${button("识别参考作品", "reference")}</div>`;
function go(path) {
  if (location.hash === "#" + path) render();
  else location.hash = path;
}
function add(k) {
  if (!w.chain.includes(k)) {
    if (w.chain.length >= 4) {
      toast("已选满四种，请先移除一个");
      return false;
    }
    forgetTask(w);
    w.chain.push(k);
  }
  w.states[k] ??= example(k);
  save();
  return true;
}
function like(t) {
  return `<button class="save ${db.likes.includes(t.id) ? "active" : ""}" aria-label="收藏${t.name}" aria-pressed="${db.likes.includes(t.id)}" data-op="like" data-val="${t.id}">${icon("save")}</button>`;
}
function preview(t) {
  if (t.d === 2)
    return (
      '<canvas data-film="' +
      t.id +
      '" width="200" height="200" aria-label="' +
      t.name +
      '"></canvas>'
    );
  if ([1, 7].includes(t.d))
    return (
      '<span class="snippet">' + e(read(t.id, 55).slice(0, 14)) + "…</span>"
    );
  if ([3, 4, 8].includes(t.d))
    return '<span class="snippet protoIcon">' + t.name + "</span>";
  return '<img loading="lazy" src="' + picture(t.img) + '" alt="">';
}
function mini(t) {
  return `<a class="item" href="#case/${t.id}">${preview(t)}<div><b>${t.title}</b><br><small>${domains[t.d]} · ${t.name}</small></div></a>`;
}
function card(t, i) {
  let art = `<img loading="lazy" src="${picture(t.img)}" class="${t.d === 5 ? "fit" : ""}" alt="">`,
    bg = "#f2f1eb";
  if (t.d === 2)
    art = `<canvas data-film="${t.id}" width="400" height="400"></canvas><span class="play">▶ 动态样片</span>`;
  if ([1, 7].includes(t.d)) {
    bg = t.d === 1 ? "#f7f1e6" : "#e0eee6";
    art = `<div class="paper"><i>“</i>${read(t.id, 55)}</div>`;
  }
  if ([3, 8].includes(t.d) || (t.d === 4 && t.sample)) {
    bg = t.d === 3 ? "#e5dfff" : "#d9e8ff";
    art = `<div class="mock">${{ u0: "夏日阅读清单", u1: "每日推荐", u2: "正在读 · 已读完", s0: "小满　阿望　小满", s1: "查找「海」", s2: "IMG_992.jpg" }[t.id] || (t.d !== 8 ? t.sample[0] : example(t.id).input)}<b>${{ u0: "♥ 已收藏", u1: "展开更多设置", u2: "海边的车站 32%", s0: "小满　阿望", s1: "山海来信", s2: "夏日-001.jpg" }[t.id] || (t.d !== 8 ? t.sample[1] : processText(t.id, example(t.id).input, example(t.id).q).join(" · "))}</b></div>`;
  }
  return `<div class="tile"><a href="#case/${t.id}"><div class="cover" style="--ar:${t.d === 5 ? 1 : [0.87, 1.14, 0.93, 1.08][i % 4]};background:${bg}">${art}</div><h3>${t.title}</h3><small>${domains[t.d]} · ${t.group}</small></a>${like(t)}</div>`;
}
function columns() {
  return innerWidth >= 1550
    ? 5
    : innerWidth > 1210
      ? 4
      : innerWidth > 760
        ? 3
        : 2;
}
let col = columns();
window.addEventListener("resize", () => {
  if (columns() !== col) {
    col = columns();
    if ($(".wall")) render();
  }
});
function wall(list) {
  if (!list.length) return empty("没有匹配的案例，试试更短的词");
  return `<div class="wall">${Array.from({ length: col }, (_, i) => `<div class="col">${list.map((t, j) => (j % col === i ? card(t, j) : "")).join("")}</div>`).join("")}</div>`;
}
const order =
  "p9 v7 n8 f11 h10 u11 p10 b12 f7 s8 v8 h7 n9 p13 c10 f9 v12 p5 v5 n6 h4 c4 s3 p6 u3 v0".split(
    " ",
  );
function home() {
  let list = [...new Set([...order.map(find), ...all])];
  const suggestionDomain = domain < 0 ? shuffle % domains.length : domain;
  const available = directions.filter((t) => t.domain === suggestionDomain);
  const idea =
    available[
      (domain < 0 ? Math.floor(shuffle / domains.length) : shuffle) %
        available.length
    ];
  if (domain >= 0) list = list.filter((t) => t.d === domain);
  if (db.personal && db.likes.length) {
    let score = (t) =>
      db.likes.filter((k) => find(k).d === t.d).length -
      Number(db.likes.includes(t.id)) * 4;
    list.sort((a, b) => score(b) - score(a));
  }
  let offset = (shuffle * (list.length > 10 ? 7 : 1)) % list.length;
  return `<div class="spread"><h1>发现灵感</h1>${button(icon("swap") + " 换一组", "shuffle", "", "outline")}</div>${tabs(["推荐", ...domains], "domain", domain + 1)}<div class="spread study-prompt"><a href="#search/我不知道我要什么">还没想法？先挑一个</a><a href="#study/${idea.key}">看两版差别 · ${idea.topic} ↗</a><a href="${goCourse(suggestionDomain)}">换题练习 ↗</a><a href="#tree/${subjectOf.get(idea.ids[0]).key}">${domains[suggestionDomain]}知识树</a></div>${wall(list.slice(offset).concat(list.slice(0, offset)))}`;
}
const trailChoice = new Map();
function trail(d) {
  const choices = trails.filter((t) => t.domain === d);
  const l = choices[trailChoice.get(d) ?? 0];
  const index = trails.indexOf(l);
  return `<section class="lesson"><div class="spread"><div><span class="badge">跟做一次 · ${domains[d]}</span><h2>${l.title}</h2></div>${button("带进工作台", "trail", index, "primary")}</div>
 <div class="wrap case-links"><a href="#tree/${subjectOf.get(l.ids[0]).key}">从原理学起</a><a href="#study/${directions.find((a) => a.domain === d).key}">看风格对照</a></div>
 <div class="wrap lesson-choices">${choices.map((a, i) => button("练习 " + (i + 1), "lesson", i, l === a ? "active" : "outline")).join("")}</div>
 <div class="tiles">${l.ids.map((k, i) => `<div><b>${i + 1}. ${l.actions[i]}</b>${mini(find(k))}</div>`).join("")}</div>
 <p>做完看一眼 · ${l.check}</p></section>`;
}
let knowledgeSelection = "";
function openWiki() {
  if (tab === 1 || tab === 4) {
    const list = (tab === 1 ? branches : directions).filter(
      (t) => t.domain === wd,
    );
    const t = list.find((t) => t.key === knowledgeSelection) || list[0];
    return go((tab === 1 ? "tree/" : "study/") + t.key);
  }
  go("wiki");
}
function wiki() {
  let list = all.filter((t) => t.d === wd),
    center = list.find((t) => t.id === branch) || list[0],
    other = find(center.link);
  let group = [...new Set(list.map((t) => t.group))];
  let views = [
    () => trail(wd) + wall(list),
    () =>
      treeView(wd, knowledgeSelection, mini) +
      '<details class="legacy"><summary>按原分类查看</summary>' +
      group
        .map(
          (g) =>
            `<h2>${g}</h2><div class="tiles">${list
              .filter((t) => t.group === g)
              .map(mini)
              .join("")}</div>`,
        )
        .join("") +
      "</details>",
    () =>
      `<div class="wrap">${list.map((t) => button(t.name, "center", t.id, center === t ? "active" : "")).join("")}</div><div class="graph spacer">${[find(subjectOf.get(center.id).ids.find((i) => i !== center.id)) || same(center)[0], center, other].map((t, i) => `<a class="node" href="#case/${t.id}">${preview(t)}<span>${["同域对照", "当前手法", "跨域联想"][i]} · ${domains[t.d]}</span><b>${t.name}</b><p>${t.why}</p></a>`).join("<span>关联</span>")}</div>${button("沿「" + other.name + "」继续探索", "center", other.id)}`,
    () =>
      steps[wd]
        .map(
          (s, i) =>
            `<section class="panel spacer"><small>${["定目标", "选手法", "做变化", "验效果"][i]}</small><h2>${s}</h2>${mini(list[i % list.length])}<p>${i === 3 ? list[0].risk : list[i % list.length].how}</p></section>`,
        )
        .join("") + button("按步骤创作", "guided", center.id, "primary"),
    () => studyView(wd, knowledgeSelection, mini),
  ];
  return (
    `<div class="spread"><h1>创作百科</h1><a class="btn active" href="${goCourse(wd)}">换题练习 ↗</a></div>` +
    tabs(domains, "wd", wd) +
    tabs(
      ["效果图鉴", "知识树", "知识关系", "创作流程", "风格与对照"],
      "tab",
      tab,
    ) +
    views[tab]()
  );
}
function stage(t, s) {
  if ([1, 7].includes(t.d))
    return `<blockquote>${read(t.id, s.v)}</blockquote>`;
  if ([3, 4].includes(t.d)) return prototype(t, s);
  if (t.d === 8)
    return `<div class="console">${fields[t.id] ? `<label>${fields[t.id][0]}<input id="q" maxlength="90" value="${e(s.q)}"></label>` : ""}<label>每行一项 · 忽略空行和两端空白<textarea id="input" maxlength="8000">${e(s.input)}</textarea></label><pre id="result">${e(processText(t.id, s.input, s.q).join("\n") || "没有结果")}</pre>${button("导出结果", "out")}</div>`;
  return `<canvas width="640" height="640" aria-label="${t.title}"></canvas>`;
}
function current() {
  return w.states[id];
}
function draw() {
  let c = $(".stage canvas"),
    s = current();
  if (c && s) paint(c, x, original ? 0 : s.v, s.time / 100);
}
function animate(now) {
  let dt = Math.min(100, now - last);
  last = now;
  if (now - frame > 38) {
    frame = now;
    for (let c of playing) {
      let r = c.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight)
        paint(
          c,
          find(c.dataset.film),
          68,
          reduced.matches ? 0.57 : (now % 6000) / 6000,
        );
    }
  }
  if (route === "lab" && x.d === 2 && !paused && !original) {
    let s = current();
    s.time = (s.time + (dt * s.speed) / 60) % 100;
    $("#time").value = s.time;
    draw();
  }
  if (playing.length || (route === "lab" && x.d === 2 && !paused))
    raf = requestAnimationFrame(animate);
}
let raf;
function startFrames() {
  cancelAnimationFrame(raf);
  playing = [...document.querySelectorAll("[data-film]")];
  if (playing.length || route === "lab") {
    preload(5);
    const imgs = new Set(playing.map((c) => find(c.dataset.film).img));
    imgs.add(5);
    for (let img of imgs) preload(img);
    draw();
    let c = $(".stage canvas");
    if (c) {
      for (let i of [5, x.img])
        preload(i)
          .decode()
          .then(() => {
            if (c.isConnected) draw();
          })
          .catch(() => toast("素材加载失败，请刷新"));
    }
    raf = requestAnimationFrame(animate);
  }
}
function lab() {
  let s = current(),
    film = x.d === 2,
    art = [0, 2, 5, 6].includes(x.d),
    text = [1, 7].includes(x.d);
  let control =
    x.d === 8
      ? ""
      : `<label for="v">${params[id] || (text ? "原句 · 改写 · 再变一次" : "控件间距")} <output>${readingValue(x, s.v)}</output></label><input type="range" id="v" aria-valuetext="${readingValue(x, s.v)}" value="${s.v}">`;
  let filmstrip = film
    ? `<div class="row">${button(paused ? "播放" : "暂停", "play")}<input id="time" min="0" max="100" aria-label="时间轴" type="range" step=".1" value="${s.time}"><select aria-label="速度" id="speed">${[0.5, 1, 2].map((a) => `<option value="${a}" ${a === s.speed ? "selected" : ""}>${a}×</option>`).join("")}</select></div>`
    : "";
  return `<div class="spread">${a("返回" + (oldRoute.startsWith("studio") ? "创作" : "列表"), oldRoute || "discover")}<div class="wrap">${button(db.likes.includes(id) ? "已收藏" : "收藏", "like", id)}${button("用这个创作", "use", id, "primary")}</div></div>
<div class="split"><div><div class="stage">${stage(x, original && text ? { ...s, v: 0 } : s)}</div>${filmstrip}${film && markers[id] ? '<div class="wrap moments">' + markers[id].map(([at, label]) => button(label, "moment", at, "outline")).join("") + "</div>" : ""}${control}
${text && currentTrail(w)?.key && id === w.chain[0] ? '<p class="muted">这里是同一手法的另一篇例文。调整写法后，生成的草稿会附上你选的版本，并保留对照 B 版供参考。</p>' : ""}
${button("左右对照", "labpair", "", "active")}
${text ? button("对照三版", "compare", "", "outline") : ""}
<div class="wrap">${art || text ? button(original ? "看调整后" : film ? "同帧对比" : "看原始状态", "original") : ""}${button("复位", "reset")}${art ? button("放大", "zoom") : ""}${art ? button("保存画面", "still") : ""}${film ? button("录制一轮", "record") : ""}</div>
<p class="muted">${["同图处理演示，亮度变化模拟曝光。", "同一场景的三种原创写法。", "原创程序动画 · 一轮 6 秒，可拖动时间轴。", "可操作的界面模型。", "模拟任务，不会执行真实设备操作。", "穿搭参考图 · 可调整观察方式，不提供虚拟试衣。", ["h0", "h2"].includes(id) ? "平面图示意 · 棕色为家具，绿色为通道。" : "照片与布局、光照示意，以现场尺寸和光线为准。", "拖动切换三个文案版本。", "本机运行，不修改任何真实文件。"][x.d]}</p></div>
<div class="detail"><div class="badge">${domains[x.d]} / ${x.group}</div><h1>${x.title}</h1><h2>这叫「${x.name}」</h2><p>${x.why}。</p><p class="muted">适合用在${recipe(id).usage}</p><h2>怎么做出来？</h2><p>${recipe(id).make}</p><div class="panel spacer"><b>亲手试一试</b><p>${x.how}。</p><p class="callout">容易踩坑 · ${x.risk}。</p></div>
<div class="wrap">${button("加入组合", "join", id)}${button("换个例子", "next")}${a("查看关系", "wiki/" + id)}</div>
${caseLinks(id)}<h2>同类手法</h2><div class="compact">${same(x)
    .sort(
      (a, b) =>
        Number(subjectOf.get(b.id) === subjectOf.get(id)) -
          Number(subjectOf.get(a.id) === subjectOf.get(id)) ||
        Number(b.group === x.group) - Number(a.group === x.group),
    )
    .map(mini)
    .join("")}</div>
<h2>换个题材试一试</h2><p>${recipe(id).transfer}。</p>${mini(find(x.link))}<p>${find(x.link).why}。</p>${button("组合这两种手法", "pair", id, "active")}</div></div>`;
}

const modes = ["自由探索", "引导创作", "参考创作", "自主创作"];
function studio() {
  const lesson = currentTrail(w);
  let t = find(w.chain[0]),
    tips = [
      "挑感兴趣的手法，或者随机组合一次。",
      "按步骤把一件小事做完整。",
      "先识别作品，再选择值得借用的方法。",
      "写下主题与限制，可直接编辑生成的方案。",
    ];
  return `<h1>创作工作台</h1>${tabs(modes, "mode", w.mode)}<div class="spread"><p>${tips[w.mode]}</p>${button("新建创作", "new", "", "outline")}</div>
${lesson?.key ? `<div class="study-check spread"><strong>跟做 · ${lesson.title}</strong>${a("重看对照", "study/" + lesson.key, "outline")}</div>` : ""}
${w.mode === 2 ? button("导入作品", "reference", "", "active") : ""}
<div class="split"><section><label>主题 · 可以留空<input id="topic" maxlength="160" placeholder="例如，第一场雪" value="${e(w.topic)}"></label>
<div class="wrap">${button("挑选手法", "choose", "", "primary")}${button("随机组合", "random")}${button("同类换一换", "similar")}</div>
${
  !t
    ? '<h2>从一个领域开始</h2><div class="tiles">' +
      domains.map((l, i) => button(l, "seed", i, "step")).join("") +
      "</div>"
    : `<h2>${domains[t.d]} · ${w.chain.length} / 4</h2>
${w.mode === 1 ? (lesson ? [...lesson.actions, lesson.check] : steps[t.d]).map((v, i) => `<label><input type="checkbox" data-progress="${i}" ${w.done?.[i] ? "checked" : ""}> ${i + 1}. ${v}</label>`).join("") : ""}
${w.chain.map((k, i) => `<div class="panel spacer"><div class="spread"><b>${i ? "借鉴" : "主手法"} · ${find(k).name}</b><div class="wrap">${button(w.locks.includes(k) ? "解锁" : "锁定", "lock", k, w.locks.includes(k) ? "active" : "")}${w.locks.includes(k) ? "" : button("移除", "remove", k)}</div></div><p>${find(k).why}</p>${a("查看与调整", "case/" + k, "outline")}</div>`).join("")}
${w.chain.length > 2 ? '<p class="callout">一次只突出一种变化，其余方法放到细节，避免争抢注意。</p>' : ""}
${writingFields[t.d] ? '<details class="spacer"><summary>补几处细节，自定义试作内容</summary>' + writingFields[t.d].map(([key, name, example]) => "<label>" + name + '<input maxlength="140" data-slot="' + key + '" value="' + e(w.slots?.[key]) + '" placeholder="例如，' + example + '"></label>').join("") + "</details>" : ""}
<label>核心细节 · 可选<input id="detail" maxlength="160" placeholder="一件道具、一个动作或使用场景" value="${e(w.detail)}"></label>
<label>希望保留<input id="keep" maxlength="240" value="${e(w.keep)}"></label><label>想避开<input id="avoid" placeholder="多个词用顿号分隔" maxlength="240" value="${e(w.avoid)}"></label>`
}
</section><section>${
    t
      ? `${w.practice ? '<a class="btn active" href="#course/' + w.practice.key + '">回看换题练习 · ' + lessonAt(w.practice.key).name + "</a>" : ""}
${w.evidence ? '<div class="callout">' + e(w.evidence) + button("移除参考观察", "clearref") + "</div>" : ""}
<h2>换个想法</h2><div id="angles">${angles()}</div><div id="craftbar">${craftBar(w, db, undoPick)}</div>
<div class="wrap">${button("生成方案", "generate", "", "primary")}${button("用 Codex 创作", "ai")}</div>
<label>创作稿 · 可直接修改<textarea class="edit" id="draft" placeholder="生成后可修改，保存版本后可继续探索。">${e(w.draft)}</textarea></label>
<div class="wrap">${button("保存版本", "version", "", "primary")}${button("复制", "copy")}${button("导出文本", "export")}${button("检查作品", "review")}</div>
<p class="muted">本地生成创作说明和演示参考。Codex 可按方案生成文本，视觉样例在实验室查看。</p>`
      : mini(find("v0")) + mini(find("n0")) + mini(find("u0"))
  }</section></div>`;
}
function beginTrail(t) {
  undoPick = null;
  db.work = w = guidedWork(t, w.states);
  w.angle = personalAngle(0, db);
  save();
  go("studio");
}
function angles() {
  return concepts(w)
    .map(
      (o, i) =>
        `<button class="step ${i === w.angle ? "active" : ""}" data-op="angle" data-val="${i}"><b>${o.name}</b><p>${e(o.body)}</p></button>`,
    )
    .join("");
}
function mine() {
  return `<div class="spread"><h1>我的灵感</h1>${button("数据与偏好", "settings")}</div>${tabs(["收藏", "创作版本", "最近看过"], "pref", prefTab)}
${prefTab === 1 ? db.history.map((z, i) => `<div class="panel spacer"><b>#${db.history.length - i} · ${e(z.topic || find(z.chain[0]).name)}</b><p>${new Date(z.at).toLocaleString()} ${z.parent ? "派生自 #" + (db.history.length - db.history.findIndex((p) => p.id === z.parent)) : ""}</p><details><summary>查看创作稿</summary><pre>${e(z.draft)}</pre></details>${button("继续创作", "restore", z.id, "active")}</div>`).join("") || empty("还没有保存过版本") : wall((prefTab ? db.seen : db.likes).map(find))}`;
}
let listY = 0,
  prev = "",
  lastHash = "";
function render() {
  let [key, k] = location.hash.slice(1).split("/");
  route = key || "discover";
  if (key === "tree" || key === "study") {
    let item = (key === "tree" ? branches : directions).find(
      (t) => t.key === k,
    );
    if (item) {
      wd = item.domain;
      knowledgeSelection = item.key;
      tab = key === "tree" ? 1 : 4;
      route = "wiki";
    }
  }
  if (!routes.includes(route) && !["case", "search", "course"].includes(route))
    route = "discover";
  if (route === "wiki" && k && find(k) && lastHash !== location.hash) {
    wd = find(k).d;
    branch = k;
    tab = 2;
  }
  if (route === "case" || route === "lab") {
    if (prev !== "lab") {
      oldRoute = lastHash.slice(1) || "discover";
      listY = scrollY;
    }
    route = "lab";
    id = focus = find(k)?.id || focus;
    x = find(id);
    w.states[id] ??= example(id);
    db.seen = [id, ...db.seen.filter((t) => t !== id)].slice(0, 30);
    save();
    if (location.hash !== lastHash) {
      paused = reduced.matches;
      original = false;
    }
  }
  $("nav").innerHTML = routes
    .map(
      (r, i) =>
        `<a href="#${r}" class="${route === r ? "active" : ""}">${icon(r)}${labels[i]}</a>`,
    )
    .join("");
  try {
    query.value = route === "search" ? decodeURIComponent(k || "") : "";
  } catch {
    query.value = "";
  }
  root.innerHTML = {
    discover: home,
    wiki,
    lab,
    studio,
    mine,
    course: () => courseView(lessonAt(k) || lessonAt("p-0-0"), db),
    search: () => {
      const choices = ideaChoices(query.value, shuffle, preview);
      if (choices) return choices;
      const matches = search(query.value),
        links =
          searchLinks(query.value) +
          lessonSearch(query.value)
            .slice(0, 3)
            .map(
              (c) =>
                '<a class="btn active" href="#course/' +
                c.key +
                '">换题练习 · ' +
                c.topic +
                " · " +
                c.name +
                "</a>",
            )
            .join("");
      return (
        `<h1>搜索结果</h1>${links}<p class="spacer">${e(query.value)} · ${matches.length} 个相关案例</p>` +
        (links && !matches.length ? "" : wall(matches))
      );
    },
  }[route]();
  if (location.hash !== lastHash)
    scrollTo(
      0,
      prev === "lab" && location.hash.slice(1) === oldRoute ? listY : 0,
    );
  lastHash = location.hash;
  prev = route;
  for (const selected of root.querySelectorAll(
    ".tabs .active,.knowledge-nav [aria-current]",
  )) {
    const area = selected.parentElement;
    if (area.scrollWidth > area.clientWidth)
      area.scrollLeft =
        selected.offsetLeft -
        area.offsetLeft -
        (area.clientWidth - selected.offsetWidth) / 2;
  }
  prepareStudy(root, toast);
  activateCourse(root, db, toast);
  startFrames();
}
function modal(title, content) {
  dlg.innerHTML = `<div class="spread"><h2>${title}</h2>${button("关闭", "close")}</div>${content}<p id="msg" role="status"></p>`;
  if (!dlg.open) dlg.showModal();
}
function output(name, data) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    data instanceof Blob
      ? data
      : new Blob([data], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 15000);
}
function update() {
  save();
  render();
}
function newVersion() {
  if (!w.draft.trim()) return toast("请先生成或填写创作稿");
  let version = {
    ...structuredClone(w),
    id: crypto.randomUUID(),
    at: Date.now(),
  };
  db.history.unshift(version);
  w.parent = version.id;
  prefTab = 1;
  save();
  go("mine");
}
function reference() {
  clearMedia();
  referenceFacts = "";
  modal(
    "识别作品",
    `<p>本机查看颜色、文字和取样差异。结果是候选思路，不能据此确定制作软件。</p>
<label>准备借鉴到<select id="ref-d"><option value="-1">自动推荐</option>${domains.map((n, i) => '<option value="' + i + '">' + n + "</option>").join("")}</select></label>
<label>图片或短视频 · 最大 32 MB<input type="file" id="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"></label><div id="media"></div>
<label>或者粘贴文字<textarea id="reftext" maxlength="6000"></textarea></label><div class="wrap">${button("本机分析", "inspect", "", "primary")}${button("用 Codex 拆解", "vision")}</div><div id="evidence"></div>`,
  );
}
let sourceURL = "",
  samples = [],
  reading = false,
  runId = 0;
function clearMedia() {
  URL.revokeObjectURL(sourceURL);
  sourceURL = "";
  samples = [];
  grids = [];
  refFile = null;
  reading = false;
  runId++;
}
dlg.addEventListener("close", () => {
  if ($("#answer")?.querySelector("button")?.textContent === "停止生成")
    window.studio?.cancel();
  clearMedia();
});
window.addEventListener("importAsset", (e) => {
  reference();
  inspectFile(e.detail);
});
async function inspectFile(file) {
  clearMedia();
  let seq = runId;
  dlg
    .querySelectorAll('[data-op="inspect"],[data-op="vision"]')
    .forEach((el) => (el.disabled = false));
  $("#media").innerHTML = "";
  $("#evidence").textContent = "";
  if (!file) return;
  if (
    file.size > 32 * 1024 * 1024 ||
    ![
      "image/jpeg",
      "image/png",
      "image/webp",
      "video/mp4",
      "video/webm",
    ].includes(file.type)
  )
    return toast("请选择支持的图片或短视频，且不超过 32 MB");
  let v = file.type.startsWith("video"),
    m = document.createElement(v ? "video" : "img");
  const controls = [
    ...dlg.querySelectorAll('[data-op="inspect"],[data-op="vision"]'),
  ];
  controls.forEach((el) => (el.disabled = true));
  $("#evidence").textContent = "正在解码和取样…";
  reading = true;
  try {
    let wait = (event) =>
      new Promise((ok, no) => {
        let tid = setTimeout(no, 10000);
        m["on" + event] = () => {
          clearTimeout(tid);
          ok();
        };
        m.onerror = () => {
          clearTimeout(tid);
          no();
        };
      });
    if (v) {
      m.muted = true;
      m.playsInline = true;
      m.controls = true;
    }
    let loaded = wait(v ? "loadeddata" : "load");
    m.src = sourceURL = URL.createObjectURL(file);
    await loaded;
    if (seq !== runId) return;
    $("#media").append(m);
    let cv = document.createElement("canvas");
    cv.width = cv.height = 64;
    let c = cv.getContext("2d", { willReadFrequently: true });
    if (v && !Number.isFinite(m.duration)) {
      const seek = wait("seeked");
      m.currentTime = 1e7;
      await seek;
      if (seq !== runId) return;
    }
    if (v && (!Number.isFinite(m.duration) || m.duration <= 0))
      throw Error("无有效时长");
    for (let p of v ? [0.1, 0.5, 0.9] : [0]) {
      if (v) {
        let done = wait("seeked");
        m.currentTime = m.duration * p;
        await done;
      }
      if (seq !== runId) return;
      c.drawImage(m, 0, 0, 64, 64);
      const data = c.getImageData(0, 0, 64, 64).data;
      grids.push(lightZones(data));
      samples.push(pixels(data));
    }
    if (!v && file.size < 4 * 1024 * 1024) refFile = file;
  } catch {
    if (seq === runId) {
      samples = [];
      toast("无法解码，请更换文件");
    }
  } finally {
    if (seq === runId) {
      reading = false;
      controls.forEach((el) => (el.disabled = false));
      $("#evidence").textContent = samples.length
        ? "已完成取样，点击本机分析查看依据。"
        : "无法解码，请更换文件。";
    }
  }
}
function inspect() {
  if (reading) return toast("正在解码，请稍候");
  let text = $("#reftext").value.trim();
  if (!samples.length && !text) return toast("请先上传作品或输入文字");
  const suggestion = assessReference(
    text,
    samples,
    grids,
    +$("#ref-d").value,
    text ? observations(text) : analyse(samples),
  );
  referenceFacts = suggestion.facts;
  $("#evidence").innerHTML =
    `<h3>观察依据</h3><p>${e(suggestion.facts)}</p><h3>可以尝试 · 选择将带入观察摘要</h3>${suggestion.items.map(({ id, why }) => button(find(id).name + " · " + e(why), "refpick", id, "step")).join("")}${button("自行选择", "choose")}`;
}
async function requestAI(ref) {
  if (!window.studio)
    return toast("请在寻意桌面版使用 Codex，本机功能仍可使用。");
  if (ref && reading) return toast("正在取样");
  if (!ref && conflict(w).length) return toast("请先解决保留与排除的冲突");
  let text = ref
    ? $("#reftext").value.trim() ||
      (samples.length ? analyse(samples).facts : "")
    : brief(w) +
      (w.draft ? "\n已有草稿，按以上最新要求重写：\n" + w.draft : "");
  if (!text) return toast("请先提供参考");
  if (ref)
    text =
      analysisPrompt(+$("#ref-d").value) +
      "\n" +
      text +
      (samples.length && $("#reftext").value.trim()
        ? "\n" + analyse(samples).facts
        : "");
  let payload = { text, kind: ref ? "analyse" : "create" };
  if (ref && refFile) {
    payload.image = await new Promise((ok, no) => {
      let reader = new FileReader();
      reader.onload = () => ok(reader.result);
      reader.onerror = no;
      reader.readAsDataURL(refFile);
    });
  }
  modal(
    "确认 Codex 输入",
    `<p>发送到 Codex。${payload.image ? "包含所选图片和以下文字。" : "只包含以下文字，不发送视频或原文件。"}</p><pre>${e(text)}</pre>${button("确认发送", "send", "", "primary")}<div id="answer"></div>`,
  );
  $("#answer").payload = payload;
}
async function send(el) {
  let target = $("#answer"),
    payload = target.payload;
  el.disabled = true;
  target.textContent = "正在请求…";
  try {
    const progress = document.createElement("pre");
    target.replaceChildren(progress);
    const stop = document.createElement("button");
    stop.textContent = "停止生成";
    target.prepend(stop);
    stop.onclick = () => window.studio.cancel();
    const off = window.studio.stream((delta) => {
      progress.textContent += delta;
    });
    let result;
    try {
      result = await window.studio.run(payload);
    } finally {
      off();
    }
    target.innerHTML =
      "<pre>" +
      e(result.text) +
      "</pre>" +
      (payload.kind === "create"
        ? button("采用这份稿件", "accept")
        : button("选择相关手法", "choose"));
    target.result = result.text;
  } catch (err) {
    target.textContent = err.message;
  } finally {
    el.disabled = false;
  }
}
function record(el) {
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream)
    return toast("当前项目或浏览器无法录制，可保存单帧");
  let cv = document.createElement("canvas");
  cv.width = cv.height = 640;
  let stream = cv.captureStream(30),
    m = new MediaRecorder(stream),
    parts = [],
    z = x,
    s = { ...current() };
  el.disabled = true;
  el.textContent = "录制中…";
  m.ondataavailable = (a) => parts.push(a.data);
  m.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    output(
      z.name + (m.mimeType.includes("mp4") ? ".mp4" : ".webm"),
      new Blob(parts, { type: m.mimeType }),
    );
    el.disabled = false;
    el.textContent = "录制一轮";
  };
  m.start();
  let start = performance.now();
  let tick = () => {
    let t = ((performance.now() - start) * s.speed) / 6000;
    paint(cv, z, s.v, Math.min(t, 1));
    if (t >= 1) m.stop();
    else requestAnimationFrame(tick);
  };
  tick();
}

let backup;
function restoreFile(file) {
  if (!file) return;
  if (file.size > 16000000) return toast("备份超过 16 MB");
  file
    .text()
    .then((raw) => {
      let obj = JSON.parse(raw);
      if (!valid(obj)) throw Error();
      backup = obj;
      modal(
        "恢复备份",
        `<p>这将用备份中的 ${obj.likes.length} 个收藏和 ${obj.history.length} 个版本替换本机记录。请先导出旧资料。</p>${button("导出旧资料", "backup")} ${button("确认替换", "import", "", "primary")}`,
      );
    })
    .catch(() => toast("备份无效，原数据未变"));
}
function toggle(list, k) {
  return list.includes(k) ? list.filter((t) => t !== k) : [k, ...list];
}
function review() {
  let text = w.draft
      .split("\n")
      .filter(
        (line) =>
          !/^(避开|保留|不可删改|题材|实验设置|验收|参考方向|对照观察|原练习|制作步骤|核心细节) · /.test(
            line,
          ),
      )
      .join("\n"),
    check = [
      text.includes("〔另选细节〕") ? "有排除项需要替换，请补入合适的细节" : "",
      w.topic && !text.includes(w.topic) ? "请检查是否偏离主题 " + w.topic : "",
      ...w.keep
        .split(/[，、,；;]/)
        .map((v) => v.trim())
        .filter((v) => v && !text.includes(v))
        .map((v) => "请复核保留项 " + v),
      ...w.avoid
        .split(/[，、,；;]/)
        .map((v) => v.trim())
        .filter((v) => v && text.includes(v))
        .map((v) => "正文含避开项 " + v),
    ].filter(Boolean);
  modal(
    "作品自查",
    "<p>字面核对 · " +
      e(check.join("。") || "未发现明确的文字冲突，继续检查实际效果。") +
      "</p>" +
      w.chain
        .map(
          (k) =>
            `<h3>${find(k).name}</h3><p>${steps[find(k).d][3]}<br>${find(k).risk}。</p>`,
        )
        .join(""),
  );
}
document.addEventListener("click", async (ev) => {
  let el = ev.target.closest("[data-op]");
  if (!el) return;
  let { op, val: k } = el.dataset;
  if (["generate", "replace", "duel"].includes(op) && conflict(w).length)
    return toast("保留与排除有冲突，请先修改");
  if (["angle", "tone", "prefer", "feedback"].includes(op)) {
    if (op === "feedback" && k === "back") {
      if (undoPick) Object.assign(w, undoPick);
      undoPick = null;
    } else {
      undoPick = selection(w);
      if (op === "angle" || op === "prefer") w.angle = +k;
      if (op === "tone") w.voice = +k;
      if (op === "feedback") {
        if (k === "batch") {
          w.round = ((w.round || 0) + 1) % 4;
          w.angle = personalAngle(w.round, db);
        }
        if (k === "near") w.voice = ((w.voice || 0) + 1) % 4;
        if (k === "contrast") {
          w.round = 2;
          w.angle = 2;
          w.voice = 3;
        }
        if (k === "simple") {
          w.round = 0;
          w.angle = 2;
          w.voice = 1;
        }
      }
    }
    if (dlg.open) dlg.close();
    save();
    refreshIdeas();
    return;
  }
  switch (op) {
    case "bundles": {
      const d =
        lessonAt(root.querySelector("[data-course]")?.dataset.course)?.d ?? 0;
      return modal("专题包", packView(db.packs || [], d));
    }
    case "packout":
      return output(domains[+k] + "专题.json", JSON.stringify(subjectPack(+k)));
    case "forgetpack":
      db.packs.splice(+k, 1);
      dlg.close();
      break;
    case "take":
      pendingPractice = chosenPractice(+k);
      if (w.chain.length || w.topic || w.draft)
        return modal(
          "开始换题练习",
          "已保存版本会保留，当前未保存的草稿和选择会被替换。" +
            button("开始练习", "takestart", "", "primary"),
        );
      return applyPractice();
    case "takestart":
      dlg.close();
      return applyPractice();
    case "duel":
      return modal("哪一版更接近？", feedbackView(w));
    case "clearref":
      delete w.evidence;
      break;
    case "taste":
      db.tastes = toggle(db.tastes || [], +k);
      if (dlg.open) dlg.close();
      break;
    case "forgettastes":
      db.tastes = [];
      dlg.close();
      break;
    case "close":
      return dlg.close();
    case "shuffle":
      shuffle++;
      return render();
    case "domain":
      domain = +k - 1;
      shuffle = 0;
      break;
    case "tab":
      tab = +k;
      return openWiki();
    case "lesson":
      trailChoice.set(wd, +k);
      return render();
    case "wd":
      wd = +k;
      branch = "";
      knowledgeSelection = "";
      return openWiki();
    case "center":
      branch = k;
      wd = find(k).d;
      break;
    case "like":
      db.likes = toggle(db.likes, k);
      save();
      if (route === "discover") {
        el.classList.toggle("active");
        el.setAttribute("aria-pressed", db.likes.includes(k));
        return toast(db.likes.includes(k) ? "已加入收藏" : "已取消收藏");
      }
      break;
    case "switch":
      current().on = el.dataset.set != null ? !!+el.dataset.set : !current().on;
      break;
    case "labpair":
      if (x.d === 2) {
        paused = true;
        render();
      }
      modal(x.name + " · 左右对照", labPanel(x, current()));
      try {
        await activateLabPanel(dlg, x, current());
      } catch {
        toast("请重新打开对照加载素材");
      }
      return;
    case "usepair": {
      const s = labOptions(x, current())[+k];
      if ($("#pairclock")) s.time = +$("#pairclock").value;
      w.states[id] = s;
      original = false;
      dlg.close();
      break;
    }
    case "compare":
      return modal(
        "同一题材，三种写法",
        "<p>" +
          e(x.how) +
          '</p><div class="compare">' +
          [10, 55, 95]
            .map(
              (value, i) =>
                "<article><b>" +
                ["第一版", "第二版", "第三版"][i] +
                "</b><p>" +
                e(read(id, value)) +
                "</p>" +
                button("选用这版", "variant", value, "active") +
                "</article>",
            )
            .join("") +
          "</div>",
      );
    case "variant":
      delete current().studyCopy;
      current().v = +k;
      original = false;
      dlg.close();
      break;
    case "original":
      original = !original;
      if (x.d === 2) paused = true;
      render();
      return;
    case "reset":
      w.states[id] = example(id);
      original = false;
      break;
    case "next": {
      let arr = all.filter((t) => t.d === x.d);
      return go("case/" + arr[(arr.indexOf(x) + 1) % arr.length].id);
    }
    case "moment":
      paused = true;
      original = false;
      current().time = Number(k);
      break;
    case "play":
      original = false;
      paused = !paused;
      break;
    case "zoom": {
      let cv = $(".stage canvas");
      if (cv.requestFullscreen)
        return cv.requestFullscreen().catch(() => toast("请用浏览器放大"));
      break;
    }
    case "still":
      return $(".stage canvas").toBlob((blob) => output(x.name + ".png", blob));
    case "record":
      return record(el);
    case "out":
      return output(x.name + ".txt", $("#result").textContent);
    case "pair":
      if (new Set([...w.chain, id, x.link]).size > 4)
        return toast("组合空间不足，请先移除手法");
      add(id);
      add(x.link);
      return go("studio");
    case "join":
      if (add(k)) toast("已加入工作台 · " + w.chain.length + "/4");
      return;
    case "applystudy":
      if (
        w.chain.length ||
        w.draft ||
        w.topic ||
        w.states[findDirection(k).ids[0]]
      )
        return modal(
          "用 B 版开始练习",
          "<p>将替换工作台的主题、组合、主手法参数和未保存草稿。已保存版本会保留。</p>" +
            button("开始练习", "startstudy", k, "primary"),
        );
      beginTrail(findDirection(k));
      return;
    case "startstudy":
      dlg.close();
      beginTrail(findDirection(k));
      return;
    case "trail": {
      const t = trails[+k];
      if (w.chain.length || w.draft || w.topic)
        return modal(
          "切换到跟做练习",
          "<p>这次练习会替换当前工作台的选择和草稿，已保存的版本不会改变。请先保存想保留的草稿。</p>" +
            button("开始练习", "begin", k, "primary"),
        );
      beginTrail(t);
      return;
    }
    case "begin":
      dlg.close();
      beginTrail(trails[+k]);
      return;
    case "guided":
      w.mode = 1;
      if (add(k)) go("studio");
      return;
    case "use":
      if (add(k)) go("studio");
      return;
    case "mode":
      w.mode = +k;
      break;
    case "choose":
      return modal(
        "挑选手法",
        all
          .map((t) =>
            button(domains[t.d] + " · " + t.title, "pick", t.id, "step"),
          )
          .join(""),
      );
    case "pick":
    case "refpick":
      if (add(k)) {
        if (op === "refpick") {
          w.mode = 2;
          w.evidence = referenceFacts.slice(0, 900);
          save();
        }
        dlg.close();
        go("studio");
      }
      return;
    case "seed":
      add(all.find((t) => t.d === +k).id);
      break;
    case "new":
      return modal(
        "新建创作",
        "<p>未保存的草稿将被替换，已保存的版本会保留。</p>" +
          button("开始新创作", "fresh", "", "primary"),
      );
    case "fresh":
      undoPick = null;
      db.work = w = fresh();
      dlg.close();
      break;
    case "lock":
      w.locks = toggle(w.locks, k);
      break;
    case "remove":
      forgetTask(w);
      const oldField = find(w.chain[0]).d;
      w.chain = w.chain.filter((t) => t !== k);
      if (oldField !== find(w.chain[0])?.d) delete w.slots;
      break;
    case "random":
    case "similar":
      if (!w.chain.length) add(focus);
      if (op === "random" && w.chain.length === 1) add(find(w.chain[0]).link);
      changeChain(w, op === "random" ? "far" : "near");
      break;
    case "generate":
      if (w.draft && w.draft !== brief(w))
        return modal(
          "替换当前草稿？",
          "<p>已保存的版本会保留。</p>" +
            button("按新设置生成", "replace", "", "primary"),
        );
      w.draft = brief(w);
      break;
    case "replace":
      dlg.close();
      w.draft = brief(w);
      break;
    case "version":
      return newVersion();
    case "copy":
      if (!w.draft.trim()) return toast("请先生成方案");
      try {
        await navigator.clipboard.writeText(w.draft);
        toast("已复制");
      } catch {
        $("#draft").select();
        toast("请复制选中文字");
      }
      return;
    case "export":
      return output("寻意创作稿.txt", w.draft || brief(w));
    case "review":
      if (!w.draft.trim()) return toast("请先生成方案");
      return review();
    case "pref":
      prefTab = +k;
      break;
    case "restore": {
      let z = db.history.find((t) => t.id === k);
      undoPick = null;
      db.work = w = { ...structuredClone(z), parent: k };
      save();
      return go("studio");
    }
    case "settings":
      return modal(
        "数据与偏好",
        tasteSettings(db) +
          `<p>收藏和版本保存在当前项目或浏览器，换设备前请导出备份。</p>${button(db.personal ? "关闭收藏推荐" : "启用收藏推荐", "personal")} ${button("导出备份", "backup")}<label>恢复 JSON 备份<input type="file" id="restore" accept=".json"></label>`,
      );
    case "personal":
      db.personal = !db.personal;
      dlg.close();
      break;
    case "backup":
      return output("寻意备份.json", JSON.stringify(db));
    case "import":
      try {
        storage.setItem("xy.v1", JSON.stringify(backup));
        writeOK = true;
        undoPick = null;
        db = backup;
        w = db.work;
        dlg.close();
      } catch {
        return toast("空间不足，未替换");
      }
      break;
    case "reference":
      return reference();
    case "inspect":
      return inspect();
    case "vision":
    case "ai":
      return requestAI(op === "vision");
    case "send":
      return send(el);
    case "accept":
      w.draft = $("#answer").result;
      dlg.close();
      break;
    default:
      return;
  }
  update();
});
function refreshIdeas() {
  if (!$("#angles")) return;
  $("#angles").innerHTML = angles();
  $("#craftbar").innerHTML = craftBar(w, db, undoPick);
}
function applyPractice() {
  if (!pendingPractice) return;
  undoPick = null;
  db.work = w = practiceWork(
    lessonAt(pendingPractice.key),
    pendingPractice,
    w.states,
  );
  w.angle = personalAngle(0, db);
  pendingPractice = null;
  save();
  go("studio");
}
document.addEventListener("input", async (ev) => {
  let { id: key, value, files } = ev.target;
  if (ev.target.dataset.slot) {
    w.slots ??= {};
    w.slots[ev.target.dataset.slot] = value;
    refreshIdeas();
    save();
    return;
  }
  if (ev.target.dataset.progress != null) {
    if (!Array.isArray(w.done)) w.done = [];
    w.done[+ev.target.dataset.progress] = ev.target.checked;
    save();
    return;
  }
  if (key === "packin" && files[0]) {
    try {
      if (files[0].size > 500000) throw Error("专题文件超过 500 KB");
      const updated = mergePack(
        db.packs || [],
        JSON.parse(await files[0].text()),
      );
      if (!writeOK) throw Error("本机记录不可写");
      storage.setItem("xy.v1", JSON.stringify({ ...db, packs: updated }));
      db.packs = updated;
      dlg.close();
      render();
      toast("专题包已更新");
    } catch (ex) {
      toast(ex.message);
    }
    return;
  }
  if (["draft", "topic", "keep", "avoid", "detail"].includes(key)) {
    w[key] = value;
    if (key !== "draft") refreshIdeas();
    save();
    return;
  }
  if (key === "file") return inspectFile(files[0]);
  if (key === "restore") return restoreFile(files[0]);
  if (route !== "lab") return;
  let s = current();
  if (["q", "input"].includes(key)) {
    s[key] = value;
    $("#result").textContent =
      processText(id, s.input, s.q).join("\n") || "没有结果";
  }
  if (["v", "time", "speed"].includes(key)) {
    s[key] = +value;
    original = false;
    let b = $("[data-op=original]");
    if (b) b.textContent = x.d === 2 ? "同帧对比" : "看原始状态";
    if (key === "time") {
      paused = true;
      $("[data-op=play]").textContent = "播放";
    }
    if (key === "v") {
      delete s.studyCopy;
      const label = readingValue(x, s.v);
      $("output").textContent = label;
      ev.target.setAttribute("aria-valuetext", label);
    }
    if ([1, 3, 4, 7].includes(x.d)) $(".stage").innerHTML = stage(x, s);
    else draw();
  }
  save();
});
$("#lookup").onsubmit = (ev) => {
  ev.preventDefault();
  go(
    query.value.trim()
      ? "search/" + encodeURIComponent(query.value.trim())
      : "discover",
  );
};
window.addEventListener("hashchange", () => {
  dlg.close();
  render();
});
render();
