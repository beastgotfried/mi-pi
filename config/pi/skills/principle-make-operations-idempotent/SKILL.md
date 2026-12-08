---
name: principle-make-operations-idempotent
description: Apply to retries, setup, lifecycle operations, migrations, and scheduled work.
---

# Make Operations Idempotent

Repeated execution must converge on the same correct state.

- Identify the desired end state instead of repeating side effects blindly.
- Check current state before creation, mutation, installation, or delivery.
- Preserve unique operation identity across retries.
- Make partial progress observable and safe to resume.
- Test a second run and a retry after a simulated interruption.

Idempotence does not justify repeating an external write whose first result is unknown. Read back the result before retrying.
