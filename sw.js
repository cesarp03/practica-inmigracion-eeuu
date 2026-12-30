// Guarda todo en el teléfono para usar la app sin internet. Al publicar cambios, sube la versión.
const VERSION = 'v1';
const ARCHIVOS = ['./', 'index.html', 'css/estilos.css', 'js/datos-geo.js', 'js/datos-procesos.js', 'js/datos-casos.js', 'js/datos-vocab.js', 'js/app.js', 'fuentes/overpass.woff2', 'manifest.webmanifest', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/icono-512-mascara.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
