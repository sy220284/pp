import { plots, storyPair, briefs, copyPair } from "./writing.js";
import { lessonAt, sampleFor } from "./course.js";
import { find, domains } from "./catalog.js";
import { params, processText } from "./lab.js";
import { readingValue } from "./tasks.js";
import { recipe } from "./recipes.js";
export const variations = [
  [
    "换个视角",
    "从不被注意的一方开始",
    "物件的近景",
    "从角落细节拉到全貌",
    "先给第一次使用的人一份可清空的示例",
    "改从代办人接手的时刻开始",
    "从袖口和领口选内搭，再确定外套长度",
    "坐下后观察窗外，倒推椅子朝向",
    "先提供结果样例，再反推需要的输入",
  ],
  [
    "倒转因果",
    "先展示结果，再让原因浮现",
    "背景清楚，主体只留影子",
    "从完成状态逐帧倒回起点",
    "先给最终结果，再允许展开修改条件",
    "让用户先看到一次失误，再演示撤销",
    "让鞋子的颜色决定上衣的一处呼应",
    "从夜间灯区倒推白天的座位",
    "先显示异常输出，再定位出错行",
  ],
  [
    "重排时间",
    "压缩过程，保留相同的参照",
    "同机位两次曝光的时间差",
    "第一秒和第六秒做相同动作",
    "让历史状态和当前状态并排出现",
    "把最后一次设置带入下一次任务",
    "用同一条裙子分别搭清晨和傍晚的外层",
    "按早晚两次使用安排灯和收纳",
    "按时间排序后保留最近一次有效记录",
  ],
  [
    "换个现场",
    "把熟悉的活动搬到陌生场所",
    "隔着雨窗的街景",
    "从室内声音切入户外画面",
    "把常用按钮移到单手可达的底部",
    "改为在路上、中断后仍可继续的流程",
    "把室内针织层换成户外防风层",
    "把阅读区移到原本只用来通行的转角",
    "切换离线状态，保留暂存内容",
  ],
  [
    "对调身份",
    "让原来被动的一方发起行动",
    "把配角放到画面中央",
    "正反打交换观察者",
    "发起人和接收人看到各自的下一步",
    "让服务接收方发起确认",
    "让配饰成为主角，服装只衬托其轮廓",
    "让客人自己选择座位和光线",
    "交换两份名单，再检查新增与移除方向",
  ],
  [
    "改变规则",
    "每次获得都要有所付出",
    "只让一种颜色通过的黑白背景",
    "每次触碰只改变接触区域",
    "只在满足条件后开放下一步并给出原因",
    "限制可选数量，超限时允许替换",
    "每加一个图案就撤掉一处装饰",
    "每添一件家具就让出等大的空地",
    "增加输入格式约束，逐行展示失败原因",
  ],
  [
    "混合媒介",
    "借用另一种表达方式",
    "手稿线条叠上实景",
    "沿同一轮廓由草图转实拍",
    "把清单与地图绑定选中状态",
    "把纸面凭证和线上进度用同一编号连接",
    "用粗针织衬轻薄裙料",
    "让粗糙木面紧邻光滑金属",
    "先解析文本，再输出可勾选的清单",
  ],
  [
    "只留一件事",
    "去掉次要线索，保留一次决定",
    "大面积空白里的一处主体",
    "固定机位，只让一个物件动",
    "只保留完成任务所需的一个按钮",
    "取消可选步骤，保留一次撤销",
    "保留一件有纹理的单品，其余用素色",
    "只移动一把椅子，让出主通道",
    "先做单行输入和结果预览，不写回原文",
  ],
  [
    "反差表达",
    "让形式和情绪朝不同方向走",
    "冷光中的暖色物件",
    "平静长镜头里突然停下一处动作",
    "异常用平静文字说明处置动作",
    "等待最长的一步提供明确进度",
    "低饱和底色加一个明亮的小配件",
    "用暖色小灯打破大范围冷色",
    "用普通输入分别触发成功和失败分支",
  ],
  [
    "改变尺度",
    "让大小、长短或数量形成参照",
    "远处的小人与巨大场景",
    "从纹理微距连续退到远景",
    "从一条记录扩到一千条，保留定位",
    "让单件任务也能批量处理",
    "宽松上装搭配收束的下摆",
    "低矮家具衬出通高的书架",
    "用空集合、单条和百条输入检查批处理",
  ],
  [
    "借用机制",
    "让同一规则换一种载体",
    "重复图案中只打断一处",
    "把翻页的动作变成场景揭示",
    "借用车票的分区呈现信息",
    "借用快递交接记录展示责任人",
    "让鞋与帽像首尾两句一样呼应",
    "用地毯像括号一样圈住谈话区",
    "把撤销设计成历史快照回放",
  ],
  [
    "重新定义目标",
    "换一个成功标准",
    "画外痕迹暗示刚刚离开的人",
    "先让观众猜结果，结尾给相反答案",
    "把完成率换成能否从错误中回来",
    "从少点一次改为避免一次返工",
    "从显眼改为走动时依然舒展",
    "从放得更多改为每天少绕一次路",
    "从最快处理改为每次更改都能核对",
  ],
];
const approaches = [0, 1, 7, 2, 5, 9, 4, 6, 8, 3, 10, 11];
const concrete = (topic, items) => items.find((x) => topic.includes(x[0]));
const splitHints = (str) =>
  str
    .split(/[，、,；;\n]+/)
    .map((x) => x.trim())
    .filter(Boolean);
