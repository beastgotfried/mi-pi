---
name: principle-experience-first
description: Apply to product, interface, error-state, and workflow tradeoffs.
---

# Experience First

Judge the implementation by what the user can understand and do.

- Preserve obvious controls, recovery paths, and meaningful feedback.
- Check empty, error, loading, reverse, and interrupted states where relevant.
- Prefer a simple user model over a convenient internal model.
- Verify on the real interface rather than inferring experience from code.
- Do not hide complexity in user-visible behavior to simplify the implementation.

Technical elegance does not compensate for a confusing or fragile workflow.
