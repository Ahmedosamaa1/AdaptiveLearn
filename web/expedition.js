// Reuse the original alpine print renderer. Cache the last landscape across steps.
let printCache;
function aerostat(x, y, k, alt = false) {
  const ink = "#163441";
  return `<g transform="translate(${x} ${y}) scale(${k})"><g class="float" style="animation-delay:${alt ? "-2s" : "0s"}">
<g stroke="${ink}" stroke-width="2" fill="none"><path d="M-28 58L-12 112H12L28 58M-12 65L-7 108M12 65L7 108"/></g>
<path fill="#ff9f39" d="M-4 101Q-10 94 0 82Q10 96 4 101Z"/><path fill="#fff3be" d="M-3 101L0 92L3 101Z"/>
<path fill="#522b22" stroke="${ink}" stroke-width="3" d="M-16 103H16L12 124H-12Z"/>
<path fill="#d58b47" d="M-13 106H6L4 121H-10Z"/><path stroke="#ffcc84" stroke-width="3" d="M-17 105H15M-12 114H5"/>
<path d="M-24 81C-36 50-83 16-81-33C-79-128 79-128 81-33C83 16 36 50 24 81Z" fill="${alt ? "#126073" : "#ab2d21"}" stroke="${ink}" stroke-width="3"/>
<path d="M-24 79C-36 50-85 6-79-38Q-71-102 3-102Q43-93 53-42Q65-5 15 79Z" fill="${alt ? "#429795" : "#fa5b29"}"/>
<path d="M-16 79C-28 43-63 7-61-35Q-55-97 0-102Q49-94 55-35Q59 1 12 79Z" fill="#ffe7b1"/>
<path d="M-9 79Q-43-5-32-54Q-23-98 0-102Q30-94 31-31Q32 11 5 79Z" fill="${alt ? "#29787c" : "#eb4622"}"/>
<path d="M0-101Q-23-79-18-20L-29-22Q-34-84 0-101" fill="#ffb554"/>
<path d="M-80-24Q0-3 80-24L77-8Q0 15-77-8Z" fill="${ink}"/>
<path d="M-75-13Q-1 8 78-13" fill="none" stroke="#ffb453" stroke-width="3"/>
<path d="M11-101Q65-68 34 4L5 78H23Q47 39 68 8Q112-76 11-101" fill="#401e2c" opacity=".22"/>
<path d="M-35 58L33 58L22 81H-23Z" fill="${ink}"/><path d="M-21 65H20M-18 70H17" stroke="#ffd086" stroke-width="2"/><path d="M-25 83H24" stroke="#fe8131" stroke-width="5"/>
<g stroke="#713b32" opacity=".38" fill="none"><path d="M-18 61Q-111-93 0-102Q100-90 15 60M-8 61Q-53-89 0-102Q47-80 6 60"/></g></g></g>`;
}
function surveyPlane() {
  return `<g transform="translate(890 141)"><g class="surveyFlight">
<path fill="#fff5cf" opacity=".68" d="M-332 33L-133 17L-269 34L-180 30L-395 58Z"/>
<g stroke="#102f3b" stroke-linejoin="round" stroke-width="3">
<path fill="#aa2e20" d="M-15-6L64-79L99-79L54-3Z"/>
<path fill="#fc6228" d="M-131 15L-156-31L-137-34L-94 4L-38-3L-12-36L33-42L67-17L108-16L120 18L69 36L-72 28Z"/>
<path fill="#ffbc52" d="M-147-40L56-61L91-49L-103-28Z"/>
<path fill="#194653" d="M-27-7L-7-32L13-35V-10ZM20-35L32-36L58-16L21-11Z"/>
<path fill="#91d6d8" stroke="none" d="M-21-11L-5-30L10-32L-14-10ZM24-31L31-32L43-22L28-21Z"/>
<path fill="#a62c1c" stroke="none" d="M-124 17L109 8L111 20L69 34L-72 26Z"/>
<path d="M-142-27L-118-8M-126 12L110 1" stroke="#ffedb0" stroke-width="6"/>
<path d="M-70-31L-10 13M-105-29L-69 12" fill="none"/>
<path fill="#ff8d34" d="M40 8L-91 67L-146 62L-19 12Z"/>
<path d="M-86 55L-107 51L-19 14L20 12Z" fill="#f24b20" stroke="none"/>
<path d="M70 26L47 57L13 28M65 27L81 49" fill="none" stroke-width="5"/>
<circle cx="46" cy="58" r="11"/><circle cx="46" cy="58" r="4" fill="#ffe7bd"/><circle cx="81" cy="49" r="8"/>
<path d="M91-17L109-17L118-9L119 16L98 24Z" fill="#223d48"/><path d="M117-5L145 1L117 10Z" fill="#ff9f40"/>
<ellipse cx="129" cy="2" rx="9" ry="58" fill="#f8fbec" opacity=".3" stroke="none"/>
<path d="M129-55V58" class="propeller" stroke-width="6" stroke-linecap="round"/>
</g></g></g>`;
}
function schoolLights() {
  return `<defs><filter id="softSmoke"><feGaussianBlur stdDeviation="3"/></filter></defs>
 <g transform="translate(993 170)" filter="url(#softSmoke)">
 ${Array.from({ length: 6 }, (_, i) => `<ellipse class="chimney" rx="6" ry="9" style="animation-delay:-${i * 1.5}s" fill="#ffdbbc"/>`).join("")}
 </g>
 <g transform="translate(918 126)"><path class="schoolFlag" fill="#f36436" d="M0 0Q7-3 14 1T29 0L26 9Q21 12 14 9T0 9Z"/></g>
 <g class="eveningMist" opacity=".28" fill="#ffdcc3"><path d="M573 93L627 87 653 87 710 93ZM710 102L771 98 883 102Z"/></g>`;
}
function rangeTarget() {
  const miss = mode === "Practice" && history.at(-1)?.correct === false;
  return `<g transform="translate(953 185)">
<path d="M-91 175L0-25L89 185M0-22L16 180" fill="none" stroke="#142e32" stroke-width="17"/>
<path d="M-91 175L0-25L89 185" fill="none" stroke="#ae5b32" stroke-width="8"/>
<path d="M-85 168L-2-19" stroke="#ffbe65" stroke-width="3"/>
<ellipse cx="13" rx="79" ry="98" fill="#522e28" stroke="#152a2b" stroke-width="4"/>
${["#192e31", "#f7c98c", "#fff2ce", "#1d535e", "#eef3dc", "#e54a22", "#ffbf47"].map((color, i) => `<ellipse rx="${(98 - [0, 5, 12, 32, 49, 67, 85][i]) * 0.81}" ry="${98 - [0, 5, 12, 32, 49, 67, 85][i]}" fill="${color}"/>`).join("")}
<g transform="translate(0 ${miss ? 60 : 0}) rotate(11)"><g class="arrowFlight"><path d="M-214 1H0" stroke="#142e33" stroke-width="7"/><path d="M-212-1H-15" stroke="#f6bf71" stroke-width="3"/><path d="M-24-7L0 0L-24 9Z" fill="#152933"/><path d="M-175 0L-199-13H-245L-224 0L-245 13H-199Z" fill="#f45125" stroke="#562d24" stroke-width="2"/><path d="M-224 0H-175" stroke="#ffdb8a" stroke-width="3"/></g></g></g>
<path d="M1096 287V117" stroke="#142e33" stroke-width="5"/><path class="pennant" fill="#f44320" d="M1096 118L1161 139L1096 158Z"/>`;
}
function viaduct() {
  const used = mode === "Simulation" ? 16 - s.b : 0;
  const last = mode === "Simulation" ? history.at(-1) : null;
  return `<g transform="translate(518 326) rotate(-6)">
 ${Array.from({ length: 7 }, (_, i) => `<g transform="translate(${i * 113} 0)"><path d="M0 170V0H114V170H102V68A45 45 0 0 0 12 68V170Z" fill="#183844"/><path d="M2 170V3H113V30Q62-9 14 46L7 64V170Z" fill="#4c6b70"/><path d="M0 9H114M8 107H0M10 64H0" stroke="#ffcf90" stroke-width="2"/></g>`).join("")}
 <path d="M0 0H760" stroke="#102735" stroke-width="12"/><path d="M0-5H760" stroke="#f9ce80" stroke-width="2"/>
 <g transform="translate(${414 + used * 14} -7)"><g class="railSlide" style="--travel:${last ? -(last.state.b - s.b) * 14 : 0}px"><g class="train">
 ${[0, 1, 2]
   .map(
     (
       i,
     ) => `<g transform="translate(${-i * 159} 0)" stroke="#112f35" stroke-width="3">
 <path d="M-155-12V-68H-14L0-44V-11Z" fill="#ef5027"/><path d="M-150-68L-143-75H-29L-17-68Z" fill="#ffbf71"/>
 <path d="M-154-23H-2" stroke="#ffe3aa" stroke-width="8"/>
 <path d="M-161-10H-4" stroke-width="6"/><circle cx="-128" cy="-7" r="7"/><circle cx="-32" cy="-7" r="7"/>
 ${Array.from({ length: 5 }, (_, n) => `<path transform="translate(${-146 + n * 25} -58)" fill="#153c48" d="M0 0H18V24H0Z"/><path transform="translate(${-144 + n * 25} -56)" fill="#71b9bc" stroke="none" d="M0 0H14L0 16Z"/>`).join("")}
 <path d="M-20-58H-10L-2-42V-35H-20Z" fill="#12303e"/></g>`,
   )
   .join("")}
 <path d="M-2-23L124-47V-8Z" fill="#fff5d0" opacity=".33"/><circle cx="-3" cy="-24" r="4" fill="#ffeaa2"/>
 </g></g></g></g>`;
}
function treeLine(kind) {
  const dark = kind === 14 ? "#091c2e" : kind === 6 ? "#202f2a" : "#0a2f38";
  let seed = 13;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return (
    '<g fill="' +
    dark +
    '">' +
    Array.from({ length: 32 }, (_, i) => {
      const x =
        kind === 10 ? 1030 + i * 6 : kind === 14 ? 647 + i * 7 : 1097 + i * 4;
      const h =
        kind === 14
          ? 14 + rnd() * 65
          : 15 + rnd() * 45 + Math.pow(i / 32, 3) * 90;
      let d = "M-1 0V-" + h + "H1V0Z";
      for (let j = 0; j < 14; j++) {
        const a = h * (-1 + j * 0.064),
          b = h * (0.025 + j * 0.013) * (0.55 + rnd() * 0.6);
        d +=
          " M0 " +
          a +
          "l" +
          -b +
          " " +
          h * 0.18 +
          " " +
          b +
          " " +
          -h * 0.065 +
          " " +
          b +
          " " +
          h * 0.06 +
          "Z";
      }
      return '<path transform="translate(' + x + ' 365)" d="' + d + '"/>';
    }).join("") +
    "</g>"
  );
}
function paintVista(band) {
  const aside = band.querySelector("aside"),
    kind = page === 12 ? [14, 13, 4, 10][currentRoom()?.cover || 0] : page,
    night = kind === 14;
  const object = night
    ? schoolLights()
    : kind === 4
      ? surveyPlane()
      : kind === 6
        ? rangeTarget()
        : kind === 10
          ? viaduct()
          : aerostat(696, 171, 0.28, true) +
            aerostat(1118, 95, 0.38) +
            aerostat(865 + sum(s.m) * 13, 196 - sum(s.m) * 8, 0.94);
  const sky = night
    ? Array.from(
        { length: 80 },
        (_, i) =>
          `<circle cx="${600 + ((i * 173) % 600)}" cy="${6 + ((i * 47) % 97)}" fill="#fff7ca" class="star" style="animation-delay:-${(i % 9) * 0.3}s" r="${i % 6 ? 0.86 : 1.85}"/>`,
      ).join("")
    : `<g fill="#fff6df" class="wind"><path d="M535 50H678L638 44Q628 28 606 39Q581 16 559 44ZM937 84H1122L1077 79Q1055 56 1035 70Q1017 54 994 76Z"/></g><g class="flock" fill="none" stroke="#193b46" stroke-width="2">${[0, 1, 2, 3, 4].map((i) => `<g transform="translate(${700 + i * 19} ${44 + Math.sin(i * 3.6) * 13})"><path d="M-7-2Q-3-2 0 2Q2-2 7-3" class="bird" style="animation-delay:-${i * 0.25}s"/></g>`).join("")}</g>`;
  band.classList.toggle("nightPrint", night);
  aside.innerHTML = `<canvas width="2400" height="720" aria-hidden="true"></canvas><svg class="vista" viewBox="540 0 660 360" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="rayGlow"><stop stop-color="#fff6c8" stop-opacity="0"/><stop offset="1" stop-color="#fff6c8"/></linearGradient></defs>${sky}${object}${night ? "" : treeLine(kind)}</svg>`;
  if (night)
    aside.querySelector("svg").setAttribute("preserveAspectRatio", "none");
  if (printCache?.kind !== kind) printCache = { kind, art: alpine(kind) };
  aside
    .querySelector("canvas")
    .getContext("2d")
    .drawImage(printCache.art, 0, 0);
}

