---
name: principle-boundary-discipline
description: Apply to validation, transport, adapters, errors, and external input.
---

# Boundary Discipline

Keep uncertainty at system boundaries.

- Validate wire input, files, environment values, and user-controlled data at entry.
- Convert external data into clear internal types once.
- Keep business logic free of transport and framework concerns.
- Preserve useful error causes without exposing secrets.
- Confirm cleanup and ownership at process, session, socket, and file boundaries.

Do not add redundant runtime checks for invariants that internal types already guarantee.
