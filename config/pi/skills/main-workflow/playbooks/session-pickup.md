# Session pickup

1. Identify the exact prior session, branch, worktree, and current live processes without modifying them.
2. Read the latest user goal, handoff, changed paths, commit state, and unresolved errors.
3. Reconcile that record with `git status`, current files, remote heads, and running checks.
4. Mark each claimed step as verified, stale, unverified, or contradicted.
5. Preserve all existing sessions and unrelated work.
6. Resume from the last verified state with the appropriate playbook.
7. Report any mismatch before changing files or launching new work.

Do not trust a prior completion claim without current evidence. Do not resume an autonomous loop until its authority and budget are reconfirmed.
