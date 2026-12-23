# AdaptiveLearn · Phase 2

Open [AdaptiveLearn](../../../AdaptiveLearn.html) from the extracted project. Choose **New session → Policy version → 2**. Select Simulation for the Phase 2 policies.

## Reproduce the experiment

From this directory, use Python 3.10 or newer. On Windows replace python with py if needed.

```text
python -B -m unittest -v test_engine
python -B experiment.py --phase 2 --out results
```

The engine and training script use the standard library. The new results directory keeps your run separate from the supplied measurements in [Experimental Results](../Experimental%20Results). Timing varies by machine.

To regenerate charts for your own run, install requirements-optional.txt and run `python generate_charts.py --phase 2 --results results`.

The shared browser policy is in [web/policy.js](../../../web/policy.js). For browser checks and offline build instructions, see the [project README](../../../README.md).
