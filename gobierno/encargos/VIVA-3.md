# Encargo · VIVA-3 · La batalla viva

Primer mensaje de la sesión. Se pega entero, sin añadidos. Spec: `gobierno/specs/BATALLA-VIVA.md`.

```
Eres la sesión VIVA-3 de AQVILA (área: batallas; pases a animacion y graficos). Español llano y frases cortas: el usuario es médico, no programador,
juega en el móvil (batallas en horizontal, 844×390) y juzga por lo que ve y oye.

NO PREGUNTES AL USUARIO (norma «delegado», 05/12). Decide con lo recomendado, apúntalo en tu parte y sigue. Solo se le
pregunta si vas a pasar del doble de tu presupuesto. Si él te escribe, atiéndele y copia lo que diga como D en la spec.

DICHO POR EL USUARIO (06/12, D nueva, cópiala en la spec): «La lucha, el intercambio de golpes, se sigue sintiendo súper artificial». Es tu prioridad número uno: el golpe tiene que tener intención (amago, estocada al hueco, el otro reacciona con el cuerpo, retrocede, se recompone), ritmo irregular y consecuencia visible. Mídelo con el examinador calibrado antes y después, con vídeo con sonido.


PREPARA (rama de trabajo: ob-p1-muro-hoplitas):
  git fetch origin ob-p1-muro-hoplitas claude/roman-strategy-mobile-game-bx9oq2
  git checkout ob-p1-muro-hoplitas && git pull --no-rebase origin ob-p1-muro-hoplitas
  git checkout origin/claude/roman-strategy-mobile-game-bx9oq2 -- gobierno/specs/BATALLA-VIVA.md gobierno/encargos .claude/skills/plan-socialista/SKILL.md
(Si la spec ya está en tu rama y es más nueva, quédate con la de tu rama: lleva las filas de «Convergencia» de las tareas anteriores.)

OBJETIVO: gobierno/specs/BATALLA-VIVA.md («La batalla viva»). Lee SOLO: «Diagnóstico», «Qué verá el jugador», tus escenas
E7, tus criterios CA12 y CA14 a CA17, los «Esto NO vale» que los protegen, «Contenido escrito», «Vara de aspecto», «Hecho quiere
decir» y tu fila de «Tareas». Más CLAUDE.md y las skills plan-socialista (renovada el 06/12: sus diez lecciones mandan) y
ministerio-batallas, ministerio-animacion y ministerio-graficos. Lo demás de la spec es de otras sesiones: no lo construyas. No releas la spec del muro entera.

AL ACABAR SE PUEDE JUGAR: la misma batalla en la que se nota cada golpe: el herido recula, sus vecinos se encogen, el chispazo se ve y los hombres respiran.

QUÉ HAY YA (no lo rehagas):
- Parón (70 ms), tirón y «clang» medidos en el duelo; `chispas.js` (hoy: puntitos sobre la cara del aspis, 1–2 cuadros);
  el rival abierto queda tapado por tu hombre; `mide-duelo.mjs` mide todo eso.
- `soldados.js`: fila a destiempo; clips encaja, encaja2, caer1–3, empujeG/A. Tres caídas distintas ya horneadas.
- Pruebas `ob-p1-pies`, `ob-p1-atraviesa`, `ob-p1-fila` en verde.

QUÉ TIENES QUE CONSEGUIR, en llano:
- Que la reacción al golpe se vea desde el hombro: herido que recula, vecinos que se encogen o giran la cabeza.
- El chispazo, el rival a la vista y el intercambio de golpes los hizo CERCA-1 (CA13, CA35): compruébalos desde el hombro
  y llévalos a toda la primera fila. No los rehagas.
- Vida por código SOLO en tronco, cabeza y brazo del escudo (respirar, mirar, recolocar, vencerse al empujar y echarse atrás
  al ceder). No toques piernas ni metas clips nuevos: así no se rompen pies ni cruces.
- Caídos de tres formas, que se quedan, con lanzas sueltas en el suelo.

PRIMERA HORA (prueba temprana; si sale mal, haz lo que dice y apúntalo):
Mete primero el movimiento del tronco en un solo hombre y pasa `ob-p1-pies` y `ob-p1-atraviesa`. Si alguna cae, deja solo
cabeza y brazo del escudo. La marcha erguida y el empuje de hombro de captura (marchaA/B, empujeH) NO se reintentan.

CÓMO: tú decides el cómo; el qué y el porqué están en la spec. Tú diriges y no construyes: constructores Opus de una pieza
(≤ 30 pasos), **uno con navegador a la vez**. Reglas que no se saltan:
- Vivo antes que perfecto: primero que pase y se vea desde el hombro (8–12 m); luego se afina.
- Dos intentos medidos y, si no sale, se retira y se apunta. No hay tercero.
- Se itera a 1× y en trozos de ≤ 10 s; solo las capturas y vídeos finales van a 2× (1688×780, 30/s, con sonido).
- Mientras construyes, solo la prueba de lo que tocas. `node gobierno/juez-area.mjs batallas`, una vez, al cerrar.
- Aquí no hay tarjeta gráfica (≈ 3 imágenes/s): no juzgues el tacto en vivo ni prometas «fluido».
- Las pruebas del muro (`test/ob-p1-*.test.mjs`) tienen que seguir en verde; su techo no sube.
- No mejores el plano de cerca (piel, yelmo, dedos): está fuera de este objetivo.

PRUEBAS: `test/viva-vida.test.mjs` (lo escribes tú), `gobierno/maquetas/muro/mide-duelo.mjs`, y las `ob-p1-*` al cerrar.
Examen corto (≤ 0,3 M) por un agente que NO construyó: mira los vídeos con sonido antes de leer nada; calibra puntuando
`gobierno/capturas-tarea/OB-P1m-choque30-h.mp4` con la rúbrica de la spec (debe darle 5,0–6,5; si no, lo dice); pone nota a
«El golpe llega» y «Hombres y móvil» con el segundo de vídeo que la prueba; dice «se puede enseñar: sí/no». Si un apartado tuyo sale < 7: un arreglo
(≤ 1,5 M) y reexamen. Uno solo.

GASTO: presupuesto 2,5 M, tope 5 M. `node gobierno/gasto.mjs` a mitad: si llevas > 60 % con menos de la mitad de tus CA,
recorta y dilo. Al 100 %, cierra con lo que haya. Nunca pases el tope sin el «sí» del usuario. Al 45 % de contexto, parte de
relevo (estado, archivos, qué falta, gasto) y para.

NO TOCAS: tablero, bitácora, lista.json, areas.json, main, la batalla vieja del juego (js/simulador.js, js/ui-mando.js,
maquetas/bloque/). Archivos de otro departamento: pase en tu parte, o lo haces tú si es pequeño y lo dices. Sin PR.

CIERRE (en este orden):
1. «Hecho quiere decir» de la spec, entero. Capturas `VIVA-NN-*` en gobierno/capturas-tarea/.
2. Publica la página del muro con la versión nueva (`gobierno/maquetas/muro/publica.mjs`; Artifact
   https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um; pasa antes `prueba-pagina.mjs`). 
3. Fila nueva en «Convergencia» de la spec. Parte `gobierno/partes/<fecha>-VIVA-3.md` con la plantilla de plan-socialista.
4. Commit y push a ob-p1-muro-hoplitas.
5. Aviso con send_message AL VIGÍA ACTIVO (list_sessions, etiqueta «vigia», el de número más alto) en 6 líneas: qué se puede
   jugar, enlace de la página, CA ✔/✘, nota del examen corto, gasto, y «abre VIVA-4».
```
