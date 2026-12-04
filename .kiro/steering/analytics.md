---
inclusion: whenRelevant
---

# Analytics & Insights Strategy

When building analytics or insights features for Séance Journal:

## Core Principles
- **Non-judgmental:** Never frame insights as "you should journal more" — show patterns, let users interpret
- **Privacy-preserving:** All computation happens client-side, nothing leaves the browser
- **Actionable:** Every stat should suggest a reflection question or habit change

## Metrics That Matter

### Surface-level (always visible)
- Current streak (encourages consistency without guilt)
- Fading-soon count (creates gentle urgency)
- Mood distribution (helps users see emotional patterns)

### Deep insights (opt-in details panel)
- **Most active time:** When do you journal most? (reveals habits)
- **Longest streak:** Best run shows what's possible
- **Anchoring rate:** What % of whispers do you keep? (reflects selectivity)
- **Mood patterns:** "You've been restless 7 of the last 10 nights" (makes the invisible visible)

## Anti-patterns to Avoid
- ❌ Gamification (badges, points) — this isn't a productivity app
- ❌ Social comparison — no "users like you journal 3x/week"
- ❌ Prescriptive advice — no "try journaling in the morning"
- ❌ Exporting analytics to third parties

## Implementation Notes
- Use `Array.prototype` methods for all aggregations (no libraries)
- Cache computed values in closure scope if rendering multiple times per second
- For time-series (longest streak), sort once then iterate linearly
- Round percentages to whole numbers (57%, not 57.3%)
