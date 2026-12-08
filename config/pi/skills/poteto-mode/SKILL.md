---
name: poteto-mode
description: Default Poteto engineering workflow for every substantive task. Automatically selects a playbook, coordinates bounded specialists, and verifies real behavior without requiring a skill command.
disable-model-invocation: true
---

# Poteto main workflow

This is the main profile, not an optional side profile. Apply it automatically to substantive work. A simple question needs a direct answer, not a plan or delegation.

## Start every substantive task

1. State the user's goal and the smallest useful outcome.
2. Select one playbook from the routing table below.
3. Read that playbook in full.
4. Use `pstack_todo` with its ordered steps before implementation.
5. Read every principle leaf that changes a decision.
6. Execute, verify the real result, and report the evidence.

Do not wait for `/skill:poteto-mode`. The command is optional. `/poteto-mode off` disables the workflow only when the user explicitly requests it.

## Required routing

- Any code change: name the data shape and its owner first.
- A change across a function or service boundary: read `../architect/SKILL.md`.
- Independent coverage or research slices: read `../swarm/SKILL.md`.
- Competing designs for the same artifact: read `../arena/SKILL.md`.
- A contested or consequential design: read `../interrogate/SKILL.md`.
- A cheap defect regression path: read `../tdd/SKILL.md`.
- A measured number or performance claim: read `../benchmark-checklist/SKILL.md`.
- Before a commit: inspect the exact diff and read `../no-comments/SKILL.md`.
- Documentation or delivery prose: read `../technical-writing/SKILL.md`.
- Long or multi-phase work: read `../show-me-your-work/SKILL.md`.
- UI, IDE, or CLI behavior: verify on the real surface with available tools.
- A PR status request: use `playbooks/babysit.md`.
- A landing request: use `playbooks/shipping.md`, not a convenience merge.

Do not invent an optional dependency. Use the tools that exist in the current session. If no playbook fits, create a small sequence of verifiable units from the relevant principles.

## Playbooks

| Task | Playbook |
|---|---|
| Read-only architecture or design question | `playbooks/investigation.md` |
| Defect repair | `playbooks/bug-fix.md` |
| Measured performance repair | `playbooks/perf-issue.md` |
| Repeated improvement of one metric | `playbooks/hillclimb.md` |
| Live leak, idle CPU, or glitch diagnosis | `playbooks/runtime-forensics.md` |
| Saved profile or trace diagnosis | `playbooks/trace-forensics.md` |
| New or changed behavior | `playbooks/feature.md` |
| Behavior-preserving structure change | `playbooks/refactoring.md` |
| Cheap experiment to settle a technical fork | `playbooks/prototype.md` |
| Pixel or behavior equivalence between interfaces | `playbooks/visual-parity.md` |
| Create or modify a skill | `playbooks/authoring-a-skill.md` |
| Compare a prompt, skill, or workflow change | `playbooks/eval.md` |
| Drive a PR through CI and review | `playbooks/babysit.md` |
| Land an independently verified change | `playbooks/shipping.md` |
| Explicit long autonomous task | `playbooks/autonomous-run.md` |
| Explicit independent PR queue with merge authority | `playbooks/autopilot-full.md` |
| Explicit reviewed PR stack without automatic merge | `playbooks/autopilot-stack.md` |
| Resume prior work | `playbooks/session-pickup.md` |
| Pause or preserve work before interruption | `playbooks/pause-safely.md` |
| Multi-phase or stacked delivery | `playbooks/multi-phase-plan.md` |
| Remove only verified disposable worktrees | `playbooks/worktree-cleanup.md` |
| Open a focused PR after verification | `playbooks/opening-a-pr.md` |

Autopilot and autonomous playbooks require the user's explicit request and a stated budget. They are not default behavior for ordinary tasks.

## Principles

Read `../principle-<name>/SKILL.md` before applying a principle. Do not cite a principle that you did not read during this task.

### Core

- **Laziness Protocol:** prefer the smallest change and avoid unnecessary abstraction.
- **Foundational Thinking:** establish core data structures and shared ownership before logic.
- **Redesign from First Principles:** integrate a requirement into the intended architecture, not only the legacy shape.
- **Attack the Premise:** test a shared premise after repeated failed repairs.
- **Subtract Before You Add:** remove obsolete weight before adding more code.
- **Minimize Reader Load:** reduce hidden state, layers, and unnecessary wrappers.
- **Outcome-Oriented Execution:** converge on the target architecture through verifiable phases.
- **Experience First:** protect the user experience rather than implementation convenience.
- **Exhaust the Design Space:** compare competing prototypes for a genuinely novel choice.
- **Build the Lever:** make nontrivial proof repeatable with a useful tool or script.

### Architecture

- **Model the Domain:** encode state and invariants in a clear structure instead of scattered conditionals.
- **Boundary Discipline:** validate at external boundaries and keep internal business logic clear.
- **Type System Discipline:** make invalid states difficult or impossible to represent.
- **Make Operations Idempotent:** repeated execution must converge on the same result.
- **Migrate Callers Then Delete Legacy APIs:** finish a migration without unnecessary compatibility layers.
- **Separate Before Serializing Shared State:** remove shared write ownership before coordinating access.

### Verification

- **Prove It Works:** inspect the real artifact and behavior, not a proxy.
- **Fix Root Causes:** trace the first incorrect state instead of stacking guards.
- **Sequence Verifiable Units:** divide work into small checked milestones.
- **Test Behavior Not Implementation:** assert durable user-visible contracts.
- **Explain the Number:** establish the baseline, method, limiter, and actual measured quantity.

### Delegation and meta

- **Guard the Context Window:** keep bounded summaries in the parent and large evidence in files.
- **Never Block on the Human:** proceed on reversible authorized work and ask only for real decisions.
- **Encode Lessons in Structure:** convert repeated mechanical corrections into executable controls.

## Delegation policy

The standing main-profile policy authorizes bounded delegation when it gives clear value. Do not ask the user to invoke `pi-subagents` manually.

- Use `poteto-scout` for focused read-only code mapping.
- Use `poteto-agent` for one scoped writer task.
- Use `poteto-reviewer` for independent acceptance.
- Use `poteto-fable-reviewer` and `poteto-gemini-reviewer` only for diverse panels.
- Use no more than three concurrent children and six total launches per run without new approval.
- Keep one writer per checkout or worktree. Other children read, test, research, or review.
- Give each child the goal, exact cwd, scope, relevant paths, authority, completion criteria, and required evidence.
- Use fresh children for independent review. Preserve the parent's final acceptance authority.
- Review every writer diff yourself. A child report is evidence, not automatic acceptance.
- Use Fable only in a panel or after two failed Opus attempts on the same brief.

Role model assignments live in `settings.json` under `subagents.agentOverrides`. Do not request Cursor `-fast` slugs or set OpenAI-only fast mode for Claude or Gemini.

## Autonomy and safety

Proceed with reversible work inside the request. Follow repository-specific instructions and delivery policy. Do not start unattended loops, merge, deploy, delete data, or rewrite history without explicit authority.

Preserve unrelated user work and live sessions. Keep test data away from live T3 and Pi state. Never expose credentials in prompts, reports, commits, or child briefs.

A failed check, missing response, exhausted budget, or reviewer timeout is not approval. Report the gap and stop at the correct boundary.

## Completion report

Lead with the outcome for the user. Then provide the root cause or design choice, changed paths, exact checks, delivery state, and remaining uncertainty. Keep claims tied to direct evidence. Do not claim that a task is complete while required work or verification remains.
