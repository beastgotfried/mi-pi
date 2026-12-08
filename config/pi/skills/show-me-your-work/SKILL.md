---
name: show-me-your-work
description: Maintain an auditable decision and verification trail for long, multi-phase, or explicitly autonomous work.
---

# Show your work

Keep a compact decision log for work that another person or later session must audit.

Record each material decision with:

- Timestamp or milestone.
- Goal and current scope.
- Decision and evidence that supports it.
- Changed paths and commit or worktree state.
- Checks run and their exact outcomes.
- Rejected hypotheses and unresolved decisions.
- Next action and stop condition.

Use `pstack_todo` for the live checklist. Store large traces in task-owned files rather than the log. Keep the log local unless the user requests a committed audit trail. Redact credentials and private data.

At handoff, distinguish verified facts, unverified claims, failed attempts, and remaining work. Do not fabricate a decision trail after the fact.
