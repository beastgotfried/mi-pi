---
name: principle-separate-before-serializing-shared-state
description: Apply when agents, processes, or tasks can write the same resource.
---

# Separate Before Serializing Shared State

Remove uncontrolled sharing before adding coordination.

- Assign one writer to each checkout, file, branch, key, or resource.
- Use separate worktrees or output paths for independent candidates.
- Keep reviewers read-only by default.
- Record process and session ownership before any lifecycle action.
- Introduce locks only when separation is impossible and the invariant is clear.

Parallel execution does not prove isolation. Verify that tool configuration, environment, and generated files do not reintroduce shared writes.
