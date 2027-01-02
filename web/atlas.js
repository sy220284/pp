import {
  branches,
  directions,
  comparisons,
  preset,
  exploreKnowledge,
  subjectOf,
} from "./knowledge.js";
import { domains, find } from "./catalog.js";
import {
  escape,
  example,
  prototype,
  processText,
  paint,
  preload,
} from "./lab.js";

export function relatedDirections(b) {
  return directions
    .filter((t) => t.ids.some((id) => b.ids.includes(id)))
    .sort(
      (a, z) =>
        Number(b.ids.includes(z.ids[0])) - Number(b.ids.includes(a.ids[0])),
    );
}
function directionLink(t) {
  return `<a class="direction-link" href="#study/${t.key}"><small>${domains[t.domain]} · ${t.title}</small><strong>${t.topic}</strong><span>${t.ids.map((k) => find(k).name).join(" ＋ ")}</span></a>`;
}
// 仅在整句没有给出具体方向时推荐。保留“没想法，想写小说”里的领域线索。
export function ideaChoices(q, round, preview) {
  const request = q.replace(/[，。！？、,.!?\s]/g, "");
  if (
    !/^(?:为什么)?(?:我(?:也)?(?:还)?)?(?:不知道(?:自己|我)?(?:想要|要|想做|想写|想画|该做|做|写|画)(?:点|些)?什么|没(?:有)?(?:什么)?(?:想法|灵感|思路)|没想好|随便看看|给点灵感)(?:呢|啊|了)?$/.test(
      request,
    )
  )
    return "";
  const ideas = Array.from({ length: 3 }, (_, i) => {
    const d = (round * 3 + i) % domains.length;
    const list = directions.filter((t) => t.domain === d);
    const t = list[Math.floor(round / 3) % list.length];
    const first = find(t.ids[0]);
    const sample = comparisons[t.key].copy?.[1];
    const art = sample
      ? '<span class="snippet">' + escape(sample.slice(0, 11)) + "…</span>"
      : preview(first);
    return `<a class="item" href="#study/${t.key}">${art}<div><small>${domains[d]} · ${t.topic}</small><br><b>${t.check}</b></div></a>`;
  });
  return `<div class="spread"><h1>哪一个让你好奇？</h1><button data-op="shuffle" class="outline">换一组</button></div><p>点开看两版，挑一个你想试的变化。</p><div class="tiles idea-choices">${ideas.join("")}</div><p class="spacer"><a href="#discover">浏览全部领域 ↗</a></p>`;
}
export function searchLinks(q) {
  const hits = exploreKnowledge(q).slice(0, 4);
  return hits.length
    ? `<div class="knowledge-links">${hits.map((t) => (t.title ? directionLink(t) : `<a class="direction-link" href="#tree/${t.key}"><small>${domains[t.domain]} · 知识树</small><strong>${t.goal}</strong><span>${t.name}</span></a>`)).join("")}</div>`
    : "";
}
export function treeView(d, selected, mini) {
  const entries = branches.filter((t) => t.domain === d);
  const b = entries.find((t) => t.key === selected) || entries[0];
  return `<section class="knowledge-panel"><div class="knowledge-nav">${entries.map((t) => `<a href="#tree/${t.key}" ${t === b ? 'aria-current="true"' : ""}><span>${t.name}</span><small>${t.ids.length} 个手法</small></a>`).join("")}</div>
 <div class="knowledge-body"><small>${domains[d]} / ${b.name}</small><h2>${b.goal}</h2><p>${b.principle}</p>
 <div class="repair"><p><b>容易出错</b>${b.problem}</p><p><b>试着调整</b>${b.repair}</p></div>
 <h3>逐个试手法</h3><div class="tiles">${b.ids.map((k) => mini(find(k))).join("")}</div>
 <h3>看组合效果</h3><div class="knowledge-links">${relatedDirections(b).map(directionLink).join("")}</div></div></section>`;
}
export function caseLinks(id) {
  const b = subjectOf.get(id);
  const t =
    relatedDirections(b).find((t) => t.ids.includes(id)) ||
    relatedDirections(b)[0];
  return `<div class="wrap case-links"><a href="#tree/${b.key}">知识树 · ${b.name}</a><a href="#study/${t.key}">看对照 · ${t.title}</a></div>`;
}
export function outputFor(t, side) {
  const c = comparisons[t.key],
    s = preset(t, side);
  if (c.copy) return c.copy[side];
  if (t.domain === 8)
    return c.raw && !side
      ? s.input
      : processText(t.ids[0], s.input, s.q).join("\n");
  return side ? t.after : t.before;
}
function frameFor(t, side) {
  const x = find(t.ids[0]),
    s = { ...example(x.id), ...preset(t, side) };
  if ([1, 7].includes(t.domain))
    return "<blockquote>" + escape(outputFor(t, side)) + "</blockquote>";
  if (t.domain === 8)
    return (
      '<div class="data-compare">' +
      (s.q ? "<small>参数 · " + escape(s.q) + "</small>" : "") +
      "<pre>" +
      escape(outputFor(t, side)) +
      "</pre></div>"
    );
  if ([3, 4].includes(t.domain))
    return x.spoken
      ? prototype(x, s, true)
      : `<div class="example-card"><strong>${escape(x.sample[Number(s.on)])}</strong></div>`;
  return `<canvas width="520" height="520" aria-label="${side ? t.after : t.before}" data-sample="${side}"></canvas>`;
}
export function studyView(d, selected, mini) {
  const choices = directions.filter((t) => t.domain === d);
  const t = choices.find((a) => a.key === selected) || choices[0],
    c = comparisons[t.key];
  const film = d === 2;
  return `<div class="wrap study-select">${choices.map((a) => `<a href="#study/${a.key}" class="btn ${a === t ? "active" : "outline"}" ${a === t ? 'aria-current="true"' : ""}>${a.title}</a>`).join("")}</div>
 <section class="study" data-study="${t.key}"><div class="spread"><h2>${t.topic}</h2><a class="badge" href="#case/${t.ids[0]}">试试${find(t.ids[0]).name} ↗</a></div>
 ${d === 8 ? "<p>输入数据 · " + escape((c.input || c.inputs[0]).split("\n").join("、")) + "</p>" : ""}
 <div class="study-duo ${[0, 2, 5, 6].includes(d) ? "visual" : ""}">${[0, 1].map((i) => `<article><b>${i ? "B · 调整后" : "A · 起点"}</b><div class="study-example">${frameFor(t, i)}</div><p>${i ? t.after : t.before}</p></article>`).join("")}</div>
 ${film ? `<div class="row sync"><button data-op="sync">同步播放</button><input id="scrub" type="range" aria-label="同步时间轴" min="0" max="100" step=".1" value="${c.time}"><output>${(c.time * 0.06).toFixed(2)} 秒</output></div>` : ""}
 <div class="spread study-check"><strong>${t.check}</strong><div class="wrap"><a class="btn outline" href="#study/${choices[(choices.indexOf(t) + 1) % choices.length].key}">换一组</a><button data-op="applystudy" class="primary" data-val="${t.key}">用 B 版练习</button></div></div>
 <h3>拆开看这三步</h3><div class="tiles">${t.ids.map((id, i) => `<div><p>${i + 1}. ${t.actions[i]}</p>${mini(find(id))}</div>`).join("")}</div>
 <a class="back-tree" href="#tree/${subjectOf.get(t.ids[0]).key}">回到知识树 · ${subjectOf.get(t.ids[0]).name}</a></section>`;
}

