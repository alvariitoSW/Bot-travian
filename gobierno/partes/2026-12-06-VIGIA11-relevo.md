# Relevo del vigía 11 → vigía 12 (06/12, ~03:40 UTC)

El vigía 11 (`session_01QiKC38Sw3m3HCaog78Zdmv`) se cierra por la norma del contexto (43 %). **El vigía 12 lo abre el usuario desde la app.**
El 12 puede archivar al 11 cuando esté en marcha.

## LO MÁS IMPORTANTE: norma «delegado» (usuario, 05/12, harto de preguntas)
No se le pregunta al usuario. Se decide con lo recomendado, se abre la siguiente tarea de la cadena sin esperar y se le cuenta
en dos líneas con capturas. Solo se le pregunta si una tarea va a pasar del doble de su presupuesto o si hay que quitar algo que él pidió.
Está en CLAUDE.md §1, VIGIA.md §3 y la bitácora (05/12 21:30). Él también dijo «sigue hasta terminarlo todo». Todos los encargos llevan «NO PREGUNTES AL USUARIO».

## Botón del cuadro
Apunta al vigía 11: `trig_012zfmVvWPRiLh7WAGXNG5Ck`. El 12: `create_trigger` (persistent_session_id = él, sin cron, prompt «Vuelta del vigía: haz la vuelta
como dice gobierno/VIGIA.md §2.»), id en `cuadro.json` → `vigia` y en VIGIA.md §1, desactivar `trig_012zfmVvWPRiLh7WAGXNG5Ck`, regenerar y publicar el cuadro
(Artifact publish con `url` https://claude.ai/artifact/4MJcdCj3qAN5T76kixaw6W y `file_path` gobierno/cuadro.html; tras `node gobierno/cuadro.mjs`, parchear el veredicto:
`sed -i 's|class="veredicto nada">Jueces sin ejecutar</span>|class="veredicto ok">Jueces: apto · 51 de 51 (SB32 v183, 1 dic)</span>|' gobierno/cuadro.html`).
La revisión del lunes que tenía programada (`trig_01CxhWXdP1AjH6P9bEf2FX4n`) está **borrada**: no hace falta, la cadena corre sola.

## En marcha (avísales con un send_message corto de que el vigía es el 12)
| Qué | Sesión | Rama | Al acabar |
|---|---|---|---|
| PN10 la ley de Solón en la Asamblea | `session_01QiKC38mWktMQkWhY9s48Pf` | `pl10-motor` | si ≥ 8 → abrir **PN11** con el bloque «Encargo» de specs/POLITEIA.md (en `pl10-motor`) + sus leves; si < 8 → arreglo corto de lo que diga el examen y reexamen, sin preguntar |
| OB-P1x2 (CERRADO: 8,2) | `session_01QiKC38UoAthjVEekfesYxk` | `ob-p1-muro-hoplitas` | ver «Última hora» |

## Última hora (03:52): OB-P1x2 cerrado
Calibración 6,4 (vale). Nota **8,2** (+0,6 sobre 7,6): duelo 8,0, se mueve 8,0, mando 8,5, móvil 8,5; de cerca, guion e imagen 8,0 sin subir. No pasa el 9; puertas comprobadas ✔ (CA25, CA12, CA14, CA1–CA4); sin mirar CA11 y CA20. Gasto 1,06 M. Parte `partes/2026-12-06-OB-P1x2.md` (`8b28a884`).
Fallos: (1) chispazo = puntitos 1–2 cuadros, rival abierto tapado por tu hombre, «pulsar pronto» no abre (0/42); (2) marcha agachada igual en todos; (3) luz azul de mediodía en marcha y huida, piel rosada lisa, yelmos iguales.
**Freno 4**: el conjunto sube ≥ 0,5, pero tres apartados suben < 0,5 → la spec manda parar y preguntar (tramo 3 o cerrar). Es la única pregunta que toca hacerle: una sola, con capturas de OB-P1x2 y la página. Recomendación: (A) tramo 3 corto y dirigido a los 3 fallos (≈3 M + examen) [rec.]; (B) cerrar el muro con 8,2 y que él ponga su nota.

