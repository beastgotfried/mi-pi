---
name: arena
description: Compare up to three independent solutions for the same consequential design or artifact.
---

# Arena

Use only when one immediate implementation could lock in the wrong design.

## Frame

- Define the artifact and three to six concrete evaluation criteria.
- Give every candidate the same task and input.
- Assign a separate worktree or output directory to each writer.
- Use at most three candidates under the standing delegation budget.

## Generate

Use `poteto-agent` for each candidate. Each brief names its exact scope, output path, criteria, and required evidence. Do not allow candidates to edit one another's files.

## Judge

Read every candidate and score it against each criterion. Use `poteto-reviewer`, `poteto-fable-reviewer`, and `poteto-gemini-reviewer` for a diverse panel when the decision justifies the cost. A missing panel response is a coverage gap, not agreement.

## Synthesize

Select the most maintainable correct base. Graft only specific strengths from other candidates under one coherent design. Do not average incompatible models or paste mechanically.

Verify the synthesized artifact through the appropriate feature or defect playbook. Report the base, rejected alternatives, grafts, panel gaps, and verification result.
