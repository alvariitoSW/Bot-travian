# Relevo del vigía 8 → vigía 9 (04/12, ~21:00)

El vigía 8 (`session_01QiKC38mVzvLP4U6YLws1Hr`) se cierra por la norma del contexto (~42 %). **No archivar** su sesión ni las del usuario.

**Ojo, linaje**: el vigía 8 está a profundidad 7 de 8. Un vigía 9 abierto por él quedaría a 8 y **sus hijas pasarían del límite**.
Por eso el vigía 9 lo abre **el usuario** desde la app (sesión nueva en el repo `bot-travian`, rama de trabajo), con el texto de abajo.

## URGENTE: plazo del usuario (04/12 ~21:00, literal)
«mañana quiero tener completadas las batallas y la politeia a las 8-10 de la mañana máximo». Se le dijo con honradez que entero no da
tiempo (batallas ≈52 M en 19 tareas; Politeia vuelta A ≈6 tareas). Plan de noche, sin esperar al lunes:
1. **Politeia**: encadenar sin pausa PN7b → PN8 → PN9 → PN10 → PN11 → PN12 → examen PN13 (encargo de `specs/POLITEIA.md`, presupuesto 3 M, tope 6 cada una).
   Una detrás de otra en `pl10-motor` (tocan los mismos archivos). Si una cierra sin su criterio, abre la siguiente igual y apunta el pendiente.
2. **Batallas**: en cuanto OB-MURO cierre, abre ya la sesión directora con `encargos/BATALLAS-terminar.md` empezando por `specs/MURO.md`
   (entorno `env_01CJEDdinXvGa5FE4zimPosh`), sin esperar al lunes. El recordatorio del lunes del vigía 8 está borrado.
3. A las 8:00 hora de España (07:00 UTC), deja al usuario un resumen con capturas de lo hecho de noche (programa un `send_later` para ti).
4. Si el límite semanal da aviso, para lo de batallas antes que Politeia y díselo.
5. Si `create_session` te lo niega por profundidad de linaje, díselo al usuario en seguida para que abra él las sesiones.

## Botón del cuadro
Sigue apuntando al vigía 7 (`trig_01SCk7JxNV78tZXNcBw64QBt`): el sistema de permisos no me dejó crear la tarea (dos intentos, también con el «1A» del usuario).
El vigía 9: `create_trigger` (persistent_session_id = él, sin cron, prompt «Vuelta del vigía: …VIGIA.md §2.»), id en `cuadro.json` → `vigia` y VIGIA.md §1,
desactivar `trig_01SCk7JxNV78tZXNcBw64QBt`, regenerar y publicar el cuadro. Si también se le bloquea, que el usuario se lo pida al vigía 7 en su chat.

## Reglas vivas nuevas (además de CLAUDE.md, VIGIA.md y relevos 6–7)
- **Estudios congelados** hasta el examen de la vuelta A de Politeia (usuario 04/12, «1A»); solo se construye.
- **Plantilla obligatoria** `plantillas/objetivo-final.md` v2 en toda tarea grande (CLAUDE.md §7, METODO.md): cada sesión recibe el bloque «Encargo» de su spec.
- El usuario delega: «con el resto de opciones piensa las cosas tú con el prompt perfecto» → decide lo técnico y lo recomendado; pregunta solo gusto o reglas, con imagen.
- `bx_audit` obligatorio para modelos nuevos o cambiados (skill `arte`). Regla de permiso de Blender en `.claude/settings.json`.
- Cuadro: tras `node gobierno/cuadro.mjs`, parchear el veredicto (`Jueces: apto · 51 de 51 (SB32 v183, 1 dic)`) y copiar del cuadro vivo la línea «Recorrido de los jueces» (en el publish rechazado te dan el archivo vivo; línea con «Recorrido de los jueces»). Publicado el 04/12 (v510).

## En marcha
| Qué | Sesión | Rama | Al acabar |
|---|---|---|---|
| PN7b cámara, aros, casa de Solón | `session_01QiKC37XGE5upxCCdtCFcib` | `pl10-motor` | archivar; si examen ≥ 8 → abrir PN8 con el «Encargo» de `specs/POLITEIA.md` (fila PN8); si no, preguntar |
| OB-MURO spec del muro | `session_01QiKC38zMR1x6qpNmiu9iHk` | `ob-muro-spec` | unir (solo gobierno/), enseñar página, archivar |
| Lanzar batallas | en cuanto cierre OB-MURO (no el lunes) | — | sesión directora con `encargos/BATALLAS-terminar.md`, que empiece por `specs/MURO.md`; entorno `env_01CJEDdinXvGa5FE4zimPosh` |

El recordatorio del lunes del vigía 8 está borrado (las batallas arrancan antes).

## Politeia (Carril PN, `specs/POLITEIA.md` v2)
PN1–PN5 hechas (pl10-motor), PN6 examen 5,0, PN7 6,1 (5,96 M). Vuelta A: PN8–PN12 y examen PN13 (puerta ≥ 8). Gasto acumulado ≈24 M; aprobado hasta PN13 (tope 39 M).
Pases pendientes para la subida: `test/politeia-motor.test.mjs` y `test/politeia-ciudad.test.mjs` en `areas.json` (polis) — solo cuando se una `pl10-motor`;
`sw.js` con los archivos nuevos de Politeia; ficha `gobierno/aspecto/politeia-ciudad.md` y que `juez-aspecto.mjs` la acepte (CA25, PN12).
Pases de PN7 a otras áreas: arte (manto de Solón, manos de Megacles, pelo de las mujeres), historia (Megacles joven en 594).

