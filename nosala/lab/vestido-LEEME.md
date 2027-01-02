# Rizos y túnica del protagonista

Con el soldado nuevo ya vestido por `R.viste` (prota, sin casco ni coraza), pasar el motor, el soldado y el lector de binarios. Aquí `lee` recibe la ruta desde `nosala/` y devuelve un ArrayBuffer. Cada pieza se puede poner y quitar por separado.

```js
import {peloNuevo} from './lab/pelo-nuevo.js';
import {tunicaNueva} from './lab/tunica-nueva.js';
const pelo = await peloNuevo(M, so, lee, M.movil);
const ropa = await tunicaNueva(M, so, lee, M.movil);
// Después de cada actualización de los huesos
ropa.paso(dt); // segundos
// Antes de volver a vestirlo, cambiar de cuerpo o salir
ropa.quita();
pelo.quita();
```

El pelo sigue la cabeza sin simulación. La túnica conserva el material, las sombras y la humedad de la prenda anterior. Dos muelles mueven el bajo según los muslos. El forro puede asomar al encogerse. Cada archivo contiene los dos niveles. En móvil se monta solo el ligero.

Para repetir el horneado desde la raíz se usa `python nosala/horno/cuerpo/vestido/rizos.py | node nosala/horno/cuerpo/vestido/cuece.mjs`. Son mechones y forro propios sobre el cuerpo y el patrón del juego. El horno usa NumPy, SciPy, Pillow, Three.js r188 (MIT, autores de Three.js) y su simplificador meshoptimizer (MIT, Arseny Kapoulkine). El juego solo lee los binarios. Prueba sin dibujar con `node test/nosala-vestido.test.mjs`.
