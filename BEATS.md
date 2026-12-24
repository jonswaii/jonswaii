# Beat store (Studio, floor 3)
- `js/beats.js`: the shelf, license, checkout and download screens. `beatWall()` in `js/gallery.js`: the 3D wall.
- `models/beatwall.glb` + `.jpg`: modeled and lit in Blender, light baked into one texture, drawn unlit.
- Schema: Supabase migration `beat_store` (`beats`, `beat_files`, `beat_orders`, RPC `beats_admin`). Buckets: `beat-previews` (public, 60 s), `beat-files` (private).
- Supabase function `beat-store` (source lives in Supabase): `info`, `checkout`, `deliver`, `upload`, `remove`, `sync`. License text is in there.
- Secret: `STRIPE_BEATS_KEY`, a restricted Stripe key with write access to Checkout Sessions only. No key, no checkout; shoppers are told to message Jon.
- An order link is `/?order=<id>`. It only works while Stripe says the order is paid and Jon hasn't pulled access in `admin.html`.
- Refunds: refund in Stripe, then "Pull access" in `admin.html`.
