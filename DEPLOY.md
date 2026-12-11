# One-Click Cloud Deployment Guide — Rama Restaurant, Mandsaur

This repository is pre-configured with **`render.yaml`** (Express + Socket.IO + MongoDB backend) and **`netlify.toml`** (React + Vite frontend), plus **automatic first-boot database seeding** (`AUTO_SEED=true`).

---

## Step 1: Push to GitHub
Create a new GitHub repository (e.g. `rama-restaurant-mandsaur`) and push this unzipped folder:

```bash
cd rama-restaurant-mandsaur
git init
git add .
git commit -m "Rama Restaurant Mandsaur website + full SaaS POS"
git branch -M main
git remote add origin https://github.com/<your-username>/rama-restaurant-mandsaur.git
git push -u origin main
```

> `.gitignore` automatically excludes `.env` files so your MongoDB Atlas password is never committed to GitHub.

---

## Step 2: Deploy Backend + Auto-Seed Database on Render
1. In **MongoDB Atlas → Network Access**, click **Add IP Address → Allow Access from Anywhere (`0.0.0.0/0`)**.
2. Go to [render.com](https://render.com) → **New → Blueprint** and select your `rama-restaurant-mandsaur` GitHub repo.
3. Render automatically reads `render.yaml` and prompts for two variables:
   - `MONGO_URI`: Your Atlas connection string (use `/rama-restaurant-mandsaur?` as the database name for a clean seed).
   - `FRONTEND_URL`: Your Netlify URL (you can update this right after Step 3).
4. Click **Apply**. On first startup, `AUTO_SEED=true` automatically creates Rama Restaurant's Mandsaur settings, 3 staff accounts, 16 pure-veg dishes, modifiers, and 8 floor-plan tables (only when the database is empty).
5. Copy your live Render URL (e.g. `https://rama-restaurant-mandsaur-api.onrender.com`).

---

## Step 3: Deploy Frontend on Netlify
1. Go to [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project → GitHub** and select `rama-restaurant-mandsaur`.
2. Netlify automatically reads `netlify.toml` (`base: client`, `publish: dist`, SPA redirects).
3. Add two Environment Variables in Netlify before clicking **Deploy**:
   - `VITE_API_URL` = `https://<your-render-url>/api`
   - `VITE_SOCKET_URL` = `https://<your-render-url>`
4. Click **Deploy site**.

---

## Staff POS Login Credentials (Auto-Seeded)
Open `https://<your-netlify-site>/login`:
- **Admin:** `admin@ramarestaurant.in` / `12345`
- **Cashier:** `cashier@ramarestaurant.in` / `12345`
- **Kitchen (KDS):** `kitchen@ramarestaurant.in` / `12345`
