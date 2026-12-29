# Nosala

Juego de supervivencia en una isla, 325 a. C. (nombre y punto de partida: Arriano, *Indica* 31). Etapa 1: medir el portátil y andar por la playa.

| Archivo | Qué hace |
|---|---|
| `terreno.js` | Altura de la playa y niveles de la marea. Sin pantalla |
| `andar.js` | Obstáculos, pasos sin patinar, agua y cámara. Sin pantalla |
| `motor.js`, `texturas.js`, `datos.js` | Dibujo ligero: arena mojada, mar, cielo, soldado, figuras y hoguera |
| `juego.js`, `index.html` | La página: mide y, si llega, deja andar |
| `datos/` | Lo horneado: mallas aligeradas, movimientos, capa y texturas |
| `horno/` | Cómo se hornea desde las escenas de las fotos |
| `empaqueta.mjs` | Junta todo en una página que se puede compartir |

Usa three.js r188 (la batalla sigue con la suya, 0.170). La página pesa unos 7 MB.

## Créditos
- Soldado: hecho con Meshy, CC BY 4.0. Movimientos de andar y correr: CMU Graphics Lab Motion Capture Database.
  Reposo y brazos al correr: Quaternius, CC0.
- Luz del amanecer: «dawn», Poly Haven, CC0. three.js: MIT. meshoptimizer: MIT.
- Barco, choza, hoguera, rocas, arena y mar: propios.
