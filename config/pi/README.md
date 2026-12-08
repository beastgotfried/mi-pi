# Poteto main Pi profile

This package makes the Poteto engineering workflow the default for every substantive Pi task. It does not require a separate profile or a manual skill command.

## Behavior

- Pi selects a playbook from the request.
- `pstack_todo` records the active steps.
- Specialist roles use the configured models and thinking levels.
- The standing policy permits up to three concurrent children and six launches per run.
- One writer owns each checkout or worktree.
- Fresh read-only reviewers handle independent acceptance.
- Real behavior checks are required before a completion claim.

Simple questions still receive direct answers. Autonomous loops, merges, deployments, and history rewrites still require explicit authority.

## Contents

- One automatic `poteto-mode` router.
- Twenty-two task playbooks.
- Twenty-four principle skills.
- Twelve architecture, review, measurement, and handoff skills.
- Five specialist agent definitions.
- One default-mode extension with branch-aware checklists.

The extension does not register another `subagent` tool. Your installed `pi-subagents` package handles delegation.

## Model roles

`settings.fragment.json` contains only the managed `subagents` block.

| Role | Model | Thinking |
|---|---|---|
| `poteto-agent` | `openrouter/anthropic/claude-opus-5.5` | `xhigh` |
| `poteto-reviewer` | `openrouter/anthropic/claude-opus-5.5` | `high` |
| `poteto-fable-reviewer` | `openrouter/anthropic/claude-fable-5.2` | `high` |
| `poteto-gemini-reviewer` | `google/gemini-4-neon` | `xhigh` |
| `poteto-scout` | `openrouter/deepseek/deepseek-v4.1-flash-1017` | `high` |

The ordinary parent model does not change. Provider credentials and model catalogs stay outside this repository.

## Install or update

Run these commands from the repository root. They replace only the managed resources.

```bash
cp config/pi/AGENTS.md ~/.pi/agent/AGENTS.md
mkdir -p ~/.pi/agent/skills ~/.pi/agent/agents ~/.pi/agent/extensions
cp -R config/pi/skills/. ~/.pi/agent/skills/
cp -R config/pi/agents/. ~/.pi/agent/agents/
cp -R config/pi/extensions/poteto-main ~/.pi/agent/extensions/
```

Merge `config/pi/settings.fragment.json` into `~/.pi/agent/settings.json`. Preserve all other settings.

A local merge with `jq` is:

```bash
jq -s '
  def merge($a; $b):
    ($a | keys + ($b | keys) | unique) as $keys |
    reduce $keys[] as $key ({};
      .[$key] =
        if ($a[$key] | type) == "object" and ($b[$key] | type) == "object"
        then merge($a[$key]; $b[$key])
        elif $b[$key] == null then $a[$key]
        else $b[$key]
        end);
  merge(.[0]; .[1])
' ~/.pi/agent/settings.json config/pi/settings.fragment.json > /tmp/mi-pi-settings.json
mv /tmp/mi-pi-settings.json ~/.pi/agent/settings.json
```

This merge preserves unrelated nested roles and settings. It replaces arrays and scalar values from the managed fragment.

Create a timestamped backup before an update. Do not copy `auth.json`, `mcp-auth.json`, `models-store.json`, session files, or cache files into this repository.

Run `/reload` in an existing session. New sessions load the profile automatically. `/poteto-mode status` reports the current state. `/poteto-mode off` disables it for that session. `/poteto-mode on` restores it.

## Validate

Run from the repository root:

```bash
python3 config/validate.py
node --experimental-strip-types --test config/pi/extensions/poteto-main/state.test.ts
npx tsc -p config/pi/tsconfig.json
npm run check
```

`npm run check` needs hydrated ignored model data in a new worktree:

```bash
npm install --ignore-scripts
npm run hydrate:model-data
```

Do not stage `packages/ai/src/providers/data/`. No model request is needed for the focused checks.

## Provenance and limits

See [PROVENANCE.md](PROVENANCE.md). The workflow is derived from Lauren Tan's MIT-licensed `pstack` and adapted for Pi.

This package does not install Cursor cloud workers, automatic deployments, unattended merge loops, or a second subagent runtime. These features need separate review and explicit authority.
