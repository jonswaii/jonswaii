# Beat store (Studio, floor 3)
- `js/beats.js`: the shelf, license, checkout and download screens. `beatWall()` in `js/gallery.js`: the 3D wall.
- `models/beatwall.glb` + `.jpg`: modeled and lit in Blender, light baked into one texture, drawn unlit.
- Schema: Supabase migration `beat_store` (`beats`, `beat_files`, `beat_orders`, RPC `beats_admin`). Buckets: `beat-previews` (public, 60 s), `beat-files` (private).
- Supabase function `beat-store` (source lives in Supabase): `info`, `checkout`, `deliver`, `upload`, `remove`, `sync`. License text is in there.
- Secret: `STRIPE_BEATS_KEY`, a restricted Stripe key with write access to Checkout Sessions only. No key, no checkout; shoppers are told to message Jon.
- An order link is `/?order=<id>`. It only works while Stripe says the order is paid and Jon hasn't pulled access in `admin.html`.
- Refunds: refund in Stripe, then "Pull access" in `admin.html`.

## Tapes
- Migration `beat_tapes`: `tapes`, `tape_beats`, RPC `beats_admin` actions `tape_save`/`tape_del`, `tape_hold` (service role only).
- Public tape: listener copy (`listen` order, MP3s, numbered) or leases off the same tape (`cart` order). Link: `/?listen=<tape id>`.
- Personal tape: `/?tape=<tape id>`. Never listed or readable from the browser; the function opens it. Full beats and voice notes on 3 hour links. Holds its beats for 48 hours, once.
- WAVs get a full-length 192k MP3 (`beat-files/listen/`) so listeners never receive the WAV. Made in the admin page with `js/lame.js` (lamejs 1.2.7, LGPL).

## Folders and singles
- `beats.category`: `song`, `sale` (lease/exclusive) or `vibe` (listening only). Migration `beat_folders_and_singles`.
- A single is a hidden one-track tape (`tapes.single`), managed by `_beat_single()`, bought with the normal `listen` order.
- `js/bpm.js` estimates BPM in the browser at upload. It can land on half or double time; `admin.html` has 1/2 and x2 buttons.

## Live sit-down
- `js/live.js`, opened by `/?live=<personal tape id>#listen` (Jon's side adds `&host=1`, which only picks the name and the clock; it grants nothing).
- Two browsers share a flat key map over the Realtime channel `sit-<tape id>`, newest timestamp wins. Kept beats, notes, marks and next moves are saved in `tapes.live` through `beat-store` `live_save` -> `tape_live_merge()` (service role only). Migration `live_sit_down`.
- Playback: each side loads the beat, works out where it should be from a shared clock, and nudges speed or seeks to stay there. The private link is the key, so treat it like one.
