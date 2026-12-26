# Babysit a PR

1. Identify the exact PR, head commit, base branch, required checks, and current review state.
2. Read failed checks once for that head and preserve the logs needed for diagnosis.
3. Reproduce real failures locally with the narrowest relevant command.
4. Repair only in-scope defects and run the affected checks.
5. Evaluate bot and human findings on evidence; record accepted and rejected findings with reasons.
6. Push a coherent update only under the repository delivery policy.
7. Verify CI and review state for the new exact head.
8. Stop at merge-ready, a concrete blocker, or the authorized attempt budget.

Do not rerun CI merely to chase green. A queued or successful command does not prove a merge. Do not merge under this playbook.
