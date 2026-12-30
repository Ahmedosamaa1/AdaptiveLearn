const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage(),
      errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(require("url").pathToFileURL("AdaptiveLearn.html").href);
    const go = (i) => p.evaluate((i) => go(i), i);
    const read = (selector) =>
      p
        .locator(selector)
        .first()
        .evaluate((el) => getComputedStyle(el).transform);
    for (const [i, sel] of [
      [13, ".float"],
      [14, ".schoolFlag"],
      [4, ".surveyFlight"],
      [6, ".arrowFlight"],
      [10, ".train"],
    ]) {
      await go(i);
      await p.waitForTimeout(180);
      const first = await read(sel);
      await p.waitForTimeout(490);
      assert.notEqual(first, await read(sel), sel);
      await p.click("#motion");
      await p.waitForTimeout(100);
      const fixed = await read(sel);
      await p.waitForTimeout(220);
      assert.equal(fixed, await read(sel), sel);
      await p.click("#motion");
    }
    await go(13);
    assert.deepEqual(
      await p
        .locator(".academy .meter i")
        .evaluateAll((els) =>
          els.map((el) =>
            Math.round((el.offsetWidth / el.parentNode.clientWidth) * 100),
          ),
        ),
      [50, 0, 50, 0],
    );
    await go(1);
    assert.equal(await p.locator(".actionMap button").count(), 12);
    await p.locator(".actionMap .excluded").first().click();
    assert.match(await p.innerText("#inspect"), /missing/);
    await p.locator(".adjust select").first().selectOption("High");
    assert.equal(await p.evaluate(() => s.m[0]), 1);
    await go(5);
    await p.click("#trace0 button");
    assert.match(await p.innerText("#trace0"), /10/);
    await go(11);
    await p.locator(".curveBox input").fill("1");
    assert.match(await p.innerText("#curveValues"), /1 – 100/);
    await go(10);
    await p.click('button:text-is("Foundation")');
    await p.click('button:text-is("Step")');
    assert.match(await p.innerText(".vistaLabel"), /[123] \/ 16/);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await go(13);
    assert.equal(await p.evaluate(() => paused), true);
    for (const width of [320, 390, 768, 1024, 1366]) {
      await p.setViewportSize({ width, height: 860 });
      for (let i = 0; i < 15; i++) {
        await go(i);
        assert.equal(
          await p.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
          0,
          "overflow " + i + " / " + width,
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      "PASS · animation, pause, accuracy, replay, checkpoints and 75 layouts",
    );
  } finally {
    await b.close();
  }
})();
