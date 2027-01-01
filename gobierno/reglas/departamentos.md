# Hoja de los departamentos

El trabajo de ahora es **Nosala**: Presidencia, Cultura, Territorio y Tecnología, con sus skills `nosala-…` (`CLAUDE.md`, punto 8). La tabla
es la de AQVILA, guardada con su juego.

Manda `CLAUDE.md`. Los ministerios solo reparten el trabajo: sin votos, sin reuniones y sin partes obligatorios. Un departamento se abre
si sirve a la meta de ahora. Su skill (`.claude/skills/<nombre>/SKILL.md`) dice cómo se hace bien el oficio y qué archivos son suyos.

| Ministerio | Departamento | Skill |
|---|---|---|
| **Corazón** (en espera) | Motor de guerra | `ministerio-combate` |
| | Animación | `ministerio-animacion` |
| | Gráficos | `ministerio-graficos` |
| | Mando y jugabilidad | `ministerio-batallas` |
| **Cerebro** (guardado) | Ciudades | `ministerio-cerebro` |
| | Política de Roma | `ministerio-cerebro` |
| | Polis griegas | `mesa-polis` |
| **Músculo** (en espera) | Mapas | `arte-mapas` |
| | Mar | `departamento-mar` |
| | Menús y manejo | `ministerio-musculo` |
| | Multijugador (solo estudiado) | sin skill todavía |
| **Talleres** (cuando se les llama) | Arte | `arte` |
| | Sonido | `sonido`, `sonido-efectos`, `sonido-musica` |
| | Historia | `historia` |

Para mirar fuera: `radar` (qué hay libre) e `ingenieria-reversa` (cómo lo resuelve otro juego). Las skills de organización antiguas
(`plan-socialista`, `bitacora`, `cuadro-de-mando`, `ahorro`) están guardadas en `gobierno/archivo/skills/`; no se usan.

## Lo que vale para todos
- **Archivos**: cada uno toca los suyos. De quién es uno: `node gobierno/juez-area.mjs --dueno <archivo>`. Los comunes (`js/ui.js`,
  `js/game.js`, `js/data.js`, `index.html`…) se tocan avisando antes al coordinador, para que no los toquen dos a la vez.
- **Antes de empezar**: decir en una línea qué se va a hacer, cómo se sabrá que está hecho y cuánto se piensa gastar.
- **Prueba propia**: `node gobierno/juez-area.mjs <área> --rapido` mientras se trabaja; antes de unir, `node gobierno/jueces.mjs --rapido`.
- **Capturas miradas** a 1366×768 por quien junta.
- **Cierre**: subir la rama y contar en el hilo, en pocas líneas, qué se ve distinto, qué falta y cuánto se gastó.
- **Dudas**: lo técnico se decide y se cuenta. Al usuario solo le llega lo del punto 3 de `CLAUDE.md`.
- **Ideas nuevas**: una línea en el hilo. Esperan si no sirven a la meta.
- Donde una skill diga «el parte», «pase» o «Idea:», es una línea en el mensaje de cierre del hilo; ya no hay archivo de partes.
- Si una skill choca con `CLAUDE.md`, manda `CLAUDE.md`, y la skill se corrige.
