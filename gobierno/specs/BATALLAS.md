# Objetivo final · BATALLAS · Una sola batalla, de cerca y desde arriba

<!-- Hecha con gobierno/plantillas/objetivo-final.md v2 (PO-DIVINO, 04/12/2026) a partir de
     `estudios/OB1-objetivo-final-batallas.md` (aprobado 30/11) y `encargos/BATALLAS-terminar.md` (04/12).
     OB1 sigue mandando en el QUÉ; esta spec dice CUÁNDO está bien, CÓMO se mide y en qué orden.
     Comprobar: node gobierno/analizar.mjs --spec gobierno/specs/BATALLAS.md --estricto -->

**Plantilla**: objetivo-final v2
**Estado**: borrador para el «sí» del usuario (su contenido es OB1, aprobado el 30/11; queda P1 abierta)
**Sirve a**: `OBJETIVOS.md`, órgano Corazón: «se puede ganar por las armas; hay una sola batalla»
**Área**: batallas (con combate, animacion, graficos, arte y sonido; los seis departamentos de `MINISTERIOS.md` §4d)
**Rama base**: `ob-p1-muro-hoplitas` (vuelta 9, b8c01dc) · **Creada**: 04/12/2026 · **Prefijo de capturas**: `BAT`
**Palabras de la bitácora**: muro, hoplitas, ob-p, batalla, testudo, falange, oficial, maqueta 5
**Sustituye a**: como forma de medir, la «nota 8,5» suelta de OB-P1; el plan de OB1 §5 queda tal cual, partido en tareas.
La usa la sesión directora de batallas desde el lunes 7/12 (encargo `encargos/BATALLAS-terminar.md`, que ahora apunta aquí).

## Qué verá el jugador
**En una frase**: mandas tu ejército griego desde arriba con pocas órdenes claras y, cuando quieres, bajas al hombro de
tu oficial y aguantas el choque escudo con escudo; ganas cuando el rival huye.

### Pilares
- **P1 · Dentro del choque**: de cerca se ve el hombre, su lanza en la mano y el golpe que pesa · Se nota cuando: paras a tiempo y el rival queda abierto, y se lee en su cuerpo · Gana a: la cantidad de soldados en pantalla.
- **P2 · Pocas órdenes, claras**: cuatro comunes y una propia en dorado; el dedo dibuja el frente · Se nota cuando: el examinador manda sin leer ninguna ayuda · Gana a: los menús y las barras de botones.
- **P3 · Se gana haciendo huir**: la moral manda y su causa está a la vista · Se nota cuando: un flanco cede y la huida se contagia por detrás · Gana a: la batalla de «restar vida hasta cero».
- **P4 · Como sus imágenes**: cada arma en una mano, nada atraviesa nada, sol bajo y polvo · Se nota cuando: la captura se pone al lado de su imagen vara y aguanta · Gana a: los efectos que tapan.
- **P5 · Una sola batalla**: el mismo motor y el mismo mando en la campaña, en Escaramuzas y en Politeia · Se nota cuando: no queda en el juego ninguna batalla vieja · Gana a: conservar modos viejos «por si acaso».

### Escenas (el jugador minuto a minuto)
| # | Cuándo | Qué se ve (palabras de pantalla) | Qué hace el jugador | Qué siente | Captura |
|---|---|---|---|---|---|
| E1 | Muro 0:00 | Dos muros de hoplitas frente a frente en un campo de tarde, cipreses y templo al fondo | Mira o manda avanzar | Calma tensa | `BAT-01-muros.jpg` |
| E2 | Muro 0:08 | El choque: escudos contra escudos, polvo, la línea se comba por donde es débil | Empuja | Peso | `BAT-02-choque.jpg` |
| E3 | Muro 0:19 | «Caen los primeros»: dos o tres de Argos caen en el centro, nítidos, y se quedan en el suelo | Mira | «Está pasando» | `BAT-03-caidos.jpg` |
| E4 | Muro 0:28 | «Se rompe y huye»: los de atrás del rival se desparraman; tus hombres en el plano | Persigue o para | Victoria | `BAT-04-huida.jpg` |
| E5 | Duelo | Desde el hombro del oficial: el rival arma la lanza, que se enciende roja-naranja | Mantiene Escudo | Alerta | `BAT-05-rojo.jpg` |
| E6 | Duelo | Paras: chispas de bronce en el borde del aspis; el rival queda abierto (paso atrás, pecho al aire) | Golpea | Premio | `BAT-06-abierto.mp4` |
| E7 | Muro | Desde arriba, el mismo mundo: se ven los dos muros y quién cede, sin rótulos sueltos | Vuelve al hombro | Control | `BAT-07-arriba.jpg` |
| E8 | Batalla 0:00 | Despliegue: banda superior (objetivo, Tú/Rival, ×1/×2, pausa, «Oficial»); tira de fichas con estandarte, vida y gotas | Elige una tropa | «Lo entiendo» | `BAT-08-despliegue.jpg` |
| E9 | Batalla 0:30 | Dibuja el frente con el dedo; toca un enemigo y su tropa va a por él | Manda | Mando | `BAT-09-frente.jpg` |
| E10 | Batalla 2:00 | Carga por el flanco: pega fuerte al llegar; el bloque rival se vuelve, cede y huye; contagia al vecino | Carga | Golpe de genio | `BAT-10-flanco.jpg` |
| E11 | Batalla 1:00 | Peltastas: «Jabalinas» lanzan y se repliegan; munición a la vista | Usa la habilidad | Ventaja | `BAT-11-jabalinas.jpg` |
| E12 | Batalla 1:30 | Arqueros: «Arco», toca dónde cae la salva; desde el oficial tensa y suelta | Apunta | Precisión | `BAT-12-arco.jpg` |
| E13 | Batalla 2:30 | Pellizco u «Oficial»: la cámara baja al hombro sin cambiar de escena, y vuelve | Baja y sube | «Estoy dentro» | `BAT-13-oficial.mp4` |
| E14 | Batalla 4–6 min | Fin por huida: marcador, bajas y por qué ganó o perdió | Lee y sigue | Orgullo o revancha | `BAT-14-final.jpg` |
| E15 | Campaña | Atacar una ciudad abre la misma batalla; Escaramuzas y Ásculo, también | Entra | Una sola batalla | `BAT-15-desde-campana.jpg` |
| E16 | Roma | Manípulos con relevo de líneas; «Testudo»: scuta curvos en teja; jabalinas clavadas que se quedan; cámara del centurión | Forma el testudo | Fortaleza | `BAT-16-testudo.jpg` |
| E17 | Macedonia | Falange de sarisas: cinco filas de puntas, abanico alzado al marchar, bajado al chocar | Avanza | Muro de picas | `BAT-17-sarisas.jpg` |
| E18 | Rivales | Elefantes y caballería cargan contra el muro | Aguanta | Miedo | `BAT-18-elefantes.jpg` |
| E19 | Campaña | «Resolver sin jugar» da resultado; bajas, botín y moral vuelven a la campaña | Resuelve | Confianza | `BAT-19-resolver.jpg` |
| E20 | Ajustes | Calidad baja, media y alta, «como si tuviera mods» | Elige | Su móvil, su juego | `BAT-20-ajustes.jpg` |

