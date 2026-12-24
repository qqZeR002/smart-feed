// Офлайн-кэш: оболочка приложения из кэша, лента всегда сначала из сети.
const CACHE = "smart-feed-v64";
const SHELL = ["./", "index.html", "app.js", "extra.js", "deck.js", "matter.js", "scenes.js", "journeys.js", "journeys2.js", "journeys3.js", "journeys4.js", "journeys5.js", "journeys6.js", "journeys7.js", "journeys8.js", "journeys9.js", "journeys10.js", "journeys11.js", "journeys12.js", "journeys13.js", "journeys14.js", "journeys15.js", "journeys16.js", "journeys17.js", "journeys18.js", "ask3d.js", "tours3d.js", "sound3d.js", "fx.js", "vendor/three.js", "know/land.json", "feel.css", "vendor/motion.js", "vendor/paper-shaders.js", "know/guess.json", "play/breath.js", "play/solid.js", "play/sling.js", "games.js", "art.js", "know/topics.js", "play/topics.js", "fonts/onest-latin.woff2", "fonts/onest-cyrillic.woff2", "app.css", "play/play.css", "play/core.js", "play/quiz.js", "play/logic.js", "play/cards.js", "play/ai.js", "play/boards.js", "play/fun.js", "play/more.js", "play/new.js", "play/duo.js", "play/covers.js", "play/ui.js", "play/geo.json",
  "play/bank/cats.txt", "play/bank/countries.txt", "play/bank/emoji.txt", "play/bank/eng.txt", "play/bank/events.txt", "play/bank/fact.txt", "play/bank/films.txt", "play/bank/five.txt", "play/bank/fivefact.txt", "play/bank/google.txt", "play/bank/hist.txt", "play/bank/born.txt", "play/bank/height.txt", "play/bank/kcal.txt", "play/bank/mass.txt", "play/bank/mate.txt", "play/bank/peaks.txt", "play/bank/people.txt", "play/bank/people2.txt", "play/bank/phrases.txt", "play/bank/price.txt", "play/bank/riddle.txt", "play/bank/sci.txt", "play/bank/speed.txt", "play/bank/tf.txt", "play/bank/themes.txt", "play/bank/words.txt",
  "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
