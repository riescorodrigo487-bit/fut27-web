/* FUT27: guarda la portada para que la app del movil abra aunque falle la red */
var CACHE="fut27-v3",BASE=["/","/index.html","/jugar.html","/fut27_texto.png","/logo.png","/icono192.png","/fuentes/manga.woff2","/fuentes/exo2.woff2"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(BASE)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(l){return Promise.all(l.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var u=new URL(e.request.url);
 if(e.request.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(function(r){var c=r.clone();if(r.ok)caches.open(CACHE).then(function(k){k.put(e.request,c)});return r})
  .catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||caches.match("/")})}))});
