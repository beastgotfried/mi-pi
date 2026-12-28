---
name: principle-laziness-protocol
description: Apply when sizing a change, refactoring, or considering another abstraction.
---

# Laziness Protocol

Prefer the smallest complete change that satisfies the current contract.

- Remove obsolete code before adding another path.
- Inline a single-use wrapper when it does not clarify a boundary.
- Do not add a manager, option, fallback, or abstraction for a hypothetical future.
- Reuse an existing project mechanism before inventing one.
- Measure simplicity by reader effort and behavior, not line count alone.

A smaller change is not automatically correct. Keep necessary invariants and checks. Do not sacrifice a required behavior to make the diff smaller.
