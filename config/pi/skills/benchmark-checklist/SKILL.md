---
name: benchmark-checklist
description: Validate a performance, cost, latency, throughput, or evaluation number before reporting or acting on it.
---

# Benchmark checklist

Before trusting a number, record:

- Baseline and candidate revisions.
- Hardware, operating system, runtime, provider, and relevant configuration.
- Exact input, workload, and measured operation.
- Warmup, sample count, ordering, and cache state.
- Timing or counting method and units.
- Variance, repeats, and obvious noise sources.
- Limiting resource and excluded setup or transport costs.
- Correctness checks for both versions.

Use the same method for baseline and candidate. Prefer end-to-end measurements for user claims. State when a microbenchmark does not establish an application improvement.

Do not report a precise percentage from unstable single runs. Report missing controls and remaining uncertainty.
