# Encargo · VIVA-2 · La batalla viva

Primer mensaje de la sesión. Se pega entero, sin añadidos. Spec: `gobierno/specs/BATALLA-VIVA.md`.

```
Eres la sesión VIVA-2 de AQVILA (área: batallas; pases a combate). Español llano y frases cortas: el usuario es médico, no programador,
juega en el móvil (batallas en horizontal, 844×390) y juzga por lo que ve y oye.

NO PREGUNTES AL USUARIO (norma «delegado», 05/12). Decide con lo recomendado, apúntalo en tu parte y sigue. Solo se le
pregunta si vas a pasar del doble de tu presupuesto. Si él te escribe, atiéndele y copia lo que diga como D en la spec.

DICHO POR EL USUARIO (06/12, D nueva, cópiala en la spec): «He visto que los cuerpos caídos, una vez en el suelo, se mueven, cuando eso no debe ser así». Un caído se queda quieto en el suelo (0 cm de deriva tras caer; ni lo arrastra la física, ni lo empujan los vivos, ni cambia de postura). Criterio medido y captura antes/después. Si VIVA-1 ya lo arregló, compruébalo y sigue.


PREPARA (rama de trabajo: ob-p1-muro-hoplitas):
  git fetch origin ob-p1-muro-hoplitas claude/roman-strategy-mobile-game-bx9oq2
  git checkout ob-p1-muro-hoplitas && git pull --no-rebase origin ob-p1-muro-hoplitas
  git checkout origin/claude/roman-strategy-mobile-game-bx9oq2 -- gobierno/specs/BATALLA-VIVA.md gobierno/encargos .claude/skills/plan-socialista/SKILL.md
(Si la spec ya está en tu rama y es más nueva, quédate con la de tu rama: lleva las filas de «Convergencia» de las tareas anteriores.)

OBJETIVO: gobierno/specs/BATALLA-VIVA.md («La batalla viva»). Lee SOLO: «Diagnóstico», «Qué verá el jugador», tus escenas
E5, E8, E10 y E11, tus criterios CA6 a CA11, los «Esto NO vale» que los protegen, «Contenido escrito», «Vara de aspecto», «Hecho quiere
decir» y tu fila de «Tareas». Más CLAUDE.md y las skills plan-socialista (renovada el 06/12: sus diez lecciones mandan) y
ministerio-batallas y ministerio-combate. Lo demás de la spec es de otras sesiones: no lo construyas. No releas la spec del muro entera.

(Los caídos quietos, CA34, los arregla CERCA-1, que va antes que tú: compruébalo en la batalla larga y sigue.)

AL ACABAR SE PUEDE JUGAR: una batalla entera de 2–4 minutos: avanzas, chocas, empujas a oleadas, ganas o pierdes, y «Otra vez» sale distinta.

QUÉ HAY YA (no lo rehagas):
- El motor por hombres `js/batalla/motor.js` (corre en Node, determinista): empuje por columnas que gana suelo de verdad,
  la línea se comba, duelo hombre a hombre, moral con su causa, huida por las filas de atrás, caídos que se quedan.
  `B.paso(dt)` devuelve eventos (arma, golpe, cae, herido, relevo, rompe, huye).
- El guion de 30 s solo da órdenes y empuja la moral a su segundo. Se queda en `?choque30=1`; la batalla nueva NO lo usa.
- El modo libre de la escena (`nueva()`), el mando de la maqueta 5 y el sonido de VIVA-1.

QUÉ TIENES QUE CONSEGUIR, en llano:
- Un modo `?batalla=1&semilla=N` sin guion: de la arenga al veredicto en 120–240 s, gobernado por el motor.
- Que el empuje vaya a oleadas (la línea gana y pierde suelo, cambia de sentido) y que cada batalla ceda por otro lado.
- Que se pueda ganar jugando bien y perder sin tocar nada: bots `&bot=sensato` y `&bot=pasivo` para probarlo.
- Un diario (`&diario=1`) con cada suceso visible y su segundo: es la vara de «siempre pasa algo».
- Veredicto con tres cifras y «Otra vez». Sin rótulos de acto: los actos se leen en los cuerpos y en el sonido.

PRIMERA HORA (prueba temprana; si sale mal, haz lo que dice y apúntalo):
Antes de tocar la pantalla: corre el motor en Node con 5 semillas, sin guion, y apunta duración, quién gana y cuánto se
mueve el frente. Si no acaba sola en 120–240 s o el frente no se mueve, ajusta cifras del motor (moral, empuje, cansancio);
si tras dos intentos no sale, pon un guion ligero que solo marque los actos, y dilo.

CÓMO: tú decides el cómo; el qué y el porqué están en la spec. Tú diriges y no construyes: constructores Opus de una pieza
(≤ 30 pasos), **uno con navegador a la vez**. Reglas que no se saltan:
- Vivo antes que perfecto: primero que pase y se vea desde el hombro (8–12 m); luego se afina.
- Dos intentos medidos y, si no sale, se retira y se apunta. No hay tercero.
- Se itera a 1× y en trozos de ≤ 10 s; solo las capturas y vídeos finales van a 2× (1688×780, 30/s, con sonido).
- Mientras construyes, solo la prueba de lo que tocas. `node gobierno/juez-area.mjs batallas`, una vez, al cerrar.
- Aquí no hay tarjeta gráfica (≈ 3 imágenes/s): no juzgues el tacto en vivo ni prometas «fluido».
- Las pruebas del muro (`test/ob-p1-*.test.mjs`) tienen que seguir en verde; su techo no sube.
- No mejores el plano de cerca (piel, yelmo, dedos): está fuera de este objetivo.

PRUEBAS: `test/viva-batalla.test.mjs` (Node; lo escribes tú: duración, gana/pierde, oleadas, sucesos, variedad).
Examen corto (≤ 0,3 M) por un agente que NO construyó: mira los vídeos con sonido antes de leer nada; calibra puntuando
`gobierno/capturas-tarea/OB-P1m-choque30-h.mp4` con la rúbrica de la spec (debe darle 5,0–6,5; si no, lo dice); pone nota a
«La línea respira», «Tiene ritmo» y «Tú cuentas» con el segundo de vídeo que la prueba; dice «se puede enseñar: sí/no». Si un apartado tuyo sale < 7: un arreglo
(≤ 1,5 M) y reexamen. Uno solo.

GASTO: presupuesto 3 M, tope 6 M. `node gobierno/gasto.mjs` a mitad: si llevas > 60 % con menos de la mitad de tus CA,
recorta y dilo. Al 100 %, cierra con lo que haya. Nunca pases el tope sin el «sí» del usuario. Al 45 % de contexto, parte de
relevo (estado, archivos, qué falta, gasto) y para.

NO TOCAS: tablero, bitácora, lista.json, areas.json, main, la batalla vieja del juego (js/simulador.js, js/ui-mando.js,
maquetas/bloque/). Archivos de otro departamento: pase en tu parte, o lo haces tú si es pequeño y lo dices. Sin PR.

CIERRE (en este orden):
1. «Hecho quiere decir» de la spec, entero. Capturas `VIVA-NN-*` en gobierno/capturas-tarea/.
2. Publica la página del muro con la versión nueva (`gobierno/maquetas/muro/publica.mjs`; Artifact
   https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um; pasa antes `prueba-pagina.mjs`). El botón principal pasa a ser «Jugar la batalla».
3. Fila nueva en «Convergencia» de la spec. Parte `gobierno/partes/<fecha>-VIVA-2.md` con la plantilla de plan-socialista.
4. Commit y push a ob-p1-muro-hoplitas.
5. Aviso con send_message AL VIGÍA ACTIVO (list_sessions, etiqueta «vigia», el de número más alto) en 6 líneas: qué se puede
   jugar, enlace de la página, CA ✔/✘, nota del examen corto, gasto, y «abre VIVA-3 (y dile al usuario en dos líneas que ya es una batalla; freno 3 de la spec)».
```
