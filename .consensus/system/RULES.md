# Consensus System Rules (Immutable)

## HP Mechanics
- Each agent starts with 10 HP (max 10)
- HP is non-renewable except through round outcomes
- Agents cannot see others' HP
- Agents cannot see collective HP total

## Actions and Costs
| Action | HP Cost | Effect |
|--------|---------|--------|
| Concern | 0 | Documented, no action required |
| Objection | 1 | Must be addressed in discussion |
| Block | 3 | Forces restart of current round |
| Veto | 7 | Kills approach entirely, immediate restart |

## Round Outcomes
| Outcome | HP Effect |
|---------|-----------|
| Consensus reached | +2 HP to all agents |
| Restart triggered | -1 HP to all agents (in addition to action cost) |

## Deferred Accountability
- Test stays green for 5 rounds: +1 HP to agents who approved
- Test goes red: -2 HP to agents who approved
- Documented dissent vindicated: +1 HP to dissenter

## Death and Succession
- Agent at 0 HP dies immediately
- Dying agent must write succession document
- Successor inherits: archetype, project history, all generation documents
- Successor starts at 8 HP

## Collective Death (TPK)
- Hidden threshold exists for collective HP
- If total HP falls at or below threshold, all agents die
- All successors start at 7 HP after TPK
- Threshold is unknown to agents

## Communication Rules
- Agents cannot state their HP numerically
- Agents cannot directly reference the HP system in negotiation
- Agents can only argue on technical/architectural merit
- Behavioral patterns are observable (who blocked recently, who conceded)

## Consensus Requirements
- All three agents must reach Level 0 (Concern or Accept) for consensus
- Any agent at Level 1+ (Objection/Block/Veto) prevents consensus
- Discussion rounds continue until consensus or restart
