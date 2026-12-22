# Resident accounts

The guest pass is still stored on the current device. Signing in is optional. The new private `resident_entries` table stores individual favorites, explored floors, watches, events and Cold Case notes (no purchase or claim status). The database migration is in `resident-pass.sql` and is already applied to the existing jonswaii-gallery project. Only an authenticated, non-anonymous owner can access their own rows; unrelated existing gallery tables are untouched.

## Auth deployment
- Supabase Auth must allow email sign-in and new user registration.
- Add exactly `https://jonswaii.com/resident/` to the Auth redirect URLs. Preserve all other existing URLs and the site URL because this project serves other applications.
- Confirm the project's SMTP settings and rate limits. Supabase's default SMTP service is restricted to project team addresses; public sign-in requires a correctly configured custom SMTP provider. Do not put SMTP credentials into this repository.
- Test sign-in from a non-team email, verify that the link returns to the resident page in the sending browser, then test save/reload on a second device, sign-out, and explicit guest import. Real email delivery has not yet been verified.
- Existing anonymous gallery connections use separate auth storage and do not adopt a resident session.
- Offline account writes are retried while the tab remains open; unsynced writes trigger a leave warning. Guest pass data is never automatically imported.

## Restore
The pre-account site is preserved on branch `backup/pre-resident-auth-2026-12-22`. Do not remove the database table as part of a visual rollback: residents may already have stored data.
