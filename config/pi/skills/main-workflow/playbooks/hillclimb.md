# Hillclimb

Use only for an explicit metric target and an authorized repeated experiment budget.

1. Record the target metric, baseline, threshold, method, and maximum experiment count or time.
2. Ensure the measurement is repeatable and the correctness gate is executable.
3. Form one falsifiable hypothesis per experiment.
4. Test one candidate at a time in an isolated scope.
5. Record the result in the decision log with method and exact revision.
6. Keep one coherent milestone commit per accepted improvement.
7. Reject candidates that fail correctness, exceed noise, or add unjustified complexity.
8. Stop at the target, budget, or two consecutive inconclusive cycles.

Do not expand the metric or budget silently. Report accepted and rejected experiments, final evidence, and remaining headroom.
