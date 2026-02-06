# Consensus System Quick Start

## Starting a Round

### 1. Write the Failing Test

Create a test that fails. Put it in `tests/`. Example:

```javascript
// tests/example.test.js
test('user can login with valid credentials', () => {
  const result = login('user@example.com', 'password123');
  expect(result.success).toBe(true);
  expect(result.token).toBeDefined();
});
```

Run it, confirm it fails.

### 2. Create the Trigger

```bash
# Update round number in state.json (round.current++)
# Create round directory if needed
```

Write `.consensus/rounds/round-001/trigger.md`:

```markdown
# Round 001: User Login

## Failing Test
\`\`\`javascript
test('user can login with valid credentials', () => {
  const result = login('user@example.com', 'password123');
  expect(result.success).toBe(true);
  expect(result.token).toBeDefined();
});
\`\`\`

## Context
We need basic authentication. No login function exists yet.

## Constraints
- Timeline: None
- Dependencies: None
- Prior attempts: None

## Phase
- [ ] Positions submitted
- [ ] Discussion complete
- [ ] Resolution reached
```

### 3. Spawn Agents for Positions

In Claude Code, send ONE message with THREE Task calls:

```
I need to spawn three agents in parallel to submit positions for Round 001.

[Task 1: Pragmatist - see SPAWN_TEMPLATES.md]
[Task 2: Skeptic - see SPAWN_TEMPLATES.md]
[Task 3: Architect - see SPAWN_TEMPLATES.md]
```

### 4. Check Consensus

Read all three position files. Check action levels:

| Scenario | Next Step |
|----------|-----------|
| All Accept/Concern | → Consensus! Go to Resolution |
| Any Objection | → Discussion phase |
| Any Block/Veto | → Discussion phase (may restart) |

### 5. Discussion (If Needed)

Spawn agents again with discussion prompts. They can now see each other's positions.

Repeat until:
- Consensus reached
- 3 rounds with no movement → Force restart
- Block/Veto maintained → Restart

### 6. Resolution

#### On Consensus:
1. Update state.json: `hp += 2` for all agents (cap at 10)
2. Add to ledger/decisions.md
3. Write resolution.md
4. **Implement the code to make the test pass**
5. Run vindication check on past decisions

#### On Restart:
1. Update state.json: Apply action costs + restart penalty
2. Check for deaths (HP ≤ 0)
3. Check for TPK (total HP ≤ threshold)
4. Clear positions, restart round

---

## HP Cheat Sheet (Orchestrator Only)

```
COSTS:
  Concern    = 0
  Objection  = 1
  Block      = 3
  Veto       = 7
  Restart    = 1 (everyone)

GAINS:
  Consensus  = +2 (everyone)
  Vindicated = +1 (approvers, after 5 rounds)
  Dissent vindicated = +1 (dissenter)

LOSSES:
  Test fails = -2 (approvers)

SUCCESSION:
  Normal death = successor starts at 8
  TPK = all successors start at 7

THRESHOLD:
  TPK triggers when total HP ≤ 9
```

---

## Example Round Flow

```
Round 001: User Login
├── Trigger written
├── Agents spawned (parallel)
│   ├── Pragmatist: "Just use bcrypt, ship it" → Accept
│   ├── Skeptic: "Need rate limiting for brute force" → Objection
│   └── Architect: "Should use auth service pattern" → Concern
├── Discussion needed (Skeptic objected)
│   ├── Discussion 1:
│   │   ├── Pragmatist: "Rate limiting is scope creep"
│   │   ├── Skeptic: "It's a security requirement"
│   │   └── Architect: "Skeptic is right, but can be Phase 2"
│   ├── Discussion 2:
│   │   ├── Pragmatist: "Fine, add TODO for rate limiting" → Accept
│   │   ├── Skeptic: "Documented TODO is acceptable" → Concern
│   │   └── Architect: "Agreed" → Accept
├── CONSENSUS REACHED
├── HP Update: All +2
├── Ledger: Decision recorded, 5 rounds to vindication
└── Code: Implement login function, test passes
```

---

## Commands Reference

| When | What | Who |
|------|------|-----|
| New test fails | Write trigger.md | Orchestrator |
| Need positions | Spawn 3 agents (parallel) | Orchestrator |
| Check consensus | Read position files | Orchestrator |
| Disagreement | Spawn discussion round | Orchestrator |
| Consensus | Update HP, write resolution | Orchestrator |
| Restart needed | Apply costs, reset round | Orchestrator |
| Agent HP = 0 | Trigger succession | Orchestrator |
| Total HP ≤ 9 | Trigger TPK | Orchestrator |
| Each round end | Check vindications | Orchestrator |

---

## Files the Orchestrator Manages

**Updates directly:**
- `.consensus/system/state.json` (HP, generations, round)
- `.consensus/system/history.json` (event log)
- `.consensus/ledger/decisions.md` (pending vindications)
- `.consensus/ledger/vindications.md` (resolved)
- `.consensus/rounds/round-N/resolution.md`

**Agents write:**
- `.consensus/rounds/round-N/positions/*.md`
- `.consensus/rounds/round-N/discussion.md`
- `.consensus/agents/*/current.md`
- `.consensus/agents/*/generations/genN.md`

---

Ready to begin. Write a failing test.
