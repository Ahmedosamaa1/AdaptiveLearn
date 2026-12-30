const routes = [
  "workspace",
  "decisions",
  "experiments",
  "project",
  "placement",
  "path",
  "practice",
  "lab",
  "review",
  "progress",
  "simulation",
  "training",
  "classroom",
  "student",
  "teacher",
];
const screens = [
  workspace,
  decisions,
  experiments,
  project,
  placement,
  pathView,
  practiceView,
  codeLab,
  reviewView,
  progressViewStudent,
  simulationView,
  trainingView,
  classroom,
  studentHome,
  teacherHome,
];
const extra = [
  "Placement",
  "Study path",
  "Practice",
  "Code lab",
  "Review",
  "Progress",
  "Simulator",
  "Training",
  "Classroom",
  "Student dashboard",
  "Teacher dashboard",
];
const extraIcons = [
  "Target",
  "Route",
  "ClipboardCheck",
  "CodeXml",
  "History",
  "ChartNoAxesColumn",
  "MonitorPlay",
  "Cpu",
  "GraduationCap",
  "LayoutDashboard",
  "ChartNoAxesCombined",
];
let ready = false,
  account = {},
  journal = [],
  drafts = {},
  solved = [],
  unit = 0,
  queue = Promise.resolve(),
  memoryGuest = null,
  writeFailed = false;
const localKey = "AdaptiveLearn.guest.2";

