const assert = require("node:assert/strict");
module.exports = async function practiceTest(p, base) {
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const q = (s) => p.locator(s);
  const op = async (name, k) =>
    q(
      '[data-op="' +
        name +
        '"]' +
        (k === undefined ? "" : '[data-val="' + k + '"]'),
    )
      .first()
      .click();
  const enter = async (key) => {
    await p.goto(base + "#course/" + key);
    await q('[data-course="' + key + '"]').waitFor();
    if ("pvfh".includes(key[0]))
      await q('.course[data-ready="true"]').waitFor();
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      key,
    );
  };
  const take = async (side) => {
    await op("take", side);
    if (await q("[data-op=takestart]").count()) await op("takestart");
    await q("#topic").waitFor();
  };
  await p.setViewportSize({ width: 360, height: 825 });
  for (const domain of "pnvubfhcs") await enter(domain + "-0-0");
  await enter("s-0-2");
  await q("#course-input").fill("abc10\nabc2");
  assert.equal(await q("#course-result").textContent(), "abc2\nabc10");
  await take(1);
  await op("generate");
  assert.ok((await q("#draft").inputValue()).includes("abc2\nabc10"));
  await p.reload();
  await q('a[href="#course/s-0-2"]').click();
  assert.equal(await q("#course-input").inputValue(), "abc10\nabc2");
  await enter("v-5-5");
  await q("#course-play").click();
  await p.waitForFunction(
    () => document.querySelector("#course-clock").value !== "35",
  );
  await q("#course-clock").fill("75");
  assert.equal(await q("#course-time").innerText(), "4.50 秒");
  await take(1);
  await op("generate");
  assert.match(await q("#draft").inputValue(), /75%/);
  await enter("u-0-0");
  await q('[data-choice="1"] [data-demo="pick2"]').click();
  await q('[data-choice="1"] [data-demo="submit"]').click();
  await take(1);
  await op("generate");
  assert.ok((await q("#draft").inputValue()).includes("书架旁"));
  await enter("n-1-8");
  await op("bundles");
  const down = p.waitForEvent("download");
  await op("packout");
  const file = await down;
  await q("#packin").setInputFiles(await file.path());
  await q("dialog").waitFor({ state: "hidden" });
  await op("bundles");
  assert.ok((await q("dialog").innerText()).includes("小说专题"));
  await op("close");
  await take(1);
  await q("#topic").fill("雨中的老师傅");
  await q("#keep").fill("炉火");
  await q("#avoid").fill("钥匙、车票");
  await q("summary").filter({ hasText: "补几处" }).click();
  await q("[data-slot=role]").fill("余舟");
  const initial = await q(".trial").innerText();
  await op("feedback", "batch");
  assert.notEqual(await q(".trial").innerText(), initial);
  await op("feedback", "back");
  assert.equal(await q(".trial").innerText(), initial);
  await op("duel");
  await op("prefer", 1);
  await op("taste");
  await op("generate");
  const draft = await q("#draft").inputValue();
  assert.match(draft, /余舟/);
  assert.doesNotMatch(draft.split("避开 · ")[0], /钥匙|车票/);
  await op("version");
  await op("settings");
  assert.ok((await q("dialog").innerText()).includes("倒转因果"));
  await op("forgettastes");
  await op("restore");
  assert.equal(await q("#draft").inputValue(), draft);
  await q("#avoid").fill("炉火");
  await op("generate");
  assert.equal(await q("#draft").inputValue(), draft);
  await q("#avoid").fill("");
  await op("reference");
  await q("#ref-d").selectOption("1");
  await q("#reftext").fill("“你好。”\n三年前。");
  await op("inspect");
  await q("#evidence")
    .getByText(/引号开头/)
    .waitFor();
  await op("refpick");
  assert.match(await q("main").innerText(), /引号开头/);
  await p.setViewportSize({ width: 1366, height: 820 });
  await enter("h-0-4");
  await q('[data-field="cut"]').selectOption("7");
  await q('[data-course="h-0-7"]').waitFor();
  assert.deepEqual(errors, []);
  console.log("换题练习、反馈、应用、创作细节、版本与专题包通过");
};
