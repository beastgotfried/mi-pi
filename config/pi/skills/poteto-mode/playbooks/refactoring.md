# Refactoring

1. State the behavior that must remain unchanged and the structural problem.
2. Capture existing behavior with focused tests or a repeatable baseline.
3. Identify callers, public contracts, data ownership, and hidden coupling.
4. Prefer deletion, inline single-use wrappers, and smaller state scope over new abstraction.
5. Migrate in small behavior-preserving steps with checks after each step.
6. Delete the obsolete path after all callers move unless compatibility is an explicit contract.
7. Compare the final behavior and diff against the baseline.
8. Review for accidental scope growth and reader load.

Do not mix unrelated feature work into the refactor. Report the structural improvement, behavior evidence, and any intentionally retained contract.
