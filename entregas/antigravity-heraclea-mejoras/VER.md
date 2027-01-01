# Mejoras completas de HERACLEA (Bloques 1 a 4)

Se han aplicado las cuatro mejoras aprobadas en una sola HERACLEA (`heraclea/oficina`, sobre `claude/project-thread-0648gb`), compatibles con la cola compartida y el tope de cinco revisiones diarias:

1. **Red de seguridad (Bloque 3):** control automático del límite de 512 archivos en `junta.sh` (avisa al pasar de 470 y bloquea por encima de 512), comprobador SHA-256 de las piezas compartidas del soldado (`piel.bin`, `ropa.bin`, `indice.json`) y listado en seco de archivos antiguos sin borrar nada, más datos de ensayo exclusivos en `prueba/datos-prueba/` que nunca se copian a la web.
2. **Repaso del día y barra viva móvil (Bloque 1):** una línea superior con el estado real del día (*«X listas para revisar · Y en marcha»*) y vista móvil deslizable «Repaso del día» con tope de 5 tarjetas, voz en español (`es-ES`) y botones de un toque (*Me vale / Pedir cambio / Luego*).
3. **Filtro por proyecto y directores (Bloque 2):** filtro limpio por proyecto (*Todos / Nosala / HERACLEA / otros*) en «Tus pedidos» y en «El mapa de HERACLEA», y tableros de director activos también para **La isla** (Ictino), **La lucha** (Tideo), **Monstruos** (Polifemo) y **Sonido** (Terpandro) junto a Movimientos (Pericles).
4. **Las 6 salas diferenciadas, trabajadores vivos y faroles (Bloque 4):** cada sala se distingue a simple vista sin carteles (La caída, La isla, La lucha, Los monstruos, La historia y Presidencia), 10 perfiles de trabajadores griegos con ropa y posturas variadas, y faroles cálidos en las puertas del vestíbulo cuando una sala espera revisión hoy.

**Qué falta comprobar:** no se ha medido en un móvil Xiaomi físico ni con la voz hablada real en teléfono; las comprobaciones de pantalla se han hecho en Chromium con SwiftShader a 1280×720 y móvil táctil 390×740.

## Fotos antes y ahora

![Las salas antes y ahora](01-salas-antes-y-ahora.jpg)

![Móvil: barra viva, Repaso del día, filtros y director](02-movil-repaso-y-filtros.jpg)

![Trabajadores vivos diferenciados](03-trabajadores-vivos.jpg)

## Vídeo de recorrido

[Ver el vídeo de las mejoras (MP4)](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/heraclea-mejoras/entregas/antigravity-heraclea-mejoras/heraclea-mejoras.mp4)

## Medidas comprobadas (antes vs ahora)

| Medida | Antes | Ahora | Presupuesto |
|---|---:|---:|---|
| Archivos empaquetados (`junta.sh`) | 190 | 190 (+0) | < 512 |
| Peso total empaquetado | 96,70 MiB | 96,74 MiB (+37 KB) | ≤ +12 MB |
| La caída (llamadas / triángulos) | 126 / 239.889 | 131 (+4,0 %) / 241.613 | ≤ +15 % / < 350.000 |
| La isla (llamadas / triángulos) | 91 / 178.563 | 94 (+3,3 %) / 178.867 | ≤ +15 % / < 350.000 |
| La lucha (llamadas / triángulos) | 89 / 182.186 | 90 (+1,1 %) / 182.658 | ≤ +15 % / < 350.000 |
| Los monstruos (llamadas / triángulos) | 38 / 21.796 | 35 (-7,9 %) / 24.506 | ≤ +15 % / < 350.000 |
| La historia (llamadas / triángulos) | 89 / 102.237 | 97 (+9,0 %) / 105.529 | ≤ +15 % / < 350.000 |
| Presidencia (llamadas / triángulos) | 74 / 86.112 | 72 (-2,7 %) / 89.072 | ≤ +15 % / < 350.000 |

## Pruebas pasadas

- `node gobierno/jueces.mjs --rapido`: **VEREDICTO: APTO** (41 comprobaciones, 0 fallos).
- Comprobador del soldado compartido (`comprueba-compartido.mjs --contra` salida de `junta.sh`): **APTO** (SHA-256 idéntico de `indice.json`, `piel.bin` y `ropa.bin`; sin copias divergentes).
- Pruebas de oficina (`solo.mjs`, `bandeja.cjs`, `director.cjs`, `informes.cjs`, `pedidos.cjs`, `suena.cjs`) y verificación móvil/bloques (`#res-dia`, Repaso del día con tope 5, 390 px sin desbordes, filtro por proyecto y directores nuevos): **todas pasadas (0 errores de página)**.