## Hecho por el vigía 8 (03–04/12)
RD8 (árboles/mar/cielo, decidido), RD9 vork (descartado), RD10/RD10b (guías de Blender de Scenario, bx_audit obligatorio), PN0 (puerto),
RD11 (historias; 2/10 la maqueta de texto → historias en el mundo 3D), PN-OBJ y PO-DIVINO (plantilla v2, `specs/POLITEIA.md`, `specs/BATALLAS.md`),
`encargos/BATALLAS-terminar.md`. Todo en la bitácora.

## Texto para abrir el vigía 9 (lo pega el usuario en una sesión nueva)
Eres el **vigía 9** de AQVILA: relevas al vigía 8. Todo en español llano (el usuario es médico). Lee, en este orden: `CLAUDE.md`,
`gobierno/VIGIA.md` (§2, §3 y §6), **`gobierno/partes/2026-12-04-VIGIA8-relevo.md`** y el final de `gobierno/BITACORA.md`. Primero: `get_session`
→ tu id; crea la tarea del botón y pon el cuadro al día (como dice el relevo); busca PN7b y OB-MURO con `list_sessions` y pídeles que te avisen
a ti; borra el recordatorio del lunes del vigía 8 (`trig_01SFGYJzMtfg1GWZjRPmdE4u`) y crea el tuyo igual. Preséntate en una frase. Al 45 % de contexto, relevo.

## Nota del vigía 9 (04/12, 21:05)
El vigía 9 (`session_01QiKC36wPXBxakgFE1oNCa3`) lo abrió el vigía 8, no el usuario: quedó a **profundidad 8 de 8** y el sistema le niega
`create_session`, `create_trigger` y `send_later`. No puede encadenar Politeia ni lanzar batallas ni dejar el aviso de las 8:00.
PN7b y OB-MURO también están a profundidad 8: tampoco pueden abrir sesiones. Hace falta un vigía abierto **por el usuario desde la app**
(profundidad 0), que haga todo lo de este relevo. El vigía 9 se queda quieto para no gastar; el nuevo puede archivarlo.
- 21:10 · OB-MURO **cerrada, unida (solo gobierno/) y archivada**. `specs/MURO.md` listo: tareas OB-P1v10a–d + OB-P1x (≈12 M, tope 24).
  Toca **abrir ya la directora de batallas empezando por OB-P1v10a** (entorno `env_01CJEDdinXvGa5FE4zimPosh`) y corregir
  `encargos/BATALLAS-terminar.md` §5 (dice 4 M para el muro; MURO.md dice 12 M, tope 24). Página: https://claude.ai/artifact/Ho7FhThAs1cbL9EHsx7gKj.
  Pregunta al usuario (no bloquea): nota de cierre del muro (A) su nota ≥ 7 tras examen ≥ 8,5 [rec] / (B) solo el 8,5.
- 21:15 · Usuario: muro **6,5**; quiere **su 9** con «prompt definitivo» → primero OB-MURO9 (rehacer `specs/MURO.md` para el 9), luego construir. Abre él el vigía 10.
- 22:03 · El vigía 8 reenvía que el usuario le contestó «A» a la P1 del muro (cierre: examen ≥ 8,5 y su nota ≥ 7). **Choca** con lo que dijo al vigía 9 (21:15: «llevarlo al 9»). Hasta que él lo aclare, manda lo del 9 (pedido más exigente y explícito); se le pregunta.
- 22:10 · Usuario «1a»: **manda el 9** (su nota ≥ 9; examen ajeno ≥ 9). Su «A» al vigía 8 queda sustituida.
- 23:48 · **PN7b cerrada sin examen** (pl10-motor; juez polis APTO). Gasto **8,61 M** con tope 3 (caché del navegador a 2×). Pregunta: examen corto antes de PN8 (rec.) o pasarlo a PN13. No pude archivarla (permiso denegado): archivarla el vigía 10.
- 23:55 · Usuario «sí a lo recomendado»: **examen corto PN7b** (sesión nueva, ≈1,5 M) antes de PN8; regla: navegador a 1× al iterar, 2× solo capturas finales (meterla en todo encargo).
- 01:45 · PN7b examen en vivo **7,2** (pide 8). Gasto total 9,81 M. Pregunta: PN7c corta ≈1 M (rec.) o PN8. Fallos: piedra de deuda lisa, dilema de Megacles sin coste, «Vecina» no se cierra tumbado, Timón solo «Ahora no», habla a los 8 s, humo invisible.
- ~02:00 · Usuario «1a 2a»: **PN7c** corta (≈1 M, tope 2) antes de PN8; abre él el vigía 10. Orden para el vigía 10: PN7c y OB-MURO9 a la vez (archivos distintos).
- 03:24 · PN7c la hace **la propia sesión PN7b** (sin abrir otra; 1 M, tope 2; luego examen en vivo). Arregla los fallos 3–8; fuera: piedra de deuda (Arte) y dilema de Megacles sin coste (pasa a PN8). El vigía 10 no abre PN7c: espera su cierre y abre PN8.
- 05:16 · PN7c y PN7d hechas en la sesión PN7b (gasto total 14,25 M). Falta examen en vivo ≈0,9 M (pregunta al usuario). Relevo en partes/2026-12-04-PN7b.md.
- 09:06 · Examen PN7d **7,4** (Móvil 6,5). Falta PN7e (dos fallos de dedo/atasco). Gasto PN7b–d 15,98 M; la vuelta A pasa su tope de 39 M → pregunta al usuario (subir a ~70 M rec.). Sesión PN7b se cierra por contexto: archivarla el vigía 10.
- 09:15 · Usuario «1a 2aa»: tope vuelta A → ~70 M; PN7e y luego PN8–PN13; Asamblea con **3 soles** (E6). Lo abre el vigía 10: PN7e (relevo en partes/2026-12-04-PN7b.md) y OB-MURO9 a la vez.
