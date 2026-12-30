const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  cp = require("child_process"),
  path = require("path");
(async () => {
  const server = cp.spawn("py", ["-B", "web/server.py", "--test"], {
    env: {
      ...process.env,
      ADAPTIVE_DB: path.join(
        require("os").tmpdir(),
        "AdaptiveLearn-test" + Date.now() + ".db",
      ),
    },
  });
  server.stderr.pipe(process.stderr);
  const url = await new Promise((r) =>
    server.stdout.once("data", (d) => r(String(d).trim())),
  );
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
    p.setDefaultTimeout(3700);
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e);
      console.log(String(e));
    });
    p.on("console", (msg) => {
      if (msg.type() === "error") console.log(msg.text().slice(0, 220));
    });
    await p.goto(url);
    await p.waitForSelector(".poster");
    const go = (i) => p.evaluate((i) => go(i), i);
    for (let width of [1366, 390]) {
      await p.setViewportSize({ width, height: 900 });
      for (let i = 0; i < 15; i++) {
        await go(i);
        const excess = await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.equal(excess, 0, "overflow at " + width + " page " + i);
      }
    }
    await p.click("#switcher");
    await p.click('#areas button:has-text("Student dashboard")');
    assert.equal(await p.innerText("nav button:first-child"), "Dashboard");
    await p.click("#switcher");
    await p.click('#areas button:has-text("AI Research Lab")');
    assert.deepEqual(await p.locator("nav button").allTextContents(), [
      "Workspace",
      "Decisions",
      "Experiments",
      "Project",
    ]);
    await go(7);
    await p.fill("textarea", "print(12)");
    await p.click("text=Run code");
    await p.waitForFunction(
      () => document.getElementById("verdict").textContent.length > 0,
    );
    console.log("OUTPUT", await p.innerText("#consoleOut"));
    assert.match(await p.innerText("#verdict"), /passed/);
    await go(12);
    async function create(name, role) {
      const form = p.locator("form").last();
      await form.locator("input").first().fill(name);
      await form.locator("input").last().fill("TestClass123");
      await form.locator("select").selectOption(role);
      await form.locator("button").click();
      await p.waitForFunction(() => account.name);
    }
    await create("Teacher1", "Teacher");
    const code = await p.evaluate(() => account.code);
    await p.evaluate(() => signOut());
    await create("student1", "Student");
    await go(6);
    await p.click("text=Answer question");
    await p.locator("dialog .choice").first().click();
    await p.click("#submit");
    await p.click("dialog .primary");
    await p.evaluate(() => queue);
    await p.reload();
    await p.waitForSelector("#switcher");
    assert.equal(await p.evaluate(() => history.length), 1);
    await go(8);
    await p.fill("form input", "5");
    await p.click("text=Retry");
    assert.match(await p.innerText("form p"), /Correct/);
    await go(12);
    await p.fill("input[name=code]", code);
    await p.click("text=Share results");
    await p.waitForSelector("text=Shared with your teacher.");
    await p.evaluate(() => signOut());
    await p.locator("input").first().fill("Teacher1");
    await p.locator("input").nth(1).fill("TestClass123");
    await p.click("form >> text=Sign in");
    await p.waitForSelector('summary:has-text("student1")');
    await go(14);
    await p.waitForSelector("text=0 correct out of 1 attempts");
    await p.goto(require("url").pathToFileURL("AdaptiveLearn.html").href);
    await go(7);
    await p.fill("textarea", "print(12)");
    await p.click("text=Run code");
    await p.waitForSelector('#verdict:has-text("passed")');
    await go(4);
    await p.click("text=Take diagnostic");
    await p.click("text=Begin diagnostic");
    for (let i = 0; i < 8; i++) {
      await p.locator("dialog .choice").first().click();
      await p.click("#submit");
    }
    await p.reload();
    await p.waitForSelector(".poster");
    assert.equal(await p.evaluate(() => diagLog.length), 8);
    await go(10);
    await p.click("text=Foundation");
    await p.click('button:text-is("Step")');
    assert.equal(await p.evaluate(() => history.length), 1);
    assert.equal(errors.length, 0);
    console.log("PASS");
  } finally {
    await b.close();
    cp.execFileSync("taskkill", ["/PID", String(server.pid), "/T", "/F"]);
  }
})();
