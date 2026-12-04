# Séance Journal — Theme Gallery

Five visual themes for different moods and times of day. All themes maintain full readability and accessibility.

## 1. Gothic Dark (default)

**Vibe:** Candlelit Victorian séance. Ember golds, blood reds, deep blacks.

- Background: `#07060a` (near-black)
- Accent: `#e8a64a` (ember gold)
- Best for: **Nighttime journaling**

---

## 2. Deep Ocean

**Vibe:** Abyssal depths. Bioluminescent teal, cold blues, underwater calm.

- Background: `#03080f` (ocean trench black)
- Accent: `#38c8e0` (teal glow)
- Best for: **Calm, meditative sessions**

---

## 3. Enchanted Forest

**Vibe:** Ancient wood and moss. Sage greens, warm gold, twilight purple.

- Background: `#050a06` (forest shadow)
- Accent: `#a3c96e` (moss green)
- Best for: **Grounded, earthy reflection**

---

## 4. Blood Moon

**Vibe:** Crimson ritual. Deep reds, ash white, burnt orange.

- Background: `#0a0203` (charred black)
- Accent: `#e05040` (blood red)
- Best for: **Intense, emotional processing**

---

## 5. Parchment (light mode)

**Vibe:** Aged paper and sepia ink. Warm cream, dusty brown, rose.

- Background: `#f0e8d8` (old parchment)
- Accent: `#8b3a1e` (sepia)
- Best for: **Daytime journaling without eye strain**

---

## Technical notes

- All themes are defined in `frontend/themes.css` using CSS custom properties.
- Theme choice persists in `localStorage` as `seance-journal-theme`.
- The active theme is set via `data-theme` attribute on `<html>`.
- Switching a theme does not affect any journal data — entries stay intact.