function area() {
  if (page === 14 || (page === 12 && account.code)) return "Teacher";
  if (page < 4 || page === 10 || page === 11) return "Research";
  return "Student";
}
function areaTabs() {
  if (area() === "Research") return [0, 1, 2, 3];
  if (area() === "Teacher") return [14, 12];
  return [13, 6, 7, 9, 12];
}
function courseNav() {
  const active = area();
  const choices = [
    [0, "AI Research Lab", "FlaskConical"],
    [13, "Student dashboard", "GraduationCap"],
    [14, "Teacher dashboard", "ChartNoAxesCombined"],
    [12, "Classroom & account", "LockKeyhole"],
    [10, "Simulator", "MonitorPlay"],
    [11, "Training", "Cpu"],
  ];
  $("tools").insertAdjacentHTML(
    "afterbegin",
    '<button id="switcher" popovertarget="areas" aria-label="Switch area · ' +
      active +
      '">' +
      active +
      icon("ChevronDown", 15) +
      "</button>",
  );
  $("areas").innerHTML = choices
    .map(([i, title, ic]) =>
      btn(
        title,
        "$('areas').hidePopover();go(" + i + ")",
        ic,
        i === page ? "current" : "",
      ),
    )
    .join("");
  const avatar = document.querySelector(".avatar");
  $("tools").append($("switcher"));
  $("areas").insertAdjacentHTML(
    "afterbegin",
    "<small>Choose a workspace</small>",
  );
  $("areas").insertAdjacentHTML("beforeend", '<div class="menuFoot"></div>');
  const foot = $("areas").querySelector(".menuFoot");
  const full = $("tools").querySelector(".square");
  full.className = "";
  full.append(document.fullscreenElement ? "Exit fullscreen" : "Fullscreen");
  full.onclick = () => {
    $("areas").hidePopover();
    toggleScreen();
  };
  foot.append(full);
  $("tools").insertAdjacentHTML("afterbegin", `
    <a class="repoLink" href="https://github.com/Ahmedosamaa1/AdaptiveLearn"
       target="_blank" rel="noopener noreferrer" aria-label="GitHub source code (opens in a new tab)" title="View source on GitHub">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.95-2.7-.95-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.7 7.7 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.08-1.87 3.75-3.66 3.95.29.25.55.74.55 1.5v2.19c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"/>
      </svg>
      <span>GitHub</span>
    </a>`);
  if (!account.name)
    avatar.innerHTML = printArt(
      active === "Teacher" ? 3 : active === "Student" ? 1 : 0,
    );
  $("switcher").setAttribute("title", "Switch workspace");
  $("areas")
    .querySelectorAll("button")
    .forEach((button, index) => {
      if (
        index < 3 &&
        index === ["Research", "Student", "Teacher"].indexOf(active)
      ) {
        button.classList.add("selectedArea");
        button.insertAdjacentHTML("beforeend", icon("Check", 15));
      }
    });

  avatar.title = account.name || "Learner profile";
  if (account.name) avatar.textContent = account.name.slice(0, 2).toUpperCase();
}
function studentHome() {
  const attempts = practiceRuns().flatMap((r) => r.history);
  const mistakes = attempts.filter((h) => !h.correct).length;
  const next = mode === "Practice" && !done(s) ? decide(s, alg) : null;
  const fresh = !history.length && !diagLog.length && !journal.length;
  const title = fresh
    ? "Start your path"
    : next === null
      ? "Your study plan"
      : TOP[Math.floor(next / 3)];
  const text = fresh
    ? "Answer eight questions to find your starting level, or explore the study path."
    : next === null
      ? "Review your recent work or start a new practice session."
      : DIF[next % 3] +
        " practice · " +
        s.b +
        " units left. " +
        copy[Math.floor(next / 3)];
  return (
    band(
      title,
      text,
      groupButtons(
        btn(
          fresh ? "Take placement" : "Continue practice",
          fresh ? "go(4)" : "go(6)",
          "ArrowRight",
          "primary",
        ),
        linkPage(5),
      ),
      1,
    ) +
    paired(
      panel(
        "Topic mastery",
        skillRows(s.m) + groupButtons(linkPage(4), linkPage(5)),
        tag(mode === "Simulation" ? "Simulation" : profile),
      ),
      panel(
        "Study record",
        feed(
          "ClipboardCheck",
          1,
          "Practice",
          attempts.length + " answers · " + mistakes + " to review",
        ) +
          feed(
            "CodeXml",
            2,
            "Code lab",
            solved.length + " of 4 challenges passed",
          ) +
          groupButtons(linkPage(8), linkPage(9), linkPage(12)),
      ),
    )
  );
}
function teacherHome() {
  if (!account.code)
    return (
      band(
        "Teacher dashboard",
        !localToken
          ? "See where your class needs help and plan the next lesson from shared practice results."
          : account.name
            ? "Sign out of your student account and sign in as a teacher to see class results."
            : "Sign in or create a teacher account to receive a class code and see shared practice results.",
        groupButtons(
          linkPage(12, "Open classroom"),
          ...(!localToken
            ? [
                btn(
                  "View class report",
                  "sampleReport()",
                  "ChartNoAxesCombined",
                  "primary",
                ),
              ]
            : []),
        ),
        3,
      ) +
      paired(
        panel(
          "Collect results",
          "<p>Share your class code with students using this server. Each student chooses whether to submit their practice summary.</p>",
        ),
        panel(
          "Plan your next lesson",
          "<p>Use the topic breakdown to see where students need more practice. Simulations are excluded.</p>",
        ),
      )
    );
  const list = account.roster,
    n = list.length;
  const count = list.reduce((a, r) => a + r.attempts, 0),
    correct = list.reduce((a, r) => a + r.correct, 0);
  return (
    band(
      "Teacher dashboard",
      (currentRoom()?.title || "Class") + " · Assignments and shared practice",
      groupButtons(
        btn("Refresh", "refreshClass()", "RotateCcw"),
        linkPage(12, "View submissions"),
      ),
    ) +
    paired(
      panel(
        "Shared practice",
        feed(
          "GraduationCap",
          1,
          n + " shared summaries",
          "Students who have shared a practice result",
        ) +
          feed(
            "Target",
            2,
            count ? pct(correct / count) : "No answers yet",
            correct + " correct out of " + count + " attempts",
          ) +
          "<small>Student-reported practice only. Refresh to load new submissions.</small>",
      ),
      panel(
        "Topics to revisit",
        n
          ? TOP.map((t, i) => {
              const low = list.filter((r) => JSON.parse(r.levels)[i] === 0);
              return (
                "<details><summary>" +
                t +
                " · " +
                low.length +
                " at Low</summary>" +
                (low.map((r) => esc(r.learner)).join(", ") ||
                  "All students at Medium or High.") +
                "</details>"
              );
            }).join("")
          : "<p>Share your class code to start collecting topic levels.</p>",
      ),
    )
  );
}
function snapshot() {
  return {
    s,
    alg,
    history,
    total,
    mode,
    initial,
    seed,
    profile,
    diagLog,
    phase: DATA.summary.phase,
    journal,
    drafts,
    solved,
    goal: dailyGoal,
  };
}
function archiveSession() {
  const { journal: _, drafts: __, solved: ___, ...run } = snapshot();
  journal.unshift({ ...run, date: new Date().toISOString() });
  journal.length = Math.min(journal.length, 20);
}
async function request(path, body = {}, ticket = account.ticket || "") {
  const res = await fetch("/api/" + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Session": localToken,
      "X-Account": ticket,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw Error("Local service unavailable. Reopen the launcher.");
  const data = await res.json();
  if (data.error) throw Error(data.error);
  return data;
}
function checkpoint() {
  if (!ready) return;
  const state = structuredClone(snapshot());
  if (!account.name) {
    memoryGuest = state;
    try {
      localStorage.setItem(localKey, JSON.stringify(state));
    } catch {
      toast("Storage unavailable. Export before leaving.");
    }
  } else {
    const ticket = account.ticket;
    queue = queue
      .then(() => request("save", { state }, ticket))
      .then(() => (writeFailed = false))
      .catch(() => {
        writeFailed = true;
        toast("Save failed. Export your session before leaving.");
      });
  }
}
function resume(user = {}, target = 0) {
  ready = false;
  stop();
  account = user;
  roomReset();
  journal = [];
  drafts = {};
  solved = [];
  unit = 0;
  let record = user.state;
  if (!user.name)
    try {
      record = memoryGuest || JSON.parse(localStorage.getItem(localKey));
    } catch {}
  dailyGoal = [2, 4, 6, 8].includes(record?.goal) ? record.goal : 4;
  if (record) {
    ({
      s,
      alg,
      history,
      total,
      mode,
      initial,
      seed,
      profile,
      diagLog,
      journal,
      drafts,
      solved,
    } = record);
    DATA = phases[record.phase];
    Q = DATA.models;
  } else start();
  ready = true;
  go(target);
}
function routeIndex() {
  return Math.max(0, routes.indexOf(location.hash.slice(1)));
}
window.onpopstate = () => {
  closeBox();
  go(routeIndex());
};
function paired(a, b) {
  return '<div class="duo academy">' + a + b + "</div>";
}
function groupButtons(...buttons) {
  return '<div class="row wraprow">' + buttons.join("") + "</div>";
}
function linkPage(i, title = extra[i - 4]) {
  return btn(title, "go(" + i + ")", extraIcons[i - 4] || symbols[i]);
}
function band(title, desc, actions, art = 0) {
  return (
    '<section class="ridge"><div><small>PYTHON &nbsp; / &nbsp; ' +
    esc(extra[page - 4].toUpperCase()) +
    "</small><h1>" +
    title +
    "</h1><p>" +
    desc +
    "</p>" +
    actions +
    "</div><aside>" +
    printArt(art) +
    "</aside></section>"
  );
}
function skillRows(levels) {
  return TOP.map(
    (t, i) =>
      "<div>" +
      row("<b>" + t + "</b>", LEV[levels[i]]) +
      '<div class="meter"><i style="width:' +
      levels[i] * 50 +
      "%;background:" +
      colors[i] +
      '"></i></div></div>',
  ).join("");
}
function placement() {
  return (
    band(
      "Find your starting point",
      "Answer eight quick questions. Your score sets your first practice level for each topic. Finishing replaces the current session.",
      groupButtons(
        btn("Take diagnostic", "diagnose(alg)", "ArrowRight", "primary"),
        linkPage(5),
      ),
      1,
    ) +
    paired(
      panel(
        "What you’ll cover",
        TOP.map((t, i) => feed(glyphs[i], i, t, copy[i])).join(""),
      ),
      panel(
        diagLog.length ? "Placement results" : "How scoring works",
        diagLog.length
          ? skillRows(
              TOP.map(
                (t) => diagLog.filter((x) => x.topic === t && x.correct).length,
              ),
            ) +
              diagLog
                .map(
                  (q) =>
                    "<details><summary>" +
                    (q.correct ? "✓ " : "× ") +
                    esc(q.question) +
                    "</summary>Your answer · " +
                    esc(q.answer) +
                    "</details>",
                )
                .join("")
          : "<p>Two questions per topic. Zero correct starts at Low, one at Medium and two at High. The tutor considers prerequisites and your remaining study budget before choosing an exercise.</p>" +
              linkPage(0, "Explore the workspace"),
      ),
    )
  );
}
const arabic = [
  "المتغير اسم بيشير لقيمة. لو كتبت x = 7 وبعدها زوّدت 3، القيمة الجديدة هتكون 10.",
  "الشرط بيحدد أي جزء من الكود هيتنفّذ. لو الدرجة 5 أو أكتر، المثال هيطبع Pass.",
  "الحلقة بتكرّر نفس الخطوات. الدالة range بتبدأ من صفر افتراضيًا وبتقف قبل الرقم الأخير.",
  "الدالة بتجمع خطوات تقدر تستخدمها أكتر من مرة. الأمر return بيرجّع النتيجة للكود اللي استدعى الدالة.",
];
function pathView() {
  return (
    heading(
      "Study path",
      "Read any lesson. Adaptive exercises unlock when their prerequisites reach Medium.",
      linkPage(4),
    ) +
    '<div class="duo academy">' +
    TOP.map((t, i) =>
      panel(
        "0" + (i + 1) + " · " + t,
        "<p>" +
          lessons[i] +
          "</p><pre>" +
          esc(examples[i]) +
          '</pre><p dir="rtl" lang="ar">' +
          arabic[i] +
          "</p><small>Requires " +
          (PRE[i].map((x) => TOP[x]).join(" + ") || "no previous topic") +
          "</small>" +
          groupButtons(
            btn("Examples", "samples(" + i + ")", "BookOpen"),
            btn("Try in lab", "unit=" + i + ";go(7)", "CodeXml", "dark"),
          ),
        tag(locked(i) ? "Locked" : LEV[s.m[i]]),
      ),
    ).join("") +
    "</div>"
  );
}
function practiceView() {
  const active = mode === "Practice" && !done(s),
    a = active ? decide(s, alg) : null;
  return (
    band(
      active
        ? TOP[Math.floor(a / 3)]
        : mode === "Simulation"
          ? "Practice with your own answers"
          : "Session complete",
      active
        ? DIF[a % 3] +
            " · " +
            COST[a % 3] +
            " study units out of " +
            s.b +
            " available. " +
            copy[Math.floor(a / 3)]
        : "Start a new session or review previous answers in Progress.",
      groupButtons(
        active
          ? btn("Answer question", "practice()", "Play", "primary")
          : btn("New practice", "start('Foundation')", "Plus", "primary"),
        active ? btn("Why this?", "why()", "CircleHelp") : linkPage(4),
      ),
      2,
    ) +
    paired(
      panel("Current levels", skillRows(s.m), tag(mode)),
      panel(
        "Your answers",
        mode === "Practice" && history.length
          ? history
              .slice()
              .reverse()
              .map((h) =>
                row(
                  esc(h.topic) + " · " + h.difficulty,
                  tag(h.correct ? "Correct" : "Review"),
                ),
              )
              .join("") + linkPage(8)
          : "<p>Each correct practice answer raises the topic by one level. Simulation steps are excluded.</p>" +
              linkPage(5),
      ),
    )
  );
}
function practiceRuns() {
  return [snapshot(), ...journal].filter(
    (x) => x.mode === "Practice" && x.history.length,
  );
}
function reviewView() {
  const misses = practiceRuns()
    .flatMap((x) => x.history.slice().reverse())
    .filter((h) => !h.correct);
  return (
    heading(
      "Review",
      "Revisit incorrect practice answers. Retries here do not change your score.",
      linkPage(6),
    ) +
    (misses.length
      ? '<div class="duo academy">' +
        misses
          .map((h, j) => {
            const i = TOP.indexOf(h.topic);
            return panel(
              h.topic + " · " + h.difficulty,
              "<h3>" +
                esc(h.question) +
                "</h3><p>You chose " +
                esc(h.answer) +
                '</p><form onsubmit="checkRetry(event,' +
                j +
                ')"><input required aria-label="Try again" placeholder="Type the correct answer"><button>Retry</button><p role="status"></p></form><details><summary>Show answer</summary><pre>' +
                esc(h.expected) +
                "</pre>" +
                lessons[i] +
                "</details>" +
                btn("Open lesson", "lesson(" + i + ")", "BookOpen"),
            );
          })
          .join("") +
        "</div>"
      : panel(
          "No mistakes to review",
          "<p>Missed practice questions will appear here with explanations.</p>" +
            linkPage(6),
        ))
  );
}
function checkRetry(event, j) {
  event.preventDefault();
  const h = practiceRuns()
    .flatMap((x) => x.history.slice().reverse())
    .filter((h) => !h.correct)[j];
  const form = event.target;
  form.classList.toggle(
    "accepted",
    form.querySelector("input").value.trim() === h.expected,
  );
  form.querySelector("p").textContent =
    form.querySelector("input").value.trim() === h.expected
      ? "Correct. Try the next one."
      : "Try again or open the explanation.";
}
function progressViewStudent() {
  const runs = practiceRuns(),
    attempts = runs.flatMap((x) => x.history);
  return (
    heading(
      "Progress",
      "Current session and up to 20 archived sessions. Only practice answers count toward accuracy.",
      btn(
        "Export history",
        "download(JSON.stringify(snapshot()),'progress.json','application/json')",
        "Download",
      ),
    ) +
    paired(
      panel(
        "Practice accuracy",
        TOP.map((t) => {
          const list = attempts.filter((x) => x.topic === t),
            c = list.filter((x) => x.correct).length;
          return row(
            t,
            list.length
              ? c + " / " + list.length + " · " + pct(c / list.length)
              : "No attempts",
          );
        }).join("") + linkPage(8),
        tag(attempts.length + " answers"),
      ),
      panel(
        "Lab milestones",
        TOP.map((t, i) =>
          row(t, tag(solved.includes(i) ? "Passed" : "Open")),
        ).join("") + linkPage(7),
      ),
    ) +
    '<div class="sp">' +
    panel(
      "Session history",
      [snapshot(), ...journal]
        .map(
          (r, j) =>
            "<details><summary>" +
            (j ? new Date(r.date).toLocaleDateString() : "Current") +
            " · " +
            r.mode +
            " · " +
            r.profile +
            " · " +
            r.history.length +
            " steps</summary>" +
            skillRows(r.s.m) +
            "<p>" +
            r.alg +
            " · " +
            r.s.b +
            " units left</p>" +
            (j
              ? btn("Resume a copy", "restoreRun(" + (j - 1) + ")", "RotateCcw")
              : linkPage(0, "Workspace")) +
            "</details>",
        )
        .join(""),
    ) +
    "</div>"
  );
}
function restoreRun(index) {
  const r = structuredClone(journal[index]);
  if (history.length) archiveSession();
  ({ s, alg, history, total, mode, initial, seed, profile, diagLog } = r);
  DATA = phases[r.phase];
  Q = DATA.models;
  checkpoint();
  go(0);
}
function simulationView() {
  return (
    band(
      "Simulate a learner",
      "Watch a synthetic learner use a policy. Starting archives the current run if it has steps. These results stay separate from student accuracy.",
      groupButtons(
        ...Object.keys(profiles).map((p) =>
          btn(p, "start('" + p + "',alg,'Simulation',3);go(10)", "Play"),
        ),
      ),
      3,
    ) +
    paired(
      panel(
        "Simulation controls",
        mode === "Simulation"
          ? groupButtons(
              ...(done(s)
                ? [linkPage(1, "Inspect decisions")]
                : [
                    btn("Step", "step()", "Footprints"),
                    btn(
                      timer ? "Pause" : "Run",
                      "autoRun()",
                      timer ? "Pause" : "Play",
                      "primary",
                    ),
                    btn(alg, "policyMenu()", "Cpu"),
                  ]),
            ) + skillRows(s.m)
          : "<p>Pick a starting profile above or choose a different phase from New session.</p>" +
              btn("New session", "setup()", "Plus"),
      ),
      panel(
        "Step log",
        mode === "Simulation" && history.length
          ? history
              .slice()
              .reverse()
              .map((h) =>
                row(
                  h.step + " · " + h.topic + " / " + h.difficulty,
                  num(h.reward),
                ),
              )
              .join("")
          : "<p>Each step shows the action and its reward.</p>",
      ),
    )
  );
}
function trainingView() {
  return (
    heading(
      "Policy training",
      "Compare training coverage and validate each policy against stored decisions.",
      groupButtons(
        ...[2, 3].map((i) =>
          btn(
            "Phase " + i,
            "exp=" + i + ";render()",
            "Cpu",
            exp === i ? "dark" : "",
          ),
        ),
      ),
    ) +
    trainingPanel() +
    lab(phases[exp]) +
    '<div class="sp">' +
    panel(
      "Training runs",
      table(phases[exp].training_time, {
        method: "Method",
        seed: "Seed",
        seconds: "Seconds",
        states: "States",
      }) + linkPage(2, "Compare results"),
    ) +
    "</div>"
  );
}
const challenges = [
  [
    "Start with 7 points. Add 5, then print the total.",
    "points = 7\npoints += 3\nprint(points)",
    "12",
  ],
  [
    "Make the program print Pass when score is at least 5. Test with score 5.",
    'score = 5\nif score > 5:\n    print("Pass")\nelse:\n    print("Retry")',
    "Pass",
  ],
  [
    "Print the numbers 1 through 4 on separate lines.",
    "for n in range(4):\n    print(n)",
    "1\n2\n3\n4",
  ],
  [
    "Change the function to return the cube of its argument. Print cube(3).",
    "def cube(n):\n    return n * n\n\nprint(cube(3))",
    "27",
  ],
];
let draftTimer,
  execution = 0;
function editDraft(value) {
  drafts[unit] = value;
  clearTimeout(draftTimer);
  draftTimer = setTimeout(checkpoint, 450);
}
function codeLab() {
  const [task, starter, expected] = challenges[unit];
  return (
    heading(
      "Code lab",
      "Run Python basics in your browser. Challenges check printed output only.",
      groupButtons(
        ...TOP.map((t, i) =>
          btn(
            t,
            "unit=" + i + ";render()",
            glyphs[i],
            unit === i ? "dark" : "",
          ),
        ),
      ),
    ) +
    paired(
      panel(
        "main.py",
        '<textarea maxlength="12000" id="editor" spellcheck="false" aria-label="Python code" oninput="editDraft(this.value)">' +
          esc(drafts[unit] ?? starter) +
          "</textarea>" +
          groupButtons(
            btn("Run code", "runCode()", "Play", "primary"),
            btn(
              "Reset",
              "editDraft(challenges[unit][1]);render()",
              "RotateCcw",
            ),
            btn(
              "Save .py",
              "download($('editor').value,'main.py','text/plain')",
              "Download",
            ),
          ),
      ),
      panel(
        TOP[unit],
        "<p>" +
          task +
          "</p><small>Expected output</small><pre>" +
          expected +
          '</pre><small>Console</small><pre id="consoleOut" role="status">Ready</pre><b id="verdict"></b>' +
          linkPage(5),
        tag(solved.includes(unit) ? "Passed" : "Challenge " + (unit + 1)),
      ),
    ) +
    '<p class="sp">Skulpt · Python subset · Limited modules, no interactive input. Runs stop after a few seconds.</p>'
  );
}
function runCode() {
  checkpoint();
  const out = $("consoleOut"),
    v = $("verdict"),
    index = unit,
    id = ++execution;
  $("runner").className = "runner running";
  $("runState").textContent = "Executing…";
  out.textContent = "Running…";
  v.textContent = "";
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.setAttribute("sandbox", "allow-scripts");
  const program = `let output='';
 onmessage=async e=>{
 try{
 Sk.configure({__future__:Sk.python3,execLimit:1400,output:s=>{if(output.length+s.length>8192)throw Error("Output limit reached");output+=s},read:p=>{if(Sk.builtinFiles.files[p])return Sk.builtinFiles.files[p];throw Error("Module unavailable")},inputfun:()=>{throw Error("Input unavailable")}})
 await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody("main",false,e.data,true))
 postMessage({output})
 }catch(err){postMessage({error:String(err)})}}`;
  frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline' 'unsafe-eval';worker-src blob:"><script>
 const worker=new Worker(URL.createObjectURL(new Blob([Uint8Array.from(atob("${skulpt64}"),c=>c.charCodeAt(0)),"\\n",${JSON.stringify(program)}])))
 worker.onmessage=e=>parent.postMessage(e.data,'*')
 worker.onerror=()=>parent.postMessage({error:'Runtime error'},'*')
 onmessage=e=>worker.postMessage(e.data)
 <\/script>`;
  const finish = (data) => {
    clearTimeout(limit);
    removeEventListener("message", listen);
    frame.remove();
    if (id !== execution || !out.isConnected) return;
    const printed = String(data.output ?? "").trimEnd();
    const passed = !data.error && printed === challenges[index][2];
    $("runner").className = "runner " + (passed ? "passed" : "failed");
    $("runState").textContent = passed
      ? "Output matched"
      : data.error
        ? "Execution error"
        : "Check output";
    out.textContent = data.error || printed || "(no output)";
    if (!data.error && printed === challenges[index][2]) {
      if (!solved.includes(index)) solved.push(index);
      v.textContent = "✓ Output matches. Challenge passed.";
      checkpoint();
    } else v.textContent = "Adjust your code and run again.";
  };
  const listen = (e) => {
    if (e.source === frame.contentWindow && e.data) finish(e.data);
  };
  const limit = setTimeout(
    () => finish({ error: "Time limit reached. Check your loops." }),
    4000,
  );
  addEventListener("message", listen);
  const code = $("editor").value;
  frame.onload = () => frame.contentWindow.postMessage(code, "*");
  document.body.append(frame);
}
function authForm(register) {
  return `<form onsubmit="authenticate(event,${register})"><label>Username<input name="username" required minlength="3" maxlength="32" autocomplete="username"></label><label>Password<input name="password" type="password" minlength="8" maxlength="128" required autocomplete="${register ? "new-password" : "current-password"}" placeholder="8 characters minimum"></label>${register ? '<label>Account type<select name="role"><option>Student</option><option>Teacher</option></select></label>' : ""}<button class="${register ? "dark" : "primary"}">${register ? "Create account" : "Sign in"}</button></form>`;
}
async function authenticate(event, register) {
  event.preventDefault();
  const f = event.target.elements;
  try {
    const user = await request(register ? "register" : "login", {
      name: f.username.value,
      password: f.password.value,
      teacher: f.role?.value === "Teacher",
    });
    sessionStorage.setItem("adaptiveTicket", user.ticket);
    resume(user, 12);
  } catch (e) {
    toast(e.message);
  }
}
async function shareRun(e) {
  e.preventDefault();
  try {
    await request("share", {
      code: e.target.elements.code.value,
      correct: history.filter((h) => h.correct).length,
      attempts: history.length,
      levels: s.m,
    });
    toast("Shared with your teacher.");
  } catch (err) {
    toast(err.message);
  }
}
async function refreshClass() {
  try {
    await roomRequest("rooms");
    render();
  } catch (e) {
    toast(e.message);
  }
}
async function signOut() {
  checkpoint();
  await queue;
  try {
    await request("logout");
  } catch {
    toast("Server unavailable. Local sign-out only.");
  }
  sessionStorage.removeItem("adaptiveTicket");
  resume({}, 12);
}
async function boot() {
  let user = {};
  if (localToken)
    try {
      user = await request(
        "me",
        {},
        sessionStorage.getItem("adaptiveTicket") || "",
      );
    } catch {
      toast("Classroom unavailable. Guest mode.");
    }
  const tour = location.hash === "#tour";
  resume(user, routeIndex());
  if (tour) guidedTour();
}

const drills = [
  [
    ["After x = 12; y = x, what is y?", ["x", "12", "0"], 1],
    ["What does print(2 + 4) display?", ["6", "24", "2 + 4"], 0],
  ],
  [
    ["After n = 4; n *= 3, what is n?", ["7", "4", "12"], 2],
    ["What is 17 // 5?", ["3", "2", "3.4"], 0],
  ],
  [
    ["After a = [1]; b = a; b.append(2), what is len(a)?", ["1", "2", "0"], 1],
    ["What is 2 + 3 ** 2 * 2?", ["20", "50", "100"], 0],
  ],
  [
    [
      "Which keyword checks another condition after if?",
      ["else", "for", "elif"],
      2,
    ],
    ["Which operator tests equality?", ["==", "=", "!="], 0],
  ],
  [
    ["What is not (4 < 2)?", ["False", "True", "None"], 1],
    ["What is 3 <= 3 and 1 > 5?", ["True", "False", "5"], 1],
  ],
  [
    ["What is 1 < 3 < 5 and not False?", ["True", "False", "None"], 0],
    ["Which value makes not (x < 2 or x > 4) true?", ["1", "5", "3"], 2],
  ],
  [
    ["Which keyword exits a loop?", ["returning", "break", "skip"], 1],
    ["What skips to the next iteration?", ["continue", "stop", "def"], 0],
  ],
  [
    ["How many values are in range(3, 9, 2)?", ["2", "3", "4"], 1],
    ["What is the last value in range(5, 1, -1)?", ["1", "0", "2"], 2],
  ],
  [
    ["What is sum(i*i for i in range(4))?", ["14", "10", "9"], 0],
    [
      "Two nested loops each run 3 times. How often does the inner body execute?",
      ["6", "3", "9"],
      2,
    ],
  ],
  [
    [
      "How do you call a function named greet with no arguments?",
      ["def greet", "greet()", "greet[]"],
      1,
    ],
    [
      "Which is a function definition header?",
      ["def add(a, b):", "add(a, b)", "function add:"],
      0,
    ],
  ],
  [
    ["For def inc(x): return x+1, what is inc(inc(2))?", ["3", "2", "4"], 2],
    [
      "What does a function return if it reaches the end without return?",
      ["0", "None", "False"],
      1,
    ],
  ],
  [
    ["For def f(a,b=4): return a-b, what is f(b=2,a=7)?", ["5", "3", "-5"], 0],
    [
      "For def g(*args): return sum(args), what is g(2,3,4)?",
      ["3", "24", "9"],
      2,
    ],
  ],
];

try {
  paused = reduced.matches || localStorage.getItem("al.motion") === "off";
} catch {}
reduced.addEventListener("change", (e) => {
  if (e.matches && !paused) motion();
});
boot();
