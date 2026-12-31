# La biblioteca de HERACLEA
Primera habitación de la ciudad (El usuario, 30/12/2026): vídeos, imágenes, páginas de Claude y libros, colgados en una sala por la que se anda, para comentarlos con Claude, ChatGPT y Antigravity sin buscar en ningún chat.

**Verla:** `node servidor.mjs <carpetas de obras, con comas> <carpeta de conversaciones>` y abrir http://127.0.0.1:8796/biblioteca/
**Rehacer la página** (`junto/`): `sh empaqueta.sh <carpeta con three 0.188 y esbuild en node_modules>`

| Archivo | Qué hace |
|---|---|
| `sala.js` | Piedra, luz ya cocida, cielo, agua; por dónde se puede andar; los sitios donde se cuelga algo |
| `gente.js` | Tú y los tres agentes. Cuerpo, andar y ropa salen de `nosala/`: aquí no se copian |
| `obras.js` | Marcos, placas, atriles; dónde cae un punto señalado |
| `biblioteca.js` | Cámara, mandos, hablar, señalar, globos, conclusión |
| `servidor.mjs` | Sirve la sala y guarda las conversaciones |
| `mesa.mjs` | Las tres opinan sin leerse, se contestan y una cierra |
| `libro.mjs`, `libros/` | Libros que se leen y que los agentes consultan (`para`: en qué departamentos) |
| `horno/` | La sala y su luz, con Blender: `sala3d.py 56 2048`, `aligera.mjs`, `luz.py` |

## Meterla en HERACLEA
```js
import {biblioteca} from './biblioteca/servidor.mjs';
const b=biblioteca({obras:[...],mesa:'…/mesa',pregunta:async(ia,encargo,carpeta)=>texto});
if(await b(req,res))return; // antes de las demás rutas, después de comprobar la sesión
```
- `ia` es `claude`, `codex` o `antigravity`. Sin `pregunta`, lo que diga el usuario se guarda y la sala lo dice: no se inventa ninguna respuesta.
- Necesita la carpeta `nosala/` del repositorio al lado, o su ruta en `nosala`.
- Una obra es una carpeta con `ficha.json`, `portada.jpg` y `f1.jpg`…, como en `nosala-videos/`. Con `tipo: "pagina"`, `archivo` es el HTML copiado: claude.ai no deja incrustar los suyos. Lo nuevo se cuelga solo.
- Cada conversación es una carpeta: `nota.json`, `foto.jpg`, `1-claude.md`…, `2-claude.md`…, `conclusion.md`, `decision.json`. Se retoma donde se quedó.
- El servidor no pide contraseña: la pone HERACLEA. Suelto, solo escucha en el propio ordenador.
- El micrófono del navegador va en Chrome y Edge, y solo con https o en el propio ordenador. En Firefox, la tecla Windows y la H.

**Aquí no va** nada privado: ni obras, ni conversaciones, ni finales de la historia. El repositorio es público.
