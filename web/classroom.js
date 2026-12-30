// Classwork has its own state and never overwrites the learner's practice trace.
let roomCode = "",
  roomTab = "Classwork",
  roomPreview = false,
  roomBusy = false;
const roomTabs = ["Classwork", "Discussion", "Grades", "People"];
const roomIcons = [
  "ClipboardCheck",
  "AudioLines",
  "ChartNoAxesCombined",
  "GraduationCap",
];
const dateLabel = (t) =>
  new Date(t * 1000).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    year: "numeric",
  });
const roomNow = () => Math.floor(Date.now() / 1000);
const sampleRoom = {
  title: "Python fundamentals",
  description:
    "Practice the building blocks of Python. This interactive sample stays in the current tab.",
  code: "PREVIEW",
  cover: 1,
  count: 0,
  teacher: "Preview",
  students: [],
  shared: [],
  posts: [],
  tasks: [
    {
      id: 0,
      title: "Warm-up · Variables",
      topic: 0,
      kind: "Quiz",
      size: 2,
      due: roomNow() + 86400 * 7,
      grades: [],
    },
  ],
};
const sampleQs = [
  {
    prompt: "What does this code print?",
    snippet: "x = 4\nx += 3\nprint(x)",
    options: ["4", "7", "43"],
    key: 1,
    topic: 0,
    difficulty: 0,
  },
  {
    prompt: "Choose the correct output.",
    snippet: "x = 3\ny = x\nx = 8\nprint(y)",
    options: ["3", "8", "11"],
    key: 0,
    topic: 0,
    difficulty: 1,
  },
];
function roomReset() {
  roomPreview = false;
  roomCode = account.rooms?.[0]?.code || "";
  roomTab = "Classwork";
  syncRoster();
}
function currentRoom() {
  return roomPreview
    ? sampleRoom
    : account.rooms?.find((r) => r.code === roomCode) || account.rooms?.[0];
}
function syncRoster() {
  if (account.code && currentRoom()) account.roster = currentRoom().shared;
}
function roomGoto(code, tab = "Classwork") {
  roomCode = code;
  roomTab = tab;
  syncRoster();
  go(12);
}

