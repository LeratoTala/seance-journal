# Séance Journal 🕯️

> A haunted journal. Summon your thoughts on a spirit board, and watch unanchored memories fade into the mist.

Built for the **Costume Contest**: an app whose spooky interface is part of how it works, not just decoration.

## The problem

Many people want a regular reflection habit but struggle to keep one. Blank-page journaling apps can feel like a chore, and old entries pile up with no sense of what mattered. Séance Journal turns the habit into a small nightly ritual and gives gentle feedback that helps you keep going: a nightly streak, a 30-day emotional tide chart, and a warning when whispers are about to fade so you decide what is worth keeping.

It is for anyone who wants a private, low-pressure place to wind down and notice how they feel, with no account, no sign-up and no data leaving their device (unless they opt in to cloud sync).

## How it works

| Haunting | Function |
| --- | --- |
| **Spirit board + planchette** | Pick your mood. The planchette drifts to the word you choose and glows in that mood's colour. |
| **Fading whispers** | Entries you don't anchor slowly blur and dim over 30 days, so you see what you've let slip. Hover, focus or tap one to read it clearly. |
| **Anchoring** | Bind a whisper to the candle and it never fades. A filter shows only anchored entries. |
| **Share anonymously** | Export any whisper as a styled PNG image with no personal data — share your reflection, keep your privacy. |
| **Streak milestones** | Hit 7, 14, 30, 60, or 100 nights in a row and the app celebrates with you. |
| **Themes** | Choose from 5 visual themes: Gothic Dark (default), Deep Ocean, Enchanted Forest, Blood Moon, and Parchment (light mode). |
| **Lantern cursor** | A flickering candle glow follows your pointer across the page. |
| **Fog, grain, vignette** | Layered atmosphere behind the interface. Contrast stays high so everything is readable. |
| **Optional sound** | A low drone and wind, plus a chime when you summon or anchor. Off by default. |
| **The Omens** | Your nightly streak, a 30-day mood tide chart, how many whispers will fade within 7 days, and a plain-language reflection. |
| **Deep Insights** | Collapsible analytics panel showing your most active journaling time, longest streak, anchoring rate, and detected mood patterns — all non-judgmental. |
| **Mood-aware prompts** | 29 writing prompts that adapt to your chosen mood. Pick "anxious" and the textarea asks "Name what you are carrying right now." |
| **Moon phase** | Calculated on-device from the date and shown on every whisper and in the Omens. No API or account needed. |

Also included: a first-visit welcome dialog, a demo data button ("Summon old spirits") so you can see the fading right away, **JSON export with metadata** (stats snapshot, theme preference), import with backward compatibility, two-step delete, `Ctrl/Cmd + Enter` to submit, **anonymous whisper sharing as styled images**, and an installable, offline-capable PWA (when served over http/https).

## Accessibility

- The mood picker is a real radio group, so it works with the keyboard (arrow keys) and screen readers.
- Fading is never the only signal: every whisper also says in text how long until it fades or that it is anchored.
- Status messages use an `aria-live` region; moon phases have text labels.
- Visible focus outlines, a skip link, high-contrast body text, and a native `<dialog>` for the welcome screen.
- All animation stops when the system `prefers-reduced-motion` setting is on.

---

## Project structure

```
seance-journal/
├── frontend/               Static web app — no build step, no dependencies
│   ├── index.html          Page structure, accessibility markup, welcome dialog
│   ├── style.css           Gothic theme, fog, lantern cursor, grain, fading styles
│   ├── themes.css          Five theme definitions + theme picker widget styles
│   ├── app.js              Spirit board, entries, fading, omens, themes, import/export, sound
│   ├── sw.js               Service worker (offline support)
│   ├── manifest.webmanifest  Makes the app installable as a PWA
│   └── icon.svg            App icon and favicon
│
├── backend/                Python/Flask REST API — optional cloud sync
│   ├── app/
│   │   ├── __init__.py     App factory
│   │   ├── config.py       Config and TestConfig classes
│   │   ├── models/
│   │   │   ├── user.py     User model
│   │   │   └── entry.py    Entry model + validation
│   │   ├── routes/
│   │   │   ├── auth.py     POST /register  POST /login  DELETE /account
│   │   │   ├── entries.py  GET / POST /  PATCH /:id  DELETE /:id
│   │   │   └── sync.py     POST /api/sync  (bulk push/pull)
│   │   └── utils/
│   │       └── auth.py     JWT helpers + @token_required decorator
│   ├── tests/
│   │   ├── conftest.py     Fixtures and helpers
│   │   ├── test_auth.py
│   │   ├── test_entries.py
│   │   └── test_sync.py
│   ├── run.py              Development entry point
│   ├── requirements.txt
│   ├── .env.example
│   └── .gitignore
│
├── product.md              Product requirements and design principles
├── structure.md            Project layout reference
├── tech.md                 Technical conventions
└── README.md               This file
```

