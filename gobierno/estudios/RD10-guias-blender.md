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
