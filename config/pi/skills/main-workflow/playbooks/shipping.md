# Shipping

1. Confirm the exact repository, branch, destination, head commit, and merge authority.
2. Require an independent behavior verdict from a reviewer that did not write the change.
3. Confirm the verdict and required CI cover the current head, not an earlier patch.
4. Stop at the first unverified change in a dependent stack.
5. Merge only when the user has explicitly authorized that action and every gate passes.
6. Read back the PR or remote state to distinguish queued, merged, and deployed outcomes.
7. Re-verify dependent changes after their base or patch changes.
8. Report the verified range, verdict source, landed commit, CI result, and remaining delivery steps.

A green build is not a behavior verdict. Auto-merge permission is not proof of a merge. Never merge merely to finish the task.
