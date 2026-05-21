# EchoBox — Anonymous Feedback Box
### Bahria University · BSE-6 Section B · Cloud Computing Lab 10

A full-stack anonymous feedback application built with **React + Vite**, **Supabase**, and deployed on **Vercel**.

---

## ✨ Features

- **Anonymous submission** — no login, no account, no trace
- **6 feedback categories** — Academic, Facilities, Teaching, Admin, Campus Life, Other
- **Admin dashboard** — view, filter, search, and manage all feedback
- **Real-time updates** — new submissions appear live via Supabase Realtime
- **Mark as reviewed** — toggle individual items (persisted in DB)
- **Delete with confirmation** — two-click safety, enforced by RLS
- **Responsive design** — works on all screen sizes

---

## 🗂️ Project Structure

```
feedback-box/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── FeedbackForm.jsx    # Public submission form
│   │   ├── FeedbackForm.css
│   │   ├── AdminLogin.jsx      # Admin sign-in screen
│   │   ├── AdminLogin.css
│   │   ├── AdminDashboard.jsx  # Full admin panel
│   │   ├── AdminDashboard.css
│   │   ├── FeedbackItem.jsx    # Individual feedback card
│   │   └── FeedbackItem.css
│   ├── supabaseClient.js       # Supabase singleton
│   ├── App.jsx                 # Root — auth state routing
│   ├── App.css
│   ├── index.css               # Global design system
│   └── main.jsx
├── supabase_setup.sql          # Complete DB setup script
├── .env.example                # Template for env vars
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

---

## 🚀 Setup Guide

### Step 1 — Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in with GitHub
2. Click **New Project** → name it `bse6-feedback-box`, region: Singapore, plan: Free
3. Wait ~60 seconds for provisioning

### Step 2 — Database & RLS

1. In Supabase, open **SQL Editor** → **New Query**
2. Paste the entire contents of `supabase_setup.sql` and click **Run**
3. Verify: you should see 4 rows in the policy check output at the bottom

### Step 3 — Create Admin Account

1. Go to **Authentication → Settings** → turn OFF *Email Confirmations* → Save
2. Go to **Authentication → Users** → click **Add User**
3. Enter your admin email (e.g. `admin@test.com`) and a strong password
4. Write down the credentials — you'll need them for demo

### Step 4 — Get API Keys

1. Go to **Settings → API**
2. Copy your **Project URL** and **anon public key**

### Step 5 — Local Development

```bash
# Clone and install
git clone <your-repo-url>
cd feedback-box
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local — fill in your Supabase URL and anon key

# Start dev server
npm run dev
```

Your `.env.local` should look like:
```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 6 — Push to GitHub

```bash
git init
git add .
git commit -m "feat: initial EchoBox setup"
git branch -M main
git remote add origin https://github.com/<your-username>/bse6-feedback-box.git
git push -u origin main
```

> ⚠️ Verify `.env.local` is NOT committed: `cat .gitignore | grep env`

### Step 7 — Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → sign in with GitHub → **Add New Project**
2. Import your repository
3. Before deploying, open **Environment Variables** and add:
   - `VITE_SUPABASE_URL` → your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` → your Supabase anon key
4. Click **Deploy** → wait ~45 seconds

### Step 8 — Configure Supabase Auth

1. Copy your live Vercel URL (e.g. `https://bse6-feedback-box.vercel.app`)
2. In Supabase → **Authentication → URL Configuration**
3. Set **Site URL** to your Vercel URL
4. Add the same URL to **Redirect URLs**
5. Click **Save**

---

## ✅ Pre-Evaluation Checklist

| | Item |
|---|---|
| ☐ | Feedback form visible without signing in |
| ☐ | Anonymous submission works + shows confirmation |
| ☐ | Row appears in Supabase Table Editor |
| ☐ | Admin login works on live URL |
| ☐ | Dashboard shows all submitted feedback |
| ☐ | Admin controls NOT visible when signed out |
| ☐ | Realtime: open 2 tabs, submit in one, appears in dashboard without refresh |
| ☐ | Mark as reviewed works + persists after refresh |
| ☐ | Delete works immediately |
| ☐ | Sign out returns to public form |
| ☐ | GitHub repo is public with 3+ meaningful commits |

---

## 🔐 Security Model

| Operation | Policy | Reason |
|---|---|---|
| INSERT | `WITH CHECK (true)` | Anonymous submissions — no auth required |
| SELECT | `auth.role() = 'authenticated'` | Only admin can read submissions |
| UPDATE | `auth.role() = 'authenticated'` | Only admin can mark reviewed |
| DELETE | `auth.role() = 'authenticated'` | Only admin can delete |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Auth & API | Supabase (BaaS) |
| Database | Supabase PostgreSQL |
| Realtime | Supabase Realtime (WebSocket) |
| Hosting | Vercel |
| Fonts | Syne + DM Sans + DM Mono |

---

*Bahria University — Department of Software Engineering | Cloud Computing Lab 10 | Instructor: Engr. Salman Zafar*
