# Autopilot stack

Use for an explicit queue that should become a reviewed stack without automatic merge.

1. Order the changes into small independently verifiable units.
2. Record the base, dependencies, writer scope, and acceptance checks for each unit.
3. Implement and verify the lowest unit first.
4. Commit each accepted unit with a focused message.
5. Verify dependent patches after every base change.
6. Open or update PRs only under the delivery policy.
7. Stop with the complete stack and independent verdicts ready for the user to land.

Do not merge the stack under this playbook. Do not hide a failed lower unit behind a green higher PR.
