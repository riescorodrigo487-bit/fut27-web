// FUT27 web: el estadio del club local (game/estadio.py). El motor solo tiene un estadio, asi que antes
// de cada partido se repintan sus texturas dentro del sistema de archivos del motor (MEMFS):
// gradas con los colores del club (6 estilos), afición vestida 80% local / 20% visitante,
// y vallas publicitarias con el escudo y el nombre del club.
var FUT27E = (function () {
  'use strict';
  var TEX = {
    grada1: '/datos/media/objects/stadiums/test/floor01wall.bmp',
    grada2: '/datos/media/objects/stadiums/test/floor02wall.bmp',
    aficion: '/datos/media/textures/stadium/crowd01.bmp',
    asientos: '/datos/media/objects/stadiums/test/lightgrey.bmp',
    hormigon: '/datos/media/textures/concrete/concrete.wall01a.bmp'
  };
  var VALLAS = '/datos/media/textures/adboards/';
  var ESTILOS = ['liso', 'rayas', 'bandas', 'tablero', 'oscuro', 'iniciales'];

  // ---- BMP <-> pixeles RGB ----
  function leerBmp(b) {
    var dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    var off = dv.getUint32(10, true), w = dv.getInt32(18, true), hh = dv.getInt32(22, true), bpp = dv.getUint16(28, true);
    var h = Math.abs(hh), abajoArriba = hh > 0, paso = Math.ceil(w * bpp / 32) * 4, bytes = bpp / 8;
    var px = new Uint8Array(w * h * 3), pal = null;
    if (bpp === 8) {
      var cab = dv.getUint32(14, true), n = dv.getUint32(46, true) || 256;
      pal = [];
      for (var k = 0; k < n; k++) pal.push([b[14 + cab + k * 4 + 2], b[14 + cab + k * 4 + 1], b[14 + cab + k * 4]]);
    }
    for (var y = 0; y < h; y++) {
      var fila = off + (abajoArriba ? h - 1 - y : y) * paso;
      for (var x = 0; x < w; x++) {
        var d = (y * w + x) * 3;
        if (pal) { var c = pal[b[fila + x]] || [0, 0, 0]; px[d] = c[0]; px[d + 1] = c[1]; px[d + 2] = c[2]; }
        else { var s = fila + x * bytes; px[d] = b[s + 2]; px[d + 1] = b[s + 1]; px[d + 2] = b[s]; }
      }
    }
    return { w: w, h: h, px: px };
  }
  function bmp24(img) {
    var w = img.w, h = img.h, paso = Math.ceil(w * 3 / 4) * 4, tam = 54 + paso * h;
    var out = new Uint8Array(tam), dv = new DataView(out.buffer);
    out[0] = 0x42; out[1] = 0x4D; dv.setUint32(2, tam, true); dv.setUint32(10, 54, true); dv.setUint32(14, 40, true);
    dv.setInt32(18, w, true); dv.setInt32(22, h, true); dv.setUint16(26, 1, true); dv.setUint16(28, 24, true);
    dv.setUint32(34, paso * h, true); dv.setUint32(38, 2835, true); dv.setUint32(42, 2835, true);
    for (var y = 0; y < h; y++) {
      var fila = 54 + (h - 1 - y) * paso;
      for (var x = 0; x < w; x++) {
        var s = (y * w + x) * 3, d = fila + x * 3;
        out[d] = img.px[s + 2]; out[d + 1] = img.px[s + 1]; out[d + 2] = img.px[s];
      }
    }
    return out;
  }

  // _tono: pinta los pixeles de la mascara con el color conservando las sombras
  function tono(img, mascara, color, mezcla) {
    mezcla = mezcla == null ? 0.85 : mezcla;
    var px = img.px, n = img.w * img.h, suma = 0, cuenta = 0, i;
    for (i = 0; i < n; i++) if (mascara[i]) { suma += (px[i * 3] + px[i * 3 + 1] + px[i * 3 + 2]) / 3 / 255; cuenta++; }
    var media = Math.max(1e-3, cuenta ? suma / cuenta : 1.0);
    for (i = 0; i < n; i++) {
      if (!mascara[i]) continue;
      var lum = (px[i * 3] + px[i * 3 + 1] + px[i * 3 + 2]) / 3 / 255;
      lum = 0.35 + 0.9 * (lum / media) * 0.6;
      for (var c = 0; c < 3; c++) {
        var nuevo = Math.max(0, Math.min(255, color[c] * lum));
        px[i * 3 + c] = Math.floor(px[i * 3 + c] * (1 - mezcla) + nuevo * mezcla);
      }
    }
  }
  function oscurece(c, k) { k = k == null ? 0.55 : k; return c.map(function (v) { return Math.floor(v * k); }); }
  function suma(c) { return c[0] + c[1] + c[2]; }

  function crc32(s) {
    var b = new TextEncoder().encode(s), c = 0xFFFFFFFF;
    for (var i = 0; i < b.length; i++) {
      c ^= b[i];
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    }
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function estiloDe(id) { return ESTILOS[crc32(id) % ESTILOS.length]; }

  function gradas(FS, c1, c2, estilo) {
    if (suma(c1) > 690) { var t = c1; c1 = c2; c2 = t; }
    ['grada1', 'grada2'].forEach(function (k) {
      var img = leerBmp(FS.readFile(TEX[k])), n = img.w * img.h, w = img.w, h = img.h, px = img.px;
      var verde = new Uint8Array(n), marron = new Uint8Array(n);
      for (var i = 0; i < n; i++) {
        var r = px[i * 3], g = px[i * 3 + 1], b = px[i * 3 + 2];
        verde[i] = g > r + 12 && g > b + 8 ? 1 : 0;
        marron[i] = r > b + 25 && r >= g - 5 && !verde[i] ? 1 : 0;
      }
      var m = function (f) { var o = new Uint8Array(n); for (var i = 0; i < n; i++) o[i] = verde[i] && f(i % w, Math.floor(i / w)) ? 1 : 0; return o; };
      if (estilo === 'liso') tono(img, verde, c1);
      else if (estilo === 'oscuro') {
        tono(img, verde, [40, 42, 50]);
        tono(img, m(function (x, y) { return Math.floor(y / Math.max(1, Math.floor(h / 8))) % 4 === 0; }), c1);
      } else {
        var alt;
        if (estilo === 'rayas') alt = function (x) { return Math.floor(x / Math.max(1, Math.floor(w / 16))) % 2 === 0; };
        else if (estilo === 'bandas') alt = function (x, y) { return Math.floor(y / Math.max(1, Math.floor(h / 6))) % 2 === 0; };
        else if (estilo === 'tablero') alt = function (x, y) { return (Math.floor(x / Math.max(1, Math.floor(w / 16))) + Math.floor(y / Math.max(1, Math.floor(h / 6)))) % 2 === 0; };
        else alt = function (x, y) { return Math.floor(x / 6) % 7 < 2 && Math.floor(y / 6) % 5 < 2; };
        tono(img, m(alt), c1);
        tono(img, m(function (x, y) { return !alt(x, y); }), suma(c2) < 690 ? c2 : oscurece(c1));
      }
      tono(img, marron, oscurece(suma(c2) < 690 ? c2 : c1, 0.8), 0.6);
      FS.writeFile(TEX[k], bmp24(img));
    });
  }

  function asientos(FS, c1, c2) {
    var col = suma(c1) < 690 ? c1 : c2;
    var img = leerBmp(FS.readFile(TEX.asientos)), n = img.w * img.h;
    for (var i = 0; i < n; i++) for (var c = 0; c < 3; c++) img.px[i * 3 + c] = Math.floor(col[c] * 0.8 + 30);
    FS.writeFile(TEX.asientos, bmp24(img));
    var hor = leerBmp(FS.readFile(TEX.hormigon)), todo = new Uint8Array(hor.w * hor.h).fill(1);
    tono(hor, todo, col, 0.55);
    FS.writeFile(TEX.hormigon, bmp24(hor));
  }

  function aficion(FS, local, visitante) {
    var img = leerBmp(FS.readFile(TEX.aficion)), w = img.w, h = img.h, n = w * h, px = img.px;
    var cuerpo = new Uint8Array(n);
    for (var i = 0; i < n; i++) {
      var r = px[i * 3], g = px[i * 3 + 1], b = px[i * 3 + 2];
      var fondo = (g > r + 20 && g > b + 20) || (r > 225 && g > 225 && b > 225);
      cuerpo[i] = !fondo && Math.floor(i / w) > h * 0.5 ? 1 : 0;
    }
    var ancho = Math.max(8, Math.floor(w / 10));
    for (var x0 = 0; x0 < w; x0 += ancho) {
      var k = Math.floor(x0 / ancho) % 5, club = k === 3 ? visitante : local;
      var col = Math.floor(x0 / ancho) % 2 === 0 ? club[0] : club[1];
      var m = new Uint8Array(n);
      for (var j = 0; j < n; j++) { var x = j % w; m[j] = cuerpo[j] && x >= x0 && x < x0 + ancho ? 1 : 0; }
      tono(img, m, col, 0.7);
    }
    FS.writeFile(TEX.aficion, bmp24(img));
  }

  // vallas: 5 carteles de 1024x64 alternando colores, con escudo, codigo y lema
  function vallas(FS, nombre, codigo, c1, c2, escudo) {
    var lemas = ['BIENVENIDOS AL ESTADIO', nombre, 'FUT27', 'VAMOS ' + nombre.split(/\s+/).pop(), 'EL FUTBOL ES TUYO'];
    var cv = document.createElement('canvas');
    cv.width = 1024; cv.height = 64;
    var g = cv.getContext('2d');
    lemas.forEach(function (lema, i) {
      var fondo = i % 2 === 0 ? c1 : c2;
      if (suma(fondo) > 690 && i % 2) fondo = oscurece(c1, 0.7);
      var txt = suma(fondo) > 500 ? 'rgb(20,20,28)' : 'rgb(245,245,245)';
      g.fillStyle = 'rgb(' + fondo.join(',') + ')';
      g.fillRect(0, 0, 1024, 64);
      for (var k = 0; k < 2; k++) {
        var x0 = k * 512;
        if (escudo) {
          var s = Math.min(58 / escudo.width, 58 / escudo.height), ew = escudo.width * s, eh = escudo.height * s;
          g.drawImage(escudo, x0 + 10 + (58 - ew) / 2, 3 + (58 - eh) / 2, ew, eh);
        }
        g.fillStyle = txt;
        g.textBaseline = 'middle';
        g.font = '40px fut27valla';
        g.fillText(i !== 2 ? codigo.slice(0, 4).toUpperCase() : 'FUT27', x0 + 80, 32);
        var tam = 30;
        g.font = tam + 'px fut27valla';
        while (tam > 14 && g.measureText(lema).width > 300) { tam -= 2; g.font = tam + 'px fut27valla'; }
        g.fillText(lema, x0 + 190, 32);
      }
      var d = g.getImageData(0, 0, 1024, 64).data, px = new Uint8Array(1024 * 64 * 3);
      for (var p = 0; p < 1024 * 64; p++) { px[p * 3] = d[p * 4]; px[p * 3 + 1] = d[p * 4 + 1]; px[p * 3 + 2] = d[p * 4 + 2]; }
      FS.writeFile(VALLAS + 'ad_fut27_0' + i + '.bmp', bmp24({ w: 1024, h: 64, px: px }));
    });
  }

  // antes de cargar el escudo y la letra (asincrono); vestir() ya es sincrono
  function preparar(urlEscudo, urlFuente) {
    var f = new FontFace('fut27valla', 'url(' + urlFuente + ')');
    var esc = new Promise(function (ok) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = function () { ok(null); };
      im.src = urlEscudo;
    });
    return Promise.all([f.load().then(function (ff) { document.fonts.add(ff); }).catch(function () {}), esc])
      .then(function (r) { return r[1]; });
  }

  // local / visitante: {id, nombre, codigo, c1, c2} (colores del club, como clubes.py)
  function vestir(FS, local, visitante, escudo) {
    var hecho = [];
    try {
      var est = estiloDe(local.id);
      gradas(FS, local.c1, local.c2, est); hecho.push('gradas ' + est);
      asientos(FS, local.c1, local.c2); hecho.push('asientos');
      aficion(FS, [local.c1, local.c2], [visitante.c1, visitante.c2]); hecho.push('aficion');
      vallas(FS, FUT27D.sinTildes(local.nombre).toUpperCase(), local.codigo, local.c1, local.c2, escudo); hecho.push('vallas');
    } catch (e) {     // el partido se juega igual con el estadio de siempre
      console.warn('estadio:', e);
    }
    return hecho;
  }

  return { preparar: preparar, vestir: vestir, estiloDe: estiloDe, leerBmp: leerBmp, bmp24: bmp24 };
})();