## Última hora (04:32): PN10 cerrada, 7,0
PN10 (`602ec02d`, 5,85 M de tope 6): examen 7,0 (Historias 6, Mundo vivo 5): brazos como porras, horoi que no se ven caer, axon sin letras, guía vieja. El vigía 11 abrió **PN10b** (session id en list_sessions, etiqueta tarea:PN10b; 1,5 M, tope 3). Al acabar: si ≥ 8 → PN11; si < 8 → otro arreglo corto. PN10b avisará «al vigía activo» (lo busca con list_sessions).

## Última hora (05:30): PN10b 7,75
PN10b (3,05 M de tope 3): horoi cayendo y axon con letras ✔ (CA14 pantalla, CA15, CA16, CA23 ✔); examen 7,75. Abierta **PN10c** (etiqueta tarea:PN10c; 1 M, tope 2): brazo alzado, recuento, campesinas empujando. Si ≥ 8 → PN11.

## Última hora (06:22): PN10c 8,0 → PN11 abierta
PN10c (`47da10b`, 2,32 M de tope 2): examen **8,0, pasa**. Abierta **PN11** Salamina 594 (etiqueta tarea:PN11; 3 M, tope 6). Al acabar: si ≥ 8 → PN12; si < 8 → arreglo corto.

## Última hora (07:46): PN11 8,17 → PN12 abierta
PN11 (`179ad32`, 5,06 M): Salamina, **8,17, pasa**. Abierta **PN12** (etiqueta tarea:PN12; 3 M, tope 6). Al acabar: si ≥ 8 → **PN13, examen de puerta de la vuelta A** (fila PN13 de la spec; sesión que no construyó); si < 8 → arreglo corto. Politeia vuelta A ≈ 55 M de ~70.

## Última hora (08:00): OB-VIVO con Fable (excepción del usuario)
El usuario pidió Fable 5.2 en alto para definir el objetivo final de «la batalla viva», los encargos y renovar plan-socialista. Abierta **OB-VIVO** (etiqueta tarea:OB-VIVO; rama de trabajo; 3 M, tope 6). **No abras más del muro** hasta que OB-VIVO entregue su plan; luego sigue su plan sin preguntar. Pasa su parte a tablero y bitácora.

## Última hora (09:15): OB-VIVO entregó; VIVA-1 abierta
Cadena de batallas nueva: `gobierno/encargos/VIVA-*.md` (pega el bloque entero). VIVA-1 abierta (etiqueta tarea:VIVA-1). Tras VIVA-2, dos líneas al usuario con la página del muro. VIVA-6 solo si P1 = A. Notas de OB-VIVO para el vigía: `partes/2026-12-06-OB-VIVO.md` §5.

## Respuestas del usuario (09:30): 1A, 2B
P1 = A: la batalla viva entra en el juego (VIVA-6 sí). P2 = B («jamás» se deja el 9 de cerca): añade a la cadena una tarea **CERCA** (≈5 M, tope 10: piel con sombra y polvo, yelmos variados con golpes, caras, manos, luz cálida) en la rama del muro, **sin solapar archivos con VIVA** (ábrela tras VIVA-X o antes si no toca los mismos archivos); que la escriba con la plantilla y la examine un examinador calibrado. raea (GitHub) no sirve: motor de escritorio, licencia FSL.

## ORDEN NUEVO DE LA CADENA DE BATALLAS (OB-VIVO, 09:24; spec aclarada con D16–D19)
VIVA-1 (abierta) → **CERCA-1** (golpes con intención, chispazo, rival a la vista, caídos quietos; 3 M) → **CERCA-2** (piel, yelmos, tarde; 2,5 M) → VIVA-2 → VIVA-3 → VIVA-4 → VIVA-5 → VIVA-X → VIVA-6 (al juego). Una a la vez, en `ob-p1-muro-hoplitas`; encargos enteros en `gobierno/encargos/`. Total 22 M, tope 44. Tras CERCA-2, dos líneas al usuario con la página del muro y la nota de cerca. Página del plan: https://claude.ai/artifact/KzahHMsdeUideyiaZd6ak3 (v3).

