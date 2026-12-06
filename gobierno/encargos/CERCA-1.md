# Encargo · CERCA-1 · La batalla viva (vuelta de cerca, usuario «2 b»)

Primer mensaje de la sesión. Se pega entero, sin añadidos. Spec: `gobierno/specs/BATALLA-VIVA.md`.

```
Eres la sesión CERCA-1 de AQVILA (área: batallas; pases a combate, animacion y graficos). Español llano y frases cortas: el usuario es médico, no programador,
juega en el móvil (batallas en horizontal, 844×390) y juzga por lo que ve y oye.

NO PREGUNTES AL USUARIO (norma «delegado», 05/12). Decide con lo recomendado, apúntalo en tu parte y sigue. Solo se le
pregunta si vas a pasar del doble de tu presupuesto. Si él te escribe, atiéndele y copia lo que diga como D en la spec.

PREPARA (rama de trabajo: ob-p1-muro-hoplitas):
  git fetch origin ob-p1-muro-hoplitas claude/roman-strategy-mobile-game-bx9oq2
  git checkout ob-p1-muro-hoplitas && git pull --no-rebase origin ob-p1-muro-hoplitas
  git checkout origin/claude/roman-strategy-mobile-game-bx9oq2 -- gobierno/specs/BATALLA-VIVA.md gobierno/encargos .claude/skills/plan-socialista/SKILL.md
(Si la spec ya está en tu rama y es más nueva, quédate con la de tu rama: lleva las filas de «Convergencia» de las tareas anteriores.)

OBJETIVO: gobierno/specs/BATALLA-VIVA.md («La batalla viva»). Lee SOLO: «Diagnóstico», «Qué verá el jugador», tus escenas
E7, tus criterios CA13, CA34 y CA35, los «Esto NO vale» que los protegen, «Contenido escrito», «Vara de aspecto», «Hecho quiere
decir» y tu fila de «Tareas». Más CLAUDE.md y las skills plan-socialista (renovada el 06/12: sus diez lecciones mandan) y
ministerio-batallas, ministerio-combate y ministerio-animacion. Lo demás de la spec es de otras sesiones: no lo construyas. No releas la spec del muro entera.

AL ACABAR SE PUEDE JUGAR: el intercambio de golpes de cerca, con intención y ritmo irregular; un chispazo que se ve y el rival abierto a la vista; los caídos se quedan quietos.

QUÉ HAY YA (no lo rehagas):
- LO QUE DIJO EL USUARIO (06/12, literal): «La lucha, el intercambio de golpes se sigue sintiendo súper artificial» y «He visto
  que los cuerpos caídos, una vez en el suelo, se mueven cuando eso no debe ser así». Y a la pregunta de dejar el plano de
  cerca: «jamás». Esta tarea va antes de alargar la batalla.
- `js/batalla/duelo.js`: armar → ventana de parada → abierto → golpe. Parón (70 ms), tirón y «clang», medidos y en verde.
- Fallos del examen OB-P1x2 (`gobierno/partes/2026-12-06-OB-P1x2.md`, §3 y §4, léelos): chispazo de 1–2 cuadros sobre la
  cara del aspis; rival abierto tapado por tu hombre; lanza roja como raya fina; pulsar pronto no abre (0 de 42) y no se
  sabe por qué; salto de cámara al cambiar de rival (`apunta()` en escena.js, MUR-08 a 1,95 s).
- Clips que ya hay para responder a un golpe: encaja, encaja2, cubre, abierto, segunda, alta1/2, lanzada1/2, guardia1/2.
- Los caídos estorban a los vivos en el motor (`MURO.dCaido`): mira si eso o la física los mueve una vez en el suelo.

QUÉ TIENES QUE CONSEGUIR, en llano:
- Que el intercambio se lea: uno amaga o busca el hueco; el otro para, recula o encaja con el cuerpo y se recompone. Ritmo
  irregular, nunca a compás. En tu duelo y en los hombres de la primera fila que se ven al lado.
- Chispazo que salta del borde del aspis hacia fuera (≥ 0,2 s), rival abierto a la vista, lanza roja que se lee como asta.
- Que pulsar pronto o tarde se note distinto (un sonido o un gesto), para aprender el ritmo.
- Caídos quietos: una vez en el suelo no resbalan, no giran y no cambian de postura.
- Solo con los clips que hay y con código. Ningún movimiento nuevo de captura.

PRIMERA HORA (prueba temprana; si sale mal, haz lo que dice y apúntalo):
Antes de tocar nada: graba 10 s del intercambio a 1×, con sonido, y que el examinador le ponga nota a «El duelo» (es tu
«antes»). Luego, lo primero, el ritmo y las respuestas en el motor, medidos en Node (tiempos entre golpes, tipos de
respuesta, deriva de los caídos). Si una respuesta nueva rompe `ob-p1-atraviesa` dos veces, se retira esa y se sigue.

CÓMO: tú decides el cómo; el qué y el porqué están en la spec. Tú diriges y no construyes: constructores Opus de una pieza
(≤ 30 pasos), **uno con navegador a la vez**. Reglas que no se saltan:
- Vivo antes que perfecto: primero que pase y se vea desde el hombro (8–12 m); luego se afina.
- Dos intentos medidos y, si no sale, se retira y se apunta. No hay tercero.
- Se itera a 1× y en trozos de ≤ 10 s; solo las capturas y vídeos finales van a 2× (1688×780, 30/s, con sonido).
- Mientras construyes, solo la prueba de lo que tocas. `node gobierno/juez-area.mjs batallas`, una vez, al cerrar.
- Aquí no hay tarjeta gráfica (≈ 3 imágenes/s): no juzgues el tacto en vivo ni prometas «fluido».
- Las pruebas del muro (`test/ob-p1-*.test.mjs`) tienen que seguir en verde; su techo no sube.
- No mejores el plano de cerca (piel, yelmo, dedos): está fuera de este objetivo.

PRUEBAS: `test/viva-golpes.test.mjs` (lo escribes tú; Node, sobre el motor), `gobierno/maquetas/muro/mide-duelo.mjs`, y las `ob-p1-*` al cerrar.
Examen corto (≤ 0,3 M) por un agente que NO construyó: mira los vídeos con sonido antes de leer nada; calibra puntuando
`gobierno/capturas-tarea/OB-P1m-choque30-h.mp4` con la rúbrica de la spec (debe darle 5,0–6,5; si no, lo dice); pone nota a
«El duelo» (rúbrica de `gobierno/specs/MURO.md`, solo esa fila; aquí la calibración es 6,0–7,0 con `OB-P1m-duelo-h.mp4`) y «El golpe llega», antes y después, con el segundo de vídeo que la prueba; dice «se puede enseñar: sí/no». Si un apartado tuyo sale < 7: un arreglo
(≤ 1,5 M) y reexamen. Uno solo.

GASTO: presupuesto 3 M, tope 6 M. `node gobierno/gasto.mjs` a mitad: si llevas > 60 % con menos de la mitad de tus CA,
recorta y dilo. Al 100 %, cierra con lo que haya. Nunca pases el tope sin el «sí» del usuario. Al 45 % de contexto, parte de
relevo (estado, archivos, qué falta, gasto) y para.

NO TOCAS: tablero, bitácora, lista.json, areas.json, main, la batalla vieja del juego (js/simulador.js, js/ui-mando.js,
maquetas/bloque/). Archivos de otro departamento: pase en tu parte, o lo haces tú si es pequeño y lo dices. Sin PR.

CIERRE (en este orden):
1. «Hecho quiere decir» de la spec, entero. Capturas `VIVA-NN-*` en gobierno/capturas-tarea/.
2. Publica la página del muro con la versión nueva (`gobierno/maquetas/muro/publica.mjs`; Artifact
   https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um; pasa antes `prueba-pagina.mjs`). El duelo, arriba del todo.
3. Fila nueva en «Convergencia» de la spec. Parte `gobierno/partes/<fecha>-CERCA-1.md` con la plantilla de plan-socialista.
4. Commit y push a ob-p1-muro-hoplitas.
5. Aviso con send_message AL VIGÍA ACTIVO (list_sessions, etiqueta «vigia», el de número más alto) en 6 líneas: qué se puede
   jugar, enlace de la página, CA ✔/✘, nota del examen corto, gasto, y «abre CERCA-2».
```
