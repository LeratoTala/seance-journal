---
inclusion: always
---

# Project structure

```
index.html            page structure, welcome dialog, accessibility markup
style.css             theme, atmosphere layers (fog, lantern, grain, vignette), components
app.js                spirit board, entries, fading, omens, import/export, sound, welcome dialog
sw.js                 service worker (network-first, offline fallback)
manifest.webmanifest  installable app metadata
icon.svg              app icon and favicon
```

Keep each concern in its own file. New features should extend `app.js` sections in the same style (small functions, one `render()` pipeline) rather than adding libraries.
