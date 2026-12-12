/* =========================================================
   EDIT HERE. All your links and lists live in this one file.
   ========================================================= */
var SITE = {
  spotify: "https://open.spotify.com/artist/4YPy9Sft4BXfXqGPImfPQm",
  appleMusic: "",      // Apple Music artist link
  youtube: "https://www.youtube.com/@jonswaii",
  latestVideoId: "iv-OUBYvlTk",
  // More videos: paste each video link here (newest first). Titles are optional.
  videos: [
    { link: "https://youtu.be/iv-OUBYvlTk", title: "Latest" }
  ],

  podcast: "",         // Spotify podcast show link, e.g. https://open.spotify.com/show/XXXX
  podcastName: "The Podcast",

  // Unreleased: upload mp3s into the music/ folder, then list them here
  unreleased: [
    { title: "The Remarkable Nobody", note: "Unreleased · Jon Swaii", file: "music/the-remarkable-nobody.mp3" },
    { title: "Violent Coffs", note: "Unreleased · Jon Swaii", file: "music/violent-coffs.mp3" },
    { title: "Rude Boy", note: "Unreleased · Jon Swaii", file: "music/rude-boy.mp3" },
    { title: "Gold (feat. Emma)", note: "Unreleased · Jon Swaii", file: "music/gold.mp3" },
    { title: "See It All", note: "Unreleased · Jon Swaii", file: "music/see-it-all.mp3" },
    { title: "Cycles", note: "Unreleased · Jon Swaii", file: "music/cycles.mp3" },
    { title: "Lennox", note: "Unreleased · Jon Swaii", file: "music/lennox.mp3" },
    { title: "Get Busy", note: "Unreleased · Jon Swaii", file: "music/get-busy.mp3" },
    { title: "Bleed on the Paper", note: "Unreleased · Jon Swaii", file: "music/bleed-on-the-paper.mp3" },
    { title: "More to Life", note: "Unreleased · Jon Swaii", file: "music/more-to-life.mp3" },
    { title: "My Peace", note: "Unreleased · Jon Swaii", file: "music/my-peace.mp3" },
    { title: "The Shore", note: "Unreleased · Jon Swaii", file: "music/the-shore.mp3" },
    { title: "The Bounce", note: "Unreleased · Jon Swaii", file: "music/the-bounce.mp3" },
    { title: "Still I Block", note: "Unreleased · Jon Swaii", file: "music/still-i-block.mp3" }
  ],


  // Voicemail on the payphone: an mp3 in music/ (leave "" and it plays a bar from one of the songs)
  voicemail: "",

  // Listening party: everyone in the building hears it at the same moment.
  // start: date/time with your timezone, e.g. "2026-12-19T20:00:00-05:00". minutes: how long it runs.
  party: { title: "", start: "", file: "", minutes: 60 },

  // Database for the guestbook, the shared paint wall, sign-ups and "who's here" (see supabase.sql)
  supabase: { url: "https://kwtdqggywbiysgsfmgtj.supabase.co", key: "sb_publishable_0O2D2kAhOj3W-X6CDw7GLA_ZA3O2Mk3" },

  // What's inside the locked glass case in the auction room (opens once someone finds every hidden face).
  secret: { title: "You looked closer than most.", text: "The next piece goes to the Nobody List before anyone else sees it. Get on it and you’re on the inside." },

  // Plays when someone opens the door. Fades out as soon as they play anything else. Set file:"" to turn it off.
  doorSong: { title: "The Remarkable Nobody", file: "music/the-remarkable-nobody.mp3", volume: 0.6 },

  // Paintings: story, size and prices show on each piece's card in the gallery. Leave "" to hide.
  art: {
    u1: { title: "The Belt or the Whip, I’m Numb Either Way", img: "art/07.jpg", voice: "", year: "2026", medium: "Oil, spray paint, oil pastel, and fire on plywood", size: "36\" × 48\"",
          desc: "A face that took the hit and stopped flinching. The black eye is still there and the gold still shines. The pain never left; it just stopped registering. This piece speaks on what we get used to so we can survive.",
          original: "$950", prints: "from $45" },
    u3: { title: "I Ain’t as Dumb as You Thought", img: "art/09.jpg", voice: "", year: "2026", medium: "Oil, spray paint, oil pastel, and fire on plywood", size: "36\" × 48\"",
          desc: "“Dumb nigga” chants the cracks who miseducated you. Told you the only difference between you and a monkey is that you are hairless. “I ain’t as dumb as you thought” mumbles the miseducated nigga. Believe me, life with a sword means you better stay protected.",
          original: "$1,500", prints: "from $45" },
    u4: { title: "I Fed It Once and Now It Lives Here", img: "art/10.jpg", voice: "", year: "2026", medium: "Acrylic, oil paint, oil pastel, charcoal, and fire on plywood", size: "36\" × 48\"",
          desc: "Something’s always whispering. It don’t yell, it don’t have to. It sits on your shoulder with that yellow eye and tells you what you already wanted to hear. He’s the one screaming. The voice stays calm.",
          original: "$1,500", prints: "from $45" },
    u5: { title: "Medusa We Love U", img: "art/11.jpg", voice: "", year: "2026", medium: "Oil pastel, acrylic, and fire on a found poster and plywood", size: "48\" × 48\"",
          desc: "Everybody looked and nobody turned to stone. She was the one who froze. They put her face on every wall and called it love, and the snake finally showed up when it was too late to bite.",
          original: "on request", prints: "from $45" },
    u2: { title: "Grandma Taught Me Which Words Get You Killed", img: "art/08.jpg", voice: "", year: "2026", medium: "Mixed media, flag, and fire on plywood", size: "36\" × 48\"",
          desc: "This piece speaks on America taping Black America’s mouth shut with its own flag. The two eyes it gave you are blind; only the third eye sees. A poem runs down the side for everything the mouth can’t say.",
          original: "$1,200", prints: "from $45" }
  },

  // Crush Depth vault: plays from the room through the mouth
  vault: [
    { title: "I Need You to Keep It", note: "Unreleased · Jon Swaii", file: "music/i-need-you-to-keep-it.mp3" },
    { title: "Ask But Don't Cry", note: "Unreleased · Jon Swaii", file: "music/ask-but-dont-cry.mp3" },
    { title: "Pride Broken", note: "Unreleased · Jon Swaii", file: "music/pride-broken.mp3" },
    { title: "Where We Going", note: "Unreleased · Jon Swaii", file: "music/where-we-going.mp3" },
    { title: "Boomerang (feat. Dru Kelly, rough)", note: "Unreleased · Jon Swaii", file: "music/boomerang.mp3" },
    { title: "Slow'Mo", note: "Unreleased · Jon Swaii", file: "music/slow-mo.mp3" },
    { title: "Putrid", note: "Unreleased · Jon Swaii", file: "music/putrid.mp3" }
  ],

  // Shop: art = photo in the art/ folder, link = checkout link (leave "" until ready)
  merch: [
    { name: "Untitled 03 Tee", art: "art/03.jpg", price: "$35", link: "" }
  ]
};
