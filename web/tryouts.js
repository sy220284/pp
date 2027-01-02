import { escape } from "./lab.js";
// 选择场景共享同一套有限状态约定。金额、时段、库存等均为演示数据。
export const errands = `
自习室订座|靠窗|过道|书架旁|订座
相册选片|山谷|海湾|树影|选片
旅行路线|海岸线|山间道|老街|选路线
咖啡预订|手冲|拿铁|美式|预订
周末看展|摄影展|手稿展|陶器展|选展览
打印照片|明信片|方形照|拍立得|选规格
鲜花自取|洋桔梗|郁金香|小雏菊|预留
市集摊位|东门|草坪|水池边|选位置
共享画室|水彩区|素描区|陶艺区|选区域
露营装备|天幕|桌椅|营灯|租用
`
  .trim()
  .split("\n")
  .map((x) => x.split("|"));
export const interfaceCuts = [
  ["选中态", "让变更后的选项带上明确的勾选标记", "u0"],
  ["按需展开", "把次要条款折叠在当前选项下", "u1"],
  ["分段浏览", "在全部和可选之间切换", "u2"],
  ["就地报错", "把不可用原因放回点击的位置", "u3"],
  ["加载占位", "请求完成前为结果留出空间", "u4"],
  ["提交回执", "完成后显示刚才提交的内容", "u5"],
  ["文字冗余", "关闭颜色后仍可读出状态", "u6"],
  ["强调主操作", "弱化返回链接，突出确认按钮", "u7"],
  ["价格跟随", "把金额放到对应选项旁边", "u8"],
  ["逐项进度", "按实际选中数显示还差几项", "u9"],
  ["空白起步", "在空列表提供可清空的样例", "u10"],
  ["切换视图", "在列表与网格之间保留选择", "u11"],
  ["可取消筛选", "展示生效的条件，能单独撤掉", "u12"],
  ["撤销删除", "移除后立即给出撤销入口", "u5"],
  ["按钮可用性", "未选时说明确认按钮何时可用", "u3"],
  ["多选摘要", "把分散选择收拢成摘要", "u0"],
  ["比较差价", "以当前选择为基准显示差值", "u8"],
  ["剩余容量", "用剩余数提示选择上限", "u9"],
  ["减少无关信息", "折叠未选内容后还能返回全部", "u1"],
  ["失效提示", "保留已失效选项，说明替代办法", "u6"],
];
export const productCuts = [
  ["默认起步", "减少第一次选择成本", "b0"],
  ["沿用上次", "复用上次的组合，保留修改入口", "b1"],
  ["可撤销确认", "提交后允许撤回并保留选择", "b2"],
  ["排队预期", "显示前方人数和预计时间", "b3"],
  ["离线提交", "恢复连接后再确认交付", "b4"],
  ["实时总价", "勾选每一项都能看到新的合计", "b5"],
  ["只改一处", "切换时间不清空已选内容", "b6"],
  ["按目标推荐", "把便宜和省时变成可执行的排序条件", "b7"],
  ["容量上限", "超出两件时说明需要先移除一项", "b8"],
  ["服务交接", "显示每一步的责任人及下一步", "b9"],
  ["分开提醒", "只关到期提醒，保留结果通知", "b10"],
  ["批量处理", "一次全选，也允许去掉其中一项", "b11"],
  ["权衡时间与价格", "让等待时间和价格同时可见", "b12"],
  ["差额决策", "换方案时告诉用户多花多少", "b12"],
  ["失败后重试", "仅重试未完成的部分", "b6"],
];
export function simulateChoice(scene, d, i, side, st = {}, event = "") {
  const [name, ...labels] = scene,
    verb = labels.pop(),
    k = d === 3 ? i : i + 20,
    b = !!side;
  const prices = labels.map((_, j) => 12 + 2 * (name.length % 4) + j * 6);
  let {
    chosen = [],
    alt = false,
    sent = false,
    count = 0,
    note = "",
    removed = -1,
  } = st;
  if (!Object.hasOwn(st, "chosen")) {
    if (
      [0, 1, 5, 6, 7, 11, 12, 13, 16, 18, 19, 22, 24, 26, 30, 32, 33].includes(
        k,
      )
    )
      chosen = [0];
    if ([9, 15, 17, 25, 34].includes(k)) chosen = [0, 1];
    if (k === 20 && b) chosen = [0];
    if ([3, 14].includes(k)) note = "请先选一项";
    if (k === 5 || k === 22) sent = true;
    if (k === 4 || k === 10 || k === 12 || k === 18) alt = true;
  }
  const multi = [9, 13, 15, 17, 25, 28, 31, 34].includes(k);
  const has = (j) => chosen.includes(j);
  const failed = (j) => [2, 3, 19].includes(k) && j === 2;
  if (event.startsWith("pick")) {
    const j = Number(event.slice(4));
    note = "";
    if (failed(j)) note = b ? "这项已满，请换一项" : "操作失败";
    else if (multi && !has(j) && chosen.length === 2 && [17, 28].includes(k))
      note = b ? "已达上限，先取消一项" : "无法添加";
    else {
      removed = has(j) ? j : -1;
      chosen = multi
        ? has(j)
          ? chosen.filter((x) => x !== j)
          : [...chosen, j]
        : [j];
      sent = false;
    }
  }
  if (event === "alt") {
    if ([10, 21, 26, 27, 31].includes(k)) sent = false;
    alt = !alt;
    if (k === 10) chosen = alt ? [] : [0];
    if (k === 21) chosen = alt ? [1] : [];
    if (k === 27) chosen = [alt ? 2 : 0];
    if (k === 31) chosen = alt ? [0, 1, 2] : [];
    if (k === 13 && removed >= 0) {
      chosen = [...chosen, removed];
      removed = -1;
      sent = false;
    }
    if (k === 23 || k === 29) count = (count + 1) % 3;
    if (k === 22) sent = false;
    if (k === 24 && alt && chosen.length) sent = true;
    if (k === 34 && alt && chosen.length) sent = true;
    if (k === 26 && !b) chosen = [];
    note = "";
  }
  if (event === "submit") {
    sent = chosen.length > 0;
    note = sent ? "" : "请先选一项";
    if (sent && k === 24 && !alt) {
      sent = false;
      note = b ? "本机已保存 · 等待联网" : "未完成";
    }
    if (sent && k === 34 && !alt) {
      sent = false;
      note = b ? "第 1 项已完成，剩余项待重试" : "操作失败";
    }
  }
  const amount = chosen.reduce((v, j) => v + prices[j], 0),
    summary = chosen.map((j) => labels[j]).join("、") || "尚未选择";
  let hint = "",
    toggle = "",
    meta = "",
    show = true;
  if (k === 1) {
    show = alt || !b;
    toggle = alt ? "收起规则" : "查看规则";
    if (show) meta = "当日有效，确认前可修改。";
    show = true;
  }
  if (k === 2) {
    toggle = alt ? "查看全部" : "只看可选";
    if (b) hint = alt ? "可选 2 项" : "全部 3 项";
  }
  if (k === 4) {
    show = !alt;
    toggle = alt ? "完成加载" : "重新加载";
    if (!show) meta = b ? "▰▰▰　▰▰　▰▰▰" : "加载中";
  }
  if (k === 8 && !b) meta = prices.join(" / ") + " 元";
  if (k === 9)
    hint = b
      ? "完成 " + chosen.length + "/3 · 还差 " + (3 - chosen.length) + " 项"
      : "选择多项";
  if (k === 10) {
    show = !alt;
    toggle = alt ? (b ? "载入可改的示例" : "新建") : "清空";
    if (alt) meta = b ? "这里会列出你的选择" : "空";
  }
  if (k === 11) toggle = alt ? "列表" : "网格";
  if (k === 12) {
    toggle = alt ? (b ? "撤销价格限制" : "重置") : "只看最低价";
    if (b && alt) hint = "已筛选 · " + prices[0] + " 元以内";
  }
  if (k === 13) {
    hint = b ? "再次点选移除，可撤销" : "再次点选即可移除";
    if (b && removed >= 0) toggle = "撤销移除";
  }
  if (k === 14 && b && !chosen.length) hint = "选择后即可确认";
  if (k === 15 && b) hint = "已选 " + chosen.length + " 项 · " + summary;
  if (k === 17) hint = b ? "还能选 " + (2 - chosen.length) + " 项" : "最多两项";
  if (k === 18) toggle = alt ? "展开全部" : "只看已选";
  if (k === 20 && b) hint = "推荐第一项，可改选";
  if (k === 21 && b) toggle = alt ? "取消沿用" : "使用上次选择";
  if (k === 22 && sent && b) toggle = "撤回确认";
  if (k === 23) {
    toggle = "模拟叫号";
    hint = b
      ? "前面 " + (2 - count) + " 人 · 预计 " + (2 - count) * 4 + " 分钟"
      : "排队中";
  }
  if (k === 24) {
    if (b && !alt) meta = "待提交内容保存在本机";
    toggle = alt ? "断开连接" : "模拟联网";
    hint = alt ? "在线" : "离线";
  }
  if (k === 25 && (b || sent)) hint = "总计 " + amount + " 元";
  if (k === 26) {
    if (b) meta = "改时间将保留已选项";
    toggle = alt ? "改回上午" : "改到下午";
    hint = alt ? "下午" : "上午";
  }
  if (k === 27 && b) toggle = alt ? "优先省钱" : "优先省时";
  if (k === 28 && b) hint = "可选 2 项 · 已选 " + chosen.length;
  if (k === 29) {
    toggle = "模拟下一步";
    hint = b
      ? ["接单员 → 备货", "备货员 → 交付", "接收人 → 核对"][count]
      : "处理中";
  }
  if (k === 30) {
    toggle = alt ? "打开提醒" : b ? "只关到期提醒" : "关闭提醒";
    hint = "到期" + (alt ? "关" : "开") + " · 结果" + (alt && !b ? "关" : "开");
  }
  if (k === 31 && b) toggle = alt ? "清空选择" : "全部选择";
  if (k === 34 && b && !alt) toggle = "重试剩余项";
  const button = (
    text,
    action,
    selected = false,
    disabled = false,
    style = "",
  ) =>
    `<button type="button" class="${style}" data-demo="${action}" ${selected ? 'aria-pressed="true"' : ""} ${disabled ? "disabled" : ""}>${escape(text)}</button>`;
  const rows = labels
    .map((label, j) => {
      if (
        b &&
        alt &&
        ((k === 2 && failed(j)) ||
          (k === 12 && j !== 0) ||
          (k === 18 && !has(j)))
      )
        return "";
      let detail = "";
      if (k !== 8 || b) detail = " · " + prices[j] + " 元";
      if ([16, 33].includes(k) && b && chosen.length)
        detail +=
          " (" +
          (prices[j] - prices[chosen[0]] >= 0 ? "+" : "") +
          (prices[j] - prices[chosen[0]]) +
          " 元)";
      if ([27, 32].includes(k) && b) detail += " · 等 " + (3 - j) * 5 + " 分";
      if (failed(j) && b) detail += " · 已满";
      if (b && k === 19 && failed(j)) detail += "，可选" + labels[1];
      if (b && has(j) && [0, 6, 11].includes(k)) detail += " ✓ 已选";
      return (
        button(
          label + detail,
          "pick" + j,
          has(j),
          false,
          has(j) && !(k === 0 && !b) ? "active" : "outline",
        ) +
        (b && k === 3 && note && j === 2 && note.includes("已满")
          ? "<small>" + note + "</small>"
          : "")
      );
    })
    .join("");
  const state = { chosen, alt, sent, count, note, removed };
  const status = sent ? (b ? "已确认 · " + summary : "已完成") : note;
  return {
    state,
    description: [name, hint, meta, summary, status]
      .filter(Boolean)
      .join(" · "),
    html: `<div class="demo-choice"><b>${escape(name)}</b><small>${hint}</small>${show ? '<div class="' + (k === 11 && b && alt ? "demo-grid" : "demo-rows") + '">' + rows + "</div>" : ""}<div>${meta}</div>${toggle ? button(toggle, "alt") : ""}${show ? button("确认" + verb, "submit", false, k === 14 && b && !chosen.length, k === 7 && b ? "primary" : "outline") : ""}<output aria-live="polite">${escape(status)}</output></div>`,
  };
}
export const datasets = [
  ["小说章节", "卷", "章"],
  ["旅行照片", "海岛", "张"],
  ["录音片段", "海浪", "段"],
  ["衣柜清单", "针织衫", "件"],
  ["房间编号", "南楼", "室"],
  ["书店订单", "预订", "单"],
  ["读者投稿", "连载", "篇"],
  ["软件测试", "登录", "例"],
  ["活动座位", "前排", "号"],
  ["交通路线", "环湖", "线"],
];
export const dataCuts = [
  ["保留首次", "保留第一次出现的位置，重复行只收一次", "s0"],
  ["保留末次", "从后往前判断，保留最新记录的位置", "s0"],
  ["自然排序", "把编号按数字大小排列", "s3"],
  ["交付倒序", "将最大的编号放在最前面", "s3"],
  ["重复频次", "逐项计数，不要静默丢弃重复项", "s4"],
  ["只报重复", "仅列出出现两次及以上的项", "s4"],
  ["逐行编号", "保留原顺序，统一补齐三位行号", "s6"],
  ["检索数字", "只保留包含指定数字的行", "s1"],
  ["排除数字", "查看筛选后被排除的那一部分", "s1"],
  ["按两条分组", "核对最后一个不满的组", "s12"],
  ["空号检查", "定位缺少数字的行，保留原始行号", "s5"],
  ["预览新名称", "重新命名时显示新旧对应关系", "s2"],
  ["提取编号", "从文本中取出第一串数字，不改变原文件", "s7"],
  ["分清新增与移除", "以分隔线为界，核对两组记录变化", "s8"],
  ["按编号奇偶分组", "无法读取的编号单独留出", "s9"],
];
export function sampleData([, prefix, unit], i) {
  const values = [10, 2, 1, 2, 3, 10, 8].map((v) => prefix + v + unit);
  if ([10, 12, 14].includes(i)) values.splice(2, 0, prefix + "待定");
  if (i === 13) values.splice(3, 0, "---");
  return values.join("\n");
}
export function runLesson(i, input, needle = "1") {
  const rows = input
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  const counts = new Map();
  rows.forEach((x) => counts.set(x, (counts.get(x) || 0) + 1));
  const numeric = (x) => x.match(/\d+/)?.[0];
  const number = (j) => String(j + 1).padStart(3, "0");
  switch (i) {
    case 0:
      return [...counts.keys()];
    case 1:
      return [...new Set([...rows].reverse())].reverse();
    case 2:
    case 3:
      return [...rows].sort(
        (a, b) =>
          a.localeCompare(b, "zh", { numeric: true }) * (i === 2 ? 1 : -1),
      );
    case 4:
    case 5:
      return [...counts]
        .filter(([, n]) => i === 4 || n > 1)
        .map(([x, n]) => x + " × " + n);
    case 6:
      return rows.map((x, j) => number(j) + "　" + x);
    case 7:
    case 8:
      return rows.filter((x) => x.includes(needle) === (i === 7));
    case 9:
      return rows
        .reduce((groups, x, j) => {
          if (j % 2 === 0) groups.push([]);
          groups.at(-1).push(x);
          return groups;
        }, [])
        .map((g, j) => "第 " + (j + 1) + " 组 · " + g.join(" / "));
    case 10:
      return rows.map(
        (x, j) => number(j) + " " + x + (numeric(x) ? " ✓" : " 缺号"),
      );
    case 11:
      return rows.map((x, j) => x + " → " + x.replace(/\d+/, "") + number(j));
    case 12:
      return rows.map((x) => x + " → " + (numeric(x) ?? "缺号"));
    case 13: {
      const p = rows.indexOf("---");
      if (p < 0 || p !== rows.lastIndexOf("---"))
        return ["请用单独一行 --- 分隔前后两组"];
      const a = new Set(rows.slice(0, p)),
        b = new Set(rows.slice(p + 1));
      return [
        ...[...a].filter((x) => !b.has(x)).map((x) => "移除 " + x),
        ...[...b].filter((x) => !a.has(x)).map((x) => "新增 " + x),
      ];
    }
    case 14:
      return ["偶数", "奇数", "缺号"].map(
        (key, k) =>
          key +
          " · " +
          rows
            .filter((x) => (numeric(x) ? Number(numeric(x)) % 2 : 2) === k)
            .join(" / "),
      );
  }
}
