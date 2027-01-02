const assert = require("node:assert/strict");
module.exports = async function checkAtlas(page, base) {
  const { branches, directions } = await import("../web/knowledge.js");
  const errors = [];
  page.on("pageerror", (err) => errors.push(err));
  page.setDefaultTimeout(7500);
  const q = (s) => page.locator(s);
  const op = (name) =>
    q('[data-op="' + name + '"]')
      .first()
      .click();
  const fits = async (id) =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      id,
    );
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(base + "#discover");
  await q(".study-prompt").waitFor();
  await q('.study-prompt [href^="#search/"]').click();
  await q(".idea-choices").waitFor();
  const offered = new Set();
  for (let i = 0; i < 3; i++) {
    const ids = await q(".idea-choices a").evaluateAll((links) =>
      links.map((a) => a.hash.split("/")[1]),
    );
    assert.equal(ids.length, 3);
    for (const id of ids)
      offered.add(directions.find((t) => t.key === id).domain);
    await fits("idea choices");
    await op("shuffle");
  }
  assert.equal(offered.size, 9);
  await q(".idea-choices a").first().click();
  await q(".study").waitFor();
  await q("#query").fill("我不知道怎么写分手");
  await q("#query").press("Enter");
  await q('.knowledge-links [href="#study/porch"]').waitFor();
  for (const b of branches) {
    await page.goto(base + "#tree/" + b.key);
    await q(".knowledge-body").getByText(b.goal, { exact: true }).waitFor();
    assert.equal(await q(".knowledge-body .item").count(), b.ids.length);
    assert.ok(await q('.knowledge-body [href^="#study/"]').count());
    await fits(b.key);
  }
  console.log(branches.length, "个知识分支");
  for (const t of directions) {
    await page.goto(base + "#study/" + t.key);
    await q('[data-study="' + t.key + '"]').waitFor();
    await fits(t.key);
    if ([0, 2, 5, 6].includes(t.domain)) {
      await q(".study[data-ready=true]").waitFor();
      const different = () =>
        q("[data-sample]").evaluateAll(
          (pair) => pair[0].toDataURL() !== pair[1].toDataURL(),
        );
      assert.ok(await different(), t.key);
      if (t.domain === 2) {
        let start = await q("#scrub").inputValue();
        await op("sync");
        await page.waitForFunction(
          (v) => document.querySelector("#scrub").value !== v,
          start,
        );
        await q("#scrub").fill("60");
        assert.equal(await q(".sync output").innerText(), "3.60 秒");
        assert.equal(await q(".sync button").innerText(), "同步播放");
      }
    } else {
      let pair = await q(".study-example").evaluateAll((parts) =>
        parts.map((p) => p.innerHTML),
      );
      assert.notEqual(pair[0], pair[1], t.key);
    }
    await op("applystudy");
    if (await q("[data-op=startstudy]").count()) await op("startstudy");
    await q("#topic").waitFor();
    assert.equal(await q("#topic").inputValue(), t.topic);
    await op("generate");
    assert.ok((await q("#draft").inputValue()).includes(t.check));
  }
  console.log(directions.length, "组对照与练习");
  await q('[data-progress="0"]').check();
  await page.reload();
  await q("#draft").waitFor();
  assert.ok(await q('[data-progress="0"]').isChecked());
  const old = await q("#draft").inputValue();
  await q("#query").fill("克制白描");
  await q("#query").press("Enter");
  await q('.knowledge-links [href="#study/porch"]').click();
  await op("applystudy");
  await op("close");
  await page.goto(base + "#studio");
  await q("#draft").waitFor();
  assert.equal(await q("#draft").inputValue(), old);
  await page.goto(base + "#study/porch");
  await op("applystudy");
  await op("startstudy");
  await q("#topic").waitFor();
  await page.goto(base + "#case/n7");
  await op("compare");
  await op("variant");
  const selected = await q(".stage blockquote").innerText();
  await page.goto(base + "#studio");
  await op("generate");
  const edited = await q("#draft").inputValue();
  assert.ok(edited.includes(selected));
  assert.ok(edited.includes("对照 B 版（参考）"));
  await page.setViewportSize({ width: 1366, height: 920 });
  await page.goto(base + "#study/citrus");
  await q(".study[data-ready=true]").waitFor();
  await fits("desktop");
  await q('.study [href="#case/v8"]').first().click();
  await q('.case-links a[href="#tree/v-cut"]').click();
  await q(".knowledge-body").waitFor();
  await fits("desktop tree");
  assert.deepEqual(errors, []);
};
