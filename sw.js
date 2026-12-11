// Service worker : permet à l'app de fonctionner hors connexion une fois installée.
const CACHE = 'planning-v8';
const FILES = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Réseau d'abord (pour récupérer les mises à jour), cache si hors ligne.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Ne gérer que les fichiers de l'app et la librairie Firebase (pas les échanges avec la base ni la connexion Google)
  const u = new URL(e.request.url);
  if (u.origin !== location.origin && !(u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/'))) return;
  if (u.origin === location.origin && u.pathname.includes('/__/')) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request))
  );
});
