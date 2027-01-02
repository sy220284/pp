const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
(async () => {
  let { server } = await import("../server.mjs"),
    { all } = await import("../web/catalog.js");
  let b = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    args: ["--disable-gpu"],
  });
  let s = server({});
  await new Promise((ok) => s.listen(0, "127.0.0.1", ok));
  try {
    let p = await b.newPage(),
      url = "http://127.0.0.1:" + s.address().port,
      errors = [];
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e);
    });
    let loc = (q) => p.locator(q),
      op = (k) =>
        loc("[data-op=" + k + "]")
          .first()
          .click();
    async function path(hash) {
      await p.goto(url + "/#" + hash);
      await p.waitForTimeout(75);
    }
    let fits = async (k) =>
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        "横向溢出 " + k,
      );
    for (let width of [360, 820, 1366]) {
      await p.setViewportSize({ width, height: 800 });
      await path("discover");
      assert.equal(await loc(".tile").count(), all.length);
      await fits("home");
      for (let key of ["wiki", "lab", "studio", "mine"]) {
        await path(key);
        await fits(key + width);
      }
      console.log("导航", width);
    }
    await p.setViewportSize({ width: 360, height: 780 });
    for (let x of all) {
      await path("case/" + x.id);
      await loc(".stage").waitFor();
      assert.ok((await loc("main h1").innerText()).includes(x.title));
      await fits(x.id);
      if (x.d === 8) {
        if (x.id === "s7") {
          await loc("#q").fill("小雨→阿南");
          assert.match(await loc("#result").innerText(), /阿南走过桥/);
        }
        if (x.id === "s12") {
          await loc("#q").fill("3");
          assert.doesNotMatch(await loc("#result").innerText(), /第 3 组/);
        }
        await loc("#input").fill("a\na");
        assert.ok(await loc("#result").innerText());
      } else if ([3, 4].includes(x.d)) {
        if (x.id === "b12")
          assert.equal(await loc("output").innerText(), "30 分钟");
        let old = await loc(".proto").innerText();
        await loc("[data-op=switch]").last().click();
        assert.notEqual(old, await loc(".proto").innerText());
      } else {
        let read = () =>
          p.evaluate(
            () =>
              document.querySelector(".stage canvas")?.toDataURL() ||
              document.querySelector("blockquote").innerText,
          );
        if (x.d === 2) {
          await op("play");
          await loc("#time").fill("61");
          await loc("#speed").selectOption("2");
          const stops = loc("[data-op=moment]");
          assert.equal(await stops.count(), 3);
          for (const j of [0, 1, 2]) {
            let target = Number(await stops.nth(j).getAttribute("data-val"));
            await stops.nth(j).click();
            assert.ok(
              Math.abs(Number(await loc("#time").inputValue()) - target) < 0.11,
              x.id,
            );
          }
          await loc("#time").fill("61");
        }
        await loc("#v").fill("10");
        await p.waitForTimeout(60);
        let first = await read();
        await loc("#v").fill("99");
        assert.ok((await read()) !== first, "参数未生效 " + x.id);
        if ([1, 7].includes(x.d)) {
          await op("compare");
          assert.equal(await loc(".compare article").count(), 3);
          const chosen = await loc(".compare article p").first().innerText();
          await op("variant");
          assert.equal(await loc("blockquote").innerText(), chosen);
        }
        await op("original");
        await op("reset");
      }
    }
    console.log(all.length, "个案例交互");
    await path("wiki");
    for (let i = 0; i < 4; i++) {
      await loc("[data-op=tab]").nth(i).click();
      await fits("wiki" + i);
    }
    await op("guided");
    await loc("#topic").fill("初雪");
    await op("lock");
    await op("random");
    await op("generate");
    assert.match(await loc("#draft").inputValue(), /初雪/);
    await op("ai");
    await loc("#notice")
      .getByText(/桌面版/)
      .waitFor();
    await op("version");
    await op("restore");
    await loc("#topic").fill("暮色");
    await op("generate");
    await op("replace");
    await op("version");
    await p.reload();
    await loc("[data-op=pref]").nth(1).click();
    assert.equal(await loc("details").count(), 2);
    assert.match(await loc("main").innerText(), /派生自 #1/);
    await op("settings");
    let dl = p.waitForEvent("download");
    await op("backup");
    let buff = await readFile(await (await dl).path());
    await loc("#restore").setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
    await loc("#msg").getByText(/无效/).waitFor();
    await loc("#restore").setInputFiles({
      name: "ok.json",
      mimeType: "application/json",
      buffer: buff,
    });
    await op("import");
    console.log("生成、模型降级、分支与备份");
    await path("wiki");
    await loc("[data-op=tab]").first().click();
    const { trails } = await import("../web/trails.js");
    for (const [i, t] of trails.entries()) {
      await loc("[data-op=wd]").nth(t.domain).click();
      await loc("[data-op=lesson]")
        .nth(trails.filter((a) => a.domain === t.domain).indexOf(t))
        .click();
      await loc(".lesson").getByText(t.title).waitFor();
      await fits(t.title);
      await op("trail");
      await op("begin");
      await loc("#topic").waitFor();
      assert.equal(await loc("#topic").inputValue(), t.topic);
      assert.equal(await loc("[data-progress]").count(), 4);
      await loc('[data-progress="2"]').check();
      await p.reload();
      assert.ok(await loc('[data-progress="2"]').isChecked());
      await op("generate");
      assert.ok((await loc("#draft").inputValue()).includes(t.check));
      await path("wiki");
    }
    console.log("全部练习与进度恢复");
    await loc("[data-op=wd]").nth(1).click();
    await op("trail");
    await op("begin");
    await loc('[data-progress="0"]').check();
    await p.reload();
    assert.ok(await loc('[data-progress="0"]').isChecked());
    assert.equal(await loc("[data-op=lock]").count(), 3);
    await loc("#query").fill("走过");
    await loc("#query").press("Enter");
    await loc('.tile a[href="#case/v0"]').click();
    await op("like");
    await loc("[data-op=record]").waitFor();
    let video = p.waitForEvent("download", { timeout: 12000 });
    await op("record");
    let file = await video;
    await op("reference");
    let check = async (data, n) => {
      await loc("#file").setInputFiles(data);
      await p.waitForFunction(
        () => document.querySelector("#media").firstChild,
      );
      await loc("#evidence")
        .getByText(/已完成取样/)
        .waitFor({ timeout: 15000 });
      await op("inspect");
      await loc("#evidence")
        .getByText(new RegExp("取样 " + n + " 帧"))
        .waitFor();
    };
    await loc("#file").setInputFiles({
      name: "broken.webp",
      mimeType: "image/webp",
      buffer: Buffer.from("broken"),
    });
    await loc("#evidence")
      .getByText(/无法解码/)
      .waitFor();
    await check("web/assets/2.webp", 1);
    await check(
      {
        name: file.suggestedFilename(),
        mimeType: "video/webm",
        buffer: await readFile(await file.path()),
      },
      3,
    );
    await loc("#reftext").fill("你看到海了吗？");
    await op("inspect");
    assert.match(await loc("#evidence").innerText(), /问号/);
    await op("refpick");
    await fits("reference");
    const offline = require("node:url").pathToFileURL(
      require("node:path").resolve("dist/FindMind.html"),
    ).href;
    await p.goto(offline);
    await loc(".tile").first().waitFor();
    assert.equal(await loc(".tile").count(), all.length);
    assert.ok(
      await loc(".cover img").evaluateAll(async (imgs) => {
        await Promise.all(
          imgs.map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
        );
        return imgs.length > 0 && imgs.every((i) => i.naturalWidth > 0);
      }),
    );
    await loc('.tile a[href="#case/u12"]').click();
    await loc("#v").fill("0");
    await op("switch");
    await loc(".proto").getByText(/0 项/).waitFor();
    await op("use");
    await op("generate");
    assert.ok((await loc("#draft").inputValue()).includes("制作步骤"));
    console.log("离线单页通过");
    const atlas = await b.newPage();
    await require("./atlas.cjs")(atlas, offline);
    const practice = await b.newPage();
    await require("./practice.cjs")(practice, offline);
    await practice.close();
    const pair = await b.newPage();
    await require("./labpair.cjs")(pair, offline);
    await pair.close();
    const canvasPage = await b.newPage();
    await require("./pixels.cjs")(canvasPage, url);
    await canvasPage.close();
    assert.deepEqual(errors, []);
    console.log("搜索、录制、参考识别通过");
  } finally {
    await b.close();
    s.close();
    s.closeAllConnections();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