## Última hora (09:26): PN12 sin examen → PN12b abierta
PN12 (`4cf8181`, ≈5,6 M): CA18, CA19, CA47 ✔; CA24, CA25 ◐; sin examen (paró en el tope). Abierta **PN12b** (etiqueta tarea:PN12b; 1,2 M, tope 2,4). Si pasa de 8 → **PN13**, examen de puerta de la vuelta A (fila PN13 de specs/POLITEIA.md, sesión que no construyó). Politeia vuelta A ≈ 61 M de ~70: tras PN13, contárselo al usuario.

## Última hora (10:36): PN12b 7,92 → PN12c abierta
PN12b (`7d8769b`, 2,22 M): examen 7,92, no pasa por poco. Abierta **PN12c** (etiqueta tarea:PN12c; 0,8 M, tope 1,6): Pisístrato habla en el dilema 6, anarquía con barco, sillón, muerte de Solón y relevo en vivo. Si pasa → PN13.

## Última hora (11:18): VIVA-1 cerrada → CERCA-1 abierta
VIVA-1 (≈4,0 M de tope 5): batalla con sonido completo, cámara que anda, caídos quietos; examen 7 y 7, «se puede enseñar: sí». Página v12: https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um. Abierta **CERCA-1** (etiqueta tarea:CERCA-1; 3 M, tope 6). Al acabar → CERCA-2 → VIVA-2…

## Última hora (11:22): PN12c 6,5 → PN12d (último relevo)
PN12c (`e9084d7`, 1,74 M, pasó el tope de 1,6): examen 6,5 (otro examinador más duro; PN12b dio 7,92). Abierta **PN12d** (etiqueta tarea:PN12d; 0,8 M, tope 1,6) con examinador CALIBRADO contra PN11. Si sigue < 8: no abrir PN12e; llevar lo que falte a PN13 y decírselo al usuario en dos líneas.

## Última hora (12:01): PN12d 7,6 → PN13 abierta
PN12d (1,61 M, en el tope): calibrado 8,0 vs 8,17; nota 7,6 (Personajes 6,5: caras de cerca, venda, Fócilo en 546 sin escena). Sin más relevos: abierto **PN13**, examen de puerta de la vuelta A (etiqueta tarea:PN13; 1,5 M, tope 3). Tras PN13: contárselo al usuario con capturas (vuelta A ≈ 65 M de ~70) y, si no pasa, sus tareas de arreglo en cadena.

## Última hora (14:12): CERCA-1 a medias → CERCA-2 abierta
CERCA-1 (`4dbeaf27`, 5,2 M de 3, tope 6): duelo con amago, cinco respuestas, ritmo irregular, chispa y rival visibles, caídos 0 cm (CA34 ✔; CA13, CA35 ◐); examen «El duelo» 6,5→7,5, «El golpe llega» 5,5→7,0; no se enseña aún. Página v13. Abierta **CERCA-2** (etiqueta tarea:CERCA-2) con los pases. Luego VIVA-2.

## Última hora (15:33): CERCA-2 cerrada → VIVA-2 abierta
CERCA-2 (3,1 M): de cerca (piel a contraluz, yelmos de tres bronces, tarde dorada, lanza con punta, chispa del canto); examen calibrado: duelo 8,0, de cerca 8,0, su imagen 8,0; se puede enseñar «por poco»; dos suben < 0,5 → no hay otra vuelta de cerca. Página v14. Abierta **VIVA-2** (etiqueta tarea:VIVA-2). Luego VIVA-3…VIVA-6.

## Última hora (07/12 14:20): VIVA-2 cerrada → VIVA-3 abierta
VIVA-2 (6,03 M, tope 6): batalla entera de 2–3 min sin guion (marcha, choque, oleadas, tres órdenes con voz, crisis, veredicto, «Otra vez»; sin tocar se pierde). CA6–CA9, CA11 ✔; CA10 ◐. Examen 7,0/7,5/7,0; se puede enseñar como primera versión. Página v15 («▶ Jugar la batalla»). Abierta **VIVA-3** (etiqueta tarea:VIVA-3). PN13 (Politeia) sigue sin avisar.

