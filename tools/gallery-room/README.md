# The Gallery at night
- `tiles.py` draws the brick, charred plank, beam wood and concrete tiles.
- `room.py -- 1 110 OUTDIR` models the room in Blender (bpy) at site scale and bakes the light (about 13 minutes).
- `comp.py OUTDIR` cleans the light maps, writes `models/gallery/`, and prints the scale and lens values for `NIGHT` in `js/gallery.js`. Bump `NIGHT.v` after.
- Which painting gets the front wall: `hero` in `config.js`. No re-bake needed, all pieces are the same size.
- The old white room: branch `backup/gallery-before-night-2026-12-25`.
