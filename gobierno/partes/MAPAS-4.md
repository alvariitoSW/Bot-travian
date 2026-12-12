# Parte · MAPAS-4 · Italia con el detalle de Grecia (11/12/2026)

Encargo: `gobierno/specs/MAPAS-4.md` (decisión del usuario: «Subir el tope y Italia completa»). Rama `claude/project-thread-iawwq8`, sin main.
Sirve a la línea de objetivos «un mundo, cinco escalas» del Departamento de mapas (pasos 1–6; este es el 4).

## Qué se hizo
1. **Datos de Italia** (`assets/mapa-italia/`, 4,2 MB): relieve 1728×1906 casillas de ~600 m (Grecia: ~370 m; más basto para caber),
   ríos (Tíber, Po, Arno, Volturno…), 18 rutas de barcos y el suelo pintado en los dos estilos. Mismas herramientas que Grecia, con
   un argumento de región (`tools/mapa-grecia-*.py … italia`, `node tools/mapa-grecia-hornear.mjs italia`). Licencia y cita en `LICENSE.txt`.
   Dos arreglos en el generador: la suma del promedio iba en float32 y perdía metros (solo afecta a regiones nuevas: Grecia no se
   regeneró) y el fondo del mar se rellena donde las teselas no traen batimetría (si no, el mar sale a cuadros).
2. **Motor por región**: `js/gfx/mapa-region.js` guarda la región puesta (marco, ciudades, comarcas, nombres, caminos, ríos, rutas,
   carpeta del arte, textos) y el motor (`mapa-grecia*.js`) lee de ahí. `usarRegion('italia')` antes de montar. Lo que el resto del juego
   lee de Grecia (`comarca.js`, `data.js`, pruebas) sigue en `mapa-grecia-datos.js`, sin cambios. En los sombreadores, el tamaño de la
   textura de alturas y el lado de la casilla pasan a ser uniformes (antes 2160×1920 y 0,366 km fijos).
3. **Datos de Italia** en `js/gfx/mapa-italia-datos.js`: las 16 ciudades de la campaña dentro del marco (mismo id, sitio real),
   19 comarcas de recursos, 6 lagos (Fucino incluido), 81 nombres, caminos del 280 a.C. Fuentes: `gobierno/historia/MAPAS-4-mapa-italia.md`.
4. **Zona de detalle** en `mapa-partida.js`: lista `REGIONES` (Grecia e Italia); se entra igual que en Grecia. **Sin corte**: al
   acercarse (1,6 veces el umbral) se baja el arte por adelantado; al entrar, el mapa de cerca se monta invisible mientras se sigue
   viendo el grande y luego se funde (0,35 s). Vale también para Grecia.
5. Caché sin conexión: `sw.js` v195 con los 9 archivos nuevos.

## Pruebas
- `node gobierno/juez-area.mjs mapas --rapido`: APTO (incluye la prueba nueva `test/mapa-italia.test.mjs`: ciudades en tierra con su id
  de la campaña, puertos en el mar, caminos en tierra, rutas en el mar, Tíber y Po, ≥3 comarcas por recurso, Mesina abierto, peso).
- `node gobierno/arte.mjs`: APTO, **61,3 MB de 63**. Ojo: el mapa de Grecia (4,9 MB) nunca contó en esta cifra (tiene su tope en su
  prueba); con él serían 66,2 MB. Lo apunto para que el usuario lo sepa.
- Capturas: `node gobierno/captura-mapa-italia.mjs MAPAS-4` (mapa vivo suelto, 1366×768) y `node gobierno/captura-mapa-zonas.mjs MAPAS-4-partida`
  (campaña: entra en Italia y en Grecia desde el mapa grande, y al alejar vuelve). Sin errores de consola.

## Queda / pases
- **Cerebro (data.js)**: corregir el sitio de Volsinii, Capua, Agrigentum y Syracusae en `D.CITIES` al real (el de `mapa-italia-datos.js`);
  hoy la ciudad «salta» unos km al pasar del mapa grande al de cerca.
- Arte: en estilo relieve, de lejos, quedan zonas del mar algo más claras en algunos tramos (también se ven, más suaves, en Grecia).
- Fluidez: render por software aquí; Italia es 1,2× más grande que Grecia en casillas de malla iguales (no medido en un PC real).
- Gasto: sesión única de Opus, sin agentes (no medido con `gasto.mjs` en este contenedor).

## Relevo (12/12, el usuario dijo «Sigue»; esta conversación pasó del 45–50 % de contexto)
Siguiente sesión, en este orden, en la rama `claude/project-thread-iawwq8`:
1. **Probar la partida de polis** (Grecia sola): `node gobierno/captura-mapa-partida.mjs` (AM4) tras el cambio de `mapa-partida.js`
   (la clase `Grecia` llama a `usarRegionYa('grecia')`; el fundido sin corte solo se aplica en la campaña). Mirar las capturas.
2. **Manchas claras en el mar** (estilo relieve, de lejos; se ven en `gobierno/capturas-tarea/MAPAS-4-pc-sicilia.jpg`, más suaves en
   Grecia `MAPAS-4-pc-grecia-egeo.jpg`). Ya NO es el fondo del mar (rellenado en `fondo_mar`): sospecha, la malla de suelo que sigue a
   la cámara (`Suelo.rejilla` en `mapa-grecia-suelo.js`) o la niebla/nubes. Probar con `node gobierno/captura-mapa-italia.mjs X solo=sicilia`.
3. **Sitios de ciudades** (Delegado: se decide sin preguntar, pase a `js/data.js`): poner en `D.CITIES` el lon/lat real de Volsinii
   (12.112, 42.718), Capua (14.255, 41.083), Agrigentum (13.585, 37.305) y Syracusae (15.287, 37.075), como en `mapa-italia-datos.js`;
   comprobar `node test/sim.test.js` y `node gobierno/captura-mapa.mjs` (alturas bajo cada ciudad).
4. Cerrar: `node gobierno/juez-area.mjs mapas`, capturas a 1366×768, commit y push. Peso: 61,3 de 63 MB (Grecia, 4,9 MB, no cuenta en arte.mjs).

## Relevo hecho (12/12, sesión nueva, rama `claude/project-thread-estmms` sobre 739628e2)
1. **Partida de polis**: funciona (Grecia sola, tu polis, hoja, marchas, entrar y volver; 0 errores). La prueba
   `captura-mapa-partida.mjs` estaba vieja: la portada nueva tapa el botón (se lanza la orden), el estilo sale por el zoom
   (MAPAS-1) y en la campaña el mapa de cerca ya es Italia viva (MAPAS-4). Ahora dice TODO BIEN.
2. **Manchas claras del mar**: eran el destello del sol en las olas visto de lejos (probado apagando cada efecto). Se apaga
   un 88 % cuando cada píxel pasa de ~1,2 km (`mapa-grecia-suelo.js`, `brLejos`). De cerca sigue igual.
3. **Sitios reales en `D.CITIES`**: Volsinii (12.112, 42.718), Capua (14.255, 41.083), Agrigentum (13.585, 37.305),
   Syracusae (15.287, 37.075). `sim.test.js` bien; `captura-mapa.mjs`: las cuatro sobre tierra.
4. Juez de área mapas APTO (97 s); `mapa-italia.test.mjs` APTO; caché v196. Capturas PC en `capturas-tarea/MAPAS-4-pc-*`.
Gasto: una sesión corta de Opus, sin agentes.
