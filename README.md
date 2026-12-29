# SteadyPace 2.0 — 4-Step Setup (Minimal Effort)

Everything is already built — you write **zero code**. Follow these 4 quick steps once (~10 minutes) to get **private login, cloud sync, and an iPhone Home Screen app**.

---

### Step 1 · Create a free Supabase project (~2 min)
1. Go to [supabase.com](https://supabase.com) → **Start your project** → create a free project.
2. Open **SQL Editor** in the left menu → **New query**.
3. Copy and paste the entire contents of [`supabase/setup.sql`](supabase/setup.sql) → click **Run**.

*(Optional, recommended for iPhone Home Screen sign-in:)*
- Under **Authentication → Email Templates → Magic Link**, replace the link with `{{ .Token }}` so emails send a **6-digit code** you type right inside the iPhone app without leaving to Safari.

### Step 2 · Copy your 2 public keys (~1 min)
In Supabase go to **Project Settings → API** and copy:
- **Project URL** → `VITE_SUPABASE_URL`
- **anon / publishable key** → `VITE_SUPABASE_ANON_KEY`

*(Never use the `service_role` key in the frontend.)*

### Step 3 · Put it live on Vercel (~5 min)
1. Upload this `steadypace-app` folder to a **GitHub** repo (or connect via Vercel CLI).
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Under **Environment Variables**, paste:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**.
5. Copy your new `https://….vercel.app` link and paste it into Supabase → **Authentication → URL Configuration → Site URL & Redirect URLs**.

### Step 4 · Add it to your iPhone Home Screen (~30 sec)
1. Open your live link in **Safari** on your iPhone.
2. Tap the **Share** icon → **Add to Home Screen** → **Add**.
3. It now launches fullscreen with the SteadyPace ceramic wave icon, safe-area padding for the Dynamic Island & Home Indicator, offline shell caching, and cloud sync!

---

### Local testing (optional)
```bash
npm install
npm run dev
```
*(Without `.env.local`, SteadyPace runs seamlessly in local-device mode.)*
