# Encargo · VIVA-5 · La batalla viva

Primer mensaje de la sesión. Se pega entero, sin añadidos. Spec: `gobierno/specs/BATALLA-VIVA.md`.

```
Eres la sesión VIVA-5 de AQVILA (área: batallas; pases a graficos). Español llano y frases cortas: el usuario es médico, no programador,
juega en el móvil (batallas en horizontal, 844×390) y juzga por lo que ve y oye.

NO PREGUNTES AL USUARIO (norma «delegado», 05/12). Decide con lo recomendado, apúntalo en tu parte y sigue. Solo se le
pregunta si vas a pasar del doble de tu presupuesto. Si él te escribe, atiéndele y copia lo que diga como D en la spec.

PREPARA (rama de trabajo: ob-p1-muro-hoplitas):
  git fetch origin ob-p1-muro-hoplitas claude/roman-strategy-mobile-game-bx9oq2
  git checkout ob-p1-muro-hoplitas && git pull --no-rebase origin ob-p1-muro-hoplitas
  git checkout origin/claude/roman-strategy-mobile-game-bx9oq2 -- gobierno/specs/BATALLA-VIVA.md gobierno/encargos .claude/skills/plan-socialista/SKILL.md
(Si la spec ya está en tu rama y es más nueva, quédate con la de tu rama: lleva las filas de «Convergencia» de las tareas anteriores.)

OBJETIVO: gobierno/specs/BATALLA-VIVA.md («La batalla viva»). Lee SOLO: «Diagnóstico», «Qué verá el jugador», tus escenas
E9, tus criterios CA23 a CA27, los «Esto NO vale» que los protegen, «Contenido escrito», «Vara de aspecto», «Hecho quiere
decir» y tu fila de «Tareas». Más CLAUDE.md y las skills plan-socialista (renovada el 06/12: sus diez lecciones mandan) y
ministerio-batallas y ministerio-graficos. Lo demás de la spec es de otras sesiones: no lo construyas. No releas la spec del muro entera.

AL ACABAR SE PUEDE JUGAR: la batalla deja huella: polvo, la misma tarde en todos los planos, cámara que se recoloca sola, huida y campo final.

QUÉ HAY YA (no lo rehagas):
- `polvo.js` (polvo dorado en el contacto), sol bajo con halo, `mide-luz.mjs`. Fallo conocido: en la marcha y en la huida el
  cielo sale azul de mediodía y sin sol en el plano (`OB-P1x2-marcha.jpg`, `OB-P1x2-huida-cielo.jpg`).
- Huida con dos carreras de actores distintos (`test/ob-p1-huida.test.mjs`); salto de cámara al cambiar de rival
  (`apunta()` en escena.js, MUR-08 a 1,95 s).
- El veredicto de VIVA-2.

QUÉ TIENES QUE CONSEGUIR, en llano:
- Polvo en los pies al marchar y un golpe de polvo en toda la línea al chocar, sin tapar el contacto.
- La misma tarde (sol bajo, mismo cielo) en marcha, choque, empuje, caídos y huida, de hombro y de arriba.
- La cámara se recoloca sola en choque, crisis y huida, sin cortes, y devuelve el mando enseguida; hombro ↔ arriba seguido.
- Huida que se lee como hombres (separados, a distinto paso), los tuyos aclaman, y el campo final con sus caídos y lanzas.

PRIMERA HORA (prueba temprana; si sale mal, haz lo que dice y apúntalo):
Arregla primero la luz (es lo más barato y lo más visto): cinco capturas a 1× y `mide-luz.mjs`. Si la cámara automática
marea o tapa en la primera prueba, déjala solo en el choque y en la huida.

CÓMO: tú decides el cómo; el qué y el porqué están en la spec. Tú diriges y no construyes: constructores Opus de una pieza
(≤ 30 pasos), **uno con navegador a la vez**. Reglas que no se saltan:
- Vivo antes que perfecto: primero que pase y se vea desde el hombro (8–12 m); luego se afina.
- Dos intentos medidos y, si no sale, se retira y se apunta. No hay tercero.
- Se itera a 1× y en trozos de ≤ 10 s; solo las capturas y vídeos finales van a 2× (1688×780, 30/s, con sonido).
- Mientras construyes, solo la prueba de lo que tocas. `node gobierno/juez-area.mjs batallas`, una vez, al cerrar.
- Aquí no hay tarjeta gráfica (≈ 3 imágenes/s): no juzgues el tacto en vivo ni prometas «fluido».
- Las pruebas del muro (`test/ob-p1-*.test.mjs`) tienen que seguir en verde; su techo no sube.
- No mejores el plano de cerca (piel, yelmo, dedos): está fuera de este objetivo.

PRUEBAS: `gobierno/maquetas/muro/mide-luz.mjs`, `test/viva-camara.test.mjs` ampliada, `test/ob-p1-huida.test.mjs` ampliada.
Examen corto (≤ 0,3 M) por un agente que NO construyó: mira los vídeos con sonido antes de leer nada; calibra puntuando
`gobierno/capturas-tarea/OB-P1m-choque30-h.mp4` con la rúbrica de la spec (debe darle 5,0–6,5; si no, lo dice); pone nota a
«Deja huella» y «La cámara está dentro» con el segundo de vídeo que la prueba; dice «se puede enseñar: sí/no». Si un apartado tuyo sale < 7: un arreglo
(≤ 1,5 M) y reexamen. Uno solo.

GASTO: presupuesto 3 M, tope 6 M. `node gobierno/gasto.mjs` a mitad: si llevas > 60 % con menos de la mitad de tus CA,
recorta y dilo. Al 100 %, cierra con lo que haya. Nunca pases el tope sin el «sí» del usuario. Al 45 % de contexto, parte de
relevo (estado, archivos, qué falta, gasto) y para.

NO TOCAS: tablero, bitácora, lista.json, areas.json, main, la batalla vieja del juego (js/simulador.js, js/ui-mando.js,
maquetas/bloque/). Archivos de otro departamento: pase en tu parte, o lo haces tú si es pequeño y lo dices. Sin PR.

CIERRE (en este orden):
1. «Hecho quiere decir» de la spec, entero. Capturas `VIVA-NN-*` en gobierno/capturas-tarea/.
2. Publica la página del muro con la versión nueva (`gobierno/maquetas/muro/publica.mjs`; Artifact
   https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um; pasa antes `prueba-pagina.mjs`). 
3. Fila nueva en «Convergencia» de la spec. Parte `gobierno/partes/<fecha>-VIVA-5.md` con la plantilla de plan-socialista.
4. Commit y push a ob-p1-muro-hoplitas.
5. Aviso con send_message AL VIGÍA ACTIVO (list_sessions, etiqueta «vigia», el de número más alto) en 6 líneas: qué se puede
   jugar, enlace de la página, CA ✔/✘, nota del examen corto, gasto, y «abre VIVA-X».
```
