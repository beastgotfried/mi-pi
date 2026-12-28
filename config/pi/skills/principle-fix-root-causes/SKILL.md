---
name: principle-fix-root-causes
description: Apply to debugging, recurring failures, and defensive workaround proposals.
---

# Fix Root Causes

Trace the symptom to the first incorrect state or broken contract.

- Reproduce the reported behavior on the affected surface.
- Rank falsifiable hypotheses and test them with runtime evidence.
- Follow bad data or state back to its origin.
- Repair the mechanism that creates the invalid state.
- Remove changes motivated by disproved hypotheses.

A guard is valid only when the handled state is legitimate. Do not hide an invariant violation behind retries, defaults, or extra fallback paths.