---

## Running the frontend

No build step and no dependencies.

```bash
# open directly
open frontend/index.html

# or serve locally (needed for the service worker)
npx serve frontend
# or
python3 -m http.server 8000 --directory frontend
```

The app works fully offline in standalone mode — all data is stored in `localStorage` and nothing is sent anywhere unless you opt in to backend sync.

---

## Running the backend

### 1 — Set up the environment

```bash
cd backend
python3 -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2 — Configure

```bash
cp .env.example .env
# Edit .env and change SECRET_KEY and JWT_SECRET_KEY before exposing to the internet
```

| Variable | Default | Purpose |
|---|---|---|
| `SECRET_KEY` | (dev value) | Flask session signing key |
| `JWT_SECRET_KEY` | (dev value) | JWT signing key |
| `DATABASE_URL` | `sqlite:///seance.db` | SQLAlchemy connection string |
| `CORS_ORIGINS` | `http://localhost:8000` | Comma-separated list of allowed origins |
| `JWT_EXPIRY_DAYS` | `30` | How long tokens stay valid |

### 3 — Start

```bash
python run.py          # development (debug mode, port 5000)

# production
gunicorn "run:app" --bind 0.0.0.0:5000
```

The database is created automatically on first start.

---

## API reference

All endpoints under `/api`. Protected endpoints require `Authorization: Bearer <token>`.

### Auth — `/api/auth`

| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| POST | `/register` | — | `{email, password}` | `{token, user}` 201 |
| POST | `/login` | — | `{email, password}` | `{token, user}` 200 |
| DELETE | `/account` | ✓ | — | `{message}` 200 |

### Entries — `/api/entries`

| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| GET | `/` | ✓ | — | `[...entries]` 200 |
| POST | `/` | ✓ | entry object | entry 201 (200 if duplicate id) |
| PATCH | `/<id>` | ✓ | `{anchored}` | updated entry 200 |
| DELETE | `/<id>` | ✓ | — | `{message}` 200 |

### Sync — `/api/sync`

| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| POST | `/` | ✓ | `{entries: [...]}` | `{saved, skipped, entries, errors?}` 200 |

Sync is idempotent: send the full local store, get back the full server store. The client can then overwrite `localStorage`. The `anchored` flag is merged — the client's value wins on conflict.

**Entry object shape** (matches the frontend's localStorage format):

```json
{
  "id":       "abc123",
  "text":     "The house was quiet tonight.",
  "mood":     "serene",
  "anchored": false,
  "created":  1700000000000
}
```

Valid moods: `serene`, `joyful`, `grateful`, `hopeful`, `restless`, `anxious`, `sorrowful`, `haunted`.

---

## Running the tests

```bash
cd backend
source venv/bin/activate
pytest tests/ -v
```

27 tests cover auth, entry CRUD (including cross-user isolation), and bulk sync.

---

## Deploying

### Frontend → GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Set source to **Deploy from a branch**, choose `main`, folder `/frontend`.
4. Add your Pages URL to `CORS_ORIGINS` in the backend's `.env`.

### Backend

Any host that runs Python. With gunicorn:

```bash
gunicorn "run:app" --bind 0.0.0.0:5000 --workers 2
```

For PostgreSQL, set `DATABASE_URL=postgresql://user:pass@host/dbname` and add `psycopg2-binary` to `requirements.txt`.

---

## Privacy

The frontend stores everything in `localStorage`. Nothing leaves the browser unless a user logs in and syncs. The backend stores only what the user explicitly sends; passwords are bcrypt-hashed and never logged.

Séance Journal is a reflective tool, not a substitute for professional support. If you are struggling, please reach out to someone you trust or a local support service.

---

## Third-party resources and disclosures

- **Fonts:** Cinzel, Cinzel Decorative and IM Fell English, loaded from Google Fonts. All three are licensed under the SIL Open Font License 1.1. If the fonts cannot load, the app falls back to Georgia.
- **No other APIs, SDKs, datasets or libraries.** Moon phase is calculated in `app.js` from a standard approximation of the lunar cycle.
- **Pre-existing work:** None. The project was created during the submission period.
- **AI assistance:** The entire frontend (HTML, CSS, JavaScript) and backend were built with Kiro. See [KIRO_USAGE.md](KIRO_USAGE.md) for a detailed breakdown of the development strategy, AI collaboration moments, and Kiro features used.

---

## Tech

| Layer | Stack |
|---|---|
| Frontend | Vanilla HTML, CSS, JavaScript — no framework, no build step |
| Fonts | Cinzel Decorative, Cinzel, IM Fell English via Google Fonts (SIL OFL 1.1) |
| Backend | Python 3.10+, Flask 3, SQLAlchemy, Flask-Bcrypt, PyJWT |
| Database | SQLite (default) — swappable to PostgreSQL via `DATABASE_URL` |
| Tests | pytest |

## License

MIT
