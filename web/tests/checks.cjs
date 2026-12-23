const { chromium } = require("playwright"),
  { pathToFileURL } = require("url"),
  assert = require("assert");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage({ viewport: { width: 1366, height: 768 } }),
      errors = [];
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => {
      errors.push(e);
      console.error(e.message.slice(0, 220));
    });
    await p.goto(pathToFileURL("AdaptiveLearn.html").href);
    let rows = JSON.parse(
      require("child_process").execFileSync("py", ["-B", "web/tests/parity.py"], {
        maxBuffer: 8000000,
      }),
    );
    assert.equal(
      await p.evaluate(
        (rows) =>
          rows.filter(([phase, method, state, a, eligible, cf]) => {
            Q = phases[phase].models;
            let e = explain(state, method);
            return (
              decide(state, method) !== a ||
              String(valid(state)) !== String(eligible) ||
              (e?.cf?.newA ?? null) !== cf
            );
          }).length,
        rows,
      ),
      0,
    );
    console.log(rows.length, "states matched");
    let click = (t) =>
        p.getByRole("button", { name: t, exact: true }).first().click(),
      option = (i) => p.locator("dialog .choice").nth(i).click();
    await click("Why this?");
    await click("Close");
    await click("Start practice");
    await option(1);
    await click("Check answer");
    await click("Back to workspace");
    assert.equal(await p.evaluate(() => s.b), 14);
    await click("Decisions");
    await click("Explain");
    await click("Close");
    await click("Workspace");
    await click("Take diagnostic");
    await click("Begin diagnostic");
    for (let i of [0, 1, 0, 0, 2, 1, 0, 1]) {
      await option(i);
      await click("Check answer");
    }
    assert.deepEqual(await p.evaluate(() => s.m), [2, 1, 2, 0]);
    await click("Q-Learning");
    await option(1);
    await click("New session");
    await p.selectOption("#phase", "2");
    await click("Start session");
    await click("Next step");
    await click("Auto run");
    await p.waitForTimeout(1600);
    await click("Pause");
    assert.equal(await p.evaluate(() => history.length), 2);
    await p.evaluate(() => {
      while (!done(s)) step();
    });
    await click("Export trace");
    await click("Experiments");
    await p.selectOption('select[aria-label="Learner group"]', "Advanced");
    await p.selectOption('select[aria-label="Results phase"]', "Phase 2");
    let download = async (t) => {
      let wait = p.waitForEvent("download");
      await click(t);
      return (await wait).suggestedFilename();
    };
    console.log(await download("Raw results"));
    await click("Project");
    console.log(await download("PDF"));
    assert(!errors.length);
    console.log("All interactive checks passed");
  } finally {
    await b.close();
  }
})();

