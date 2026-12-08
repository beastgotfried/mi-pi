---
name: principle-model-the-domain
description: Apply to stateful logic, repeated conditionals, and unclear lifecycle behavior.
---

# Model the Domain

Represent the domain explicitly rather than scattering assumptions through branches.

- Name states, transitions, entities, and invariants.
- Use a state machine, reducer, registry, table, or typed model when it fits.
- Make invalid states unrepresentable where practical.
- Keep transition ownership in one clear place.
- Test observable transitions and rejected invalid transitions.

Do not introduce a state machine for a trivial flag. Choose the smallest structure that makes the real rules clear.
