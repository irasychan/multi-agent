# Decision Ledger

Decisions awaiting vindication. After 5 green rounds, approvers gain +1 HP. If test goes red, approvers lose -2 HP and dissenters gain +1 HP.

| Round | Decision | Approvers | Dissenters | Status | Rounds Remaining |
|-------|----------|-----------|------------|--------|------------------|
| 001 | Stack: array-backed with private fields, peek() throws on empty | Pragmatist, Architect | Skeptic (Concern) | Pending | 3 |
| 002 | Retry: pure function with exponential backoff, sync throws handled by JS semantics | Pragmatist, Architect | Skeptic (Concern) | Pending | 4 |
| 003 | Game engine: createGame() composes Stack + retry with UI-agnostic API and defensive history snapshot | Pragmatist | Skeptic (Concern), Architect (Concern) | Pending | 5 |
