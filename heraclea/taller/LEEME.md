# El taller de movimientos de HERACLEA
Pedido por el usuario el 31/12/2026. Cada movimiento es una sala: lo ve, toca una pierna o un brazo, dice qué quiere, y Claude, ChatGPT y Antigravity le dan hasta tres opciones. Cada opción se ve en el cuerpo antes de elegirla. Elegir deja un encargo.

**Verlo con respuestas de mentira:** `node taller.mjs prueba/visor <carpeta vacía> 8797 falsas` y abrir http://127.0.0.1:8797/taller/. El muñeco de palos es solo para probar.
**Probarlo:** `node prueba/prueba.cjs <carpeta de fotos>` (clics de verdad, medio minuto).

| Archivo | Qué hace |
|---|---|
| `index.html`, `taller.css`, `taller.js` | La página: movimientos, visor y conversación |
| `taller.mjs` | Sirve la página y guarda cada sala |
| `opciones.mjs` | Qué se pregunta a las tres IA, y cómo se limpia lo que contestan |

## Meterlo en HERACLEA
```js
import {taller} from './taller/taller.mjs';
const t=taller({visor:'…/visor',salas:'…/salas',pregunta:async(ia,encargo,carpeta)=>texto}); // la misma pregunta que usa la biblioteca
if(await t(req,res))return; // después de comprobar la sesión
```
Sin `pregunta`, lo que diga se guarda y la página avisa de que no contesta nadie.

## Cómo se hablan el visor y la página (postMessage, mismo origen)
Del visor: `taller-lista {movimientos:[{id,titulo,duracion,version}]}` · `taller-mandos {movimiento,mandos:[{clave,nombre,parte,min,max,valor,unidad}]}` · `taller-senal {movimiento,segundo,parte,hueso,x,y,foto}` (foto: dataURL jpeg, menos de 200 KB).
De la página: `taller-ver {movimiento,segundo}` (sin segundo, en marcha) · `taller-probar {movimiento,ajustes}` · `taller-quitar`.

## Una sala por dentro
`sala.json` (mandos y versión) · `entrada/AAAAMMDD-HHMM.md` (lo que dijo en un chat, tal cual) · `turnos/<id>/` (nota, foto, lo que dijo cada IA, opciones y elección) · `ordenes.json` (pedida, haciéndose, para verla, aprobada o descartada).

- Un valor fuera de los límites del mando se queda en el límite, y un mando inventado se tira: los límites los pone quien hizo el movimiento, no la IA.
- Cuatro preguntas por turno: una a cada IA y una para juntar. «Que propongan ellos» se gasta una vez por movimiento y versión.
- Las IA no ven el movimiento en marcha, solo la foto del momento.
- **Las salas son privadas:** nunca a este repositorio, que es público.
