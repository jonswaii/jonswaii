# Sanctuary Sessions (rooftop)

- `js/sanctuary.js`: multiplayer and the community hub. Loads only when someone reaches the roof.
- `sanctuary.sql`: tables, row-level security, rate limits, admin RPC. **Must be applied before this branch goes live.**
- `supabase/functions/sanctuary-stripe`: tenancy webhook. Needs `STRIPE_WEBHOOK_SECRET` and `SANCTUARY_PAYMENT_LINK` in Supabase secrets.
- `config.js` → `sanctuary`: documentary link, tenancy checkout link, courses, downloads, resources.
- `admin.html`: reports, bans, stage applications, events, welcome beats, vault.

## Courses
- Tables `sanctuary_lessons`, `sanctuary_purchases`, `sanctuary_progress`, `sanctuary_course_links` (Supabase migrations `sanctuary_courses` and `sanctuary_fix_link_checks`).
- Lesson video and text are only readable by owners, or by anyone when the lesson is free and published. `sanctuary_outline()` exposes titles only.
- Edit lessons in `admin.html`. To sell one: make a Stripe payment link, add its `plink_` id to `sanctuary_course_links`, put its URL and price in `config.js`, and deploy the webhook.

## Rules
Walking, waving and clapping need no account. Chat, messages, posts, profiles, blocks and reports need a signed-in resident.
The visitor count is Realtime presence only. Nothing is simulated.

## Known limits
- Presence names come from the visitor's browser, so a guest can copy someone's display name on the roof. Messages, chat and posts are tied to the real account.
- Sign-in emails need custom SMTP and the redirect URL in RESIDENT.md.

## Rollback
Point `main` back to `6bf0e56`. Leave the tables in place.
