# Nosala

Juego de supervivencia en una isla, 325 a. C. (nombre y punto de partida: Arriano, *Indica* 31). Etapa 1: medir el portátil y andar por la playa.

| Archivo | Qué hace |
|---|---|
| `terreno.js` | Altura de la playa y niveles de la marea. Sin pantalla |
| `mov.js` | El cuerpo: busca en minutos de actores reales el movimiento que mejor sigue y clava los pies en la arena. Sin pantalla |
| `cuerpo.js`, `gesto.js` | Esqueleto; lo que el actor no traía: mirada, respiración, peso en una pierna, inclinarse, gestos cuando no hace nada, y el peso del escudo y la espada |
| `dedos.js` | Las manos vivas: antebrazo, muñeca y dedos, con una sola fuente (ver «Manos»). Sin pantalla |
| `capa.js` | La capa: tela calculada en cada cuadro |
| `andar.js` | Obstáculos, agua y cámara; dice al cuerpo a qué velocidad y hacia dónde. Sin pantalla |
| `motor.js`, `texturas.js`, `datos.js` | Dibujo ligero: arena mojada, mar, cielo, soldado, figuras y hoguera |
| `juego.js`, `index.html` | La página: mide y, si llega, deja andar |
| `datos/` | Lo horneado: mallas aligeradas, movimientos, capa y texturas |
| `horno/` | Cómo se hornea desde las escenas de las fotos; `horno/cuerpo/`, de las capturas a `datos/mov.*`, `mov2.*`, `esp.*` y `ges.*` |
| `empaqueta.mjs` | Junta todo en una página que se puede compartir |

Usa three.js r188 (la batalla sigue con la suya, 0.170). La página pesa unos 10 MB.

La prueba (`test/nosala.test.mjs`) medía al soldado antiguo, que arrancaba y paraba en seco en un cuarto de segundo. Un cuerpo de verdad da
el paso que le falta: ahora se mide lo que tarda en responder y cuántos metros se pasa. Lo demás se exige igual o más.

## Manos
Una sola fuente, `dedos.js`. `gesto.js` le cuenta lo que hace el cuerpo (`s.mano`: anda, corre, esprinta, agachado, frío, aliento, gesto, algo en la mano) y los
capítulos piden en `so.mano.L` y `so.mano.R`: `agarra`, `abierta`, `puno`, `nervio` (0 a 1) y `prisa`. `piel.js` solo la llama. Sin pedir nada, viven solas:
dedos desiguales que se mueven de tarde en tarde y nunca las dos manos a la vez; la mano pesa y llega tarde; puño flojo al correr, prieto al esprintar; al parar se
abren dedo a dedo; con frío o miedo, tensas y con temblor. La que agarra algo se queda firme y la otra sigue viva. La mano no se mete en la túnica.
Las posturas nuevas se hornean con `horno/ropa/vivas.py`, detrás de `dedos.py`, y se pegan en `dedos.js`.

## Movimientos
`bancoDe` (`mov.js`) junta cuatro bancos: `mov.*` (andar, correr, girar; `cuece.py` + `lista.py`), `mov2.*` (parado, agachado, derrengado y gestos de
reposo; `cuece3.py` + `lista3.py`), `esp.*` (esprintar; `esprinta.py`) y los gestos que se pidan de `ges.*` (`cuece2.py` + `lista2.py`). `estilo.py`
pone a todos los actores los mismos brazos sueltos y la cabeza quieta. Los guiones se lanzan desde una carpeta que tenga las capturas en `bvh/`.
Al cargar, el juego deja las clavículas como en la malla: cada actor encogía los hombros lo suyo, siempre igual.

Tipos de captura: `q` parado · `a` andar · `c` correr · `e` esprintar · `g` girar en el sitio · `s` agachado andando · `k` agachado quieto · `d` derrengado ·
`Q` gesto de reposo, solo de cintura para arriba · `G` gesto entero.

Lo que otros archivos pueden tocar en el caminante `s` (y en su cuerpo `s.c`):
- `s.cansado` (0…1) recién salido del mar, anda derrengado · `s.frio` (0…1) tirita si se queda quieto · `borde` (al crearlo) por dónde cae el mar, para mirarlo.
- `s.c.fija` (0…1) lo clava en el sitio, de rodillas · `s.c.agarra` y `s.c.apoya` = `{L,R}` (0…1), lo que hace cada mano con algo.
- `s.mano` cuenta a las manos qué hace el cuerpo (**solo para leer**); lo que un capítulo quiere de ellas se pide en `so.mano` (ver «Manos»).

## Créditos
- Soldado: hecho con Meshy, CC BY 4.0. Sus movimientos son de actores: CMU Graphics Lab Motion Capture Database
  (mocap.cs.cmu.edu; creada con fondos de la NSF, EIA-0196217), en la versión BVH de B. Hahne. Uso libre, también comercial, salvo revender
  las capturas. Sujetos 08, 16, 35, 38, 69, 77, 82, 91, 104, 127, 128, 137 y 143; esprintar, 78, 127 y 143;
  parado, agachado, arrancar, derrengado y gestos de reposo, 16, 40, 62, 80, 81, 105, 136, 139 y 140. Sacudirse la arena está hecho a mano.
- Figuras de la noche: andar, CMU; reposo, Quaternius, CC0.
- Agacharse, coger, tirar, sentarse, caer y levantarse: actores de la CMU (sentarse 114_16 y 82_05; levantarse 140_03).
- El cíclope y la mantícora: hechos aquí (`horno/ciclope`, `horno/manticora`). Parten del cuerpo y la cabeza humanos de MPFB /
  MakeHuman, CC0. El andar del cíclope lleva encima el de un actor corpulento (CMU 17_08) y el tanteo, el de la 77_28.
- **Cuerpo, cara y pelo del soldado** (`piel_*`, `pelo.webp`, `ropa.*`): hechos en `horno/ropa` a partir de MPFB y de dos hojas de piel de MakeHuman, CC0 (`skin_middleage_caucasian_male`, `skin_old_caucasian_male`). La persona no existe.
- Luz del amanecer: «dawn», Poly Haven, CC0. three.js: MIT. meshoptimizer: MIT.
- Barco, choza, hoguera, rocas, arena y mar: propios.