export function conflict(w) {
  const reserved = [
    w.topic,
    w.detail || "",
    ...Object.values(w.slots || {}),
    ...splitHints(w.keep),
    ...w.locks.map((k) => find(k).name),
  ];
  return splitHints(w.avoid).filter((a) => reserved.some((k) => k.includes(a)));
}
export function directionIndex(w, i = w.angle) {
  return approaches[(w.round ?? 0) * 3 + i];
}
export const voices = ["自然", "克制", "明快", "反差"];
export function personalAngle(index, db) {
  const list = approaches.slice(index * 3, index * 3 + 3);
  if (!db.personal || !db.tastes?.length) return 0;
  const preferred = db.tastes.find((x) => list.includes(x));
  return Math.max(0, list.indexOf(preferred));
}
const guidedPlots = `
只响过一次的铃|绸缎庄|阿宁|铜铃|屏风后有东西落了地|阿宁握住了门上的铜铃|那扇门从未打开|人还在屋里。|捉到贼
雨停后最后一次交钥匙|旧居门口|小周|钥匙|门缝里滑出一张退租单|小周握住了那串钥匙|阳台上连最后一盆薄荷都搬走了|花还要浇呢。|留住她
学徒的最后一次试桥|河岸|阿梨|木楔|第三辆车已经上了桥|阿梨把一枚木楔钉进榫眼|绷紧的麻绳忽然松了|下一辆。|证明桥能承重
父女之间的旧尺子|老屋|小芮|木尺|父亲在门框旁踮起了脚|小芮把木尺挪到父亲头顶|旧刻痕比他现在高出一寸|站直些。|记住父亲的身高
没赶上的那趟车|站台|阿星|车票|广播里传来列车失联的消息|阿星摸出一张没剪过的票|那趟车上本该有他|妈，我还在车站。|赶回家
走廊里的哭声|医院走廊|小志|门把手|门后响起短促的呜咽|小志拉开门|里面空无一人|再开一次。|查清声音的来处
替人抹掉一段记忆|病房里|阿简|旧录音带|母亲问能不能替她忘掉那场雨|阿简按下了播放键|代价是忘掉母亲的声音|再放一遍吧。|帮母亲忘掉那场雨
`
  .trim()
  .split("\n")
  .map((x) => x.split("|"));
const guidedAds = `
周六清晨的河边散步|周六八点|南桥头|走到第一棵柳树|吹一会儿清晨的风|听鞋底擦过落叶
刚出炉的栗子面包|早上七点|面包铺|掰开一块栗子面包|尝到刚出炉的栗子泥|听面包脆壳咔嚓一响
留给远方的第二只杯子|天刚亮时|老茶馆|再倒一杯茶|想起一位老朋友|摸摸已经凉透的杯沿
带一本书坐地铁|周一早上|地铁里|翻开第一页|读完第一章|听车轮碾过接缝
周末的故事交换会|周六下午三点|老书店二楼|回个「来」|听见一个陌生人的故事|听椅子在木地板上轻响
`
  .trim()
  .split("\n")
  .map((x) => x.split("|"));
