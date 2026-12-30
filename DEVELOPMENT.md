# Running and testing AdaptiveLearn

[Project overview](README.md)

## Classroom edition

Run **Start Classroom.cmd** or `python web/server.py --classroom` and open http://127.0.0.1:8765/#classroom. The Python service listens on loopback only. Use two separate browser contexts on this computer for the teacher and student. For a temporary offline example, open Classroom → Try a sample class.

Teachers create named classes, select a cover, publish assignments and announcements, inspect completion and individual answers, leave private feedback and export a CSV gradebook. Students join by code, resume unfinished work before the deadline, post in class discussions and review grades. Membership is separate from voluntary practice summaries. Classwork scores come from the server. Each assignment allows one attempt, and the last answer submits it. Class data refreshes on focus or every 20 seconds when idle. Press Refresh for an immediate update.

Adaptive homework uses the stored Phase 3 Q-Learning table and a four-question task-specific state. Initial levels may come from the student's saved practice profile. A fixed-topic assignment restricts difficulty selection to that topic. Equal scores fall back to mastery level. Full mastery falls back to hard review. Teacher quizzes use 1–10 custom questions, each with three choices. No proctoring or identity verification is provided. Use this for formative practice.

Run `py -B web/tests/test_classroom.py` to check role, deadline and grade isolation. Run `node web/tests/classroom.cjs` to exercise two accounts in Chrome. The class database is external to this package. Back it up with the service stopped.

Use the Research menu to switch between the original four research tabs, the student dashboard and the teacher dashboard. This menu also opens Classroom, Simulator and Training. Switching views keeps the current session.

Extract all files and run **Start AdaptiveLearn.cmd** on Windows or use Python 3.10+ with `python web/server.py`. Open http://127.0.0.1:8765 on the same computer. The server uses the Python standard library. For the portable guest edition open **AdaptiveLearn.html** directly. The offline edition includes Skulpt 1.2.0, both trained policies, reports and all course content.

- **Workspace · Placement · Study path · Practice** cover a diagnostic, bilingual notes, prerequisites and 36 practice items. Mixed is a demo profile. Take placement for a personal starting point.
- **Code lab · Review · Progress** provide four output challenges, retries and the latest 20 archived sessions. Code runs in an isolated browser worker with a time limit. Use trusted personal snippets. Output matching is for practice only.
- **Classroom** stores separate student and teacher accounts. Create a teacher to obtain a code. Students share their latest practice summary by entering that code. Teachers see usernames, totals, levels and timestamps. Practice summaries are self-reported and kept apart from graded assignments. The local SQLite store defaults to %LOCALAPPDATA%/AdaptiveLearn/classes.sqlite on Windows. Override ADAPTIVE_DB for testing. No cloud sync, password recovery or remote access. Sign out on shared computers.
- **Simulator · Decisions · Experiments · Training · Project** retain the research workflow. Evaluation results are synthetic.

Rebuild with `py web/build.py` after editing the source. Browser tests require Chrome and Playwright. Run `node web/tests/academy.cjs` from the project root on Windows. Original research reports and video describe the earlier interface.

## Train locally

On Windows with Python 3.10 or later, double-click **Start AdaptiveLearn.cmd**. On other platforms run `python web/server.py`. Keep the terminal open and use **Experiments → Test & train** in the tab that opens. Close the terminal to stop the local server.

Each run tests the selected engine and trains both algorithms in a temporary directory. The new results apply to new sessions in the current tab. Use **Raw results** to keep them before refreshing.

## Files

| Folder | Contents |
| --- | --- |
| Phases/Phase 1 | Project proposal and team |
| Phases/Phase 2 | Implementation report, simulation policies, Python source and results |
| Phases/Phase 3 | Final report, practice policies, Python source and evaluation |
| web | Current interface, local server, report generator and build scripts |
| web/assets | Offline fonts, icons and licenses |
| web/screenshots | Workspace image for the final report |
| web/tests | Optional browser checks and Python parity test |

Use the top-level HTML for both phases. Choose **New session** to switch between the two policy versions.

## Rebuild and verify

From the project root run `py -B web/build.py` to rebuild the HTML using the current reports and saved policies. The build and local server use only the Python standard library.

Optional browser and PDF tools require Chrome, Node.js and Playwright. Run `npm install --no-save --package-lock=false playwright@1.66.1` in the project root. The Windows checks use the Python launcher.

| Command | Purpose |
| --- | --- |
| node web/tests/checks.cjs | Check action masks, recommendations, counterfactuals and interactions |
| node web/tests/local.cjs | Test both local training runs |
| node web/tests/test.cjs | Capture desktop and mobile layouts |
| node web/tests/motion.cjs | Check animation, pause and independent replay |
| node web/tests/pages.cjs | Check topic buttons and experiment ranking |
| node web/tests/downloads.cjs | Compare each downloaded PDF with its phase file |

To regenerate the reports, close open PDF viewers and run `node web/reports.cjs`. This replaces the three phase PDFs using the site artwork, current desktop screenshot and experiment logs. Rebuild the HTML afterwards to embed them.

## Interpretation

The evaluation uses synthetic learners. Practice uses a small reusable question bank and adds one mastery level per correct answer. The browser simulator uses a fixed ability of 0.98 and its own random generator. The parity check compares decisions on identical states. Individual random episodes can differ from Python.

## Live training
Open Experiments from the local launcher. Test & train streams Python events from the engine tests, Phase 3 validation, training and evaluation. Episode counters advance after each completed seed for each algorithm. Evaluation counts all four methods. The charts retain the previous data until the response completes. Open Execution log for the per-seed record, then Use trained policies to start a new Mixed simulation with a returned seed-21 table. Export a previous session before replacing it.

## Interactive scenes

The balloon follows the current mastery score, the target reflects the latest practice answer and the train advances with simulated spending. The teacher view shows a hillside school at dusk. A survey plane marks the placement screen. Use the pause button to stop animations. Inspect actions in Decisions, step through Study path examples, select a recent answer in Progress, and scrub checkpoints under Training. Run node web/tests/expedition.cjs for the motion and layout checks.
