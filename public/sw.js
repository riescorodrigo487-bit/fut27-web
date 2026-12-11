/* FUT27 instalado como app: guarda el juego para que abra y se juegue aunque no haya red.
   VERSION y BASE los rellena herramientas/menu_web.py en cada version. */
var VERSION = 'e0032772cec4';
var BASE = ["./", "index.html", "menu_web.js", "idioma.js", "globo.js", "jugador.js", "manifest.json", "creditos.html", "icono192.png", "icono512.png", "fut27.ico", "fut27.png", "img/fondo.jpg", "partido.html", "partido.js", "fut27_datos.js", "estadio.js", "motor.js", "motor.wasm", "datos.js", "motor.datos", "web/data/clubes.json", "web/data/plantillas.json", "web/data/aspecto_manual.json", "web/data/estrellas.json", "web/fuentes/manga.ttf", "web/fuentes/alegreya.ttf"];                    // menu + motor: se guardan al instalar, juntos, de la misma version
var JUEGO = 'fut27-juego-' + VERSION;
var EXTRA = 'fut27-extra';              // escudos, camisetas, sonidos...: se guardan al usarlos

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(JUEGO).then(function (c) { return c.addAll(BASE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (l) {
    return Promise.all(l.filter(function (k) { return k !== JUEGO && k !== EXTRA; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  e.respondWith(caches.open(JUEGO).then(function (c) {
    return c.match(r, { ignoreSearch: true });
  }).then(function (guardado) {
    if (guardado) return guardado;                     // menu y motor: los de esta version
    return fetch(r).then(function (resp) {              // lo demas: de la red, y se guarda para sin red
      if (resp.status === 200) {
        var copia = resp.clone();
        caches.open(EXTRA).then(function (c) { c.put(r, copia); });
      }
      return resp;
    }).catch(function () {
      return caches.open(EXTRA).then(function (c) { return c.match(r, { ignoreSearch: true }); })
        .then(function (x) { return x || Response.error(); });
    });
  }));
});
