# Eval

1. Name the workflow or prompt change and the behavior it should improve.
2. Choose representative tasks with observable acceptance checks.
3. Keep model, task input, tools, machine conditions, and time budgets consistent where practical.
4. Use separate clean worktrees to prevent earlier solutions from contaminating the comparison.
5. Run baseline and candidate against the same tasks without telling the reviewer which is which.
6. Measure correctness, regressions, unrelated diff size, human repair, elapsed time, and reported cost.
7. Repeat representative tasks before accepting a claimed improvement.
8. Promote only the smallest change with a demonstrated benefit.

Commit count and lines of code are not quality metrics. A single successful demonstration is not a reliable evaluation.
