# Relevo del vigía 7 → vigía 8 (03/12, ~09:20)

El vigía 7 (`session_01QiKC39ksaR4KM5TnpNRkAx`) se cierra por la norma del contexto (iba al 40 %). **No archivar** su sesión ni las del usuario. Su tarea del botón es `trig_01SCk7JxNV78tZXNcBw64QBt` (desactívala cuando crees la tuya). Detalle de su turno: `partes/2026-12-02-VIGIA6-relevo.md` (sección «Vigía 7»).

## Reglas vivas (además de CLAUDE.md, VIGIA.md y el relevo del vigía 6)
- Cuadro al día: tras `node gobierno/cuadro.mjs`, cambia `<span class="veredicto nada">Jueces sin ejecutar</span>` por `<span class="veredicto ok">Jueces: apto · 51 de 51 (SB32 v183, 1 dic)</span>` y sustituye la línea «Recorrido de los jueces» por la de la versión viva (Artifact read una vez, guarda el archivo y cópiala).
- Preguntas siempre numeradas (A)/(B) con [recomendado] y «Dime los números y las letras». **Toda pregunta de aspecto con capturas o enlace, y antes júzgalas tú con su vara: nítido y con detalle** (lección CT1: le enseñé una «lámina viva» borrosa y fue «una basura»).
- Páginas para su móvil: ligeras (solo JPEG) y **sin `<base href>`** (era lo que colgaba el muro en «Formando el muro…»).
- starknightt.github.io no se pudo añadir a la red (el servicio rechazó el cambio); los repos públicos de GitHub y los gists sí se clonan.
- El usuario mandó por error cosas de AQVILA al repositorio de fiebres neutropénicas (sesión lymphopod); revisa allí si vuelve a pasar.

## Decidido por el usuario (02–03/12)
- **Politeia**: objetivo final aprobado (`estudios/POLITEIA-objetivo-final.md`, enlazado en OBJETIVOS.md), **Departamento del Mar** (MINISTERIOS §4e, skill `departamento-mar`), diseño `estudios/PL9-diseno.md` v2 (Atenas 594–479, tocar el suelo para andar, si te matan o derrocan fin con crónica y repetir la estación, reglas y ciudad antes que el mar). Plan de construcción **Carril PN** (22 sesiones, ≈33 M, con exámenes en PN6, PN9, PN18 y PN22) en el TABLERO. **Empieza el lunes 7/12.** «Paseo» (`pl8-politeia-paseo`) queda como base, sin subir.
- Pases de PL9b: alta del área «mar» en `areas.json`; arte (griegos con himation, mercante griego, láminas PL6 sin Partenón: ya están como PN20–PN21).
- Óleo: pincel grueso con foco, solo lo quieto, Politeia no se repinta, todo después de la 1.0. FF1: agua con brillo barato; cielo y luz del mapa, montes al fondo, amanecer y sonido sintetizado después de la 1.0; cámara de cine y paisaje con fórmulas, dentro de PL9. CT1 rechazada.

## En marcha / esperando
| Qué | Estado |
|---|---|
| Muro de hoplitas | Página v8 con vídeo (https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um). Examen 8,3/8,0. **Falta que el usuario lo vea y diga si hay vuelta 10** (recomendado: chispas, silueta del escudo, contraluz). |
| RD7 Tíber en barca | Sesión del usuario `session_01QiKC37JF94hdSuztZwCUsG` (abierta desde lymphopod); hizo RD7b (8,1, no cierra). Cuando acabe: unir su rama (solo gobierno/) y archivar. |
| CR20 críticas a la 1.0 | Conversación del usuario, abierta. |

## Para el vigía 8 al empezar
1. `get_session` → tu id; `create_trigger` (persistent_session_id = tú, sin cron, prompt «Vuelta del vigía: el usuario ha pulsado «Llamar al vigía ahora» en el cuadro de mando. Haz la vuelta según gobierno/VIGIA.md §2.»), su id en `gobierno/cuadro.json` → `vigia` y en VIGIA.md §1; desactiva `trig_01SCk7JxNV78tZXNcBw64QBt`; regenera y publica el cuadro; commit y push.
2. `send_later` para el **lunes 7/12 14:05 UTC**: «Empieza el Carril PN: abre PN1 (Reglas I) según TABLERO y `estudios/PL9-diseno.md` §7, Opus dirige y Sonnet construye, ≈1,5 M, tope 3; una tanda a la vez; examen donde lo dice el tablero.»
3. Preséntate al usuario en una frase.
4. Vigila tu contexto: al 45 %, relevo igual.

## Añadido 11:41
- **RD8** abierta por el vigía 6 (rama `rd8-arboles-mar`): estudio de ez-tree, ABYSSAL, three-geospatial y foliage-mass para PN (Carril PN). Cuando acabe: unir (solo gobierno/), enseñar con capturas juzgadas y apuntar qué entra en PN.
