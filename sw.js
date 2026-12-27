// Guarda la app en el teléfono para usarla sin conexión.
const CACHE = 'albies-9d8d701fa1ff';
const ARCHIVOS = ["./","app.js","config.js","dibujo.js","estilo.css","fuentes.css","fuentes/hanken-grotesk-latin-400-normal.woff2","fuentes/hanken-grotesk-latin-500-normal.woff2","fuentes/hanken-grotesk-latin-600-normal.woff2","fuentes/syncopate-latin-400-normal.woff2","fuentes/syncopate-latin-700-normal.woff2","iconos/180.png","iconos/192.png","iconos/512.png","index.html","jspdf.umd.min.js","manifest.webmanifest","moldes.js","novedades.json","pdf.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('albies-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
