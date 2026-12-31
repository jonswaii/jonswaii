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

## Song requests
- Members upload their own MP3/M4A in the DJ tab. It plays right away for the whole roof, or joins the line if somebody is on. Jon can take songs down in `admin.html`.
- Signed-in people get one skip vote and one up-next vote. More than half of the signed-in people on the roof skips it. Votes and the line are in `sanctuary_votes` and `sanctuary_line`; the public tally is on `sanctuary_deck`.
- The crowd size for a skip comes from the voter's browser, so a determined cheater with an account could force a skip.
- Schema lives in Supabase migrations `sanctuary_song_requests`, `sanctuary_song_no_swap` and `sanctuary_songs_instant_and_votes` (tables `sanctuary_tracks`, `sanctuary_deck`; private bucket `sanctuary-songs`).
- Limits: 20 s to 8 min, 20 MB, 5 uploads a day, one song at a time, 10 minutes between spins per person.
- `supabase/functions/sanctuary-song-sign` lets the admin page play uploaded songs.
- Orange Blind's recorded lines are `music/ob/N.mp3`; `djVoice` in `config.js` is how many exist. Lines past that show as text only.

## Rules
Walking, waving and clapping need no account. Chat, messages, posts, profiles, blocks and reports need a signed-in resident.
The visitor count is Realtime presence only. Nothing is simulated.

## Known limits
- Presence names come from the visitor's browser, so a guest can copy someone's display name on the roof. Messages, chat and posts are tied to the real account.
- Sign-in emails need custom SMTP and the redirect URL in RESIDENT.md.

## Rollback
Point `main` back to `6bf0e56`. Leave the tables in place.

## Live Night (/live/)
- `live/` is the page (before, during, after). `js/onair.js` shows it in the lobby, on the roof and on the no-3D pages from `announce_at` on. Host controls: `admin.html` → Live Night. Schema: `live.sql` (migration `live_night`).
- Songs play from the site, in sync, `lag` seconds after Jon taps Play. His voice comes from the YouTube link, which gets muted during songs. Never play the songs through the stream.
- Sign-up needs no account. Each artist gets a private key (`/live/?me=<key>`) for their results. Hearts are one per browser, so treat them as a guide.
