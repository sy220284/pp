import { read, escape, prototype, processText, paint, preload } from "./lab.js";
// 每个实验室都可直接比较自己的主手法，展示同帧、同输入或同一场景。
// 用户明确采纳后才把试验值写入项目。软件的输入侧只供核对。
export function labOptions(x, current) {
  return [0, 1].map((side) => {
    const s = { ...current, v: side ? 98 : 2 };
    if ([3, 4].includes(x.d)) {
      s.on = Boolean(side);
      s.v = current.v;
    }
    if (x.d === 8) s.v = current.v;
    if ([1, 7].includes(x.d)) delete s.studyCopy;
    return s;
  });
}
export function labPanel(x, state) {
  const film = x.d === 2,
    visual = [0, 2, 5, 6].includes(x.d);
  const pair = labOptions(x, state)
    .map((s, i) => {
      let content;
      if (visual)
        content =
          '<canvas data-lab-side="' +
          i +
          '" width="440" height="440" aria-label="' +
          x.name +
          (i ? " B" : " A") +
          '"></canvas>';
      else if (x.d === 8)
        content =
          "<pre>" +
          escape(
            i
              ? processText(x.id, s.input, s.q).join("\n") || "没有结果"
              : s.input,
          ) +
          "</pre>";
      else if ([1, 7].includes(x.d))
        content = "<blockquote>" + escape(read(x.id, s.v)) + "</blockquote>";
      else content = "<div inert>" + prototype(x, s, true) + "</div>";
      const label = x.d === 8 ? ["原始输入", "运行结果"][i] : ["A", "B"][i];
      return (
        "<article><b>" +
        label +
        "</b>" +
        content +
        (x.d === 8 && !i
          ? ""
          : '<button data-op="usepair" data-val="' +
            i +
            '">采用' +
            label +
            "</button>") +
        "</article>"
      );
    })
    .join("");
  return (
    "<p>" +
    escape(x.how) +
    "</p>" +
    (film
      ? '<label>同一时刻<input type="range" id="pairclock" min="0" max="100" step="0.1" value="' +
        state.time +
        '" aria-label="对照时间"></label>'
      : "") +
    '<div class="course-pair ' +
    (visual ? "pictorial" : "") +
    '">' +
    pair +
    "</div><p>容易出错 · " +
    escape(x.risk) +
    "</p>"
  );
}
export async function activateLabPanel(dlg, x, state) {
  const surfaces = Array.from(dlg.querySelectorAll("[data-lab-side]"));
  if (!surfaces.length) return;
  const clock = dlg.querySelector("#pairclock");
  await Promise.all([preload(x.img).decode(), preload(5).decode()]);
  if (!surfaces[0].isConnected) return;
  const options = labOptions(x, state);
  function redraw() {
    surfaces.forEach((c, i) =>
      paint(c, x, options[i].v, (clock ? +clock.value : state.time) / 100),
    );
  }
  if (clock) clock.oninput = redraw;
  redraw();
  surfaces[0].dataset.ready = "true";
}
