---
name: arte
description: Ministerio de Arte de AQVILA. Dueño de `tools/`, de las licencias y del presupuesto de peso y triángulos, y del Arte de soldados (modelos, telas, escudos, estandartes y pueblos de la batalla; uno de los seis departamentos de batalla). Úsala en cualquier tarea que añada, convierta o cambie modelos, texturas, animaciones o iconos (carril E y afines). El sonido y la música son del Director de Sonido (skill `sonido`).
---

# Arte

## Qué es suyo
- `tools/`: la conversión del arte de 0 A.D. (ver README).
- `assets/` y sus `LICENSE.txt`.
- El presupuesto: `gobierno/arte.json`. Lo cambia solo el usuario.
- El juez: `node gobierno/arte.mjs` (peso, triángulos por pieza, licencias y créditos).

## Taller común (ministerios por área, 23/11; `gobierno/reglas/departamentos.md`)
- El taller guarda las reglas, las licencias, el presupuesto y las herramientas de **todo** el arte.
- Cada área lleva el arte de lo suyo: **Arte de Mapas** (skill `arte-mapas`, 25/11), el mapa de campaña (`assets/mapa/`, `assets/mapa-*/`, `tools/mapa-*`); el taller, **edificios y menús** (`assets/static/`, `fuentes/`, el resto de `tools/`).
- **Sonido y música**: Taller de Sonido (skill `sonido`, 23/11): `assets/sonido/`, `assets/musica/`, `tools/sonido*`. Usa estas mismas reglas de licencia.
- Una sesión del taller trabaja por encargo de un área (un pase) y cierra con `node gobierno/juez-area.mjs arte`
  y las capturas de la pieza junto a un soldado. Dueño de cada archivo: `node gobierno/juez-area.mjs --dueno <ruta>`.
- Blender sin pantalla, Quaternius y MakeHuman: entorno «AQVILA Batallas taller» (`gobierno/entornos/batallas-taller.md`); sirve también al taller común.

## Arte de soldados (uno de los seis departamentos de batalla, usuario 25/11; DB0)
Dueño de **modelos, telas, escudos, estandartes y pueblos** de la batalla: cómo es cada soldado, jinete, elefante y
barco, no cómo se mueve. Vino de Combate (que lo tuvo desde el 24/11). Ficha: `gobierno/areas.json` → `arte`.
- **Suyos**: `assets/soldados/`, `assets/units/`, `tools/blender/` (salvo los guiones de movimiento: `pilum_tiro.py`,
  `pilum_throw.glb`, `importa_ual.py`, `pil3_lanzar2_meshy.py` y `anim*`, de Animación), `tools/glb_a_static.mjs`,
  `tools/build_units.mjs`, `tools/resolve_units.py`, las maquetas `gobierno/maquetas/soldado-*/` (salvo `soldado-pil3/` y
  `soldado-rome2/construir/{anim,poses,probar_anim}.py`, de Animación) y el entorno «AQVILA Batallas taller»
  (`gobierno/entornos/batallas-taller.*`).
- **No es suyo**: cómo se mueven (Animación, skill `ministerio-animacion`: `js/gfx/soldado.js`, `units.js`, `models.js`),
  cómo se ve la escena alrededor y el dibujo del estandarte en el campo (Gráficos, `ministerio-graficos`:
  `js/gfx/estandartes.js`; tú das el diseño del paño y el emblema por pase), y el motor (Motor de guerra).
- **Juez**: `node gobierno/juez-area.mjs arte` (`arte.mjs`, `fichas.mjs`): licencia limpia, peso medido, variedad (PLAN-2.0).
  Cada pieza nueva se enseña junto a un soldado de hoy, en una pantalla de ordenador, y pasa el examen de otra sesión antes de enseñarla al usuario.

## Herramientas de Blender: cuándo usar cuál
Guías con guiones probados de Scenario Inc. (MIT, RD10), solo para el taller: se lanzan con `/opt/aqvila-taller/blender-py -c "import bpy,runpy,sys; sys.argv=sys.argv[1:]; runpy.run_path(sys.argv[0],run_name='__main__')" <guion>.py -- args` (a pelo fallan: `bmesh` necesita `import bpy` antes; RD10b) y empiezan por `scenario-blender-expert` (el protocolo: construir de lo grande a lo pequeño y medir en cada paso). Las de arjun988 (`asset-optimization`, `export-pipeline`…) son solo texto: ideas, no medidas.
| Para… | Skill | Lo que mide o hace |
|---|---|---|
| Revisar un modelo antes de meterlo en el juego | `scenario-blender-expert` | `bx_audit.deliverable()` (obligatorio, se lee con la tabla de «Al añadir o cambiar arte», paso 4): geometría tapada, piezas flotando, parpadeo, sin UV |
| Sacar el `.glb` para three.js | `scenario-blender-export` | preset `gltf` (o `web`: WebP + meshopt, solo si `js/` lo lee); `glb_summary` cuenta triángulos e imágenes |
| Aligerar una pieza a su tope de `arte.json` | `scenario-blender-retopology` | `quadriflow`, auditoría de la malla; antes de hornear |
| Atlas y horneado (normal, AO) | `scenario-blender-uv-baking` | `uv_qa`, `texel_density`, `bake_high_to_low` |
| Material que lea bien en una pantalla de ordenador | `scenario-blender-texturing-shading` | PBR, desgaste, suciedad; luego se hornea |
| Escudos, armas, cascos, barcos | `scenario-blender-hard-surface` | biseles, booleanos, `game_version` y `tri_count` |
| Pesos y huesos de un soldado | `scenario-blender-rigging` | `weight_report` (espejo izquierda/derecha), `apply_pose_as_rest` |

