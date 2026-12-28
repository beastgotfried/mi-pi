---
name: no-comments
description: Review changed comments before commit and remove narration that does not preserve a necessary constraint.
---

# Comment review

Inspect only comments affected by the current diff.

Remove comments that:

- Narrate the next line or test phase.
- Repeat a function or variable name.
- Describe obvious mechanics.
- Claim a constraint that code or types should enforce.
- Refer to temporary agent reasoning rather than the code's contract.

Keep a short comment when it explains a non-obvious reason, race, lifecycle, compatibility requirement, or formerly buggy invariant. Convert a mechanical rule into a type, assertion, lint rule, or test when possible.

Do not strip useful documentation or impose a blanket comment ban. Review the resulting diff for accuracy.
