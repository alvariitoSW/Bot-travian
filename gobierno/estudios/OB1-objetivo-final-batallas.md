# OB1 · Objetivo final de las batallas (30/11/2026)

Sesión que **cierra** el rediseño de las batallas. No construye nada del juego: junta, enseña y cierra decisiones.
Orden del usuario (30/11), a «2. ¿Cómo cerramos el rediseño? (A) Una sesión que junte las 10 críticas, las 7 imágenes y la maqueta 5
en un único «objetivo final de las batallas», con preguntas cerradas, y con eso se rehace el plan en 3 pasos»: **«2A»**.
Sirve a `OBJETIVOS.md`, órgano **Corazón** («se puede ganar por las armas; hay una sola batalla»).
**Sustituye** como plan a EB1 §4d (Plan A) y a BT1 §8 (camino por etapas). No los borra: son la historia.

**Fuentes (todas leídas; no se le pide al usuario que repita nada)**: rama `bt1-lo-comun` — `partes/2026-11-25-BT1-criticas-usuario.md`
(10 críticas literales), `partes/2026-11-25-BT1.md` y `-examen.md` (paso 1 hecho, examen 6,0), `estudios/BT1-direccion-batallas.md`,
`estudios/IR-rome2-motor-lucha.md`, `estudios/BT1-informe-motor-fable.md` y `BT1-diseno-motor-fable.md`, `estudios/BT1-maqueta5-batalla.html`
(https://claude.ai/artifact/AF5hAnx9pwpoMGoiZSqr94), `estudios/REF-batallas-referencias.md` (fichas de sus 7 imágenes) y sus capturas
`capturas-tarea/BT1-usuario-*.jpg`; rama `estado-batallas` — `estudios/EB1-estado-batallas.md`.
Sus 7 imágenes objetivo siguen **solo en su Google Drive** («AQVILA · Imágenes objetivo de las batallas (BT1, 26-11-2026)»): son de juegos
comerciales y no se copian al repositorio (CLAUDE.md §7).

**Página para el móvil**: https://claude.ai/artifact/4yT6NYdpCfKFQthvoxS6wU

## 1. La batalla final, en una pantalla
**Una sola batalla griega, un solo motor, dos alturas.**
- **Qué es**: tus hoplitas, peltastas y arqueros contra el ejército de otra polis, en un campo de tarde con polvo, cipreses y un templo al
  fondo. Varios bloques por bando, todos luchando a la vez, hombre a hombre.
- **Desde arriba (general)**: el mando de la **maqueta 5** — banda superior (objetivo, marcador, velocidad, pausa, «Oficial»); abajo, cuatro
  órdenes comunes (**Avanzar · Alto · Atrás · Cargar**) y **una habilidad propia** en dorado (Falange, Jabalinas, Arco, Testudo…); fichas
  compactas en tira; en el campo, cada tropa con **estandarte con su símbolo, nombre, barra de vida y gotas de cansancio** (nada de «firme»).
  Dibujar el frente con el dedo.
- **Desde el hombro del oficial (casi primera persona)**: sin cambiar de escena. Pulgar izquierdo mueve el bloque (avanzar, girar, atrás);
  a la derecha **Golpear, Escudo (mantén) y la habilidad propia**. Lees al rival (levanta el arma → paras a tiempo → queda abierto → golpeas).
  Si caes, pasas a otro hombre de la fila.
- **Cómo lucha por dentro** (ingeniería inversa de Rome II + diseño de Fable): **los hombres son la verdad**, el bloque solo da órdenes;
  cada tropa son seis números (ataque, defensa, armadura, daño, perforante, carga); la carga se apaga en 10 s; la falange es fuerte solo de
  frente; el flanco y la espalda matan solos; **se gana haciendo huir**: moral de bloque con su causa a la vista.
- **Cómo se ve** (sus imágenes 1–7): cada arma **en una mano**; nada atraviesa nada; picas en abanico al marchar y bajadas al chocar;
  escudos curvos en teja en el testudo; jabalinas y flechas que se clavan y se quedan; caídos en el suelo; sol bajo y polvo; pantalla limpia.
- **Lo que se quita**: la batalla grande «de números» como forma de jugar (su simulador queda solo para «Resolver sin jugar»); el marco de
  «Bajar a pie»; la barra de seis botones de BT1; las cuatro reglas de lucha y los cuatro juegos de botones de hoy.
- **Lo que no se promete**: mil hombres con detalle de cine a la vez, caras de película, ejecuciones coreografiadas tipo Ryse.
  Techo honrado de la animación con lo que hay: un **7 de 10** de cerca.

## 2. Las 10 críticas y dónde se resuelven
| # | Crítica (resumen; literal en el parte de BT1) | Se resuelve en |
|---|---|---|
| 1 | «Quitar esta mierda» (la batalla grande) | Paso 3: la grande se retira; la batalla única la sustituye |
| 2 | ¿Se aprovechan las maquetas viejas? | §4 (qué se recicla); paso 1 y 3 |
| 3 | Falange: PS1, muñecos, lanzas que vuelan | Paso 1 (nivel fino, manos en el arma, pies sin patinar) |
| 4 | Imágenes objetivo de la falange (1–3) | Paso 1 (1–2), paso 3 (3, elefantes) |
| 5 | Testudo «una mierda»; como sus imágenes y como lo de Ryse | Paso 3 (testudo como habilidad propia de Roma, imágenes 4–5) |
| 6 | Tropas de tiro jugables | Paso 2 (arqueros y peltastas con su habilidad, munición, tirar tú) |
| 7 | Reusar, departamento de animación, saber cómo va el motor, gráficos «como mods», menús, paisajes | Pasos 1–3; §4; ajustes de calidad en el paso 3 |
| 8 | Menú de abajo entero, motor por Rome II, vista del oficial sin mil picas | Paso 1 (oficial), paso 2 (mando y motor) |
| 9 | Mando nuevo: mezcla A y C, banda superior | Maqueta 5 → paso 2 |
| 10 | Comentarios en la maqueta 4 (fichas, habilidades, rótulos, oficial) | Maqueta 5 → pasos 1 y 2 |

## 3. Las decisiones cerradas (literal)
Ya tomadas antes de esta sesión (no se reabren):
- 30/11, «1 B»: no se sube nada de BT1 al juego hasta terminar el rediseño.
- 30/11, «3B»: no se para lo nuevo (tropas de tiro jugables, supervivencia, naval). Lo que se acuerda aquí debe servirles.
- 25/11: «De momento hay que mantener lo que tenemos» (motores), matizado por las críticas 1 y 8.
- 18/11: «hay que dejar de usar Fable 5.2» (dirige, diseña y construye Opus).

Tomadas en esta sesión (30/11, literal «1 A / 2 A / 3 A»):
- **1 · La batalla grande**: «(A) Se quita como forma de jugar. La sustituye la batalla única al final del paso 3, y su cálculo queda solo
  para «Resolver sin jugar»» → **«1 A»**.
- **2 · La pieza de muestra**: «(A) El muro de hoplitas, porque estamos en Grecia. El testudo llega en el paso 3 como habilidad de Roma» → **«2 A»**.
- **3 · El mando de la maqueta 5**: «(A) Vale tal cual. Es el mando final, desde arriba y desde el oficial» → **«3 A»**.
- **4 · Las tropas de tiro jugables**: «(A) Entran en el objetivo, en el paso 2 […]. La sesión de tiro que ya está en marcha construye sobre
  este mismo motor y este mando» → **«4,5,6 A las 3»**.
- **5 · Las maquetas viejas**: «(A) Se reciclan por piezas y ninguna se revive entera» (§4) → **A**.
- **6 · Las animaciones, sin pedir nada a Meshy**: «(A) Solo con los movimientos que ya hay […]. Techo realista: un 7 de 10 visto de cerca» → **A**.

**Objetivo y plan aprobados por el usuario el 30/11** (respuestas «1 A / 2 A / 3 A» y «4,5,6 A las 3»).

## 4. Qué se recicla (respuesta a la crítica 2 y a «tirar con lo que ya hay hecho»)
Nada se revive entero; se toman piezas. Nada se pide a Meshy.
| De dónde | Qué se toma |
|---|---|
| `assets/soldados/` (18 soldados, 12 movimientos cada uno) | Todo. De cerca, el **nivel fino** (74 huesos, 14 000 triángulos) que hoy no se usa. El hoplita ya lleva lanza y aspis en su malla |
| `js/gfx/soldado.js` | Horneado en textura; se amplía con mezclas (piernas de uno, tronco de otro), pies atados a la zancada y manos atadas al arma para los 20–40 cercanos |
| `js/combate.js` | Golpe, parada, arco del escudo, cansancio (casi tal cual) |
| `js/fisica-batalla.js` | Rejilla y proyectiles; **sin** el muelle que devuelve al hombre a su sitio |
| `js/bloque.js`, `maquetas/bloque/dedos.js` | Dibujar el frente, girar como una puerta, gestos |
| Escena vieja del testudo «tipo Ryse» (TP0–TP8, en la historia de git) | Cámara pegada a la fila, voces escritas y dichas, plano corto al dar la orden |
| Falange vieja / BT1 | La sarisa con dos manos, picas que no atraviesan y su prueba (`test/combate-atraviesa.test.mjs`), campo y luz únicos |
| Maqueta 5 | El mando entero (arriba y oficial) |
| `js/simulador.js` | Solo para «Resolver sin jugar» |
Se tira al acabar el paso 3 (no antes): `maquetas/bloque/tropas.js` y `fisica.js`, `combate-tropas.js`, `falange.js`, `falange-rivales.js`,
`mando-varios.js`, los carriles de sarisas, el marco de «Bajar a pie», `battle.js` (si nada más lo usa), la barra de seis botones.

## 5. El plan en 3 pasos
Cada paso: **ficha de 8–12 cosas que se tienen que ver** (abajo) → construir → pruebas → **juez de aspecto ≥ 8,5** (`gobierno/juez-aspecto.mjs`,
ficha en `gobierno/aspecto/`) → **examen de jugabilidad por una sesión que no lo construyó** → el usuario lo juega en su móvil, en una
página de prueba aparte (el juego publicado no se toca: «1 B»), y pone su nota. Si no llega, otra vuelta **con el gasto dicho antes**.
Un constructor con navegador a la vez; capturas al final de cada vuelta.

### Paso 1 · «El muro de hoplitas, de cerca» (pieza de muestra)
Un muro de hoplitas contra otro (48–96 por bando) en la escena única, visto sobre todo desde el hombro del oficial. Nace aquí el núcleo del
motor único (`js/batalla/`), dentro de algo que se ve. Departamentos: Motor de guerra (núcleo), Animación (nivel fino, mezclas, manos y pies),
Gráficos (luz y campo de tarde), Jugabilidad (vista del oficial de la maqueta 5). Imágenes vara: **1 y 2**.
Ficha (lo que se tiene que ver):
1. De cerca sale el soldado fino (bronce, cimera, manto), no el de lejos.
2. Cada lanza sale de una mano y el aspis va en el brazo; nada vuela.
3. Al andar, los pies no patinan; pasar de andar a golpear no da saltos.
4. Nada atraviesa nada: lanzas, escudos, brazos, caídos (prueba automática con techo que solo baja).
5. El rival arma el golpe y se ve (rojo); si paras a tiempo queda abierto (verde); el golpe pesa (parón, sacudida, sonido).
6. El herido recula y el muerto cae hacia donde le empujan y se queda en el suelo, opaco.
7. Empujar gana suelo de verdad; la línea se comba por donde es débil; la huida empieza por detrás.
8. Pulgar izquierdo mueve el bloque; Golpear, Escudo y Falange a la derecha; si caes, pasas a otro hombre.
9. Luz de tarde, polvo donde chocan, colinas con cipreses y templo; ninguna franja roja ni velo.
10. Pantalla limpia: nada en el centro; ni «Se oye» ni avisos encima de los botones.
11. Desde arriba, el mismo mundo: se ven los dos muros y quién cede, sin rótulos sueltos.
Presupuesto estimado: **30 M** (tope 60 M). Freno: si en dos vueltas el duelo no llega a un 7 en su nota, se para y se le pregunta.

### Paso 2 · «Mandar la batalla»
La misma escena con **varios bloques por bando**: dos de hoplitas, peltastas y arqueros contra tres de la polis rival y su general.
Mando de la maqueta 5 entero, motor con las ideas de Rome II. Aquí entran las **tropas de tiro jugables** (crítica 6). Imágenes vara: **6 y 7**.
Ficha:
1. Banda superior: objetivo, marcador Tú/Rival, ×1/×2, pausa (se ordena parado) y «Oficial».
2. Cuatro órdenes comunes iguales para todas las tropas y una propia en dorado que cambia con la tropa elegida.
3. Fichas compactas en tira: estandarte, nombre, vida y gotas; caben 8 tropas sin tapar el campo.
4. En el campo, cada tropa con estandarte, símbolo, nombre, barra de vida y gotas; la moral y su causa en la ficha.
5. Dibujar el frente con el dedo; tocar enemigo = atacar.
6. Pellizco u «Oficial»: la cámara baja al hombro sin cambiar de escena, y vuelve.
7. Carga que pega fuerte al llegar y se apaga en 10 s; el flanco y la espalda hacen huir; la huida se contagia.
8. Peltastas: «Jabalinas» lanzan y se repliegan; munición a la vista.
9. Arqueros: «Arco», tocas dónde cae la salva; recargan solos; munición a la vista; desde el oficial, tensas y sueltas tú.
10. El rival maniobra (flanquea, guarda reserva); se gana y se pierde jugando bien (bot y examen).
11. Fluido en su móvil con todos los bloques (se mide allí).
Presupuesto estimado: **35 M** (tope 70 M).

### Paso 3 · «Una sola batalla en todo el juego»
La receta a los demás pueblos y la sustitución de lo viejo. Imágenes vara: **3, 4 y 5**.
Ficha:
1. Roma: manípulos con relevo de líneas y **Testudo** como su habilidad propia: scuta curvos en teja, distintos, ver entre rendijas.
2. Jabalinas que se clavan en los escudos del testudo y se quedan; desde dentro, cámara del centurión de cresta (imagen 4).
3. Falange de sarisas (macedonios, Pirro): cinco filas de puntas, abanico alzado al marchar, bajado al chocar (imagen 2).
4. Elefantes y caballería como rivales que cargan contra el muro (imagen 3).
5. Galos y cartagineses con su modelo y sus colores; nadie sale con el modelo de otro.
6. Se entra desde la campaña (atacar una ciudad) y desde Escaramuzas, a la misma batalla; Ásculo es una batalla de esta.
7. La batalla grande, la falange, el testudo y el marco viejos ya no se ven en ningún sitio; «Resolver» sigue dando resultado.
8. Ajustes de calidad (bajo, medio, alto: «como si tuviera mods»).
9. Bajas, botín y moral vuelven bien a la campaña (`test/sim.test.js`).
10. Sin conexión y fluido en su móvil.
Presupuesto estimado: **40 M** (tope 80 M). Al cerrarlo, la sesión de subida lo lleva al juego (fin de «1 B»).

**Lo nuevo que sigue en marcha («3B»)**: tropas de tiro jugables, supervivencia y naval construyen **sobre el motor único y el mando de la
maqueta 5** (núcleo `js/batalla/`, órdenes comunes + propia, ficha de estandarte), no sobre lo viejo. Si una de ellas empieza antes del
paso 1, deja su lógica como datos de tropa para enchufarla después.

## 6. Preguntas al usuario
Hechas en dos tandas de tres (regla de `OBJETIVOS.md`: como mucho tres abiertas a la vez). Todas cerradas: ver §3. Ninguna queda abierta.

## 7. Después (fuera de este objetivo)
Caballería jugable; muñeco de trapo al caer; escala a más de mil por bando con cartones al fondo; batalla rápida nueva; asedios;
supervivencia y naval como modos propios (siguen, «3B»).

## Cuentas
Gasto de esta sesión: TOTAL: 0,82 M · opus-5-5 0,82 M.
