const pages = ["Workspace", "Decisions", "Experiments", "Project"],
  symbols = ["LayoutDashboard", "Workflow", "ChartNoAxesCombined", "BookOpen"];
const colors = ["#d44d22", "#127663", "#286497", "#a66a0a"],
  glyphs = ["Braces", "GitBranch", "Repeat2", "CodeXml"];
const profiles = {
  Foundation: [0, 0, 0, 0],
  Mixed: [1, 0, 1, 0],
  Advanced: [2, 1, 1, 1],
};
const copy = [
  "Store, update and reuse values in Python.",
  "Choose which code runs using Boolean expressions.",
  "Repeat a block of code over a sequence.",
  "Build reusable blocks with inputs and return values.",
];
const examples = [
  "x = 7\nx += 3\nprint(x)  # 10",
  'score = 8\nif score >= 5:\n    print("Pass")',
  "for i in range(2):\n    print(i)  # 0, then 1",
  "def double(n):\n    return n * 2\nprint(double(4))  # 8",
];
let page = 0,
  profile = "Mixed",
  timer,
  toastTimer,
  exp = 3,
  group = "All",
  picked,
  diagLog = [],
  feedback = "";
function icon(k, n = 17) {
  return (
    '<svg aria-hidden="true" width="' +
    n +
    '" height="' +
    n +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    icons[k]
      .map(
        ([tag, attr]) =>
          "<" +
          tag +
          " " +
          Object.entries(attr)
            .map(([a, v]) => a + '="' + v + '"')
            .join(" ") +
          "/>",
      )
      .join("") +
    "</svg>"
  );
}
function btn(text, fn, ic = "", cls = "") {
  return `<button class="${cls}" onclick="${fn}">${ic ? icon(ic) : ""}${text}</button>`;
}
const tile = (ic, i) =>
  `<span class="tile" style="--c:${colors[i]}">${icon(ic, 20)}</span>`;
const tag = (x) => '<span class="tag">' + x + "</span>";
const options = (items, current) =>
  items
    .map((x) => `<option ${x == current ? "selected" : ""}>${x}</option>`)
    .join("");
const row = (a, b, cls = "") => `<div class="between ${cls}">${a}${b}</div>`;
const panel = (name, content, action = "") =>
  `<section class="card">${row("<h2>" + name + "</h2>", action)}<div class="stack">${content}</div></section>`;
const heading = (name, sub, actions = "") =>
  row(
    "<div><h1>" + name + "</h1><p>" + sub + "</p></div>",
    '<div class="row wraprow">' + actions + "</div>",
    "title",
  );
