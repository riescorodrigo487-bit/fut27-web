// FUT27 web: el once de cada club con sus fichas para el motor, las formaciones y las camisetas.
// Es el mismo calculo que el PC (game/plantilla_real.py, game/fut27_partido.py, game/equipar.py).
var FUT27D = (function () {
  'use strict';
  var STATS = ['physical_balance', 'physical_reaction', 'physical_acceleration', 'physical_velocity', 'physical_stamina',
    'physical_agility', 'physical_shotpower', 'technical_standingtackle', 'technical_slidingtackle',
    'technical_ballcontrol', 'technical_dribble', 'technical_shortpass', 'technical_highpass', 'technical_header',
    'technical_shot', 'technical_volley', 'mental_calmness', 'mental_workrate', 'mental_resilience',
    'mental_defensivepositioning', 'mental_offensivepositioning', 'mental_vision'];
  var ATRIBUTOS = {
    RIT: ['physical_velocity', 'physical_acceleration'],
    TIR: ['technical_shot', 'physical_shotpower', 'technical_volley', 'mental_offensivepositioning'],
    PAS: ['technical_shortpass', 'technical_highpass', 'mental_vision'],
    REG: ['technical_dribble', 'technical_ballcontrol', 'physical_agility', 'physical_balance'],
    DEF: ['technical_standingtackle', 'technical_slidingtackle', 'mental_defensivepositioning'],
    FIS: ['physical_stamina', 'technical_header', 'mental_resilience', 'physical_reaction', 'mental_workrate']
  };
  var PELOS = ['black', 'blonde', 'brown', 'darkblonde', 'red'];
  var PELO_PARECIDO = { darkbrown: 'brown', gray: 'blonde', grey: 'blonde' };
  var PEINADOS = ['bald', 'long01', 'long02', 'medium01', 'medium02', 'short01', 'short02'];
  var PERFIL = {
    POR: { physical_reaction: .85, physical_agility: .7, mental_defensivepositioning: .8, mental_calmness: .7,
      technical_highpass: .55, physical_velocity: .35, technical_shot: .2, technical_dribble: .2 },
    DEF: { technical_standingtackle: .82, technical_slidingtackle: .78, technical_header: .75,
      mental_defensivepositioning: .82, physical_balance: .7, mental_offensivepositioning: .3,
      technical_shot: .3, technical_dribble: .4 },
    MED: { technical_shortpass: .8, technical_highpass: .72, mental_vision: .8, physical_stamina: .75,
      technical_ballcontrol: .75, mental_workrate: .72, technical_standingtackle: .55 },
    DEL: { technical_shot: .85, technical_dribble: .78, physical_velocity: .8, physical_acceleration: .8,
      mental_offensivepositioning: .85, technical_volley: .7, technical_ballcontrol: .75,
      technical_standingtackle: .25, technical_slidingtackle: .2, mental_defensivepositioning: .25 }
  };
  var PARTICULAS = ['de', 'da', 'do', 'dos', 'das', 'van', 'von', 'der', 'den', 'di', 'del', 'la', 'le', 'ter', 'el', 'al', 'ben'];
  var SUFIJOS = ['junior', 'júnior', 'jr', 'jr.', 'neto', 'filho', 'sobrinho'];

  var D = { plantillas: {}, manual: {}, kits: {} };

  function sinTildes(s) {
    s = String(s).replace(/ı/g, 'i').replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/ß/g, 'ss');
    return s.normalize('NFKD').replace(/\p{M}/gu, '');
  }
  function slug(n) { return sinTildes(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); }

  var TABLA = (function () {
    var t = [];
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(s) {
    var b = new TextEncoder().encode(s), c = 0xFFFFFFFF;
    for (var i = 0; i < b.length; i++) c = TABLA[(c ^ b[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function linea(j) { return (j.lineas && j.lineas[0]) || 'MED'; }

  function apellido(nombre) {
    var t = String(nombre).replace(/\s*\(.*?\)/g, '').split(/\s+/).filter(Boolean);
    if (!t.length) return 'FUT27';
    if (t.length > 1 && SUFIJOS.indexOf(t[t.length - 1].toLowerCase()) >= 0)
      return sinTildes(t.length === 2 ? t.slice(-2).join(' ') : t[t.length - 2]).toUpperCase();
    for (var i = 1; i < t.length; i++)
      if (PARTICULAS.indexOf(t[i].toLowerCase()) >= 0) return sinTildes(t.slice(i).join(' ')).toUpperCase();
    return sinTildes(t[t.length - 1]).toUpperCase();
  }

  function edad(j) {
    var n = new Date(j.nacimiento);
    if (!j.nacimiento || isNaN(n)) return 26;
    return Math.max(17, Math.min(40, Math.floor((Date.now() - n) / 86400000 / 365)));
  }

  function redondea(x, d) { var k = Math.pow(10, d); return Math.round(x * k) / k; }

  function ficha(j, l) {
    var fama = Math.max(1, j.fama == null ? 10 : j.fama);
    var nivel = Math.max(0, Math.min(1, Math.log(fama) / Math.log(140)));
    var h = crc32(j.id || j.nombre);
    var stats = {};
    STATS.forEach(function (k, i) {
      var s = (i * 3) % 24;
      stats[k] = (PERFIL[l][k] == null ? 0.5 : PERFIL[l][k]) + ((h >>> s) & 15) / 15 * 0.16 - 0.08;
    });
    var altura = j.altura || 1.80;
    if (!(altura > 1.55 && altura < 2.10)) altura = 1.80;
    stats.technical_header += (altura - 1.80) * 1.5;
    var e = edad(j);
    if (e <= 23) { stats.physical_velocity += 0.05; stats.physical_acceleration += 0.05; }
    var m = D.manual[sinTildes(j.nombre).toLowerCase()] || {};
    var piel = Math.max(1, Math.min(4, parseInt(m.piel || j.piel || 2, 10)));
    var pelo = m.pelo || j.pelo || 'black';
    if (PELOS.indexOf(pelo) < 0) pelo = 'black';
    var peinado = m.peinado || j.peinado || (h % 2 ? 'short01' : 'short02');
    if (PEINADOS.indexOf(peinado) < 0) peinado = 'short01';
    return { apellido: apellido(j.nombre), nombre: sinTildes(j.nombre), id: j.id, linea: l, dorsal: j.dorsal,
      piel: piel, pelo: pelo, peinado: peinado, altura: redondea(altura, 2), edad: e,
      base: redondea(0.50 + 0.30 * Math.pow(nivel, 1.5), 3), stats: stats };
  }

  // tu jugador del modo carrera (el del creador del menu)
  function fichaPropia(j, l) {
    var stats = {};
    STATS.forEach(function (k) { stats[k] = PERFIL[l][k] == null ? 0.5 : PERFIL[l][k]; });
    var at = j.atributos && typeof j.atributos === 'object' ? j.atributos : {};
    Object.keys(ATRIBUTOS).forEach(function (k) {
      var v = parseFloat(at[k] == null ? 60 : at[k]);
      v = isNaN(v) ? 0.6 : Math.max(0.2, Math.min(0.99, v / 100));
      ATRIBUTOS[k].forEach(function (c) { stats[c] = v; });
    });
    var num = function (x, def, a, b) { x = parseFloat(x); return isNaN(x) || !x ? def : Math.max(a, Math.min(b, x)); };
    var altura = num(j.altura, 1.82, 1.55, 2.05), media = num(j.media, 65, 40, 99);
    var dorsal = Math.round(num(j.dorsal, 10, 1, 99)), piel = Math.round(num(j.piel, 2, 1, 4));
    var ed = Math.round(num(j.edad, 19, 16, 40));
    var nombre = sinTildes(String(j.nombre || '')).toUpperCase().replace(/[^A-Z0-9 .'-]/g, '').trim().slice(0, 16) || 'FUT27';
    var pelo = PELO_PARECIDO[j.pelo] || j.pelo;
    if (PELOS.indexOf(pelo) < 0) pelo = 'black';
    var peinado = PEINADOS.indexOf(j.peinado) >= 0 ? j.peinado : 'short01';
    return { apellido: nombre, nombre: nombre, id: 'fut27_mi_jugador', linea: l, dorsal: dorsal, piel: piel, pelo: pelo,
      peinado: peinado, altura: redondea(altura, 2), edad: ed,
      base: redondea(Math.max(0.45, Math.min(0.82, 0.5 + (media - 60) / 100)), 3), stats: stats };
  }

  function generico(i, l) {
    var st = {};
    Object.keys(PERFIL[l]).forEach(function (k) { st[k] = PERFIL[l][k]; });
    return { apellido: 'JUGADOR ' + (i + 1), nombre: '', linea: l, dorsal: null, piel: 2, pelo: 'black',
      peinado: 'short01', altura: 1.80, edad: 26, base: 0.6, stats: st };
  }

  function lineasFormacion(formacion, n) {
    if (n === 5) return ['POR', 'DEF', 'MED', 'MED', 'DEL'];
    var p = String(formacion).split('-').map(Number);
    var def = p[0], del = p[p.length - 1], med = 10 - def - del, out = ['POR'], i;
    for (i = 0; i < def; i++) out.push('DEF');
    for (i = 0; i < med; i++) out.push('MED');
    for (i = 0; i < del; i++) out.push('DEL');
    return out;
  }

  function dorsalesUnicos(out) {
    var vistos = {}, libre = 1;
    out.forEach(function (f, i) {
      var d = f.dorsal;
      if (!d || vistos[d] || d > 99) {
        if (i === 0 && !vistos[1]) d = 1;
        else { while (vistos[libre] || libre === 1) libre++; d = libre++; }
      }
      f.dorsal = d;
      vistos[d] = true;
    });
  }

  // carrera: {club, indice, jugador} o null
  function once(clubNombre, formacion, n, carrera) {
    n = n || 11;
    var club = D.plantillas[slug(clubNombre)];
    var jugadores = club ? club.jugadores.slice() : [];
    var usados = {}, puestos = lineasFormacion(formacion || '4-3-3', n), out = new Array(puestos.length);
    function coger(l) {
      for (var k = 0; k < jugadores.length; k++) {
        var j = jugadores[k];
        if (!usados[j.id] && linea(j) === l) { usados[j.id] = true; return j; }
      }
      return null;
    }
    puestos.forEach(function (l, i) { var j = coger(l); if (j) out[i] = ficha(j, l); });
    puestos.forEach(function (l, i) {
      if (!out[i] && l !== 'POR') {
        var j = jugadores.filter(function (x) { return !usados[x.id] && linea(x) !== 'POR'; })[0];
        if (j) { usados[j.id] = true; out[i] = ficha(j, l); }
      }
      if (!out[i]) out[i] = generico(i, l);
    });
    var dels = [];
    puestos.forEach(function (l, i) { if (l === puestos[puestos.length - 1]) dels.push(i); });
    if (dels.length) {
      var fama = function (i) {
        var j = jugadores.filter(function (x) { return x.id === out[i].id; })[0];
        return j && j.fama || 0;
      };
      var mejor = dels[0];
      dels.forEach(function (i) { if (fama(i) > fama(mejor)) mejor = i; });
      var t = out[mejor]; out[mejor] = out[out.length - 1]; out[out.length - 1] = t;
    }
    dorsalesUnicos(out);
    if (carrera && n === 11 && carrera.jugador && typeof carrera.jugador === 'object' && slug(carrera.club || '') === slug(clubNombre)) {
      var i = parseInt(carrera.indice, 10);
      if (isNaN(i)) i = 10;
      if (i >= 0 && i < out.length) {
        var f = fichaPropia(carrera.jugador, puestos[i]);
        out.forEach(function (g) { if (g !== out[i] && g.dorsal === f.dorsal) g.dorsal = out[i].dorsal; });
        out[i] = f;
      }
    }
    return out;
  }

  function suplentes(clubNombre, once_) {
    var club = D.plantillas[slug(clubNombre)], ids = {};
    once_.forEach(function (f) { ids[f.id] = true; });
    return (club ? club.jugadores : []).filter(function (j) { return !ids[j.id]; }).slice(0, 12)
      .map(function (j) { return ficha(j, linea(j)); });
  }

  // estadisticas -> el XML del motor (como motor_parches.perfil_xml)
  function perfilXml(st) {
    return STATS.map(function (k) {
      var v = Math.max(0.05, Math.min(0.99, st[k] == null ? 0.5 : st[k]));
      return '<' + k + '>' + v.toFixed(6) + '</' + k + '>';
    }).join('');
  }

  // ---------- formaciones (game/fut27_partido.py) ----------
  var R = { GK: 0, CB: 1, LB: 2, RB: 3, DM: 4, CM: 5, LM: 6, RM: 7, AM: 8, CF: 9 };
  var _D = -0.46, _M = -0.22, _A = -0.03;
  function lin(n, x, roles, ancho) {
    ancho = ancho == null ? 0.2 : ancho;
    var out = [];
    for (var i = 0; i < n; i++) out.push([x, n === 1 ? 0 : -ancho + 2 * ancho * i / (n - 1), roles[i % roles.length]]);
    return out;
  }
  function formacion(nombre) {
    var cuatro = lin(4, _D, [R.LB, R.CB, R.CB, R.RB]);
    var dos = [[_A - 0.04, 0.07, R.CF], [_A, -0.03, R.CF]];
    if (nombre === '4-4-2') return cuatro.concat(lin(4, _M, [R.LM, R.CM, R.CM, R.RM]), dos);
    if (nombre === '4-2-3-1') return cuatro.concat(lin(2, -0.3, [R.DM], 0.08), lin(3, -0.14, [R.LM, R.AM, R.RM]), [[_A, 0, R.CF]]);
    if (nombre === '3-5-2') return lin(3, _D, [R.CB], 0.14).concat(lin(5, _M, [R.LM, R.CM, R.DM, R.CM, R.RM]), dos);
    if (nombre === '5-3-2') return lin(5, _D, [R.LB, R.CB, R.CB, R.CB, R.RB], 0.24).concat(lin(3, _M, [R.CM], 0.14), dos);
    if (nombre === '4-1-2-1-2') return cuatro.concat([[-0.36, 0, R.DM]], lin(2, -0.24, [R.LM, R.RM], 0.16), [[-0.14, 0, R.AM]], dos);
    return cuatro.concat(lin(3, _M, [R.CM], 0.12), [[-0.06, -0.2, R.LM], [-0.06, 0.2, R.RM], [_A, 0, R.CF]]);
  }
  var FUTSAL = { '1-2-1': [[.3, .5], [.52, .2], [.52, .8], [.76, .5]], '2-2': [[.32, .28], [.32, .72], [.66, .28], [.66, .72]],
    '3-1': [[.34, .18], [.34, .5], [.34, .82], [.72, .5]], '4-0': [[.46, .14], [.46, .38], [.46, .62], [.46, .86]] };
  function futsal(nombre) {
    return (FUTSAL[nombre] || FUTSAL['1-2-1']).map(function (p) {
      var x = Math.min(-0.04, -1 + p[0] * 1.25), y = (p[1] - 0.5) * 0.5;
      var rol = x < -0.55 ? R.CB : x > -0.2 ? R.CF : y < -0.1 ? R.LM : y > 0.1 ? R.RM : R.CM;
      return [x, y, rol];
    }).sort(function (a, b) { return a[0] - b[0]; });
  }
  // [[x, y, rol, controlable], ...] con el portero primero; saca = el ultimo se pone en el circulo
  function equipo(campo, saca, mio) {
    var out = [[-1, 0, R.GK, mio == null || mio === 0]];
    campo.forEach(function (c, i) {
      var x = c[0], y = c[1];
      if (saca && i === campo.length - 1) { x = 0; y = -0.02; }
      out.push([x, y, c[2], mio == null || mio === i + 1]);
    });
    return out;
  }

  // ---------- camisetas (game/equipar.py: eleccion) ----------
  function dist(a, b) { return Math.sqrt(Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2)); }
  // kit: 0 casa, 1 fuera, 2 tercera -> {local: {n, cols}, rival: {n, cols}}
  function camisetas(local, rival, kit) {
    var kl = D.kits[slug(local.n)] || {}, kr = D.kits[slug(rival.n)] || {};
    var nl = kl[String((kit || 0) + 1)] ? String((kit || 0) + 1) : '1';
    var l = kl[nl] || [hex(local.a), hex(local.b)];
    var nr = null;
    ['1', '2', '3'].forEach(function (n) { if (!nr && kr[n] && dist(kr[n][0], l[0]) >= 120) nr = n; });
    if (!nr) {    // ninguna se distingue lo bastante: la que mas
      var mejor = -1;
      Object.keys(kr).forEach(function (n) { var d = dist(kr[n][0], l[0]); if (d > mejor) { mejor = d; nr = n; } });
    }
    return { local: { club: slug(local.n), n: nl, cols: l }, rival: { club: slug(rival.n), n: nr || '1', cols: nr ? kr[nr] : [hex(rival.a), hex(rival.b)] } };
  }
  function hex(h) { h = String(h || '#888888').replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }

  function cargar(base) {
    var j = function (u) { return fetch(base + u).then(function (r) { return r.json(); }); };
    return Promise.all([j('data/plantillas.json'), j('data/aspecto_manual.json'), j('kits/kits.json').catch(function () { return {}; })]).then(function (r) {
      D.plantillas = r[0];
      D.manual = {};
      Object.keys(r[1]).forEach(function (k) { D.manual[sinTildes(k).toLowerCase()] = r[1][k]; });
      D.kits = r[2];
    });
  }

  return { cargar: cargar, once: once, suplentes: suplentes, perfilXml: perfilXml, formacion: formacion, futsal: futsal,
    equipo: equipo, camisetas: camisetas, slug: slug, sinTildes: sinTildes, hex: hex, datos: D };
})();