export function scenario(topic, keep, custom = "") {
  const original = concrete(topic, guidedPlots);
  if (original) return [...original];
  const match =
    concrete(topic, plots) ||
    plots.find(
      (x) => x[0].split("").length >= 4 && topic.includes(x[0].slice(0, 3)),
    );
  const hand = splitHints(keep)[0];
  const hook = custom || hand || "纸条";
  let scene = match
    ? [...match]
    : [
        topic,
        "门口",
        "阿黎",
        hook,
        "门外有人叫出阿黎的小名",
        "我把" + hook + "往身后藏了藏",
        "阿黎从没向这里的人说过自己的小名",
        "别开灯。",
        "知道是谁在敲门",
      ];
  if (/师父|师傅|徒弟|封炉|炉火|铁匠/.test(topic)) scene = [...plots[1]];
  else if (/重生|重来一世/.test(topic)) scene = [...plots[3]];
  else if (/书店/.test(topic)) scene = [...plots[2]];
  else if (/分手|分开|告别/.test(topic))
    scene = [
      "离开",
      "楼梯间",
      "阿宁",
      "车票",
      "楼下传来第二声喇叭",
      "她把两张车票撕开，递过去一张",
      "两张票的终点不一样",
      "你先走吧。",
      "留下他",
    ];
  else if (/渡船|渡口|渡轮/.test(topic)) scene = [...plots[0]];
  else if (!match) {
    const place = topic.match(
      /[\u4e00-\u9fa5]{0,3}(?:街口|车站|码头|学校|教室|医院|客厅|山顶|村口|城门|码头|河边|咖啡馆|车厢|广场|巷子|厨房|小镇|书房)/,
    )?.[0];
    if (place) {
      scene[1] = place;
      scene[4] = "背后有人喊了一声阿黎";
      scene[7] = "先别回头。";
      scene[8] = "弄清身后是谁";
    }
    scene[5] = "阿黎低头看了一眼" + hook + "，上面写着“" + topic + "”";
  }
  if (custom) scene[3] = custom;
  return scene;
}
export const writingFields = {
  1: [
    ["role", "主角", "阿禾"],
    ["place", "现场", "城南的铁匠铺"],
    ["goal", "主角想做什么", "接下这间铺子"],
    ["event", "突然发生的事", "炉火突然变蓝"],
    ["turn", "还没人知道的事", "火里藏着一封信"],
    ["act", "动作", "他把火钳递回师父手里"],
    ["line", "一句对白", "您再教我一遍吧。"],
  ],
  7: [
    ["place", "地点", "南桥头"],
    ["time", "时间", "周六上午"],
    ["action", "希望读者做什么", "带一本旧书来"],
    ["gain", "读者能得到什么", "换到一本新书"],
    ["sense", "具体感受", "闻到纸页的气味"],
  ],
};
function writingScene(w, topic) {
  const scene = scenario(topic, w.keep, w.detail);
  if (
    w.practice &&
    w.topic === lessonAt(w.practice.key).topic &&
    lessonAt(w.practice.key).d === 1
  )
    Object.assign(scene, lessonAt(w.practice.key).scene);
  const slots = w.slots || {};
  for (const [field, n] of Object.entries({
    role: 2,
    place: 1,
    goal: 8,
    event: 4,
    turn: 6,
    act: 5,
    line: 7,
  }))
    if (slots[field]?.trim()) scene[n] = slots[field].trim();
  if (slots.role)
    for (const n of [4, 5, 6])
      scene[n] = scene[n].replaceAll("阿黎", () => slots.role);
  return scene;
}
function tuneStyle(w, text, d) {
  if (!w.voice) return text;
  if (d === 1 || d === 7) {
    const lines = text
      .split(/(?<=[。？！])(?=[^”])/)
      .map((x) => x.trim())
      .filter(Boolean);
    if (w.voice === 1)
      return lines.length > 2
        ? [lines[0], lines.at(-1)].join("\n")
        : text.replaceAll("，", "。\n");
    if (w.voice === 2)
      return text
        .replace(/([，。！？])(?=[^”])/g, "$1\n")
        .replace(/\n+/g, "\n");
    return lines.length > 1
      ? [lines.at(-1), ...lines.slice(0, -1)].join("\n")
      : text.replace("，", "。可偏偏，");
  }
  return (
    text +
    "。" +
    [
      [
        "少一层装饰，主色不超过两种",
        "把阴影提亮，切去多余的暗角",
        "用小面积高饱和色打断灰调",
      ],
      [],
      [
        "延长开头停留，取消多余切点",
        "缩短入点，在动作完成时立刻切走",
        "以静止画面包住一次快速推进",
      ],
      [
        "折叠帮助文字，保留状态",
        "操作后立即显示简短回执",
        "弱化次要按钮，只突出下一步",
      ],
      ["合并非必要确认", "用默认项提前完成第一步", "先展示失败后的恢复动作"],
      [
        "去掉一处饰物，保留面料差异",
        "缩短外层，露出浅色内搭",
        "用反差配件打断同色层次",
      ],
      ["撤掉非必要摆件", "用浅色窗帘增加散射光", "用单侧光源制造冷暖分区"],
      [],
      [
        "输出只留结果与错误行",
        "每完成一批立即呈现统计",
        "并列保留原输入与处理结果",
      ],
    ][d][w.voice - 1]
  );
}
export function directionIdeas(w, topic) {
  const main = find(w.chain[0]),
    d = main.d;
  return [0, 1, 2].map((i) => {
    const j = directionIndex(w, i),
      row = variations[j];
    let plan = row[[2, 1, 3, 4, 5, 6, 7, 1, 8][d]];
    if (d === 1) plan = storyPair(writingScene(w, topic), j)[1];
    if (d === 7) plan = customCopy(w, topic, j);
    plan = tuneStyle(w, plan, d);
    for (const token of splitHints(w.avoid))
      plan = plan.replaceAll(token, "〔另选细节〕");
    return {
      name: row[0],
      body:
        "《" +
        topic +
        "》 · " +
        plan +
        (w.chain.length > 1
          ? "\n配合 " +
            w.chain
              .slice(1)
              .map((k) => find(k).name)
              .join("、")
          : ""),
      plan,
      index: j,
    };
  });
}
function customCopy(w, topic, j) {
  if (/延期|推迟|晚发/.test(topic)) {
    const item =
      w.detail || topic.replace(/延期.*|推迟.*|晚发.*/, "") || "这批订单";
    const time = w.slots?.time || "明天下午四点前";
    return (
      [
        "抱歉，让你等了。",
        "先说结论，今天寄不出。",
        "原定今天发货。刚才复核时，我们发现还要再等一天。",
        "如果你正在等快递，这封信是写给你的。",
        "我是负责发货的小夏。",
        "这次我们把进度说清楚。",
        "你不用反复刷新物流页面。",
        "只记一个时间就好。",
        "有一个坏消息，也有一件已经确定的事。",
        "哪怕只晚一天，也可能耽误你的安排。",
        "像查快递一样，我们会把处理进度逐项列出。",
        "先确认你还赶不赶得上使用。",
      ][j] +
      item +
      "将延后寄出。" +
      time +
      "，我们会主动更新进度。" +
      (w.slots?.action || "不用重新下单。")
    );
  }
  const seed = concrete(topic, guidedAds) || concrete(topic, briefs);
  const action = w.detail || splitHints(w.keep)[0] || "试试「" + topic + "」";
  const scene = seed
    ? [...seed]
    : [topic, "这个周末", "现场", action, "给自己留一段空闲", "听听身边的声音"];
  const { time, place, action: next, gain, sense } = w.slots || {};
  [time, place, next, gain, sense].forEach((value, i) => {
    if (value?.trim()) scene[i + 1] = value.trim();
  });
  if (j === 10)
    return (
      "把「" + topic + "」写在日历上。\n" + scene[1] + "，" + scene[3] + "。"
    );
  if (j === 11)
    return "这次「" + topic + "」，你可以只看五分钟，再决定要不要留下。";
  return copyPair(scene, j)[1];
}
export function composeTrial(w, idea, topic) {
  const x = find(w.chain[0]),
    d = x.d,
    p = idea.plan;
  const subject = w.detail || splitHints(w.keep)[0] || topic;
  const voice = voices[w.voice ?? 0];
  const rhythm = [
    "按自然顺序展开",
    "少解释，给关键处留出停顿",
    "第一步就让变化发生",
    "先压低预期，再突出一次反差",
  ][w.voice ?? 0];
  const scene = d === 1 ? writingScene(w, topic) : null;
  const focus = topic === subject ? topic : topic + " · " + subject;
  const target = [
    "构图小稿 · " +
      focus +
      "\n" +
      p +
      "。先定位「" +
      subject +
      "」，再用" +
      x.name +
      "引导视线。缩小后检查能否第一眼认出主体。",
    scene
      ? "故事梗概 · " +
        scene[2] +
        "想" +
        scene[8] +
        "，但" +
        scene[6] +
        "。\n试读 · " +
        topic +
        "\n" +
        p
      : "",
    "分镜 · " +
      topic +
      "\n0–2 秒　交代" +
      subject +
      "所在的位置。\n2–5 秒　" +
      p +
      "，让" +
      x.name +
      "发生在转折处。\n5–6 秒　停在" +
      subject +
      "变化后的状态。",
    "交互流程 · " +
      topic +
      "\n打开「" +
      subject +
      "」 → " +
      p +
      " → 显示操作结果。失败时保留输入，提供重试入口。",
    "任务 · " +
      topic +
      "\n用户要完成「" +
      subject +
      "」。" +
      p +
      "。用一次中途返回来验证选择能否保留。",
    "穿搭 · " +
      topic +
      "\n围绕" +
      subject +
      "，" +
      p +
      "。分别在站立和行走时检查" +
      x.name +
      "。",
    "摆放 · " +
      topic +
      "\n从入口走到" +
      subject +
      "，" +
      p +
      "。移动后复测原来的通路和开合空间。",
    "发布主题 · " + topic + "\n" + p,
    "验收场景 · " +
      topic +
      "\n输入「" +
      subject +
      "」作为第一条样例，" +
      p +
      "。用空输入和重复提交检查是否保留原数据。",
  ][d];
  let output = target + "\n表现 · " + voice + "，" + rhythm + "。";
  if (w.keep) output += "\n不可删改 · " + w.keep + "。在交付前逐项核对。";
  if (w.detail) output += "\n核心细节 · " + w.detail;
  for (const token of splitHints(w.avoid))
    output = output.replaceAll(token, "〔另选细节〕");
  return output;
}
export function currentSettings(w) {
  return w.chain
    .map((id) => {
      const x = find(id),
        a = w.states[id];
      let hint =
        x.name + " / " + (params[id] || "实验值") + " " + readingValue(x, a.v);
      if ([3, 4].includes(x.d))
        hint += " · " + (x.sample?.[+a.on] || (a.on ? "已启用" : "初始"));
      if (x.d === 2)
        hint +=
          " · " + (a.time * 0.06).toFixed(2) + " 秒 / " + a.speed + " 倍速";
      if (x.d === 8) hint = x.name + (a.q ? " · " + a.q : "");
      return hint;
    })
    .join("、");
}
export function creativePlan(w, idea, topic) {
  const first = find(w.chain[0]),
    lesson = lessonAt(w.practice?.key);
  const trial = composeTrial(w, idea, topic);
  const forbidden = splitHints(w.avoid);
  let parts = [
    domains[first.d] + "创作方案 · " + idea.name,
    "题材 · " + topic,
    w.slots &&
      Object.entries(w.slots)
        .filter(([, value]) => value)
        .map(
          ([key, value]) =>
            writingFields[first.d]?.find((f) => f[0] === key)?.[1] +
            " · " +
            value,
        )
        .join("\n"),
    trial,
    "制作步骤",
    !lesson && "实验设置 · " + currentSettings(w),
    first.d === 8 &&
      !lesson &&
      "本机试跑（实验室数据）\n" +
        processText(
          first.id,
          w.states[first.id].input,
          w.states[first.id].q,
        ).join("\n"),
    ...w.chain.map(
      (id, i) =>
        i +
        1 +
        ". " +
        find(id).name +
        " · " +
        (first.d === find(id).d ? recipe(id).make : recipe(id).transfer),
    ),
    lesson &&
      "原练习 · " +
        lesson.topic +
        " / " +
        lesson.name +
        " / " +
        (w.practice.side ? "B" : "A") +
        "\n" +
        lesson.goal,
    lesson &&
      w.topic === lesson.topic &&
      "已选样例\n" + sampleFor(lesson, w.practice.side, w.practice),
    w.evidence && "参考观察（用户选择） · " + w.evidence,
    "验收 · " +
      (lesson?.goal || first.risk) +
      "。换回前一版，检查「" +
      topic +
      "」的变化是否符合目标。",
  ]
    .filter(Boolean)
    .join("\n\n");
  for (const token of forbidden)
    parts = parts.replaceAll(token, "〔另选细节〕");
  return parts + (w.avoid ? "\n\n避开 · " + w.avoid : "");
}
