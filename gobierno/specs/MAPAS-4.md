# MAPAS-4 · Italia con el detalle de Grecia

Decisión del usuario (11/12/2026, tarjeta del departamento de mapas): «Subir el tope y Italia completa».
Tope de descarga del arte: de 57 a 63 MB (`gobierno/arte.json`, ya cambiado). Italia puede gastar unos 5 MB.

## Encargo
Rama `claude/project-thread-iawwq8` (sobre `claude/project-thread-jgfrhu`). Sin main. Archivos del área `mapas` (skill `arte-mapas`).
Primero para ordenador (decisión del usuario, 11/12): probar a 1366×768 y luego a 390×844.

Lo que ya hay (MAPAS-1, 2, 3 y 6, en esta rama):
- `js/gfx/mapa-partida.js`: en la campaña de Roma, Grecia es una «zona de detalle» del mapa grande (`map3d.js`). Al bajar del
  80 % del ancho máximo del mapa de Grecia con el centro en `ZONA` se abre el mapa vivo (`Grecia`, modo `campana`); al alejarlo
  más allá de su máximo (`alSalir`) o con «Mediterráneo» se vuelve. Ciudades de la campaña dentro del marco: rótulos tocables;
  marchas en su sitio real; polis con el color del bando.
- `js/gfx/mapa-grecia*.js`: el motor del mapa vivo. Está atado a Grecia por constantes importadas de `mapa-grecia-datos.js`
  (`MARCO`, `X`, `Z`, `POLIS`, `ZONAS`, `LUGARES`, `CAMINOS`, `VISTAS`) y por `assets/mapa-grecia/`.
- `js/gfx/mapa-mini.js`: minimapa común.
- Estilo por zoom (MAPAS-2): carta antigua de lejos, relieve de cerca, sin botón (`mapa-grecia-pantalla.js`, `AUTO`).

## Qué hacer
1. **Datos de Italia** con las mismas herramientas que Grecia (`tools/mapa-grecia-generar-alturas.py`, `-rios.py`, `-rutas.py`,
   `mapa-grecia-hornear.mjs` + `mapa-grecia-pintura.js`) en `assets/mapa-italia/`. Marco propuesto: lon 6,5..19,0 y lat 36,5..46,8
   (Italia, Sicilia, Córcega y Cerdeña). Misma fuente y licencia (Terrain Tiles en AWS Open Data; cita en `LICENSE.txt`).
   Bajar resolución si hace falta para no pasar de ~5 MB entre `alturas.png`, `suelo-*.webp` y `mascaras-*.webp`.
2. **Motor por región**: que `mapa-grecia*.js` reciba la región (marco, ciudades, zonas, lugares, caminos, carpeta de assets)
   en vez de importarla fija. Grecia sigue igual (mismas capturas de `captura-mapa-grecia.mjs`). Datos de Italia en
   `js/gfx/mapa-italia-datos.js`: ciudades de `D.CITIES` del 280 a.C. dentro del marco, zonas de recursos, lugares (ríos, montes,
   llanuras) con fuente para el departamento de historia.
3. **Zona de detalle Italia** en `mapa-partida.js`: generalizar `ZONA`/`Grecia` a una lista de regiones; Italia entra igual que Grecia.
   Ciudades de la campaña con rótulo tocable y entrar en la ciudad como en el mapa grande.
4. **Probar**: `node gobierno/juez-area.mjs mapas`, `node gobierno/arte.mjs` (≤ 63 MB), capturas a 1366×768 de Italia lejos,
   Lacio de cerca y Sicilia; mirarlas. El fallo «gesto arrastre 120 px» de `captura-mapa-grecia.mjs` ya existía antes.
5. Caché: añadir los archivos nuevos a `sw.js` y subir la versión.

## Esto NO vale
- Italia con otro aspecto que Grecia, o un botón para cambiar de estilo.
- Un corte o pantalla de carga visible al pasar del mapa grande a Italia.
- Pasar de 63 MB de arte.
