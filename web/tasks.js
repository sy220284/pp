// 本地文本工具输入。所有用户文本由页面以 textContent 或转义文本显示。
export const fields = {
  s1: ["关键词", "海"],
  s2: ["文件名前缀", "夏日"],
  s7: ["旧词→新词", "小雨→阿雨"],
  s12: ["每组数量（1 至 50）", "2"],
};
export function runRows(id, rows, q) {
  switch (id) {
    case "s7": {
      const parts = q.split("→");
      if (parts.length !== 2 || !parts[0]) return ["请写成 旧词→新词"];
      const [from, to] = parts;
      const hits = rows.reduce((n, v) => n + v.split(from).length - 1, 0);
      if (to.length * hits + rows.join("").length > 100000)
        return ["结果过长，请缩小范围"];
      return rows.map((v) => v.replaceAll(from, () => to));
    }
    case "s8": {
      const sep = rows.indexOf("---");
      if (sep < 0 || rows.lastIndexOf("---") !== sep)
        return ["请用单独一行 --- 分开两份名单"];
      const a = new Set(rows.slice(0, sep)),
        b = new Set(rows.slice(sep + 1));
      const diff = [
        ...[...b].filter((v) => !a.has(v)).map((v) => "新增 · " + v),
        ...[...a].filter((v) => !b.has(v)).map((v) => "移除 · " + v),
      ];
      return diff.length ? diff : ["两份名单一致"];
    }
    case "s9": {
      const groups = new Map();
      for (const v of rows) {
        const key =
          v.match(/^.+\.([a-z0-9]+)$/i)?.[1].toLowerCase() || "无后缀";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(v);
      }
      return [...groups].map(([key, files]) => key + " · " + files.join("、"));
    }
    case "s10": {
      let sum = 0,
        bad = [];
      for (let [i, v] of rows.entries()) {
        if (!/^\d{1,9}(\.\d{1,2})?$/.test(v)) {
          bad.push("第 " + (i + 1) + " 项格式有误");
          continue;
        }
        let [a, b = ""] = v.split(".");
        sum += Number(a) * 100 + Number(b.padEnd(2, "0"));
      }
      return bad.length
        ? bad
        : [
            "合计 " +
              Math.floor(sum / 100) +
              "." +
              String(sum % 100).padStart(2, "0") +
              " 元",
          ];
    }
    case "s11": {
      const pending = rows.filter((v) => !/^\[x\]/i.test(v));
      return rows.length && !pending.length ? ["全部完成"] : pending;
    }
    case "s12": {
      if (!/^([1-9]|[1-4]\d|50)$/.test(q)) return ["请填 1 至 50 的整数"];
      const n = Number(q),
        out = [];
      for (let i = 0; i < rows.length; i += n)
        out.push(
          "第 " +
            (1 + i / n) +
            " 组\n" +
            rows
              .slice(i, i + n)
              .map((v, j) => i + j + 1 + ". " + v)
              .join("\n"),
        );
      return out;
    }
    default:
      throw Error("缺少软件示例 " + id);
  }
}

