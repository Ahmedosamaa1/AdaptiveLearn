const { chromium } = require("playwright"),
  { pathToFileURL } = require("url"),
  assert = require("assert");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage({ viewport: { width: 1366, height: 860 } }),
      errors = [];
    p.on("pageerror", (e) => {
      errors.push(e);
      console.error(e.message.slice(0, 220));
    });
    await p.goto(pathToFileURL("AdaptiveLearn.html").href);
    await p.waitForTimeout(550);
    await p.screenshot({ path: "web/screenshots/desktop.png", fullPage: true });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(350);
    await p.screenshot({ path: "web/screenshots/mobile.png", fullPage: true });
    console.log(await p.locator("body").innerText());
    for (let i of [1, 2, 3, 0]) {
      await p.locator("nav button").nth(i).click({ timeout: 2000 });
      console.log(i, await p.evaluate(() => document.body.scrollWidth));
    }
    assert(!errors.length);
  } finally {
    await b.close();
  }
})();
