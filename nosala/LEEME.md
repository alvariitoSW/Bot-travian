# Nosala

Juego de supervivencia en una isla, 325 a. C. (nombre y punto de partida: Arriano, *Indica* 31). Etapa 1: medir el portátil y andar por la playa.

| Archivo | Qué hace |
|---|---|
| `terreno.js` | Altura de la playa y niveles de la marea. Sin pantalla |
| `mov.js` | El cuerpo: busca en minutos de actores reales el movimiento que mejor sigue y clava los pies en la arena. Sin pantalla |
| `cuerpo.js`, `gesto.js` | Esqueleto; peso del escudo y la espada, mirada y respiración |
| `capa.js` | La capa: tela calculada en cada cuadro |
| `andar.js` | Obstáculos, agua y cámara; dice al cuerpo a qué velocidad y hacia dónde. Sin pantalla |
| `motor.js`, `texturas.js`, `datos.js` | Dibujo ligero: arena mojada, mar, cielo, soldado, figuras y hoguera |
| `tapa.js` | Lo que se ve y se oye si hay que esperar: nunca negro mudo ni barra. Cada capítulo dice la suya en `capitulos.js` (`tapa`, y `mientras` si no tiene `linea`) |
| `cambio.js`, `atrezo.js` | Un solo motor para toda la partida: el sitio que viene se hace a raciones de 4 ms mientras se juega (algo mayores si el aparato va lento: un 8 % de lo que tarda cada imagen, y nunca más de 28 ms), y el que se deja se suelta. Una espera dentro de un sitio va siempre por `cede.a(...)`. También las hojas pintadas (`hojas.js`: `await pausa(x,cede)` cada pocos trazos) y el pasto. Lo que un capítulo cree y lleve dibujante propio (el viento que guía) va además en su `atrezo` |
| `nosala.js` → `pista(clave,dedo,tecla,vale)` | Cada cosa se explica una vez. `vale` dice hasta cuándo es verdad: si ya te has agachado, la frase «agacharte» se quita. Lo que echado no se puede hacer no se propone |
| `loma.js` → `vB`, `chico` | `vB`: la hierba corta, de lejos, se ensancha para que las laderas no se queden peladas. `chico`: en cualquier móvil, el suelo y las briznas llevan menos esquinas |
| `mapas.js`, `horno/sitios/hornea.mjs` | Alturas, hierba y camino de la loma y la cala, ya hechos (`datos/loma.bin`, `datos/cala.bin`). Si se tocan `isla.js`, `cala.js` o `terreno.js`, se vuelve a hornear |
| `juego.js`, `index.html` | La página: mide y, si llega, deja andar |
| `datos/` | Lo horneado: mallas aligeradas, movimientos, capa y texturas |
| `horno/` | Cómo se hornea desde las escenas de las fotos; `horno/cuerpo/`, de las capturas a `datos/mov.*` |
| `empaqueta.mjs` | Junta todo en una página que se puede compartir |

Usa three.js r188 (la batalla sigue con la suya, 0.170). La página pesa unos 10 MB.

La prueba (`test/nosala.test.mjs`) medía al soldado antiguo, que arrancaba y paraba en seco en un cuarto de segundo. Un cuerpo de verdad da
el paso que le falta: ahora se mide lo que tarda en responder y cuántos metros se pasa. Lo demás se exige igual o más.

## La música
`musica.js` elige la pieza con lo que ya recibe `so.ambiente()`; `nosala.js` solo dice en qué parte estamos (`so.musica('orilla')`, `so.musica(null)` en los menús). Con `viene`, la pieza siguiente se baja jugando y se abre al cerrar el telón. Los .mp3 van en `nosala/musica/`, que no está en el repositorio: su base es de Suno y falta aclarar la licencia. Sin ellos el juego va igual, callado.

## Créditos
- Soldado: hecho con Meshy, CC BY 4.0. Sus movimientos son de actores: CMU Graphics Lab Motion Capture Database
  (mocap.cs.cmu.edu; creada con fondos de la NSF, EIA-0196217), en la versión BVH de B. Hahne. Uso libre, también comercial, salvo revender
  las capturas. Sujetos 08, 16, 35, 38, 69, 77, 82, 91, 104, 127, 128, 137 y 143.
- Figuras de la noche: andar, CMU; reposo, Quaternius, CC0.
- Tumbarse y arrastrarse (`datos/sigilo`): movimientos base de Mesh2Motion, CC0.
- Hojas, hierba, pasto alto y el soplo del viento que guía: pintados y calculados aquí.
- Agacharse, coger, tirar, sentarse, caer y levantarse: actores de la CMU (sentarse 114_16 y 82_05; levantarse 140_03).
- El cíclope y la mantícora: hechos aquí (`horno/ciclope`, `horno/manticora`). Parten del cuerpo y la cabeza humanos de MPFB /
  MakeHuman, CC0. El andar del cíclope lleva encima el de un actor corpulento (CMU 17_08) y el tanteo, el de la 77_28.
- Luz del amanecer: «dawn», Poly Haven, CC0. three.js: MIT. meshoptimizer: MIT.
- Barco, choza, hoguera, rocas, arena y mar: propios.
