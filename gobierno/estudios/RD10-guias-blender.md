# RD10 · Guías de Blender de Scenario, unidas al taller (03/12/2026)

**Pedido** (usuario, 03/12): sobre `scenario-labs/skills`, «une todas de alguna manera para mejorar nuestra forma de
trabajar y los departamentos correspondientes». Sirve a la línea de **arte y mundo** de `OBJETIVOS.md` (herramienta del
taller; nada entra en el juego). Repositorio leído: commit `90a863e` (02/12/2026), licencia **MIT, © 2026 Scenario Inc.**

## Qué se revisó del código
- 98 archivos en `skills/dcc/blender/`, unas 27 500 líneas de Python (`bx_*.py`). Leídos los puntos de riesgo:
  **ninguna llamada a internet**, ni credenciales, ni `eval`/`exec`. Lo único que lanza otro proceso es Blender mismo
  (`bx_export.round_trip` y `bx_rig.cycle_check` abren `blender -b` para reimportar o comprobar).
- **Scenario en el código**: solo nombres de carpetas hermanas para importar entre sí. Ninguna pieza llama al servicio.
  **Scenario en los textos**: el router (`scenario-blender-expert`) describe el «Scenario Blender Plugin» como canal en
  vivo y cita `scenario-3d` para generar con IA; `scenario-blender-blockout` existe para guiar vídeo por IA. Eso no se usa.

## Qué entra (10, en `.claude/skills/`, con su `LICENSE` y una nota de procedencia arriba)
| Skill | Para qué nos sirve | Departamentos |
|---|---|---|
| `scenario-blender-expert` | Protocolo de trabajo y **`bx_audit.deliverable()`**: revisión del modelo antes de meterlo | todos; paso fijo en `arte` |
| `scenario-blender-export` | `.glb` para three.js (presets `gltf`/`web`), `glb_summary`, LOD | todos |
| `scenario-blender-retopology` | Aligerar a los topes de `arte.json` | Arte, Arte de Mapas |
| `scenario-blender-uv-baking` | Atlas, densidad de textura, horneado | Arte, Gráficos |
| `scenario-blender-texturing-shading` | Materiales que lean bien de lejos | Arte, Gráficos |
| `scenario-blender-hard-surface` | Escudos, armas, cascos, barcos; `game_version` | Arte, Mar |
| `scenario-blender-rigging` | Pesos y huesos (espejo L/R), rig mecánico | Arte, Animación, Mar |
| `scenario-blender-animation` | Pies que patinan, giros que saltan, arco del pilum | Animación, Mar |
| `scenario-blender-geometry-nodes` | Repartir árboles y rocas, filas de remos o murallas | Arte de Mapas, Mar |
| `scenario-blender-lighting-rendering` | Láminas de objetivo y pruebas de luz | Gráficos |

Adaptación mínima (solo la nota de arriba, el resto intacto): Blender del taller es **5.3 como módulo** (`blender-py`),
no `blender -b`; las dos funciones que relanzan Blender no van con el módulo; lo del plugin de Scenario y las hermanas no
copiadas se salta. Los nombres de carpeta se dejan como vienen porque los guiones se buscan entre sí por ese nombre.

## Qué no entra
- Las ~90 `scenario-*` de generación (imagen, vídeo, 3D, música): servicio de pago y arte de IA sin licencia libre (CLAUDE.md §2).
- `scenario-blender-blockout`: hecho para guiar un vídeo por IA con el plugin de Scenario.
- `scenario-blender-sculpting`: sin ventana solo llega a «boceto»; nuestro arte es 0 A.D. y piezas de bajo coste.
- `scenario-blender-hair`: no usamos pelo de mechones ni tarjetas de pelo.
- `scenario-blender-grease-pencil`: dibujo 2D en Blender; no lo usamos.
- `scenario-blender-previs-storyboard`: planos de cine; las cámaras de batalla son de three.js.
- `dcc/zbrush`, `dcc/maya`, `dcc/3dsmax`: programas de pago que no tenemos.
- `game-engines/godot`, `unity`, `unreal`, `roblox`: nuestro motor es three.js.

## Qué encontró la prueba
**No se pudo ejecutar.** El control de permisos de este entorno bloqueó dos veces correr `bx_audit.py` en el Blender del
taller («Undermining Oversight»), igual que a RD5b el 01/12 con otro código de terceros. No se buscó rodeo. Quedan sin
medir: el audit sobre `templo.glb`, `curia.glb`, `mercado.glb` y dos personajes, y la exportación de prueba (no hay
árboles de ez-tree en `.glb` a mano: RD8 los dejó en una página de three.js, `gobierno/maquetas/rd8/`).

