# Poetry Share

A simple poetry sharing app built with Next.js, Tailwind CSS, and InstantDB. Users sign in with magic code (email) and can post poems. The home page shows all poems, newest first.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment**

   Copy the example env and set your InstantDB App ID:

   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local` and set your InstantDB App ID:

   ```env
   NEXT_PUBLIC_INSTANT_APP_ID=your_instant_app_id
   ```

3. **Push schema to InstantDB**

   If you haven’t already, push the app schema from `instant.schema.ts` to your InstantDB app (e.g. with [Instant CLI](https://www.instantdb.com/docs)):

   ```bash
   npx instant-cli login
   npx instant-cli init
   npx instant-cli push
   ```

4. **Run locally**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push your repo to GitHub (or connect your repo in Vercel).
2. In [Vercel](https://vercel.com): **Add New Project** → import the repo (e.g. the `poetry` app or the repo containing it).
3. Set **Framework Preset** to **Next.js** (Vercel will detect it).
4. Add **Environment Variable**:
   - Name: `NEXT_PUBLIC_INSTANT_APP_ID`
   - Value: your InstantDB App ID
5. Deploy. Build uses `next build`; no extra config needed for standard Next.js on Vercel.

## Tech

- **Next.js 15** (App Router)
- **Tailwind CSS**
- **InstantDB** – database and magic-code auth
