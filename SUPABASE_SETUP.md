# Supabase setup for authentication (manual steps)

Everything the code can do is already done. These steps must be done **by you** in the Supabase
dashboard, because they are project settings, not code. Do them in this order.

Your project URL is in `.env`. Dashboard: https://supabase.com/dashboard → open your project.

---

## 1. Environment variables

1. Copy `.env.example` → `.env` (you already have one; check the names are exactly these):
   ```
   VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
2. Both values are in **Project Settings → API Keys**. Use the **Publishable** key
   (or the legacy `anon` key).
3. **Never** use the **Secret** key (`sb_secret_…`) or the legacy **`service_role`** key. They bypass
   every security rule. The app refuses to start if it sees one.
4. Restart `npm run dev` after any change. Vite reads `.env` only at startup.
5. On your host (Vercel / Netlify) add the same two variables in the project's *Environment
   Variables* settings and redeploy. `.env` is git-ignored and is not uploaded.

> `.env.example` used to contain your real URL/key and the wrong prefix (`NEXT_PUBLIC_`, which is for
> Next.js). It now has placeholders. The publishable key is designed to be public, so nothing
> was leaked, but example files should not carry real values.

## 2. Create the database table and security rules (required)

1. **SQL Editor → New query**.
2. Paste the entire contents of `supabase/migrations/20261122120000_auth_profiles.sql` and click **Run**.
   It is safe to run again.
3. This creates `public.profiles`, turns on Row Level Security, creates the sign-up trigger and
   back-fills profiles for any users that already exist.

Check it worked: **Table Editor → profiles** exists with a shield icon (RLS enabled), and
**Authentication → Policies** shows `profiles_select_own` and `profiles_update_own`.

## 2b. Create workspace management tables and security rules (required for Phase 3)

1. **SQL Editor → New query**.
2. Paste the entire contents of `supabase/migrations/20261123120000_spaces_management.sql` and click **Run**.
   It is safe to run more than once.
3. This creates `public.workspaces` and space-scoped child tables (`tasks`, `files`, `connected_apps`,
   `code_projects`, `code_versions`), turns on Row Level Security with `(select auth.uid()) = user_id`,
   sets up minimal privileges for authenticated users, and configures cascade deletes.

Check it worked: **Table Editor → workspaces** exists with a shield icon (RLS enabled), and
**Authentication → Policies** shows `workspaces_select_own`, `workspaces_insert_own`,
`workspaces_update_own`, and `workspaces_delete_own`.

## 2c. Create Smart Code Vault tables, version tracking & Storage rules (Phase 12)

1. **SQL Editor → New query**.
2. Paste the entire contents of `supabase/migrations/20261124120000_smart_code_vault.sql` and click **Run**.
   It is safe to run more than once.
3. This creates:
   - Enhanced `public.code_projects` with `repo_url`, `language`, and `current_version_id`.
   - Enhanced `public.code_versions` with `is_current`, `version_notes`, `file_name`, and `snippet_language`.
   - Safe Row Level Security policies for code projects and version history.
   - Storage bucket `space-files` policies ensuring isolated paths (`code-vault/<userId>/<projectId>/...`).
   - Guarantees that historical versions are NEVER permanently overwritten.

Check it worked: **Table Editor → code_projects** and **code_versions** exist with RLS enabled, and
**Storage → Buckets** contains `space-files`.

## 2d. Space invites (required before inviting people)

1. **SQL Editor → New query**.
2. Paste the entire contents of `supabase/migrations/20261126120000_space_invites.sql` and click **Run**.
   Run it after the spaces, files, and code vault migrations. It is safe to run again.
3. This creates `workspace_members` and `workspace_invites`, plus functions to invite, accept,
   decline, revoke, remove, and leave. Members can open a shared space. Only the owner can
   edit or delete the space, or send invites.

If you later re-run `20261123120000_spaces_management.sql`, run the invites file again so the
membership policies are restored.

## 3. Tell Supabase which URLs it may send people back to (required)

**Authentication → URL Configuration**

| Setting | Value |
|---|---|
| **Site URL** | Your production address, e.g. `https://multispace.example.com` (for local-only work: `http://localhost:5173`) |
| **Redirect URLs** | `http://localhost:5173/**` and `https://multispace.example.com/**` (add your preview domains too) |

