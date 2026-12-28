# Provenance

## Primary workflow

The playbooks, principles, and routing policy are derived from Lauren Tan's `pstack`.

- Project: https://github.com/cursor/plugins/tree/main/pstack
- Primary reviewed snapshot: `ab87fbc2134ca71833bfb23e44ac4cb398960053`
- License: MIT, reproduced in `LICENSE`
- Main reference: https://github.com/cursor/plugins/tree/ab87fbc2134ca71833bfb23e44ac4cb398960053/pstack

The package keeps the engineering ideas but uses Pi-native tools, paths, role configuration, and delivery boundaries. It is not an official Cursor or Lauren Tan distribution.

## Pi-native reference audit

The design also reviewed `kkgogogo17/pi-pstack` at commit `14da130e7aac196d355fa70706b06d5b4d71e095`.

That package was not installed. Its extension registers a second `subagent` tool and requires manual activation. Those behaviors conflict with the existing `pi-subagents` package and this main-profile requirement.

The workflow extension supplies prompt guidance and a branch-aware checklist. The `pi-subagents` package handles delegation.

## Local implementation

The agent definitions, default-mode extension, focused tests, playbook adaptations, and documentation live under `config/pi` in `beastgotfried/mi-pi`.

The [goal extension](extensions/goal/README.md) documents its Codex reference. The researcher definition adapts the MIT-licensed agent from [pi-subagents](https://www.npmjs.com/package/pi-subagents/v/0.90.0). See [agents/LICENSE](agents/LICENSE).

The [skill manifest](../skills.lock.json) lists the third-party source revisions, checksums and selected directories. Each upstream project retains its own license. The installer reads only the selected skill directories. It does not execute archive scripts or import personal project data.

## Authority boundaries

The default profile permits bounded delegation under the operator's standing instructions. It does not grant unlimited autonomous execution, deployment, destructive cleanup, history rewrites, or merge authority.

Upstream model defaults are adapted to locally configured providers. Cursor `-fast` slugs and OpenAI-only fast mode are not used for Claude or Gemini roles.