## Reglas
1. **Licencia antes que píxeles.** Solo entra arte con licencia libre comprobada en su fuente. Hoy todo es de 0 A.D. (Wildfire Games, CC BY-SA 3.0). Otra fuente: decide el usuario. **Decidido el 16/11/2026**: se admite arte externo solo si una tarea lo pide, de Kenney y Quaternius (CC0, primero) y de OpenGameArt con licencia CC0, CC-BY, CC-BY-SA 3.0 u OGA-BY. Se descartan GPL, CC-BY-SA 4.0 y toda obra de licencia poco clara. Cada obra: ficha en `js/registro.js`, licencia y enlace de su página, y crédito. Textos de las licencias en `gobierno/repositorios.md`.
2. **CC BY-SA obliga a tres cosas**: citar a Wildfire Games, enlazar la licencia y compartir ese arte (y lo que se derive de él) con la misma licencia. El crédito va en `assets/*/LICENSE.txt`, en el README y en el menú del juego. El código del juego es aparte.
3. **Nada de juegos comerciales**: ni extraído, ni calcado, ni «inspirado» píxel a píxel.
4. **Coherencia de época**: 280–146 a.C. Cada pueblo con lo suyo (romano, cartaginés, griego, galo, íbero). Sin legionarios imperiales ni castillos.
5. **Arte derivado** (retoques, atlas, iconos hechos a partir de 0 A.D.) hereda la CC BY-SA. El arte propio hecho desde cero lleva su licencia apuntada.

## Presupuesto (provisional hasta que el usuario lo apruebe y se mida en su ordenador)
Está en `gobierno/arte.json`: descarga total, triángulos por unidad y por edificio. Si una pieza no cabe, se simplifica o no entra. Subir el tope es una decisión del usuario.

## Al añadir o cambiar arte
1. Apunta la fuente y la licencia exactas antes de convertir.
2. Convierte con `tools/` (hace falta un clon parcial de `0ad/0ad`; ver README). No edites a mano los `.bin`.
3. Actualiza el índice (`units.json` o `static.json`), el `LICENSE.txt` si cambia la fuente, y `sw.js` si hay archivos nuevos que deban ir en la caché.
4. **Revisión del modelo — obligatoria para todo modelo nuevo o cambiado** (usuario 03/12, «2A»; prueba RD10b):
   `/opt/aqvila-taller/blender-py -c "import bpy,runpy,sys; sys.argv=sys.argv[1:]; runpy.run_path(sys.argv[0],run_name='__main__')" .claude/skills/scenario-blender-expert/scripts/bx_audit.py -- --deliverable --import <pieza>.glb`
   (llamarlo a pelo falla: con Blender como módulo, `bmesh` solo existe tras `import bpy`). **No se exige `DELIVERABLE PASS`**:
   ningún modelo actual lo saca. Se lee cada línea y se apunta en el parte si es real, con esta tabla:
   - **Falso en AQVILA** (pintamos por las dos caras): «faces pointing into the part», «normals pointing inward», «edges shared by 3 or more faces»
     y pocas «back-to-back faces» dentro de la malla; «unapplied scale» en un modelo cuantizado (`KHR_mesh_quantization`); choques entre
     piezas de un kit que trae todas en el origen (`mercado.glb`).
   - **Mirar con imagen**: «detached fragments» y «enclosed inside another part» (geometría tapada: triángulos que sobran; el templo lleva
     ≈12 % bajo el tejado), «z-fighting» entre piezas que el juego sí junta, «back-to-back» en una cara que se ve.
   - **Arreglar siempre**: sin UV, piezas flotando que se ven, escala o giro sin aplicar en un modelo sin cuantizar, «z-fighting» visible.
   Exportar desde Blender: `scenario-blender-export` preset `web` y comprobar a mano (medir → exportar → reimportar → `compare`);
   el Blender del taller **no trae meshopt** y lo salta sin avisar. Para el `.glb` final, mejor `tools/aligerar_*.mjs` (archivos más pequeños).
   Luego `node gobierno/arte.mjs` y `node gobierno/jueces.mjs`: los dos APTO.
5. Mira las capturas: escala junto a un soldado, color junto al resto, lectura en una pantalla de ordenador.
6. En el parte: piezas añadidas, megas que suma y triángulos de la mayor.
