// Service worker : le jeu marche hors ligne une fois ouvert une première fois
// Pense à changer le numéro de version quand tu modifies le jeu
const CACHE = 'ile-petille-v3';
const CORE = ['./', './index.html', './manifest.webmanifest', './assets/fonts/fredoka-600.woff2', './assets/fonts/fredoka-700.woff2', './assets/fonts/nunito-700.woff2', './assets/fonts/nunito-800.woff2', './assets/icons/apple-touch-icon.png', './assets/icons/icon-192.png', './assets/icons/icon-512.png', './css/style.css', './js/art/avatar.js', './js/art/map.js', './js/art/scenes.js', './js/audio.js', './js/content/characters.js', './js/content/items.js', './js/content/places.js', './js/content/quests.js', './js/content/texts.js', './js/fx.js', './js/game/chars.js', './js/game/progress.js', './js/game/sim.js', './js/main.js', './js/minigames/bubbles.js', './js/minigames/catch.js', './js/minigames/memory.js', './js/minigames/runner.js', './js/state.js', './js/ui/hud.js', './js/ui/kit.js', './js/ui/nav.js', './js/ui/screens/map.js', './js/ui/screens/place.js', './js/ui/screens/residence.js', './js/ui/screens/room.js', './js/ui/screens/shop.js', './js/ui/sheets/bag.js', './js/ui/sheets/char.js', './js/ui/sheets/events.js', './js/ui/sheets/gazette.js', './js/ui/sheets/quests.js', './js/ui/sheets/settings.js', './js/ui/sheets/wardrobe.js', './js/util.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // on ignore les scripts ajoutés par l'hébergeur (/.netlify/...)
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/.netlify/')) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
