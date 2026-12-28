---
name: principle-test-behavior-not-implementation
description: Apply when writing, changing, or retaining a test.
---

# Test Behavior Not Implementation

Assert what consumers can observe through the real code path.

- Test public behavior, durable state, errors, and owned contracts.
- Prefer unit, integration, or end-to-end checks near the affected seam.
- Avoid mocks and assertions that duplicate the implementation.
- Keep tests when they catch a realistic future regression.
- Remove throwaway checks after proof when they have no durable value.

Do not add a weak test only to satisfy a quota. A useful runtime check is better than a brittle permanent test.
