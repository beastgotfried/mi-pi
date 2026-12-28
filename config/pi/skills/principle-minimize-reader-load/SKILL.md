---
name: principle-minimize-reader-load
description: Apply when code is difficult to trace, review, or modify safely.
---

# Minimize Reader Load

Make the important behavior easy to reconstruct.

- Reduce hidden state and the number of files a reader must hold in memory.
- Inline one-caller wrappers that add no useful contract.
- Narrow mutable scope and name ownership explicitly.
- Keep related decisions near the data they affect.
- Use clear domain names instead of comments that compensate for confusion.

Do not split every small function into a new file. Cohesion matters more than arbitrary size limits.
