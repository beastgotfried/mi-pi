---
name: principle-type-system-discipline
description: Apply when designing types, state unions, signatures, or parsed external data.
---

# Type System Discipline

Use types to express valid behavior and prevent invalid states.

- Model mutually exclusive states as a discriminated union.
- Give important domain identifiers distinct types when confusion is possible.
- Parse unknown external data at the trust boundary.
- Make required ownership and lifecycle fields explicit.
- Let internal code rely on established types instead of repeated defensive checks.

Do not use casts to silence a design problem. A runtime check belongs where untrusted data enters, not throughout valid internal code.
