# Feature

1. State the user outcome, completion checks, and smallest useful behavior.
2. Name the data shape, state owner, inputs, outputs, and failure states.
3. Read existing patterns, callers, tests, and verification commands.
4. Use `../../architect/SKILL.md` for a boundary change and `../../arena/SKILL.md` for a consequential unsettled design.
5. Write focused behavior checks before or beside the smallest implementation slice.
6. Implement through one scoped writer while the parent retains product and architecture authority.
7. Exercise the real feature through the same interface a user consumes.
8. Check errors, empty states, reverse actions, and affected surfaces proportionally to risk.
9. Review the final diff with a fresh reviewer for consequential behavior.
10. Deliver a coherent verified milestone.

Do not add speculative options, compatibility layers, or future extension points. Report the behavior, proof, changed paths, and any surface not covered.
