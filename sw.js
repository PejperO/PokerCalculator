/*
 * Praca bez internetu. Strona otwiera się od razu z pamięci telefonu, a po otwarciu sprawdza w tle,
 * czy na serwerze są nowsze pliki; pokażą się przy następnym otwarciu.
 */
'use strict';

// Pod tą samą domeną działają też inne aplikacje, więc nazwy muszą być własne.
const CACHE = 'poker';
const FILES = ['./', 'style.css', 'calc.js', 'app.js', 'manifest.webmanifest',
  'fonts/roboto-latin.woff2', 'fonts/roboto-latin-ext.woff2',
  'img/logo.png', 'img/icon-180.png', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-maskable-512.png'];

/** Pobiera wszystko naraz i dopiero cały komplet zapisuje: stary app.js nie trafi na nowy calc.js. */
async function fetchAll() {
  const files = await Promise.all(FILES.map(async (file) => {
    const response = await fetch(file, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`${file}: ${response.status}`);
    return [file, new Response(await response.blob(), { headers: { 'Content-Type': response.headers.get('Content-Type') || '' } })];
  }));
  const cache = await caches.open(CACHE);
  await Promise.all(files.map(([file, response]) => cache.put(file, response)));
}

async function fromCache(request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(request, { ignoreSearch: true })) || fetch(request);
}

self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(fetchAll()); });
// 'poker-fonts' to czcionki z Google zapisane przez starszą wersję; teraz są w fonts/.
self.addEventListener('activate', (e) => e.waitUntil(Promise.all([self.clients.claim(), caches.delete('poker-fonts')])));

// Strona daje znać, gdy cała się wczytała; wcześniej podmiana plików mogłaby je pomieszać.
self.addEventListener('message', (e) => { if (e.data === 'check-for-update') e.waitUntil(fetchAll().catch(() => {})); });

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  const root = new URL('./', self.registration.scope).pathname;
  const page = url.pathname === root || url.pathname === root + 'index.html';
  e.respondWith(fromCache(page ? new Request(root) : e.request));
});
