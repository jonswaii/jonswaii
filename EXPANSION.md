# Building expansion — resident pass, control room, roof

This release extends the existing site and does not replace the original artwork, shop, live auction RPC, upload/pickup flow, or NFC claim backend.

## Publish an exhibition
Edit the `exhibitions` array in `config.js`. Each entry requires a unique id, title, ISO date/time with timezone, and end time (or minutes). Set room to gallery, listen, roof, theater or auction. A listing appears in the resident pass Events tab until its end. Calendar reminders are real .ics events, not outbound emails. No date or exhibition is invented by the site. The existing `party` config appears when a title, date and audio file are set; its existing synchronized player remains intact.

## Publish separate stems
On an existing `unreleased` track object, add `stems: [{name:"Drums",file:"music/stems/song-drums.wav"},{name:"Vocals",file:"music/stems/song-vocals.wav"}]`. Upload files aligned to the same start time. The studio can decode and play up to 8 channels from a common Web Audio clock. Visitors can also choose local files to audition; these do not upload. Existing collaboration submissions are made only through the booth. No mix is described as AI-separated stems.

## Resident pass
Saved artworks, records, explored floors and case notes are stored on the visitor's current browser/device. This is not an authenticated account, verified purchase history, proof of ownership, or server-synced profile. The existing Nobody List remains the actual signup path. For authenticated residency, provision a dedicated table with user-id RLS, verified email redirects, and a checkout integration for confirmed purchase history. Do not infer purchases from a shop click.

## Auctions and Cold Case
Watchlists are device-local shortcuts; calendar reminders are user-installed. Bids still use the existing `place_bid` RPC and final confirmation. The notebook reads actual public drop case data via the existing `drops_public` RPC. NFC claim and original ownership remain server-controlled. No direct messaging or notification integration is added by this release.

## Rooftop
A ninth, lazily constructed 3D rooftop is reachable from the apartment or elevator. The skyline is fictional; it is not a real location or a representation of a specific existing skyline.