// 卡片内部的展示值同时进入创作稿，使操作结果可以带走。
export function simulate(id, v, on) {
  const n = Math.round((v / 100) * 4);
  switch (id) {
    case "u7":
      return [
        on ? "周六 08:00" : "城市慢游",
        on ? "城市慢游" : "周六 08:00",
        "南桥集合",
      ];
    case "u8":
      return ["出发", "周五 16:30", "海港站", "返程", "周日 12:40", "山城站"];
    case "u9": {
      let i = Math.round(v / 5);
      return [
        i === 20 ? "导出完成" : "导出照片",
        i * 5 + "%",
        on ? i + " / 20 张 · 剩余 " + (20 - i) + " 张" : "",
      ];
    }
    case "u10":
      return on
        ? ["示例行程", "09:00　渡口集合", "10:30　灯塔散步"]
        : ["还没有行程", "先看看一天可以怎么安排"];
    case "u11":
      return [
        "选中第 " + (1 + Math.round(v * 0.03)) + " 张",
        "巷口",
        "露水",
        "海湾",
        "小舟",
      ];
    case "u12": {
      const limit = 20 + n * 10,
        choices = [
          ["大厅", 20],
          ["靠窗", 40],
          ["露台", 50],
          ["靠窗", 60],
        ].filter(([area, cost]) => cost <= limit && (!on || area === "靠窗"));
      return [
        limit +
          " 元以内 · " +
          (on ? "靠窗" : "不限位置") +
          " · " +
          choices.length +
          " 项",
        ...(choices.length
          ? choices.map((a) => a.join(" · ") + " 元")
          : ["取消靠窗，或将上限提高到 40 元"]),
      ];
    }
    case "b7": {
      const water = 150 + 50 * n;
      return [
        on ? "偏浓 · 1:12" : "清淡 · 1:16",
        "水 " + water + " 毫升",
        "咖啡粉约 " + (water / (on ? 12 : 16)).toFixed(1) + " 克",
      ];
    }
    case "b8": {
      const water = 200 + 25 * Math.round(v / 5),
        cup = on ? 250 : 150;
      return [
        water + " 毫升 · 每杯 " + cup + " 毫升",
        Math.floor(water / cup) + " 杯，余 " + (water % cup) + " 毫升",
        water >= cup * 2 ? "够两人各一杯" : "不足两杯",
        "按无损耗估算",
      ];
    }
    case "b9": {
      const k = Math.round(v * 0.03);
      return [
        ["接单", "制作", "寄送", "签收"][k],
        on
          ? [
              "门店 · 确认地址",
              "工坊 · 检查装订",
              "配送员 · 送到门口",
              "收件人 · 核对件数",
            ][k]
          : "第 " + (k + 1) + " 步，共 4 步",
      ];
    }
    case "b10":
      return [
        "每 " + (30 + n * 15) + " 分钟喝水",
        "会议提醒 · " + (on ? "已开启" : "已关闭"),
      ];
    case "b11":
      return [
        (on ? "已打包 " : "选中 ") + n + " / 4 件",
        ...["钥匙", "水杯", "雨衣", "地图"].map((a, i) =>
          i < n ? (on ? "已装 · " : "已选 · ") + a : "未选 · " + a,
        ),
      ];
    case "b12": {
      const time = 10 + n * 10,
        duration = on ? 18 : 35,
        delta = time - duration;
      return [
        on ? "直达 · 18 分钟 · 26 元" : "公交 · 35 分钟 · 3 元",
        "距约定 " + time + " 分钟",
        delta >= 0
          ? "能准时 · 余 " + delta + " 分钟"
          : "会迟到 " + -delta + " 分钟",
        on ? "快 17 分钟，多花 23 元" : "慢 17 分钟，省 23 元",
      ];
    }
    default:
      throw Error("缺少原型 " + id);
  }
}
export function workshopPrototype(x, s, picture, snapshot = false) {
  const { id, sample } = x,
    { v, on } = s;
  let [title, ...lines] = simulate(id, v, on);
  const stack = (items) => items.map((v) => "<div>" + v + "</div>").join("");
  let body = stack(lines);
  let style = "";
  const spacing = Math.round(4 + v * 0.2);
  if (id === "u7") style = "font-size:" + (17 + v * 0.16) + "px";
  if (id === "u8") {
    title = on ? "分组预览" : "等距预览";
    let list = simulate(id, v, on);
    body = on
      ? "<section>" +
        stack(list.slice(0, 3)) +
        '</section><section style="margin-top:' +
        (4 + v * 0.32) +
        'px">' +
        stack(list.slice(3)) +
        "</section>"
      : stack(list);
  }
  if (id === "u9" || id === "b9")
    body =
      '<progress max="100" value="' +
      (id === "u9" ? Math.round(v / 5) * 5 : (Math.round(v * 0.03) + 1) * 25) +
      '"></progress>' +
      body;
  if (id === "u10")
    body = lines
      .map(
        (t) =>
          '<section style="margin-top:' + spacing + 'px">' + t + "</section>",
      )
      .join("");
  if (id === "u11")
    body =
      '<div class="gallery ' +
      (on ? "gridview" : "") +
      '">' +
      lines
        .map(
          (t, i) =>
            '<div class="' +
            (i === Math.round(v * 0.03) ? "selected" : "") +
            '"><img src="' +
            picture([30, 31, 5, 27][i]) +
            '" alt="">' +
            t +
            "</div>",
        )
        .join("") +
      "</div>";
  if (id === "b8" || id === "b7")
    body =
      '<div class="glass" style="--level:' +
      (id === "b8"
        ? (200 + 25 * Math.round(v / 5)) / 7
        : (150 + 50 * Math.round(v / 25)) / 3.5) +
      '%"></div>' +
      body;
  return (
    '<div class="proto exercise"><div class="example-card"><strong style="' +
    style +
    '">' +
    title +
    "</strong>" +
    body +
    "</div>" +
    (snapshot
      ? ""
      : '<button data-op="switch">' + sample[2 + Number(on)] + "</button>") +
    "</div>"
  );
}

