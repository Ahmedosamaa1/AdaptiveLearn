function evidence(state, method) {
  let e = explain(state, method);
  if (!e) return "<p>Session ended. Select a previous step to inspect it.</p>";
  let { a, rank, q, cf, seen } = e,
    t = (a / 3) | 0,
    b = rank[1],
    tie = b != null && Math.abs(q[a] - q[b]) < 1e-10;
  return (
    row(tag(method), "<code>" + key(state) + "</code>") +
    "<div><h3>Rule-based explanation</h3><p>" +
    TOP[t] +
    " is at " +
    LEV[state.m[t]] +
    ". " +
    (PRE[t].length
      ? "Prerequisites met: " + PRE[t].map((i) => TOP[i]).join(", ") + "."
      : "No prerequisites required.") +
    " " +
    DIF[a % 3] +
    " costs " +
    COST[a % 3] +
    " of " +
    state.b +
    " remaining units.</p><p>" +
    (!seen ? "Unseen state. All Q-values default to zero. " : "") +
    label(a) +
    " scores " +
    num(q[a]) +
    ". " +
    (b == null
      ? "No other action is eligible."
      : tie
        ? "Tie with " + label(b) + ". The first eligible maximum wins."
        : "It leads " +
          label(b) +
          " (" +
          num(q[b]) +
          ") by " +
          num(q[a] - q[b]) +
          ".") +
    "</p></div>" +
    '<div class="inset"><h3>Counterfactual</h3><p>' +
    (cf
      ? "If " +
        cf.feature +
        " changed from " +
        cf.from +
        " to " +
        cf.to +
        ', the same policy would choose <b class="accent">' +
        label(cf.newA) +
        "</b>." +
        (cf.seen ? "" : " This alternative uses unseen-state fallback.")
      : "No single one-level change gives a different nonterminal action.") +
    "</p></div>" +
    "<details><summary>All 12 actions · " +
    rank.length +
    " eligible</summary>" +
    TOP.map((x, i) =>
      DIF.map((y, j) => {
        let k = 3 * i + j;
        return row(
          "<span>" + label(k) + "</span>",
          "<code>" +
            (rank.includes(k)
              ? num(q[k]) + (k === a ? " ✓" : "")
              : state.m[i] == 2
                ? "Mastered"
                : locked(i, state)
                  ? "Locked"
                  : "Over budget") +
            "</code>",
          "sp",
        );
      }).join(""),
    ).join("") +
    "</details>"
  );
}
function why(index = -1) {
  let h = history[index];
  popup(
    h ? "Step " + h.step + " · " + h.topic : "Why this activity?",
    evidence(h?.state || s, h?.algorithm || alg),
  );
}
function decisions() {
  let e = explain(s, alg);
  return (
    heading(
      "Decision explorer",
      "Shared state · Two cooperative agents · Seed 21",
      btn("Export trace", "saveTrace()", "Download"),
    ) +
    playground() +
    '<div class="duo">' +
    panel("Policy evidence", evidence(s, alg)) +
    panel(
      "Agent interaction",
      agents(e) +
        '<div class="line"><h3>Same state, different policies</h3><p>Mastery ' +
        s.m.join(" / ") +
        " · " +
        ["Incorrect", "Neutral", "Correct"][s.r] +
        " · Budget bin " +
        Math.ceil(s.b / 4) +
        "</p>" +
        Object.keys(Q)
          .map((a) => {
            let k = decide(s, a);
            return row(
              a,
              tag(
                k == null ? "Ended" : label(k) + " · " + num(values(s, a)[k]),
              ),
              "sp",
            );
          })
          .join("") +
        "</div><small>Q-values estimate discounted return. Both agents share one table. The path agent compares the best eligible score per topic, then the practice agent picks its highest-scoring difficulty.</small>",
    ) +
    "</div>" +
    '<div class="sp">' +
    panel(
      "Session trace",
      history.length
        ? history
            .map((h, i) =>
              row(
                "<div><b>" +
                  h.step +
                  "　" +
                  h.topic +
                  " / " +
                  h.difficulty +
                  "</b><p>" +
                  h.algorithm +
                  " · " +
                  h.before.join("") +
                  " → " +
                  h.after.join("") +
                  " · " +
                  (h.correct ? "Correct" : "Incorrect") +
                  " · " +
                  h.budget +
                  " units left · Reward " +
                  num(h.reward) +
                  "</p></div>",
                btn("Explain", "why(" + i + ")", "ChevronRight", "link"),
                "line",
              ),
            )
            .reverse()
            .join("")
        : "<p>Complete an activity or run a simulation to record the first decision.</p>",
      btn("Workspace", "go(0)", "ArrowRight", "link"),
    ) +
    "</div>" +
    (diagLog.length
      ? '<div class="sp">' +
        panel(
          "Diagnostic answers",
          diagLog
            .map((x) =>
              row(
                esc(x.question),
                tag(esc(x.answer) + (x.correct ? " ✓" : " ×")),
              ),
            )
            .join(""),
        ) +
        "</div>"
      : "")
  );
}
function table(rows, fields) {
  return (
    '<div class="scroll"><table><thead><tr>' +
    Object.values(fields)
      .map((x) => "<th>" + x + "</th>")
      .join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (r) =>
          "<tr>" +
          Object.keys(fields)
            .map(
              (k) =>
                "<td>" +
                (k === "method" || k === "seed" || k === "states"
                  ? r[k]
                  : [
                        "reward",
                        "seconds",
                        "lambda",
                        "steps",
                        "time_used",
                      ].includes(k)
                    ? num(+r[k])
                    : pct(+r[k])) +
                "</td>",
            )
            .join("") +
          "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function plot(curves) {
  let all = Object.values(curves).flat(),
    lo = Math.floor(Math.min(...all) * 10) / 10,
    hi = Math.ceil(Math.max(...all) * 10) / 10;
  return (
    '<svg class="chart" viewBox="0 0 500 205" role="img" aria-label="Mean reward over training episodes">' +
    [0, 1, 2, 3, 4]
      .map(
        (i) =>
          '<path d="M42 ' +
          (15 + i * 40) +
          'h450" stroke="#d9dbd1"/><text x="0" y="' +
          (20 + i * 40) +
          '" fill="#40504e" font-size="13">' +
          (hi - ((hi - lo) * i) / 4).toFixed(2) +
          "</text>",
      )
      .join("") +
    Object.entries(curves)
      .map(
        ([k, arr], i) =>
          '<polyline fill="none" stroke-width="2.6" stroke="' +
          colors[i] +
          '" points="' +
          arr
            .map(
              (v, j) =>
                42 +
                (450 * j) / (arr.length - 1) +
                "," +
                (15 + (160 * (hi - v)) / (hi - lo)),
            )
            .join(" ") +
          '"/>',
      )
      .join("") +
    '<text x="42" y="200" fill="#40504e">100</text><text x="492" y="200" text-anchor="end" fill="#40504e">' +
    all.length * 50 +
    " episodes</text></svg>" +
    row('<b class="accent">Q-Learning</b>', '<b class="green">SARSA</b>')
  );
}
function experiments() {
  let d = phases[exp],
    u = d.summary,
    rows =
      group === "All"
        ? u.summary
        : d.by_learner_group.filter((r) => r.group === group);
  let fields = {
    method: "Method",
    success: "Completion",
    initial_mastery: "Initial",
    final_mastery: "Final",
    gain: "Gain",
    reward: "Reward",
    time_used: "Units",
    steps: "Steps",
    correct_rate: "Accuracy",
  };
  return (
    labHeader(u) + trainingPanel() +
    '<div class="duo">' +
    race(rows) +
    panel(
      "Training reward",
      plot(d.curves) +
        "<small>Average cumulative reward per 100 training episodes across all seeds and profiles.</small>",
    ) +
    '</div><div class="sp">' +
    panel(
      group === "All" ? "Evaluation · All learners" : "Evaluation · " + group,
      table(rows, fields) +
        "<small>Completion requires High mastery in all four topics. Mastery gain is final minus initial mastery. The fixed curriculum follows topic order. The rule-based baseline prioritizes low mastery. Results reflect simulator assumptions and cannot establish human learning gains.</small>",
    ) +
    '</div><div class="sp">' +
    panel(
      "Training & validation",
      "<p>Q-Learning uses the best eligible next value. SARSA uses the next action sampled by the exploratory policy. Both use α = 0.18 and γ = 0.96 for " +
        u.episodes_per_seed +
        " episodes per seed.</p>" +
        (exp == 3
          ? "<details><summary>Validation · selected λ = 0.08</summary>" +
            table(d.validation, {
              lambda: "λ",
              success: "Completion",
              gain: "Gain",
              reward: "Reward",
              time_used: "Units",
            }) +
            "</details>"
          : "") +
        "<details><summary>Held-out results by seed</summary>" +
        table(d.per_seed, {
          method: "Method",
          seed: "Seed",
          success: "Completion",
          gain: "Gain",
          reward: "Reward",
          steps: "Steps",
        }) +
        "</details><details><summary>Training time and state coverage</summary>" +
        table(d.training_time, {
          method: "Method",
          seed: "Seed",
          seconds: "Seconds",
          states: "States",
        }) +
        "</details>",
    ) +
    "</div>" +
    lab(d)
  );
}
function render() {
  setHeader();
  $("tools").innerHTML =
    '<button class="square" aria-label="Toggle fullscreen" onclick="toggleScreen()">' +
    icon(document.fullscreenElement ? "Minimize" : "Maximize", 19) +
    '</button><button class="avatar" aria-label="Learner profile" onclick="profileInfo()">' +
    icon("GraduationCap", 21) +
    "</button>";
  const previous = document.querySelector(".scenery");
  const times = previous
    ?.getAnimations({ subtree: true })
    .map((a) => a.currentTime);
  $("main").innerHTML = [workspace, decisions, experiments, project][page]();
  if (previous && page === 0) {
    const replacement = document.querySelector(".scenery");
    previous
      .querySelectorAll("text")
      .forEach(
        (el, i) =>
          (el.textContent =
            replacement.querySelectorAll("text")[i].textContent),
      );
    replacement.replaceWith(previous);
    previous
      .getAnimations({ subtree: true })
      .forEach((a, i) => (a.currentTime = times[i] ?? 0));
  }
  landscape();
}
function profileInfo() {
  popup(
    "Learner profile",
    tag(profile + " · " + mode) +
      TOP.map((t, i) => row(t, LEV[initial[i]] + " → " + LEV[s.m[i]])).join(
        "",
      ) +
      btn("New session", "setup()", "Plus", "primary"),
  );
}
async function toggleScreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    toast("Use the browser fullscreen control.");
  }
}
document.onfullscreenchange = render;
start();
if (location.hash === "#experiments") go(2);
