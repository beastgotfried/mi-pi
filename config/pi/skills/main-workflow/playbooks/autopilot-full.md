# Autopilot full

Use only for an explicit independent PR queue with merge authority and a bounded queue.

1. Record every PR, owner, completion predicate, verification contract, and merge authority.
2. Assign one writer per independent worktree.
3. Build and verify each PR independently with a fresh reviewer.
4. Stop a lane after a failed required gate or unresolved product decision.
5. Merge only a verified current head under the shipping playbook.
6. Rebase or retarget dependents only with explicit authority and a fresh patch check.
7. Report lane verdicts, landed heads, failed lanes, and remaining queue items.

Do not convert a general autonomous request into unlimited merge authority. Independent PRs must not share unreviewed writes.
