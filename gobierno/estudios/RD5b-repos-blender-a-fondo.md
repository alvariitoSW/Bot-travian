# RD5b · Los siete repositorios de Blender, a fondo (01/12/2026)

**Pedido** (usuario, 01/12): «quiero que estudies bien esos repositorios que te he mandado en otra sesión». Ya decidió «1A»:
nada se instala en el juego ahora; 3Dviz e Infinigen, para después de la 1.0. Este estudio sigue a RD5 (que solo leyó README y
LICENSE): aquí se clonó cada repositorio (`--depth 1`, fuera del proyecto), se leyó el código y se probó lo que se pudo.
Sirve a la línea de **arte y mundo** de `OBJETIVOS.md` para después de la 1.0. Nada entra en `js/`, `assets/` ni el juego.

## Qué se pudo probar y qué no
- **Se probó**: los kits de three.js de 3dviz-pro-max, en una página suelta con nuestra three 0.170 (`js/vendor/`), a 390×844.
- **No se pudo ejecutar**: el control de permisos de este entorno **bloqueó** correr código de terceros dentro de Blender
  (el servidor de mcp-for-blender y los guiones de terreno de EL4CTEO, tres intentos, motivos «supervisión» y «acceso»).
  No se buscó rodeo. Para probarlos hace falta que el usuario lo permita en una sesión futura (regla de permisos para Bash).
- **Infinigen**: se empezó a instalar en un entorno aparte (Python 3.11, `bpy==4.2.0`); ver su apartado. Generar con él es el
  mismo caso que lo anterior (código de terceros en Blender), así que no se intentó.
- Hay **Blender 5.3 sin ventana** en `/opt/aqvila-taller` (módulo `bpy`, atajo `blender-py`). No es `blender -b`: es Python con bpy.

