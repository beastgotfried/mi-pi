---
name: principle-build-the-lever
description: Apply when nontrivial work needs repeatable execution or proof.
---

# Build the Lever

Create the smallest tool that performs or verifies the repeated work.

- Turn a repeated manual transformation into a reviewable script or generator.
- Make the verification command deterministic and easy to rerun.
- Keep useful diagnostics and source positions in the output.
- Test the tool against known success and failure cases.
- Retain it only when its audit or reuse value justifies maintenance.

Do not build a framework for a one-step task. Direct inspection is better when it is cheaper and equally reliable.