## Decisiones del usuario
- **D1** (30/11, bitácora, EB1 «1B»): no se sube nada de BT1 al juego hasta terminar el rediseño.
- **D2** (30/11, bitácora, EB1 «3B»): no se para lo nuevo (tropas de tiro jugables, supervivencia, naval): construye sobre este motor y este mando.
- **D3** (30/11, OB1 §3, «1 A»): «La batalla grande se quita como forma de jugar. La sustituye la batalla única al final del paso 3, y su cálculo queda solo para «Resolver sin jugar»».
- **D4** (30/11, OB1 §3, «2 A»): «El muro de hoplitas, porque estamos en Grecia. El testudo llega en el paso 3 como habilidad de Roma».
- **D5** (30/11, OB1 §3, «3 A»): el mando de la maqueta 5 «vale tal cual. Es el mando final, desde arriba y desde el oficial».
- **D6** (30/11, OB1 §3, «4,5,6 A las 3»): tropas de tiro jugables en el paso 2; maquetas viejas «se reciclan por piezas y ninguna se revive entera»; animaciones «solo con los movimientos que ya hay […] techo realista: un 7 de 10 visto de cerca».
- **D7** (30/11, bitácora, a OB-P1 v1): «se ve aún como muñecos, hay que mejorar los movimientos y hacerlos más reales… le doy un 0,5»; «Solo captura libre» (mocap libre, nada de Meshy).
- **D8** (30/11, bitácora): muro «1A» con nota 6: «la 1.ª vez que veo muchos cambios a bien… estoy contento»; faltan manos y lanzas que se atraviesan.
- **D9** (01/12, bitácora): «Quiero el muro de hoplitas más hondo, no más grande» (posturas clave, ritmo, silueta a 390 px, manos; referencia al lado, cruces 0, examen ajeno, fluido en móvil; un solo choque de 30 s).
- **D10** (01/12, bitácora, «1A 2B 3A 4A 5A»): el muro sigue con Opus: «que el choque cuente su guion, lanzas a la estocada, filas que empujan».
- **D11** (02/12, bitácora, «1A»): vuelta 9 solo para duelo de cerca, cámara (caídos y huida) y filas de detrás.
- **D12** (02/12 ~20:52, bitácora): «El 1 sigo sin valorarlo porque se me sigue quedando aquí pillada» → la página tiene que abrirse en su móvil.
- **D13** (04/12, al pedir el encargo): «Quiero el prompt definitivo para terminar todo el bloque de las batallas».
- **D14** (25/11, CLAUDE.md §7, «Sí, los seis»): nada de batalla se enseña sin examen de jugabilidad de una sesión que no lo construyó; Animación y Gráficos con juez de aspecto ≥ 8,5.
- **D15** (24/11, bitácora, «5B»): no se relajan los jueces: ninguna vara de coste o de física sube su tope; se optimiza.
- **D16** (18/11, bitácora): «puedo ser o el romano de la fila o el centurión de la unidad, por ejemplo si el centurión cae y le estaba controlando paso a ser otro soldado de la fila».
- **D17** (25/11, parte BT1, críticas 3–6 y 8, resumidas en OB1 §2): falange sin muñecos ni lanzas que vuelan; testudo como sus imágenes 4–5; tropas de tiro jugables; vista del oficial sin mil picas.
- **D18** (04/12, «Si a lo recomendado», P2 «A»): la plantilla de objetivo final es obligatoria también en batallas.
- **D19** (04/12, bitácora, a P1): «No, el muro hoplitas tienes que hacer 2 cosas, 1) generar el promt perfecto para hacer la tarea con un éxito del 100% Y con el resto de opciones piensa la cosas tú con el promt perfecto» → el paso 1 va por `specs/MURO.md` (CA35 para el muro: su rúbrica).

