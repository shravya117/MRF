# WMS Backend (Express + Supabase)

## 1) Setup

1. Copy `.env.example` to `.env`
2. Fill `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
3. Install dependencies:

```bash
npm install
```

4. Run dev server:

```bash
npm run dev
```

Backend starts at `http://localhost:4000`.

## 2) Frontend connection

In frontend `.env.local` set:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

## 3) API routes implemented

- `POST /api/auth/login`
- `POST /api/auth/signup`
- `GET /api/gp/:gpId/setup`
- `POST /api/gp/setup`
- `GET /api/gp/:gpId/waste-entries`
- `POST /api/gp/waste-entry`
- `GET /api/mrf/:mrfId/setup`
- `POST /api/mrf/setup`
- `GET /api/mrf/:mrfId/requests`
- `PATCH /api/mrf/requests/:requestId`
- `GET /api/zp/:zpId/setup`
- `POST /api/zp/setup`
- `GET /api/zp/users`
- `POST /api/zp/users`
- `DELETE /api/zp/users/:userId`
- `GET /api/zp/dashboard`
- `GET /api/complaints`
- `POST /api/complaints`
- `PATCH /api/complaints/:complaintId`
- `GET /api/health`

## 4) Database & Supabase notes

- This backend expects a server-side Supabase key with elevated privileges (the `service_role` key). Set `SUPABASE_SERVICE_ROLE_KEY` in `.env` to the value from Supabase Project → Settings → API. Do NOT expose this key to client-side code.
- If the app returns `Invalid API key`, verify that `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` both belong to the same Supabase project. Using a publishable/anon key here will fail.
- If you see the error "Neither app_users nor profiles table exists in Supabase", run the SQL migration at `backend/migrations/001_create_app_users.sql` in your Supabase project's SQL editor to create a compatible `app_users` and `profiles` table.

The included migration is intentionally simple and creates both `app_users` (text id) and `profiles` (uuid id) variants so the backend can work with either table name. It also adds a `password_hash` column so signup/login can store and verify passwords securely.
