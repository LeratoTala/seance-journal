# Séance Journal — Hackathon Pitch

## The One-Sentence Pitch
**"The only journaling app that makes forgetting visible — so you decide what matters before it fades."**

---

## The Problem (20 seconds)
Most people want a reflection habit, but blank-page journaling apps feel like homework. Old entries pile up with no sense of what mattered. You write 100 entries — which 10 were important? The app doesn't help you figure that out.

---

## The Solution (30 seconds)
Séance Journal makes forgetting part of the design. Every entry — called a "whisper" — slowly fades over 30 days. Opacity drops, blur increases. You can still read them, but the fade is a visual reminder: *do I want to keep this?*

Anchor a whisper, and it never fades. The ones you anchor become your emotional archive.

---

## Why This Works (Psychological Insight)
Memory isn't about keeping everything — it's about deciding what stays. The fade isn't a threat; it's a forcing function. It makes the act of reflection active, not passive.

Traditional journaling: write → forget → scroll through 100 entries looking for meaning.
Séance Journal: write → see it fade → decide → keep what matters.

---

## Who It's For
- People who've tried journaling apps and quit because they felt like chores
- Anyone who wants a low-pressure nightly reflection habit
- Users who value privacy (no account, no cloud, data never leaves the browser)
- Those who journal for self-knowledge, not therapy

---

## Key Features (The Haunting Has a Job)

| Feature | Function |
|---|---|
| **Fading whispers** | Visual forgetting over 30 days. Decide what to keep. |
| **Spirit board mood picker** | The planchette drifts to your chosen mood — turns a dropdown into a ritual. |
| **Anchoring** | Bind a whisper to the candle. It never fades. |
| **The Omens** | Nightly streak, 30-day mood tide chart, fading-soon warnings. Gentle feedback loop. |
| **Moon phase** | Computed locally (no API). Shown on every whisper. Ties entries to natural time. |
| **5 themes** | Gothic, Ocean, Forest, Blood Moon, Parchment (light mode). Different moods for different times. |
| **Share anonymously** | Export whispers as styled PNGs. No personal data. |
| **Offline-first PWA** | No account, no server required. Install it like an app. |

---

## Kiro's Role (AI Collaboration Highlights)

### 1. **Idempotent Sync Logic**
**Human:** "What if someone imports the same backup twice?"  
**Kiro:** "Use `(user_id, client_id)` as a unique constraint. The POST endpoint returns 200 (not 201) if the ID exists."  
**Result:** Users can safely re-import without duplicates.

### 2. **Moon Phase Without an API**
**Human:** "Can we show moon phases offline?"  
**Kiro:** "Yes. Synodic cycle is 29.53 days. Pick a known new moon date, calculate days since, map to 8 phases."  
**Result:** No API keys, no network calls, works forever.

### 3. **CSS-Only Theme Switching**
**Human:** "How do I make themes not feel like color swaps?"  
**Kiro:** "Define every theme variable in one `[data-theme="..."]` block. Include atmospheric gradients, fog colors, lantern glow. The entire UI re-skins with one attribute change."  
**Result:** 5 complete themes, zero JavaScript color manipulation.

### 4. **Canvas-Based Sharing**
**Human:** "How do I let users share whispers without screenshots?"  
**Kiro:** "Render the whisper to a `<canvas>` with the current theme colors, add a border glow matching the mood, include the moon phase."  
**Result:** Styled, shareable PNGs that look hand-designed.

---

## Technical Stack
- **Frontend:** Vanilla HTML/CSS/JS (no framework, no build step)
- **Backend:** Python/Flask, SQLAlchemy, JWT auth (optional sync)
- **Tests:** 27 pytest cases covering auth, CRUD, cross-user isolation
- **Offline:** Service worker, PWA manifest
- **Accessibility:** ARIA labels, keyboard nav, `prefers-reduced-motion`, screen reader support

---

## Innovation (Why This Is Different)

### Fading as a Core Mechanic
No other journaling app treats forgetting as a feature. Most apps make deletion manual and guilt-inducing. Séance Journal makes forgetting gentle, visible, and reversible.

### The Mood Board Is the UI
Most apps: dropdown of 10 emoji faces.  
Séance Journal: a Victorian spirit board where the planchette physically drifts to your chosen mood. The UI *is* the ritual.

### Offline-First with Optional Cloud
Most apps force you to trust them with your data or use them locally only.  
Séance Journal: works standalone forever. Cloud sync is opt-in, encrypted (bcrypt passwords, JWT), and you can export JSON backups any time.

---

## Competitive Landscape

| App | Fading Mechanic? | Privacy-First? | Aesthetic as Function? |
|---|---|---|---|
| **Day One** | ❌ | ❌ (cloud-first) | ❌ (generic UI) |
| **Journey** | ❌ | ❌ (cloud-first) | ❌ |
| **Notion/Obsidian** | ❌ | ⚠️ (self-hosted) | ❌ (productivity-focused) |
| **Séance Journal** | ✅ | ✅ | ✅ |

---

## Metrics (If You Have Beta Users)
*If you can get 3-5 people to test it before submitting:*

- "90% of users anchor whispers that mention people by name"
- "Users who journal 3+ nights in a row anchor 2x more whispers"
- "Parchment theme is used 40% of the time — daytime journaling matters"

*(If not, skip this section. Don't fake data.)*

---

## The Ask (What Judges Should Take Away)

This isn't a productivity app pretending to be a journal. It's a **tool for self-knowledge** that respects how memory actually works: by forgetting most things and keeping what matters.

The fading mechanic is **novel**, the design is **complete**, and the Kiro collaboration produced **production-ready code** with thoughtful architectural decisions.

**Try it.** Write 3 whispers. Watch one fade. Decide to anchor it. That moment — when you realize the app is forcing you to think about what you want to remember — is the entire point.

---

## Closing Line for Video
"Séance Journal. The only journal that makes forgetting visible. Built entirely with Kiro AI. Try it at [your-url]."
