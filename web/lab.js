import { fields, runRows, workshopPrototype } from "./tasks.js";
import { extra, batch } from "./collection.js";
import { renderStudy } from "./effects.js";
export const escape = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const picture = (i) => "assets/" + i + ".webp";
const passages = {
  n0: [
    "她上了末班车。司机认出她，笑着打了声招呼。她在后排坐下。",
    "通缉令上的司机剃掉了胡子。\n她上了末班车。司机认出她，笑着打了声招呼。她在后排坐下。",
    "车门关上时，乘客终于看清了方向盘旁那张通缉令。\n只有刚上车的她，还在低头找零钱。",
  ],
  n1: [
    "我教弟弟划船。第二年洪水来了，他把一村人送上了岸。那天之后，他再没碰过船桨。",
    "弟弟救了一村人，此后却再也不肯碰船桨。\n一年前，他第一次学划船，连左右都分不清。",
    "那副船桨在祠堂挂了十年。救人的弟弟每次路过，都绕着走。\n他学划船那年，河还没这么宽。",
  ],
  n2: [
    "身后的脚步越来越近。她很害怕，怎么也打不开门。",
    "脚步声停在背后。\n她把钥匙往锁眼里送了三次。\n金属一下下磕在门板上。",
    "钥匙掉了。\n她蹲下去捡，摸到另一只也在找钥匙的手。",
  ],
  n3: [
    "我沿着站台跑，身后有人追了过来，最后一班火车的门正在缓缓合上。",
    "身后有脚步。\n我跑过站台，最后一班车正在关门。\n快点。再快点。",
    "脚步逼近。\n跑。\n上车。\n门合上了。\n那双鞋也上来了。",
  ],
  c0: [
    "这是香浓醇厚的咖啡。",
    "磨豆机停了，烤坚果的香气才刚刚醒。",
    "一口下去，舌尖先碰见烤榛子，接着是半块融化的黑巧。",
  ],
  c1: [
    "这是一款方便好用的桌面收纳盒。",
    "又在找刚刚还握在手里的笔？\n给它留一个伸手就能到的位置。",
    "每天开工的第一件事，是找东西吗？\n把常用的三样留在手边。",
  ],
  c2: [
    "欢迎了解、转发、关注并报名参加晨跑。",
    "明早七点，河边见。\n点一下，给自己留个位置。",
    "周六早上，一起跑过第一座桥。\n现在报名。",
  ],
};
export const read = (id, value) =>
  (passages[id] || extra[id].sample)[value < 25 ? 0 : value < 70 ? 1 : 2];
