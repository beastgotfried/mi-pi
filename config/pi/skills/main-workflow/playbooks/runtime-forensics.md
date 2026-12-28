# Runtime forensics

Use for a live leak, CPU spin, hang, glitch, or lifecycle fault. The deliverable is a diagnosis.

1. Record the exact symptom, affected process, owner, and safe observation method.
2. Capture bounded live evidence without modifying or stopping the target.
3. Correlate timestamps with application events, resource use, and relevant source paths.
4. Rank hypotheses and add temporary instrumentation only inside an authorized test scope.
5. Confirm the first incorrect lifecycle transition with repeatable evidence.
6. Preserve useful traces outside live session storage and redact secrets.

Do not kill a process by name or mutate live T3 state for diagnosis. Return the mechanism, evidence, confidence, and the smallest next experiment. Do not implement a repair under this playbook.
