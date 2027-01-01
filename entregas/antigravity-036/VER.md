# El primer gigante — segunda vuelta: calle pulida, pierna abierta y subida con ritmo (036)

Esta entrega continúa sobre la `025` en la misma rama (`antigravity/gigante`), sin tocar el recorrido ni las escalas (`RUTA` y `ESC` intactas para el trabajo de Claude del lunes 4).

## Qué ha cambiado respecto a la 025

1. **La calle, otra vuelta (telas, luz y vida):**
   - **Remiendo visible en la cortina turquesa del mirador (`telas`):** se ha recolocado al centro visible del paño con malla más fina y a dos caras para que siga los pliegues sin esconderse ni cortarse; también se han reforzado los pliegues y el bajo deshilachado.
   - **Humo, gallinas, cuenco y rebote de luz (`calle`, `dedos`, `cintura`):** humo del horno en hilillos más limpios y estilizados (menos nube borrosa delante del arco), rebote cálido más natural en las fachadas en sombra sin perder el sol dorado de tarde, y gallinas y cuenco girando mejor situados junto a la franja soleada.
2. **Menos palos y más pierna a la vista (`andamio`, `rodilla`):**
   - Se han quitado el pie derecho central, las ocho riostras en aspa que tapaban la vista, los dos postes interiores pegados a la piedra, los paños opacos laterales y el palo suelto de 23 metros que bajaba hasta la playa, sustituyéndolos por tornapuntas cortas clavadas en la piedra de la pierna.
   - La piedra del gigante incorpora **juntas de sillar ciclópeo**, **marcas finas de cincel** al acercarse y **musgo verde oliva** en las zonas en sombra y juntas húmedas (respetando limpias las losas pisadas de la calle).
3. **Otro ritmo al trepar (`escala`):**
   - Mezcla de **cinco tomas reales de escalera de la base CMU** (`13_33`, `13_34`, `14_33`, `14_35` y `143_37`) distintas según el tramo y el cansancio acumulado al subir la pierna.
   - **Cansancio real progresivo:** más ágil abajo (`~11,5 s` en el pie) y más lento y pesado arriba (`~17,7 s` en el faldón), con breves **pausas para tomar aire** en peldaños enteros y **cambios de mano al larguero lateral** manteniendo manos y pies clavados a la madera (`0,00 cm` de deslizamiento en las pruebas).

## Comparativas «antes (025) y ahora (036)»

### 1. Andamio y rodilla — menos palos, pierna abierta, sillares, cincel y musgo
![Andamio y rodilla antes y ahora](./01-andamio-y-rodilla-antes-y-ahora.jpg)

### 2. Telas del mirador y calle — remiendo turquesa visible y luz/vida pulidas
![Telas y calle antes y ahora](./02-telas-y-calle-antes-y-ahora.jpg)

### 3. Los dedos y la cintura — humo más limpio y piedra labrada
![Dedos y cintura antes y ahora](./03-dedos-y-cintura-antes-y-ahora.jpg)

## Vídeo comparativo (calle + pierna abierta y subida cansada)

- **Ver / descargar vídeo (18,8 s · 4,5 MB · MP4):** [gigante-036-antes-y-ahora.mp4](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/gigante/entregas/antigravity-036/gigante-036-antes-y-ahora.mp4)

## Qué sigue flojo o pendiente (revisión honesta)

- **Musgo en las zonas muy soleadas:** como la tarde da de lleno en la cara delantera de la pierna, el musgo es más discreto al sol directo y se concentra sobre todo en los huecos en sombra (como la parte baja de la rodilla y las juntas profundas), tal como pedía «donde no da el sol».
- **Recorrido y escalas:** quitar escalas o pasar por el balcón de la cara no se ha tocado porque corresponde a Claude a partir del lunes 4.
- **No probado en móvil físico real:** las pruebas y grabaciones se han hecho en navegador controlado en Linux.

## Peso y comprobaciones

- **Peso en todas las vistas:** entre `241k` y `299k` triángulos (tope `350k`) y entre `35` y `48` dibujos (tope `60`).
- **Pruebas automáticas:** `test/nosala-gigante*.mjs` (`34 / 34` en verde, incluidas `106` comprobaciones de escala con `0,00 cm` de deslizamiento) y recorrido completo del robot sin fallos ni atascos.