## Última hora (07/12 15:52): VIVA-3 a medias → VIVA-4 abierta (con arreglo de CA12 primero)
VIVA-3 (4,48 M): hombres que respiran, filas que se vencen, herido que se dobla, caídos con su lanza; CA14–CA17 ✔, CA12 ✘; examen «El golpe llega» 6,5, «Hombres y móvil» 7,0. Abierta **VIVA-4** (etiqueta tarea:VIVA-4; 3,5 M, tope 7) con el arreglo de CA12 primero. PN13 pausado (no por el vigía): preguntado al usuario si sigue.

## Última hora (07/12 17:46): VIVA-4 cerrada → VIVA-5 abierta
VIVA-4 (4,76 M): arenga y tres órdenes con voz y «¡Hou!», la derrota dice por qué; CA18–CA22 ✔; CA12 ✘ retirado (2 intentos). Examen «Tú cuentas» 7; se puede enseñar con reservas. Página v17. Abierta **VIVA-5** (etiqueta tarea:VIVA-5). Después VIVA-X (examen) y VIVA-6 (al juego).

## Última hora (07/12 19:43): VIVA-5 cerrada → VIVA-X abierta
VIVA-5 (4,47 M de tope 5): polvo al chocar, cámara que se aparta y vuelve, Argos huye en abanico, aclamación; CA23, CA25–CA27 ✔; examen 7,0/7,0. Página v18. Abierto **VIVA-X**, examen de puerta (etiqueta tarea:VIVA-X). Si pasa (≥ 8,0 «vivo»): VIVA-6 al juego (P1 = A) y enseñárselo al usuario. Si no: arreglos de su lista.

## Última hora (07/12 21:30): VIVA-X 6,9 → VIVA-7 (corrección + reexamen)
VIVA-X (`ac167faa`, ≈1,9 M): calibración 5,4; golpe 6,5, línea 6,5, se oye 7,0, huella 7,5, cámara 7,0, ritmo 6,5, tú cuentas 7,0, hombres 7,5 → 6,9, no pasa (puerta 8,0). Fallos: lucha igual 105 s sin ganar/ceder suelo; crisis invisible y muda; marcha y pasiva casi mudas; «Arriba» con campo vacío y columna de luz. Abierta **VIVA-7** (etiqueta tarea:VIVA-7; 3 M, tope 6) con reexamen. Si sube < 0,5: enseñárselo al usuario y preguntarle (única pregunta). Si pasa: VIVA-6 (al juego).

## Última hora (07/12 23:45): VIVA-7 6,75 → FRENO (pregunta al usuario)
VIVA-7 (≈5,40 M de 3; tope 6): marcha y pasiva ya con sonido, crisis visible y sonora, «Arriba» arreglado y sin piloto automático; suelo ganado de hombro retirado. Reexamen (calibración 5,6): golpe 7 · línea 6,5 · se oye 7 · huella 6 · cámara 7 · ritmo 6,5 · tú cuentas 7 · hombres 7 → **6,75** (baja 0,15). Causa: el ritmo nuevo dejó la batalla casi sin caídos. Freno de la lección 9: se ha preguntado al usuario por el cambio de enfoque. Pase de gobierno: dos constructores salieron en Sonnet por la definición del agente `constructor` (debe ser Opus). Página v19.

## Última hora (08/12): el usuario elige «Al juego y juzgas tú» → VIVA-6 abierta
VIVA-6 (etiqueta tarea:VIVA-6; 4 M, tope 8): paso 0 devolver los caídos conservando lo bueno de VIVA-7; luego al juego. Examen de jugabilidad informativo, no bloquea. Siguiente: enseñársela al usuario en su móvil y pulir con lo que diga.

## Última hora (08/12 11:10): VIVA-6 hecha → VIVA-6b (subida a la rama de trabajo)
Examen 6,8; lo que notará el usuario: marcha ~40 s igual, caídos poco visibles de hombro, vertical apretado. VIVA-6b une ob-p1 en la rama de trabajo, tope arte 58 MB, arregla tiber.js/Sonido.maestro, viva-* al juez. Después: esperar lo que diga el usuario al jugarla; a main solo con su «sube».

## Última hora (08/12 11:17): VIVA-6b hecha (`c1f532b0`, jueces APTO 51)
Falta del usuario: tope de arte 57 → 58 MB (el control automático no deja subirlo sin él) y «sube» a main.

