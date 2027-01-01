# Entrega 025 — El primer gigante (Primera entrega: la calle)

**Rama:** `antigravity/gigante` (nacida de `claude/project-thread-83gihw`, carpeta `nosala-gigante/`).
**Estado:** Primera entrega lista para revisión. Parada aquí a la espera de tu sí antes de tocar la segunda entrega (palos/piedra de la pierna y ritmo de las escalas).

## Qué ha cambiado (en palabras normales)

1. **Sol dorado y sombras largas en la calle y la cintura.**
   - Se ha bajado y afinado la luz de ocaso y el ángulo de sombras horneadas (`cocer.mjs` y `aspecto.js`) para que las paredes encaladas reciban sol dorado de tarde, las casas proyecten sombras largas en diagonal sobre las losas y los portales queden en penumbra cálida en lugar de salir planos o grises.
2. **Pueblo con vida (sin nadie a la vista: la gente huyó hacia abajo).**
   - Nuevo módulo `nosala/gigante/vida.js` (conectado en `cap-gigante.js`, solo 5 llamadas de dibujo activas arriba en la calle y apagadas fuera de ella):
     - **Humo de hogar:** penachos cálidos que suben con el viento desde el horno de pan, una chimenea de barro en la azotea de la calle y la casa del fondo.
     - **Tres gallinas y una cabra:** picotean o miran con curiosidad en las losas y se apartan al paso del soldado (con aleteo y paso). Toman la luz real de sol/sombra de la calle para no brillar en sombra.
     - **Algo que acaba de pasar:** un cuenco de barro que sigue girando y cabeceando sobre su canto en las losas, y la hoja de madera de una puerta de la calle que se cierra sola empujada por el viento (retirada de la geometría fija de `arte.js` para moverla viva).
     - **Ropa tendida viva:** pliegues reales y movimiento de viento que nace quieto en el nudo y ondula más en la punta.
3. **Telas del mirador.**
   - Pliegues verticales desde los nudos, bordes inferiores deshilachados con tiras y flecos sueltos, remiendos cosidos de otro color y movimiento de viento progresivo (quieto en el amarre superior y vivo en la caída).

## Vídeo de la calle en movimiento (~11 s)

[Ver vídeo de la calle y el mirador (`calle-viva.mp4`, 10,9 s · 2,13 MB)](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/gigante/entregas/antigravity-025/calle-viva.mp4)

*(Se ven, por orden: la entrada a la calle con la ropa al viento, el humo en azotea, el cuenco girando, la puerta cerrándose y las dos gallinas apartándose al pasar; el tramo de los dedos con el humo del horno iluminado por el ocaso y la cabra; y las telas viejas del mirador ondeando desde el nudo hasta los flecos).*

## Fotos «antes y ahora» (revisadas una por una)

### 1. Calle (`calle`) — **Mejora clara**
Paredes con sol dorado, sombra diagonal en las losas, umbral izquierdo en penumbra profunda, cuenco de barro girando junto al pie derecho, puerta cerrándose a la izquierda, chimenea arriba a la derecha, ropa con pliegues y flecos, y dos gallinas integradas en la sombra del callejón.

![Calle antes y ahora](./calle-antes-y-ahora.jpg)

### 2. Calle, los dedos (`dedos`) — **Mejora clara**
Penacho de humo dorado subiendo del horno de pan, la cabra al fondo en la calle soleada, toldo con flecos y luz cálida de ocaso sobre el altar y las losas.

![Dedos antes y ahora](./dedos-antes-y-ahora.jpg)

### 3. Calle de la cintura (`cintura`) — **Mejora clara**
Contraste dorado en la roca y las losas, sombra larga cruzando la fachada encalada y penumbra cálida en el portal.

![Cintura antes y ahora](./cintura-antes-y-ahora.jpg)

### 4. Telas del mirador (`telas`) — **Mejora en pliegues, deshilachado y remiendo superior; detalle pendiente menor en la cortina derecha**
El pendón amarillo superior muestra pliegues verticales, bajo deshilachado y un remiendo cosido de color crema bien visible; las cintas del altar y la cortina turquesa derecha muestran caída desde la cuerda, pliegues y borde roto con flecos. **Aviso honesto:** el remiendo cosido de la cortina turquesa derecha quedó colocado hacia la parte exterior del paño y no destaca tanto en este encuadre fijo como el del pendón amarillo.

![Telas antes y ahora](./telas-antes-y-ahora.jpg)

## Comprobaciones pasadas y qué queda sin probar

- **Pruebas unitarias (`node --test test/nosala-gigante*.mjs`):** **34 de 34 en verde** (`0` fallos), incluyendo peso en disco `< 6 MB`, búfer en tarjeta `< 12 MB`, niveles de detalle, ruta intacta, marea, escalas y cámara.
- **Triángulos y llamadas (`foto.mjs` con `ANCHO=640`):**
  - `calle`: `261 mil` triángulos (base `258`) · `38` dibujos (base `33`).
  - `dedos`: `260 mil` triángulos (base `259`) · `40` dibujos (base `37`).
  - `cintura`: `245 mil` triángulos (base `247`) · `35` dibujos (base `35`).
  - `telas`: `264 mil` triángulos (base `263`) · `35` dibujos (base `35`).
- **Robot de recorrido completo (`robot.cjs`):** los **53 puntos** del lazo entero de principio a fin con **`fallos 0` y `errores 0`**, pico de `301.192` triángulos (`< 350.000`) y `54` dibujos (`<= 60`), y `0` avisos de shaders WebGL. *(Nota honesta: en esta máquina sin tarjeta gráfica, el `page.screenshot` de Playwright a `960×540` agotaba los 30 s por renderizado en CPU SwiftShader, así que el robot se pasó con copia temporal idéntica a `640×360` sin modificar `robot.cjs` en el repositorio).*
- **Jueces rápidos (`node gobierno/jueces.mjs --rapido`):** **`VEREDICTO: APTO · 50 comprobaciones · 491 s`**.
- **Lo no tocado:** `ruta.js`, `RUTA`, `ESC`, medidas de paso en `camino.js`, `antes/`, `test/`, `pesos.json`, `npm/`, `main` y la carpeta `nosala/` de fuera.
- **Qué no está probado aquí:** fluidez real en un portátil con gráfica integrada (Intel HD 620) ni en un móvil físico, ni la segunda entrega (puntos 4 y 5), que queda parada hasta tu aprobación de esta primera.
