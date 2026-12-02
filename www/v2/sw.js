/*
 * Parlo v2 — service worker.
 * « Réseau d'abord » : avec internet, la tablette prend toujours la dernière version publiée ;
 * sans internet, elle utilise la copie gardée en mémoire. Les données de l'enfant (pages, photos…)
 * ne sont pas ici : elles restent dans la base de la tablette et ne sont jamais touchées par une mise à jour.
 */
const CACHE = 'parlo-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', '../icons/icon-192.png', '../icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // ARASAAC : géré par l'appli
  e.respondWith((async () => {
    try {
      const res = await fetch(e.request, { cache: 'no-store' });
      if (res.ok) (await caches.open(CACHE)).put(e.request, res.clone());
      return res;
    } catch (err) {
      return (await caches.match(e.request)) || (await caches.match('index.html'));
    }
  })());
});
