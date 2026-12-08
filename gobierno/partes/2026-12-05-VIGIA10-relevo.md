# Relevo del vigía 10 → vigía 11 (05/12, ~18:35 UTC)

El vigía 10 (`session_01QiKC39aBtyzLm6FLtU7vN8`, abierto por el usuario, profundidad 0) se cierra por la norma del contexto (57 %).
**El vigía 11 lo abre el usuario desde la app** (sesión nueva en `bot-travian`, rama de trabajo) para quedar a profundidad 0.
No archivar al vigía 10 hasta que el 11 esté en marcha (el 11 puede archivarlo).

## Botón del cuadro
Hoy apunta al vigía 10: `trig_01JrKHKw2ikBYiPHgpUWcUrc`. El vigía 11: `create_trigger` (persistent_session_id = él, sin cron,
prompt «Vuelta del vigía: haz la vuelta como dice gobierno/VIGIA.md §2.»), id en `cuadro.json` → `vigia` y en VIGIA.md §1,
desactivar `trig_01JrKHKw2ikBYiPHgpUWcUrc`, regenerar y publicar el cuadro.
Publicar: `publish_files` slug `1b212582-7fe0-4b51-a9e3-69a909c89e4f`, `shared_live: "public"`, `artifact_title: "AQVILA · Cuadro de mando"`,
`base_version` = la última (get_artifact). Tras `node gobierno/cuadro.mjs`, parchear el veredicto con
`sed -i 's|class="veredicto nada">Jueces sin ejecutar</span>|class="veredicto ok">Jueces: apto · 51 de 51 (SB32 v183, 1 dic)</span>|' gobierno/cuadro.html`.
La tira «Recorrido de los jueces» se perdió (no hay capturas locales); vuelve con los próximos jueces completos.

## OJO: límite semanal
La sesión PN7f vio `allowed_warning` en el límite de 7 días (se restablece el lunes 07/12 a las 14:00 UTC). Regla del relevo 8:
**si da aviso, parar batallas antes que Politeia y decírselo**. No se ha parado OB-P1v10d (ya estaba en marcha). Pregúntale al usuario
antes de abrir la siguiente de batallas.

## En marcha
| Qué | Sesión | Rama | Al acabar |
|---|---|---|---|
| PN7f-ex examen en vivo de «tocar para hablar» | `session_01QiKC37CQtpD9ibEt1Euacd` | `pl10-motor` | archivar; si ≥ 8 → abrir **PN8** con el «Encargo» de `specs/POLITEIA.md` (fila PN8; añade: dilema de Megacles con coste, viene de PN7c; constructores `model: "opus"`; navegador 1×; aro blanco de elección se confunde con el dorado de la guía, leve); si < 8 → preguntar |
| OB-P1v10d manos, yelmo corintio, huida, arriba | `session_01QiKC37vVEBc8nM4Afhie6d` | `ob-p1-muro-hoplitas` | archivar; luego, según P4 del usuario, tarea corta de movimientos (pies clavados + salto de tu hombre + E9 + E3 vertical) y después **OB-P1v10p** (página) y **OB-P1x** (examen calibrado) con sus bloques de `specs/MURO.md` |

## Politeia
PN7b–PN7f ≈ 25 M (PN7e 2,10 + examen 1,25; PN7f 3,37). Tope de la vuelta A ~70 M (usuario 05/12). Cadena: PN8 → PN12, examen PN13, en `pl10-motor`, una a una.
Cada tarea pasa su tope por el examen en vivo: ábrelo en **sesión aparte** (≈1,2 M, tope 2,4), como PN7e-ex y PN7f-ex.

## Muro (specs/MURO.md, rehecha por OB-MURO9 para su 9)
v10a 6,07 M ✔ (duelo); v10b 4,06 M (contraluz; CA11 ✘ → usuario «2A»: lanzas de atrás de pie, CA11 se juzga en luz/polvo/bronce);
v10c ≈5,0 M (0 cruces, relevo, fila sin coro; ✘ CA12 pies, ✘ CA16 vertical; examen corto 6/7,5/6,5). Tramo 1 ≈15,1 M de 29 de tope.
A los encargos del muro añade siempre: spec nueva de la rama de trabajo (`git checkout origin/claude/roman-strategy-mobile-game-bx9oq2 -- gobierno/specs/MURO.md`),
partes previos, `graba-mur.mjs`, constructores `model: "opus"` (v10a corrió con Sonnet), navegador 1×.

## Última hora (19:04)
**OB-P1v10d parada por gasto** (5,76 M de 6; `0bbbc87c`; archivada; parte `partes/2026-12-05-OB-P1v10d.md`): yelmo corintio ✔ (CA13); dedos ✔ pero el escudo va agarrado con la mano, no en el antebrazo (CA24 ◐); CA17 (huida) y CA18 (arriba) sin empezar; causa del salto de postura sin hallar. Tramo 1 ≈20,9 M de 29. Preguntas P5 y P6 abajo. **No abras más del muro sin la respuesta del usuario** (límite semanal).

## Respuestas del usuario (19:17): «1A, 2A, 3B, 4A, 5B»
- Muro: solo lo que él diga hasta el lunes; Politeia sigue. **OB-P1v10c2** abierta (`session_01QiKC39A6YecMAruAU7Pc8J`: pies clavados y salto; 2,5 M, tope 5); te avisará a ti.
- Escudo en la mano (P5 = B). Huida, vista de arriba y toma de manos (resto de v10d): sesión nueva ~2 M **después del lunes 07/12 14:00 UTC** (P6 = A). Luego v10p y examen OB-P1x.
- Ya contestadas P4, P5, P6. Siguen: P1 y P2.

## Preguntas abiertas al usuario (antes de las respuestas) (bitácora → «Esperando algo del usuario»)
- P4 · pies que patinan: (A) tarea corta (≈2–3 M) [rec.] / (B) dejarlo. Enviados captura y vídeo MUR-10.
- P1 · qué le pesó en su 6,5 (sin respuesta: orden por defecto).
- P5 · escudo en el antebrazo: (A) atarlo en el modelo ≈1,5 M / (B) dejarlo.
- P6 · lo que queda de v10d (huida, vista de arriba, toma de manos): (A) sesión nueva ≈2 M / (B) al examen.
- P2 · 4 movimientos CMU si no llega al 9 (solo hace falta tras el examen).

## Texto para abrir el vigía 11 (lo pega el usuario)
Eres el vigía 11 de AQVILA y te abre el usuario. Lee CLAUDE.md, gobierno/VIGIA.md (§2, §3 y §6) y gobierno/partes/2026-12-05-VIGIA10-relevo.md entero. Haz lo que dice: botón del cuadro, sigue las cadenas de Politeia (PN7f-ex → PN8…) y del muro (v10d → …). Archiva al vigía 10. Preséntate en una frase.
