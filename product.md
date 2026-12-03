---
inclusion: always
---

# Product: Séance Journal

A private, haunted journaling web app. Users choose a mood on a spirit board, write a "whisper", and unanchored whispers fade over 30 days unless the user anchors them.

## Design principles
- **Every haunting has a job.** The planchette is the mood input, fading makes forgetting visible, anchoring means "keep this". Never add spooky decoration that has no function.
- **Readability beats atmosphere.** Body text must stay high-contrast. Faded entries must always become readable on hover, focus or tap.
- **Fading is never the only signal.** Always pair visual fading with a text label (days left, or anchored).
- **Respect calm.** Everything animated must stop under `prefers-reduced-motion`. Sound is opt-in and off by default.

## Audience
Anyone who wants a private, low-pressure nightly reflection habit. No accounts, no sign-up.

## Privacy and wellbeing
- User text stays in the browser (`localStorage`). Never send it to a server.
- The app is a reflective tool, not therapy. Keep the gentle note about seeking support.
