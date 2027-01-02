import {
  shelves,
  lessonAt,
  lessonKey,
  letterPair,
  sampleFor,
} from "./course.js";
import { escape } from "./lab.js";
import { opticalPair } from "./optics.js";
import { simulateChoice, sampleData } from "./tryouts.js";
import { domains, find } from "./catalog.js";
import { subjectOf } from "./knowledge.js";
const picker = (label, field, options, selected) =>
  `<label>${label}<select data-field="${field}">${options.map((x, i) => `<option value="${i}" ${i === selected ? "selected" : ""}>${escape(x)}</option>`).join("")}</select></label>`;
export const goCourse = (d, s = 0, i = 0) => "#course/" + lessonKey(d, s, i);
export function courseView(card, db) {
  const { d, i, s, scene, topic, goal, name, ids } = card,
    shelf = shelves[d];
  const media = [0, 2, 5, 6].includes(d);
  const rows = d === 8 ? sampleData(scene, i) : "";
  const current = db.work.practice?.key === card.key ? db.work.practice : null;
  const next = (s + 1) % shelf.scenes.length;
  const pairs = [0, 1]
    .map((j) => {
      let body = media
        ? `<canvas data-art="${j}" width="560" height="560" aria-label="${topic} ${name} ${j ? "B" : "A"}"></canvas>`
        : [1, 7].includes(d)
          ? `<blockquote>${escape(letterPair(card)[j])}</blockquote>`
          : d === 8
            ? j
              ? '<pre id="course-result" aria-live="polite"></pre>'
              : '<label>每行一项<textarea id="course-input" maxlength="4000">' +
                escape(current?.rows ?? rows) +
                "</textarea></label>" +
                ([7, 8].includes(i)
                  ? '<label>查找<input id="course-needle" maxlength="40" value="' +
                    escape(current?.needle ?? "1") +
                    '"></label>'
                  : "")
            : `<div data-choice="${j}"></div>`;
      return `<article><small>${j ? "B · " + name : "A · " + (d === 8 ? "输入" : d === 2 ? "正常速度" : "对照")}</small>${body}<div class="wrap">${media ? '<button data-png="' + j + '">保存画面</button>' : ""}${d === 8 && !j ? "" : '<button class="' + (j ? "primary" : "outline") + '" data-op="take" data-val="' + j + '">用 ' + (j ? "B" : "A") + " 创作</button>"}</div></article>`;
    })
    .join("");
  const notes = (db.packs || [])
    .flatMap((p) =>
      p.entries
        .filter((e) => e.key === card.key)
        .map((e) => "<p>" + escape(p.title) + " · " + escape(e.note) + "</p>"),
    )
    .join("");
  return `<section class="course" data-course="${card.key}">
 <div class="spread"><h1>换题练习</h1><button data-op="bundles">专题包</button></div>
 <div class="tabs">${domains.map((l, k) => `<a class="btn ${d === k ? "active" : ""}" href="${goCourse(k)}">${l}</a>`).join("")}</div>
 <div class="course-select">${picker(
   "题材",
   "scene",
   shelf.scenes.map((a) => a[0]),
   s,
 )}${picker(
   "想试的变化",
   "cut",
   shelf.cuts.map((a) => a[0]),
   i,
 )}</div>
 <h2>${topic} · ${name}</h2><p>${goal}</p>
 ${d === 2 ? '<div class="row"><button id="course-play">同步播放</button><input type="range" aria-label="两版进度" id="course-clock" min="0" max="100" step="0.1" value="' + (current?.at ?? 35) + '"><output id="course-time"></output></div>' : ""}
 <div class="course-pair ${media ? "pictorial" : ""}">${pairs}</div>
 <p class="muted">${["同一张照片的取景、调色或标记实验。", "由原创情境与叙事结构组合的短例。", "程序动画 · 六秒一轮，两版共用进度。", "点选并比较操作后的反馈。", "可操作的模拟流程，数据不会提交。", "同一套穿搭的观察示意，不模拟换装。", "用照片观察布局与光线，尺寸需现场复核。", "同一活动的两种表达。", "在本机处理文本，不写入磁盘。"][d]}</p>
 <div class="wrap course-actions"><a class="btn outline" href="${goCourse(d, s, (i + 1) % shelf.cuts.length)}">换一种变化</a><a class="btn active" href="${goCourse(d, next, i)}">同一手法换题材</a></div>
 ${notes}
 <div class="panel"><b>${card.branch} · ${find(ids.at(-1)).name}</b><p>${card.principle}。</p><h3>原手法怎么做</h3><p>${card.make}</p><p class="callout">留意 · ${card.trap}</p><p>换个领域试试 · ${card.transfer}</p>
 <div class="wrap">${ids.map((id) => '<a class="btn outline" href="#case/' + id + '">' + find(id).name + " ↗</a>").join("")}<a class="btn outline" href="#tree/${subjectOf.get(ids.at(-1)).key}">回到知识树</a></div></div></section>`;
}
let cancelPlayback = () => {},
  collectPractice;
