/* =========================================================
   CENTRAL MEDIA + CONTENT CONFIG
   Add / reorder photos and videos here. Paths are relative to index.html.
   ========================================================= */
window.SITE = {
  // Timeline chapters. media: image path, or null for a placeholder.
  timeline: [
    { icon: "⚔️", title: "The Beginning",          text: "Every great story starts somewhere. Ours started with Mobile Legends.", media: "assets/img/match3.jpg", cap: "Same lobby. ~NITEFURY☆ & TATSU?" },
    { icon: "🤡", title: "The Troll Era",          text: "Professional gamers? Absolutely not. Professional time-wasters? Without a doubt.", media: "assets/img/match5.jpg", cap: "Naughty Joker Harley. Says it all." },
    { icon: "🌙", title: "The Late Night Era",     text: "Waiting for the entire day to end just so we could play and talk at night.", media: "assets/img/match2.jpg", cap: "\"howw r u yase\"" },
    { icon: "🧱", title: "The Roblox Adventures",  text: "New games, new strategies, same questionable decisions.", media: "assets/img/IMG20260815170506.jpg", cap: "Roblox, chaos edition" },
    { icon: "☁️", title: "The Sky Adventures",     text: "Another game, another collection of memories.", media: "assets/img/sky.jpg", pos: "50% 18%", cap: "Sky memories" },
    { icon: "💬", title: "The Endless Conversations", text: "From gaming strategies to family dramas and life discussions. Somehow, every conversation found a way to last hours.", media: "assets/img/match4.jpg", cap: "\"naaa\": a classic TATSU? reply" }
  ],

  // Memory gallery. type: image | video. cat is used by the filter tabs.
  memories: [
    { type: "image", cat: "her",    src: "assets/img/IMG20260815171229.jpg", thumb: "assets/thumb/IMG20260815171229.jpg", cap: "Hyy..! 👋🐼" },
    { type: "image", cat: "ml",     src: "assets/img/match1.jpg", cap: "MyM TATSU? on the battlefield", wide: true },
    { type: "image", cat: "furry",  src: "assets/img/IMG20260815170440.jpg", thumb: "assets/thumb/IMG20260815170440.jpg", cap: "My princess 🐾" },
    { type: "image", cat: "her",    src: "assets/img/IMG20260815171205.jpg", thumb: "assets/thumb/IMG20260815171205.jpg", cap: "Having a very busy day~" },
    { type: "video", cat: "clips",  src: "assets/video/doublekill.mp4", poster: "assets/video/doublekill.jpg", cap: "Odette · Double Kill", wide: true },
    { type: "image", cat: "ml",     src: "assets/img/showcase.jpg", cap: "Renowned Collector III · 258 skins", wide: true },
    { type: "image", cat: "her",    src: "assets/img/IMG_20260815_170237.jpg", thumb: "assets/thumb/IMG_20260815_170237.jpg", cap: "Nothing, just Sundaying" },
    { type: "image", cat: "furry",  src: "assets/img/IMG20260815170900.jpg", thumb: "assets/thumb/IMG20260815170900.jpg", cap: "Professional nap partner" },
    { type: "image", cat: "ml",     src: "assets/img/history.jpg", cap: "14 kills · 1 death · MVP", wide: true },
    { type: "image", cat: "her",    src: "assets/img/IMG20260815170427.jpg", thumb: "assets/thumb/IMG20260815170427.jpg", cap: "Cuddle squad" },
    { type: "image", cat: "roblox", src: "assets/img/IMG20260815170506.jpg", thumb: "assets/thumb/IMG20260815170506.jpg", cap: "Roblox adventures" },
    { type: "video", cat: "clips",  src: "assets/video/legendary.mp4", poster: "assets/video/legendary.jpg", cap: "Auspicious Charm · LEGENDARY", wide: true },
    { type: "image", cat: "her",    src: "assets/img/IMG20260815171153.jpg", thumb: "assets/thumb/IMG20260815171153.jpg", cap: "That smile" },
    { type: "image", cat: "furry",  src: "assets/img/IMG20260815170143.jpg", thumb: "assets/thumb/IMG20260815170143.jpg", cap: "The boss" },
    { type: "image", cat: "ml",     src: "assets/img/IMG20260815170403.jpg", thumb: "assets/thumb/IMG20260815170403.jpg", cap: "Skin vault" },
    { type: "image", cat: "her",    src: "assets/img/IMG20260815171239.jpg", thumb: "assets/thumb/IMG20260815171239.jpg", cap: "Soft hours" },
    { type: "image", cat: "furry",  src: "assets/img/IMG20260815165818.jpg", thumb: "assets/thumb/IMG20260815165818.jpg", cap: "Do not disturb" },
    { type: "image", cat: "ml",     src: "assets/img/IMG20260815171132.jpg", thumb: "assets/thumb/IMG20260815171132.jpg", cap: "Loading into the Land of Dawn" },
    { type: "video", cat: "clips",  src: "assets/video/charm_ult.mp4", poster: "assets/video/charm_ult.jpg", cap: "Swan Song · Auspicious Charm", wide: true },
    { type: "image", cat: "furry",  src: "assets/img/IMG20260815170123.jpg", thumb: "assets/thumb/IMG20260815170123.jpg", cap: "Little shadow" },
    { type: "image", cat: "keep",   src: "assets/img/IMG20260815170321.jpg", thumb: "assets/thumb/IMG20260815170321.jpg", cap: "A little light" },
    { type: "image", cat: "keep",   src: "assets/img/IMG20260815170948.jpg", thumb: "assets/thumb/IMG20260815170948.jpg", cap: "Saved forever" },
    { type: "image", cat: "keep",   src: "assets/img/IMG20260815170912.jpg", thumb: "assets/thumb/IMG20260815170912.jpg", cap: "Shayari hours" },
    { type: "image", cat: "keep",   src: "assets/img/IMG20260815170344.jpg", thumb: "assets/thumb/IMG20260815170344.jpg", cap: "Sketch" },
    { type: "video", cat: "clips",  src: "assets/video/kagura.mp4", poster: "assets/video/kagura.jpg", cap: "Kagura · Jade Blossom", wide: true },
    { type: "image", cat: "her",    src: "assets/img/new5.jpg", thumb: "assets/thumb/new5.jpg", cap: "Hi from her 👋" },
    { type: "image", cat: "furry",  src: "assets/img/new2.jpg", thumb: "assets/thumb/new2.jpg", cap: "Mehndi & a fluffy assistant" },
    { type: "image", cat: "ml",     src: "assets/img/new6.jpg", thumb: "assets/thumb/new6.jpg", cap: "Eternal Vows loading…" },
    { type: "image", cat: "her",    src: "assets/img/new4.jpg", thumb: "assets/thumb/new4.jpg", cap: "Golden-hour mehndi" },
    { type: "image", cat: "furry",  src: "assets/img/new1.jpg", thumb: "assets/thumb/new1.jpg", cap: "Lap: claimed" },
    { type: "image", cat: "her",    src: "assets/img/new7.jpg", thumb: "assets/thumb/new7.jpg", cap: "REC ● cuteness detected" },
    { type: "image", cat: "keep",   src: "assets/img/new3.jpg", thumb: "assets/thumb/new3.jpg", cap: "Little shiny things" },
    { type: "image", cat: "ml",     src: "assets/img/affinity.jpg", cap: "TATSU?'s Affinity board", wide: true }
  ],

  filters: [
    ["all", "All"], ["her", "Her"], ["ml", "Mobile Legends"], ["clips", "Clips"],
    ["roblox", "Roblox"], ["furry", "Furry Squad"], ["keep", "Keepsakes"]
  ],

  // Final collage
  finale: [
    "assets/thumb/IMG20260815171229.jpg", "assets/thumb/IMG20260815171205.jpg",
    "assets/thumb/IMG_20260815_170237.jpg", "assets/thumb/IMG20260815171153.jpg",
    "assets/thumb/IMG20260815170427.jpg", "assets/thumb/IMG20260815171239.jpg"
  ]
};