## Veredicto por repositorio
| Repo (commit leído) | Qué hace de verdad | Licencia (de su archivo) | Riesgos | Veredicto |
|---|---|---|---|---|
| **ahujasid/mcp-for-blender** (`76da658`, v2.4.1) | Complemento de Blender (`addon.py`, 8.588 líneas) que abre un servidor en el puerto 9876 y ejecuta lo que mande Claude: código Python libre, escena, capturas, y búsqueda/descarga de Poly Haven, Sketchfab y Poly Pizza. Además conecta generadores de pago (Hyper3D, Hunyuan, Tripo, **Meshy**, fal, World Labs) | **GPL-3.0 desde la 2.4.0**; MIT hasta la 2.3.4 (`LICENSE-MIT`, commit `6105436`) | Telemetría anónima **activa por defecto** (ID de instalación, herramienta usada); envío de capturas y órdenes solo si se acepta (`TERMS_AND_CONDITIONS.md`). Ejecuta código arbitrario. Sin ventana, sus temporizadores no corren | **No ahora. Después de la 1.0, solo en el ordenador del usuario** si quiere ver Blender en vivo. Para nosotros no aporta: ya convertimos con guiones propios (`tools/`, 35 archivos, y `tools/blender/`) en Blender sin ventana |
| **arjun988/blender-skills** (`904f095`) | 94 skills de texto (547 .md), sin guiones; la web es Next.js | MIT | Ninguno; su `.mcp.json` es para Windows (`cmd /c uvx blender-mcp`) | **Ya instaladas** (14/11, mismo commit). Nada nuevo |
| **EL4CTEO/blender-skills** (`e21818b`, v1.4.0) | 28 skills **con guiones Python de verdad** (107 archivos): relieve con erosión, dispersión, LOD, medida de triángulos y llamadas de dibujo, exportación glb, QA. Probados en Blender 5.3 (el nuestro) | MIT | Sin llamadas a internet en los guiones. Se instala con `npx` (no hace falta: basta copiar) | **Lo mejor de los siete para nosotros. Después de la 1.0**: copiar solo `blender-game-optimization` y `blender-export-pipelines` al taller (no al juego) para medir y aligerar modelos. No se pudo ejecutar aquí (bloqueo de permisos) |
| **viettranx/3dviz-pro-max** (`d077e0e`) | Skill «idea → escena» con kits de three.js en módulos ES: árboles, rocas, juncos, puente, mercado, torre, molino, luz de sol | MIT (mallas de anatomía CC BY-SA 2.1 JP y fuentes OFL, aparte) | Ninguno en los kits (no descargan nada) | **Probado: funciona con three 0.170 sin cambiar nada.** Estilo «low poly» de colores planos, no el de 0 A.D. (texturas). **Después de la 1.0**, como relleno del mapa (rocas, puentes), unificando mallas |
| **princeton-vl/infinigen** (`53033dd`) | Mundos naturales procedurales en Blender (relieve, rocas, plantas, interiores). La versión nueva `infinigen2` trae `boulder.py` (rocas) y `ant_landscape.py` (relieve) | BSD-3 | Pide **Python 3.11 y `bpy` 4.2 exactos** (nosotros 5.3), 10 extensiones en C para el relieve, y su exportador **no hace glb** (fbx, obj, usd, stl, ply). Sin flora mediterránea | **Después de la 1.0, solo rocas sueltas**, y aun así es caro: ya tenemos relieve real de Grecia (`tools/mapa-grecia-generar-alturas.py`, datos SRTM de dominio público) |
| **achimala/dream-loop** (`9bddb90`) | Método, no programa (49 líneas de SKILL.md): imagen objetivo → subagentes construyen → captura → comparar, 3 vueltas y se pregunta al usuario. Solo usa fal.ai (de pago) para crear modelos 3D | MIT | Si no hay imagen objetivo, pide un generador de imágenes. Avisa de gasto alto de tokens | **El bucle sí se puede sin pagar**: la imagen objetivo la ponemos nosotros (captura buena o lámina propia). **Ya lo tenemos casi entero** en `gobierno/juez-aspecto.mjs` (ficha de objetivo, nota ≥ 8,5 de quien no construyó). Lo único que añade: **comparar contra una imagen objetivo** y parar a las 3 vueltas. Se puede apuntar en la ficha, sin instalar nada |
| **agmmnn/awesome-blender** (`863c962`) | Lista de ~470 enlaces | CC0 (la lista) | Cada enlace tiene su licencia. «Maps Models Importer» (Google Maps): **prohibido** | Ver la lista corta de abajo |

## Prueba de 3dviz-pro-max (kits en three 0.170)
Página suelta (fuera del proyecto) con un mapa de importación `three → three.module.min.js` de `js/vendor/`. Cero errores; solo avisos
del render por software. Captura: `gobierno/capturas-tarea/RD5b-3dviz-kits.jpg` (390×844).

| Pieza | Triángulos | Geometría (KB) | Mallas | Materiales |
|---|---|---|---|---|
| Olivo (`tree-round`, hoja `#7d8f5a`) | 860 | 27 | 13 | 5 |
| Pino (`tree-conifer`) | 1.184 | 16 | 8 | 4 |
| Rocas (`rock-cluster`, 8) | 800 | 20 | 4 | 4 |
| Puente de piedra (`stone-bridge`) | 6.048 | 130 | 63 | 15 |
| Puesto de mercado (`market-stall`) | 3.104 | 90 | 62 | 20 |

- **Triángulos**: muy por debajo de nuestros topes (12.000 por edificio; árboles del mapa en cientos).
- **Peso**: no se descargan modelos: el código (5–7 KB por kit) los dibuja en el móvil. 0 KB de descarga añadida.
- **Lo que habría que cambiar**: unir mallas por material (el puente son 63 piezas = 63 llamadas de dibujo; 1–3 sería lo sano);
  colores de la paleta de 0 A.D. y texturas del atlas; el puesto lleva toldo de rayas y cartel medievales; el puente tiene pretil
  de madera, no romano. El árbol redondo con hoja gris verdosa pasa por olivo; el pino, por pino.
