# FUT27 web

FUT27 se juega en el navegador o se instala como app (móvil y PC). Es un sitio estático para Render que publica la carpeta `public`.

El motor de fútbol (Google Research Football) está compilado a WebAssembly. Cada partido se juega en el aparato del jugador.

- `public/` es el juego. No se edita a mano: lo genera `C:\dev\fut27-wasm\herramientas\web_final.py` a partir de `C:\dev\fut27-wasm\salida`.
- `archivos_juego.txt` es la lista de lo que copió `web_final.py` la última vez, para borrar lo que ya no se use.
- `public/subir.html` y `subir/` son de la descarga antigua del PC.

Para publicar una versión nueva:

1. Súbela con GitHub Desktop.
2. En Render pulsa "Manual Deploy". No se despliega solo.
