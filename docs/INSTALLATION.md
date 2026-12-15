# Installation & Local Development Guide

## Prerequisites

- **Node.js** `v20.11+` or `v22 LTS` and **npm** `v10+`
- **Git** `v2.40+`
- Free **Supabase** project (`https://supabase.com`)
- Free **Google AI Studio** API key (`https://aistudio.google.com`, billing disabled / free tier)

## Step-by-Step Setup

1. **Open Project Directory**:
   ```bash
   cd HAQ-PAKISTAN
   ```
2. **Configure Environment Variables**:
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `GEMINI_API_KEY`
   - `HAQ_SESSION_SIGNING_SECRET` (random 32+ character string)
   - `HAQ_INITIAL_ADMIN_EMAIL` (your admin/reviewer email)

3. **Apply Supabase SQL Migrations**:
   Open your Supabase Dashboard → **SQL Editor** and run in order:
   1. `supabase/migrations/0001_haq_core_schema_and_rls.sql`
   2. `supabase/migrations/0002_hybrid_rag_and_storage.sql`

4. **Install Dependencies**:
   ```bash
   npm install
   ```

5. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000`.

6. **Verify TypeScript, Unit Tests & Production Build**:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```
