---
name: principle-redesign-from-first-principles
description: Apply when a new requirement exposes a poor fit in an existing design.
---

# Redesign from First Principles

Re-evaluate the intended architecture instead of extending an accidental one.

- Start from current behavior, constraints, and ownership rather than legacy structure.
- Describe the design you would choose without the obsolete path.
- Compare that target with the smallest safe migration from the current state.
- Preserve only contracts that users or other systems actually require.
- Reject compatibility layers that exist only to avoid a decided migration.

Do not rewrite for novelty. Use the redesign only when it reduces real mismatch or removes a recurring workaround.
