# Deployment Guide

## Frontend → GitHub Pages (5 minutes)

Your repo is already at: `https://github.com/LeratoTala/seance-journal`

### Steps:

1. **Go to your GitHub repo**
   - Visit: https://github.com/LeratoTala/seance-journal

2. **Enable GitHub Pages**
   - Click **Settings** (top right)
   - Scroll to **Pages** in the left sidebar
   - Under "Build and deployment":
     - Source: **Deploy from a branch**
     - Branch: **main**
     - Folder: **/frontend** ⚠️ Important!
   - Click **Save**

3. **Wait 2-3 minutes**
   - GitHub builds your site
   - Refresh the Pages settings page
   - You'll see: *"Your site is live at https://leratotala.github.io/seance-journal/"*

4. **Test it**
   - Visit: https://leratotala.github.io/seance-journal/
   - Try the demo data button ("Summon old spirits")
   - Switch themes
   - Open Deep Insights panel

### Troubleshooting

**If you get a 404:**
- Wait 5 minutes (first deploy can be slow)
- Check Settings → Pages shows "Your site is published"
- Make sure folder is set to `/frontend` not `/` (root)

**If CSS doesn't load:**
- Open DevTools (F12) → Network tab
- Refresh page
- If `style.css` or `themes.css` show 404, the folder is wrong
- Go back to Settings → Pages → Change folder to `/frontend`

---

## Backend → Render.com (10 minutes, optional)

The backend is **optional** — the app works fully standalone. But if you want to showcase cloud sync:

### 1. Create Render Account
- Go to https://render.com
- Sign up with GitHub (easiest)

### 2. Create New Web Service
- Dashboard → **New +** → **Web Service**
- Connect your GitHub account
- Select `LeratoTala/seance-journal` repo
- Click **Connect**

### 3. Configure
- **Name:** `seance-journal-api` (or any name)
- **Region:** Choose closest to you
- **Branch:** `main`
- **Root Directory:** `backend` ⚠️ Important!
- **Runtime:** `Python 3`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `gunicorn run:app --bind 0.0.0.0:$PORT`

### 4. Environment Variables
Click **Advanced** → **Add Environment Variable**:

| Key | Value |
|---|---|
| `SECRET_KEY` | (generate a random string, 32+ chars) |
| `JWT_SECRET_KEY` | (generate another random string) |
| `CORS_ORIGINS` | `https://leratotala.github.io` |

**To generate random keys**, run this locally:
```bash
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 5. Deploy
- Click **Create Web Service**
- Wait 5-10 minutes (first build takes longer)
- Once deployed, you'll see: `https://seance-journal-api.onrender.com`

### 6. Test the API
```bash
curl https://seance-journal-api.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"testpass123"}'
```

You should see: `{"token":"...","user":{...}}`

### 7. Connect Frontend to Backend (Advanced)

⚠️ **This requires modifying the frontend to call the API.** For the hackathon, it's fine to submit with backend as separate "optional sync" — judges can test it via curl/Postman.

If you want to wire them together:

1. Add a login form to `index.html`
2. Store token in `localStorage`
3. Add sync button that calls `POST /api/sync` with entries
4. Update README with backend URL

---

## Alternative: Backend on Railway.app (10 minutes)

Railway is another good option:

1. Go to https://railway.app
2. **New Project** → **Deploy from GitHub repo**
3. Select `seance-journal`
4. Railway auto-detects Python
5. Add environment variables (same as Render)
6. Set root directory to `backend` in Settings

---

## Alternative: Backend on Fly.io (15 minutes, most control)

For advanced users who want custom domains:

```bash
# Install flyctl
curl -L https://fly.io/install.sh | sh

# Login
flyctl auth login

# From backend directory
cd backend
flyctl launch
# Follow prompts, say yes to PostgreSQL if you want it (optional)

# Set env vars
flyctl secrets set SECRET_KEY=your-secret-here
flyctl secrets set JWT_SECRET_KEY=your-jwt-secret

# Deploy
flyctl deploy
```

Your API will be at: `https://seance-journal.fly.dev`

---

## Quick Reference

| What | Where | URL |
|---|---|---|
| **Frontend (live)** | GitHub Pages | `https://leratotala.github.io/seance-journal/` |
| **Backend (optional)** | Render/Railway/Fly | `https://your-app.onrender.com` |
| **GitHub repo** | GitHub | `https://github.com/LeratoTala/seance-journal` |

---

## For Hackathon Submission

**Minimum (fully functional):**
- ✅ Frontend on GitHub Pages
- ✅ Backend shown as "optional sync feature" with curl examples in README

**Bonus (if you have 10 extra minutes):**
- ✅ Backend deployed to Render
- ✅ Add backend URL to README
- ✅ Show backend working in video (curl POST to /register)

---

## Troubleshooting Common Issues

### "My GitHub Pages shows 404"
- Settings → Pages → Make sure folder is `/frontend` not `/` (root)
- Wait 5 minutes after enabling (first deploy is slow)

### "CSS doesn't load on GitHub Pages"
- Open DevTools → Network tab
- If `style.css` shows 404, the base path is wrong
- Check folder is `/frontend` in Pages settings

### "Backend crashes on Render"
- Check Logs tab in Render dashboard
- Common issue: missing `gunicorn` in requirements.txt (already included ✓)
- Common issue: wrong start command (should be `gunicorn run:app --bind 0.0.0.0:$PORT`)

### "Backend works locally but not on Render"
- Check environment variables are set (SECRET_KEY, JWT_SECRET_KEY)
- Check CORS_ORIGINS includes your GitHub Pages URL
- Look at Render logs for Python errors

---

## Post-Deployment Checklist

After deploying frontend:
- [ ] Visit https://leratotala.github.io/seance-journal/
- [ ] Click "Summon old spirits" (demo data)
- [ ] Hover a faded whisper to reveal it
- [ ] Click "Anchor" on a whisper
- [ ] Switch themes (Ocean, Blood Moon, Parchment)
- [ ] Open Deep Insights panel
- [ ] Click "Share" on a whisper (PNG downloads)
- [ ] Create a new whisper (planchette moves, prompt updates)
- [ ] Export JSON (timestamped filename)
- [ ] Reload page (data persists in localStorage)

If all 10 work, you're ready to submit! 🚀
