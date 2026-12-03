# Séance Journal 🕯️

> A haunted journal. Summon your thoughts on a spirit board, and watch unanchored memories fade into the mist.

Built for the **Costume Contest**: an app whose spooky interface is part of how it works, not just decoration.

## The problem

Many people want a regular reflection habit but struggle to keep one. Blank-page journaling apps can feel like a chore, and old entries pile up with no sense of what mattered. Séance Journal turns the habit into a small nightly ritual and gives gentle feedback that helps you keep going: a nightly streak, a 30-day emotional tide chart, and a warning when whispers are about to fade so you decide what is worth keeping.

It is for anyone who wants a private, low-pressure place to wind down and notice how they feel, with no account, no sign-up and no data leaving their device.

## How it works

| Haunting | Function |
| --- | --- |
| **Spirit board + planchette** | Pick your mood. The planchette drifts to the word you choose and glows in that mood's colour. |
| **Fading whispers** | Entries you don't anchor slowly blur and dim over 30 days, so you see what you've let slip. Hover, focus or tap one to read it clearly. |
| **Anchoring** | Bind a whisper to the candle and it never fades. A filter shows only anchored entries. |
| **Lantern cursor** | A flickering candle glow follows your pointer across the page. |
| **Fog, grain, vignette** | Layered atmosphere behind the interface. Contrast stays high so everything is readable. |
| **Optional sound** | A low drone and wind, plus a chime when you summon or anchor. Off by default. |
| **The Omens** | Your nightly streak, a 30-day mood tide chart, how many whispers will fade within 7 days, and a plain-language reflection. |
| **Moon phase** | Calculated on-device from the date and shown on every whisper and in the Omens. No API or account needed. |

Also included: a first-visit welcome dialog, a demo data button ("Summon old spirits") so you can see the fading right away, JSON export and import for backups, two-step delete, `Ctrl/Cmd + Enter` to submit, and an installable, offline-capable PWA (when served over http/https).

## Accessibility

- The mood picker is a real radio group, so it works with the keyboard (arrow keys) and screen readers.
- Fading is never the only signal: every whisper also says in text how long until it fades or that it is anchored.
- Status messages use an `aria-live` region; moon phases have text labels.
- Visible focus outlines, a skip link, high-contrast body text, and a native `<dialog>` for the welcome screen.
- All animation stops when the system `prefers-reduced-motion` setting is on.

## Run it

No build step and no dependencies.

```bash
# just open the file
open index.html

# or serve it locally
npx serve .
```

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**.
3. Choose **Deploy from a branch**, pick `main` and `/ (root)`, then save.

## Project structure

```
index.html            page structure and accessibility markup
style.css             gothic theme, fog, grain, lantern, animations
app.js                board, entries, fading, omens, storage, sound
sw.js                 offline support (service worker)
manifest.webmanifest  makes the app installable
icon.svg              app icon and favicon
.kiro/steering/       project context files for the Kiro IDE
LICENSE               MIT license
```

## Category and platform

- **Hackathon category:** Costume Contest.
- **Platform:** the web. It runs in a modern desktop or mobile browser with no install, build step or account. Tested in Chromium; designed for current Chrome, Edge, Firefox and Safari.
- **Live demo:** _add your GitHub Pages link here_

## Third-party resources and disclosures

- **Fonts:** Cinzel, Cinzel Decorative and IM Fell English, loaded from Google Fonts. All three are licensed under the SIL Open Font License 1.1. If the fonts cannot load, the app falls back to Georgia.
- **No APIs, SDKs, datasets or libraries.** Moon phase is calculated in `app.js` from a standard approximation of the lunar cycle, and all journal data stays in the browser.
- **Pre-existing work:** none. The project was created during the submission period.
- **AI assistance:** the first draft of the code was generated with Claude (Anthropic's AI assistant) in a chat outside Kiro.

## How Kiro was used

> **TODO before submitting:** replace this note with an honest account of how you used Kiro to build or extend this project (for example vibe coding sessions, specs, agent hooks, steering files, MCP servers), with screenshots or links where possible.

## Privacy

Everything is stored in your browser's `localStorage`. Nothing is sent anywhere.

## Tech

Vanilla HTML, CSS and JavaScript. Fonts: Cinzel Decorative, Cinzel and IM Fell English via Google Fonts, with Georgia fallbacks.
