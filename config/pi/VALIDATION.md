# Validation

## Passed

- Resource validator finds 37 skills, 22 playbooks, 24 principles, and five agents.
- Five extension state tests pass.
- `npx tsc -p config/pi/tsconfig.json` passes.
- Pi loads the extension without errors in an isolated agent directory.
- Pi discovers `poteto-mode` and the workflow skills.
- `/poteto-mode off` and `/poteto-mode on` work without a provider call.
- The nested settings merge preserves unrelated roles and scalar settings.
- Local `AGENTS.md`, `settings.json` managed values, skills, agents, and extension files match this package.
- `git diff --check` passes.
- `npm run check` completes successfully after ignored model data hydration.

The full repository check reports two existing lint infos in unrelated Chord example files. Those files remain unchanged.

## Test boundaries

No model request or paid token was used. No live subagent was launched. Role assignments were validated statically. Live model resolution and task-routing quality still need a normal user task after `/reload`.

The `/subagents-models` probe could not run in the isolated agent directory because that directory had no provider credentials. This did not send a provider request.

`npm install --ignore-scripts` reported one low and four high dependency findings. No automatic dependency repair or lockfile change was applied. This task does not modify the upstream dependency tree.

## Local backup

The pre-installation files are stored at:

```text
~/.pi/agent/backups/poteto-main-20261208T144000Z/
```

The backup contains only `AGENTS.md` and `settings.json`. Existing sessions were not modified or stopped.
