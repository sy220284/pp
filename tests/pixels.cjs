// 使用本机网页的实际绘制函数核对可见差异。视频按多帧比较，允许两版在某一帧重合。
const assert = require("node:assert/strict");
module.exports = async function checkPixels(page, url) {
  await page.goto(url);
  const stats = await page.evaluate(async () => {
    const { courseList } = await import("/course.js");
    const { opticalPair } = await import("/optics.js");
    const surfaces = Array.from({ length: 2 }, () => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      return c;
    });
    const result = [];
    for (const d of [0, 2, 5, 6]) {
      const seen = new Set(),
        same = [],
        pairs = new Set(),
        dups = [];
      let count = 0;
      for (const card of courseList(d)) {
        const draw = await opticalPair(card, surfaces);
        const codes = ["", ""];
        for (const t of draw ? [0.098, 0.237, 0.419, 0.53, 0.681, 0.87] : [0]) {
          if (draw) draw(t);
          surfaces.forEach((c, j) => {
            const pixels = c.getContext("2d").getImageData(0, 0, 128, 128).data;
            let hash = 2166136261;
            for (let i = 0; i < pixels.length; i += 4)
              hash = Math.imul(
                hash ^
                  ((pixels[i] << 16) + (pixels[i + 1] << 8) + pixels[i + 2]),
                16777619,
              );
            codes[j] += hash.toString(16) + "/";
          });
        }
        if (codes[0] === codes[1]) same.push(card.key);
        if (pairs.has(codes.join("-"))) dups.push(card.key);
        pairs.add(codes.join("-"));
        codes.forEach((x) => seen.add(x));
        count++;
      }
      result.push({ d, count, unique: seen.size, same, dups });
    }
    return result;
  });
  console.log(JSON.stringify(stats));
  for (const row of stats) {
    assert.deepEqual(row.same, []);
    assert.deepEqual(row.dups, []);
  }
};
