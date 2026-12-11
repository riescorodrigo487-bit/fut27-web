/* FUT27 en el navegador: el menu es el mismo que en el PC, pero aqui no hay servidor.py.
   Este archivo contesta en el propio navegador las /api/* que el menu pide, y al JUGAR abre
   partido.html encima del menu (en un iframe), asi el menu no pierde nada mientras se juega. */
(function () {
  'use strict';
  window.FUT27WEB = true;

  var estado = { estado: 'libre', resultado: null };
  var marco = null, estrellas = null;
  var fetchOriginal = window.fetch.bind(window);

  function json(o, codigo) {
    return Promise.resolve(new Response(JSON.stringify(o), {
      status: codigo || 200, headers: { 'Content-Type': 'application/json' } }));
  }
  function lee(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function guarda(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function rgb(h) { h = String(h || '#000').replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16) || 0; }); }
  function slug(s) { return window.FUT27D ? FUT27D.slug(s) : String(s).toLowerCase(); }   // = plantilla_real.slug

  // servidor.py: club_de -> (id, nombre, codigo, color1, color2, estrella, dorsal)
  function clubDe(c) {
    var id = slug(c.n), e = (estrellas && estrellas[id]) || [null, 9];
    return [id, c.n, c.c, rgb(c.a), rgb(c.b), e[0], e[1]];
  }
  function cargarEstrellas() {
    if (estrellas) return Promise.resolve();
    if (!window.FUT27D) {          // fut27_datos.js trae slug() igual que el PC
      return new Promise(function (ok) {
        var s = document.createElement('script'); s.src = 'fut27_datos.js'; s.onload = s.onerror = ok; document.head.appendChild(s);
      }).then(cargarEstrellas);
    }
    return fetchOriginal('web/data/estrellas.json').then(function (r) { return r.json(); })
      .then(function (j) { estrellas = j; }).catch(function () { estrellas = {}; });
  }

  // ---------------- el partido, encima del menu ----------------
  var getGamepads = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : null;
  if (getGamepads) navigator.getGamepads = function () { return marco ? [] : getGamepads(); };   // el mando es del partido

  function jugar(pedido) {
    if (pedido.modo === 'entreno') return { error: 'El entrenamiento llega pronto a la version web' };
    try {
      sessionStorage.setItem('fut27pedido', JSON.stringify(pedido));
      sessionStorage.removeItem('fut27resultado');
    } catch (e) { return { error: 'El navegador no deja guardar datos' }; }
    cerrar();
    marco = document.createElement('iframe');
    marco.id = 'fut27partido';
    marco.src = 'partido.html?embebido=1';
    marco.allow = 'fullscreen; gamepad; autoplay; screen-wake-lock';
    marco.setAttribute('allowfullscreen', '');
    marco.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483000;background:#000';
    document.body.appendChild(marco);
    marco.focus();
    estado = { estado: 'jugando', resultado: null };
    return { ok: true };
  }
  function cerrar() {
    if (!marco) return;
    marco.src = 'about:blank';            // suelta la memoria del motor
    marco.remove();
    marco = null;
    try { window.focus(); } catch (e) { /* nada */ }
  }
  addEventListener('message', function (e) {
    if (e.origin !== location.origin || !marco || e.source !== marco.contentWindow) return;
    var d = e.data || {};
    if (d.fut27 === 'fin') {
      estado = { estado: 'fin', resultado: d.resultado || {} };
      cerrar();
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
    }
  });

  // ---------------- las /api/* de servidor.py ----------------
  function api(ruta, metodo, cuerpo) {
    var p = {};
    if (cuerpo) { try { p = JSON.parse(cuerpo); } catch (e) { p = {}; } }
    if (ruta === '/api/estado') return json(estado);
    if (ruta === '/api/ping') return json({ ok: true });
    if (ruta === '/api/visto') { estado = { estado: 'libre', resultado: null }; return json({ ok: true }); }
    if (ruta === '/api/jugar') return json(jugar(p));
    if (ruta === '/api/clubes') {
      return cargarEstrellas().then(function () {
        var r = {};
        Object.keys(p).forEach(function (k) { if (p[k] && p[k].n) r[k] = clubDe(p[k]); });
        return json(r);
      });
    }
    if (ruta === '/api/guardado') return json({ jugador: lee('fut27web_jugador'), carrera: lee('fut27web_carrera') });
    if (ruta === '/api/guardar') {
      if (p.clave !== 'jugador' && p.clave !== 'carrera') return json({ error: 'clave' }, 400);
      return json(guarda('fut27web_' + p.clave, p.datos) ? { ok: true } : { error: 'sin espacio' }, 200);
    }
    if (ruta === '/api/red') return json({ ip: null, puerto: 0, conectados: {}, estado: estado.estado, control: '' });
    if (ruta === '/api/movil') return json({ wifi: null, internet: null, fase: null, hay_cloudflared: false, aqui: false });
    if (ruta === '/api/escudos') return json([]);
    return json({ error: 'no existe en la version web' }, 404);
  }

  // ---------------- app instalable (manifest.json + sw.js) ----------------
  if ('serviceWorker' in navigator && window.isSecureContext) {
    addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  var pedirInstalar = null, barra = null;
  var instalada = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
  var esIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // en el movil, a pantalla completa y en horizontal desde el primer toque (el navegador solo deja hacerlo al tocar);
  // si se sale (gesto de volver), vuelve al siguiente toque. Instalada como app ya se abre asi.
  function pantallaCompleta() {
    var d = document.documentElement, pide = d.requestFullscreen || d.webkitRequestFullscreen;
    if (instalada || !pide || document.fullscreenElement || document.webkitFullscreenElement) return;
    try {
      var p = pide.call(d, { navigationUI: 'hide' });
      if (p && p.then) p.then(function () {
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
      }, function () {});
    } catch (e) {}
  }
  window.FUT27completa = pantallaCompleta;
  addEventListener('touchend', pantallaCompleta, { passive: true });
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); pedirInstalar = e; });
  addEventListener('appinstalled', function () { instalada = true; pedirInstalar = null; });

  function boton(txt, fn) {
    var b = document.createElement('button');
    b.textContent = txt;
    b.style.cssText = 'font:inherit;font-size:15px;letter-spacing:2px;color:#dbe7ff;background:rgba(6,18,48,.75);' +
      'border:2px solid rgba(170,195,245,.7);border-radius:8px;padding:7px 14px;cursor:pointer';
    b.addEventListener('click', function (e) { e.stopPropagation(); fn(); });
    b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    return b;
  }
  function instalar() {
    if (pedirInstalar) {
      pedirInstalar.prompt();
      pedirInstalar.userChoice.then(function (r) { if (r.outcome === 'accepted') instalada = true; pedirInstalar = null; }).catch(function () {});
      return;
    }
    alert(esIOS ? 'PARA INSTALAR FUT27: pulsa el botón COMPARTIR de Safari y luego "AÑADIR A PANTALLA DE INICIO".'
                : 'PARA INSTALAR FUT27: abre el menú del navegador (⋮) y elige "INSTALAR APP" o "AÑADIR A PANTALLA DE INICIO".');
  }
  function montarBarra() {
    barra = document.createElement('div');
    barra.id = 'fut27barra';
    barra.style.cssText = 'position:fixed;left:14px;bottom:12px;z-index:9000;display:none;gap:10px;font-family:Manga,Mano,sans-serif';
    barra.appendChild(boton('CRÉDITOS', function () { window.open('creditos.html', '_blank', 'noopener'); }));
    var bi = boton('INSTALAR APP', instalar);
    bi.id = 'fut27instalar';
    barra.appendChild(bi);
    document.body.appendChild(barra);
    // solo en el menu principal, y nunca durante el partido
    setInterval(function () {
      barra.style.display = (window.pant === 3 && !marco) ? 'flex' : 'none';
      bi.style.display = instalada ? 'none' : '';
    }, 400);
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', montarBarra); else montarBarra();

  window.fetch = function (url, op) {
    var u = typeof url === 'string' ? url : (url && url.url) || '';
    var m = /^(?:https?:\/\/[^/]+)?(\/api\/[a-z/]+)/.exec(u);
    if (!m || (/^https?:/.test(u) && u.indexOf(location.origin) !== 0)) return fetchOriginal(url, op);
    var metodo = (op && op.method) || 'GET', cuerpo = op && op.body;
    try { return api(m[1].replace(/\/$/, ''), metodo, typeof cuerpo === 'string' ? cuerpo : null); }
    catch (e) { return Promise.reject(e); }
  };
})();
