---
name: how
description: Explain how a subsystem works from its actual entry points, data flow, state, and callers.
---

# How

1. Identify the exact subsystem and the question the explanation must answer.
2. Find the user-facing entry point, core data shape, state owner, and exit path.
3. Read the main path and only the callers or helpers needed to explain it.
4. Trace one concrete input through the system, including important failure behavior.
5. Verify surprising claims with a focused test, log, or runtime observation when practical.
6. Explain the mechanism in execution order with source positions.

Separate direct observations from interpretation. Do not turn a requested explanation into a redesign or implementation task.
