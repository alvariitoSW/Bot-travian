# 038 · El borrador aislado dentro de El taller

Ahora, cuando hay una versión nueva en pruebas, aparece en El taller un botón pequeño **«Probar lo nuevo»** que abre el borrador en la misma dirección con una franja superior clara (**«Borrador: nada de lo que toques aquí se guarda»**), un botón **«Ver qué cambia»** (con una frase y una foto) y un botón **«Volver»** que te devuelve exactamente a tu oficina sin haber tocado ni una letra de tus datos reales.

**Qué falta comprobar:** no se ha probado todavía en un móvil Xiaomi físico ni dentro del despliegue real de Claude (se ha comprobado en Chromium a tamaño de móvil `390×780` táctil, con simulación completa de la base de datos y conectores reales). En el repositorio público faltan los archivos privados del taller (`privado.json`, `directorio.json`, `isla3d/sitios.json`, `obras/b-barco-juego.*`), por lo que las comprobaciones de esos archivos en `vigia.cjs` (1 de 26) y `toca.cjs` (maqueta 3D y 404 de archivos privados) quedan para verificar al montarlo con el paquete privado completo.

## Fotos en móvil

![Flujo del borrador aislado en móvil](01-borrador-movil.jpg)

![Antes de entrar y tras tocar Volver: todo intacto](02-volver-intacto.jpg)

## Vídeo corto (móvil, 10 s)

[Ver el vídeo del borrador en móvil (MP4, 520 KB)](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/038-borrador/entregas/antigravity-038/borrador-movil.mp4)

## Medidas y pruebas

- **Sin borrador (`junta.sh` normal):** `190 / 512` archivos (`+0` archivos extra; `borrador.js` va incrustado en `index.html`, sin botón ni 404).
- **Con borrador (`junta.sh --base ... --borrador ...`):** `192 / 512` archivos (`2 / 3` archivos de borrador: `borrador/oficina.js` y `borrador/info.json`; `3 / 3` como máximo si cambia `estilo.css`), `+1,26 MB` (`102,7 MB / 256 MiB`). Comparte imágenes, sonidos y modelos 3D con la versión de siempre.
- **Aislamiento demostrado (`prueba/borrador.cjs` · 22/22 `bien`):** dentro del borrador se manda un pedido, se puntúa una entrega y se borra un pedido, además de probar intentos de escritura (`POST`, `XHR`, `sendBeacon`, orígenes externos, `localStorage` y `privado.json`): **0 bytes cambiados** en los datos reales, **0 llamadas salientes** y recuperación limpia si el borrador falla al cargar.
- **Pruebas adicionales pasadas:** `node gobierno/jueces.mjs --rapido` (**VEREDICTO: APTO · 41 comprobaciones · 420 s**), `repaso.cjs` (`todo bien`), `pedidos.cjs` (`TODO BIEN`), `comprueba-compartido.mjs --contra` ambas salidas (`APTO`), `vigia.cjs` (25/26, 1 fallo preexistente por falta de `obras/b-barco-juego.mp4` en repo público) y `toca.cjs` (sección 2 y recorrido de plaza/vestíbulo/isla sin errores de borrador).