const sum = (m) => m.reduce((a, b) => a + b, 0);
function toast(t) {
  clearTimeout(toastTimer);
  $("toast").textContent = t;
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 2700);
}
function stop() {
  clearInterval(timer);
  timer = null;
}
function closeBox() {
  $("modal").close();
}
function popup(title, body) {
  stop();
  let el = $("modal");
  el.innerHTML =
    row(
      "<h2>" + title + "</h2>",
      '<button class="square" aria-label="Close" onclick="closeBox()">' +
        icon("X", 21) +
        "</button>",
    ) +
    '<div class="stack">' +
    body +
    "</div>";
  if (!el.open) el.showModal();
  el.scrollTop = 0;
  if (diagnostic && el.querySelector("#submit"))
    el.querySelector(".stack").insertAdjacentHTML(
      "afterbegin",
      '<div class="dialProgress"><span style="--progress:' +
        (diagnostic.i + 1) * 45 +
        'deg">' +
        (diagnostic.i + 1) +
        "</span><b>" +
        "Question " +
        (diagnostic.i + 1) +
        ' of 8</b></div><div class="quizbar">' +
        Array.from(
          { length: 8 },
          (_, i) => '<i class="' + (diagnostic.i >= i ? "on" : "") + '"></i>',
        ).join("") +
        "</div>",
    );
  if (!paused)
    el.querySelector(".stack").animate(
      [
        { opacity: 0.2, transform: "translateX(15px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 250 },
    );
  if (title === "Correct answer" && !paused) celebrate(el);
}
$("modal").onclose = () => {
  if ($("modal").open) return;
  diagnostic = null;
  render();
};
function go(i) {
  stop();
  page = i;
  if (ready && location.hash !== "#" + routes[i])
    window.history.pushState(null, "", "#" + routes[i]);
  render();
  scrollTo(0, 0);
}
function start(
  p = "Mixed",
  a = "Q-Learning",
  m = "Practice",
  phase = 3,
  levels = null,
) {
  stop();
  if (ready && history?.length) archiveSession();
  profile = p;
  alg = a;
  mode = m;
  DATA = phases[phase];
  Q = DATA.models;
  seed = 123456789;
  initial = [...(levels || profiles[p])];
  s = { m: [...initial], r: 1, b: 16 };
  total = 0;
  history = [];
  feedback = "";
  diagnostic = null;
  if (p !== "Diagnostic") diagLog = [];
  closeBox();
  checkpoint();
  go(0);
}
function setup() {
  popup(
    "New session",
    `<label>Policy version<select id="phase" onchange="configure()">${options([3, 2], DATA.summary.phase)}</select></label>
 <label>Algorithm<select id="algorithm">${options(Object.keys(Q), alg)}</select></label>
 <label>Mode<select id="mode" onchange="configure()">${options(["Practice", "Simulation", "Diagnostic + practice"], mode)}</select></label>
 <label id="profileBox">Starting profile<select id="profile">${options(Object.keys(profiles), profile)}</select></label>
 <p id="hint"></p><small>Starting replaces this session. Export your trace first if you want to keep it.</small>
 ${btn("Start session", "launch()", "Play", "primary")}`,
  );
  configure();
}
function configure() {
  let old = $("phase").value == 2;
  if (old) $("mode").value = "Simulation";
  $("mode").disabled = old;
  let diag = $("mode").value.startsWith("Diagnostic");
  $("profileBox").style.display = diag ? "none" : "grid";
  $("hint").textContent = old
    ? "Phase 2 uses the original simulation policies trained for 2,500 episodes."
    : diag
      ? "Answer eight questions to estimate your starting level."
      : $("mode").value == "Simulation"
        ? "Watch a simulated learner respond step by step or automatically."
        : "Answer Python questions yourself. Each correct response raises mastery by one level.";
}
function launch() {
  let a = $("algorithm").value,
    m = $("mode").value;
  if (m.startsWith("Diagnostic")) return diagnose(a);
  start($("profile").value, a, m, +$("phase").value);
}
function feed(ic, i, title, body) {
  return `<div class="row feed" style="--c:${colors[i]}">${tile(ic, i)}<div><b>${title}</b><p>${body}</p></div></div>`;
}
function agents(e) {
  if (!e)
    return (
      feed(
        "CircleCheck",
        1,
        "Session ended",
        sum(s.m) == 8 ? "All topics reached High." : "No study units left.",
      ) + btn("Inspect trace", "go(1)", "History")
    );
  let t = Math.floor(e.a / 3);
  return (
    feed(
      "Route",
      0,
      "Learning Path Agent",
      "Selected <strong>" +
        TOP[t] +
        "</strong> from " +
        new Set(e.rank.map((a) => (a / 3) | 0)).size +
        " eligible topics.",
    ) +
    feed(
      "SlidersHorizontal",
      2,
      "Practice Agent",
      "Set difficulty to <strong>" +
        DIF[e.a % 3] +
        "</strong> · " +
        COST[e.a % 3] +
        " study unit" +
        (e.a % 3 ? "s" : "") +
        ".",
    ) +
    feed(
      "Cpu",
      1,
      alg,
      "Shared Q-value <strong>" +
        num(e.q[e.a]) +
        "</strong> · " +
        (e.seen ? "Seed 21" : "Unseen state · fallback"),
    )
  );
}
function workspace() {
  const e = explain(s, alg),
    t = e ? (e.a / 3) | 0 : 0,
    d = e ? e.a % 3 : 0,
    sim = mode === "Simulation",
    level = sum(s.m) * 12.5;
  const controls = sim
    ? btn("Next step", "step()", "ArrowRight", "primary") +
      btn(
        timer ? "Pause" : "Auto run",
        "autoRun()",
        timer ? "Pause" : "Play",
        "glass",
      )
    : btn(
        "Start practice " + icon("ArrowRight", 20),
        "practice()",
        "",
        "primary",
      );
  const hero = `<section class="poster">${scenery()}
 <div class="story">
 <div class="eyebrow row"><span class="marker"></span>${e ? "Next lesson  &nbsp; / &nbsp;  0" + (t + 1) : "Session complete"}</div>
 <h1 class="${e && t === 1 ? "long" : ""}">${e ? TOP[t] : level === 100 ? "Mastered!" : "Time’s up"}</h1>
 <p>${e ? copy[t] : "You earned " + sum(s.m) + " of 8 mastery points in " + history.length + " steps."}</p>
 <div class="metadata row">${e ? `<span>${icon("ChartNoAxesColumn")}${DIF[d]}</span><i></i><span>${icon("Zap")}${COST[d]} study unit${d ? "s" : ""}</span>` : "<b>" + level + "% mastery</b>"}</div>
 <div class="row actions">${e ? controls + btn(sim ? "Why?" : "Why this?", "why()", "CircleHelp", "glass") : btn("New session", "setup()", "Plus", "primary") + btn("Export trace", "saveTrace()", "Download", "glass")}</div>
 </div>
 <button id="motion" aria-label="${paused ? "Play" : "Pause"} animation" onclick="motion()">${icon(paused ? "Play" : "Pause", 15)}</button>
 </section>`;
  const metrics = [
    [
      "Flag",
      "Mastery",
      level + "%",
      `<div class="scale"><i id="completion" style="width:${level}%"></i></div>`,
    ],
    [
      "Zap",
      "Study budget",
      s.b + "<small> / 16</small>",
      `<div class="budget">${Array.from({ length: 16 }, (_, i) => '<i class="' + (i < s.b ? "on" : "") + '"></i>').join("")}</div>`,
    ],
    ["Footprints", "Steps", history.length, ""],
    ["Trophy", "Reward", num(total), ""],
    [
      "Target",
      "Accuracy",
      history.length
        ? Math.round(
            (history.filter((h) => h.correct).length / history.length) * 100,
          ) + "%"
        : "—",
      "",
    ],
  ];
  const stats =
    '<section class="metrics">' +
    metrics
      .map(
        ([ic, k, v, m]) =>
          `<div class="stat"><div class="row">${icon(ic, 18)}${k}</div><div class="row"><b>${v}</b>${m}</div></div>`,
      )
      .join("") +
    "</section>";
  return (
    `<div class="between toolbar"><div class="row"><h2>Python fundamentals</h2><button class="guided" onclick="guidedTour()">Quick tour ${icon("ArrowUpRight",14)}</button><span class="trail">${icon("ChevronRight", 15)} ${profile} profile ${icon("ChevronRight", 15)} ${mode}</span></div><div class="row">${btn(alg + " " + icon("ChevronDown", 15), "policyMenu()", "Cpu") + btn("New session", "setup()", "Plus", "dark")}</div></div>
 <div class="board">${hero}${stats}</div>
 <div class="grid">${trailCards(e)}${radio(e)}</div>` +
    row(
      "<small>Phase " +
        DATA.summary.phase +
        " · " +
        (sim ? "Synthetic learner" : "Answer-based estimate") +
        " · Seed 21</small>",
      btn("Export session", "saveTrace()", "Download", "flat"),
      "sp",
    )
  );
}

function policyMenu() {
  popup(
    "Compare policies",
    "<p>Switch policies for the next step. Your profile, budget and earlier decisions stay intact.</p>" +
      Object.keys(Q)
        .map((a, i) =>
          btn(
            a +
              " · " +
              (done(s) ? "Session ended" : label(decide(s, a))) +
              (a === alg ? " ✓" : ""),
            "changePolicy(" + i + ")",
            "Cpu",
            "choice",
          ),
        )
        .join(""),
  );
}
function changePolicy(i) {
  alg = Object.keys(Q)[i];
  checkpoint();
  closeBox();
  render();
}
function locked(i, state = s) {
  return PRE[i].some((j) => state.m[j] < 1);
}
function lesson(i) {
  let e = explain(s, alg);
  popup(
    TOP[i],
    tag("Mastery · " + LEV[s.m[i]]) +
      "<p>" +
      lessons[i] +
      "</p><pre>" +
      examples[i] +
      "</pre><p>Prerequisites: " +
      (PRE[i].map((j) => TOP[j] + " at Medium or higher").join(" and ") ||
        "None") +
      ".</p>" +
      (locked(i)
        ? "<p>Review prerequisites to unlock adaptive practice.</p>"
        : e && Math.floor(e.a / 3) == i && mode == "Practice"
          ? btn("Start practice", "practice()", "Play", "primary")
          : "") +
      btn("Review sample questions", "samples(" + i + ")", "BookOpen"),
  );
}
function samples(i) {
  popup(
    TOP[i] + " · Study notes",
    "<small>Review only. These examples do not change mastery.</small>" +
      bank[i]
        .map(
          (q, j) =>
            "<details><summary>" +
            DIF[j] +
            " · " +
            esc(q.q) +
            "</summary><code>" +
            esc(q.o[q.a]) +
            "</code></details>",
        )
        .join(""),
  );
}
function esc(v) {
  return String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
function diagnose(a) {
  diagnostic = { a, i: 0, m: [0, 0, 0, 0], log: [] };
  popup(
    "Placement diagnostic",
    "<p>Two questions per topic. Each correct answer adds one mastery level. Completing the diagnostic starts a new Phase 3 practice session.</p>" +
      btn("Begin diagnostic", "question()", "ArrowRight", "primary"),
  );
}
function practice() {
  diagnostic = null;
  question();
}
function current() {
  return diagnostic
    ? Math.floor(diagnostic.i / 2) * 3 + (diagnostic.i % 2)
    : decide(s, alg);
}
// Rotate practice questions separately from placement items.
const variants = [
  ["What value does x hold after x = 9?", ["9", "x", "0"], 0],
  ["What does x = 8; x -= 3; print(x) display?", ["11", "5", "3"], 1],
  ["After x = 3; y = 5; x, y = y, x, what is x - y?", ["-2", "0", "2"], 2],
  [
    "Which keyword handles the remaining cases after if?",
    ["else", "def", "while"],
    0,
  ],
  ["For x = 6, what does x % 2 == 0 evaluate to?", ["False", "True", "3"], 1],
  [
    "Which value makes x > 2 and x < 8 and x % 2 == 1 true?",
    ["2", "6", "7"],
    2,
  ],
  ["Which loop repeats while a condition holds?", ["while", "if", "def"], 0],
  [
    "Which numbers does range(2, 5) produce?",
    ["2, 3, 4, 5", "2, 3, 4", "3, 4, 5"],
    1,
  ],
  ["What is sum(range(1, 8, 2))?", ["12", "15", "16"], 2],
  [
    "Which keyword sends a result back to the caller?",
    ["return", "print", "for"],
    0,
  ],
  ["If def square(x): return x*x, what is square(4)?", ["8", "16", "4"], 1],
  ["If def f(x, y=3): return x*y, what is f(f(2), 2)?", ["6", "9", "12"], 2],
];
function practiceItem(a) {
  let t = (a / 3) | 0,
    d = a % 3;
  if (diagnostic) return bank[t][d];
  const count = [{ history }, ...journal]
    .filter((r) => !r.mode || r.mode === "Practice")
    .reduce(
      (n, r) =>
        n +
        r.history.filter((h) => h.topic === TOP[t] && h.difficulty === DIF[d])
          .length,
      0,
    );
  const [q, o, answer] = [variants[a], ...drills[a]][count % 3];
  return { q, o, a: answer };
}
function question() {
  picked = null;
  let a = current(),
    t = (a / 3) | 0,
    q = practiceItem(a);
  popup(
    diagnostic
      ? "Placement diagnostic"
      : "Practice · Step " + (history.length + 1),
    row(tag(TOP[t]), tag(DIF[a % 3])) +
      "<h3>" +
      esc(q.q) +
      "</h3>" +
      q.o
        .map((o, i) =>
          btn(
            String.fromCharCode(65 + i) + "　" + esc(o),
            "choose(" + i + ")",
            "",
            "choice",
          ),
        )
        .join("") +
      '<button class="primary" id="submit" disabled onclick="submitAnswer()">Check answer</button>',
  );
}
function choose(i) {
  picked = i;
  document
    .querySelectorAll("dialog .choice")
    .forEach((b, j) => b.classList.toggle("chosen", i === j));
  $("submit").disabled = false;
}
function submitAnswer() {
  let a = current(),
    t = (a / 3) | 0,
    q = practiceItem(a),
    ok = q.a === picked;
  if (diagnostic) {
    let r = diagnostic;
    r.log.push({
      topic: TOP[t],
      question: q.q,
      answer: q.o[picked],
      correct: ok,
    });
    r.m[t] += Number(ok);
    if (++r.i < 8) return question();
    diagLog = r.log;
    start("Diagnostic", r.a, "Practice", 3, r.m);
    toast("Diagnostic complete · " + sum(s.m) + " of 8 correct");
    return;
  }
  step(ok);
  Object.assign(history.at(-1), {
    question: q.q,
    answer: q.o[picked],
    expected: q.o[q.a],
    answeredAt: Date.now(),
  });
  checkpoint();
  popup(
    ok ? "Correct answer" : "Review your answer",
    "<h3>" +
      esc(q.q) +
      "</h3><p>Your answer: " +
      esc(q.o[picked]) +
      "<br>Correct answer: " +
      esc(q.o[q.a]) +
      '</p><div class="inset">' +
      lessons[t] +
      "</div><p>" +
      TOP[t] +
      " · " +
      LEV[history.at(-1).before[t]] +
      " → " +
      LEV[s.m[t]] +
      " · Reward " +
      num(history.at(-1).reward) +
      "</p>" +
      btn(
        done(s) ? "View summary" : "Back to workspace",
        "closeBox()",
        "ArrowRight",
        "primary",
      ),
  );
}
function step(answer) {
  if (done(s)) return;
  let before = structuredClone(s);
  advance(answer);
  let h = history.at(-1);
  h.state = before;
  if (done(s)) stop();
  if (answer === undefined) checkpoint();
  render();
  if (answer === undefined)
    toast(
      h.topic +
        " · " +
        (h.correct ? "Correct" : "Incorrect") +
        " · Reward " +
        num(h.reward),
    );
}
function autoRun() {
  if (timer) stop();
  else timer = setInterval(() => step(), 1450);
  render();
}
function saveTrace() {
  download(
    JSON.stringify(
      {
        phase: DATA.summary.phase,
        algorithm: alg,
        mode,
        profile,
        diagnostic: diagLog,
        initial,
        final: s,
        history,
        total,
      },
      null,
      2,
    ),
    "session.json",
    "application/json",
  );
}
function download(value, name, mime, encoded = false) {
  let url = URL.createObjectURL(
      new Blob(
        [
          encoded
            ? Uint8Array.from(atob(value), (ch) => ch.charCodeAt(0))
            : value,
        ],
        { type: mime },
      ),
    ),
    link = document.createElement("a");
  link.href = url;
  link.download = "AdaptiveLearn-" + name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
