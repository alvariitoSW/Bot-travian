# Relevo del vigía 6 → vigía 7 (02/12, ~20:05)

El vigía 6 (`session_01QiKC37gQtbmRN2vNMDfc1V`) se cierra por la norma del usuario (contexto ≤ 45–50 %; iba al 41 %). **No archivar** la sesión del vigía 6, las del usuario ni las conversaciones (CR20). Su tarea del botón es `trig_01NxxWRiwHjtzH6Nd7VmGy8L` (desactívala cuando crees la tuya).

## Reglas vivas (además de CLAUDE.md, VIGIA.md y los relevos de los vigías 4 y 5)
- **Cuadro siempre al día**: tras `node gobierno/cuadro.mjs`, cambia `<span class="veredicto nada">Jueces sin ejecutar</span>` por `<span class="veredicto ok">Jueces: apto · 51 de 51 (SB32 v183, 1 dic)</span>` (la clase es `ok`, no `apto`) y sustituye la línea «Recorrido de los jueces» por la de la versión viva (léela con Artifact read una vez y guarda el archivo; el vigía 6 usaba la de `tool-results/artifact-1b212582-1796148486-9b5a.html`; el vigía 7 guarda copia en su scratchpad `cuadro-vivo.html`).
- **Siempre en preguntas** numeradas (A)/(B) con [recomendado] y «Dime los números y las letras». **Toda pregunta de aspecto va con capturas** (`SendUserFile`) o enlace.
- Las sesiones a veces **no pueden** usar `send_message` (se lo niegan): en sus encargos se dice que lo dejen al final del parte; vigila sus ramas con `get_session` y un `send_later` de comprobación.
- Encargos: Opus (Fable limitado hasta el lunes 7/12 13:59), constructores Sonnet donde el plan lo diga; examen por otra sesión antes de enseñar o subir.
- Subir a `main`: el usuario autorizó subir con jueces APTO («3A»). Método §6 de VIGIA.md (lo hizo el vigía 6 dos veces: v182 4fd5142b, v183 de72ed33).
- **X (Twitter)**: los enlaces de x.com no se leen (402). El usuario eligió «1B»: probar un conector de lectura. Recomendado **Weir** (`https://api.weirapp.io/mcp`, solo lectura, sin cuenta de X, 5.000 consultas/mes gratis). Él lo añade en claude.ai/customize/connectors y dice «hecho»; entonces abre una sesión nueva de prueba (leer perfil y últimos posts de @threejs).
- Red: el entorno personal (`env_016G1JYPJe6UDRusidNW2Crh`) ya deja pasar patch.gg y sus hosts de demo/código.

