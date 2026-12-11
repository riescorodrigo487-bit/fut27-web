// FUT27 web: el partido. Hace lo mismo que el PC (game/match.py + equipar.py + overlay.py + pausa.py),
// pero con el motor dentro de la pagina: nada se juega en otro ordenador.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var WEB = 'web/', ESC = 'img/escudos/';   // los escudos son los del menu
  var KITS_MOTOR = '/datos/databases/default/images_teams/primeradivision/';
  var DIFICULTAD = [0.05, 0.2, 0.4, 0.6, 0.8, 0.95];
  var PASOS_POR_MINUTO = 600;
  var CANSADO = 0.5, AVISO_CADA = 450, PRIMER_AVISO = 300;

  // ---------------- lo que pide el menu ----------------
  function leerPedido() {
    var p = null;
    try { p = JSON.parse(sessionStorage.getItem('fut27pedido') || 'null'); } catch (e) { p = null; }
    var q = new URLSearchParams(location.search);
    p = p || {};
    p.modo = p.modo || q.get('modo') || 'partido';
    p.kit = +(p.kit != null ? p.kit : q.get('kit') || 0);
    p.form = p.form || q.get('form') || '4-3-3';
    p.form_cpu = p.form_cpu || q.get('form_cpu') || '4-4-2';
    p.dif = +(p.dif != null ? p.dif : q.get('dif') || 3);
    p.minutos = +(p.minutos || q.get('min') || 6);
    p.sonido = p.sonido !== false;
    p._local = p.local || q.get('local');
    p._rival = p.rival || q.get('rival');
    return p;
  }
  function buscarClub(ligas, c, otro) {
    var todos = [];
    ligas.forEach(function (l) { todos = todos.concat(l.clubs); });
    if (c && typeof c === 'object') return c;
    if (c) {
      var s = FUT27D.slug(c);
      var x = todos.filter(function (k) { return FUT27D.slug(k.n) === s; })[0];
      if (x) return x;
    }
    var i = Math.floor(Math.random() * todos.length);
    if (otro && FUT27D.slug(todos[i].n) === FUT27D.slug(otro.n)) i = (i + 1) % todos.length;
    return todos[i];
  }

  // ---------------- camisetas: JPG -> BMP de 32 bits como los del motor ----------------
  function bmp32(rgba, w, h) {
    var cab = 14 + 124, tam = cab + w * h * 4;
    var buf = new ArrayBuffer(tam), dv = new DataView(buf);
    dv.setUint8(0, 0x42); dv.setUint8(1, 0x4D); dv.setUint32(2, tam, true); dv.setUint32(10, cab, true);
    dv.setUint32(14, 124, true); dv.setInt32(18, w, true); dv.setInt32(22, h, true); dv.setUint16(26, 1, true);
    dv.setUint16(28, 32, true); dv.setUint32(30, 3, true); dv.setUint32(34, w * h * 4, true);
    dv.setUint32(38, 2835, true); dv.setUint32(42, 2835, true);
    dv.setUint32(54, 0x00FF0000, true); dv.setUint32(58, 0x0000FF00, true); dv.setUint32(62, 0x000000FF, true);
    dv.setUint32(66, 0xFF000000, true); dv.setUint32(70, 0x73524742, true);
    var px = new Uint8Array(buf, cab);
    for (var y = 0; y < h; y++) {
      var s = (h - 1 - y) * w * 4, d = y * w * 4;
      for (var x = 0; x < w; x++, s += 4, d += 4) { px[d] = rgba[s + 2]; px[d + 1] = rgba[s + 1]; px[d + 2] = rgba[s]; px[d + 3] = 255; }
    }
    return new Uint8Array(buf);
  }
  function camisetaBmp(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.blob(); })
      .then(function (b) { return createImageBitmap(b); })
      .then(function (img) {
        var c = document.createElement('canvas');
        c.width = img.width; c.height = img.height;
        var g = c.getContext('2d');
        g.drawImage(img, 0, 0);
        return bmp32(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
      });
  }

  // ---------------- controles (fut27teclado.py / fut27auto.py) ----------------
  var A = { idle: 0, left: 1, top_left: 2, top: 3, top_right: 4, right: 5, bottom_right: 6, bottom: 7, bottom_left: 8,
    long_pass: 9, high_pass: 10, short_pass: 11, shot: 12, keeper_rush: 13, sliding: 14, pressure: 15, team_pressure: 16,
    sw: 17, sprint: 18, dribble: 19, release_direction: 20 };
  var teclas = {};
  var TECLAS = [['KeyS', [A.short_pass, A.pressure]], ['KeyD', [A.shot, A.team_pressure]], ['KeyA', [A.high_pass, A.sliding]],
    ['KeyW', [A.long_pass, A.keeper_rush]], ['KeyQ', [A.sw]], ['KeyC', [A.dribble]], ['KeyE', [A.sprint]]];
  var BOTONES = [[0, [A.short_pass, A.pressure]], [1, [A.shot, A.team_pressure]], [2, [A.high_pass, A.sliding]],
    [3, [A.long_pass, A.keeper_rush]], [4, [A.sw]], [5, [A.dribble]]];
  var ORDEN = [A.long_pass, A.high_pass, A.short_pass, A.shot, A.keeper_rush, A.sliding, A.pressure, A.team_pressure, A.sw, A.sprint, A.dribble];
  var ctl = { ultimaDir: A.idle, activos: {} };
  var dispositivo = 'teclado';
  var tactil = { x: 0, y: 0, botones: {} };   // lo rellenan los controles de la pantalla (movil)

  function mando() {
    var l = navigator.getGamepads ? navigator.getGamepads() : [];
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].connected) return l[i];
    return null;
  }
  function entrada() {
    var x = 0, y = 0, act = {};
    if (teclas.ArrowLeft) x -= 1;
    if (teclas.ArrowRight) x += 1;
    if (teclas.ArrowUp) y -= 1;
    if (teclas.ArrowDown) y += 1;
    TECLAS.forEach(function (t) { if (teclas[t[0]]) t[1].forEach(function (a) { act[a] = 1; }); });
    var teclado = x || y || Object.keys(act).length;
    var m = mando();
    if (m) {
      var mx = m.axes[0] || 0, my = m.axes[1] || 0, b = m.buttons, algo = false;
      if (b[14] && b[14].pressed) mx = -1;
      if (b[15] && b[15].pressed) mx = 1;
      if (b[12] && b[12].pressed) my = -1;
      if (b[13] && b[13].pressed) my = 1;
      BOTONES.forEach(function (t) { if (b[t[0]] && b[t[0]].pressed) { algo = true; t[1].forEach(function (a) { act[a] = 1; }); } });
      if (b[7] && b[7].value > 0.3) { act[A.sprint] = 1; algo = true; }
      if (Math.abs(mx) > 0.5 || Math.abs(my) > 0.5) { x = mx; y = my; algo = true; }
      if (algo && !teclado && dispositivo !== 'mando') cambiarDispositivo('mando');
    }
    if (teclado && dispositivo !== 'teclado' && dispositivo !== 'tactil') cambiarDispositivo('teclado');
    if (tactil.x || tactil.y) { x = tactil.x; y = tactil.y; }
    Object.keys(tactil.botones).forEach(function (k) { if (tactil.botones[k]) act[k] = 1; });
    return { x: x, y: y, act: act };
  }
  // controller_base.get_env_action: una accion por paso; primero la direccion, luego un boton
  function accionDelPaso() {
    var e = entrada();
    var l = e.x < -0.5, r = e.x > 0.5, t = e.y < -0.5, b = e.y > 0.5, dir = A.idle;
    if (t && l) dir = A.top_left; else if (t && r) dir = A.top_right; else if (b && l) dir = A.bottom_left;
    else if (b && r) dir = A.bottom_right; else if (r) dir = A.right; else if (l) dir = A.left;
    else if (t) dir = A.top; else if (b) dir = A.bottom;
    if (dir !== ctl.ultimaDir) { ctl.ultimaDir = dir; return dir === A.idle ? A.release_direction : dir; }
    for (var i = 0; i < ORDEN.length; i++) {
      var a = ORDEN[i], s = e.act[a] || 0;
      if ((ctl.activos[a] || 0) !== s) { ctl.activos[a] = s; return s ? a : a + 12; }
    }
    return A.idle;
  }

  // ---------------- HUD (overlay.py) ----------------
  var T = function (s) { return s; };
  function sinAcentos(s) { return FUT27D.sinTildes(String(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function marcador(codL, gl, gr, codR, tiempo) {
    $('codL').textContent = String(codL).slice(0, 4).toUpperCase();
    $('codR').textContent = String(codR).slice(0, 4).toUpperCase();
    $('golL').textContent = gl;
    $('golR').textContent = gr;
    $('tiempo').textContent = tiempo;
  }
  var abajo = { ene: null, sug: null };
  function pintaAbajo() {
    var d = abajo.sug || abajo.ene, h = '';
    if ($('btCambio')) $('btCambio').style.display = abajo.sug ? 'flex' : 'none';
    if (!d) { $('abajo').innerHTML = ''; return; }
    if (abajo.sug) h += '<div class="aviso">' + T('CAMBIO') + ' <span class="tecla">' + (dispositivo === 'mando' ? 'BACK' : dispositivo === 'tactil' ? '⇄' : 'R') + '</span></div>';
    var col = d.pct > 35 ? '#fff' : '#ff6e6e';
    h += '<div class="panel" style="color:' + col + '">' + esc(sinAcentos(d.nombre).toUpperCase()) + ' ' + d.dorsal +
      '<span class="punto"></span>' + d.pct + '% ' + T('ESTAMINA') + '</div>';
    $('abajo').innerHTML = h;
  }
  var tCambio = 0;
  function cartelCambio(sale, entra) {
    var c = $('cambio');
    c.innerHTML = '<span class="sale">' + sale[0] + '</span><span>' + esc(sinAcentos(sale[1]).toUpperCase()) + '</span>' +
      '<span class="entra">' + entra[0] + '</span><span>' + esc(sinAcentos(entra[1]).toUpperCase()) + '</span>';
    c.classList.add('ver');
    clearTimeout(tCambio);
    tCambio = setTimeout(function () { c.classList.remove('ver'); }, 3600);
  }
  var tAviso = 0;
  function aviso(txt, seg) {
    var a = $('aviso');
    a.textContent = T(txt);
    a.style.display = 'block';
    clearTimeout(tAviso);
    tAviso = setTimeout(function () { a.style.display = 'none'; }, (seg || 2.5) * 1000);
  }
  function cambiarDispositivo(d) {
    dispositivo = d;
    if (P && P.empezado) aviso(d === 'mando' ? 'JUEGAS CON MANDO' : d === 'tactil' ? 'JUEGAS CON LA PANTALLA' : 'JUEGAS CON TECLADO');
    pintaAbajo();
  }


  // ---------------- sonido (match.py: Sonido, sonidos.py: Efectos) ----------------
  // grada real: "Free Crowd Cheering Sounds" de Gregor Quendel (CC-BY 4.0); efectos sintetizados por FUT27
  var S = { ctx: null, buf: {}, ok: false, grada: null, cant: null };
  function sonidoCargar(activo) {
    if (!activo || !window.AudioContext && !window.webkitAudioContext) return Promise.resolve();
    try { S.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return Promise.resolve(); }
    var lista = { ambiente: 'ambiente.mp3', grito: 'gol_corto.mp3', cant1: 'canticos.mp3', cant2: 'canticos_fuertes.mp3',
      gol: 'gol.wav', palo: 'palo.wav', patada: 'patada.wav', silbato: 'silbato.wav', silbato_final: 'silbato_final.wav',
      tension: 'tension.wav', uy: 'uy.wav' };
    return Promise.all(Object.keys(lista).map(function (k) {
      return fetch(WEB + 'audio/' + lista[k]).then(function (r) { return r.arrayBuffer(); })
        .then(function (a) { return new Promise(function (ok, mal) { S.ctx.decodeAudioData(a, ok, mal); }); })
        .then(function (b) { S.buf[k] = b; }).catch(function () { /* sin ese sonido */ });
    })).then(function () { S.ok = !!S.buf.ambiente; });
  }
  function sonar(k, vol, opts) {
    if (!S.ok || !S.buf[k]) return null;
    opts = opts || {};
    var src = S.ctx.createBufferSource(), g = S.ctx.createGain(), t = S.ctx.currentTime;
    src.buffer = S.buf[k];
    src.loop = !!opts.bucle;
    vol = Math.max(0, Math.min(1, vol == null ? 1 : vol));
    if (opts.fundido) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + opts.fundido); } else g.gain.value = vol;
    src.connect(g).connect(S.ctx.destination);
    src.start();
    if (opts.max) { g.gain.setValueAtTime(vol, t + opts.max - 1.5); g.gain.linearRampToValueAtTime(0, t + opts.max); src.stop(t + opts.max + 0.05); }
    return src;
  }
  function despertarSonido() { if (S.ctx && S.ctx.state === 'suspended' && !(P && P.pausa)) S.ctx.resume(); }
  ['keydown', 'pointerdown', 'touchstart'].forEach(function (ev) { addEventListener(ev, despertarSonido, true); });
  function canticos(vol) {
    var c = [S.buf.cant1 ? 'cant1' : null, S.buf.cant2 ? 'cant2' : null].filter(Boolean);
    if (!c.length) return;
    sonar(c[Math.floor(Math.random() * c.length)], Math.min(1, vol * 1.6), { max: 20, fundido: 1.5 });
  }
  var efectos = { prev: null, espera: {} };
  function libre(k, paso, cada) { if (paso < (efectos.espera[k] == null ? -1 : efectos.espera[k])) return false; efectos.espera[k] = paso + cada; return true; }
  function mirarEfectos(o, paso) {
    var p = efectos.prev, ev = [];
    efectos.prev = { b: o.balon, d: o.dirBalon, dueno: o.equipoBalon, modo: o.modo };
    if (!p) return ev;
    var b = o.balon, d = o.dirBalon, vel = Math.hypot(d[0], d[1]), vel0 = Math.hypot(p.d[0], p.d[1]);
    if (vel > 0.013 && vel - vel0 > 0.006 && (p.dueno !== -1 || vel0 < 0.01) && libre('patada', paso, 2)) ev.push(['patada', Math.min(1, 0.35 + vel * 14)]);
    if (Math.abs(p.b[0]) > 0.95 && Math.sign(d[0]) !== Math.sign(p.d[0]) && Math.abs(p.d[0]) > 0.01) {
      var poste = Math.abs(Math.abs(p.b[1]) - 0.044) < 0.02, larguero = Math.abs(p.b[1]) < 0.054 && Math.abs(p.b[2] - 2.44) < 0.3;
      if ((poste || larguero) && libre('palo', paso, 8)) { ev.push(['palo', 1]); ev.push(['uy', 0.9]); }
    }
    if (Math.abs(b[0]) > 1.0 && Math.abs(p.b[0]) <= 1.0 && Math.abs(b[1]) < 0.13 && libre('uy', paso, 20)) ev.push(['uy', 0.8]);
    if (p.dueno === 0 && b[0] > 0.6 && Math.abs(b[1]) < 0.3 && libre('tension', paso, 60)) ev.push(['tension', 0.45]);
    if (p.modo !== 0 && o.modo === 0 && libre('silbato', paso, 10)) ev.push(['silbato', 0.6]);
    return ev;
  }

  // ---------------- banquillo (match.py: Banquillo) ----------------
  function Banquillo(once, sup, n) {
    this.dorsales = once.map(function (f) { return f.dorsal; });
    this.nombres = once.map(function (f) { return f.apellido.charAt(0) + f.apellido.slice(1).toLowerCase(); });
    this.banco = sup.map(function (f) { return [f.dorsal, f.apellido.charAt(0) + f.apellido.slice(1).toLowerCase()]; });
    this.base = once.map(function () { return 0; });
    var ds = this.dorsales;
    this.libres = [12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].filter(function (d) { return ds.indexOf(d) < 0; });
    this.hechos = 0;
    this.max = n === 11 ? 3 : 99;
  }
  Banquillo.prototype.energia = function (i, tired) { return Math.max(0, 1 - ((tired || 0) - this.base[i]) / 0.35); };
  Banquillo.prototype.cambiar = function (i, tired) {
    var sale = [this.dorsales[i], this.nombres[i]], entra, d;
    if (this.banco.length) {
      var b = this.banco.shift();
      d = b[0];
      if (!d || this.dorsales.indexOf(d) >= 0) d = this.libres.length ? this.libres.shift() : 30 + this.hechos;
      entra = [d, b[1]];
    } else {
      d = this.libres.length ? this.libres.shift() : 30 + this.hechos;
      entra = [d, 'Suplente ' + d];
    }
    this.dorsales[i] = entra[0]; this.nombres[i] = entra[1];
    this.base[i] = tired || 0;
    this.hechos++;
    return [sale, entra];
  };

  // ---------------- partido ----------------
  var P = null;      // estado del partido
  var M = null;      // el motor (Module)

  function preparar(ligas) {
    var p = leerPedido();
    var local = buscarClub(ligas, p._local);
    var rival = buscarClub(ligas, p._rival, local);
    var futsal = p.modo === 'futsal', n = futsal ? 5 : 11;
    var carrera = null, mio = null;
    if (p.modo === 'carrera' && p.jugador && typeof p.jugador === 'object') {
      mio = Math.max(0, Math.min(10, parseInt(p.jugador.indice, 10)));
      if (isNaN(mio)) mio = 10;
      carrera = { club: local.n, indice: mio, jugador: p.jugador };
    }
    var onceL = FUT27D.once(local.n, p.form, n, carrera);
    var onceR = FUT27D.once(rival.n, p.form_cpu, n, null);
    var kits = FUT27D.camisetas(local, rival, p.kit);
    var pasos = +p.pasos || PASOS_POR_MINUTO * (p.minutos || 6);
    P = { pasosEst: [], pasoAhora: 0, fdjVisto: null, var: null, pedido: p, local: local, rival: rival, n: n, futsal: futsal, mio: futsal ? null : mio, onceL: onceL, onceR: onceR,
      kits: kits, pasos: pasos, minutos: futsal ? 40 : 90,
      banquillo: new Banquillo(onceL, FUT27D.suplentes(local.n, onceL), n),
      score: [0, 0], ultimo: { 0: null, 1: null }, antes: [null, null], posesion: [0, 0], goleadores: [],
      mi: { goles: 0, asistencias: 0, toques: 0, posesion: 0 }, paso: 0, sugerido: null, sugeridoHasta: 0,
      proximoAviso: PRIMER_AVISO, rAntes: false, eneMostrada: '', pausa: false, fin: false, empezado: false,
      acciones: [], rep: null, repPendiente: false, enJuego: false };
    $('escL').src = ESC + FUT27D.slug(local.n) + '.png';
    $('escR').src = ESC + FUT27D.slug(rival.n) + '.png';
    $('cargaTxt').textContent = (futsal ? 'CARGANDO FUTSAL...' : 'CARGANDO PARTIDO...');
    marcador(local.c, 0, 0, rival.c, '0:00');
    return Promise.all([
      camisetaBmp(WEB + 'kits/' + kits.local.club + '_' + kits.local.n + '.jpg'),
      camisetaBmp(WEB + 'kits/' + kits.rival.club + '_' + kits.rival.n + '.jpg'),
      FUT27E.preparar(ESC + FUT27D.slug(local.n) + '.png', WEB + 'fuentes/alegreya.ttf')
    ]).then(function (r) { P.bmps = [r[0], r[1]]; P.escudo = r[2]; });
  }

  // resolucion del partido: la forma de la pantalla (sin estirar ni bandas) y tantos pixeles como aguante el aparato.
  // ?calidad=baja|media|alta (o localStorage fut27_calidad) la fija a 540, 720 o 1080 lineas.
  function tamRender() {
    var q = new URLSearchParams(location.search).get('calidad');
    try { q = q || localStorage.getItem('fut27_calidad'); } catch (e) {}
    var movil = matchMedia('(pointer: coarse)').matches;
    var r = $('juego').getBoundingClientRect(), w = r.width, h = r.height;
    if (h > w && screen.width && screen.height) { w = screen.width; h = screen.height; }   // en vertical: la forma que tendra en horizontal
    var aspecto = Math.max(4 / 3, Math.min(2.37, Math.max(w, h) / Math.max(1, Math.min(w, h))));
    var alto = { baja: 540, media: 720, alta: 1080 }[q];
    if (!alto) {
      var gpu = '';
      try {
        var g = document.createElement('canvas').getContext('webgl2'), d = g && g.getExtension('WEBGL_debug_renderer_info');
        gpu = d ? String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)) : '';
        var l = g && g.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
      } catch (e) {}
      var flojo = movil || /Intel|Mali|Adreno|PowerVR|SwiftShader|llvmpipe|Basic Render/i.test(gpu);
      alto = Math.max(540, Math.min(flojo ? 720 : 1080, Math.round(Math.min(r.width, r.height) * (window.devicePixelRatio || 1))));
    }
    return [Math.round(alto * aspecto / 2) * 2, alto];
  }

  function montarMotor() {
    var FS = M.FS;
    FS.writeFile(KITS_MOTOR + 'fcbarcelona_kit_02.bmp', P.bmps[0]);
    FS.writeFile(KITS_MOTOR + 'realmadrid_kit_02.bmp', P.bmps[1]);
    P.bmps = null;
    var club = function (c) { return { id: FUT27D.slug(c.n), nombre: c.n, codigo: c.c, c1: FUT27D.hex(c.a), c2: FUT27D.hex(c.b) }; };
    P.estadio = FUT27E.vestir(FS, club(P.local), club(P.rival), P.escudo);     // gradas, aficion y vallas del local
    var tam = tamRender();
    M.crear(tam[0], tam[1], '/datos', '/datos/fuente.ttf');
    var q = new URLSearchParams(location.search);   // ?sm=0 / ?sx=0: marcador / mensajes del motor (pruebas)
    M.opciones(q.get('sm') !== '0', q.get('sx') !== '0', true, 6000, 3000);
    var kl = P.kits.local.cols, kr = P.kits.rival.cols;
    M.club(0, sinAcentos(P.local.n), sinAcentos(P.local.c), kl[0][0], kl[0][1], kl[0][2], kl[1][0], kl[1][1], kl[1][2]);
    M.club(1, sinAcentos(P.rival.n), sinAcentos(P.rival.c), kr[0][0], kr[0][1], kr[0][2], kr[1][0], kr[1][1], kr[1][2]);
    M.sinFichas();
    [P.onceL, P.onceR].forEach(function (once, lado) {
      once.forEach(function (f, i) {
        M.ficha(lado, i, f.nombre || '', f.apellido, f.peinado, f.pelo, FUT27D.perfilXml(f.stats), f.base, f.altura, f.edad, f.piel);
      });
    });
    M.nuevoEscenario();
    var campoL = P.futsal ? FUT27D.futsal(P.pedido.form || '1-2-1') : FUT27D.formacion(P.pedido.form);
    var campoR = P.futsal ? FUT27D.futsal(P.pedido.form_cpu || '2-2') : FUT27D.formacion(P.pedido.form_cpu);
    FUT27D.equipo(campoL, true, P.mio).forEach(function (j) { M.jugador(true, j[0], j[1], j[2], false, j[3]); });
    FUT27D.equipo(campoR, false, null).forEach(function (j) { M.jugador(false, j[0], j[1], j[2], false, j[3]); });
    var dif = DIFICULTAD[Math.max(0, Math.min(5, P.pedido.dif | 0))];
    M.ajustes(1, 0, 1.0, dif, P.pasos, !P.futsal, false, (Math.random() * 1e9) | 0, 0, 0, true);
    M.empezar();
  }

  function tiempo() {
    var seg = Math.floor(Math.max(0, P.paso) / Math.max(1, P.pasos) * P.minutos * 60);
    var m = Math.min(P.minutos, Math.floor(seg / 60));
    var s = Math.floor(seg / 60) < P.minutos ? seg % 60 : 0;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function boton(i) { var m = mando(); return !!(m && m.buttons[i] && m.buttons[i].pressed); }
  var pedirCambio = false;

  // lo que hace match.py despues de cada paso
  function trasPaso(o) {
    P.paso = o.paso;
    if (o.equipoBalon === 0 || o.equipoBalon === 1) {
      var dueno = o.jugadorBalon, eq = o.equipoBalon;
      if (eq === 0 && dueno !== P.ultimo[0]) {
        P.antes = [P.ultimo[0], dueno];
        if (dueno === P.mio) P.mi.toques++;
      }
      if (eq === 0 && dueno === P.mio) P.mi.posesion++;
      P.ultimo[eq] = dueno;
      P.posesion[eq]++;
    }
    mirarEfectos(o, P.paso).forEach(function (e) { sonar(e[0], e[1]); });
    if (o.enJuego && P.paso % 700 === 120 && P.paso !== P.ultimoCantico) { P.ultimoCantico = P.paso; canticos(0.28); }
    // goles
    if (o.goles[0] !== P.score[0] || o.goles[1] !== P.score[1]) {
      sonar('grito', 0.9);
      P.repPendiente = true;
      canticos(o.goles[0] > P.score[0] ? 0.4 : 0.2);
      var lado = o.goles[0] > P.score[0] ? 0 : 1, idx = P.ultimo[lado];
      var minuto = Math.min(P.minutos, Math.floor(P.paso / Math.max(1, P.pasos) * P.minutos) + 1), nombre;
      if (lado === 0) {
        nombre = idx != null ? P.banquillo.nombres[idx] : 'FUT27';
        if (P.mio != null && idx === P.mio) P.mi.goles++;
        else if (P.mio != null && P.antes[0] === P.mio && P.antes[1] === idx) P.mi.asistencias++;
        P.goleadores.push(nombre + ' ' + minuto + "'");
      } else {
        nombre = idx != null && P.onceR[idx] ? P.onceR[idx].apellido.charAt(0) + P.onceR[idx].apellido.slice(1).toLowerCase() : 'Rival';
        P.goleadores.push('(rival) ' + nombre + ' ' + minuto + "'");
      }
      P.score = [o.goles[0], o.goles[1]];
    }
    // energia del que controlas y sugerencia de cambio
    var tired = o.cansancio, b = P.banquillo;
    if (P.paso % 10 === 0 || !P.eneMostrada) {
      var act = o.controlados.length ? o.controlados[0] : 0;
      if (act < 0 || act >= P.n) act = 0;
      var pct = Math.round(b.energia(act, tired[act]) * 100 / 5) * 5;
      var clave = act + '|' + pct + '|' + b.dorsales[act];
      if (clave !== P.eneMostrada) { abajo.ene = { dorsal: b.dorsales[act], nombre: b.nombres[act], pct: pct }; pintaAbajo(); P.eneMostrada = clave; }
    }
    if (b.hechos < b.max && P.paso >= P.proximoAviso && P.sugerido == null) {
      var peor = null;
      for (var i = 1; i < P.n; i++) if (i !== P.mio && (peor == null || b.energia(i, tired[i]) < b.energia(peor, tired[peor]))) peor = i;
      if (peor != null && b.energia(peor, tired[peor]) < CANSADO) {
        P.sugerido = peor; P.sugeridoHasta = P.paso + 140;
        abajo.sug = { dorsal: b.dorsales[peor], nombre: b.nombres[peor], pct: Math.floor(b.energia(peor, tired[peor]) * 100) };
        pintaAbajo();
      }
      P.proximoAviso = P.paso + 60;
    }
    if (P.sugerido != null) {
      var r = teclas.KeyR || boton(8) || pedirCambio;
      pedirCambio = false;
      if (r && !P.rAntes) {
        var c = b.cambiar(P.sugerido, tired[P.sugerido]);
        abajo.sug = null; cartelCambio(c[0], c[1]); sonar('silbato', 1);
        P.eneMostrada = ''; P.sugerido = null; P.proximoAviso = P.paso + AVISO_CADA;
        pintaAbajo();
      } else if (P.paso > P.sugeridoHasta) {
        abajo.sug = null; pintaAbajo();
        P.sugerido = null; P.proximoAviso = P.paso + AVISO_CADA;
      }
      P.rAntes = r;
    }
    marcador(P.local.c, P.score[0], P.score[1], P.rival.c, tiempo());
    if (P.paso >= P.pasos) terminar(false);
  }

  // ---------------- bucle: fisica a 100 por segundo, una imagen por fotograma ----------------
  var FISICA_MS = 10, enPaso = 0, deuda = 0, previo = 0, sinJugar = 0;
  function bucle(t) {
    if (P.fin) return;
    requestAnimationFrame(bucle);
    if (!previo) previo = t;
    var dt = t - previo;
    previo = t;
    leerPausa();
    if (P.pausa) { navegarPausa(); return; }
    if (P.var) { if (t - P.var.t0 > VAR_MS || (t - P.var.t0 > 1200 && saltarRepeticion())) finVar(); else { M.pintar(); dibujarVar(t); return; } }
    deuda = Math.min(deuda + dt, 250);
    var n = Math.floor(deuda / FISICA_MS);
    deuda -= n * FISICA_MS;
    if (P.rep && saltarRepeticion()) finRepeticion();
    while (n > 0 && !P.fin) {
      if (enPaso === 0) {
        if (P.rep) {                                 // repeticion: las mismas acciones desde el estado guardado
          M.accion(P.rep.i < P.rep.acciones.length ? P.rep.acciones[P.rep.i] : A.idle, true, 0);
          P.rep.i++;
        } else {
          var a = accionDelPaso();
          if (sinJugar === 20) a = A.short_pass;    // como football_env_core: si nadie saca, saca el juego
          if (P.enJuego) {                           // match.py: Repeticion.grabar + _grabar_acciones
            M.grabarEstado(PASOS_REP + 2);
            P.pasosEst.push(P.pasoAhora);           // que paso del partido es cada estado guardado (para el VAR)
            if (P.pasosEst.length > PASOS_REP + 2) P.pasosEst.shift();
            P.acciones.push(a);
            if (P.acciones.length > PASOS_REP + 2) P.acciones.shift();
          }
          M.accion(a, true, 0);
        }
      }
      var k = Math.min(n, 10 - enPaso);
      M.avanzar(k);
      enPaso = (enPaso + k) % 10;
      n -= k;
      if (enPaso === 0) {
        if (P.rep) { if (P.rep.i >= P.rep.acciones.length + REP_EXTRA) finRepeticion(); continue; }
        var o = M.info();
        P.enJuego = o.enJuego;
        P.pasoAhora = o.paso;
        if (tactil.modo && (o.equipoBalon === 0 || o.equipoBalon === 1)) tactil.modo(o.equipoBalon === 1);   // sin balon: botones de defensa
        sinJugar = o.enJuego ? 0 : sinJugar + 1;
        if (P.repPendiente && o.enJuego) { empezarRepeticion(); continue; }   // tras celebrar, antes de sacar
        if (o.enJuego || o.paso !== P.paso || o.goles[0] !== P.score[0] || o.goles[1] !== P.score[1]) trasPaso(o);
        if (P.fdjVisto == null) P.fdjVisto = o.fdj.cuenta;
        if (o.fdj.cuenta !== P.fdjVisto) {           // el arbitro acaba de pitar fuera de juego
          P.fdjVisto = o.fdj.cuenta;
          if (!P.fin && empezarVar(o.fdj)) break;
        }
      }
    }
    M.pintar();
  }

  // ---------------- VAR del fuera de juego: la jugada congelada en el momento del pase, con las lineas ----------------
  var VAR_MS = 5600;
  function empezarVar(f) {
    var i = P.pasosEst.lastIndexOf(f.paso);
    if (i < 0 || (f.equipo !== 0 && f.equipo !== 1)) { aviso('FUERA DE JUEGO', 2.5); return false; }
    M.verEstado(P.pasosEst.length - 1 - i);
    var dist = Math.abs(f.x - f.linea);
    P.var = { f: f, t0: performance.now(), dist: dist };
    $('varQue').textContent = f.equipo === 0 ? P.local.c : P.rival.c;
    $('varRes').textContent = 'FUERA DE JUEGO · ' + dist.toFixed(2).replace('.', ',') + ' M';
    var j = $('juego');
    j.classList.remove('var'); void j.offsetWidth; j.classList.add('var');
    saltarAntes = true;
    sonar('silbato', 0.8);
    return true;
  }
  function finVar() {
    if (!P.var) return;
    P.var = null;
    M.repeticionTerminar();             // vuelve al momento del pitido; los estados guardados ya no valen
    P.pasosEst = []; P.acciones = [];
    P.fdjVisto = null;
    $('juego').classList.remove('var');
    var c = $('var'); c.getContext('2d').clearRect(0, 0, c.width, c.height);
  }
  function dibujarVar(t) {
    var v = P.var, f = v.f, cam = M.camara(), c = $('var');
    if (!cam.ancho) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect();
    var W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    var g = c.getContext('2d');
    g.clearRect(0, 0, W, H);
    var e = Math.min(W / cam.ancho, H / cam.alto), iw = cam.ancho * e, ih = cam.alto * e, ox = (W - iw) / 2, oy = (H - ih) / 2, m = cam.m;
    function pt(x, y) {               // del campo (metros, suelo) a la pantalla con la camara del ultimo fotograma
      var X = m[0] * x + m[1] * y + m[3], Y = m[4] * x + m[5] * y + m[7], Q = m[12] * x + m[13] * y + m[15];
      if (Q < 0.05) return null;
      return [ox + (X / Q * 0.5 + 0.5) * iw, oy + (0.5 - Y / Q * 0.5) * ih];
    }
    var ms = t - v.t0, crece = Math.max(0, Math.min(1, (ms - 250) / 650)), y0 = -36, y1 = -36 + 72 * crece;
    function recorrido(x, desde, hasta, n) {
      var l = [];
      for (var k = 0; k <= n; k++) { var p = pt(x, desde + (hasta - desde) * k / n); if (p) l.push(p); }
      return l;
    }
    // tinte de monitor
    g.fillStyle = 'rgba(0,18,40,.16)';
    g.fillRect(0, 0, W, H);
    if (crece <= 0) return;
    var a = recorrido(f.linea, y0, y1, 36), b = recorrido(f.x, y0, y1, 36);
    if (a.length > 1 && b.length > 1) {           // la ventaja del atacante, en rojo
      g.beginPath();
      a.forEach(function (p, k) { if (k) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      for (var k = b.length - 1; k >= 0; k--) g.lineTo(b[k][0], b[k][1]);
      g.closePath();
      g.fillStyle = 'rgba(255,59,48,' + (0.24 * Math.min(1, (ms - 900) / 400)).toFixed(3) + ')';
      if (ms > 900) g.fill();
    }
    function trazo(l, col, ancho) {
      if (l.length < 2) return;
      g.beginPath();
      l.forEach(function (p, k) { if (k) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.shadowColor = col; g.shadowBlur = 10 * dpr;
      g.strokeStyle = col; g.lineWidth = ancho * dpr;
      g.stroke();
      g.shadowBlur = 0;
    }
    trazo(a, '#19d3ff', 3.2);                         // penultimo defensor (o el balon)
    if (ms > 600) trazo(b, '#ff3b30', 3.2);           // el que estaba en fuera de juego
    if (ms > 600) {                                    // circulo a sus pies
      var circ = [], rad = 1.1 + 0.15 * Math.sin(ms / 160);
      for (var k = 0; k <= 32; k++) { var p = pt(f.x + Math.cos(k / 16 * Math.PI) * rad, f.y + Math.sin(k / 16 * Math.PI) * rad); if (p) circ.push(p); }
      trazo(circ, '#ff3b30', 2.6);
    }
  }

  // ---------------- repeticion del gol (match.py: Repeticion) ----------------
  var PASOS_REP = 55, REP_EXTRA = 12;
  function empezarRepeticion() {
    P.repPendiente = false;
    P.pasosEst = [];
    var n = M.repeticionEmpezar();
    if (!n || P.acciones.length < n) { M.olvidarEstados(); P.acciones = []; return; }
    P.rep = { acciones: P.acciones.slice(-n), i: 0 };
    P.acciones = [];
    $('juego').classList.add('repe');
  }
  function finRepeticion() {
    if (!P.rep) return;
    P.rep = null;
    M.repeticionTerminar();
    P.fdjVisto = null;
    $('juego').classList.remove('repe');
    P.enJuego = true;
  }
  var saltarAntes = true;
  function saltarRepeticion() {       // Esc, Enter, START, A o tocar la pantalla: seguir jugando
    var m = mando(), s = !!(teclas.Escape || teclas.Enter || teclas.Space || tactil.toque || (m && ((m.buttons[9] && m.buttons[9].pressed) || (m.buttons[0] && m.buttons[0].pressed))));
    tactil.toque = false;
    var r = s && !saltarAntes;
    saltarAntes = s;
    return r;
  }

  // ---------------- pausa (pausa.py) ----------------
  var pausaVista = 'menu', pausaSel = 0, pausaOps = [], pausaBtnAntes = {};
  function leerPausa() {
    var start = boton(9) && !P.rep;
    if (start && !pausaBtnAntes.start) { if (P.pausa) cerrarPausa(); else abrirPausa(); }
    pausaBtnAntes.start = start;
  }
  function abrirPausa() {
    if (P.fin) return;
    P.pausa = true; pausaVista = 'menu'; pausaSel = 0;
    if (S.ctx) { sonar('silbato', 0.4); setTimeout(function () { if (P.pausa) S.ctx.suspend(); }, 400); }
    pintaPausa();
    $('pausa').style.display = 'flex';
    $('tactil').style.visibility = 'hidden';
  }
  function cerrarPausa() {
    P.pausa = false; previo = 0;
    if (S.ctx) S.ctx.resume();
    $('pausa').style.display = 'none';
    $('tactil').style.visibility = '';
    $('canvas').focus();
  }
  function opcionesPausa() {
    var b = P.banquillo;
    if (pausaVista === 'cambios')
      return b.nombres.map(function (nom, k) { return [(b.dorsales[k] < 10 ? ' ' : '') + b.dorsales[k] + '  ' + sinAcentos(nom).toUpperCase().slice(0, 16), Math.floor(b.energia(k, P.tired ? P.tired[k] : 0) * 100) + '%']; });
    if (pausaVista === 'abandonar') return [['NO, SEGUIR'], ['SI, ABANDONAR']];
    return [['REANUDAR'], ['CAMBIOS', b.max < 99 ? b.hechos + ' / ' + b.max : ''], ['CONTROLES'], ['ABANDONAR PARTIDO']];
  }
  function pintaPausa() {
    var o = M.info();
    P.tired = o.cansancio;
    pausaOps = opcionesPausa();
    var pos = P.posesion[0] + P.posesion[1] ? Math.round(100 * P.posesion[0] / (P.posesion[0] + P.posesion[1])) : 50;
    var cl = 'rgb(' + P.kits.local.cols[0].join(',') + ')', cr = 'rgb(' + P.kits.rival.cols[0].join(',') + ')';
    var titulo = pausaVista === 'cambios' ? 'ELIGE QUIEN SALE' : pausaVista === 'abandonar' ? 'ABANDONAR EL PARTIDO?' : pausaVista === 'controles' ? 'CONTROLES' : 'PAUSA';
    var ops = '';
    if (pausaVista === 'controles') {
      ops = '<div style="font-size:calc(var(--u)*18);line-height:1.9;color:#e1e4ee;padding-left:calc(var(--u)*10)">' +
        (dispositivo === 'mando'
          ? 'STICK / CRUCETA: MOVER<br>A: PASE · PRESION<br>B: TIRO · PRESION EQUIPO<br>X: CENTRO · ENTRADA<br>Y: PASE LARGO · SALIDA PORTERO<br>RT: SPRINT · LB: CAMBIAR · RB: REGATE<br>BACK: CAMBIO · START: PAUSA'
          : 'FLECHAS: MOVER<br>S: PASE · PRESION<br>D: TIRO · PRESION EQUIPO<br>A: CENTRO · ENTRADA<br>W: PASE LARGO · SALIDA PORTERO<br>E: SPRINT · Q: CAMBIAR · C: REGATE<br>R: CAMBIO · ESC: PAUSA') + '</div>';
    } else {
      var ini = Math.max(0, Math.min(pausaSel - 5, pausaOps.length - 6));
      pausaOps.slice(ini, ini + 6).forEach(function (op, k) {
        ops += '<div class="op' + (ini + k === pausaSel ? ' sel' : '') + '" data-i="' + (ini + k) + '"><span>' + esc(T(op[0])) + '</span><small>' + esc(op[1] || '') + '</small></div>';
      });
    }
    var gol = P.goleadores.slice(-5).map(function (g) { return '<div style="margin:calc(var(--u)*6) 0 0 calc(var(--u)*12);color:#c8cddc">' + esc(sinAcentos(g).toUpperCase()) + '</div>'; }).join('') ||
      '<div style="margin:calc(var(--u)*6) 0 0 calc(var(--u)*12);color:#828aa0">SIN GOLES</div>';
    var b = P.banquillo;
    $('pausa').innerHTML = '<div class="caja"><div class="cab">' +
      '<div class="nom l">' + esc(sinAcentos(P.local.n).toUpperCase()) + '</div><img src="' + ESC + FUT27D.slug(P.local.n) + '.png" alt="">' +
      '<div class="res">' + P.score[0] + '&nbsp; - &nbsp;' + P.score[1] + '<small>' + tiempo() + '</small></div>' +
      '<img src="' + ESC + FUT27D.slug(P.rival.n) + '.png" alt=""><div class="nom">' + esc(sinAcentos(P.rival.n).toUpperCase()) + '</div></div>' +
      '<div class="ops"><h2>' + T(titulo) + '</h2>' + ops + '</div>' +
      '<div class="resumen"><h3>' + T('RESUMEN DEL PARTIDO') + '</h3>' + T('POSESION') +
      '<div class="barra"><div style="width:' + pos + '%;background:' + cl + '"></div><div style="flex:1;background:' + cr + '"></div></div>' +
      '<div style="display:flex;justify-content:space-between;color:#fff">' + pos + '%<span>' + (100 - pos) + '%</span></div>' +
      '<div style="margin-top:calc(var(--u)*30)">' + T('GOLES') + '</div>' + gol +
      (b.max < 99 ? '<div style="position:absolute;bottom:calc(var(--u)*20)">' + T('CAMBIOS:') + ' ' + b.hechos + ' / ' + b.max + '</div>' : '') + '</div>' +
      '<div class="pie"><span><b>' + (dispositivo === 'mando' ? 'A' : 'ENTER') + '</b>' + T('ELEGIR') + '</span><span><b>' + (dispositivo === 'mando' ? 'B' : 'ESC') + '</b>' + T('VOLVER') + '</span></div></div>';
  }
  function elegirPausa(i) {
    if (pausaVista === 'menu') {
      if (i === 0) return cerrarPausa();
      if (i === 1) { var b = P.banquillo; if (b.hechos < b.max) { pausaVista = 'cambios'; pausaSel = 0; } }
      if (i === 2) pausaVista = 'controles';
      if (i === 3) { pausaVista = 'abandonar'; pausaSel = 0; }
    } else if (pausaVista === 'cambios') {
      var c = P.banquillo.cambiar(i, P.tired ? P.tired[i] : 0);
      cartelCambio(c[0], c[1]);
      sonar('silbato', 1);
      P.eneMostrada = '';
      if (P.sugerido != null) { abajo.sug = null; P.sugerido = null; P.proximoAviso = P.paso + AVISO_CADA; }
      pausaVista = 'menu'; pausaSel = 1;
    } else if (pausaVista === 'abandonar') {
      if (i === 1) { cerrarPausa(); return terminar(true); }
      pausaVista = 'menu'; pausaSel = 3;
    } else pausaVista = 'menu';
    pintaPausa();
  }
  function atrasPausa() {
    if (pausaVista === 'menu') return cerrarPausa();
    pausaSel = pausaVista === 'cambios' ? 1 : pausaVista === 'abandonar' ? 3 : 2;
    pausaVista = 'menu';
    pintaPausa();
  }
  function moverPausa(d) {
    if (pausaVista === 'controles') return;
    pausaSel = (pausaSel + d + pausaOps.length) % pausaOps.length;
    pintaPausa();
  }
  var navAntes = {};
  function navegarPausa() {      // mando en la pausa
    var m = mando();
    if (!m) return;
    var ab = (m.buttons[13] && m.buttons[13].pressed) || m.axes[1] > 0.6, ar = (m.buttons[12] && m.buttons[12].pressed) || m.axes[1] < -0.6;
    var ok = m.buttons[0] && m.buttons[0].pressed, at = m.buttons[1] && m.buttons[1].pressed;
    if (ab && !navAntes.ab) moverPausa(1);
    if (ar && !navAntes.ar) moverPausa(-1);
    if (ok && !navAntes.ok) { if (pausaVista === 'controles') atrasPausa(); else elegirPausa(pausaSel); }
    if (at && !navAntes.at) atrasPausa();
    navAntes = { ab: ab, ar: ar, ok: ok, at: at };
  }
  $('pausa').addEventListener('click', function (e) {
    var op = e.target.closest('.op');
    if (op) elegirPausa(+op.dataset.i);
    else if (pausaVista === 'controles') atrasPausa();
  });

  // ---------------- fin ----------------
  function terminar(abandonado) {
    if (P.fin) return;
    P.fin = true;
    if (S.ctx) { S.ctx.resume(); sonar('silbato_final', 0.7); setTimeout(function () { S.ctx.close(); }, 2500); }
    var r = { modo: 'partido', abandonado: abandonado, goles: P.score, goleadores: P.goleadores, cambios: P.banquillo.hechos };
    if (P.mio != null) r.mi = Object.assign({}, P.mi, { indice: P.mio, pasos: P.paso });
    try { sessionStorage.setItem('fut27resultado', JSON.stringify(r)); sessionStorage.removeItem('fut27pedido'); } catch (e) { /* sin almacenamiento */ }
    $('finTxt').textContent = P.local.c + ' ' + P.score[0] + ' - ' + P.score[1] + ' ' + P.rival.c + (abandonado ? ' (ABANDONADO)' : '');
    $('finSub').textContent = P.goleadores.map(function (g) { return sinAcentos(g).toUpperCase(); }).join(' · ');
    $('fin').style.display = 'flex';
    if (EMBEBIDO) setTimeout(volverAlMenu, 3500);          // como en el PC: se cierra el partido y el menu da el resultado
  }
  // dentro del menu web (menu_web.js): el menu recoge el resultado y cierra este marco
  var EMBEBIDO = window.parent !== window && /[?&]embebido=1/.test(location.search);
  var vuelto = false;
  function volverAlMenu() {
    if (vuelto) return;
    vuelto = true;
    var r = null;
    try { r = JSON.parse(sessionStorage.getItem('fut27resultado') || 'null'); } catch (e) { r = null; }
    window.parent.postMessage({ fut27: 'fin', resultado: r || {} }, location.origin);
  }
  $('finBtn').addEventListener('click', function () {
    if (EMBEBIDO) return volverAlMenu();
    var volver = sessionStorage.getItem('fut27volver');
    if (volver) location.href = volver; else location.reload();
  });

  // ---------------- teclado ----------------
  addEventListener('keydown', function (e) {
    teclas[e.code] = true;
    if (/Arrow|Space|Tab/.test(e.code)) e.preventDefault();
    if (!P || !P.empezado || P.fin) return;
    if (P.rep) return;                                    // la repeticion se salta en el bucle
    if (e.code === 'Escape' || e.code === 'KeyP') { if (P.pausa) atrasPausa(); else abrirPausa(); return; }
    if (P.pausa) {
      if (e.code === 'ArrowDown' || e.code === 'ArrowRight') moverPausa(1);
      if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') moverPausa(-1);
      if (e.code === 'Enter' || e.code === 'Space') { if (pausaVista === 'controles') atrasPausa(); else elegirPausa(pausaSel); }
    }
  });
  addEventListener('keyup', function (e) { teclas[e.code] = false; });
  addEventListener('blur', function () { teclas = {}; if (P && P.empezado && !P.pausa && !P.fin) abrirPausa(); });
  addEventListener('gamepadconnected', function () { if (P && P.empezado) aviso('MANDO CONECTADO'); });
  addEventListener('gamepaddisconnected', function () {
    if (P && P.empezado) { aviso('MANDO DESCONECTADO'); if (dispositivo === 'mando' && !P.pausa) abrirPausa(); }
  });


  // ---------------- controles tactiles ----------------
  function iniciarTactil() {
    var capa = $('tactil'), stick = $('stick'), base = $('stickBase'), punta = $('stickPunta'), dedoStick = null, cx = 0, cy = 0;
    function mostrar() {
      if (capa.classList.contains('ver')) return;
      capa.classList.add('ver');
      document.body.classList.add('tactil');
      if (dispositivo !== 'tactil') cambiarDispositivo('tactil');
    }
    // pantalla completa y en horizontal, como un juego. Solo se puede pedir al soltar el dedo (touchend), no al tocar.
    // Dentro del menu la pide el menu para toda la pagina, asi sigue igual al volver del partido.
    function completa() {
      try { if (EMBEBIDO && parent.FUT27completa) return parent.FUT27completa(); } catch (e) {}
      var d = document.documentElement, pide = d.requestFullscreen || d.webkitRequestFullscreen;
      if (!pide || document.fullscreenElement || document.webkitFullscreenElement) return;
      if (matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) return;
      try {
        var p = pide.call(d, { navigationUI: 'hide' });
        if (p && p.then) p.then(function () {
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {});
        }, function () {});
      } catch (e) {}
    }
    addEventListener('touchstart', mostrar, { passive: true });
    addEventListener('touchend', completa, { passive: true });
    addEventListener('pointerdown', function () { if (P && (P.rep || P.var)) tactil.toque = true; });
    if (matchMedia('(pointer: coarse)').matches) { capa.classList.add('ver'); document.body.classList.add('tactil'); dispositivo = 'tactil'; }
    var dirEl = $('stickDir'), dirAntes = -1;
    function colocarBase(x, y) { base.style.left = x + 'px'; base.style.top = y + 'px'; }
    function mover(e) {
      var r = base.getBoundingClientRect(), rad = r.width / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy, l = Math.hypot(dx, dy);
      if (l > rad * 1.2) {                       // si el dedo se va lejos, el joystick le sigue
        var s = stick.getBoundingClientRect(), k0 = (l - rad * 1.2) / l;
        cx += dx * k0; cy += dy * k0;
        colocarBase(cx - s.left, cy - s.top);
        dx = e.clientX - cx; dy = e.clientY - cy; l = Math.hypot(dx, dy);
      }
      var k = l > rad ? rad / l : 1;
      punta.style.left = (50 + dx * k / r.width * 100) + '%';
      punta.style.top = (50 + dy * k / r.height * 100) + '%';
      // 8 direcciones por angulo (sectores iguales de 45 grados) con zona muerta en el centro
      var sector = l > rad * 0.22 ? Math.round(Math.atan2(dx, -dy) / (Math.PI / 4) + 8) % 8 : -1;
      if (sector !== dirAntes) {
        dirAntes = sector;
        tactil.x = sector < 0 ? 0 : Math.round(Math.sin(sector * Math.PI / 4));
        tactil.y = sector < 0 ? 0 : Math.round(-Math.cos(sector * Math.PI / 4));
        dirEl.classList.toggle('ver', sector >= 0);
        if (sector >= 0) dirEl.style.transform = 'rotate(' + sector * 45 + 'deg)';
      }
    }
    stick.addEventListener('pointerdown', function (e) {
      if (dedoStick != null) return;
      dedoStick = e.pointerId;
      stick.setPointerCapture(e.pointerId);
      var s = stick.getBoundingClientRect();     // el joystick aparece donde pones el dedo
      cx = e.clientX; cy = e.clientY;
      colocarBase(cx - s.left, cy - s.top);
      base.classList.add('activo');
      dirAntes = -2;
      mover(e);
    });
    stick.addEventListener('pointermove', function (e) { if (e.pointerId === dedoStick) mover(e); });
    function soltarStick(e) {
      if (e.pointerId !== dedoStick) return;
      dedoStick = null;
      tactil.x = tactil.y = 0;
      dirAntes = -1;
      punta.style.left = punta.style.top = '50%';
      base.classList.remove('activo');
      dirEl.classList.remove('ver');
      base.style.left = base.style.top = '';      // vuelve a su sitio
    }
    stick.addEventListener('pointerup', soltarStick);
    stick.addEventListener('pointercancel', soltarStick);
    // botones: con el balon (data-a) y sin el (data-d), cambian solos segun quien tenga el balon
    var botones = Array.prototype.map.call(capa.querySelectorAll('.bt[data-a]'), function (b) {
      var o = { acc: [], dedo: null };
      function soltar() {
        b.classList.remove('on');
        o.acc.forEach(function (a) { tactil.botones[a] = false; });
        o.dedo = null;
      }
      o.poner = function (def) {
        var lista = (def ? b.dataset.d : b.dataset.a) || '';
        if (lista === o.lista) return;            // igual en los dos modos (sprint, cambiar): sigue pulsado
        if (o.dedo != null) soltar();
        o.lista = lista;
        o.acc = lista ? lista.split(',').map(Number) : [];
        b.innerHTML = ((def ? b.dataset.td : b.dataset.ta) || '').split('|').map(esc).join('<br>');
        b.classList.toggle('fuera', !o.acc.length);
      };
      b.addEventListener('pointerdown', function (e) {
        if (!o.acc.length) return;
        o.dedo = e.pointerId;
        b.setPointerCapture(e.pointerId);
        b.classList.add('on');
        o.acc.forEach(function (a) { tactil.botones[a] = true; });
        if (navigator.vibrate) navigator.vibrate(12);
      });
      b.addEventListener('pointerup', soltar);
      b.addEventListener('pointercancel', soltar);
      o.poner(false);
      return o;
    });
    var modoDef = false;
    tactil.modo = function (def) {
      if (def === modoDef) return;
      modoDef = def;
      capa.classList.toggle('def', def);
      $('modoTxt').textContent = def ? 'DEFENSA' : 'ATAQUE';
      capa.classList.remove('cambio'); void capa.offsetWidth; capa.classList.add('cambio');
      botones.forEach(function (o) { o.poner(def); });
    };
    $('btPausa').addEventListener('pointerdown', function () { if (P && P.empezado && !P.fin) { if (P.pausa) atrasPausa(); else abrirPausa(); } });
    $('btCambio').addEventListener('pointerdown', function () { pedirCambio = true; });
  }
  iniciarTactil();

  // ---------------- arranque ----------------
  function progreso(k) { $('progreso').style.width = Math.round(k * 100) + '%'; }
  function cargarScript(src) {
    return new Promise(function (ok, mal) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = function () { mal(new Error(src)); };
      document.body.appendChild(s);
    });
  }
  function error(e) {
    console.error(e);
    $('cargaTxt').textContent = 'NO SE HA PODIDO CARGAR EL PARTIDO: ' + (e && e.message || e);
  }

  window.Module = M = {
    canvas: $('canvas'),
    print: function (t) { console.log(t); },
    printErr: function (t) { console.warn(t); },
    setStatus: function (t) {          // datos.js: leyendo el paquete ya bajado (o de la cache)
      var m = /\((\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)\)/.exec(t || '');
      if (m) progreso(0.8 + 0.1 * Math.min(1, +m[1] / +m[2]));
    },
    // los datos del motor van en gzip (motor.datos, ~9 MB en vez de 85): se bajan y se descomprimen aqui
    fetchDatos: function () {
      return fetch('motor.datos').then(function (r) {
        if (!r.ok) throw new Error(r.status + ': motor.datos');
        var total = +r.headers.get('Content-Length') || 9e6, leido = 0, trozos = [], lector = r.body.getReader();
        function leer() {
          return lector.read().then(function (x) {
            if (x.done) return;
            trozos.push(x.value);
            leido += x.value.length;
            progreso(0.1 + 0.7 * Math.min(1, leido / total));
            return leer();
          });
        }
        return leer().then(function () {
          var b = new Blob(trozos);
          return b.slice(0, 2).arrayBuffer().then(function (cab) {
            var u = new Uint8Array(cab);
            if (u[0] !== 0x1f || u[1] !== 0x8b) return new Response(b);     // el servidor ya lo mando descomprimido
            if (!window.DecompressionStream) throw new Error('ESTE NAVEGADOR ES MUY ANTIGUO, ACTUALIZALO PARA JUGAR');
            return new Response(b.stream().pipeThrough(new DecompressionStream('gzip')));
          });
        });
      });
    },
    onRuntimeInitialized: function () {
      progreso(0.95);
      $('cargaTxt').textContent = 'SALTANDO AL CESPED...';
      setTimeout(function () {
        try {
          montarMotor();
        } catch (e) { return error(e); }
        progreso(1);
        P.empezado = true;
        document.title = 'FUT27';
        if (S.ok) { S.grada = sonar('ambiente', 0.45, { bucle: true, fundido: 1 }); sonar('silbato', 0.6); }
        $('carga').style.display = 'none';
        $('canvas').focus();
        requestAnimationFrame(bucle);
      }, 30);
    }
  };

  progreso(0.02);
  fetch(WEB + 'data/clubes.json').then(function (r) { return r.json(); }).then(function (ligas) {
    return FUT27D.cargar(WEB).then(function () { return preparar(ligas); })
      .then(function () { return sonidoCargar(P.pedido.sonido); });
  }).then(function () {
    progreso(0.08);
    return cargarScript('datos.js');
  }).then(function () { return cargarScript('motor.js'); }).catch(error);

  window.FUT27P = { estado: function () { return P; }, pausa: abrirPausa,   // para probar desde la consola
    // VAR de prueba: linea en el defensa d del rival y fuera de juego del jugador a propio, hace 'atras' pasos
    probarVar: function (d, a, atras) {
      var o = M.info(), n = o.posiciones.length / 4, pe = P.pasosEst;
      if (pe.length < 2) return 'sin estados';
      var rx = o.posiciones[2 * (n + d)] * 54.4, ax = o.posiciones[2 * a] * 54.4, ay = o.posiciones[2 * a + 1] * -83.6;
      return empezarVar({ equipo: 0, paso: pe[Math.max(0, pe.length - 1 - (atras || 0))], linea: rx, x: ax, y: ay, cuenta: -1 });
    } };
})();
