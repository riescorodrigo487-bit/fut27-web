"""FUT27: recibe el zip del juego desde fut27.onrender.com/subir.html y lo publica en GitHub Releases.

GitHub no deja subir archivos desde una pagina web (uploads.github.com no admite CORS), asi que la pagina
se lo manda a este servicio y este se lo pasa a GitHub tal cual, a trozos (no guarda nada).
La clave la pone el dueno en la pagina: un token de GitHub con permiso de escritura en el repo de la web.

  python subir/servidor.py          (Render pone PORT)
"""
import hashlib
import http.client
import json
import os
import re
import time
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

REPO = os.environ.get('REPO', 'riescorodrigo487-bit/fut27-web')
API = os.environ.get('API_GITHUB', 'https://api.github.com')
ORIGENES = ('https://fut27.onrender.com', 'http://127.0.0.1:8771', 'http://localhost:8771')
MAX = 2 * 1024 ** 3 - 1          # GitHub: hasta 2 GB por archivo
TROZO = 1024 * 1024

# ---- tunel: por donde se llega al PC de FUT27 (lo manda el PC firmado; JUGAR en la web lo lee) ----
PUBLICA_N = '91bcc0c41598568b6eab8f4d815540a60a5b9353844ef6e0fd4c35562eb434869ef3c24a38b1e9c32252602e2bc216d1142132a2a7fefad3360a756600dca7bac9164faa60091819488def5a8dcc2403a7ffb0b312b034eae7f0e76811d15119c73e51be9e1fb65683231a4cd7fb1ab194380549e03b6b588d14011b7432aed98ae9ebf843cc03f1d766b29088999b7658553bc65352d6a5e803bcce4da3c32836b230f515050bde139ecde1da402a7ef7caa82bb4d17efa2661767ef5f400065bd4f586b2f8632f2c761840350174b0924562fec58aaa2cdb59b8e4e4c33087ad26954804c599c9441a26f0c8b1faef1b6779ae1aa4da599c56a8729d5168e1'
PUBLICA_E = 65537
DIGEST = bytes.fromhex('3031300d060960864801650304020105000420')
TUNEL = {'url': None, 'visto': 0}
ARRANQUE = time.time()
URL_TUNEL = re.compile(r'^https://[a-z0-9-]+\.trycloudflare\.com$')


def firma_buena(texto, firma_hex):
    n = int(PUBLICA_N, 16)
    L = (n.bit_length() + 7) // 8
    try:
        em = pow(int(firma_hex, 16), PUBLICA_E, n).to_bytes(L, 'big')
    except (ValueError, OverflowError):
        return False
    t = DIGEST + hashlib.sha256(texto.encode()).digest()
    return em == b'\x00\x01' + b'\xff' * (L - len(t) - 3) + b'\x00' + t


def conexion(url, timeout=60):
    u = urllib.parse.urlsplit(url)
    c = (http.client.HTTPSConnection if u.scheme == 'https' else http.client.HTTPConnection)(u.netloc, timeout=timeout)
    return c, (u.path or '/') + ('?' + u.query if u.query else '')


def github(metodo, url, token, cuerpo=None):
    c, ruta = conexion(url if url.startswith('http') else API + url)
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    c.request(metodo, ruta, body=datos, headers={
        'Authorization': 'Bearer ' + token, 'Accept': 'application/vnd.github+json', 'User-Agent': 'fut27-subir',
        'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json'})
    r = c.getresponse()
    txt = r.read()
    c.close()
    return r.status, (json.loads(txt) if txt.strip() else {})