let activeStudy;
export function prepareStudy(container, report) {
  activeStudy = null;
  const el = container.querySelector("[data-study]");
  if (!el) return;
  const canvases = [...el.querySelectorAll("[data-sample]")];
  if (!canvases.length) return;
  const t = directions.find((t) => t.key === el.dataset.study);
  const x = find(t.ids[0]),
    scrub = el.querySelector("#scrub");
  const session = { running: false, ready: false };
  activeStudy = session;
  function drawPair() {
    if (!session.ready) return;
    canvases.forEach((canvas, i) =>
      paint(canvas, x, preset(t, i).v, scrub ? Number(scrub.value) / 100 : 0),
    );
    if (scrub)
      el.querySelector("output").textContent =
        (Number(scrub.value) * 0.06).toFixed(2) + " 秒";
  }
  Promise.all([preload(x.img).decode(), preload(5).decode()])
    .then(() => {
      if (session !== activeStudy) return;
      session.ready = true;
      drawPair();
      el.dataset.ready = "true";
    })
    .catch(() => {
      if (session === activeStudy) report("对照素材加载失败，请刷新");
    });
  if (!scrub) return;
  const button = el.querySelector("[data-op=sync]");
  function pause() {
    session.running = false;
    button.textContent = "同步播放";
    cancelAnimationFrame(session.raf);
  }
  scrub.oninput = () => {
    pause();
    drawPair();
  };
  button.onclick = () => {
    if (session.running) return pause();
    session.running = true;
    button.textContent = "暂停";
    const start = performance.now() - Number(scrub.value) * 60;
    function tick(now) {
      if (!session.running || activeStudy !== session || !el.isConnected)
        return;
      scrub.value = (Math.max(0, now - start) % 6000) / 60;
      drawPair();
      session.raf = requestAnimationFrame(tick);
    }
    session.raf = requestAnimationFrame(tick);
  };
}