// 把统一存储的 0–100 位置还原为实际量，界面、读屏和创作稿共用。
export function readingValue(x, v) {
  const n = Math.round(v / 25);
  if (x.d === 1 || x.d === 7)
    return v < 25 ? "第一版" : v < 70 ? "第二版" : "第三版";
  switch (x.id) {
    case "u7":
      return (17 + v * 0.16).toFixed(1) + " px";
    case "u8":
      return Math.round(4 + v * 0.32) + " px";
    case "u9":
      return Math.round(v / 5) * 5 + "%";
    case "u10":
      return Math.round(4 + v * 0.2) + " px";
    case "u11":
      return "第 " + (1 + Math.round(v * 0.03)) + " 张";
    case "u12":
      return 20 + n * 10 + " 元";
    case "b1":
      return v < 50 ? "180 毫升" : "300 毫升";
    case "b7":
      return 150 + 50 * n + " 毫升";
    case "b8":
      return 200 + 25 * Math.round(v / 5) + " 毫升";
    case "b9":
      return ["接单", "制作", "寄送", "签收"][Math.round(v * 0.03)];
    case "b10":
      return 30 + n * 15 + " 分钟";
    case "b11":
      return n + " 件";
    case "b12":
      return 10 + n * 10 + " 分钟";
    default:
      return v + "%";
  }
}
export const markers = {
  v0: [
    [10, "颜色从脚下出现"],
    [45, "观察扩散边缘"],
    [90, "查看走过的区域"],
  ],
  v1: [
    [10, "找到最里面的门"],
    [45, "跟住同一个门框"],
    [82, "空间再次套叠"],
  ],
  v2: [
    [7, "遮罩开启"],
    [50, "对照圆形边缘"],
    [96, "新画面铺满"],
  ],
  v3: [
    [10, "光点分散"],
    [34, "沿弧线聚拢"],
    [89, "花瓣定形"],
  ],
  v4: [
    [0, "看波纹起点"],
    [44, "比较波环间距"],
    [83, "观察外圈淡出"],
  ],
  v5: [
    [16.6, "接近最高点"],
    [31, "落地前"],
    [33.3, "触地压扁"],
  ],
  v6: [
    [8, "首条出现"],
    [50, "依次错开"],
    [98, "条带合拢"],
  ],
  v7: [
    [0, "找一棵近树"],
    [35, "树掠过山脊"],
    [84, "对照远山位置"],
  ],
  v8: [
    [44, "夕阳接近圆心"],
    [49.9, "切换前"],
    [50, "切换后"],
  ],
  v9: [
    [0, "看全景"],
    [54, "山脊移出"],
    [100, "落到人物"],
  ],
  v10: [
    [20, "起步落后"],
    [50, "中途并行"],
    [79, "提前接近终点"],
  ],
  v11: [
    [25, "主体向左转"],
    [33, "围巾跟上"],
    [75, "主体向右转"],
  ],
  v12: [
    [0, "从中心出发"],
    [25, "轨迹转弯"],
    [50, "再次经过中心"],
  ],
};
