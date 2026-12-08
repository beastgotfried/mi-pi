# Trace forensics

Use for an existing CPU profile, trace, spindump, heap snapshot, or event log.

1. Identify the capture method, target revision, time range, and missing context.
2. Validate that the artifact is complete and matches the reported symptom.
3. Read the dominant stacks, allocations, state transitions, or timing anomalies.
4. Correlate anomalies with exact source positions and ownership boundaries.
5. Test alternative explanations against the artifact rather than visual impression.
6. Record the diagnosis, supporting ranges, limitations, and next discriminating capture.

Do not claim runtime coverage that the artifact does not contain. Do not edit production code under this playbook.