## Lo que ya hay
| Pieza | Estado | Por qué (examen, captura) |
|---|---|---|
| Muro de hoplitas, vuelta 9 (`gobierno/maquetas/muro/`, núcleo del motor) | ✔ se queda · ◐ cierre corto | EX-OBP1e: conjunto 8,3, duelo 8,0; 0 cruces |
| Página del muro (https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um, v7) sin `<base href>` | ✔ se queda | OB-P1m: colgada en «Formando el muro…» por la base |
| Soldados (`assets/soldados/`, 18 con 12 movimientos; nivel fino de 74 huesos) | ✔ se queda | OB1 §4 |
| `js/combate.js`, `js/fisica-batalla.js` (sin el muelle), `js/bloque.js`, `maquetas/bloque/dedos.js` | ✔ se reciclan por piezas | OB1 §4, D6 |
| Maqueta 5 (mando arriba y oficial) | ✔ es el mando final | D5 |
| `js/simulador.js` | ◐ solo para «Resolver sin jugar» | D3 |
| Batalla grande, falange y testudo viejos, marco «Bajar a pie», barra de seis botones | ✘ se quitan al cerrar el paso 3, no antes | D3, OB1 §4 |

## Techo honrado
| Riesgo | Techo con lo que hay | Prueba temprana | Si sale mal |
|---|---|---|---|
| Animación de cerca | OB1: «un 7 de 10» con los movimientos que hay; el duelo ya sacó 8,0 | Vídeo de 10 s del duelo en OB-P1v10 | Encuadre y golpe con peso (chispas, tirón, sonido) antes que movimientos nuevos |
| La nota 8,5 de conjunto | 5 exámenes: 6,5 → 7,0 → 7,5 → 8,0 → 8,3; sube < 0,5 por vuelta | — (ya medido) | Se cierra por criterios con captura (P1) |
| Pies y peso del golpe | En foto fija «no juzgable» desde la vuelta 4 | Vídeo obligatorio en el examen | Se juzga en vídeo o no se puntúa |
| Fluidez con varios bloques | Solo render por software aquí; sin cifras del móvil real | OB-P2a mide imágenes/s con 6 bloques | Menos hombres de cerca, cartones al fondo |
| Que su móvil abra la página | Se colgó por `<base href>` (OB-P1m) | Pixel 5 emulado a ruta honda antes de enseñar | No se enseña hasta que cargue |

## Ficha de lo que se tiene que ver
1. De cerca, el hoplita fino: bronce, cimera, manto; cada lanza en una mano y el aspis en el brazo; nada atraviesa nada.
2. El rival arma el golpe y se ve; si paras a tiempo, chispas y queda abierto; tu golpe pesa.
3. El choque de 30 s cuenta su guion: choque, caídos que se quedan, huida por detrás; luz de tarde y polvo.
4. Desde arriba, el mismo mundo; desde el hombro, lo mismo de cerca, sin cambiar de escena.
5. Banda superior, cuatro órdenes iguales para todos y una propia en dorado; fichas en tira con estandarte, vida y gotas.
6. Dibujas el frente con el dedo; la carga pega y se apaga; el flanco y la espalda hacen huir.
7. Peltastas y arqueros con su habilidad y su munición; desde el oficial, tiras tú.
8. Roma con testudo en teja y jabalinas clavadas; Macedonia con sarisas en abanico; elefantes y caballería que cargan.
9. Cada pueblo con su modelo; se entra desde la campaña, Escaramuzas y Politeia a la misma batalla.
10. Lo viejo ya no está; «Resolver» da resultado y las bajas vuelven a la campaña; ajustes de calidad; sin conexión.

## Criterios de aceptación
<!-- Capturas en gobierno/capturas-tarea/ a 2× en horizontal (844×390) salvo «-v» (390×844). Vídeos cortos `.mp4` de
     ≤ 15 s para lo que se mueve. ⛩ = puerta. Los URL `?choque30=1`, `?momento=…&vivo=1&manual=1`, `vista=oficial` son los
     de la maqueta del muro; el paso 2 y 3 dejan los suyos para el examinador. -->
### A · Paso 1 · El muro de hoplitas, de cerca
<!-- 04/12 (OB-MURO, D19): el paso 1 se construye y se examina con `specs/MURO.md` (22 CA, rúbrica con la regla del 8,5,
     tareas OB-P1v10a–d y OB-P1x). Estos CA1–CA12 quedan como resumen; si chocan, manda MURO.md. -->