function welcomeRoom() {
  const connect = localToken
    ? groupButtons(
        btn(
          "Sign in",
          "$('signArea').scrollIntoView({behavior:paused?'instant':'smooth'});document.querySelector('#signArea input').focus()",
          "LockKeyhole",
          "primary",
        ),
        btn(
          "Try a sample class",
          "roomPreview=true;roomGoto(sampleRoom.code)",
          "Play",
        ),
      )
    : groupButtons(
        btn(
          "Try a sample class",
          "roomPreview=true;roomGoto(sampleRoom.code)",
          "Play",
          "primary",
        ),
        btn("Full classroom setup", "connectInfo()", "LockKeyhole"),
      );
  return (
    band(
      "Classroom",
      localToken
        ? "Join a class, turn in your work and see feedback from your teacher."
        : "Explore a sample class or open the local server for accounts, shared assignments and grades.",
      connect,
      3,
    ) +
    (localToken
      ? '<div id="signArea">' +
        paired(
          panel("Sign in", authForm(false)),
          panel("Create account", authForm(true)),
        ) +
        "</div>"
      : '<div class="featureGrid">' +
        [
          [
            "ClipboardCheck",
            "Assignments",
            "Resume a quiz after each answer. Check deadlines before you start.",
          ],
          [
            "Cpu",
            "Adaptive practice",
            "The next question responds to your answers and the remaining study budget.",
          ],
          [
            "ChartNoAxesCombined",
            "Teacher reports",
            "See class results by topic and export a gradebook.",
          ],
        ]
          .map(
            ([ic, t, b], i) =>
              "<article>" +
              tile(ic, i) +
              "<h2>" +
              t +
              "</h2><p>" +
              b +
              "</p></article>",
          )
          .join("") +
        "</div>")
  );
}
function connectInfo() {
  popup(
    "Connect your classroom",
    '<p>Extract the full project and run <b>Start Classroom.cmd</b>. Keep its window open. Open the classroom from the Research menu in the new tab.</p><p>Students and teachers must use the same local server. Sample work is separate from accounts.</p><a href="https://github.com/Ahmedosamaa1/AdaptiveLearn/archive/refs/heads/main.zip">Download the full project</a><a href="http://127.0.0.1:8765/#classroom" rel="noopener" target="_blank">Open running server ↗</a>',
  );
}
function classroom() {
  if (!account.name && !roomPreview) return welcomeRoom();
  const r = currentRoom(),
    teacher = !!account.code;
  const top = roomPreview
    ? groupButtons(
        tag("Sample · not saved"),
        btn(
          "Exit sample",
          "roomPreview=false;roomTab=roomTabs[0];render()",
          "X",
        ),
      )
    : groupButtons(
        btn("Refresh", "refreshClass()", "RotateCcw"),
        btn("Sign out", "signOut()", "LockKeyhole", "flat"),
      );
  const tools = roomPreview
    ? ""
    : teacher
      ? btn("New class", "editRoom(true)", "Plus", "dark")
      : btn("Join class", "joinRoom()", "Plus", "dark");
  const header =
    '<div class="roomTop">' +
    row("<h1>Classroom</h1>", groupButtons(tools, top)) +
    "</div>";
  if (!r)
    return (
      header +
      band(
        "Join your class",
        "Ask your teacher for their class code. Your individual practice stays private until you share it.",
        btn("Enter class code", "joinRoom()", "GraduationCap", "primary"),
      ) +
      sharePanel()
    );
  const selector =
    !roomPreview && account.rooms.length > 1
      ? '<select aria-label="Switch class" onchange="roomGoto(this.value)">' +
        account.rooms
          .map(
            (x) =>
              '<option value="' +
              x.code +
              '" ' +
              (x.code === r.code ? "selected" : "") +
              ">" +
              esc(x.title) +
              "</option>",
          )
          .join("") +
        "</select>"
      : "";
  const actions = teacher
    ? groupButtons(
        btn("Assign work", "assignRoom()", "Plus", "primary"),
        btn("Edit class", "editRoom(false)", "Settings2"),
      )
    : groupButtons(
        btn("Study path", "go(5)", "Route"),
        btn("Practice", "go(6)", "Play", "primary"),
      );
  const cover = band(
    esc(r.title),
    esc(
      r.description ||
        "Read the latest class updates, check your assignments and review results.",
    ),
    actions,
    r.cover,
  );
  const bar =
    '<div class="roomBar">' +
    groupButtons(
      tag(teacher ? "Teacher" : roomPreview ? "Sample student" : "Student"),
      "<b>" + esc(roomPreview ? "Preview" : account.name) + "</b>",
      selector,
    ) +
    groupButtons(
      "<small>Teacher · " + esc(r.teacher) + "</small>",
      teacher
        ? btn("Code · " + r.code, "copyCode()", "ClipboardCheck", "flat")
        : "",
    ) +
    "</div>";
  const tabs =
    '<div class="roomTabs">' +
    roomTabs
      .map((t, i) =>
        btn(
          t,
          "roomTab=roomTabs[" + i + "];render()",
          roomIcons[i],
          t === roomTab ? "current" : "",
        ),
      )
      .join("") +
    "</div>";
  const body =
    roomTab === "Classwork"
      ? classTasks(r)
      : roomTab === "Discussion"
        ? discussion(r)
        : roomTab === "People"
          ? people(r)
          : gradeBook(r);
  const next = r.tasks.find(
    (t) =>
      t.due > roomNow() &&
      !t.mine?.finished &&
      (!teacher || !r.count || t.grades.length < r.count),
  );
  const aside =
    panel(
      "Coming up",
      next
        ? '<h3 dir="auto">' +
            esc(next.title) +
            "</h3><p>" +
            dateLabel(next.due) +
            " · " +
            next.size +
            (next.size === 1 ? " question</p>" : " questions</p>") +
            btn(
              "View work",
              account.code
                ? "roomTab=roomTabs[2];render()"
                : "openWork(" + next.id + ")",
              "ChevronRight",
            )
        : "<p>No pending deadlines.</p>",
    ) +
    panel(
      "Latest announcement",
      latestPost(r) +
        btn("Discussion", "roomTab=roomTabs[1];render()", "AudioLines", "flat"),
    );
  return (
    header +
    bar +
    cover +
    tabs +
    '<div class="roomLayout"><div>' +
    body +
    '</div><div class="roomAside">' +
    aside +
    "</div></div>" +
    (teacher ? legacySummaries(r) : roomPreview ? "" : sharePanel())
  );
}
function sharePanel() {
  return (
    '<div class="sp academy">' +
    panel(
      "Share current results",
      mode === "Practice" && history.length
        ? '<p>Optional. Send your username, practice totals, levels and submission time to the teacher for this code. This replaces your previous summary.</p><form onsubmit="shareRun(event)"><input name="code" required value="' +
            (currentRoom()?.code || "") +
            '" placeholder="Class code" aria-label="Class code" maxlength="10"><button>Share results</button></form>'
        : "<p>Answer a practice question before sharing. Simulation results are excluded.</p>" +
            linkPage(6),
    ) +
    "</div>"
  );
}
function legacySummaries(r) {
  return r.shared.length
    ? '<div class="sp">' +
        panel(
          "Shared practice · self-reported",
          r.shared
            .map(
              (x) =>
                "<details><summary>" +
                esc(x.learner) +
                " · " +
                x.correct +
                " / " +
                x.attempts +
                " correct · " +
                esc(x.submitted) +
                " UTC</summary>" +
                skillRows(JSON.parse(x.levels)) +
                "</details>",
            )
            .join(""),
        ) +
        "</div>"
    : "";
}
function taskLabel(t) {
  return t.mine?.finished
    ? "Graded"
    : t.due <= roomNow()
      ? "Closed"
      : t.mine
        ? "Resume"
        : "Start";
}
function classTasks(r) {
  return panel(
    "Assignments",
    r.tasks.length
      ? r.tasks
          .slice()
          .sort((a, b) => Number(a.due < roomNow()) - Number(b.due < roomNow()))
          .map((t, i) => {
            const status = taskLabel(t);
            return (
              '<article class="taskRow">' +
              tile(t.kind === "Quiz" ? "FileText" : "Cpu", i % 4) +
              "<div><small>" +
              t.kind +
              " · " +
              (TOP[t.topic] || "Mixed topics") +
              " · " +
              t.size +
              (t.size === 1 ? " question" : " questions") +
              '</small><h3 dir="auto">' +
              esc(t.title) +
              "</h3><p>Due " +
              dateLabel(t.due) +
              "</p></div>" +
              (account.code
                ? btn(
                    t.grades.length + " / " + r.count + " graded",
                    "roomTab=roomTabs[2];render()",
                    "ChartNoAxesCombined",
                  )
                : status === "Closed"
                  ? tag("Closed")
                  : btn(
                      status === "Graded"
                        ? (t.mine.feedback ? "Feedback · " : "Review ") +
                            t.mine.score +
                            "/" +
                            t.size
                        : status,
                      "openWork(" + t.id + ")",
                      "ArrowRight",
                      status === "Graded" ? "" : "primary",
                    )) +
              "</article>"
            );
          })
          .join("")
      : "<p>No assignments yet. " +
          (account.code
            ? "Create a quiz or let the tutor choose four questions per learner."
            : "Your teacher’s assignments will appear here.") +
          "</p>",
    tag(r.tasks.length + " total"),
  );
}
function latestPost(r) {
  const post = r.posts.find((x) => x.author === r.teacher);
  return post
    ? '<p class="message" dir="auto">' +
        esc(post.body) +
        "</p><small>" +
        dateLabel(post.created) +
        "</small>"
    : "<p>No announcements yet.</p>";
}
function discussion(r) {
  return panel(
    "Class discussion",
    (roomPreview
      ? "<p>Posting is available in connected classes.</p>"
      : '<form class="roomForm" onsubmit="sendRoom(event,\'post\')"><textarea name="body" dir="auto" required maxlength="800" placeholder="Write to everyone in this class" aria-label="Message"></textarea><button class="dark">' +
        (account.code ? "Publish announcement" : "Post to class") +
        "</button></form>") +
      r.posts
        .map(
          (m) =>
            '<article class="post">' +
            row(
              "<b>" + esc(m.author) + "</b>",
              m.author === r.teacher ? tag("Announcement") : "",
            ) +
            '<p class="message" dir="auto">' +
            esc(m.body) +
            "</p><small>" +
            dateLabel(m.created) +
            "</small></article>",
        )
        .join(""),
  );
}
function people(r) {
  return panel(
    "Class members",
    row(esc(r.teacher), tag("Teacher")) +
      (account.code
        ? r.students
            .map((n, i) =>
              btn(esc(n), "studentCard(" + i + ")", "GraduationCap", "choice"),
            )
            .join("") || "<p>Give students the class code to join.</p>"
        : "<p>Student names and individual results are visible to the teacher only. Class discussion posts include your username.</p>"),
    tag(r.count + " students"),
  );
}
function studentCard(i) {
  const r = currentRoom(),
    n = r.students[i],
    work = r.tasks.map((t) => [t, t.grades.find((g) => g.learner === n)]);
  popup(
    esc(n),
    work
      .map(([t, g]) =>
        row(
          "<b>" + esc(t.title) + "</b>",
          g ? tag(g.score + " / " + t.size) : "Not submitted",
        ),
      )
      .join("") + advice(work.flatMap(([, g]) => g?.log || [])),
  );
}
function advice(log) {
  if (!log.length) return "<p>No graded answers yet.</p>";
  const stats = TOP.map((t, i) => ({
    t,
    i,
    n: log.filter((q) => q.topic === i).length,
    wrong: log.filter((q) => q.topic === i && !q.correct).length,
  })).filter((x) => x.n);
  const worst = stats.slice().sort((a, b) => b.wrong - a.wrong)[0];
  return (
    stats.map((x) => row(x.t, tag(x.n - x.wrong + " / " + x.n))).join("") +
    (worst?.wrong
      ? '<div class="inset"><b>Revisit ' +
        worst.t +
        "</b><p>" +
        lessons[worst.i] +
        "</p>" +
        btn(
          account.code ? "Assign follow-up" : "Open lesson",
          account.code
            ? "assignRoom(" + worst.i + ")"
            : "lesson(" + worst.i + ")",
          "BookOpen",
        ) +
        "</div>"
      : "<p>All submitted answers were correct.</p>")
  );
}
function gradeBook(r) {
  const log = r.tasks.flatMap((t) =>
    account.code ? t.grades.flatMap((g) => g.log) : t.mine?.log || [],
  );
  return (
    panel(
      "Gradebook",
      r.tasks
        .map(
          (t) =>
            '<article class="gradeRow"><h3 dir="auto">' +
            esc(t.title) +
            "</h3>" +
            (account.code
              ? t.grades
                  .map((g, j) =>
                    btn(
                      esc(g.learner) + " · " + g.score + " / " + t.size,
                      "gradedWork(" + t.id + "," + j + ")",
                      "ClipboardCheck",
                      "choice",
                    ),
                  )
                  .join("") || "<p>No submissions yet.</p>"
              : t.mine?.finished
                ? btn(
                    "Review · " + t.mine.score + " / " + t.size,
                    "gradedWork(" + t.id + ")",
                    "ClipboardCheck",
                  )
                : "<p>" + taskLabel(t) + "</p>") +
            "</article>",
        )
        .join("") || "<p>No work assigned.</p>",
      account.code ? btn("Export CSV", "exportGrades()", "Download") : "",
    ) +
    '<div class="sp">' +
    panel("Topic breakdown", advice(log)) +
    "</div>"
  );
}
function exportGrades() {
  const r = currentRoom(),
    rows = [["Student", "Assignment", "Score", "Total", "Submitted UTC"]];
  r.students.forEach((n) =>
    r.tasks.forEach((t) => {
      const g = t.grades.find((x) => x.learner === n);
      rows.push([
        n,
        t.title,
        g?.score ?? "",
        t.size,
        g ? new Date(g.finished * 1000).toISOString() : "",
      ]);
    }),
  );
  const quote = (v) =>
    '"' +
    String(v)
      .replace(/^[=+@\-\t\r]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  download(
    "\ufeff" + rows.map((row) => row.map(quote).join(",")).join("\r\n"),
    "grades.csv",
    "text/csv;charset=utf-8",
  );
}
function roomForm(action, fields, label) {
  return (
    '<form class="roomForm" onsubmit="sendRoom(event,\'' +
    action +
    "')\">" +
    fields +
    '<p role="alert" class="roomError"></p><button class="primary">' +
    label +
    "</button></form>"
  );
}
function editRoom(create) {
  const r = create ? null : currentRoom();
  popup(
    create ? "New class" : "Edit class",
    roomForm(
      create ? "create" : "edit",
      '<label>Class name<input name="title" dir="auto" required maxlength="60" placeholder="Python · Group A"></label><label>Description<textarea name="description" dir="auto" maxlength="240"></textarea></label><label>Cover scene<select name="cover">' +
        ["Mountain school", "Balloon valley", "Survey flight", "Alpine railway"]
          .map((x, i) => '<option value="' + i + '">' + x + "</option>")
          .join("") +
        "</select></label>",
      create ? "Create class" : "Save changes",
    ),
  );
  if (r) {
    const f = $("modal").querySelector("form").elements;
    f.title.value = r.title;
    f.description.value = r.description;
    f.cover.value = r.cover;
  }
}
function joinRoom() {
  popup(
    "Join class",
    roomForm(
      "join",
      '<label>Class code<input name="code" maxlength="10" minlength="10" required autocomplete="off"></label><p>Your teacher can see your username and graded classwork. Individual practice is shared separately.</p>',
      "Join class",
    ),
  );
}
async function copyCode() {
  const code = currentRoom().code;
  try {
    await navigator.clipboard.writeText(code);
    toast("Class code copied.");
  } catch {
    popup("Class code", "<code>" + code + "</code>");
  }
}
function assignRoom(topic = -1) {
  const due = new Date(Date.now() + 7 * 86400000);
  due.setMinutes(due.getMinutes() - due.getTimezoneOffset());
  popup(
    "Assign work",
    roomForm(
      "assign",
      '<label>Assignment name<input name="title" required dir="auto" maxlength="90"></label><label>Format<select name="kind" onchange="assignmentType(this)"><option value="Adaptive">Adaptive homework · 4 questions</option><option value="Quiz">Teacher quiz</option></select></label><label>Topic<select name="topic">' +
        ["Mixed · Q-Learning", ...TOP]
          .map(
            (t, i) =>
              '<option value="' +
              (i - 1) +
              '" ' +
              (topic === i - 1 ? "selected" : "") +
              ">" +
              t +
              "</option>",
          )
          .join("") +
        '</select></label><label>Due · local time<input name="due" required type="datetime-local" value="' +
        due.toISOString().slice(0, 16) +
        '"></label><div id="quizFields" hidden><div id="questionList"></div><button type="button" onclick="addQuestion()">Add question</button></div><p id="taskHint">Mixed uses the Phase 3 policy to choose topics and difficulty. A fixed topic uses scores for that topic. Each student gets one graded attempt.</p>',
      "Publish to class",
    ),
  );
}
function assignmentType(el) {
  const fixed = el.value === "Quiz",
    sel = el.form.elements.topic;
  sel.options[0].disabled = fixed;
  if (fixed && sel.value === "-1") sel.value = "0";
  $("quizFields").hidden = !fixed;
  $("taskHint").hidden = fixed;
  if (fixed && !$("questionList").children.length) addQuestion();
  $("quizFields")
    .querySelectorAll("input,textarea,select")
    .forEach((x) => (x.disabled = !fixed));
}
function addQuestion() {
  if ($("questionList").children.length >= 10)
    return toast("Up to ten questions per quiz.");
  $("questionList").insertAdjacentHTML(
    "beforeend",
    '<fieldset><legend>Question</legend><textarea placeholder="Question text" required dir="auto" maxlength="500" aria-label="Question text"></textarea>' +
      ["A", "B", "C"]
        .map(
          (a) =>
            '<input required placeholder="Option ' +
            a +
            '" aria-label="Option ' +
            a +
            '" dir="auto" maxlength="120">',
        )
        .join("") +
      '<label>Correct option<select><option>A</option><option>B</option><option>C</option></select></label><button class="flat" type="button" onclick="if(this.closest(\'fieldset\').parentNode.children.length>1)this.closest(\'fieldset\').remove()">Remove question</button></fieldset>',
  );
}
async function roomRequest(path, payload = {}) {
  const user = account;
  const data = await request(path, { code: roomCode, ...payload });
  if (account !== user) throw Error("Account changed.");
  account.rooms = data.rooms;
  roomCode = data.code || roomCode;
  syncRoster();
}
async function sendRoom(event, path) {
  event.preventDefault();
  if (roomBusy) return;
  const form = event.target,
    p = Object.fromEntries(new FormData(form));
  if (path === "create" || path === "edit") p.cover = +p.cover;
  if (path === "assign") {
    p.due = Math.floor(new Date(p.due).getTime() / 1000);
    p.topic = +p.topic;
    if (p.kind === "Quiz")
      p.questions = Array.from(form.querySelectorAll("fieldset"), (fs) => {
        const options = fs.querySelectorAll("input");
        return {
          prompt: fs.querySelector("textarea").value,
          key: fs.querySelector("select").selectedIndex,
          opt0: options[0].value,
          opt1: options[1].value,
          opt2: options[2].value,
        };
      });
  }
  const submit = event.submitter;
  roomBusy = true;
  if (submit) submit.disabled = true;
  try {
    await queue;
    await roomRequest(path, p);
    if (path !== "post") roomTab = "Classwork";
    closeBox();
    go(12);
    toast(
      {
        assign: "Published to class.",
        join: "Class joined.",
        create: "Class created.",
        edit: "Class updated.",
        post: "Posted.",
      }[path],
    );
  } catch (e) {
    const error = form.querySelector(".roomError");
    if (error) error.textContent = e.message;
    else toast(e.message);
  } finally {
    roomBusy = false;
    if (submit) submit.disabled = false;
  }
}
function findTask(id) {
  return currentRoom().tasks.find((t) => t.id === id);
}
async function openWork(id) {
  const t = findTask(id);
  if (t.mine?.finished) return gradedWork(id);
  if (t.mine) return drawQuestion(t);
  popup(
    esc(t.title),
    "<p>" +
      t.size +
      (t.size === 1 ? " question · Due " : " questions · Due ") +
      dateLabel(t.due) +
      "</p><p>One attempt. Each confirmed answer is saved immediately. The final answer submits your work automatically." +
      (roomPreview
        ? " This sample stays in this tab."
        : " Your teacher can review the submitted answers and score.") +
      "</p>" +
      btn("Start assignment", "workStep(" + id + ")", "Play", "primary"),
  );
}
function drawQuestion(t) {
  const m = t.mine,
    q = m.question;
  popup(
    "Question " + (m.index + 1) + " of " + t.size,
    '<div class="quizbar">' +
      Array.from(
        { length: t.size },
        (_, i) => '<i class="' + (i <= m.index ? "on" : "") + '"></i>',
      ).join("") +
      "</div>" +
      row(
        tag(TOP[q.topic]),
        tag(q.difficulty == null ? "Quiz" : DIF[q.difficulty]),
      ) +
      '<h3 class="message" dir="auto">' +
      esc(q.prompt) +
      "</h3>" +
      (q.snippet ? "<pre>" + esc(q.snippet) + "</pre>" : "") +
      '<form class="roomForm" onsubmit="event.preventDefault();workStep(' +
      t.id +
      "," +
      m.index +
      ',Number(this.elements.pick.value))">' +
      q.options
        .map(
          (o, i) =>
            '<label class="pick"><input type="radio" name="pick" required value="' +
            i +
            '"><span dir="auto">' +
            esc(o) +
            "</span></label>",
        )
        .join("") +
      '<p class="roomError" role="alert"></p><button class="primary">' +
      (m.index + 1 === t.size ? "Submit assignment" : "Save & continue") +
      "</button></form>",
  );
}
async function workStep(id, index, answer) {
  if (roomBusy) return;
  roomBusy = true;
  try {
    if (roomPreview) {
      const t = findTask(id),
        i = index === undefined ? 0 : index + 1;
      if (index === undefined) t.log = [];
      else {
        const q = sampleQs[index];
        t.log.push({ ...q, correct: q.key === answer, answer });
      }
      t.mine =
        i === t.size
          ? {
              finished: roomNow(),
              score: t.log.filter((q) => q.correct).length,
              log: t.log,
            }
          : { index: i, question: sampleQs[i] };
    } else {
      await queue;
      await roomRequest(index === undefined ? "begin" : "answer", {
        id,
        index,
        answer,
      });
    }
    if (page !== 12 || !$("modal").open) return;
    const t = findTask(id);
    render();
    if (t.mine.finished) gradedWork(id);
    else drawQuestion(t);
  } catch (e) {
    const msg = $("modal").querySelector(".roomError");
    if (msg) msg.textContent = e.message;
    else popup("Assignment", "<p>" + esc(e.message) + "</p>");
  } finally {
    roomBusy = false;
  }
}
function gradedWork(id, j) {
  const t = findTask(id),
    g = j == null ? t.mine : t.grades[j];
  popup(
    esc(t.title),
    row(
      "<h3>" + esc(g.learner || "Your result") + "</h3>",
      tag(g.score + " / " + t.size),
    ) +
      "<small>" +
      dateLabel(g.finished) +
      "</small>" +
      g.log
        .map(
          (q, i) =>
            "<details><summary>" +
            (q.correct ? "✓" : "×") +
            " " +
            (i + 1) +
            " · " +
            TOP[q.topic] +
            '</summary><p class="message" dir="auto">' +
            esc(q.prompt) +
            "</p>" +
            (q.snippet ? "<pre>" + esc(q.snippet) + "</pre>" : "") +
            "<p>Answer · " +
            esc(q.options[q.answer]) +
            "<br>Correct · " +
            esc(q.options[q.key]) +
            "</p></details>",
        )
        .join("") +
      advice(g.log) +
      (account.code
        ? '<form class="roomForm" onsubmit="saveNote(event,' +
          id +
          "," +
          j +
          ')"><label>Private feedback for ' +
          esc(g.learner) +
          '<textarea dir="auto" required name="body" maxlength="800">' +
          esc(g.feedback || "") +
          '</textarea></label><p role="alert" class="roomError"></p><button class="primary">Save feedback</button></form>'
        : g.feedback
          ? '<div class="inset"><b>Teacher feedback</b><p class="message" dir="auto">' +
            esc(g.feedback) +
            "</p></div>"
          : ""),
  );
}
function classSummary() {
  const rooms = account.rooms || [];
  if (!account.name) return "";
  const work = rooms.flatMap((r) => r.tasks.map((t) => ({ ...t, room: r })));
  const pending = work
    .filter((t) => t.due > roomNow() && !t.mine?.finished)
    .sort((a, b) => a.due - b.due);
  const byTeacher = !!account.code;
  const list = byTeacher
    ? rooms.map((r) => ({
        label: r.title,
        detail: r.count + " students · " + r.tasks.length + " assignments",
        room: r,
      }))
    : pending.map((t) => ({
        label: t.title,
        detail: t.room.title + " · " + dateLabel(t.due),
        room: t.room,
      }));
  return (
    '<div class="sp">' +
    panel(
      byTeacher ? "My classes" : "Upcoming assignments",
      list
        .slice(0, 6)
        .map(
          (x) =>
            '<button class="roomLink" onclick="roomGoto(\'' +
            x.room.code +
            "')\"><span><b>" +
            esc(x.label) +
            "</b><small>" +
            esc(x.detail) +
            "</small></span>" +
            icon("ChevronRight") +
            "</button>",
        )
        .join("") || "<p>No upcoming work.</p>",
      linkPage(12),
    ) +
    "</div>"
  );
}
async function saveNote(e, id, j) {
  e.preventDefault();
  const form = e.target,
    learner = findTask(id).grades[j].learner;
  try {
    await roomRequest("feedback", {
      id,
      learner,
      body: form.elements.body.value,
    });
    closeBox();
    render();
    toast("Feedback saved for " + learner);
  } catch (err) {
    form.querySelector(".roomError").textContent = err.message;
  }
}
let dailyGoal = 4;
function weekView() {
  const unique = new Map();
  for (const run of practiceRuns())
    for (const h of run.history) if (h.answeredAt) unique.set(h.answeredAt, h);
  const dates = Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - 6 + i);
    return day;
  });
  const values = dates.map((d) =>
    Array.from(unique.values()).filter(
      (h) => new Date(h.answeredAt).toDateString() === d.toDateString(),
    ),
  );
  const max = Math.max(dailyGoal, ...values.map((x) => x.length));
  const xp = values.flat().reduce((sum, h) => sum + (h.correct ? 10 : 3), 0);
  return (
    '<div class="weekView"><div><small>LAST 7 DAYS</small><h2>' +
    xp +
    " XP this week</h2><p>Today · " +
    values[6].length +
    " / " +
    dailyGoal +
    ' practice answers</p><label>Daily goal <select aria-label="Daily goal" onchange="dailyGoal=+this.value;checkpoint();render()">' +
    options([2, 4, 6, 8], dailyGoal) +
    '</select></label><p>10 XP per correct answer, 3 XP per retry needed. Based on dated answers in saved practice sessions.</p></div><div class="weekBars">' +
    values
      .map(
        (v, i) =>
          "<div><b>" +
          v.length +
          '</b><span><i style="height:' +
          (100 * v.length) / max +
          "%;background:" +
          (v.length >= dailyGoal ? "#ff8c51" : "#81d6ba") +
          '"></i></span><small>' +
          dates[i].toLocaleDateString("en-GB", { weekday: "short" }) +
          "</small></div>",
      )
      .join("") +
    "</div></div>"
  );
}
let classSyncing = false;
async function updateClassView() {
  if (
    !account.name ||
    ![12, 13, 14].includes(page) ||
    roomBusy ||
    classSyncing ||
    document.hidden ||
    $("modal").open
  )
    return;
  const user = account,
    previous = roomCode,
    view = page;
  classSyncing = true;
  try {
    const data = await request("rooms");
    if (
      account !== user ||
      view !== page ||
      roomCode !== previous ||
      roomBusy ||
      $("modal").open ||
      !data.rooms
    )
      return;
    if (JSON.stringify(account.rooms) === JSON.stringify(data.rooms)) return;
    if (
      document.querySelector(
        "#main input:focus,#main textarea:focus,#main select:focus",
      ) ||
      Array.from(document.querySelectorAll("#main textarea")).some(
        (el) => el.value,
      )
    )
      return;
    account.rooms = data.rooms;
    syncRoster();
    render();
  } catch {
  } finally {
    classSyncing = false;
  }
}
window.addEventListener("focus", updateClassView);
setInterval(updateClassView, 20000);
function teachingReport() {
  const r = currentRoom();
  if (!account.code || !r || !r.tasks.length) return "";
  const graded = r.tasks.flatMap((t) => t.grades);
  const answers = graded.flatMap((g) => g.log);
  const missing = r.students
    .map((n, i) => ({
      n,
      i,
      count: r.tasks.filter(
        (t) => t.due <= roomNow() && !t.grades.some((g) => g.learner === n),
      ).length,
    }))
    .filter((x) => x.count);
  return paired(
    panel(
      "Graded classwork",
      row("Submitted", tag(graded.length + " / " + r.count * r.tasks.length)) +
        row(
          "Correct answers",
          tag(
            answers.length
              ? pct(answers.filter((q) => q.correct).length / answers.length)
              : "—",
          ),
        ) +
        btn(
          "Open gradebook",
          "roomGoto(roomCode,'Grades')",
          "ChartNoAxesCombined",
          "dark",
        ) +
        (missing.length
          ? "<h3>Past due</h3>" +
            missing
              .map((x) =>
                btn(
                  esc(x.n) + " · " + x.count + " missing",
                  "studentCard(" + x.i + ")",
                  "Clock3",
                ),
              )
              .join("")
          : "<p>No overdue submissions.</p>"),
    ),
    panel("Review plan", advice(answers)),
  );
}

