# Jon Swaii

The whole site is one 3D loft gallery: `index.html` + `building.css`.
Outside is a line drawing of the building; tap the door to go in.
Inside you see the whole room; tap any piece and the camera walks up to it.

- Paintings: photos in `art/`. Each piece is a `class="it"` block on a wall in `index.html`,
  and its position is listed in the ITEMS data in the script at the bottom.
- Records: mp3s in `music/`, listed under `unreleased` in `config.js`.
- TV: `latestVideoId` in `config.js`.
- Radio: put the podcast link in `podcast` in `config.js` and the radio tunes in.
- Deep links: `/#u1`, `/#u2`, `/#ifl`, `/#ltd`, `/#rec`, `/#tv`, `/#radio`, `/#exit`.

## Turning on the online parts
The guestbook, shared paint wall, sign-ups and "who's here" need a free Supabase project.
1. Make a free account at supabase.com and create a project.
2. In the project: SQL Editor, New query, paste all of `supabase.sql`, Run.
3. Project Settings, API: copy the Project URL and the `anon` public key into `supabase` in `config.js`.
Read sign-ups and delete any guestbook note under Table Editor.

## Other switches in config.js
- `art.u1.voice` / `art.u2.voice`: a voice note for each painting.
- `party`: title, start time, file and length for a listening party.

## Auction room
- The black AUCTION door (front wall, right corner) leads to the auction room. It sits empty with "Next piece: TBA" until an auction is live.
- Run auctions from `admin.html` (not linked anywhere; passcode-protected). Pick a piece, set starting bid, minimum raise, open/end times. Bids in the last 2 minutes add 2 minutes.
- Bids and contacts live in Supabase (`auctions`, `bids`); contacts are only visible on the admin page. The admin page also shows the Nobody List, inquiries and visitor counts.
