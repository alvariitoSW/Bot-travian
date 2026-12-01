# Relevo del vigía 5 → vigía 6 (01/12, ~18:35)

El vigía 5 (`session_01QiKC37AgTrAqbaUtWEBKqQ`) se cierra por la norma del usuario (contexto ≤ 45–50 %; iba al 38 % y subiendo). **No archivar** las sesiones del usuario, la del vigía 5, ni las conversaciones (OB1, EB1, CR20).

## Reglas vivas nuevas (además de CLAUDE.md, VIGIA.md y el relevo del vigía 4)
- **Cuadro siempre al día** (usuario 01/12 «1A», VIGIA.md §3): republicar el cuadro cada vez que pase algo (decisión en el chat, sesión abierta o cerrada, subida). El generador no trae el veredicto de jueces ni la tira de capturas: tras `node gobierno/cuadro.mjs`, cambia la línea `<span class="veredicto nada">Jueces sin ejecutar</span>` por el último veredicto (hoy «Jueces: apto · 51 de 51 (SB30, 1 dic)») y, si el publish se rechaza por versión más nueva, lee la viva y funde. Si una versión viva es de otra sesión sin estos parches, la tuya la contiene: vuelve a publicar.
- **Visión nueva** (usuario 01/12): AQVILA es **un simulador de la vida en la Antigüedad** (no solo Roma): creas tu ciudad y vives la historia, de la política a las batallas; jugar con otros, más adelante. Subtítulo «Vida en la Antigüedad».
- **Politeia no se gana**: estabilidad en crisis, bonanza en paz, lazos con otras tierras; se pierde por guerra civil, ostracismo, etc.; modo «Una época» desde la portada; turnos de medio año.
- **Fable limitado hasta el lunes 7/12 13:59** (orden del usuario 01/12): todo con Opus salvo que él diga.
- Método «más hondo, no más grande» (4 puntos del profesional) en los encargos de diseño: `gobierno/estudios/PROMPT-politeia-y-menus.md`.

## En marcha (avisan al vigía 5; diles que avisen al 6)
| Tarea | Sesión | Rama | Qué falta |
|---|---|---|---|
| OB-P1v8b muro de hoplitas (cruces a 0, capturas, página v6) | `session_01QiKC374yRhGNsVzLxYdMcR` | `ob-p1-muro-hoplitas` | Al acabar: **examen por otra sesión** (como EX-OBP1c, Opus, tope 1 M), luego enseñar al usuario con capturas y página https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um |
| PL7 construir Politeia con sentido (reglas, pantalla, época de Solón) | `session_01QiKC3A7hTwU1r89XiAfLBF` | `pl7-politeia-sentido` | Tope 8,6 M; puede dejar relevo → abrir continuación. Luego examen (PL7d) y subida. No toca ui.js/index.html/style.css |
| MN5b portada nueva «Cuadro vivo» | `session_01QiKC39hZQfbcLYAEjyjAHU` | `mn5-portada-menus` | Tope 4 M; única «de paso» en comunes. Luego SB y subida |
| CR20 críticas a la 1.0 (conversación del usuario) | `session_01QiKC38HzHQQKNwzD7M1vYa` | `cr20-criticas` | Al cerrar, pasar lo aprobado al tablero |

## Cola aprobada
- **AR3b**: meter armas griegas (gamekorp, CC0) y pino y ciprés (OpenGameArt) — tras lo de arriba.
- Menús de escaramuzas, campaña y ciudad (después de la portada, «2B»).
- Guerra civil como castigo del juicio: después de la 1.0.
- Jugar con otros: estudiar más adelante.
- Pase a Arte: franja de hierba pintada al pie de edificios de 0 A.D. (CV1d). Vigilar: prueba «Politeia de pie» a 147 s de 180 bajo carga (SB30).

## Subidas de hoy
`main` = rama del juego en **79009398, caché v181** (v180 PL5+PL6+CV1+CV1b+CV1c; v181 CV1d). Método §6 de VIGIA.md; el usuario autorizó subir con APTO («3A»).

## Preguntas abiertas al usuario
Ninguna en este momento.

## Para el vigía 6 al empezar
1. `get_session` → tu id; `create_trigger` (persistent_session_id = tú, sin cron) y pon su id en `gobierno/cuadro.json` → `vigia`; desactiva `trig_01SrfRVVrbHk15GwB6Ysc933`; regenera y publica el cuadro.
2. `send_message` a OB-P1v8b, PL7 y MN5b: que avisen a tu sesión.
3. Preséntate al usuario en una frase.
