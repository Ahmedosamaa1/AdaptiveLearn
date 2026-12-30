# AdaptiveLearn

[**Open the live demo**](https://ahmedosamaa1.github.io/AdaptiveLearn/) · [Quick tour](https://ahmedosamaa1.github.io/AdaptiveLearn/#tour) · [Sample classroom](https://ahmedosamaa1.github.io/AdaptiveLearn/#classroom) · [Download full project](https://github.com/Ahmedosamaa1/AdaptiveLearn/archive/refs/heads/main.zip) · [21-second preview](docs/AdaptiveLearn-preview.mp4)

AdaptiveLearn helps a Python beginner decide what to practise next. Answer a question in **Workspace**, select **Why this?**, then use **Decisions** to see how another mastery level would change the recommendation. Try the **Classroom** sample without creating an account.

The public demo runs in the browser. Guest progress stays in browser storage. The sample classroom runs in memory. Shared accounts, classroom records and live model training require the local Python launcher. Research outcomes reflect simulated learners only.

| Student dashboard | Teacher dashboard |
| --- | --- |
| ![Student](docs/images/student.jpg) | ![Teacher](docs/images/teacher.jpg) |
| ![Classroom test](docs/images/classroom.png) | ![Gradebook test](docs/images/gradebook.png) |

All classroom screenshots use test accounts.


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

**What should a Python learner practise next, and why?**

AdaptiveLearn pairs a topic recommendation with a difficulty level. Answer a question, see how the next recommendation changes, then replay the same learner state under two reinforcement learning policies.

[Open the portable app](AdaptiveLearn.html) · [Final report](Phases/Phase%203/Phase_3_Final_Report.pdf) · [Experiment data](Phases/Phase%203/Experimental%20Results) · [Training engine](Phases/Phase%203/Source%20Code/engine.py)

![Mixed learner workspace showing Variables, topic mastery, and agent activity](docs/images/workspace.jpg)

[Original research edition walkthrough · MP4 · 2 min 48 s](https://github.com/Ahmedosamaa1/AdaptiveLearn/raw/refs/heads/main/docs/AdaptiveLearn-Walkthrough.mp4)

| Time | In the app |
| --- | --- |
| 0:00 | Inspect the learner profile and take the eight-question diagnostic |
| 0:34 | Start practice, inspect the recommendation and export a session |
| 0:59 | Replay a different mastery level and explain a past decision |
| 1:19 | Run a Phase 2 simulation with SARSA |
| 1:36 | Compare experiments, train Phase 3 and inspect validation results |
| 2:24 | Launch a newly trained policy and download the final report |

## Follow one answer through the system

Start Phase 3 with the **Mixed** profile and **Q-Learning**. Open **Why this?** to compare Variables / Medium with the best eligible alternative. Then try the first question.

| What the learner sees | What changes |
| --- | --- |
| ![Variables question with 5 selected](docs/images/practice.jpg) | ![Correct answer and immediate reward](docs/images/feedback.jpg) |
| The learner evaluates `x = 8; x -= 3` and answers **5**. | Variables rises from Medium to High. Two study units cost 0.010 in reward, leaving **+0.115** for the step. |
| ![Explanation before answering](docs/images/explanation.jpg) | ![New recommendation after answering](docs/images/next.jpg) |
| Changing only Variables to High in the counterfactual suggests **Conditionals / Hard**. | The real answer also changes recent performance and remaining time. The next recommendation is **Conditionals / Easy**. |

## Why two agents?

The **Learning Path Agent** chooses a topic and the **Practice Agent** sets its difficulty. Each policy has one shared table for the 12 possible topic–difficulty pairs. The agents use the same learner state and reward. They exclude mastered topics, unaffordable tasks and topics with unmet prerequisites.

- Variables at Medium unlocks both Conditionals and Loops. Both must reach Medium to unlock Functions.
- Easy, Medium and Hard cost 1, 2 and 3 units from a budget of 16. The session ends at full mastery or budget exhaustion.
- Q-Learning updates from the best eligible next action. SARSA uses the next action sampled during training. Both choose greedily during evaluation.

![Decision explorer showing different actions from Q-Learning and SARSA on the same learner state](docs/images/decisions.jpg)

## How the policies performed

In Phase 3, each algorithm trained for 8,500 episodes per seed (21, 42, 63). Each method faced 300 held-out simulations per seed. **Completion** means reaching High in all four topics within the budget.

| Method | Completion | Mean mastery gain | Mean return | Mean units used |
| --- | ---: | ---: | ---: | ---: |
| Q-Learning | **80.9%** | **62.1 pp** | **1.046** | **12.20** |
| SARSA | 74.2% | 60.6 pp | 0.990 | 12.37 |
| Rule-based | 60.8% | 58.6 pp | 0.882 | 13.72 |
| Fixed | 59.2% | 54.8 pp | 0.839 | 12.88 |

SARSA led in the [smaller Phase 2 run](Phases/Phase%202/Experimental%20Results/comparison.csv) with 76.7% versus 67.8%. The ranking reversed in Phase 3. Training lengths, seeds and test sets changed together, so this experiment cannot isolate the cause. These results describe the simulator. Measuring learning gains in people would require a separate study.

![Four policies ranked by completion, with training curves](docs/images/experiments.jpg)

[Phase 1 proposal and team](Phases/Phase%201/RL_Phase_1.pdf) · [Phase 2 implementation](Phases/Phase%202/Phase_2_Implementation_Report.pdf) · [Reproduce Phase 3](Phases/Phase%203/Source%20Code/README.md) · [Validation](Phases/Phase%203/Experimental%20Results/validation.csv)

## Run the demo

Extract the complete ZIP before using the local server. Open **AdaptiveLearn.html** in Chrome for the offline demo. The file includes the trained policies, experiment data and three phase reports.

1. Choose **Take diagnostic** for an eight-question placement test or **New session** for a preset profile.
2. Use **Practice** to answer questions or **Simulation** to run a synthetic learner. Phase 2 supports simulation. Phase 3 also supports practice.
3. Switch between Q-Learning and SARSA on the same state. Open **Decisions** to inspect policy evidence or try a counterfactual without changing the session.
4. Compare methods in **Experiments** and download the reports from **Project**. Guest sessions persist in browser storage. Signed-in sessions save to the local database.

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



