# Daily Prayer Mobile App

A mobile-friendly Next.js app that shows a daily prayer after user login and includes a built-in CMS dashboard so you can draft and publish prayers each day.

## Features
- Simple login experience on `/`
- Daily prayer display pulled from backend API (`/api/prayers/today`)
- CMS dashboard at `/admin`
- Draft + publish flow for prayers
- JSON-backed persistence (`data/prayers.json`) for quick setup

## Setup

1. Install dependencies:

```bash
npm install
```

2. Add environment variables to `.env.local`:

```bash
CMS_ADMIN_KEY=your-secure-admin-key
```

3. Start the app:

```bash
npm run dev
```

4. Open:
- App: `http://localhost:3000`
- CMS: `http://localhost:3000/admin`

## CMS workflow
1. Go to `/admin`.
2. Enter your `CMS_ADMIN_KEY` and connect.
3. Create a draft prayer.
4. Click **Publish now** to make it available to users.
5. When users log in on `/`, they receive the latest published prayer for today.

## Notes
- The seed data includes one published prayer in `data/prayers.json`.
- For production deployments, replace JSON file storage with a database (PostgreSQL, MySQL, etc.) and proper auth.
