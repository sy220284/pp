const { _electron } = require("playwright");
const { mkdtempSync, rmSync } = require("node:fs");
const { join, resolve } = require("node:path");
const assert = require("node:assert/strict");
(async () => {
  const dir = mkdtempSync(join(require("node:os").tmpdir(), "findmind-test-"));
  let app;
  try {
    const exe = process.env.PP_PACKAGED;
    app = await _electron.launch({
      executablePath: exe || require("electron"),
      args: [
        "--user-data-dir=" + dir,
        "--disable-gpu",
        ...(process.env.PP_HEADLESS ? ["--ozone-platform=headless"] : []),
        ...(process.env.PP_TEST_NO_SANDBOX ? ["--no-sandbox"] : []),
        ...(!exe ? [resolve("dist/client")] : []),
      ],
      timeout: 25000,
    });
    app.process().stderr.on("data", (b) => {
      if (/Error:/.test(String(b))) console.log(String(b).slice(0, 300));
    });
    let p = await app.firstWindow(),
      errors = [];
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e);
    });
    p.setDefaultTimeout(18000);
    await p.getByText("Codex · 未登录").waitFor();
    await p.locator(".tile").first().waitFor();
    const { all } = await import("../web/catalog.js");
    assert.equal(await p.locator(".tile").count(), all.length);
    assert.equal(await p.evaluate(() => typeof window.require), "undefined");
    let old = await p.locator("select").first().inputValue();
    await p.locator("[data-op=like]").first().click();
    await p.getByLabel("项目名称").fill("第二本书");
    await p.getByLabel("新建项目").click();
    await p.waitForFunction(
      () =>
        document.querySelector("#workspace select")?.selectedOptions[0]
          ?.textContent === "第二本书",
    );
    assert.equal(await p.locator(".save.active").count(), 0);
    await p.getByLabel("切换项目").selectOption(old);
    await p.locator(".save.active").waitFor();
    await p.getByText("Codex · 未登录").waitFor();
    await app.evaluate(({ dialog }, file) => {
      dialog.showOpenDialog = async () => ({ filePaths: [file] });
    }, resolve("web/assets/1.webp"));
    await p.getByText("导入图片或短片").click();
    await p.getByText("1.webp").click();
    await p.locator("#media img").waitFor();
    await p.getByRole("button", { name: "本机分析", exact: true }).click();
    await p.getByText(/取样 1 帧/).waitFor();
    await p.keyboard.press("Escape");
    await p.locator('.study-prompt a[href^="#course/"]').click();
    await p.locator(".course[data-ready=true]").waitFor();
    await p.locator('[data-op=take][data-val="1"]').click();
    await p.locator("#topic").fill("海边的独行者");
    await p.locator('[data-op=feedback][data-val="batch"]').click();
    await p.locator("[data-op=generate]").click();
    await p.reload();
    await p.locator('nav [href="#studio"]').click();
    assert.ok(
      (await p.locator("#draft").inputValue()).includes("海边的独行者"),
    );
    await p.locator("[data-op=ai]").click();
    await p.getByText("确认 Codex 输入").waitFor();
    assert.match(await p.locator("dialog pre").innerText(), /海边的独行者/);
    await p.keyboard.press("Escape");
    if (process.env.PP_SCREEN)
      await p.screenshot({ path: process.env.PP_SCREEN });
    assert.deepEqual(errors, []);
    console.log(
      "Electron 窗口、真实 Codex 账户握手、SQLite 项目隔离、素材复制与识别通过",
    );
  } finally {
    if (app) await app.close();
    rmSync(dir, { recursive: true, force: true });
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