function policyGrid() {
  const state = { ...s, m: [...trial] },
    a = decide(state, alg),
    allowed = valid(state),
    q = values(state, alg);
  return (
    '<div class="matrixHead">' +
    row("<h3>Action scores</h3>", tag(alg)) +
    '<p>Choose a cell to inspect the score. The highlighted action is the policy’s choice.</p></div><div class="actionMap"><small>Topic</small>' +
    DIF.map((x) => "<small>" + x + "</small>").join("") +
    TOP.map(
      (t, i) =>
        "<strong>" +
        t +
        "</strong>" +
        DIF.map((d, j) => {
          const k = i * 3 + j,
            active = allowed.includes(k);
          return `<button class="${!active ? "excluded" : k === a ? "winner" : ""}" style="--lag:${(i * 3 + j) * 30}ms" onclick="inspectAction(${k})" aria-label="${t} ${d} ${active ? num(q[k]) : "Excluded"}">${active ? (k === a ? "✓ " : "") + num(q[k]) : "—"}</button>`;
        }).join(""),
    ).join("") +
    '</div><p id="inspect" role="status">' +
    (a === null
      ? "Session complete"
      : label(a) +
        " · " +
        (key(state) in Q[alg]
          ? "Highest eligible score"
          : "Unseen state · first eligible action")) +
    "</p>"
  );
}
function inspectAction(k) {
  const state = { ...s, m: [...trial] },
    i = Math.floor(k / 3),
    d = k % 3;
  $("inspect").textContent =
    label(k) +
    " · " +
    (done(state)
      ? "Session complete"
      : state.m[i] === 2
        ? "Already mastered"
        : locked(i, state)
          ? "Prerequisite missing"
          : COST[d] > s.b
            ? "Not enough study units"
            : num(values(state, alg)[k]) +
              " Q-value · " +
              COST[d] +
              " study units" +
              (k === decide(state, alg) ? " · Selected" : ""));
}
function progressTrail() {
  const attempts = practiceRuns()
    .flatMap((r) => r.history.slice().reverse())
    .slice(0, 16)
    .reverse();
  const c = attempts.filter((h) => h.correct).length;
  return `<section class="recordLine"><div>${row("<h2>Recent practice</h2>", tag(attempts.length ? c + " / " + attempts.length + " correct" : "No attempts"))}
 <p id="recordText">${attempts.length ? "Select a step to revisit the question and its answer." : "Answer practice questions to fill your 16 most recent steps."}</p></div>
 <div class="historyCells">${Array.from({ length: 16 }, (_, i) => {
   const h = attempts[i];
   return h
     ? `<button style="--lag:${i * 45}ms" class="${h.correct ? "good" : "miss"}" onclick="traceAttempt(${i})" aria-label="Step ${i + 1} ${h.topic}">${icon(h.correct ? "Check" : "X", 15)}</button>`
     : "<i></i>";
 }).join("")}</div></section>`;
}
function traceAttempt(i) {
  const h = practiceRuns()
    .flatMap((r) => r.history.slice().reverse())
    .slice(0, 16)
    .reverse()[i];
  $("recordText").textContent =
    h.question +
    " · Your answer: " +
    h.answer +
    " · Correct answer: " +
    h.expected;
}
const walkSteps = [
  [
    ["x = 7", "x holds 7"],
    ["x += 3", "7 + 3 → 10"],
    ["print(x)", "Output → 10"],
  ],
  [
    ["score = 8", "score holds 8"],
    ["score >= 5", "8 ≥ 5 → True"],
    ['print("Pass")', "Output → Pass"],
  ],
  [
    ["range(2)", "Sequence → 0, 1"],
    ["i = 0", "Output → 0"],
    ["i = 1", "Output → 1"],
  ],
  [
    ["double(4)", "Argument → 4"],
    ["n * 2", "4 × 2 → 8"],
    ["return n * 2", "Return → 8"],
  ],
];
function traceLesson(i, j) {
  const el = $("trace" + i);
  const [line, detail] = walkSteps[i][j];
  el.innerHTML =
    "<small>EXAMPLE &nbsp; " +
    (j + 1) +
    ' / 3</small><div class="traceCode"><code>' +
    esc(line) +
    "</code>" +
    icon("ArrowRight") +
    "<b>" +
    esc(detail) +
    "</b></div>" +
    btn(
      j === 2 ? "Replay" : "Next step",
      "traceLesson(" + i + "," + ((j + 1) % 3) + ")",
      j === 2 ? "RotateCcw" : "Play",
      "flat",
    );
}
function scoreRibbon() {
  const runs = practiceRuns(),
    attempts = runs.flatMap((r) => r.history),
    c = attempts.filter((h) => h.correct).length;
  const stats = [
    [
      "Target",
      "Practice accuracy",
      attempts.length ? pct(c / attempts.length) : "—",
    ],
    [
      "BookOpenCheck",
      "Placement",
      diagLog.length
        ? diagLog.filter((h) => h.correct).length + " / 8"
        : "Not taken",
    ],
    ["CodeXml", "Code challenges", solved.length + " / 4"],
    ["History", "To review", attempts.length - c],
  ];
  return (
    '<div class="scoreRibbon">' +
    stats
      .map(
        ([ic, title, value], i) =>
          `<button onclick="go(${[9, 4, 7, 8][i]})">${tile(ic, i)}<span><small>${title}</small><b>${value}</b></span></button>`,
      )
      .join("") +
    "</div>"
  );
}
function classBars() {
  const list = account.roster;
  return (
    '<section class="classBars">' +
    row(
      "<h2>Mastery across the class</h2>",
      tag(list.length + " shared results"),
    ) +
    "<p>Choose a level to see which students reported it.</p>" +
    TOP.map(
      (t, i) =>
        '<div class="breakdown"><b>' +
        t +
        "</b><div>" +
        LEV.map((l, k) => {
          const n = list.filter((r) => JSON.parse(r.levels)[i] === k).length;
          return `<button ${n ? "" : "disabled"} onclick="showGroup(${i},${k})" style="--fill:${(100 * n) / Math.max(list.length, 1)}%;--tone:${["#ffc6ac", "#ffe4a2", "#a3e3cb"][k]}"><span>${l} · ${n}</span></button>`;
        }).join("") +
        "</div></div>",
    ).join("") +
    '<p role="status" id="groupList"></p></section>'
  );
}
function showGroup(i, k) {
  $("groupList").textContent =
    TOP[i] +
    " · " +
    LEV[k] +
    " — " +
    account.roster
      .filter((r) => JSON.parse(r.levels)[i] === k)
      .map((r) => r.learner)
      .join(", ");
}
function trainingCurve() {
  const d = phases[exp],
    curves = d.curves,
    series = Object.values(curves);
  return (
    '<section class="curveBox"><div><h2>Reward by checkpoint</h2><p>Inspect the mean reward for each block of 100 training episodes.</p><input type="range" aria-label="Training checkpoint" min="1" max="' +
    series[0].length +
    '" value="' +
    series[0].length +
    '" oninput="readCurve(+this.value)"><div id="curveValues"></div></div><div>' +
    plot(curves) +
    "</div></section>"
  );
}
function readCurve(j) {
  const data = phases[exp].curves,
    n = Object.values(data)[0].length;
  $("curveValues").innerHTML =
    "<small>Episodes " +
    ((j - 1) * 100 + 1) +
    " – " +
    j * 100 +
    "</small>" +
    Object.entries(data)
      .map(([m, a]) => row(m, "<b>" + num(a[j - 1]) + "</b>"))
      .join("");
  const chart = document.querySelector(".curveBox svg.chart");
  chart.querySelector(".cursor")?.remove();
  const x = 42 + (450 * (j - 1)) / Math.max(1, n - 1);
  chart.insertAdjacentHTML(
    "beforeend",
    `<path class="cursor" stroke="#123637" stroke-width="1.5" stroke-dasharray="4 4" d="M${x} 15V175"/>`,
  );
}
function installScenes() {
  const main = $("main");
  main.dataset.view = routes[page];
  const bandEl = main.querySelector(".ridge");
  if (bandEl) paintVista(bandEl);
  if (bandEl && [6, 10, 13].includes(page)) {
    const value =
      page === 13
        ? sum(s.m) + " / 8 mastery points"
        : page === 10
          ? mode === "Simulation"
            ? 16 - s.b + " / 16 units used"
            : "Choose a profile"
          : mode === "Practice" && history.length
            ? history.at(-1).correct
              ? "Last answer · Correct"
              : "Last answer · Review"
            : "Practice target";
    bandEl
      .querySelector("aside")
      .insertAdjacentHTML(
        "beforeend",
        '<span class="vistaLabel">' + value + "</span>",
      );
  }
  if (page === 13) bandEl.insertAdjacentHTML("afterend", scoreRibbon());
  if (page === 14 && account.code)
    main.querySelector(".ridge").insertAdjacentHTML("afterend", classBars());
  if (page === 1) {
    $("pipeline").insertAdjacentHTML(
      "afterend",
      '<div id="scores">' + policyGrid() + "</div>",
    );
  }
  if (page === 5)
    main.querySelectorAll(".academy .card").forEach((el, i) => {
      el.querySelector("pre").insertAdjacentHTML(
        "afterend",
        '<div class="traceLesson" id="trace' + i + '"></div>',
      );
      traceLesson(i, 0);
    });
  if (page === 7)
    $("editor").insertAdjacentHTML(
      "beforebegin",
      '<div class="runner" id="runner"><b>Python</b><i></i><span id="runState">Ready to run</span></div>',
    );
  if (page === 9)
    main
      .querySelector(".title")
      .insertAdjacentHTML("afterend", weekView() + progressTrail());
  if (page === 11) {
    main
      .querySelector(".title")
      .insertAdjacentHTML("afterend", trainingCurve());
    readCurve(Object.values(phases[exp].curves)[0].length);
  }
  if ((page === 13 || page === 14) && account.name)
    main
      .querySelector(".ridge")
      .insertAdjacentHTML(
        "afterend",
        classSummary() + (page === 14 ? teachingReport() : ""),
      );
  if (page !== 0) {
    main.insertAdjacentHTML(
      "beforeend",
      '<button id="motion" class="scenePause" onclick="motion()" aria-label="' +
        (paused ? "Play" : "Pause") +
        ' animation">' +
        icon(paused ? "Play" : "Pause", 15) +
        "</button>",
    );
  }
}
