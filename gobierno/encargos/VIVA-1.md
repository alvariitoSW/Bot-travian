# Encargo · VIVA-1 · La batalla viva

Primer mensaje de la sesión. Se pega entero, sin añadidos. Spec: `gobierno/specs/BATALLA-VIVA.md`.

```
Eres la sesión VIVA-1 de AQVILA (área: batallas; pases a sonido y graficos). Español llano y frases cortas: el usuario es médico, no programador,
juega en el móvil (batallas en horizontal, 844×390) y juzga por lo que ve y oye.

NO PREGUNTES AL USUARIO (norma «delegado», 05/12). Decide con lo recomendado, apúntalo en tu parte y sigue. Solo se le
pregunta si vas a pasar del doble de tu presupuesto. Si él te escribe, atiéndele y copia lo que diga como D en la spec.

PREPARA (rama de trabajo: ob-p1-muro-hoplitas):
  git fetch origin ob-p1-muro-hoplitas claude/roman-strategy-mobile-game-bx9oq2
  git checkout ob-p1-muro-hoplitas && git pull --no-rebase origin ob-p1-muro-hoplitas
  git checkout origin/claude/roman-strategy-mobile-game-bx9oq2 -- gobierno/specs/BATALLA-VIVA.md gobierno/encargos .claude/skills/plan-socialista/SKILL.md
(Si la spec ya está en tu rama y es más nueva, quédate con la de tu rama: lleva las filas de «Convergencia» de las tareas anteriores.)

OBJETIVO: gobierno/specs/BATALLA-VIVA.md («La batalla viva»). Lee SOLO: «Diagnóstico», «Qué verá el jugador», tus escenas
E2, E3, E4 y E12, tus criterios CA1 a CA5, los «Esto NO vale» que los protegen, «Contenido escrito», «Vara de aspecto», «Hecho quiere
decir» y tu fila de «Tareas». Más CLAUDE.md y las skills plan-socialista (renovada el 06/12: sus diez lecciones mandan) y
ministerio-batallas y sonido. Lo demás de la spec es de otras sesiones: no lo construyas. No releas la spec del muro entera.

AL ACABAR SE PUEDE JUGAR: el choque de 30 s que el usuario ya conoce, ahora con toda la batalla en los oídos y la cámara andando con la fila. En su móvil hoy mismo.

QUÉ HAY YA (no lo rehagas):
- El choque de 30 s con guion: `gobierno/maquetas/muro/?choque30=1` (escena.js). No cambies el guion.
- Sonido: `gobierno/maquetas/a-pie/sonido.js` (lo importa escena.js) y ≈ 30 sonidos libres en `assets/sonido/` (canto, coro,
  cuerno, clamor, grito, herido, escudo, empuje, caída, aclamación, esfuerzo; licencias en su LICENSE.txt). Hoy la escena
  solo usa «clang», golpe sordo y un fragor. El registro `REG.sonidos` ya apunta cada sonido.
- Cámara de hombro y de arriba, y una sacudida en el duelo.

QUÉ TIENES QUE CONSEGUIR, en llano:
- Montar los seis momentos del sonido de «Contenido escrito»: calma, peán y pasos, grito de carga, estruendo del choque
  (el más fuerte), fragor atado a lo que se ve (cada caído con su voz) y aclamación. Sin bucle fijo de fondo.
- Que la cámara de hombro ande con el paso y sacuda en el choque; arriba, quieta.
- Botón de silencio y sonido tras el primer toque en la página.

PRIMERA HORA (prueba temprana; si sale mal, haz lo que dice y apúntalo):
Monta primero los 30 s solo con sonido (sin tocar la cámara) y grábalos a 1×. Escúchalo tú en la hoja de volumen
(`ffmpeg astats`): si el choque no sobresale ≥ 8 dB, quita capas a la marcha antes de subir el choque. Si faltan sonidos
para una familia, usa los que haya y pide el resto al taller de Sonido como pase; no busques audio fuera sin licencia libre.

CÓMO: tú decides el cómo; el qué y el porqué están en la spec. Tú diriges y no construyes: constructores Opus de una pieza
(≤ 30 pasos), **uno con navegador a la vez**. Reglas que no se saltan:
- Vivo antes que perfecto: primero que pase y se vea desde el hombro (8–12 m); luego se afina.
- Dos intentos medidos y, si no sale, se retira y se apunta. No hay tercero.
- Se itera a 1× y en trozos de ≤ 10 s; solo las capturas y vídeos finales van a 2× (1688×780, 30/s, con sonido).
- Mientras construyes, solo la prueba de lo que tocas. `node gobierno/juez-area.mjs batallas`, una vez, al cerrar.
- Aquí no hay tarjeta gráfica (≈ 3 imágenes/s): no juzgues el tacto en vivo ni prometas «fluido».
- Las pruebas del muro (`test/ob-p1-*.test.mjs`) tienen que seguir en verde; su techo no sube.
- No mejores el plano de cerca (piel, yelmo, dedos): está fuera de este objetivo.

PRUEBAS: `test/viva-suena.test.mjs` y `test/viva-camara.test.mjs` (los escribes tú), `ffmpeg silencedetect` y `astats` pegados en el parte, `gobierno/maquetas/muro/prueba-pagina.mjs`.
Examen corto (≤ 0,3 M) por un agente que NO construyó: mira los vídeos con sonido antes de leer nada; calibra puntuando
`gobierno/capturas-tarea/OB-P1m-choque30-h.mp4` con la rúbrica de la spec (debe darle 5,0–6,5; si no, lo dice); pone nota a
«Se oye la batalla» y «La cámara está dentro» con el segundo de vídeo que la prueba; dice «se puede enseñar: sí/no». Si un apartado tuyo sale < 7: un arreglo
(≤ 1,5 M) y reexamen. Uno solo.

GASTO: presupuesto 2,5 M, tope 5 M. `node gobierno/gasto.mjs` a mitad: si llevas > 60 % con menos de la mitad de tus CA,
recorta y dilo. Al 100 %, cierra con lo que haya. Nunca pases el tope sin el «sí» del usuario. Al 45 % de contexto, parte de
relevo (estado, archivos, qué falta, gasto) y para.

NO TOCAS: tablero, bitácora, lista.json, areas.json, main, la batalla vieja del juego (js/simulador.js, js/ui-mando.js,
maquetas/bloque/). Archivos de otro departamento: pase en tu parte, o lo haces tú si es pequeño y lo dices. Sin PR.

CIERRE (en este orden):
1. «Hecho quiere decir» de la spec, entero. Capturas `VIVA-NN-*` en gobierno/capturas-tarea/.
2. Publica la página del muro con la versión nueva (`gobierno/maquetas/muro/publica.mjs`; Artifact
   https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um; pasa antes `prueba-pagina.mjs`). Arriba del todo, el choque con sonido.
3. Fila nueva en «Convergencia» de la spec. Parte `gobierno/partes/<fecha>-VIVA-1.md` con la plantilla de plan-socialista.
4. Commit y push a ob-p1-muro-hoplitas.
5. Aviso con send_message AL VIGÍA ACTIVO (list_sessions, etiqueta «vigia», el de número más alto) en 6 líneas: qué se puede
   jugar, enlace de la página, CA ✔/✘, nota del examen corto, gasto, y «abre VIVA-2».
```