The app sends people to `/auth/callback` (confirm e-mail) and `/reset-password` (reset). If an
e-mail link opens the wrong page or says the redirect is not allowed, this list is the cause.
The `/**` form is used because the client appends a small query parameter to these links.

## 4. E-mail sign-in settings

**Authentication → Sign In / Providers → Email**

- **Enable Email provider**: on.
- **Confirm email**: your choice.
  - **On (recommended):** new users must click a link before they can log in. The app handles this
    (shows "Check your email", offers "Resend", and handles the link).
  - **Off:** users are logged in immediately after signing up. Also handled.
- **Minimum password length**: set to **8** and require letters + digits, so the server rule matches
  the checklist the sign-up form shows. (The server's rule always wins; the app shows a friendly
  message if it rejects a password.)

**Authentication → Email Templates**: leave the defaults. They use `{{ .ConfirmationURL }}`, which is
what this app's one-time-code (PKCE) flow expects. Don't switch them to custom token links.

## 5. E-mail delivery (needed before real users)

Supabase's built-in e-mail sender is for testing: it is heavily rate-limited and may only deliver to
members of your Supabase organisation. Before inviting real users, configure your own provider in
**Project Settings → Authentication → SMTP Settings** (e.g. Resend, Postmark, SendGrid, Amazon SES).
If sign-up works but no e-mail ever arrives, this is the first thing to check.

## 6. Optional hardening

- **Authentication → Attack Protection**: enable CAPTCHA and leaked-password protection if your plan allows.
- **Authentication → Sessions**: set session lifetime / inactivity timeout if you want people logged
  out after a while (the default keeps them logged in until they sign out).
- **Allow new users to sign up**: turn off if the app should be invite-only.

## 7. SPA rewrite on your host

Deep links such as `/reset-password` must serve `index.html`.

- **Netlify:** file `public/_redirects` containing `/*  /index.html  200`
- **Vercel:** file `vercel.json` containing `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`

---

## 8. Verify it (please do this)

1. **Database rules (no accounts needed):**
   - Profiles: SQL Editor → paste `supabase/tests/profiles_rls.test.sql` → Run. Must end with **ALL RLS TESTS PASSED**.
   - Workspaces: SQL Editor → paste `supabase/tests/workspaces_rls.test.sql` → Run. Must end with **ALL WORKSPACE RLS TESTS PASSED**.
   Both leave zero test data behind (rolled back transaction).
2. **Through the real API:** create two test accounts (sign up in the app and confirm them, or
   Authentication → Users → *Add user* with **Auto Confirm** ticked), then:
   ```
   TEST_USER_A_EMAIL=a@example.com TEST_USER_A_PASSWORD='...' \
   TEST_USER_B_EMAIL=b@example.com TEST_USER_B_PASSWORD='...' \
   npm run verify:rls
   npm run verify:spaces
   npm run verify:vault
   npm run verify:apps
   npm run verify:resources
   ```
   Every line must say PASS. (Type the passwords in the shell; do not save them in a file.)
3. **Click through once by hand:** sign up → confirm e-mail → land on Dashboard → refresh (still
   logged in) → sign out → *Forgot password* → click e-mail link → choose new password → log in.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| "Supabase isn't set up yet" screen | `.env` missing / wrong names / dev server not restarted |
| "Database error saving new user" when signing up | Step 2 not run, or it failed part-way: run it again |
| Name shows as the start of the e-mail address | Profile row missing: re-run step 2 (it back-fills) |
| E-mail link opens the Site URL instead of the right page | Step 3 redirect list |
| Reset/confirm link says "same browser" | The link was opened in a different browser than the one used to request it (by design: one-time codes are tied to the requesting browser). Request a new link |
| "We've sent several emails recently" | Supabase e-mail rate limit; wait, or set up custom SMTP (step 5) |
