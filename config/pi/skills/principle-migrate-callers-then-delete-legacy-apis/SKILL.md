---
name: principle-migrate-callers-then-delete-legacy-apis
description: Apply when replacing an internal API with existing callers.
---

# Migrate Callers Then Delete Legacy APIs

Complete the migration as one coherent change.

- Inventory every caller and its expected behavior.
- Introduce the replacement contract with focused checks.
- Migrate callers in verified groups.
- Remove the old implementation, unused parameters, and transition helpers.
- Verify that no caller depends on an accidental legacy behavior.

Keep compatibility only for a named public, stored, deployment, or security contract. Tests alone do not make an obsolete API a required contract.
