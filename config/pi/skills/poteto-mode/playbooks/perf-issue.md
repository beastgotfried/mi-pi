# Performance issue

1. Name the user-visible latency, throughput, memory, or cost problem.
2. Record a repeatable baseline with input, environment, sample count, and measurement method.
3. Profile the actual path and identify the limiting resource.
4. Rank hypotheses by expected effect and test the cheapest discriminating measurement first.
5. Change one significant variable with the smallest correct implementation.
6. Measure again with the same method and check correctness.
7. Keep the change only when the effect exceeds noise and justifies its complexity.
8. Read `../../benchmark-checklist/SKILL.md` before reporting a number.
9. Run focused behavior checks and independent review for risky optimizations.

Report baseline, candidate, variance or repeat evidence, limiting resource, and correctness checks. Do not equate a microbenchmark improvement with end-to-end improvement.