- **CA1** (de D7, D9) · Dado el muro de cerca (`vista=oficial`) · Cuando se mira la primera fila · Entonces sale el soldado fino con bronce, cimera y manto · Cifra: 100 % de los ≤ 40 cercanos en nivel fino · Captura: `BAT-05-rojo.jpg` · Se comprueba: `node test/ob-p1-muro.test.mjs` + examen.
- **CA2** ⛩ (de D8, D17) · Dado el choque de 30 s (`?choque30=1`) · Cuando se cuentan cruces en cuatro pasadas · Entonces ninguna lanza, escudo, brazo o caído atraviesa nada · Cifra: 0 cruces en 4 de 4 pasadas (techo que solo baja) · Captura: `BAT-02-choque.jpg` · Se comprueba: `node test/ob-p1-atraviesa.test.mjs`.
- **CA3** (de D6, D9) · Dado la marcha y el paso de andar a golpear · Cuando se graba 10 s · Entonces los pies no patinan y no hay saltos · Cifra: deslizamiento de pie ≤ 3 cm por paso; 0 saltos de postura > 1 cuadro · Captura: `BAT-21-marcha.mp4` · Se comprueba: vídeo + examen.
- **CA4** ⛩ (de D11, D16) · Dado el duelo (`?momento=rojo&vivo=1&manual=1`) · Cuando el rival arma el golpe · Entonces su lanza se enciende roja-naranja (no dorada) y el aro del suelo avisa · Cifra: tono 0–25° (rojo-naranja); se ve en foto a 390 px · Captura: `BAT-05-rojo.jpg` · Se comprueba: captura + examen.
- **CA5** ⛩ (de D11) · Dado el duelo · Cuando para a tiempo · Entonces salen chispas de bronce redondas con destello en el borde del aspis y el rival queda abierto (paso atrás, pecho al aire) · Cifra: chispas visibles en foto a 390 px; ventana abierta ≥ 0,6 s · Captura: `BAT-06-abierto.mp4` · Se comprueba: vídeo + examen en vivo.
- **CA6** (de D10) · Dado el duelo · Cuando su golpe hiere · Entonces pesa: parón, tirón del rival y sonido · Cifra: parón 60–120 ms; tirón ≥ 0,2 m · Captura: `BAT-06-abierto.mp4` · Se comprueba: vídeo + examen.
- **CA7** (de D10) · Dado el choque de 30 s · Cuando llega el segundo 19 · Entonces se ven 2–3 caídos de Argos en el centro, nítidos, que se quedan en el suelo · Cifra: ≥ 2 caídos legibles de pie y tumbado · Captura: `BAT-03-caidos.jpg` · Se comprueba: captura + examen.
- **CA8** (de D10) · Dado el choque de 30 s · Cuando llega el segundo 28 · Entonces la huida empieza por detrás y tus hombres salen en el plano · Cifra: ≥ 10 de tus hombres visibles en el plano · Captura: `BAT-04-huida.jpg` · Se comprueba: captura + examen.
- **CA9** (de D9) · Dado el contacto entre muros · Cuando se mira a 390 px · Entonces las dos líneas se distinguen por la silueta (aspis de la 1.ª fila bajo o de canto) · Cifra: separación visible ≥ 4 px entre filas en `BAT-22-silueta-v.jpg` · Captura: `BAT-22-silueta-v.jpg` · Se comprueba: examen con la imagen vara 1 al lado.
- **CA10** (de D17) · Dado el campo · Cuando se mira el choque · Entonces luz de tarde a contraluz tras Argos, polvo donde chocan, cipreses y templo; sin velo ni franja roja · Cifra: juez de aspecto ≥ 8,5 (`OB-P1`) · Captura: `BAT-01-muros.jpg` · Se comprueba: `node gobierno/juez-aspecto.mjs OB-P1`.
- **CA11** (de D5) · Dado el muro · Cuando pasa de arriba al hombro · Entonces es el mismo mundo y la pantalla está limpia (nada en el centro, ningún aviso sobre los botones) · Cifra: 0 rótulos sueltos; ≤ 3 botones a la derecha · Captura: `BAT-07-arriba.jpg` · Se comprueba: captura + examen.
- **CA12** ⛩ (de D12) · Dado la página del usuario · Cuando se abre en un móvil emulado (Pixel 5) desde una ruta honda · Entonces carga y se ve el muro · Cifra: ≤ 10 s; 0 `<base href>`; 0 errores de consola · Captura: `BAT-23-pagina-movil.jpg` · Se comprueba: prueba con Playwright (dispositivo Pixel 5).

### B · Paso 2 · Mandar la batalla
- **CA13** (de D5) · Dado una batalla de 3 contra 3 · Cuando empieza · Entonces la banda superior tiene objetivo, Tú/Rival, ×1/×2, pausa y «Oficial»; en pausa se puede ordenar · Cifra: 5 de 5 piezas; órdenes en pausa en el 100 % · Captura: `BAT-08-despliegue.jpg` · Se comprueba: prueba de navegador del paso 2.
- **CA14** (de D5, D17) · Dado cualquier tropa elegida · Cuando mira abajo · Entonces hay cuatro órdenes comunes (Avanzar, Alto, Atrás, Cargar) y una propia en dorado que cambia con la tropa · Cifra: 4 + 1; la propia cambia en 3 de 3 tipos · Captura: `BAT-08-despliegue.jpg` · Se comprueba: prueba de navegador.
- **CA15** (de D5) · Dado 8 tropas · Cuando se ve la tira de fichas · Entonces cada una tiene estandarte, nombre, vida y gotas, sin tapar el campo · Cifra: 8 fichas en ≤ 20 % del alto a 844×390 · Captura: `BAT-08-despliegue.jpg` · Se comprueba: prueba de navegador (cajas).
- **CA16** (de D5) · Dado el campo · Cuando se mira una tropa · Entonces lleva estandarte con su símbolo, nombre, barra de vida y gotas; la moral y su causa están en su ficha · Cifra: 100 % de tropas; 0 «firme» · Captura: `BAT-10-flanco.jpg` · Se comprueba: prueba de navegador.
- **CA17** (de D5) · Dado una tropa elegida · Cuando dibuja una línea con el dedo o toca un enemigo · Entonces la tropa forma en esa línea o ataca · Cifra: frente a ≤ 1 m de la línea dibujada; ataque en el 100 % de toques · Captura: `BAT-09-frente.jpg` · Se comprueba: prueba de navegador.
- **CA18** ⛩ (de D5, D16) · Dado la batalla desde arriba · Cuando pellizca o toca «Oficial» · Entonces la cámara baja al hombro sin cambiar de escena y vuelve; si su hombre cae, pasa a otro de la fila · Cifra: transición ≤ 1,5 s; 0 recargas de escena · Captura: `BAT-13-oficial.mp4` · Se comprueba: prueba de navegador + vídeo.
- **CA19** ⛩ (de D17) · Dado una carga por el flanco · Cuando llega · Entonces pega fuerte, se apaga en 10 s, y el bloque golpeado por flanco o espalda huye y contagia · Cifra: bajas del primer segundo ≥ 2× las de un choque de frente; contagio en ≥ 50 % de los casos con vecino a < 30 m · Captura: `BAT-10-flanco.jpg` · Se comprueba: prueba del motor (`js/batalla/`) + examen.
- **CA20** (de D2, D17) · Dado peltastas · Cuando usa «Jabalinas» · Entonces lanzan, se repliegan y la munición baja a la vista · Cifra: munición visible; repliegue ≥ 10 m · Captura: `BAT-11-jabalinas.jpg` · Se comprueba: prueba de navegador.
- **CA21** (de D2, D17) · Dado arqueros · Cuando usa «Arco» y toca el suelo · Entonces la salva cae allí; recargan solos; desde el oficial tensa y suelta él · Cifra: salva a ≤ 5 m del toque; munición visible · Captura: `BAT-12-arco.jpg` · Se comprueba: prueba de navegador + examen.
- **CA22** (de D17) · Dado 200 batallas de bot · Cuando juegan el rival y un bot listo · Entonces el rival maniobra (flanquea, guarda reserva) y se gana y se pierde jugando · Cifra: bot listo gana 50–80 %; bot que solo avanza gana ≤ 30 % · Captura: — · Se comprueba: prueba del motor.
- **CA23** (de D3) · Dado el fin de la batalla · Cuando un bando huye · Entonces sale el final con marcador, bajas y el porqué · Cifra: 100 % de finales con causa en palabras · Captura: `BAT-14-final.jpg` · Se comprueba: prueba de navegador.
- **CA24** (de D15) · Dado 6 bloques por bando · Cuando corre la batalla · Entonces va fluida sin subir ninguna vara · Cifra: ≥ 30 imágenes/s en su móvil (medido allí) y las varas de `juez-area batallas` sin tocar · Captura: — · Se comprueba: el usuario en su móvil + `node gobierno/juez-area.mjs batallas`.

