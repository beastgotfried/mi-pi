---
name: architect
description: Design a change that crosses a function, module, process, service, or data boundary.
---

# Architect

1. Name the data shape, callers, ownership boundary, and observable contract.
2. Read the nearest sibling implementations and their tests before proposing a new pattern.
3. Identify invalid states, failure behavior, lifecycle ownership, and migration constraints.
4. Compare the smallest suitable existing pattern with any genuinely different alternative.
5. Use `../arena/SKILL.md` only when a consequential choice cannot be settled from evidence.
6. Write a short implementation sequence with a behavior check for each step.

The result must answer:

- What data crosses the boundary?
- Who owns creation, mutation, and cleanup?
- Which states are valid?
- Which public behavior must remain stable?
- What proves the new boundary works?

Do not add a new abstraction when a small change to an existing one is clearer. Do not preserve compatibility without a named contract.
