# Dentro del Sentado: foto fija para auditar

Un soldado entra por una grieta en un gigante de piedra y trepa por dentro. Es un tramo jugable de prueba, aparte del juego. Esta carpeta es solo para la auditoría: no va a `main`.

## Verlo y probarlo
En una copia temporal, desde la raíz del repositorio:

    npm i --no-save three@0.188 playwright && npx playwright install chromium
    node nosala/auditoria-sentado/robot.cjs --sirve      # abre http://localhost:8123/nosala/sentado.html
    node nosala/auditoria-sentado/robot.cjs capturas     # un robot lo juega entero y guarda una captura por tramo
    node --test test/nosala-trepa.test.mjs               # reglas de trepar (sobre una torre de prueba, no sobre el Sentado)

El robot usa los mismos mandos que la página y tarda unos 150 s de juego sabiendo el camino; una persona, de 5 a 10 minutos según lo previsto. Un fallo del robot no es siempre un fallo del juego: sigue una ruta fija.

**Mandos.** Teclado: WASD anda y lleva la mano; Espacio salta y se agarra; Mayúsculas corre; C se suelta; E usa las manos; V cambia a primera persona; ratón mira. Móvil: pulgar izquierdo anda y trepa (a fondo, corre); toque a la derecha salta; deslizar abajo suelta; arrastrar a la derecha mira.

## El recorrido
Metros propios del gigante: +z hacia donde mira, +x a su izquierda, y = altura. Todos los agarres y descansos, con sus números, en `nosala/datos/sentado.json`.

| Tramo | Qué se hace | Medidas |
|---|---|---|
| 1. Grieta | De lado, en primera persona | 13 m; ancho 0,54 |
| 2. Sala | Se ve el gigante sentado y se cruza andando | de y 4 a y 2,4 |
| 3. Regazo | Subirse a un borde | borde a y 4,6 |
| 4. Pared (el manto) | Trepar de agarre en agarre | de y 6 a y 10 |
| 5. Viga | Andar en equilibrio; si se vence, queda colgado y vuelve a subir | 3,5 m de largo a y 10 |
| 6. Gatera | A gatas | 0,8 de alto |
| 7. Cuarto y soga atada | Tirar tres veces; suelta una losa que cuelga en la sala | y 10,6 |
| 8. Chimenea | Trepar por una soga en un hueco | de y 10,6 a y 16 |
| 9. Losa | Saltar a la losa que se mece y trepar por ella | vaivén de 1,15 m a cada lado, 4,4 s; caída de 12 m |
| 10. Esquina | Pasar a su canto | y 18,4 |
| 11. Mirador | Saltar de espaldas al mirador y subirse | y 19,2 |
| 12. Bajada | Echar la soga y bajar | 16 m |
| 13. Salida | Volver a la grieta | |

Hay cuatro secretos opcionales. Las caídas llevan al último descanso.

## Qué archivo hace qué
| Archivo | Qué hace |
|---|---|
| `nosala/trepa/trepa.js` | Reglas: agarres, saltos, fuerza, sogas, caídas. Sin dibujo; corre en Node. Distancias en `MED` |
| `nosala/trepa/figura.js`, `posturas.js` | Colocan el cuerpo: manos, pies, codos, rodillas |
| `nosala/trepa/alza.js` | Movimiento de subirse a un borde (Mesh2Motion, CC0) |
| `nosala/trepa/aventura.js` | Une reglas, cuerpo, mandos y cámara; equilibrio de la viga; primera persona |
| `nosala/trepa/mundo-piedra.js` | Choques y altura del suelo sobre la piedra |
| `nosala/trepa/oye.js` | Sonido de trepar |
| `nosala/trepa/torre.js`, `muro.js`, `piedra.js`, `partida.js`, `agarra.js`, `robot.js` | La torre anterior. No se usan aquí, salvo en la prueba |
| `nosala/sentado/interior.js`, `reglas.js` | Forma de la piedra; agarres, losa y sogas |
| `nosala/sentado/partida.js`, `trama.js` | Vistas de cámara y luz; textos, secretos, escenas y final |
| `nosala/sentado/dentro.js`, `estatua.js`, `enseres.js`, `suena.js` | Dibujo, objetos y sonido |
| `nosala/sentado.js`, `nosala/sentado.html` | La página |

**Límites de hoy.** A la carrera se salvan 3,0 m de filo a filo; parado, 1,5. Los saltos no son física libre: se elige el agarre o el suelo al que se puede llegar y el cuerpo va hasta él en arco. Las sogas y las caídas sí se calculan. El cuerpo tiene 21 articulaciones.

## Fallos que ya conocemos
Las capturas con `MAL` en el nombre los enseñan.
1. **Cámara.** En la grieta puede salirse de la piedra y ver el mar (02). En la viga se pega encima del cuerpo y no se ve dónde pisa (06). En la esquina se mete en él (12).
2. **Manos.** Al subir al mirador se agarran al aire (13). La de la viga queda abierta. En la pared, el codo cruza por delante de la cara al cambiar de mano.
3. **Cuerpo sin peso.** Ni coge impulso ni recibe la caída. Por la soga baja como un muñeco rígido. En la pared, pies juntos y a veces dentro de la piedra.
4. **Primera persona.** Los brazos parecen de plástico, y en la chimenea tapan la vista (09).
5. **Ritmo.** Un camino único, sin decisiones. La escena de la losa es larga y quieta. En la losa se puede esperar varios segundos sin hacer nada. La bajada son 16 m iguales.
6. **Luz.** La grieta, demasiado oscura; caras quemadas o negras; a la salida el soldado es una silueta (15).
7. **Móvil.** El letrero de usar las manos y los textos tapan la escena.
8. Nadie ha juzgado el sonido, y no se ha medido la fluidez en un portátil modesto.

Probado y descartado: sustituir la trepa por la de una persona grabada (base CMU). Salió peor: 3 contra 5,5 en un examen a ciegas.

`recorrido.mp4`: el recorrido entero, sin sonido, resumido a 81 s. No es la velocidad ni la fluidez reales.
