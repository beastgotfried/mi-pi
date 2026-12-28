---
name: tdd
description: Use a failing behavior test to guide a defect repair or a small behavior change when the test path is cheap and clear.
---

# Test-first behavior repair

1. Discover the repository's actual test command and nearest existing test pattern.
2. Write the smallest test that demonstrates the required behavior.
3. Run it before the production change and confirm it fails for the intended reason.
4. Implement the smallest change that makes it pass.
5. Rerun the focused test and relevant surrounding checks.
6. Refactor only while the behavior stays green.

Skip a new permanent test when it requires excessive infrastructure, brittle mocks, production-only state, or unclear reproduction. Use a focused runtime reproduction instead and explain why.

Do not weaken an assertion to match a wrong implementation. Do not retain a test that only mirrors implementation details or has no realistic regression value.