### C · Paso 3 · Una sola batalla en todo el juego
- **CA25** (de D4, D17) · Dado Roma · Cuando usa «Testudo» · Entonces los scuta curvos forman teja, distintos entre sí, con rendijas; hay relevo de líneas entre manípulos · Cifra: 0 escudos atravesados; relevo en ≤ 8 s · Captura: `BAT-16-testudo.jpg` · Se comprueba: juez de aspecto + prueba de cruces.
- **CA26** (de D17) · Dado un testudo bajo jabalinas · Cuando le caen · Entonces se clavan en los escudos y se quedan; dentro, cámara del centurión de cresta · Cifra: ≥ 80 % de las que aciertan quedan clavadas hasta el final · Captura: `BAT-24-dentro-testudo.jpg` · Se comprueba: captura + examen.
- **CA27** (de D17) · Dado una falange de sarisas · Cuando marcha y cuando choca · Entonces cinco filas de puntas, en abanico alzado al marchar y bajado al chocar · Cifra: 5 filas; 0 picas que atraviesan · Captura: `BAT-17-sarisas.jpg` · Se comprueba: prueba de cruces + examen con imagen vara 2.
- **CA28** (de D17) · Dado elefantes o caballería rival · Cuando cargan contra el muro · Entonces el muro cede o aguanta según su formación · Cifra: 2 resultados distintos según formación en 20 pruebas · Captura: `BAT-18-elefantes.jpg` · Se comprueba: prueba del motor + captura.
- **CA29** (de D17) · Dado galos y cartagineses · Cuando salen · Entonces cada uno con su modelo y colores · Cifra: 0 tropas con el modelo de otro pueblo · Captura: `BAT-25-pueblos.jpg` · Se comprueba: `node gobierno/arte.mjs` + `bx_audit` (skill `arte`).
- **CA30** ⛩ (de D3, D2) · Dado la campaña, Escaramuzas, Ásculo y Politeia (Palene) · Cuando se entra en batalla · Entonces es la misma batalla, con el mismo mando · Cifra: 4 de 4 entradas · Captura: `BAT-15-desde-campana.jpg` · Se comprueba: `node gobierno/jueces.mjs` (recorrido).
- **CA31** ⛩ (de D1, D3) · Dado el juego entero · Cuando se busca lo viejo · Entonces la batalla grande, la falange, el testudo y el marco viejos no se ven en ningún sitio; «Resolver sin jugar» da resultado · Cifra: 0 caminos a lo viejo · Captura: `BAT-19-resolver.jpg` · Se comprueba: jueces completos + búsqueda en el código.
- **CA32** (de D17) · Dado los ajustes · Cuando elige calidad baja, media o alta · Entonces cambian detalle y cantidad · Cifra: 3 niveles; el bajo ≥ 1,5× más imágenes/s que el alto · Captura: `BAT-20-ajustes.jpg` · Se comprueba: prueba de navegador.
- **CA33** ⛩ (de D3) · Dado una batalla de campaña · Cuando acaba · Entonces bajas, botín y moral vuelven bien a la campaña · Cifra: 100 % de las pruebas de `test/sim.test.js` bien · Captura: — · Se comprueba: `node test/sim.test.js`.
- **CA34** (de D1) · Dado el juego sin red · Cuando entra en batalla · Entonces carga y se juega · Cifra: 0 errores sin conexión · Captura: — · Se comprueba: `node gobierno/jueces.mjs` (recarga sin red).

### D · Examen y gasto
- **CA35** ⛩ (de D14, D13) · Dado el cierre de cada paso · Cuando lo examina una sesión que no lo construyó, en vivo y con vídeo · Entonces pasa · Cifra: conjunto ≥ 8,5 y ningún apartado < 7; juez de aspecto ≥ 8,5 · Captura: — · Se comprueba: examen (OB-P1x, OB-P2x, OB-P3x).
- **CA36** (de D13, D18) · Dado cada sesión · Cuando cierra · Entonces arrancó con el encargo de esta spec, cumple «Hecho quiere decir» y no pasó su tope sin «sí» · Cifra: 100 % de sesiones; aviso cada 10 M · Captura: — · Se comprueba: el vigía con su lista + `node gobierno/gasto.mjs`.

