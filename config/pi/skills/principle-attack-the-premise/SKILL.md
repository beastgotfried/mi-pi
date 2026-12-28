---
name: principle-attack-the-premise
description: Apply when repeated repairs fail under the same assumption.
---

# Attack the Premise

Write down the shared assumption after two related approaches fail.

- Identify what every failed attempt assumed about input, environment, ownership, or protocol.
- Build the smallest direct test of that assumption.
- Inspect actual payloads, runtime state, paths, and process identity.
- Change the model when evidence disproves it instead of adding another repair on top.
- Record the falsified premise to prevent its return.

Do not keep tuning implementation details while the underlying diagnosis remains unproven.
