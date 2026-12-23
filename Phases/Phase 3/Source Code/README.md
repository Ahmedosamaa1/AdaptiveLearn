# AdaptiveLearn · Phase 3

Open [AdaptiveLearn](../../../AdaptiveLearn.html) from the extracted project. Choose **New session → Policy version → 3**. Choose practice, simulation or the eight-question diagnostic.

## Reproduce the experiment

From this directory, use Python 3.10 or newer. On Windows replace python with py if needed.

```text
python -B -m unittest -v test_engine
python -B experiment.py --phase 3 --out results
```

The engine and training script use the standard library. The new results directory keeps your run separate from the supplied measurements in [Experimental Results](../Experimental%20Results). Timing varies by machine.

To regenerate charts for your own run, install requirements-optional.txt and run `python generate_charts.py --phase 3 --results results`.

The shared browser policy is in [web/policy.js](../../../web/policy.js). For browser checks and offline build instructions, see the [project README](../../../README.md).