export function processText(id, input, query) {
  let rows = input
    .split(/\r?\n/)
    .map((v) => v.trim())
    .filter(Boolean);
  if (extra[id]?.spoken)
    return runRows(id, rows, query ?? fields[id]?.[1] ?? "");
  if (id === "s3")
    return rows.sort((a, b) => a.localeCompare(b, "zh", { numeric: true }));
  if (id === "s4") {
    let tally = new Map();
    for (let v of rows) tally.set(v, (tally.get(v) || 0) + 1);
    return [...tally]
      .sort((a, b) => b[1] - a[1])
      .map(([k, n]) => k + " × " + n);
  }
  if (id === "s5")
    return rows.map(
      (v) => (/^[A-Z]{2}[0-9]{3}$/.test(v) ? "通过" : "检查") + " · " + v,
    );
  if (id === "s6")
    return rows.map((v, i) => String(i + 1).padStart(2, "0") + "　" + v);
  if (id === "s0") return [...new Set(rows)];
  if (id === "s1")
    return rows.filter((v) =>
      v.toLowerCase().includes(query.trim().toLowerCase()),
    );
  return rows.map(
    (v, i) =>
      (query.trim() || "影像") +
      "-" +
      String(i + 1).padStart(3, "0") +
      (v.match(/\.[a-z0-9]+$/i)?.[0] || ""),
  );
}
export function example(id) {
  return {
    v: 55,
    input:
      {
        s0: "小满\n阿望\n小满\n 白露",
        s1: "山间夜雨\n海边日落\n山海来信",
        s2: "IMG_992.jpg\nIMG_996.png",
      }[id] ||
      extra[id]?.sample[0]?.replaceAll("~", "\n") ||
      "",
    q: fields[id]?.[1] ?? "",
    on: false,
    time: 35,
    speed: 1,
  };
}
export function prototype(x, s, snapshot = false) {
  if (x.spoken) return workshopPrototype(x, s, picture, snapshot);
  const label =
    {
      u0: ["♡  收藏", "♥  已收藏"],
      u1: ["展开更多设置", "收起设置"],
      u2: ["正在读", "已读完"],
      b0: ["再睡 5 分钟", "取消提醒"],
      b1: ["按此杯量冲泡", "重新选择"],
      b2: ["移走铅笔", "撤销移除"],
    }[x.id] || extra[x.id].sample.slice(2);
  const message =
    {
      u0: ["随时回来翻看", "已加入模拟收藏夹"],
      u1: ["每日推荐", "每日推荐 · 周一至五 · 早上 8:00"],
      u2: ["海边的车站 · 32%", "雾中来信 · 100%"],
      b0: ["07:00 起床", "已设为 07:05"],
      b1: [
        "今日配方 · " + (s.v < 50 ? 180 : 300) + " ml",
        "制作完成 · 已记住杯量",
      ],
      b2: ["铅笔　尺子　便签", "尺子　便签"],
    }[x.id] || extra[x.id].sample.slice(0, 2);
  let k = +s.on;
  return `<div class="proto" style="--space:${8 + s.v * 0.2}px"><img src="${picture(x.img)}" alt=""><strong>${message[k]}</strong>${x.id === "u2" ? label.map((l, i) => `<button data-op="switch" data-set="${i}" aria-pressed="${i === k}">${l}</button>`).join("") : `<button data-op="switch">${label[k]}</button>`}</div>`;
}
const imgCache = new Map();
export function preload(i) {
  if (!imgCache.has(i)) {
    let m = new Image();
    m.src = picture(i);
    imgCache.set(i, m);
  }
  return imgCache.get(i);
}
export function paint(canvas, x, v, t, travel = false) {
  const c = canvas.getContext("2d", { willReadFrequently: x.id === "p0" }),
    w = canvas.width,
    h = canvas.height,
    r = v / 100,
    m = preload(x.img);
  if (!m.naturalWidth) return;
  c.save();
  c.clearRect(0, 0, w, h);
  function photo(pic = m, scale = 1) {
    let size = Math.max(w, h) * scale;
    c.drawImage(pic, (w - size) / 2, (h - size) / 2, size, size);
  }
  if (extra[x.id]) renderStudy(c, x.id, m, r, t, preload(5), travel);
  else if (x.id === "v0") {
    // 像素街区和带记忆的染色轨迹
    let unit = w / 36;
    for (let i = 0; i < 36; i++)
      for (let j = 0; j < Math.ceil(h / unit); j++) {
        let u = i / 36,
          y = (j * unit) / h,
          roof = 0.37 + 0.19 * Math.sin(Math.floor(i / 4) * 12),
          wall = y > roof && y < 0.77,
          bulb = wall && i % 4 !== 0 && j % 3 === 1;
        let lit =
          u <= t &&
          Math.abs(y - 0.72) < 0.05 + Math.sqrt(Math.max(0, t - u)) * (0.5 + r);
        c.fillStyle = `hsl(${bulb ? 44 : wall ? 235 + i : y < 0.77 ? 192 + j * 3 : 329} ${lit ? 76 : 0}% ${bulb ? 78 : wall ? 30 + (i % 5) * 3 : y < 0.77 ? 64 + y * 33 : 22 + (j % 4) * 3}%)`;
        c.fillRect(i * unit, j * unit, unit + 1, unit + 1);
      }
    c.fillStyle = "#ff5547";
    c.beginPath();
    c.arc(w * t, h * 0.72, unit, 0, 7);
    c.fill();
  } else if (x.id === "v1") {
    c.fillStyle = "#111433";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      let z = 1.6 ** (t * 2 - i) * w * 0.82;
      c.fillStyle = ["#f79863", "#282245", "#6475df", "#161632"][i % 4];
      c.fillRect(w * 0.5 - z * 0.5, h * 0.5 - z * 0.62, z, z * 1.24);
      c.strokeStyle = "#ffdfae";
      c.lineWidth = z * (0.005 + 0.04 * r);
      c.strokeRect(w * 0.5 - z * 0.5, h * 0.5 - z * 0.62, z, z * 1.24);
    }
  } else if (x.id === "v2") {
    let a = preload(5);
    if (a.naturalWidth) photo(a);
    c.beginPath();
    c.arc(w / 2, h / 2, Math.hypot(w, h) * 0.51 * t ** (1.5 - r), 0, 7);
    c.clip();
    photo();
  } else {
    if (["p3", "f1"].includes(x.id)) c.filter = "saturate(" + r * 1.65 + ")";
    if (x.id === "p1") c.filter = "brightness(" + (1.15 - r * 0.48) + ")";
    photo(m, ["p2", "p4", "f0", "f2"].includes(x.id) ? 1 + 0.95 * r : 1);
    if (x.id === "p0") {
      let frame = c.getImageData(0, 0, w, h),
        a = frame.data;
      for (let i = 0; i < a.length; i += 4) {
        let y = i / 4 / w / h,
          u = ((i / 4) % w) / w;
        if (
          y > 0.32 &&
          y < 0.6 &&
          u > 0.32 &&
          u < 0.67 &&
          a[i] > a[i + 1] * 1.5
        )
          continue;
        let gray = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11;
        for (let k = 0; k < 3; k++) a[i + k] += r * (gray - a[i + k]);
      }
      c.putImageData(frame, 0, 0);
    }
    if (x.id === "h1") {
      let g = c.createRadialGradient(
        w * 0.41,
        h * 0.44,
        0,
        w * 0.41,
        h * 0.44,
        w * 0.66,
      );
      g.addColorStop(0, "transparent");
      g.addColorStop(1, "rgba(12,8,7," + r + ")");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }
    if (["h0", "h2"].includes(x.id)) {
      c.translate(w * 0.53, h * 0.56);
      c.scale(w / 500, h / 500);
      c.fillStyle = "#fffdf2ed";
      c.fillRect(0, 0, 220, 200);
      c.fillStyle = "#92c7de";
      c.fillRect(36, 9, 140, 7);
      c.fillStyle = "#4d967aaa";
      c.fillRect(88, 22, 45, 175);
      c.fillStyle = "#a1714b";
      c.fillRect(12 + 132 * r, 78, x.id === "h0" ? 72 : 49, 52);
      c.fillStyle = "#134532";
      c.font = "16px sans-serif";
      c.fillText("窗", 102, 43);
      c.fillText("入口", 94, 188);
    }
  }
  c.restore();
}
export const params = {
  ...Object.fromEntries(batch.map((t) => [t.id, t.param])),
  p0: "环境去色",
  p1: "压低曝光",
  p2: "取景放大",
  p3: "饱和程度",
  p4: "裁掉窗框",
  v0: "扩散宽度",
  v1: "边框粗细",
  v2: "揭示曲线",
  f0: "观察腰线",
  f1: "恢复色彩",
  f2: "观察细节",
  h0: "沙发位置",
  h1: "外围压暗",
  h2: "座椅位置",
  b1: "杯量 · 小杯 / 大杯",
};
