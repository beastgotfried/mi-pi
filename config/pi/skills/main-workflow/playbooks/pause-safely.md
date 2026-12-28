# Pause safely

1. Stop new implementation work at the next safe tool boundary.
2. Let active task-owned tool calls finish when safe; do not kill unrelated or T3 processes.
3. Record changed paths, diff state, commits, remote state, checks, and active child run IDs.
4. Preserve incomplete work in place unless the user explicitly requests another checkpoint method.
5. Record the goal, verified facts, failed hypotheses, unresolved decisions, and next action.
6. Stop only task-owned background work when requested and confirm its final state.
7. Leave a short resumable handoff with exact paths and commands.

Do not stash, reset, delete, or compact away evidence merely to create a clean pause. A handoff must not claim unverified work is complete.
