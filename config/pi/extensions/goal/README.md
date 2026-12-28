# Pi `/goal`

`/goal` keeps one objective active in the current Pi session branch. Pi continues the agent at safe lifecycle boundaries until a stop condition occurs. The implementation works with every Pi model. It does not require Codex Persistent mode.

## Configuration

The profile’s `settings.json` explicitly includes `extensions/goal/index.ts`. Auto-discovery and this entry resolve to one extension instance.

## Commands

```text
/goal <objective>
/goal --budget 100000 <objective with a token limit>
/goal
/goal status
/goal pause
/goal resume
/goal clear
/goal budget 100000
/goal budget none
```

A new objective starts immediately. An objective can also follow the current run as a queued message.

`/goal` shows the current objective, lifecycle state, token usage, and continuation count. Only one goal can exist on a session branch. Clear that goal before starting another goal.

## Stop conditions

- `update_goal` marks the objective `complete` after an evidence audit.
- `update_goal` marks the objective `blocked` after three consecutive turns with the same genuine blocker.
- `/goal pause` stops automatic continuation. `/goal resume` restarts it.
- `/goal clear` removes the objective from the active session branch.
- An interruption pauses an active goal.
- A provider error blocks an active goal.
- Token exhaustion marks the goal `budget_limited` and requests one wrap-up response.
- A tool-free continuation defers the next automatic turn. Use `/goal resume` to continue.

A deferred goal remains active. It is not complete or blocked.

## State and accounting

Pi stores goal snapshots as `goal-state` custom entries on the active session branch. The latest valid snapshot controls restoration. A clear entry prevents an older goal from returning.

An active, non-deferred goal resumes when its session opens. A paused, blocked, complete, budget-limited, or deferred goal waits for `/goal resume` where applicable.

Token usage includes uncached input, output, and cache writes. Cache reads do not consume the goal budget.

## Source

The behavior adapts the model-independent Codex Goals workflow from:

- Codex `rust-v0.178.0`, commit `1009efd55b938f3e7c7e04d2ca19e4e54b2d389d`
- `codex-rs/ext/goal`
- [Using Goals in Codex](https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex.md)

The newest Codex Persistent mode has different model requirements. This extension uses the earlier goal-loop behavior instead.

## Verification

```bash
node --test config/pi/extensions/goal/state.test.ts
```

Reload Pi after installation or changes:

```text
/reload
```
