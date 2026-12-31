# Los vídeos por departamento
Pedido por el usuario el 31/12/2026: ver cada vídeo en su departamento, preguntar a quien lo hizo en qué se basó y pedirle un cambio concreto.

**Verlo:** `node videos.mjs <carpetas de obras, con comas> <carpeta privada> 8798 falsas` y abrir http://127.0.0.1:8798/videos/ (con `falsas` contestan respuestas de mentira).
**Probarlo:** `node prueba/prueba.cjs <carpeta de obras, ruta completa> <carpeta de fotos> [carpeta con organizacion.json]`

## Meterlo en HERACLEA
```js
import {videos} from './videos/videos.mjs';
const v=videos({obras:[...],privado:'…/videos-privado',pregunta:async(ia,encargo,carpeta)=>texto}); // la misma pregunta de la biblioteca
if(await v(q,r))return; // después de comprobar la sesión
```
- Una obra es la misma carpeta que usa la biblioteca, con `ficha.json`. El departamento sale de la ficha. Lo descartado se esconde.
- `HOJA.md`, dentro de cada obra, la escribe quien la hizo: de dónde sale, qué se descartó, notas, qué sigue flojo y qué se puede cambiar. Quien contesta solo puede usar eso; si no está, dice «No lo sé».
- «Preguntar al equipo»: a quien se marque; por defecto, Claude en una obra y las tres en un departamento. Las respuestas van en `respuesta.md`, `respuesta-codex.md` y `respuesta-antigravity.md`. Ministerios y skills: `../departamentos/LEEME.md`. «Pedir este cambio»: no gasta nada, deja un encargo.
- Cada nota es una carpeta en la privada: `<obra>/<id>/nota.json` (texto tal cual, segundo), `foto.jpg`, `respuesta.md` y, si es un encargo o se pasa al equipo, `pedido.json` {clase, estado, dice}. Estados: pedida, haciéndose, para verla, aprobada, descartada. Quien hace el cambio escribe ahí el estado y lo que quiera decir, y la página lo enseña.
- **La carpeta privada nunca va a este repositorio, que es público.**
