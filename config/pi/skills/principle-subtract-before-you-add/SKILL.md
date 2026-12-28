---
name: principle-subtract-before-you-add
description: Apply before a refactor, migration, rewrite, or new abstraction.
---

# Subtract Before You Add

Make the base smaller before extending it.

- Find dead paths, duplicate behavior, obsolete flags, and unused state.
- Confirm through callers and behavior checks that removal is safe.
- Delete the obsolete mechanism before adding its replacement when practical.
- Add only the capability still required after subtraction.
- Keep the final diff focused on the requested outcome.

Do not remove intentional behavior merely because its purpose is not immediately obvious. Establish the contract first.