## Esto NO vale
- ✘ «Muñecos»: soldados rígidos, de lejos, o el modelo de lejos usado de cerca (D7, nota 0,5). (protege CA1, CA3)
- ✘ Una lanza que flota, sale de ningún sitio o atraviesa un escudo o un caído (BT1, crítica 3). (CA2, CA27)
- ✘ El aviso del golpe como tinte de cuerpo entero o «fantasma verde» (EX-OBP1d); ni lanza dorada «mágica» (EX-OBP1e). (CA4, CA5)
- ✘ Un efecto que solo existe en el parte y no se ve en una foto a 390 px (chispas de 6 puntos cuadrados, EX-OBP1e). (CA5)
- ✘ Juzgar pies, peso o tirón en fotos congeladas: sin vídeo no puntúa. (CA3, CA6)
- ✘ Los dos muros como una sola mancha en el contacto (OB-P1v9 `sil-13`). (CA9)
- ✘ Polvo, velo o rótulos tapando lo que el guion anuncia («Caen los primeros» sin caídos a la vista, v8). (CA7, CA10, CA11)
- ✘ Una barra de seis botones o rótulos «firme» sobre las tropas (BT1). (CA14, CA16)
- ✘ Una página que en su móvil se queda en «Formando el muro…» (OB-P1m). (CA12)
- ✘ Subir algo de esto al juego antes de cerrar el paso 3 (D1). (CA31)

## Contenido escrito
### Guion del choque de 30 s (ya construido; es la vara de las escenas E1–E4)
- 0–8 s: los dos muros avanzan al paso; el polvo sube. 8–15 s: choque; la línea se comba por donde es débil.
- 16–23 s: «Caen los primeros»: cámara baja por el flanco, al centro de los caídos de Argos; el polvo se asienta.
- 24–30 s: «Se rompe y huye»: el plano se corre hasta centrar a los que huyen; tus hombres en primer término.
- **Fuente**: Tucídides 5.71 (las falanges derivan a su derecha, cada hombre se arrima al escudo del vecino);
  Jenofonte, *Helénicas* 4.3.19 (Coronea: escudos contra escudos, empujan, matan, mueren); Hanson, *The Western Way of
  War* (1989). **Dictamen**: el empuje y la huida por detrás, histórico; la duración de 30 s, licencia de juego.
### Tropas y su orden propia
| Pueblo | Tropa | Orden propia (dorada) | Fuente · Dictamen |
|---|---|---|---|
| Griegos | Hoplitas | Falange | Tucídides 5.71 · histórico |
| Griegos | Peltastas | Jabalinas | Jenofonte, *Helénicas* 4.5.11–17 (Lequeo, 390) · histórico |
| Griegos | Arqueros (cretenses) | Arco | Jenofonte, *Anábasis* 3.3.7 · histórico |
| Roma | Legionarios | Testudo | Dion Casio 49.30; Plutarco, *Antonio* 45 · histórico (en campo abierto, licencia de juego) |
| Macedonia / Pirro | Falangitas | Sarisas | Polibio 18.29–30 · histórico |
| Cartago, Pirro | Elefantes | Carga | Plutarco, *Pirro* 21 (Ásculo) · histórico |
### Frases de pantalla
- Banda: «Objetivo: haz huir al ejército de Argos» · «Tú 0 · Rival 0» · «×1» «×2» · «Pausa» · «Oficial».
- Final: «Argos huye. Su flanco izquierdo cedió ante tu carga.» / «Tu ejército huye: el flanco derecho quedó al aire.»

## Vara de aspecto (antes de enseñar nada)
- [ ] Capturas a 2×, JPEG ≥ 85, en horizontal 844×390 y, para la página, también en vertical.
- [ ] Nítidas al 100 %: bronce, caras y bordes del aspis; ni manchas ni bandas.
- [ ] Puestas al lado de su imagen vara (sus imágenes 1–7, ficha `estudios/REF-batallas-referencias.md`; no se copian al repositorio).
- [ ] Nada tapado (polvo, rótulos, botones) en lo que el guion anuncia.
- [ ] Duelo, pies y peso en vídeo de ≤ 15 s, no en foto.
- [ ] La página abre en Pixel 5 emulado a ruta honda en ≤ 10 s, sin `<base href>`. `juez-aspecto` ≥ 8,5.

## Rúbrica del examen
<!-- Examina una sesión que no construyó: mira las capturas y vídeos ANTES de leer el parte; juega en vivo de cerca y
     desde arriba, en horizontal y en vertical; cronometra; apunta cada duda con su segundo; nota por apartado con su
     captura o vídeo («no lo sé» si no pudo verlo). Pasa con conjunto ≥ 8,5, ningún apartado < 7 y ningún ⛩ fallado.
     Anclas sacadas de los exámenes del muro (EX-OBP1a–e). -->
| Apartado | 4 (roto) | 6 (flojo) | 8 (vale) | 10 (lo soñado) | Prueba |
|---|---|---|---|---|---|
| **De cerca** (P1) | Muñecos rígidos; lanzas que vuelan (v1: 0,5 del usuario) | Se ve el hombre, pero el aviso es un tinte y parar no da premio (v4–v8: duelo 6,5–7,0) | Rojo y abierto se leen por el cuerpo; chispas y peso en vídeo (v9: 8,0) | Duda, para y golpea sin pensar en colores; quiere repetir el duelo | CA1–CA6; `BAT-05`, `BAT-06` |
| **El choque** (P3) | Dos masas que se atraviesan | Choque y caídos, pero tapados por polvo o fuera de plano | Guion de 30 s legible: choque, caídos, huida por detrás (v9) | Se ve quién cede antes de que lo diga el rótulo | CA7–CA9; `BAT-02`–`BAT-04` |
| **Como sus imágenes** (P4) | Franja roja, velo, cielo plano | Campo de tarde, pero cielo claro y silueta de mancha | Contraluz, polvo, silueta que se corta; juez ≥ 8,5 | Puesta al lado de su imagen 1, aguanta | CA9, CA10; juez de aspecto |
| **Mandar** (P2) | No sabe qué tropa tiene ni qué hace cada botón | Manda, pero lee la ayuda o se equivoca de tropa | Manda sin ayuda; dibuja el frente; baja al oficial y vuelve | Gana por flanco a propósito en la primera batalla | CA13–CA18 |
| **Tiro** (P2) | Las tropas de tiro no se distinguen | Lanzan solas sin que él decida | Jabalinas y salvas donde él dice, con munición a la vista | Desde el oficial, tensa y acierta | CA20, CA21 |
| **Una sola batalla** (P5) | Conviven batallas viejas y nuevas | Se entra desde un sitio, no desde todos | Campaña, Escaramuzas, Ásculo y Palene a la misma batalla; bajas vuelven | No recuerda que hubo otra | CA30–CA34 |
| **Ganas de seguir** | Mira una vez y lo deja | Juega una batalla entera por obligación | Juega otra con otra tropa | Pide otra batalla al acabar | cronómetro; lo que recuerda sin mirar |

