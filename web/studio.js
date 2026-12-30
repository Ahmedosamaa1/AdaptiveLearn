// Four miniature trail prints, shared by the lessons and phase covers.
function printArt(i) {
  const [sky, sun, far, mid, near] = [
    ["#ffe2ba", "#ff7338", "#dc7847", "#a4442b", "#522b29"],
    ["#d9edda", "#f8be50", "#72aa89", "#2a7969", "#133f40"],
    ["#d6edf8", "#fffbdf", "#81b6c9", "#397899", "#173e61"],
    ["#ffedb9", "#ffab29", "#daa049", "#a66331", "#573929"],
  ][i];
  const trees = Array.from({ length: 13 }, (_, n) => {
    const h = 8 + ((n * 23 + i * 4) % 20),
      x = n * 10 + 13,
      y = 81 - (n > 6 ? (n - 6) * 3 : 0);
    return (
      '<path transform="translate(' +
      x +
      " " +
      y +
      ") scale(" +
      h / 30 +
      ')" d="M0-30 -6-17 -3-18 -9-7 -5-8 -12 1H12L5-8 9-7 3-18 6-17Z"/>'
    );
  }).join("");
  const detail = [
    '<path d="M86 44V10" stroke-width="2" stroke="' +
      near +
      '"/><path fill="#fb4826" d="M86 10L111 16 86 23Z"/>',
    '<path d="M23 69 Q63 14 99 67M23 53V72M99 53V72M61 41V70" fill="none" stroke="' +
      near +
      '" stroke-width="3"/><path d="M22 52Q60 72 99 52" fill="none" stroke="' +
      near +
      '" stroke-width="2"/>',
    '<path fill="#ebf9ff" d="M56 49H67L68 69Q89 74 43 81L84 86 70 93H31L32 86 63 83Q12 78 57 67Z"/>',
    '<path d="M66 60V39H94V60Z" fill="#ffda86"/><path d="M60 42L79 24 99 42Z M76 47H83V60H76Z" fill="' +
      near +
      '"/><path d="M90 36V19" stroke="' +
      mid +
      '" stroke-width="5"/>',
  ][i];
  return `<svg class="print" aria-hidden="true" viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice">
 <rect width="120" height="90" fill="${sky}"/><circle cx="${i === 0 ? 56 : 42}" cy="28" r="19" fill="${sun}"/>
 <path fill="#fffdf0" d="M9 25H55L41 23Q35 12 28 20T9 25M76 17H122L112 15Q105 7 98 14Z"/>
 <path fill="${far}" d="M0 51L36 19 47 34 56 29 76 49 98 30 120 51V90H0Z"/>
 <path fill="#fff9df" d="M21 33L36 19 47 34 36 27 37 32 32 28Z"/>
 <path fill="${mid}" d="M0 42L25 51 39 44 63 59 88 36 100 47 120 39V90H0Z"/>
 ${detail}<g fill="${near}">${trees}<path d="M0 66L51 81 89 71 120 58V90H0Z"/></g>
 </svg>`;
}
function trailCards(e) {
  let selected = e ? Math.floor(e.a / 3) : -1;
  return (
    '<section class="trailbox">' +
    row(
      "<h2>Topic mastery</h2>",
      btn("Take diagnostic", "diagnose(alg)", "ClipboardCheck", "diagnose"),
    ) +
    '<div class="prints">' +
    TOP.map(
      (
        name,
        i,
      ) => `<button class="lesson ${i === selected ? "next" : ""}" onclick="lesson(${i})" style="--tone:${colors[i]}">
 <span class="mini">${printArt(i)}</span><span class="info">
 <span class="between"><span class="number">0${i + 1} ${i === selected ? " / NEXT" : ""}</span>${icon(locked(i) ? "LockKeyhole" : s.m[i] === 2 ? "CircleCheck" : "ArrowUpRight", 16)}</span>
 <b>${name}</b><span class="rank"><i class="${s.m[i] > 0 ? "filled" : ""}"></i><i class="${s.m[i] > 1 ? "filled" : ""}"></i>${LEV[s.m[i]]}</span></span></button>`,
    ).join("") +
    "</div></section>"
  );
}
function radio(e) {
  let t = e ? Math.floor(e.a / 3) : 0,
    d = e ? e.a % 3 : 0;
  let path = e
    ? [
        [
          "Route",
          "Learning Path Agent",
          TOP[t],
          new Set(e.rank.map((a) => Math.floor(a / 3))).size +
            " eligible topics",
        ],
        [
          "SlidersHorizontal",
          "Practice Agent",
          DIF[d],
          COST[d] + " study unit" + (d ? "s" : ""),
        ],
      ]
    : [];
  return `<section class="radio">
 ${row("<h2>Agent activity</h2>", e ? '<span class="live">Live</span>' : "<span>Ended</span>")}
 ${e ? '<div class="signals">' + path.map(([ic, title, value, hint]) => `<div class="signal"><span class="badge">${icon(ic, 19)}</span><div><b>${title}</b><small>${hint}</small></div><strong>${value}</strong></div>`).join("") + "</div>" : "<div><h3>" + (sum(s.m) === 8 ? "All topics mastered" : "Study budget used") + "</h3><p>" + history.length + " activities · " + num(total) + " total reward</p></div>"}
 <div class="consoleline"><div><small>${alg} · ${e ? (e.seen ? "Seed 21" : "Unseen state") : "Session trace"}</small><div class="reading">${e ? "Q-value <b>" + num(e.q[e.a]) + "</b>" : sum(s.m) * 12.5 + "% mastery"}</div></div>
 ${btn("View decisions " + icon("ArrowRight", 16), "go(1)", "", "readout")}</div></section>`;
}
function setHeader() {
  const nav = $("nav");
  const tabs = areaTabs();
  if (nav.dataset.area !== area()) {
    nav.dataset.area = area();
    nav.innerHTML = tabs
      .map((i) =>
        btn(
          i === 13 || i === 14 ? "Dashboard" : pages[i] || extra[i - 4],
          "go(" + i + ")",
          symbols[i] || extraIcons[i - 4],
        ),
      )
      .join("");
    nav.setAttribute("aria-label", area());
  }
  const tabIndex = tabs.indexOf(page);
  let from = nav.querySelector(".active")?.getBoundingClientRect();
  Array.from(nav.children).forEach((el, i) => {
    el.classList.toggle("active", tabIndex === i);
    if (tabIndex === i) el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
  });
  let active = nav.children[tabIndex],
    to = active?.getBoundingClientRect();
  if (!active) return;
  if (from && !paused && from.x !== to.x)
    active.animate(
      [
        { opacity: 0.4, transform: "translateY(3px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 240 },
    );
}
let metric = "success";
const measurements = {
  success: "Completion rate",
  gain: "Mastery gain",
  reward: "Average reward",
  correct_rate: "Accuracy",
  time_used: "Study units",
};
function race(rows) {
  const order = rows
    .slice()
    .sort(
      (a, b) => (metric === "time_used" ? 1 : -1) * (a[metric] - b[metric]),
    );
  const fmt = (v) =>
    ["success", "gain", "correct_rate"].includes(metric) ? pct(+v) : num(+v);
  const ceiling =
    metric === "time_used"
      ? 16
      : metric === "reward"
        ? Math.max(1, ...rows.map((x) => Number(x.reward))) * 1.08
        : 1;
  let delta = Math.abs(rows[2][metric] - rows[3][metric]);
  return `<section class="card race">
 ${row(
   training ? "<h2>Previous scores</h2>" : "<h2>Policy comparison</h2>",
   `<select aria-label="Metric" onchange="metric=this.value;render()">${Object.entries(
     measurements,
   )
     .map(
       ([k, v]) =>
         '<option value="' +
         k +
         '" ' +
         (k === metric ? "selected" : "") +
         ">" +
         v +
         "</option>",
     )
     .join("")}</select>`,
 )}
 <div class="raceRows">${order.map((r, i) => `<div class="racer" style="--delay:${i * 0.08}s"><span class="position">0${i + 1}</span><div>${row("<b>" + r.method + "</b>", "<strong>" + fmt(r[metric]) + "</strong>")}<div class="track"><div style="--c:${colors[[2, 3, 0, 1][rows.indexOf(r)]]};width:${(r[metric] / ceiling) * 100}%"></div></div></div></div>`).join("")}</div>
 <p class="gapnote">${icon("ChartNoAxesCombined", 20)}<span>${delta < 1e-9 ? "The two RL methods tie." : (order.indexOf(rows[2]) < order.indexOf(rows[3]) ? "Q-Learning" : "SARSA") + " leads the other RL policy by " + (["success", "gain", "correct_rate"].includes(metric) ? (delta * 100).toFixed(2) + " percentage points" : num(delta) + (metric === "time_used" ? " units" : " reward points")) + "."} ${metric === "time_used" ? "Lower is better." : "Higher is better."}</span></p></section>`;
}
function labHeader(u) {
  return `<section class="labtop">${heading(
    "Experiments",
    u.seeds.length * u.learners_per_seed +
      " simulated runs per method · " +
      u.seeds.length +
      " training seed" +
      (u.seeds.length > 1 ? "s" : "") +
      " · 16 study units",
    "<label>Results<select " +
      (training ? "disabled " : "") +
      'aria-label="Results phase" onchange="exp=Number(this.value.slice(-1));render()">' +
      options(["Phase 2", "Phase 3"], "Phase " + exp) +
      "</select></label>" +
      '<label>Learner group<select aria-label="Learner group" onchange="group=this.value;render()">' +
      options(["All", ...Object.keys(profiles)], group) +
      "</select></label>" +
      btn(
        "Raw results",
        "download(phases[exp].evidence,exp+'.zip','application/zip',true)",
        "Download",
        "dark",
      ),
  )}</section>`;
}
function project() {
  return `<section class="book"><div><div class="eyebrow">Research project &nbsp; / &nbsp; 19</div>
 <h1>AdaptiveLearn</h1>
 <p>Which Python exercise should a learner try next? Two agents choose a topic and a difficulty using the learner’s progress and remaining study time.</p>
 <div class="row wraprow">${btn("Explore experiments", "go(2)", "ChartNoAxesCombined", "primary")}${btn("See decisions", "go(1)", "Workflow", "glass")}</div></div>
 ${printArt(0)}</section>
 <div class="between reportsTitle"><h2>Phase reports</h2><small>Project reports · PDF</small></div>
 <section class="shelf">${[
   "Project proposal",
   "Implementation",
   "Final evaluation",
 ]
   .map(
     (name, i) => `<article class="report">
 <div class="cover">${printArt(i + 1)}<span>0${i + 1}</span></div><div><small>Phase 0${i + 1}</small><h3>${name}</h3>
 ${btn("PDF", "download(reports[" + i + "]," + (i + 1) + "+'.pdf','application/pdf',true)", "Download", "link")}</div></article>`,
   )
   .join("")}</section>
 <div class="duo">${panel(
   "How a session works",
   '<div class="inset"><b>Variables → Conditionals & Loops → Functions</b><p>Each prerequisite must reach Medium before the next topic opens. Topics at High and exercises over budget are excluded.</p></div>' +
     "<p>Four mastery scores, the latest response and a budget bin form the state. The agents share a table of 12 possible topic and difficulty pairs.</p>" +
     "<p>Easy costs 1 unit, Medium costs 2 and Hard costs 3. The session ends when all four topics reach High or the 16 units run out.</p>",
 )}
 ${panel("Reward & limitations", '<code>Δ mastery points / 8 − 0.08 × cost / 16 + 0.6 × completion</code><p>The reward favors learning, accounts for the time cost and adds a bonus for finishing every topic.</p><div class="line"><h3>What the results measure</h3><p>Practice starts from a profile or an eight-question diagnostic. A correct practice response adds one level. Simulation uses probabilistic outcomes and hidden ability. The evaluation covers synthetic learners only.</p></div>')}</div>`;
}
