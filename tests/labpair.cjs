const assert = require("node:assert/strict");
module.exports = async function checkLabPair(page, base) {
  const { all } = await import("../web/catalog.js");
  page.setDefaultTimeout(5000);
  const q = (s) => page.locator(s),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 360, height: 814 });
  await page.goto(base + "#discover");
  for (const t of all) {
    await page.goto(base + "#case/" + t.id);
    await q(".detail h1").getByText(t.title, { exact: true }).waitFor();
    await q('[data-op="labpair"]').click();
    await q("dialog[open]").waitFor();
    const canvas = await q("[data-lab-side]").count();
    if (canvas) await q('[data-lab-side="0"][data-ready="true"]').waitFor();
    const diff = () =>
      q("dialog .course-pair article").evaluateAll((parts) => {
        const shot = (block) =>
          block.querySelector("canvas")?.toDataURL() ??
          block.children[1].innerHTML;
        return shot(parts[0]) !== shot(parts[1]);
      });
    let changed = await diff();
    if (t.d === 2 && !changed) {
      for (const v of ["15", "26", "50", "66", "86"]) {
        await q("#pairclock").fill(v);
        if (await diff()) {
          changed = true;
          break;
        }
      }
    }
    assert.ok(changed, t.id);
    await q('[data-op=usepair][data-val="1"]').click();
    if (![8, 3, 4].includes(t.d))
      assert.equal(await q("#v").inputValue(), "98");
  }
  assert.deepEqual(errors, []);
  console.log("实验室左右对照与采用", all.length);
};
