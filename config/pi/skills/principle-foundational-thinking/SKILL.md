---
name: principle-foundational-thinking
description: Apply before stateful logic, architectural work, or concurrent writes.
---

# Foundational Thinking

Establish the model before the implementation.

- Name the core data types, state transitions, and ownership boundaries.
- Identify what concurrent actors share and who may mutate it.
- Separate foundational contracts from feature-specific behavior.
- Sequence work so later code builds on a verified base.
- Make lifecycle ownership visible at creation, handoff, and cleanup.

Do not hide foundational uncertainty under helper functions. If the model remains unclear, inspect real callers or run a small probe before adding logic.
