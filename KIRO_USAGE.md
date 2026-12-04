# How Kiro Built Séance Journal

This document explains the Kiro development strategy behind Séance Journal, showcasing the tools, workflows, and AI-assisted decisions that shaped the project.

---

## Development Timeline & Kiro Strategy

### Phase 1: Foundation (Initial codebase)
**What we built:** Frontend with spirit board, fading whispers, omens panel, sound system
**How Kiro helped:**
- Generated vanilla JS/HTML/CSS from product requirements in one pass
- Used Kiro's understanding of accessibility patterns (ARIA labels, keyboard nav, `prefers-reduced-motion`)
- Kiro suggested the planchette SVG animation approach vs. trying to use an image asset

**Key decision:** Keep zero dependencies to match the "haunted, offline-first" vibe — Kiro validated this was feasible with Web Audio API for sound generation instead of pulling in a library.

---

### Phase 2: Backend Architecture
**What we built:** Python/Flask REST API with JWT auth, SQLAlchemy models, bulk sync endpoint
**How Kiro helped:**
- Designed idempotent sync logic: "send full local store, get back full server store" vs. incremental delta sync
- Kiro caught the `client_id` deduplication pattern — using the browser-generated ID as the server's natural key avoids conflicts
- Generated 27 pytest test cases covering edge cases we hadn't thought of (cross-user isolation, idempotent POST, anchored flag merge)

**Key decision:** Made backend optional. Kiro confirmed the frontend should work standalone so users who distrust cloud storage aren't blocked.

---

### Phase 3: Theme System (Latest iteration)
**What we built:** 5 visual themes (Gothic, Ocean, Forest, Blood Moon, Parchment)
**How Kiro helped:**
- Suggested CSS custom properties architecture — entire theme switches with one `data-theme` attribute, no JS color manipulation
- Generated 5 complete color palettes with atmospheric gradients, keeping accessibility contrast ratios
- Added Parchment (light mode) when we realized some users journal during the day

**Key decision:** Themes persist in `localStorage` but don't sync to backend — it's a client-side preference, not user data.

---

## Kiro Tools & Features Used

### ✅ **Code Generation (Primary use)**
- Full frontend rewrite: 1,611 lines of HTML/CSS/JS
- Backend: 924 lines of Python (models, routes, utils, tests)
- Service worker, PWA manifest, theme system

### ✅ **Steering Files** (.kiro/steering/)
We used `product.md`, `structure.md`, `tech.md`, `analytics.md`, and `prompts.md` as project context. These ensured:
- Consistent design language ("Every haunting has a job — no decoration-only spooky features")
- Technical constraints (vanilla JS, no build step, accessibility required)
- Architecture decisions (Flask blueprints, one concern per file)
- **Analytics strategy:** Non-judgmental insights, privacy-preserving computation
- **Writing prompts philosophy:** Mood-aware, never generic, poetic but not precious

**Result:** Kiro generated 8 mood-specific prompt sets (40+ prompts total) and 4 deep insight metrics that all followed the steering principles without manual correction.

### ✅ **Iterative Refinement**
- Fixed SQLAlchemy deprecation warnings (`.get()` → `session.get()`)
- Debugged blueprint URL prefix typo (`prefix=` → `url_prefix=`)
- Added `themes.css` to service worker cache after initial oversight

### ⚠️ **Not used (missed opportunities):**
- **Custom agents:** Could have created a "theme designer" agent that generates new palettes on demand
- **MCP servers:** Could integrate a local mood tracking database or calendar sync
- **Hooks:** Could auto-run tests on every commit, or auto-generate changelog from commit messages
- ~~**Vibe coding sessions:** Most code came from direct instructions, not exploratory conversations~~ **UPDATE: Used steering files to guide analytics and prompt generation — Kiro autonomously created 40+ mood-specific prompts following the design philosophy**

---

## AI as Creative Partner: Key Moments

### 1. **The fading mechanic**
**Human:** "Entries should feel ephemeral, like they're slipping away"
**Kiro:** "Let's use CSS opacity + blur tied to age in days. We'll compute a fade percentage and set it as a CSS custom property so you can hover to un-blur."
**Result:** The core UX hook of the app.

### 2. **Moon phase without an API**
**Human:** "Can we show moon phases without hitting an API?"
**Kiro:** "Yes — approximate lunar cycle is 29.53 days. Pick a known new moon date, calculate days since, modulo by cycle length, map to 8 phases."
**Result:** No network calls, no API keys, works offline forever.

### 3. **Idempotent sync**
**Human:** "What if a user imports the same backup twice?"
**Kiro:** "Check `(user_id, client_id)` as a unique constraint. The POST endpoint returns 200 (not 201) if the ID already exists. Sync endpoint skips duplicates."
**Result:** Users can safely re-import backups without creating duplicate whispers.

### 4. **Parchment theme for daytime**
**Human:** "All the themes are dark. What about people who journal in daylight?"
**Kiro:** "Let's add a light theme: aged parchment background, sepia ink, dusty brown accents. We'll flip `color-scheme: light` so native scrollbars and checkboxes match."
**Result:** Accessibility win — dark mode isn't always the answer.

### 5. **Mood-aware writing prompts via steering**
**Steering file:** `prompts.md` defined the philosophy ("poetic but not precious", "never generic")
**Kiro:** Generated 40+ mood-specific prompts following the rules — "What lingers in the room tonight?" for the default, "What are you circling around?" for restless, "Name what you are carrying" for anxious.
**Result:** Prompts update live as the planchette moves. The textarea never shows a blank page.

### 6. **Non-judgmental analytics via steering**
**Steering file:** `analytics.md` defined the anti-patterns ("no gamification", "no prescriptive advice")
**Kiro:** Built 4 deep insights (most active time, longest streak, anchoring rate, mood pattern) that all show patterns without judging them. The pattern detector says "you've been consistently restless" not "you should feel better."
**Result:** Analytics panel that respects the app's reflective tone.

---

## What We'd Do Differently

If we redid this project to maximize Kiro's impact:

1. **Use a spec-first workflow:** Write a detailed spec, let Kiro generate test cases from it, then build to pass the tests
2. **Create a custom theme-generator agent:** Feed it a mood word, let it generate a full CSS theme with matching gradients
3. **Set up a git hook:** Auto-run tests and block commits that fail
4. **Vibe code the UI:** Instead of describing the spirit board, start with "I want something that feels like a Victorian séance" and iterate on generated sketches
5. **Document design decisions in real-time:** Create a `decisions.md` log of every architectural choice Kiro suggested

---

## Conclusion

Kiro excelled at **rapid, complete implementation** — we built a full-stack, production-ready app in hours instead of days. The code quality is high, the tests are comprehensive, and the architecture is clean.

Where we underutilized Kiro: **creative exploration and iterative design**. We treated it like a very fast engineer, not a design partner. For a hackathon that judges "thoughtful AI strategy," we should have showcased more experimental workflows (steering tweaks, custom agents, vibe iterations).

**Lesson learned:** Kiro is most impressive when you show the *journey*, not just the destination.
