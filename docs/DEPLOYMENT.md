# Deployment Guide (GitHub, Vercel Hobby & Supabase Free Tier)

> **Budget & Approval Policy**: Deploy strictly within **$0 Free Tiers** (GitHub Free, Vercel Hobby non-commercial, Supabase Free Tier, Google AI Studio Free Tier). **Never deploy to Production (`main`) or run destructive database migrations without explicit owner approval.**

## 1. Git Branching Workflow

- `feature/*` — Feature and module development branches
- `develop` — Integration branch mapped to **Vercel Preview Deployments**
- `main` — Production branch (locked behind explicit user approval gate)

## 2. Supabase Backend Setup (`haq-ai`)

1. Open Supabase Project Dashboard (`https://maqffpwkpbutxafljuup.supabase.co`).
2. In **SQL Editor**, execute:
   - `supabase/migrations/0001_haq_core_schema_and_rls.sql`
   - `supabase/migrations/0002_hybrid_rag_and_storage.sql`
3. In **Authentication → URL Configuration**:
   - Set **Site URL** to your preview/production URL.
   - Add Redirect URLs:
     - `http://localhost:3000/auth/callback`
     - `https://*.vercel.app/auth/callback`

## 3. Vercel Hobby Configuration (`haq-pakistan-ai`)

Configure the following Environment Variables in **Vercel Project Settings → Environment Variables** (for `Preview` and `Development`; add `Production` only upon final approval):

- `NEXT_PUBLIC_APP_NAME` = `HAQ Pakistan AI`
- `NEXT_PUBLIC_APP_URL` = `https://<your-vercel-domain>.vercel.app`
- `NEXT_PUBLIC_DEFAULT_PROVINCE` = `PK-PB`
- `NEXT_PUBLIC_SUPABASE_URL` = `https://maqffpwkpbutxafljuup.supabase.co`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = `<publishable-key>`
- `AI_PROVIDER` = `gemini`
- `AI_MODEL` = `gemini-2.5-flash`
- `GEMINI_API_KEY` = `<google-ai-studio-free-tier-key>`
- `HAQ_SESSION_SIGNING_SECRET` = `<strong-random-32-byte-secret>`
- `HAQ_INITIAL_ADMIN_EMAIL` = `<owner-admin-email>`

## 4. Preview Verification Before Production

1. Push `develop` branch to private GitHub repository `haq-pakistan-ai`.
2. Verify the generated **Vercel Preview URL** across mobile and desktop in both Urdu RTL and English LTR.
3. Confirm authentication callbacks, RLS isolation, and zero exposed secrets in client bundles before requesting owner approval to merge `develop` → `main`.
