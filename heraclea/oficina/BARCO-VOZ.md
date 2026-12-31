# La sala del Barco y el botón de voz (para revisar y juntar)

Rama: `antigravity/barco-voz` (nacida de `claude/project-thread-0648gb`, commit `a96f431`).
Regla cumplida: **solo archivos nuevos**, sin tocar ningún archivo de `heraclea/oficina/` ni publicar nada.

## Qué archivos nuevos trae

- `heraclea/oficina/voz.js` y `heraclea/oficina/voz.css`: botón de voz universal de hasta **30 segundos**, pensado para hablar mirando el vídeo del barco.
  - Orden de respaldo: `window.claude.use('dictation')` → `SpeechRecognition` / `webkitSpeechRecognition` (`es-ES`) → grabación de audio de 30 s (`MediaRecorder`) con reproductor y enlace de descarga → aviso limpio sin romper la hoja.
  - Si hay un vídeo rodando, pega delante de cada frase el segundo del vídeo (`[0:04] ...`, `[0:09] ...`).
- `heraclea/oficina/barco-datos.js`: ficha de la sala del Barco en el mismo formato que `estado.json`, con el vídeo real de 12 s (`heraclea/obras/2026-12-31-barco-del-capitan/video.mp4`), su portada, las 8 capturas por segundo de `heraclea/obras/debate-barco/capturas/` y las 6 mesas del equipo del barco (Nearco, Apeles, Arquímedes, Aristóxeno, Diógenes y Tu mesa). No duplica el vídeo en git.
- `heraclea/oficina/barco-sala.js`, `heraclea/oficina/barco.html` y `heraclea/oficina/barco.css`: la sala del Barco en primera persona, reutilizando `sala.js`, `../biblioteca/gente.js`, `../../nosala/motor.js`, `cuaderno.js` y `mesa.js`.
  - Pantalla grande al fondo con el vídeo de 12 s, botón de sonido (`Sonido: no / sí`), saltos rápidos a los 6 hitos (`0 s`, `2 s`, `4 s`, `6 s`, `9 s`, `11 s`) y botón directo **«Hablar 30 s sobre el barco»**.
  - Respaldo automático en `localStorage` (`heraclea-barco-notas-v1`) cuando se abre fuera de Claude.
  - Respaldo limpio en 2D (`#respaldo`) si un navegador no puede abrir WebGL.
- `heraclea/oficina/junta-barco.sh`: empaquetador independiente (mismo formato que `junta.sh`) para probar la sala del Barco sin tocar `junta.sh`.
- `heraclea/oficina/prueba/barco-voz.test.mjs`: pruebas automáticas en Node.

## Cómo juntarlo con la oficina de Claude (4 pasos pequeños)

1. **Botón de voz en toda la oficina**: en `mesa.js` (línea 81), sustituir el bloque de `usa('dictation')` por `conectaVoz({ boton: $('mi'), campo: $('tx'), indicador: $('voz-est'), getVideo: ..., maxSeg: 30 })` e importar `voz.css` en `index.html`.
2. **Sala del Barco en la oficina**: añadir la salida de `creaMesaBarco({ prefijoVideo: 'barco/', prefijoCapturas: 'barco/' })` a `estado.json` (o alternar entre sala de la Caída y sala del Barco desde el directorio).
3. **Empaquetado único**: añadir las 2 líneas de copia de `heraclea/obras/2026-12-31-barco-del-capitan/{video.mp4,portada.jpg}` y `heraclea/obras/debate-barco/capturas/*.jpg` en `junta.sh`.
4. **Sugerencias del barco**: añadir la clase `'barco'` a `IDEAS` en `mesa.js` usando `BARCO_IDEAS` de `barco-datos.js`.

## Qué está comprobado y qué no

- **Comprobado**:
  - Empaquetado real con `sh heraclea/oficina/junta-barco.sh` (`esbuild` + `three@0.188.0`, 26 MB totales incluyendo el vídeo real de 12 s) sin errores ni avisos.
  - Pruebas automáticas `node heraclea/oficina/prueba/barco-voz.test.mjs` (9/9 bien: formato de marcas de segundo, prioridad de respaldos de voz, flujos simulados de `SpeechRecognition`, `claude` dictation y `MediaRecorder`, existencia en disco de vídeo + 9 imágenes reales, contrato de IDs con `mesa.js`).
  - `node test/constitucion.test.mjs` (OK).
  - Apertura real de `barco.html` empaquetado en navegador (servidor local `127.0.0.1`): sala 3D cargada con 0 errores de JS y 0 archivos 404 (38 peticiones `200 OK`), barra inferior con los 7 botones (`El barco` + 6 del equipo), hoja del barco con botón de sonido y 6 saltos por segundo, panel de dictado con `#voz-btn` visible y `#mi` oculto (sin duplicar botón), aviso limpio sin micrófono, y apertura del tablón de Nearco.
- **Sin comprobar todavía**:
  - Reproducción real del `.mp4` dentro del navegador (el entorno aislado de pruebas devolvió `403` al stream de vídeo antes de llegar al servidor local).
  - Micrófono real en móvil (Android/iOS) y dentro de la app de Claude.
  - Fluidez 3D en portátil con Intel HD 620 y móvil real.
