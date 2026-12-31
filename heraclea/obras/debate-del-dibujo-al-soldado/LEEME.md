# Del dibujo al soldado que se mueve: hoja para el debate
31/12/2026. El dibujo está aprobado (`capturas/0-dibujo-aprobado.jpg`). No se discute ni se dibuja más. Se discute por qué, al convertirlo en un cuerpo que se mueve, se estropea, y cómo evitarlo ANTES de gastar en la escultura. Se esculpe una sola vez.

Las capturas 1 a 8 son del soldado de hoy, que se tira. El segundo va en el nombre. No veis vídeo: las tiras y los números de un movimiento están en `../debate-caida-y-levantarse/`.

## El camino, y dónde se rompe
| Paso | Qué hacemos hoy | Qué se rompe | Qué probamos ya |
|---|---|---|---|
| 1. Escultura | Cuerpo de MakeHuman (CC0) retocado por guion | Hombros caídos y anchos, cuello corto, torso de saco (7) | Rehacerlo por guion dos veces: un 2 las dos |
| 2. Esqueleto | 36 huesos en la malla, 21 giros por cuadro | Una sola clavícula por lado; no hay omóplato, ni giro repartido del antebrazo o del brazo | Nada |
| 3. Pesos | Reparto por cercanía, 4 huesos por punto, mezcla lineal | Al subir el brazo el hombro se hunde (1, 2, 3); la muñeca se estrecha al girar | Correctores de codo; nada en el hombro |
| 4. Ropa | Túnica pegada a los huesos y física solo en la capa | Falda tiesa que se abre como un cono (6, 8); al sentarse, se hincha (5) | Caída con física de tela, horneada en una sola postura |
| 5. Manos | Dedos fuera de la grabación, por reglas | Agarran mal el mango (8) | 15 huesos por mano, funcionan en el taller, no siempre aquí |
| 6. Movimientos | Personas grabadas (CMU, 100STYLE) a 30 cuadros por segundo | Tosco: ver abajo | Hoy, corregido en parte |

El caballo del juego siguió otro camino (dibujo, una escultura, nuestro esqueleto, pesos alisados sobre la piel) y ese gusta. Queremos repetirlo con el hombre.

## Lo que descubrimos hoy sobre lo «tosco»
- Entre dos cuadros de la grabación el juego iba en línea recta. Cada parte cambiaba de velocidad de golpe 30 veces por segundo: la sacudida era de 1,4 a 2 veces la de la persona. Con una curva es la misma. Corregido para todos los movimientos.
- Pegar dos grabaciones distintas da un latigazo en las manos en la costura. Mejor una sola toma entera.
- Lo que falta casi siempre: que ceda lo que carga, y que cabeza y brazos lleguen tarde.

## Límites
- Portátil con gráfica modesta (Intel HD 620) y móvil. El soldado, 32.000 triángulos; podría llegar a 45.000.
- 4 huesos por punto. Se pueden añadir huesos y formas correctoras si cuestan poco.
- Juego en HTML y JavaScript (three.js), sin motor externo.

## Qué no se toca
El dibujo y su cara. Mismo esqueleto a cualquier edad (tiene que poder cambiar de 21 a 30 años poco a poco). Arte y movimientos con licencia libre comprobada. Nada sacado de otros juegos. Una sola escultura. Hasta el 13 de enero las otras IA proponen; construye Claude.

## Preguntas
1. **Hombro y cuello primero.** ¿Qué prueba barata, con un solo hombro y un cuello, demuestra que el cuerpo aguanta el movimiento antes de esculpirlo entero? Nuestra propuesta: brazo a 0, 90 y 170 grados, y cuello girado 60, comparado con fotos de anatomía.
2. **Huesos.** ¿Añadimos omóplato y huesos de giro en brazo y antebrazo, o formas correctoras? ¿Qué da más con menos?
3. **Postura de la escultura.** ¿Brazos a 45 grados o en cruz? ¿Con ropa o desnudo y la ropa aparte?
4. **Ropa.** ¿Falda con cuatro u ocho huesos que se balancean, o física de verdad?

Pedimos cinco cambios como mucho, en orden, con la prueba que los demuestra, y decir en qué no estáis de acuerdo entre vosotros.