class Handler(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def cors(self):
        o = self.headers.get('Origin', '')
        if o in ORIGENES:
            self.send_header('Access-Control-Allow-Origin', o)
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Headers', 'Authorization, Content-Type')
            self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
            self.send_header('Access-Control-Max-Age', '86400')

    def responde(self, codigo, obj):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(codigo)
        self.cors()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(b)

    def do_OPTIONS(self):
        self.send_response(204)
        self.cors()
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_GET(self):
        if urllib.parse.urlsplit(self.path).path == '/tunel':
            hace = int(time.time() - TUNEL['visto'])
            vivo = TUNEL['url'] and hace < 180
            return self.responde(200, {'url': TUNEL['url'] if vivo else None, 'hace': hace if vivo else None,
                                        'despierto': int(time.time() - ARRANQUE)})
        self.responde(200, {'ok': True, 'repo': REPO})

    def tunel(self, n):
        try:
            j = json.loads(self.rfile.read(n) if 0 < n < 8192 else b'')
            datos = j['datos']
            d = json.loads(datos)
        except Exception:
            return self.responde(400, {'error': 'mal'})
        if not firma_buena(datos, str(j.get('firma', ''))) or not URL_TUNEL.match(str(d.get('url', '')))                 or abs(time.time() - float(d.get('t', 0))) > 300:
            time.sleep(1)
            return self.responde(403, {'error': 'firma'})
        TUNEL['url'], TUNEL['visto'] = d['url'], time.time()
        return self.responde(200, {'ok': True})

    def token(self):
        a = self.headers.get('Authorization', '')
        return a[7:].strip() if a.lower().startswith('bearer ') else ''

    def do_POST(self):
        ruta = urllib.parse.urlsplit(self.path)
        tok = self.token()
        n = int(self.headers.get('Content-Length') or 0)
        if ruta.path == '/tunel':
            return self.tunel(n)
        if not tok:
            self.descarta(n)
            return self.responde(401, {'error': 'FALTA LA CLAVE'})
        if ruta.path == '/comprobar':          # la clave vale y puede escribir en el repo?
            self.descarta(n)
            st, j = github('GET', '/repos/' + REPO, tok)
            if st != 200 or not (j.get('permissions') or {}).get('push'):
                time.sleep(1)
                return self.responde(403, {'error': 'LA CLAVE NO VALE O NO PUEDE ESCRIBIR EN LA WEB'})
            return self.responde(200, {'ok': True})
        if ruta.path == '/preparar':           # 1) version en borrador ANTES de mandar el zip: si GitHub no deja, se sabe ya
            self.descarta(n)
            ahora = time.gmtime()
            st, rel = github('POST', '/repos/%s/releases' % REPO, tok,
                             {'tag_name': time.strftime('fut27-%Y%m%d-%H%M%S', ahora),
                              'name': time.strftime('FUT27 %d/%m/%Y', ahora), 'draft': True,
                              'body': 'Subido desde fut27.onrender.com/subir.html'})
            if st != 201:
                print('GitHub no deja crear la version: %s %s' % (st, rel.get('message')), flush=True)
                return self.responde(403, {'error': 'GITHUB NO DEJA CREAR LA VERSION: %s' % str(rel.get('message', st)).upper()})
            return self.responde(200, {'id': rel['id']})
        if ruta.path != '/subir':
            self.descarta(n)
            return self.responde(404, {'error': 'no existe'})
        q = urllib.parse.parse_qs(ruta.query)
        nombre = os.path.basename(q.get('nombre', ['FUT27.zip'])[0]) or 'FUT27.zip'
        if not nombre.lower().endswith('.zip') or n <= 0 or n > MAX or not q.get('id', [''])[0].isdigit():
            self.descarta(n)
            return self.responde(400, {'error': 'TIENE QUE SER UN ZIP DE MENOS DE 2 GB'})
        st, rel = github('GET', '/repos/%s/releases/%s' % (REPO, q['id'][0]), tok)
        if st != 200 or not rel.get('draft'):
            self.descarta(n)
            return self.responde(400, {'error': 'LA VERSION PREPARADA YA NO EXISTE. PRUEBA OTRA VEZ.'})
        rid = int(q['id'][0])
        subida = (rel.get('upload_url') or 'https://uploads.github.com/repos/%s/releases/%d/assets' % (REPO, rid)).split('{')[0]
        try:
            # 2) el zip, a trozos segun llega
            c, rp = conexion(subida + '?name=' + urllib.parse.quote(nombre), timeout=600)
            c.putrequest('POST', rp)
            for k, v in (('Authorization', 'Bearer ' + tok), ('Content-Type', 'application/zip'),
                         ('Content-Length', str(n)), ('Accept', 'application/vnd.github+json'),
                         ('User-Agent', 'fut27-subir'), ('X-GitHub-Api-Version', '2022-11-28')):
                c.putheader(k, v)
            c.endheaders()
            falta = n
            while falta:
                b = self.rfile.read(min(TROZO, falta))
                if not b:
                    raise IOError('la subida se corto')
                c.send(b)
                falta -= len(b)
            r = c.getresponse()
            asset = json.loads(r.read() or b'{}')
            c.close()
            if r.status != 201:
                raise IOError(asset.get('message', r.status))
            # 3) publicarla: desde ahora DESCARGAR da este zip
            st, pub = github('PATCH', '/repos/%s/releases/%d' % (REPO, rid), tok, {'draft': False, 'make_latest': 'true'})
            if st != 200:
                raise IOError(pub.get('message', st))
        except Exception as e:
            print('Subida fallida: %s' % e, flush=True)
            github('DELETE', '/repos/%s/releases/%d' % (REPO, rid), tok)
            self.close_connection = True
            return self.responde(502, {'error': 'NO SE HA PODIDO SUBIR: %s' % str(e).upper()})
        return self.responde(200, {'ok': True, 'nombre': nombre, 'mb': round(n / 1048576),
                                   'url': asset.get('browser_download_url')})

    def descarta(self, n):
        while n > 0:
            b = self.rfile.read(min(TROZO, n))
            if not b:
                break
            n -= len(b)

    def log_message(self, fmt, *a):
        print('%s %s' % (self.address_string(), fmt % a), flush=True)


if __name__ == '__main__':
    puerto = int(os.environ.get('PORT', '10000'))
    print('FUT27 subir en el puerto', puerto, flush=True)
    ThreadingHTTPServer(('0.0.0.0', puerto), Handler).serve_forever()