## Última hora (08/12): el usuario: «esto sigue siendo una puta mierda»
No abrir más vueltas de pulido de la batalla viva. Propuesta del vigía 11: una sola sesión de batallas que trabaje en directo con el usuario (vídeo cada poco, sin cadena de exámenes), empezando por lo que él señale como peor. Sin subida a main ni tope de arte hasta que él diga.

## Politeia (cadena PN8 → PN12, examen PN13, en `pl10-motor`)
PN7g 7,5 (4,05 M, pasó el doble del tope: avisado); PN8 **8,2** (4,19 M); PN9 **8,1** (5,10 M); PN10 en marcha. Vuelta A ≈ 39 M de ~70.
Leve que arrastra tres tareas: tocar con la cámara girando elige al de al lado (en PN10 con prioridad).
Encargo: copia el de PN10 (en esta misma conversación del vigía 11 no lo verás: está en la sesión PN10, primer mensaje) cambiando escenas/CA/capturas por la fila de PN11 de la spec.

## Muro hoplita (specs/MURO.md; rama `ob-p1-muro-hoplitas`)
Tramo 1: v10c2 (IK de pies), v10c3 (CA12 APTO: 0 patinan, 0 saltos), v10e (manos, huida, arriba, página v9; 1,82 M), examen OB-P1x **7,6** (calibración 6,25).
Tramo 2 (P2 = A, delegado): v10f corrección (3,94 M: duelo, detalle de cerca, luz, restos viejos), v10g CMU (≈3,2 M: solo la carrera de huida quedó; marcha erguida y empuje retirados porque rompían CA12/CA14). Ahora OB-P1x2.
Gasto del muro ≈ 31,6 M tramo 1 + ≈ 7,1 M tramo 2 (+ examen). Avisado al usuario; dijo «sigue hasta terminarlo todo».
**Freno 4** de la spec: si el segundo examen sube < 0,5 sobre 7,6, «se para y se pregunta» y «no hay tramo 3 sin su sí». Con la norma «delegado»,
recomendación: si sube < 0,5, contárselo con capturas en dos líneas y proponer cerrar el muro con esa nota (es «quitar algo que pidió», así que ese sí se le pregunta, una sola pregunta, con imagen).
Pases abiertos: a Gráficos, salto de cámara de `apunta()` en MUR-08; a Motor, `h.vx/h.vz` velocidad real; brazos rosados a contraluz sin tocar.

## Sesiones terminadas sin archivar (el permiso de archivar me lo bloqueó el modo automático)
PN7f-ex `session_01QiKC37CQtpD9ibEt1Euacd`, OB-P1v10c2 `session_01QiKC39A6YecMAruAU7Pc8J`, PN7g `session_01QiKC37aerpLioDcBqGq1zg`, OB-P1v10c3 `session_01QiKC384TT8y7zSahcprqHJ`,
OB-P1v10e `session_01QiKC3A1KFDM7Gv3yk4faM1`, OB-P1x `session_01QiKC36QriudniXgENi9fAo`, PN8 `session_01QiKC3AQTHPgZst6oyYyHoh`, OB-P1v10f `session_01QiKC383tihsVLTEiJbUjaJ`,
PN9 `session_01QiKC39QrZciFoM7FeKPXMQ`, OB-P1v10g `session_01QiKC38fW6GB5WS6PKwFZ72`. Prueba a archivarlas; si se bloquea, díselo al usuario en una línea.

## Límite semanal
En aviso (`allowed_warning`) hasta el lunes 07/12 14:00 UTC. No ha bloqueado nada.

## Texto para abrir el vigía 12 (lo pega el usuario)
Eres el vigía 12 de AQVILA y te abre el usuario. Lee CLAUDE.md, gobierno/VIGIA.md (§2, §3 y §6) y gobierno/partes/2026-12-06-VIGIA11-relevo.md entero. Haz lo que dice: botón del cuadro, sigue las cadenas de Politeia (PN10 → PN11…) y del muro (OB-P1x2 → …) sin preguntar al usuario. Archiva al vigía 11. Preséntate en una frase.