function guidedTour() {
  const items = [
    [
      0,
      "Answer a question",
      "Start practice, then see how your next exercise changes.",
      "Play",
    ],
    [
      1,
      "Explore a decision",
      "Change a mastery level and inspect 12 topic and difficulty scores.",
      "Workflow",
    ],
    [
      7,
      "Run Python",
      "Edit the example and check its output in your browser.",
      "CodeXml",
    ],
    [
      12,
      "Try a sample class",
      "Complete a two-question quiz and review the feedback.",
      "GraduationCap",
    ],
    [
      2,
      "Compare policies",
      "Explore four methods across 3,600 simulated evaluations.",
      "ChartNoAxesCombined",
    ],
  ];
  popup(
    "Explore AdaptiveLearn",
    "<p>Python beginners often know which answers they missed but need help choosing what to practise next.</p>" +
      items
        .map(
          ([i, title, detail, ic]) =>
            '<button class="tourRow" onclick="closeBox();go(' +
            i +
            ')">' +
            icon(ic, 21) +
            "<span><b>" +
            title +
            "</b><small>" +
            detail +
            "</small></span></button>",
        )
        .join("") +
      '<small>Practice uses your answers. Research results use synthetic learners. Shared accounts require the local server.</small><a href="https://github.com/Ahmedosamaa1/AdaptiveLearn" target="_blank" rel="noopener">Source code and setup guide ↗</a>',
  );
}
function sampleReport() {
  const g = sampleRoom.tasks[0].mine;
  const content = g?.finished
    ? "<p>Sample quiz · your answers in this tab</p>" +
      row("Score", tag(g.score + " / 2")) +
      advice(g.log)
    : "<p>Illustrative class report · sample data</p>" +
      row("Submitted", tag("3 / 4")) +
      advice([
        { topic: 0, correct: true },
        { topic: 0, correct: true },
        { topic: 0, correct: true },
        { topic: 2, correct: false },
        { topic: 2, correct: false },
        { topic: 2, correct: true },
      ]);
  popup(
    "Class report",
    content +
      btn(
        "Try sample quiz",
        "closeBox();roomPreview=true;roomGoto(sampleRoom.code)",
        "Play",
        "primary",
      ),
  );
}