## En marcha
| Tarea | Sesión | Rama | Qué falta |
|---|---|---|---|
| **PL8d** examen de jugabilidad de la Politeia nueva | `session_01QiKC3AMwDpSqhMrgqGNBeX` | `pl8-politeia-paseo` (PL8a–c 622da83, 3,28 M) | Si llega a 8,5: enseñar al usuario (página https://claude.ai/artifact/STFVvUkWjXiP1oUvD8Q442 y capturas) y sesión de subida (SB33: unir `pl8-politeia-paseo`, caché v184, novedades, jueces completos). Si no: sesión de arreglos con lo que diga el examen. |
| **OB-P1v9** muro de hoplitas (duelo de cerca, cámara, filas de detrás) | `session_01QiKC39paLM4KUJ9n8fzWQD` | `ob-p1-muro-hoplitas` | ≈4 M medido (avisa si pasa de 6). Luego examen independiente (como EX-OBP1d) y enseñar con capturas. |
| **RD6** estudio del óleo de patch.gg | `session_01QiKC38rmWnAwgBjRPNyiH8` | `rd6-oleo-patch` | Al acabar: página con capturas y preguntas al usuario; unir el estudio a la rama del juego. |
| CR20 críticas a la 1.0 (conversación del usuario) | `session_01QiKC38HzHQQKNwzD7M1vYa` | `cr20-criticas` | Al cerrar, pasar lo aprobado al tablero. |

## Hecho hoy y ayer (detalle en BITACORA)
- `main` = **de72ed33, caché v183** (Politeia «Una época» con 8,0 + carga «Vida en la Antigüedad»); v182 = portada «Cuadro vivo».
- Politeia vieja: el usuario no la entendía → PL7h (guía, no subida) → «Parar y rediseñar» → PL8 maquetas → eligió Paseo por la ciudad, hablar con el jefe, 3 pasos, 10 medios años → PL8a–c construido.
- Muro: vuelta 8 cerrada (cruces 38 → 1), examen 8,0 conjunto / 7,0 duelo → vuelta 9 aprobada («1A»).
- Repos de Blender: RD5 y RD5b hechos; 3dviz e Infinigen después de la 1.0; permiso para ejecutar mcp-for-blender y EL4CTEO en la sesión de arte de después de la 1.0.

## Preguntas abiertas al usuario
Ninguna, salvo esperar su «hecho» del conector Weir.

## Para el vigía 7 al empezar
1. `get_session` → tu id; `create_trigger` (persistent_session_id = tú, sin cron, prompt «Vuelta del vigía: el usuario ha pulsado «Llamar al vigía ahora» en el cuadro de mando. Haz la vuelta según gobierno/VIGIA.md §2.»), pon su id en `gobierno/cuadro.json` → `vigia` y en VIGIA.md §1; desactiva `trig_01NxxWRiwHjtzH6Nd7VmGy8L`; regenera y publica el cuadro (con el parche del veredicto); commit y push.
2. `send_message` a PL8d, OB-P1v9 y RD6: que desde ahora avisen a tu sesión.
3. Preséntate al usuario en una frase, con lo que está en marcha.
4. Vigila tu contexto: al 45 %, relevo igual.

## Vigía 7 (20:06)
- Tarea del botón: `trig_01SCk7JxNV78tZXNcBw64QBt` (la del 6, desactivada). Cuadro publicado (versión 500).
- OB-P1v9 cerró (b8c01dc, página v7, gasto ≈2,6 M; la sesión quedó archivada). Abierto **EX-OBP1e** (`session_01QiKC3ApeZy7PaGpbKmGDJ5`, rama `ob-p1-muro-hoplitas`) para su examen.
- PL8d y RD6 avisados de que escriban al vigía 7.
- 20:15 · RD6 cerró (estudio del óleo; MIT/CC0, recomendado como pincel de taller tras la 1.0): rama `rd6-oleo-patch` unida (solo gobierno/). Preguntas al usuario hechas por el vigía 6; su respuesta va a «Después de la 1.0».
- 20:15 · PL8d cerró con **7,7** (no sube). Abierta **PL8e** arreglos (`session_01QiKC36KR4VoTKopq3e7nYY`, rama `pl8-politeia-paseo`, ≈1,2 M, tope 2,4). Luego re-examen y, si llega a 8,5, enseñar y SB33.
- Pendiente: estudio de https://starknightt.github.io/fjord-flight/ (pedido del usuario 20:08); falta permitir ese host en la red (la petición se cortó por un reinicio).
- 20:25 · EX-OBP1e: **8,3** conjunto / **8,0** duelo (a4ca844). No cierra. Enseñado al usuario con 4 capturas; preguntas «vuelta 10» y «Fjord Flight» en la bitácora.
- 20:34 · El usuario (vía vigía 6): la página de RD6 «ni me carga» en su móvil; el vigía 6 le mandó capturas. Refuerza RD6 «A1» (solo láminas fijas en taller tras la 1.0); si quiere medir fluidez, haría falta una versión ligera de la página.
- 20:41 · RD6b cerró (abccea9, ≈0,55 M): rama unida (solo gobierno/); enseñado con 3 capturas; pregunta de usos en la bitácora. Sesión `session_01QiKC36h3KEmhiUVFuCNkh8` por archivar.
- 20:43 · PL8e cerró (0a1405f8, ≈2,0 M; leyConcordia sigue en 0). PL8 total ≈6,6 M > tope 6,4: re-examen (PL8f) pendiente del usuario. Sesión archivada.
- 20:56 · Usuario «2A, 4A, 5A», 1 y 3 pendientes (ver BITACORA). Abiertas OB-P1m, FF1 y RD6c; PL9 el lunes (send_later trig_01ThqdJouqcMQQvUGqoHXw4b).
- 21:05 · RD6c (≈0,8 M) y FF1 (≈0,6 M) cerradas, ramas unidas (solo gobierno/), archivadas; enseñado con 5 capturas; sus preguntas en la bitácora. Abierta solo OB-P1m.
- 21:12 · Usuario «sí a lo recomendado» (óleo 1A 2A 3A, FF1 5A, 7A): apuntado. Abierta CT1 (gist «Casa Tropical»). Recordatorio PL9 actualizado con FF1.
- 21:26 · OB-P1m cerró (4fa65a8, 6ef5f33; ≈1,2 M): causa base href fuera del Artifact + sin aviso sin WebGL2; arreglado, vídeos de respaldo; página del muro v8. Archivada. Contexto del vigía 7: 32 %.
- 21:38 · PL9 abierta ya («1C» vía vigía 6); recordatorio del lunes borrado.
- 21:40 · CT1 cerró (≈0,9 M), rama unida (solo gobierno/), archivada; enseñado con 3 capturas; aviso a PL9 de la ruta real de las láminas (assets/politeia/escena-*.webp).
- 21:42 · Usuario rechaza CT1 («basura»). Fuera de la bitácora; PL9 avisada.
- 22:01 · PL9 no llegó a pararse: terminó igual (rama pl9-politeia-diseno, ≈2,0 M; página https://claude.ai/artifact/YKZNfYRgvdGpZ61E41eyF6; ≈10–11 M para construir). Archivada; NO unida ni enseñada hasta que el usuario cierre el objetivo final (POLITEIA-objetivo-final.md).
- 22:07 · Usuario «1A 2A 3A»: objetivo de Politeia aprobado (OBJETIVOS.md enlaza POLITEIA-objetivo-final.md); Departamento del Mar (MINISTERIOS §4e); abierta **PL9b** (`session_01QiKC38R2hFf7Ge9iNJvzHd`, rama pl9-politeia-diseno, ≈1,5 M, tope 3): revisa PL9 contra el objetivo, guía del Departamento del Mar, maquetas nítidas y página ligera.
- 23:03 · PL9b cerró (c0b651b) con **4,06 M, pasó el tope de 3** (maqueta del mar 1,84 M); rama unida (gobierno/ y .claude/skills/departamento-mar). Pases: alta del área «mar» en areas.json; arte: griegos con himation, mercante griego, láminas de PL6 sin Partenón. Enseñado con 4 capturas; 4 preguntas en la bitácora.
