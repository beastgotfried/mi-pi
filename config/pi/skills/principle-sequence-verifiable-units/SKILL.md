---
name: principle-sequence-verifiable-units
description: Apply to multi-step changes, migrations, stacks, and repeated edits.
---

# Sequence Verifiable Units

Divide work into small units that each establish a verified fact.

- Give every unit a behavior check and a clear dependency.
- Place a failing regression check before its repair when practical.
- Verify one unit before dependent work starts.
- Keep each milestone commit coherent and reviewable.
- Reorder later units when evidence invalidates the original plan.

Do not accumulate a large unverified patch and test only at the end. Independence matters more than the number of commits.
