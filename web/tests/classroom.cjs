const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  cp = require("node:child_process"),
  path = require("node:path");
(async () => {
  const server = cp.spawn("py", ["-B", "web/server.py", "--test"], {
    env: {
      ...process.env,
      ADAPTIVE_DB: path.join(
        require("os").tmpdir(),
        "Classroom-" + Date.now() + ".db",
      ),
    },
  });
  server.stderr.on("data", (d) => {
    if (!String(d).includes("HTTP/1.1")) console.error(String(d));
  });
  const url = await new Promise((r) =>
    server.stdout.once("data", (d) => r(String(d).trim())),
  );
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const errors = [];
    async function page() {
      const p = await b.newPage({
        viewport: { width: 1280, height: 920 },
        reducedMotion: "reduce",
      });
      p.on("pageerror", (e) => {
        console.log("Error", e.message);
        errors.push(e.message);
      });
      p.setDefaultTimeout(4200);
      await p.goto(url + "/#classroom");
      await p.waitForSelector("#signArea");
      return p;
    }
    const button = (p, text) =>
      p.getByRole("button", { name: text, exact: true }).last().click();
    const register = async (p, name, role) => {
      const f = p.locator("#signArea form").last();
      await f.locator("input").first().fill(name);
      await f.locator("input").last().fill("class-test-2026");
      await f.locator("select").selectOption(role);
      await f.locator("button").click();
      await p.waitForSelector(".roomTop");
    };
    const snap = async (p, key) => {
      await p.waitForTimeout(150);
      await p.evaluate(
        () => (document.getElementById("toast").textContent = ""),
      );
      if (process.env.SNAPS)
        await p.screenshot({
          path: path.join(process.env.SNAPS, key + ".png"),
          fullPage: true,
        });
    };
    const check = async (p) => {
      for (const width of [320, 390, 768, 1024, 1280]) {
        await p.setViewportSize({ width, height: 900 });
        const diff = await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        assert.equal(diff, 0, "overflow " + width + " " + (await p.url()));
      }
    };
    const teacher = await page(),
      student = await page();
    await snap(teacher, "signin");
    await check(teacher);
    await register(teacher, "tutor", "Teacher");
    await button(teacher, "New class");
    await teacher.fill("dialog input[name=title]", "Python · Group A");
    await teacher.fill(
      "dialog textarea",
      "Write your first programs and learn how loops work.",
    );
    await teacher.selectOption("dialog select", "3");
    await button(teacher, "Create class");
    await teacher.waitForSelector('h1:has-text("Python · Group A")');
    const code = await teacher.evaluate(() => currentRoom().code);
    await button(teacher, "Assign work");
    await teacher.fill("dialog input[name=title]", "Weekly practice");
    await button(teacher, "Publish to class");
    await teacher.waitForSelector(".taskRow");
    await button(teacher, "Assign work");
    await teacher.fill("dialog input[name=title]", "Loop quiz");
    await teacher.selectOption("dialog select[name=kind]", "Quiz");
    await teacher.selectOption("dialog select[name=topic]", "2");
    await teacher.fill("fieldset textarea", "How many values are in range(5)?");
    for (let i = 0; i < 3; i++)
      await teacher
        .locator("fieldset input")
        .nth(i)
        .fill(String(i + 4));
    await teacher.selectOption("fieldset select", "B");
    await button(teacher, "Publish to class");
    await teacher.waitForSelector("text=Loop quiz");
    await teacher.locator(".roomTabs button").nth(1).click();
    await teacher.fill(
      "textarea[name=body]",
      "أهلًا بيكم في فصل بايثون. افتحوا الواجب الأول وجرّبوا حل الأسئلة.",
    );
    await button(teacher, "Publish announcement");
    await teacher.waitForSelector(".post");
    await register(student, "learner", "Student");
    await button(student, "Join class");
    await student.fill("dialog input[name=code]", code);
    await student.click("dialog form button");
    await student.waitForSelector(".taskRow");
    await snap(student, "assignments");
    await check(student);
    for (let j = 0; j < 2; j++) {
      await student.locator(".taskRow").nth(j).locator("button").click();
      await button(student, "Start assignment");
      for (let i = 0; i < (j ? 1 : 4); i++) {
        await student.waitForSelector(
          'dialog h2:has-text("Question ' + (i + 1) + ' of")',
        );
        const data = await student.evaluate(
          (j) => currentRoom().tasks[j].mine,
          j,
        );
        assert.equal(data.index, i);
        assert.equal(data.question.key, undefined);
        await student.locator("dialog input[name=pick]").nth(1).check();
        await student.click("dialog form button");
        if (!j && !i) {
          await student.waitForSelector('dialog h2:has-text("Question 2")');
          await student.reload();
          await button(student, "Resume");
        }
      }
      await student.waitForSelector('dialog:has-text("Your result")');
      if (j) assert.match(await student.innerText("dialog"), /1 \/ 1/);
      await student.click("dialog [aria-label=Close]");
    }
    await student.locator(".roomTabs button").nth(1).click();
    await student.fill(
      "textarea[name=body]",
      "Finished! <img src=x onerror=alert(1)>",
    );
    await button(student, "Post to class");
    await student.waitForSelector('.post:has-text("Finished!")');
    assert.equal(await student.locator(".post img").count(), 0);
    await button(teacher, "Refresh");
    await teacher.waitForSelector('.post:has-text("Finished!")');
    await teacher.locator(".roomTabs button").nth(2).click();
    await teacher.waitForSelector('button:has-text("learner · 1 / 1")');
    await check(teacher);
    await snap(teacher, "grades");
    await teacher.locator(".gradeRow button").last().click();
    await teacher.fill("dialog textarea", "Good work on loops.");
    await button(teacher, "Save feedback");
    await teacher.waitForSelector("dialog", { state: "hidden" });
    await button(student, "Refresh");
    await student.locator(".roomTabs button").first().click();
    await student.waitForSelector('button:has-text("Feedback ·")');
    await student.locator('button:has-text("Feedback ·")').click();
    await student.waitForSelector('dialog:has-text("Good work on loops.")');
    await student.click("dialog [aria-label=Close]");
    const dl = teacher.waitForEvent("download");
    await button(teacher, "Export CSV");
    assert.match((await dl).suggestedFilename(), /grades.csv/);
    await teacher.locator(".roomTabs button").nth(3).click();
    await button(teacher, "learner");
    await teacher.waitForSelector('dialog:has-text("Weekly practice")');
    await teacher.click("dialog [aria-label=Close]");
    await teacher.locator(".roomTabs button").first().click();
    await snap(teacher, "classroom");
    await teacher.setViewportSize({ width: 390, height: 844 });
    await snap(teacher, "mobile");
    await teacher.setViewportSize({ width: 1280, height: 900 });
    await teacher.evaluate(() => go(14));
    await teacher.waitForSelector("text=Graded classwork");
    await check(teacher);
    await snap(teacher, "teacher-dashboard");
    await student.evaluate(() => go(9));
    await student.selectOption('[aria-label="Daily goal"]', "6");
    await student.evaluate(() => queue);
    await student.reload();
    await student.waitForSelector(".weekView");
    assert.equal(await student.inputValue('[aria-label="Daily goal"]'), "6");
    await student.goto(
      require("url").pathToFileURL("AdaptiveLearn.html").href + "#classroom",
    );
    await button(student, "Try a sample class");
    await button(student, "Start");
    await button(student, "Start assignment");
    for (const i of [1, 0]) {
      await student.locator("dialog input").nth(i).check();
      await student.click("dialog form button");
    }
    await student.waitForSelector('dialog:has-text("2 / 2")');
    assert.deepEqual(errors, []);
    console.log(
      "PASS · two accounts, class, enrollment, adaptive resume, quiz, posts, gradebook, mobile and portable sample",
    );
  } finally {
    await b.close();
    cp.execFileSync("taskkill", ["/PID", String(server.pid), "/T", "/F"]);
  }
})();
