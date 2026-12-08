# Provenance

## Primary workflow

The playbooks, principles, and routing policy are derived from Lauren Tan's `pstack`.

- Project: https://github.com/cursor/plugins/tree/main/pstack
- Primary reviewed snapshot: `ab87fbc2134ca71833bfb23e44ac4cb398960053`
- License: MIT, reproduced in `LICENSE`
- Main reference: https://github.com/cursor/plugins/blob/main/pstack/skills/poteto-mode/SKILL.md

The package keeps the engineering ideas but uses Pi-native tools, paths, role configuration, and delivery boundaries. It is not an official Cursor or Lauren Tan distribution.

## Pi-native reference audit

The design also reviewed `kkgogogo17/pi-pstack` at commit `14da130e7aac196d355fa70706b06d5b4d71e095`.

That package was not installed. Its extension registers a second `subagent` tool and requires manual activation. Those behaviors conflict with the existing `pi-subagents` package and this main-profile requirement.

The local extension implements only default-mode prompt guidance and a branch-aware checklist. Delegation stays with the existing `pi-subagents` runtime.

## Local implementation

The agent definitions, default-mode extension, focused tests, playbook adaptations, and documentation live under `config/pi` in `beastgotfried/mi-pi`.

No credentials, session logs, model catalogs, private paths from other developers, or third-party executable installers are included. No third-party Poteto installer, watcher, or autonomous helper executes during validation.

## Authority boundaries

The default profile permits bounded delegation under the operator's standing instructions. It does not grant unlimited autonomous execution, deployment, destructive cleanup, history rewrites, or merge authority.

Upstream model defaults are adapted to locally configured providers. Cursor `-fast` slugs and OpenAI-only fast mode are not used for Claude or Gemini roles.