## Fuera de esta tarea
Caballería jugable; muñeco de trapo al caer; más de mil por bando con cartones al fondo; batalla rápida nueva; asedios;
supervivencia y naval como modos propios (siguen, D2); el mar de Politeia (`specs/MAR.md`). OB1 §7.

## Por aclarar
- Aclarado P1 (04/12, «No, […] generar el promt perfecto»): ni vuelta corta ni vueltas a ciegas; el paso 1 se cierra con `specs/MURO.md` (D19). Su nota de cierre se pregunta allí (P1 de MURO.md).

## Plan y presupuesto
<!-- Medido: ≈3 M por sesión de construcción; examen ≈1 M (EX-OBP1d 0,6; EX-OBP1e ≈1). Muro: vuelta 9 ≈2,6 M. -->
| Tramo | Sesiones | M (medido) | Tope |
|---|---|---|---|
| Paso 1 · cierre del muro (`specs/MURO.md`: OB-P1v10a–d) + examen OB-P1x | 4 + 1 | 11 + 1 = 12 | 24 |
| Paso 2 · mandar la batalla (OB-P2a–f) + examen | 6 + 1 | 18 + 1,5 = 19,5 | 39 (OB1 aprobó 35, tope 70) |
| Paso 3 · una sola batalla (OB-P3a–i) + examen | 9 + 1 | 27 + 2 = 29 | 58 (OB1 aprobó 40, tope 80) |
| **Total** | **22** | **≈60,5 M** | — |
Frenos: gasto a mitad de cada sesión; tope 6 M por sesión; aviso al vigía cada 10 M; si una vuelta sube < 0,5 la nota o dos
vueltas no suben, se para y se pregunta (OB1 ya tenía: dos vueltas con el duelo < 7, parar).

## Tareas
| Tarea | Qué se puede jugar al acabar | Escenas | Cumple | Capturas | M |
|---|---|---|---|---|---|
| OB-P1v10a–d | Ver `specs/MURO.md` «Tareas»: duelo que se siente, como su imagen, hombres no muñecos, arriba y página | E1, E2, E3, E4, E5, E6, E7 | CA1, CA2, CA3, CA4, CA5, CA6, CA7, CA8, CA9, CA10, CA11, CA12 (detallados en MURO.md; D5, D7–D12, D16, D19) | `BAT-01`–`BAT-07`, `BAT-21`–`BAT-23` (en MURO.md, `MUR-*`) | 3 |
| OB-P1x | Examen del paso 1 con la rúbrica de MURO.md; el usuario pone su nota | E1–E7 | CA35 para el paso 1 (D13, D14, D19) | todas las `MUR-*` | 1 |
| OB-P2a | Una batalla pequeña entera: 3 contra 3 hoplitas con banda superior, cuatro órdenes y la propia, fichas en tira; se gana por huida | E8, E14 | CA13, CA14, CA15, CA16, CA23 (D3, D5, D17) | `BAT-08`, `BAT-14` | 3 |
| OB-P2b | Dibujar el frente, tocar para atacar, bajar al oficial y volver; si cae, otro de la fila | E9, E13 | CA17, CA18 (D5, D16) | `BAT-09`, `BAT-13` | 3 |
| OB-P2c | Carga, flanco, huida que se contagia; el rival maniobra | E10 | CA19, CA22 (D17) | `BAT-10` | 3 |
| OB-P2d | Peltastas jugables | E11 | CA20 (D2) | `BAT-11` | 3 |
| OB-P2e | Arqueros jugables, también desde el oficial | E12 | CA21 (D2) | `BAT-12` | 3 |
| OB-P2f | 6 bloques por bando fluidos y pulido del mando | — | CA24 (D15) | — | 3 |
| OB-P2x | Examen del paso 2 (otra sesión) | E8–E14 | CA35 (D14) | todas las del paso 2 | 1,5 |
| OB-P3a | Roma: manípulos con relevo y Testudo en teja | E16 | CA25 (D4) | `BAT-16` | 3 |
| OB-P3b | Jabalinas clavadas en el testudo y cámara del centurión | E16 | CA26 (D17) | `BAT-24` | 3 |
| OB-P3c | Falange de sarisas | E17 | CA27 (D17) | `BAT-17` | 3 |
| OB-P3d | Elefantes y caballería rivales | E18 | CA28 (D17) | `BAT-18` | 3 |
| OB-P3e | Galos y cartagineses con su modelo | — | CA29 (D17) | `BAT-25` | 3 |
| OB-P3f | Entrar desde campaña, Escaramuzas, Ásculo y Palene | E15 | CA30 (D2, D3) | `BAT-15` | 3 |
| OB-P3g | Quitar lo viejo; «Resolver sin jugar» | E19 | CA31 (D1, D3) | `BAT-19` | 3 |
| OB-P3h | Ajustes de calidad | E20 | CA32 (D17) | `BAT-20` | 3 |
| OB-P3i | Bajas a la campaña, sin conexión; subida al juego (fin de D1) | — | CA33, CA34 (D1, D3) | — | 3 |
| OB-P3x | Examen final de las batallas (otra sesión) | — | CA35, CA36 (D13, D14, D18) | todas | 2 |

