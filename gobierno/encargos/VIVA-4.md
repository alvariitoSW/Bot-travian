# Encargo · VIVA-4 · La batalla viva

Primer mensaje de la sesión. Se pega entero, sin añadidos. Spec: `gobierno/specs/BATALLA-VIVA.md`.

```
Eres la sesión VIVA-4 de AQVILA (área: batallas; pases a sonido e historia). Español llano y frases cortas: el usuario es médico, no programador,
juega en el móvil (batallas en horizontal, 844×390) y juzga por lo que ve y oye.

NO PREGUNTES AL USUARIO (norma «delegado», 05/12). Decide con lo recomendado, apúntalo en tu parte y sigue. Solo se le
pregunta si vas a pasar del doble de tu presupuesto. Si él te escribe, atiéndele y copia lo que diga como D en la spec.

PREPARA (rama de trabajo: ob-p1-muro-hoplitas):
  git fetch origin ob-p1-muro-hoplitas claude/roman-strategy-mobile-game-bx9oq2
  git checkout ob-p1-muro-hoplitas && git pull --no-rebase origin ob-p1-muro-hoplitas
  git checkout origin/claude/roman-strategy-mobile-game-bx9oq2 -- gobierno/specs/BATALLA-VIVA.md gobierno/encargos .claude/skills/plan-socialista/SKILL.md
(Si la spec ya está en tu rama y es más nueva, quédate con la de tu rama: lleva las filas de «Convergencia» de las tareas anteriores.)

OBJETIVO: gobierno/specs/BATALLA-VIVA.md («La batalla viva»). Lee SOLO: «Diagnóstico», «Qué verá el jugador», tus escenas
E1 y E6, tus criterios CA18 a CA22, los «Esto NO vale» que los protegen, «Contenido escrito», «Vara de aspecto», «Hecho quiere
decir» y tu fila de «Tareas». Más CLAUDE.md y las skills plan-socialista (renovada el 06/12: sus diez lecciones mandan) y
ministerio-batallas, sonido e historia. Lo demás de la spec es de otras sesiones: no lo construyas. No releas la spec del muro entera.

AL ACABAR SE PUEDE JUGAR: mandas con voz: arenga al empezar y tres órdenes que el muro contesta y cumple, con su precio.

QUÉ HAY YA (no lo rehagas):
- El mando de la maqueta 5 (decisión del usuario: vale tal cual): pulgar izquierdo, Escudo, Golpear y la habilidad propia.
- `B.orden()` y `B.habilidad()` del motor; el relevo cuando cae tu hombre (`test/ob-p1-relevo.test.mjs`).
- Voces y gritos en `assets/sonido/`; las frases, en «Contenido escrito» de la spec (no inventes otras).

QUÉ TIENES QUE CONSEGUIR, en llano:
- Arenga de una frase al empezar, con respuesta del muro; se salta tocando.
- Tres órdenes de bloque como mucho («¡Avanzad!», «¡Empujad!», «¡Aguantad!»): cada una escrita y dicha, contestada por
  el muro con voz y gesto de atrás adelante, y con efecto a la vista en segundos.
- «¡Empujad!» gana suelo y luego se paga (jadeo, empuja menos un rato). Ninguna orden es gratis.
- Centro de la pantalla limpio; ni un texto de estado.

PRIMERA HORA (prueba temprana; si sale mal, haz lo que dice y apúntalo):
Pasa la skill historia a las frases y citas de «Contenido escrito» (están citadas de memoria): corrige en la spec lo que
no cuadre, con su dictamen. Si no hay voz grabada libre para una frase, va escrita y con un grito de los que hay; se dice.

CÓMO: tú decides el cómo; el qué y el porqué están en la spec. Tú diriges y no construyes: constructores Opus de una pieza
(≤ 30 pasos), **uno con navegador a la vez**. Reglas que no se saltan:
- Vivo antes que perfecto: primero que pase y se vea desde el hombro (8–12 m); luego se afina.
- Dos intentos medidos y, si no sale, se retira y se apunta. No hay tercero.
- Se itera a 1× y en trozos de ≤ 10 s; solo las capturas y vídeos finales van a 2× (1688×780, 30/s, con sonido).
- Mientras construyes, solo la prueba de lo que tocas. `node gobierno/juez-area.mjs batallas`, una vez, al cerrar.
- Aquí no hay tarjeta gráfica (≈ 3 imágenes/s): no juzgues el tacto en vivo ni prometas «fluido».
- Las pruebas del muro (`test/ob-p1-*.test.mjs`) tienen que seguir en verde; su techo no sube.
- No mejores el plano de cerca (piel, yelmo, dedos): está fuera de este objetivo.

PRUEBAS: `test/viva-ordenes.test.mjs` (lo escribes tú) y `test/ob-p1-relevo.test.mjs`.
Examen corto (≤ 0,3 M) por un agente que NO construyó: mira los vídeos con sonido antes de leer nada; calibra puntuando
`gobierno/capturas-tarea/OB-P1m-choque30-h.mp4` con la rúbrica de la spec (debe darle 5,0–6,5; si no, lo dice); pone nota a
«Tú cuentas» y «Se oye la batalla» con el segundo de vídeo que la prueba; dice «se puede enseñar: sí/no». Si un apartado tuyo sale < 7: un arreglo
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
3. Fila nueva en «Convergencia» de la spec. Parte `gobierno/partes/<fecha>-VIVA-4.md` con la plantilla de plan-socialista.
4. Commit y push a ob-p1-muro-hoplitas.
5. Aviso con send_message AL VIGÍA ACTIVO (list_sessions, etiqueta «vigia», el de número más alto) en 6 líneas: qué se puede
   jugar, enlace de la página, CA ✔/✘, nota del examen corto, gasto, y «abre VIVA-5».
```
