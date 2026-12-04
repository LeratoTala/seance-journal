---
inclusion: whenRelevant
---

# Writing Prompts Strategy

Séance Journal uses mood-aware writing prompts to help users start journaling without staring at a blank page.

## Design Philosophy
- **Never generic:** "How was your day?" is useless. Ask about edges: unfinished thoughts, moments that linger, things unsaid.
- **Match the mood:** A "joyful" prompt should feel different from an "anxious" one
- **Open-ended:** No yes/no questions. Always invite elaboration.
- **Poetic but not precious:** The gothic vibe allows lyrical language ("What lingers?") but avoid purple prose.

## Mood-Specific Guidance

### Serene
Ask about stillness, letting go, the quality of quiet. Users in this mood want to reflect, not process conflict.

### Joyful
Ask what sparked it, who they want to share with. Joyful users want to capture the moment before it fades.

### Grateful
Ask about small things, what would be missed. Gratitude prompts should zoom in, not zoom out.

### Hopeful
Ask about reaching, changing, the shape of tomorrow. Hope is forward-looking — prompts should be too.

### Restless
Ask about what's unfinished, what they're circling. Restless users need permission to name the discomfort.

### Anxious
Ask them to name what they're carrying, what the next small step is. Anxious prompts should ground, not escalate.

### Sorrowful
Ask about mourning, what they wish had been different. Sorrow needs space — no forced silver linings.

### Haunted
Ask about what keeps returning, what has a hold. Haunted users are processing repetition — name that.

## Implementation
- Store prompts as an object keyed by mood ID
- Pick randomly from the mood-specific array when user selects a mood
- Update the textarea placeholder live as the planchette moves
- After submission, set the next prompt based on the mood just used (continuity)
