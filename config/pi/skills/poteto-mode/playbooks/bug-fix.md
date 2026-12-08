# Bug fix

1. State the observed defect, expected behavior, affected surface, and smallest reproduction.
2. Run the reproduction on that surface before editing production code.
3. Rank falsifiable hypotheses and test them against runtime evidence.
4. Identify the first incorrect state or broken contract that explains the defect.
5. Choose the smallest repair and read `../../architect/SKILL.md` when it crosses a boundary.
6. Add a focused failing behavior test first when it has a reasonable cost.
7. Implement through one scoped `poteto-agent` or directly when delegation adds no value.
8. Verify the original reproduction now passes and run relevant regression checks.
9. Use a fresh `poteto-reviewer` for consequential behavior or shared-state changes.
10. Commit only the justified changes and follow the repository delivery policy.

Do not ship a guard for an impossible internal state. Remove a hypothesis-driven change when its evidence fails. A green test suite without the original reproduction is insufficient.

Report the root cause, repair, failing-before evidence, passing-after evidence, and remaining gaps.
