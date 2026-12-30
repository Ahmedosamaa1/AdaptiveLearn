# AdaptiveLearn

AdaptiveLearn is a Python tutor that picks the next exercise after each answer. You can see why it chose a topic and difficulty, then change one part of the learner’s profile to see what it would suggest instead.

[**Try AdaptiveLearn online**](https://htmlpreview.github.io/?https://github.com/Ahmedosamaa1/AdaptiveLearn/blob/main/docs/start.html) | [Download the offline demo](https://github.com/Ahmedosamaa1/AdaptiveLearn/raw/refs/heads/main/AdaptiveLearn.html) · [Download the project](https://github.com/Ahmedosamaa1/AdaptiveLearn/archive/refs/heads/main.zip) · [Watch the 21-second preview](https://cdn.jsdelivr.net/gh/Ahmedosamaa1/AdaptiveLearn@adf328d/docs/AdaptiveLearn-preview.mp4)

![The first exercise in a Mixed session, with topic mastery and the remaining study budget](docs/images/workspace.jpg)

## I got it right. Why is the next question easier?

Start a Phase 3 session with the **Mixed** profile and **Q-Learning**. The first question asks what this prints.

```python
x = 8
x -= 3
print(x)
```

| Choose an answer | Check what changed |
| --- | --- |
| ![Selecting 5 in the Variables exercise](docs/images/practice.jpg) | ![Correct answer, with Variables moving from Medium to High](docs/images/feedback.jpg) |

Answer **5** and the tutor moves on to [Conditionals at Easy](docs/images/next.jpg). The difficulty applies to the new topic. You’ve shown you can update a variable, but you haven’t answered a question about an `if` statement yet.

There’s a useful wrinkle here. Before answering, open [Why this?](docs/images/explanation.jpg). If you change only Variables from Medium to High, the same policy picks **Conditionals at Hard**. An actual answer also updates recent performance and uses two of the 16 study units. You can try both cases in the [Decision Explorer](docs/images/decisions.jpg) without changing your session.

## What’s new in the classroom edition

Teachers can now give the same class two kinds of work. For a quick check after a lesson, write a quiz with up to ten questions. For individual practice, assign four adaptive questions and let the tutor choose what each student sees next.

![A teacher’s view of Python Group A with a quiz, adaptive homework and an announcement](docs/images/classroom.png)

Students join by code and can resume an unfinished assignment before the deadline. The last answer submits the attempt. Teachers can review individual answers, leave private feedback and export grades to CSV. Practice summaries are optional and stay separate from assignment scores.

[Student assignments](docs/images/assignments.png) · [Gradebook](docs/images/gradebook.png) · [Teacher dashboard](docs/images/teacher-dashboard.png) · [Mobile view](docs/images/mobile.png)

### Studying on your own

Take the eight-question placement test or start with a sample profile. The study path covers variables, conditionals, loops and functions. Work through 36 practice questions, revisit mistakes in Review, or open Code lab to write Python and check the output.

![A Variables challenge in Code lab with the learner’s code and the expected output](docs/images/code-lab.jpg)

[Student dashboard](docs/images/student.jpg) · [Teacher preview](docs/images/teacher.jpg) · [Original research walkthrough](https://cdn.jsdelivr.net/gh/Ahmedosamaa1/AdaptiveLearn@adf328d/docs/AdaptiveLearn-Walkthrough.mp4)

## Run it locally

[Download the ZIP](https://github.com/Ahmedosamaa1/AdaptiveLearn/archive/refs/heads/main.zip) and extract it first.

- **Solo practice** — Open `AdaptiveLearn.html` in Chrome. Guest progress stays in the browser. Choose **Classroom → Try a sample class** for a temporary demo.
- **Teacher and student accounts** — With Python 3.10 or later, run `Start Classroom.cmd` on Windows or `python web/server.py --classroom`. Open [Classroom](http://127.0.0.1:8765/#classroom) in two browser profiles on the same computer. Create a class in one and join with its code in the other.
- **Training** — Run `python web/server.py` and choose **Experiments → Test & train**. See the [development guide](DEVELOPMENT.md) for storage, tests and build instructions.

Select **Quick tour** in the app to explore the workspace and sample class. The Python server stores accounts and grades locally and only accepts connections from the same computer.

## Why two agents?

The **Learning Path Agent** chooses a topic and the **Practice Agent** sets its difficulty. Each policy has one shared table for the 12 possible topic–difficulty pairs. The agents use the same learner state and reward. They exclude mastered topics, unaffordable tasks and topics with unmet prerequisites.

- Variables at Medium unlocks both Conditionals and Loops. Both must reach Medium to unlock Functions.
- Easy, Medium and Hard cost 1, 2 and 3 units from a budget of 16. The session ends at full mastery or budget exhaustion.
- Q-Learning updates from the best eligible next action. SARSA uses the next action sampled during training. Both choose greedily during evaluation.

![Decision explorer showing different actions from Q-Learning and SARSA on the same learner state](docs/images/decisions.jpg)

## Results from 3,600 simulated sessions

In [Phase 3](Phases/Phase%203/Phase_3_Final_Report.pdf), each algorithm trained for 8,500 episodes per seed (21, 42, 63). Each method faced 300 held-out simulations per seed. [Completion](Phases/Phase%203/Experimental%20Results/comparison.csv) means reaching High in all four topics within the budget.

| Method | Completion | Mean mastery gain | Mean return | Mean units used |
| --- | ---: | ---: | ---: | ---: |
| Q-Learning | **80.9%** | **62.1 pp** | **1.046** | **12.20** |
| SARSA | 74.2% | 60.6 pp | 0.990 | 12.37 |
| Rule-based | 60.8% | 58.6 pp | 0.882 | 13.72 |
| Fixed | 59.2% | 54.8 pp | 0.839 | 12.88 |

SARSA led in the [smaller Phase 2 run](Phases/Phase%202/Experimental%20Results/comparison.csv) with 76.7% versus 67.8%. The ranking reversed in Phase 3. Training lengths, seeds and test sets changed together, so this experiment cannot isolate the cause. These results describe the simulator. Measuring learning gains in people would require a separate study.

![Four policies ranked by completion, with training curves](docs/images/experiments.jpg)

[Phase 1 proposal and team](Phases/Phase%201/RL_Phase_1.pdf) · [Phase 2 implementation](Phases/Phase%202/Phase_2_Implementation_Report.pdf) · [Reproduce Phase 3](Phases/Phase%203/Source%20Code/README.md) · [Validation](Phases/Phase%203/Experimental%20Results/validation.csv)