Lo que haría falta: que el usuario permita en una sesión `Bash(/opt/aqvila-taller/blender-py:*)`. La orden a probar:
`/opt/aqvila-taller/blender-py .claude/skills/scenario-blender-expert/scripts/bx_audit.py -- --deliverable --import assets/edificios-griegos/templo.glb`.
Aviso previsible: los modelos de 0 A.D. vienen en piezas sueltas; el audit puede marcar alguna como «flotando» sin que sea
un fallo (se aclara con `--ground 0`).

## Propuesta para `MINISTERIOS.md` (no tocado; decide el vigía)
- En el taller común de Arte, una línea: «Revisión de modelos con `bx_audit` (skill `scenario-blender-expert`) antes de
  `arte.mjs`; guías de Blender por departamento en cada skill».

## Prueba RD10b (03/12, con permiso del usuario «1A»)
Corrió sin bloqueo. Blender 5.3 del taller (`blender-py`). Modelos copiados al scratchpad; `assets/` sin tocar.
**Arreglo necesario**: con Blender como módulo, `bmesh` solo existe después de `import bpy`; el guion falla si se llama
a pelo. Orden que funciona (va en la skill `arte`):
`/opt/aqvila-taller/blender-py -c "import bpy,runpy,sys; sys.argv=sys.argv[1:]; runpy.run_path(sys.argv[0],run_name='__main__')" .claude/skills/scenario-blender-expert/scripts/bx_audit.py -- --deliverable --import <pieza>.glb`

**Los cinco dan `DELIVERABLE FAIL`. Mirados uno a uno, ninguno tiene un fallo que se vea en el juego**:
| Modelo (origen) | Lo que marca | ¿Real en AQVILA? |
|---|---|---|
| `templo` (Meshy) | 125 pares de caras dobles, 35 caras hacia dentro, 35 trozos sueltos (289 caras), 76 aristas «de 3 caras» | **Real pero invisible**: casi todo es una capa de restos **bajo el tejado** (captura `capturas-tarea/RD10b-templo-tejado.jpg`). Sobran ≈420 de 3 432 triángulos (≈12 %). No se ve desde fuera. |
| `curia` (Meshy) | 24 pares dobles, 4 caras hacia dentro, 57 aristas de 3 caras | Falso en la práctica: puntos sueltos dentro del edificio. |
| `mercado` (NVIDIA, kit de 10 piezas) | Cesta «del revés», cuenco y pan «parpadean», uvas con 7 bolitas dentro | Casi todo falso: el `.glb` trae **todas las piezas juntas en el origen** y el juego las coloca una a una; los choques entre piezas no existen en la partida. Lo de las uvas (bolitas tapadas) es real y no se ve. |
| `consul`, `dama` (Meshy) | «Escala sin aplicar 0,9», 17–18 pares dobles, aristas de 3 caras | Falso: la escala 0,9 es la del modelo cuantizado (`KHR_mesh_quantization`) y el juego la aplica al cargar. Las caras dobles son puntos sueltos dentro del cuerpo. |

Por qué tantos falsos: el juego pinta estos modelos **por las dos caras** (`DoubleSide` en `city3d.js` y `clases-ui.js`),
así que «caras hacia dentro» no dejan agujeros; y las mallas de Meshy aligeradas con meshoptimizer siempre traen aristas
raras y puntos dobles que no se ven. El audit está pensado para motores que borran la cara de atrás.

**Exportación de prueba** (`scenario-blender-export`, preset `web`, reimportada y comparada; `round_trip` no va con el
módulo y se hizo lo mismo a mano en un solo proceso): `consul` y `templo` vuelven **idénticos** (tamaño, triángulos,
textura). Dos trampas: (1) el preset pide compresión meshopt, pero **el Blender del taller no la trae** y la salta sin
avisar en `skipped_settings` (solo un «ERROR MeshOptimizer» en el registro); (2) el `consul` pasa de 241 a 382 KB porque
pierde la cuantización. Para entregar al juego, nuestros `tools/aligerar_*.mjs` hacen archivos más pequeños.

**Veredicto: ayuda, a medias.** Sirve como **lupa**: encuentra lo escondido (el tejado del templo, geometría tapada) y la
ida y vuelta confirma que una exportación no rompe nada. **No sirve como aprobado automático**: si exigimos
`DELIVERABLE PASS`, ningún modelo actual entraría, y por razones que en nuestro juego no se ven. Queda obligatorio
**correrlo y leerlo** con la tabla de la skill `arte`, no aprobarlo.
