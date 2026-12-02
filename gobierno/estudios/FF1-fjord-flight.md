# FF1 · «Fjord Flight», ingeniería inversa (02/12)

Encargo del usuario: estudiar la demo de un familiar de su primo. Sirve a `OBJETIVOS.md`, Músculo: «aspecto cuidado y
coherente; fluido en el móvil» (mapa vivo: cielo, agua, relieve). Solo estudio: no toca el juego.

## Qué es
Un vuelo sin fin en hidroavión por fiordos noruegos al amanecer. Todo está hecho con código: ni imágenes, ni
modelos, ni sonidos. Autor: Prasenjit Nayak (StarKnightt). Hecho con Claude en Claude Code, three.js r187.
Capturas: `capturas-tarea/FF1-demo-*.jpg` (son las del propio repositorio, carpeta `media/`).

**No la pudimos ver en marcha aquí**: exige **WebGPU** y se niega a usar WebGL. En nuestro navegador de pruebas
(render por software) arranca, encuentra la tarjeta «SwiftShader» y se cae al crear los primeros datos
(«Device was destroyed»). La web github.io está bloqueada en esta sesión. En un móvil real: Chrome Android
reciente sí tiene WebGPU; iPhone solo desde iOS 26. Su autor la midió en una RTX 4060 de sobremesa a 93 cuadros/s:
**no está pensada para móvil**.

## Cómo funciona por dentro (en llano)
| Pieza | Cómo lo hace | Peso |
|---|---|---|
| **Terreno** | El fiordo es una fórmula: dado un punto del recorrido, sabe dónde está la orilla, cuánto sube la pared, dónde hay cascada o pueblo. Se construye a trozos de 256 m **en hilos aparte** (web workers), con **3 niveles de detalle** según la distancia; pone en pantalla como mucho un trozo por cuadro para no dar tirones | Alto en CPU al volar; gratis en un mapa quieto |
| **Sombra de los montes** | Al construir cada trozo guarda en cada vértice **«a qué altura está el horizonte mirando hacia el sol»**. Al pintar compara con la altura del sol: la luz baja por las paredes según amanece. **No calcula sombras en cada cuadro** | Casi cero al pintar |
| **Cielo y niebla** | **Una sola función de color** para el cielo, la bruma y el reflejo del agua: lo lejano se funde exactamente con el cielo que tiene detrás. La bruma es más cálida mirando al sol y fría de espaldas, y hay una **bruma baja que se acumula en el valle**, calculada con una fórmula (sin capas) | Barato |
| **Agua** | Espejo plano (se pinta la escena dos veces), franjas de brisa, camino de brillos bajo el sol, espuma al pie de las cascadas, estela del ferri | El espejo duplica el coste: caro en móvil |
| **Montes lejanos** | Dos cordilleras fijas que viajan con la cámara: el horizonte nunca está vacío | Muy barato |
| **Niebla y salpicaduras** | Volúmenes de niebla «trazados» a media resolución y desenfocados | Muy caro |
| **Cámara** | Cinco cámaras y un «director» que corta cada 6–10 s con movimientos lentos | Barato |
| **Imagen** | 4× antialias, resplandor solo en luz real, tono ACES, gradación final. Resolución máx. 2× | Medio-alto |
| **Sonido** | Todo sintetizado (motor con Doppler, viento, cascadas, gaviotas, eco del fiordo) | Bajo |

## Qué nos sirve (por prioridad)
1. **Atmósfera única** (mapa de campaña y batalla). Hoy nuestro mapa usa una bruma de color fijo y un cielo aparte
   (`js/gfx/map3d.js`, C15). Con la misma función para cielo, bruma y agua, y tono cálido hacia el sol, el horizonte
   gana mucho. Coste: unas líneas de sombreador; sin triángulos nuevos. **1 sesión.**
2. **Sombra de montes horneada** (mapa de campaña). Se calcula una vez al cargar: cada ladera sabe si el sol asoma.
   Da relieve a los Alpes, Apeninos y Pirineos sin sombras en tiempo real. Coste de pintado: nulo; al cargar,
   menos de 1 s. **1 sesión.**
3. **Bruma baja en los valles** (batalla al amanecer, mapa de cerca). Fórmula, sin capas. **Media sesión**, junto a la 1.
4. **Brillo del sol en el agua y Fresnel** (mar del mapa). Sin espejo: solo color del cielo según el ángulo y chispas.
   Barato. **Media sesión.** El espejo real, no: duplica el coste.
5. **Montes lejanos que viajan con la cámara** (batalla): fondo de cordilleras en vez de horizonte vacío. **Media sesión.**
6. **Mundo hecho con código** (casas, iglesia, barco con piezas sencillas y fusionadas): idea útil para aldeas lejanas;
   ya lo hacemos en parte (`tribusMallas`).

**No nos sirven**: WebGPU (dejaría fuera muchos móviles e iPhone anteriores a iOS 26), niebla trazada, espejo de agua,
4× antialias con resplandor, terreno infinito por hilos.

## Prueba pequeña
`gobierno/estudios/ff1/prueba.html` (fuera del juego; usa nuestro three.js 0.170 en WebGL). Reescribe las ideas 1–4
con botones para encenderlas y apagarlas. Capturas `FF1-prueba-{v,h}-{si,no}.jpg`. Con todo encendido, en el render por
software de aquí: ~30 cuadros/s frente a ~53 apagado (390×844). La mayor parte del coste es el agua con brillos;
la atmósfera y la sombra apenas pesan. En un móvil real con tarjeta irá mejor, pero hay que medirlo.

## Licencia
**MIT** (todo el repositorio; el «kit» `src/lib/` también MIT, Prasenjit Nayak). Es libre: se puede copiar y adaptar
código **citando al autor y conservando el aviso de licencia**. Pero su código es WebGPU/TSL (r187) y el nuestro es
WebGL 0.170: **copiar no sirve tal cual**; hay que reescribir la idea, como hace la prueba. Arte: no hay archivos de arte,
todo sale de fórmulas. Crédito propuesto si usamos sus ideas: «Ideas de cielo, bruma y sombra de montes inspiradas en
*Fjord Flight* de Prasenjit Nayak (StarKnightt), MIT». Las fotos de referencia de su repositorio no se tocan.

## Propuesta
**P-FF1**: tarea del Departamento de Arte de Mapas, «Cielo y luz del mapa» (ideas 1+2+3+4), ~2 sesiones, juez de aspecto
y medida en el móvil del usuario. Es nueva: va a «Después de la 1.0» salvo que el usuario la meta sacando otra.

Fuentes: repositorio github.com/starknightt/fjord-flight (README, `docs/ARCHITECTURE.md`, `src/lib/README.md`,
`src/lib/atmosphere.js`, `src/fjord/stream.js`, `src/fjord/chunk-builder.js`, `src/fjord/post.js`), leído el 02/12.