- **Encaje con 0 A.D.**: regular. 0 A.D. es textura pintada; estos son colores planos con sombreado facetado. Sirven de **relleno
  lejano** (rocas, árboles del mapa de campaña), no junto a los edificios de 0 A.D.

## Infinigen en este entorno
- Instalación en entorno aparte (Python 3.11): **sí se puede bajar**. Solo `bpy==4.2.0` son **519 MB** y tardó ~1,5 min en bajar;
  con `procfunc`, OpenCV, OpenEXR, trimesh y demás, más de 1 GB en disco. El relieve además compila 10 extensiones en C.
  Se paró ahí y se borró (no tiene sentido instalar lo que no se puede ejecutar).
- Aunque instale, **generar** es correr código de terceros dentro de Blender, lo mismo que el control de permisos bloqueó;
  no se intentó. Para probarlo: sesión con permiso del usuario, o su ordenador.

## awesome-blender: recursos libres útiles para un mundo mediterráneo
Licencia leída en su propio archivo cuando se pudo; si no, dicho.

| Recurso | Para qué | Licencia | Dónde se leyó |
|---|---|---|---|
| **Sapling Tree Gen** (complemento de Blender) | Olivos, cipreses y pinos por parámetros; el árbol que sale es nuestro | GPL-2.0-or-later (el complemento, no lo que genera) | Cabecera SPDX de `add_curve_sapling/__init__.py` (blender/blender-addons) |
| **Modular Tree** (GoodPie/modular_tree) | Árboles por nodos, más control de ramas | GPL-3.0 (el complemento) | `LICENSE` del repositorio |
| **Building Tools** (ranjian0/building_tools) | Casas y muros por piezas: base para domus o insulae propias | MIT | `LICENSE` del repositorio |
| **BlenderGIS** (domlysz) | Importar relieve real (DEM) | GPL-3.0 | `LICENSE` del repositorio. **Ya no hace falta**: el mapa de Grecia usa SRTM por `tools/` |
| **Kenney** (Nature Kit y otros) | Rocas, árboles, vallas de relleno | CC0 | `License.txt` del zip (AR3) |
| **Quaternius** | Naturaleza y animaciones | CC0 | Ya en uso (UAL en `/opt/aqvila-taller`) |
| **Poly Haven** (modelos, texturas, HDRI) | Rocas escaneadas, texturas de piedra y tierra | CC0 | polyhaven.com/license (AR3). **Host cerrado en este entorno** |
| **ambientCG** | Texturas de piedra, tierra, mármol | CC0 | docs.ambientcg.com/license (P167). Host cerrado aquí |
| **Smithsonian 3D** | Ánforas y piezas reales escaneadas | CC0 **por modelo** (mirar cada una) | 3d.si.edu (AR3). Host cerrado aquí |

Prohibidos de la lista: Maps Models Importer (Google Maps), packs de Gumroad o Superhive sin licencia libre, y los que dicen
«uso no comercial».

## Plan para después de la 1.0 (no entra nada ahora)
1. **Taller de aligerado** (≈ 0,6 M): copiar al taller (no al juego) `blender-game-optimization` y `blender-export-pipelines` de
   EL4CTEO (MIT, con crédito), pasarlos por dos modelos ya convertidos y comparar con `tools/aligerar_*.mjs` y
   `node gobierno/arte.mjs`. Requisito: permiso del usuario para correr esos guiones en Blender.
2. **Relleno del mapa con kits de 3dviz** (≈ 0,8 M): rocas, olivos y un puente de piedra dibujados en el móvil, con mallas
   unidas y la paleta de 0 A.D.; ficha de aspecto y examen de quien no construyó. Ficha de cada pieza en `js/registro.js` (MIT).
3. **Imagen objetivo en las fichas de aspecto** (≈ 0,2 M): idea de dream-loop sin instalar nada; cada ficha de
   `gobierno/aspecto/` lleva una «imagen objetivo» propia y el examen se para a las 3 vueltas.

Infinigen y mcp-for-blender quedan fuera del plan: caros para lo que dan. Se reabren solo si el usuario quiere ver Blender en vivo
en su ordenador.