## Hecho quiere decir
1. Sus CA ✔, cada uno con su captura `BAT-NN` (o vídeo) o la salida del comando pegada en el parte.
2. Sus escenas E se juegan en vivo, en horizontal y en vertical, sin errores de consola, y se abren directas con su URL de prueba.
3. Examen corto de sus escenas por el agente verificador (que no construyó), en vivo y con vídeo de lo que se mueve.
4. Vara de aspecto con sus seis síes; `node gobierno/juez-area.mjs batallas` APTO; cruces sin subir su techo (D15).
5. Lo nuevo que dijo el usuario, copiado como D. Gasto medido en el parte, fila en «Convergencia», aviso al vigía.

## Encargo para cada sesión constructora
```
Eres la sesión <OB-P…> de AQVILA (batallas). Español llano; el usuario es médico, juega la batalla en horizontal en el
móvil y juzga por lo que ve.
OBJETIVO: gobierno/specs/BATALLAS.md. Lee SOLO: «Qué verá el jugador» (frase, pilares y tus escenas <E…>), tus criterios
<CA…>, los «Esto NO vale» que los protegen, «Contenido escrito», «Vara de aspecto», «Hecho quiere decir» y tu fila de
«Tareas». Más CLAUDE.md, gobierno/estudios/REF-batallas-referencias.md (no le pidas que repita nada) y las skills de los
departamentos que toques (ministerio-batallas, ministerio-combate, ministerio-animacion, ministerio-graficos, arte con
bx_audit, sonido).
AL ACABAR SE PUEDE JUGAR: <columna «Qué se puede jugar» de tu fila>.
CÓMO: tú decides el cómo; diriges y no construyes (constructores Opus, uno con navegador a la vez, encargos de ≤ 30 pasos).
Si un criterio choca con lo que ves, no lo cambies: pregunta en el parte. Si el usuario dice algo nuevo, cópialo como D.
PRUEBAS: node test/ob-p1-muro.test.mjs; node test/ob-p1-atraviesa.test.mjs (techo que solo baja); juez-aspecto; capturas
<BAT-NN> a 2× y vídeos ≤ 15 s en gobierno/capturas-tarea/; examen corto del verificador en vivo; juez-area batallas.
GASTO: presupuesto 3 M, tope 6 M. gasto.mjs a mitad; si a mitad llevas > 60 % con < la mitad de los CA, recorta y dilo.
Al acercarte al 45 % de contexto, parte de relevo y para.
NO TOCAS: Politeia, tablero, bitácora, lista.json, areas.json, main; archivos comunes (js/ui.js, js/game.js, js/data.js,
js/registro.js, sw.js, index.html) solo en OB-P3f–i y avisando antes al vigía. Nada se sube al juego antes de OB-P3i (D1).
CIERRE: «Hecho quiere decir» entero; página para su móvil solo tras la «Vara de aspecto»; parte
gobierno/partes/<fecha>-<OB-P…>.md (CA ✔/✘ con captura, nota del examen, gasto, ≤ 3 preguntas (A)/(B) con imagen);
fila en «Convergencia»; commit y push a la rama del paso; aviso al vigía.
```

## Convergencia
**Tope: 121 M** (≈60,5 M × 2) en total; cada sesión, tope 6 M. Aviso al usuario al pasar el tope de una sesión, si una
vuelta sube < 0,5 o si un examen de paso no llega a 8,5.
| Vuelta | M gastados | CA cumplidos | Nota examen | Qué falta |
|---|---|---|---|---|
| 0 (muro v1–v9, desde OB1) | 0 | 6/36 (CA1, CA2, CA7, CA8, CA11 en el muro; CA12 arreglado en OB-P1m) | 8,3 (EX-OBP1e) | duelo, silueta, contraluz, vídeo; pasos 2 y 3 |
<!-- El gasto del muro antes de esta spec (BT1 y OB-P1 v1–v9) no cuenta contra este tope; está en sus partes. -->

## Lista del vigía antes de abrir una sesión
- [ ] `node gobierno/analizar.mjs --spec gobierno/specs/BATALLAS.md --estricto`: 0 CRÍTICO y 0 ALTO.
- [ ] La spec está «aprobada» con el «sí» literal del usuario a P1 copiado en Decisiones.
- [ ] La tarea nombra sus escenas E, sus CA (≤ 6) y sus capturas `BAT-NN`, y deja algo jugable.
- [ ] El encargo es el bloque de arriba, relleno, sin añadidos que cambien el qué.
- [ ] El contenido que necesita ya está en «Contenido escrito».
- [ ] Presupuesto 3 M y tope 6 M; la vuelta anterior subió ≥ 0,5 (o el usuario dijo seguir).
- [ ] Ninguna otra sesión toca a la vez `js/batalla/` ni los archivos comunes.

## Referencias
- `gobierno/estudios/OB1-objetivo-final-batallas.md` (aprobado 30/11) y `gobierno/encargos/BATALLAS-terminar.md` (04/12).
- Rama `ob-p1-muro-hoplitas`: partes OB-P1 v1–v9, OB-P1m, EX-OBP1a–e; ficha `gobierno/aspecto/OB-P1.md`.
- `gobierno/estudios/REF-batallas-referencias.md` (sus 7 imágenes, solo en su Drive); `estudios/IR-rome2-motor-lucha.md`.
- Plantilla: `gobierno/plantillas/objetivo-final.md` (v2).
