# Floxo Admin

Internal admin dashboard for the Floxo team. This application is not intended for end customers.

## Tech stack

- [Vite](https://vite.dev/) with [React 19](https://react.dev/) and TypeScript
- [React Router](https://reactrouter.com/) for client-side routing
- [Supabase](https://supabase.com/) Auth (`@supabase/supabase-js`)
- [shadcn/ui](https://ui.shadcn.com/) components (Tailwind CSS v4)
- [Lucide](https://lucide.dev/) icons

## Getting started

1. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

2. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_URL` in `.env` to point at your Supabase project and Floxo admin API.

3. Admin users must have `role: "admin"` in `app_metadata` or `user_metadata`, or `is_admin: true` in `user_metadata`.

4. Install dependencies and run the dev server:

   ```bash
   npm install
   npm run dev
   ```

5. Production build:

   ```bash
   npm run build
   ```
