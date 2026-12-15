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
  bio: ["Jon Swaii (b. Bronx, New York) is a painter based in Richmond, Virginia. Raised between the Bronx, Italy, Albany and Florida, he came up writing and rapping before he ever burned a board.", "He works on plywood he burns and texturizes, letting the fire outline each face before building it up in oil pastel, ink and acrylic, with duct tape, American flags, glass dust and found posters pulled in. His portraits confront race and the afflictions of Black America: what we get taught, and what we get used to so we can survive."],
  book: {"title": "The Remarkable Nobody", "by": "Jon Swaii", "chapters": [{"n": "Chapter 1", "title": "Why am I here?", "paras": ["He hated the bus, it was a reminder of how boring life was.", "Everyday he would just …almost miss it. Usually about a minute or two behind.", "This led to the driver eventually recognizing him.", "The ride was long, about an hour each way, never anything new.", "But today, as he stared out of the window with a blank expression, something strange happened.", "He saw a man walking blankly in the rain, crying.", "He could only tell because the rain had just begun.", "He wondered if the man was feeling the same monotony and emptiness in life as he did….", "Valdez was born and raised in Brooklyn…he hated it.", "He felt constantly as if he was behind in some never present race, somehow always in last.", "Raised by a single mother and a rarely present father, his story was not unique.", "Memories of a lonely youth plagued him, he recalled nights spent alone in his small apartment, yearning for someone.", "Valdez was introverted, most of his time spent thinking and overthinking.", "His mother often reminisced on how absent his father was, maybe to make herself feel better he thought.", "She would talk about a day when he was about 5 years old, packed and ready to go, his father saying he’s on the way only to claim he got robbed on the way there and couldn’t make it.", "He wondered if maybe his father was telling the truth that day…", "But his mother explained this was one of many excuses.", "Growing up, Valdez had learned to rely on himself and embrace his own company.", "As he stared out the bus window, day dreaming, curious to why his life seemed to be so cliche, he couldn’t help but wonder if the man crying had a similar story.", "“why am I here“ he thought.", "Feeling the emptiness of a fully packed bus he couldn’t help but laugh silently at the irony.", "As the bus got closer to his stop, less people were present.", "Nothing unusual about this.", "“next stops you Valdez” called the driver.", "“Thanks” he called back, he sounded tired, he realized that was his first word of the day.", "He dapped up the driver and walked off the bus.", "Irritated by the sight of the deli, he walked in and tried to avoid Tony.", "Tony an older Puerto Rican guy, raised in Brooklyn and made it his entire personality.", "“This Fuckin guy, you not gonna say nothing ?”", "“Whattup Tony, my bad man, didn’t see you”", "Tony owned the deli, he loved it.", "Valdez couldn’t understand why.", "“The grills on, Manny’s in the back dumping the oil now, go help em”", "Valdez went through the back door to find Manny.", "He was already dumping it.", "Valdez asked him:", "“Hey manny, where does it go ?”", "“Where does what go ?” Manny asked.", "“The oil , where does it go ?”", "“How the fuck should I know man, no idea”", "He wondered where all that oil went and had no clue why he cared.", "As they walked back in together, manny got his stuff and left, saying nothing to anyone.", "He was cold like that, no one really questioned him either.", "Valdez headed over the bathroom, washed up and went to the grill.", "Valdez waited for his favorite customer, he hoped she was coming in that day.", "Her usual was a bacon egg and cheese with hot sauce and a pickle.", "The pickle is what caught his attention, it was unique.", "He asked her one day why she liked the pickle, she didn’t really have an answer.", "Just shrugged and said, “my grandpa always got it”", "He thought about this often, do people inherit patterns ?", "He wondered if he was repeating patterns.", "“Valdez ! Wake up my man, you gotta customer “", "“Sorry , what did you say?” Valdez asked the customer.", "“A pound of ham, half pound of Swiss and a half pound of turkey”", "Valdez gave him the ticket and went to cut the meat.", "“Lemme get a pound of Munster too”", "Valdez started to realize how rarely he was actually present.", "He always was somewhere else.", "“I’m never really there” he thought to himself as he cut the meat and cheese.", "He wondered how long ago this started, he knew living in thought wasn’t healthy, he just couldn’t help it.", "“Order 23” Valdez called out, the customer came to get it, he took it and walked off.", "Valdez could tell the attitude came due to his lack of attentiveness.", "He didn’t care.", "He didn’t care about much.", "*Ding*", "“Look who it is !”", "He heard Tony yell.", "It was her, Ivon.", "She was about 5’4, she had long brown curly hair.", "It somehow never looked greasy he thought.", "She was the most beautiful person he’d ever spoken to.", "He couldn’t help but get uncomfortable when she was around, he liked it though.", "He was in the moment in her presence.", "“Hey Tony “ she smiled shyly", "“School let out early huh ?” Tony asked.", "Ivon blushed:", "“haha I let myself out early”", "She looked over to Valdez, he smiled at her.", "“Ahh cmon kid, you’re almost done with school! Don’t be like me“", "“Alright, alright tone you got it” Ivon said with her hands up.", "She walked over to Valdez, and asked for her usual.", "Valdez already had the jar of pickles ready.", "He went to reach for the bread, desperately wishing he knew what to say.", "“I love pickles too, so good right?” Valdez felt stupid and wished he respected the silence.", "“Haha yeah, I guess” Ivon said.", "He smiled and felt sweat start to bead on his forehead, he quickly turned around to the grill.", "“You. Fucking. idiot” he mumbled to himself once his back was turned.", "He made her food carefully, he hoped she could tell how much he cared about her through the food.", "As he finished he put the hot sauce and added the pickle. He handed her the sandwich", "“Good seeing you Ivon, I hope you have a good day”", "“Thanks V” she said smiling “I hope you do too, don’t let Tony work you too hard”", "He grinned and stumbled back to the grill.", "“On me” Tony said “get home safe Ivon, tell your mother I said hey”", "“Thanks Tone!” Ivon replied.", "Tony rarely, if ever let her pay.", "*ding*", "She walked out.", "Valdez couldn’t help but wish he knew what to say, he wanted to ask her so many questions.", "He wanted to ask her how she grew up, how often she thought of space, did she believe in god ?", "He hated himself for never saying anything.", "He thought to himself.", "“I’m never really there”", "It was almost 7pm, he could feel time flying as the dinner rush finally came to a close.", "He hated working there, Ivon made it a little more bearable, but even with her on his mind he wondered how much more he could take.", "He wondered how many other people hated their jobs.", "More cliches he thought, angry at the realization that he was just another miserable worker in the Dead Sea of faces.", "He hurried out the last customer and started to break down the grill.", "“Whaddya doing ?!” Asked Tony “Cmon man we’re open for another” he check his phone, “4 minutes.”", "Valdez sighed, and stopped what he was doing.", "*ding*", "He heard someone walk in but paid them no mind, he was just hoping they wouldn’t come to his side.", "“Open the fucking register!” He heard someone scream.", "He could tell this wasn’t a joke.", "Valdez froze, hoping they wouldn’t see him.", "“Okay relax, just take what you want” Tony said calmly, as if he’d been in this situation a hundred times.", "“anyone else in here- “", "Valdez knocked over a spatula, as if to answer his question.", "“Get out of there!”", "“Come out now or I’m putting a hole in this nigga”", "Valdez slowly walked from behind the grill with both hands up.", "He did this because he’d seen it in movies a few times.", "“Empty the register!”", "The man had a ski mask, New York was bitter cold around this time of year.", "He thought about how close the gun was and realized this was the first time in his life that he had been this afraid.", "Something about the desperation in this man’s voice told him how close to danger he was.", "Valdez stood silently looking away from the man, hoping not to get him angrier.", "Tony began opening the register.", "“You’re a real Fuckin bum you know that” mumbled Tony.", "The man inched closer “what did you say ?”", "Valdez hoped Tony wouldn’t repeat himself.", "“I said you’re a real fuckin bum”", "*BANG*", "A deafening sound rang through the deli, Valdez had never heard anything this loud.", "He closed his eyes, he thought for a split second he was dead and wondered if god was real.", "He opened his eyes to see Tony holding his neck falling backwards.", "Blood started flying out of his body and Valdez stopped being afraid.", "At that moment the man rushed over the countertop, pushed Valdez out the way, grabbed the money and left.", "It all happened in what felt like 10 seconds", "*ding*", "The man ran out.", "Valdez looked down to see Tony’s eyes wide with fear and regret.", "Valdez ran over to the grill to find a towel to press against Tony’s neck.", "Once again, he was just repeating what he’d seen in movies.", "He thought to himself “apply pressure, call 911”", "He ran back to Tony, crouched down and grabbed his phone out his front pocket.", "Dialing 911 with his right hand, he pressed the towel on Tony’s neck with his left.", "“911, what's your emergency?\"", "“My boss has been shot, we were robbed and the guy shot him in his neck”", "“Okay sir, where are you located”", "“911 E 156th street” Valdez replied", "“Okay sir, sending units now”", "“Where was your boss shot ?”", "“the neck, I think”", "Valdez was shocked at how calm he was.", "“Okay sir, we need you to apply pressure with a clean towel and hold it there until the paramedics arrive.", "“Okay I will” replied Valdez calmly.", "He kept his focus on Tony, applying l pressure on his neck wound while the dispatcher stayed on the line with him.", "When he looked at Tony he saw someone completely different then the loud Brooklyn native.", "He saw a man who was no longer a man.", "He saw a boy take his place.", "Frantically grabbing at Valdez’s arm as he applied pressure,", "As he looked down at Tony, he said to himself out loud “I hope god is real, I really Fuckin do”", "Valdez knew in his heart, Tony was going to die."]}], "next": "Chapter 2: I’m never really there"},
  doorSong: { title: "The Remarkable Nobody", file: "music/the-remarkable-nobody.mp3", volume: 0.6 },

  // Paintings: story, size and prices show on each piece's card in the gallery. Leave "" to hide.
  // prints: printed to order by Fourthwall, shipped straight to the buyer
  shop: { base: "https://jonswaii-shop.fourthwall.com/products/", sizes: [["8×10", 8, 10, 20], ["11×14", 11, 14, 30], ["12×16", 12, 16, 35]] },
  // Remarkable Nobody (floor 5): made to order by Fourthwall, shipped to the buyer
  store: {
    note: "Printed to order on heavyweight blanks. Not a 1 of 1. The hand-made pieces live in the case.",
    items: [
      { key: "rnh", type: "hoodie", name: "Everybody\u2019s Happy in the Abyss Hoodie", price: "$50", slug: "everybodys-happy-in-the-abyss-hoodie", art: "art/12.jpg",
        blurb: "Big on the back, small on the chest. Heavyweight cotton blend, 8.5 oz.", sizes: "S\u20133XL",
        colors: { Black: ["https://cdn.fourthwall.com/customizations/sh_6fabcc86-efbc-4b36-a011-a4bb8d3b9834/0da523c0-48f3-409d-92ea-106cba7a0b18.webp", "https://cdn.fourthwall.com/customizations/sh_6fabcc86-efbc-4b36-a011-a4bb8d3b9834/d3a732c0-52e9-4c82-a9a1-e47ef518a7ba.webp"], Bone: ["https://cdn.fourthwall.com/customizations/sh_6fabcc86-efbc-4b36-a011-a4bb8d3b9834/37128cd2-d7a9-42ba-97d2-9d748fd6c9a8.webp", "https://cdn.fourthwall.com/customizations/sh_6fabcc86-efbc-4b36-a011-a4bb8d3b9834/cfcd3526-2a45-4f66-88c1-aa708af82060.webp"] } },
      { key: "rnt", type: "tee", name: "I Ain\u2019t as Dumb as You Thought Tee", price: "$26", slug: "i-aint-as-dumb-as-you-thought-tee", art: "art/09.jpg",
        blurb: "Front and centre on a garment-dyed heavyweight tee. 100% cotton, relaxed fit.", sizes: "S\u20134XL",
        colors: { Black: ["https://cdn.fourthwall.com/customizations/sh_6fabcc86-efbc-4b36-a011-a4bb8d3b9834/83bf5843-d6cb-41cf-9634-71841801f397.webp", "https://cdn.fourthwall.com/customizations/sh_6fabcc86-efbc-4b36-a011-a4bb8d3b9834/d1b13948-617d-4d2e-8df8-4ee839bfbae1.webp"], Ivory: ["https://cdn.fourthwall.com/customizations/sh_6fabcc86-efbc-4b36-a011-a4bb8d3b9834/79487e96-76f3-49e9-8294-9139813685dd.webp", "https://cdn.fourthwall.com/customizations/sh_6fabcc86-efbc-4b36-a011-a4bb8d3b9834/62ba89ad-7d26-41bd-b072-1116baec0265.webp"] } }
    ],
    oneofone: "Hand-painted guitars, Nobody Clogs and more. One of each, made by me, shipped from my place when it sells. The first ones land here soon."
  },
  art: {
    u1: { title: "The Belt or the Whip, I’m Numb Either Way", img: "art/07.jpg", voice: "", year: "2026", medium: "Oil, spray paint, oil pastel, and fire on plywood", size: "36\" × 48\"",
          desc: "“This hurts me more than it hurts you” swings the hand that learned it from a whip. Told you tears were weakness till you stopped making any. “The belt or the whip, I’m numb either way” shrugs the kid who made it through. Believe me, what you get used to still leaves a mark.",
          original: "$950", prints: "from $20", print: "the-belt-or-the-whip-im-numb-either-way-art-print" },
    u3: { title: "I Ain’t as Dumb as You Thought", img: "art/09.jpg", voice: "", year: "2026", medium: "Oil, spray paint, oil pastel, and fire on plywood", size: "36\" × 48\"",
          desc: "“Dumb nigga” chants the cracka who miseducated you. Told you the only difference between you and a monkey is that you are hairless. “I ain’t as dumb as you thought” mumbles the miseducated nigga. Believe me, life with a sword means you better stay protected.",
          original: "$1,500", prints: "from $20", print: "i-aint-as-dumb-as-you-thought-art-print" },
    u4: { title: "I Fed It Once and Now It Lives Here", img: "art/10.jpg", voice: "", year: "2026", medium: "Acrylic, oil paint, oil pastel, charcoal, and fire on plywood", size: "36\" × 48\"",
          desc: "“Just this once” whispers the yellow eye on your shoulder. Told you exactly what you already wanted to hear. “I fed it once and now it lives here” admits the one who opened the door. Believe me, it don’t yell, it don’t have to.",
          original: "$1,500", prints: "from $20", print: "i-fed-it-once-and-now-it-lives-here-art-print" },
    u5: { title: "Medusa We Love U", img: "art/11.jpg", voice: "", year: "2026", medium: "Oil pastel, acrylic, and fire on a found poster and plywood", size: "48\" × 48\"",
          desc: "“We love you” chants the crowd that put your face on every wall. Told you to smile for the camera and never look back. “Medusa we love u” reads the poster while she freezes. Believe me, everybody looked and nobody turned to stone.",
          original: "on request", prints: "from $20", print: "medusa-we-love-u-art-print" },
    u6: { title: "Everybody’s Happy in the Abyss", img: "art/12.jpg", voice: "", year: "2026", medium: "Oil pastel, acrylic, and fire on plywood", size: "36\" × 48\"",
          desc: "“We’re always here for you” says every number that went quiet when you needed it. They only ever saw half your face, the half that smiles with its teeth. “Everybody’s happy in the abyss” whispers the one left dripping alone. Believe me, the loudest rooms make the coldest company.",
          original: "on request", prints: "from $20", print: "everybodys-happy-in-the-abyss-art-print" },
    u2: { title: "Grandma Taught Me Which Words Get You Killed", img: "art/08.jpg", voice: "", year: "2026", medium: "Mixed media, flag, and fire on plywood", size: "36\" × 48\"",
          desc: "“Keep your mouth shut out there” warns the grandma who buried too many sons. Told you the flag they handed you was a gag, not a blanket. “Grandma taught me which words get you killed” swallows the boy with a poem still in him. Believe me, the third eye sees what the mouth can’t say.",
          original: "$1,200", prints: "from $20", print: "grandma-taught-me-which-words-get-you-killed-art-print" }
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