export function chosenPractice(side) {
  return collectPractice(side);
}
export function activateCourse(container, db, report) {
  cancelPlayback();
  collectPractice = null;
  const el = container.querySelector(".course");
  if (!el) return;
  const card = lessonAt(el.dataset.course),
    { d, s, i, scene, key } = card;
  const q = (sel) => el.querySelector(sel);
  const current = db.work.practice?.key === key ? db.work.practice : null;
  let states = [{}, {}],
    clock = q("#course-clock"),
    tick = 0;
  const pause = () => {
    cancelAnimationFrame(tick);
    tick = 0;
    if (clock) q("#course-play").textContent = "同步播放";
  };
  cancelPlayback = pause;
  collectPractice = (side) => ({
    key,
    side,
    ...(clock ? { at: +clock.value } : {}),
    ...(d === 8
      ? {
          rows: q("#course-input").value,
          needle: q("#course-needle")?.value ?? "1",
        }
      : {}),
    ...([3, 4].includes(d) ? { state: states[side] } : {}),
  });
  el.onchange = (ev) => {
    const field = ev.target.dataset.field,
      n = Number(ev.target.value);
    if (field)
      location.hash = goCourse(
        d,
        field === "scene" ? n : s,
        field === "cut" ? n : i,
      );
  };
  if (d === 8) {
    el.oninput = () =>
      (q("#course-result").textContent = sampleFor(
        card,
        1,
        collectPractice(1),
      ));
    el.oninput();
  }
  if ([3, 4].includes(d)) {
    if (current?.state) states[current.side] = current.state;
    const render = (side, action) => {
      const result = simulateChoice(scene, d, i, side, states[side], action);
      states[side] = result.state;
      const zone = q('[data-choice="' + side + '"]');
      zone.innerHTML = result.html;
      if (action)
        Array.from(zone.querySelectorAll("button"))
          .find((b) => b.dataset.demo === action)
          ?.focus({ preventScroll: true });
    };
    render(0);
    render(1);
    el.onclick = (ev) => {
      const btn = ev.target.closest("[data-demo]");
      if (btn)
        render(+btn.closest("[data-choice]").dataset.choice, btn.dataset.demo);
    };
  }
  const canvases = Array.from(el.querySelectorAll("[data-art]"));
  if (!canvases.length) return;
  for (const btn of el.querySelectorAll(
    "[data-png],[data-op=take],#course-play",
  ))
    btn.disabled = true;
  opticalPair(card, canvases)
    .then((draw) => {
      if (!el.isConnected) return;
      const paintAt = () => {
        draw(+clock.value / 100);
        q("#course-time").textContent =
          (+clock.value * 0.06).toFixed(2) + " 秒";
      };
      if (draw) {
        paintAt();
        clock.oninput = () => {
          pause();
          paintAt();
        };
        q("#course-play").onclick = () => {
          if (tick) return pause();
          const start = performance.now() - Number(clock.value) * 60;
          q("#course-play").textContent = "暂停";
          function advance(now) {
            clock.value = (Math.max(0, now - start) % 6000) / 60;
            paintAt();
            tick = requestAnimationFrame(advance);
          }
          tick = requestAnimationFrame(advance);
        };
      }
      el.dataset.ready = "true";
      for (const btn of el.querySelectorAll(
        "[data-png],[data-op=take],#course-play",
      ))
        btn.disabled = false;
      el.onclick = (ev) => {
        const btn = ev.target.closest("[data-png]");
        if (!btn) return;
        pause();
        const link = document.createElement("a");
        link.href = canvases[+btn.dataset.png].toDataURL();
        link.download =
          card.topic +
          "-" +
          card.name +
          "-" +
          (btn.dataset.png === "1" ? "B" : "A") +
          ".png";
        link.click();
      };
    })
    .catch(() => {
      if (el.isConnected) report("素材无法绘制，请重新打开这项练习");
    });
}
export function packView(packs, d) {
  return `<p>专题包只保存导读和练习链接，使用本机内置素材。导入同名包的新版本会更新导读，不改动作品。</p><div class="wrap"><button data-op="packout" data-val="${d}">导出${domains[d]}练习包</button></div><label>导入专题 JSON<input type="file" id="packin" accept=".json"></label>${packs.map((p, j) => `<h3>${escape(p.title)} · v${p.version}</h3><button data-op="forgetpack" data-val="${j}">移除本地导读</button><details><summary>${p.entries.length} 项练习</summary>${p.entries.map((t) => '<p><a href="#course/' + t.key + '">' + escape(t.note || lessonAt(t.key).topic) + "</a></p>").join("")}</details>`).join("")}`;
}
