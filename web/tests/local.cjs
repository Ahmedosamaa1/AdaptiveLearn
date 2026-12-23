const { chromium } = require("playwright"),
  { spawn, execFileSync } = require("child_process"),
  assert = require("assert");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  let server = spawn(
    execFileSync("py", ["-c", "import sys;print(sys.executable)"])
      .toString()
      .trim(),
    ["web/server.py", "--test"],
    { stdio: ["ignore", "pipe", "inherit"] },
  );
  try {
    let p = await b.newPage();
    p.on("pageerror", (e) => console.error(e.message));
    await p.goto(
      await new Promise((resolve) =>
        server.stdout.once("data", (data) => resolve(data.toString().trim())),
      ),
    );
    await p.getByText("Experiments", { exact: true }).click();
    for (let phase of [2, 3]) {
      await p.selectOption('[aria-label="Results phase"]', "Phase " + phase);
      await p.getByText("Test & train Phase " + phase).click();
      await p.waitForFunction((i) => !!runs[i], phase, { timeout: 60000 });
      let r = await p.evaluate((i) => runs[i], phase);
      console.log(r);
      assert(r.includes("rates match"));
      const state=await p.evaluate(i=>trials[i],phase);
      assert.equal(state.tests,8);
      assert.equal(state.jobs.length,phase===3?6:2);
      assert.equal(state.evaluated,phase===3?3600:720);
      assert(state.log.some(item=>item.includes("Python received")));
      assert.equal(await p.locator(".runstage.passed").count(),5);
    }
  } finally {
    server.kill();
    await b.close();
  }
})();
