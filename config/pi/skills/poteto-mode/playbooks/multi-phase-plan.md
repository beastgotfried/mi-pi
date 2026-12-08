# Multi-phase plan

1. State the final outcome, architecture boundary, and delivery constraints.
2. Divide work into the smallest coherent vertical units.
3. Give every unit an owner, behavior check, dependency, and commit boundary.
4. Identify which units can run independently and which require a verified predecessor.
5. Keep one writer per worktree and isolate shared-state ownership.
6. Verify each unit before dependent work starts.
7. Update the plan from evidence rather than preserving a failed sequence.
8. Deliver through `opening-a-pr.md` or `shipping.md` only after independent acceptance.

Do not create parallel branches for work that shares uncontrolled mutable state. Keep the current phase and next gate visible in the checklist.
