---
inclusion: always
---

# Technical conventions

- Vanilla HTML, CSS and JavaScript. No framework, no build step, no runtime dependencies.
- Render user-written text with `textContent` (via the `h()` helper in `app.js`), never `innerHTML`.
- Storage key is `seance-journal-v1`; entries are `{ id, text, mood, created, anchored }`. Changing this shape needs a migration in `load()`.
- Fading constant is `FADE_DAYS` (30). Anchored entries never fade.
- Moon phase is computed locally. Do not add network calls for user data.
- Colours and fonts are CSS custom properties in `:root` in `style.css`.
- Accessibility is required: real form controls, `aria-live` for status, visible focus, text equivalents for visual cues.
- Check `app.js` with `node --check app.js` before committing.
