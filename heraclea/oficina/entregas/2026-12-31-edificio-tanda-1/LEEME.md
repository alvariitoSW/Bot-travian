# 005 · El edificio y la sala de la isla (Tanda 1 · 31/12/2026)

## Los cuatro cambios
1. **Fachada y plaza con piedra desgastada y vida de puerto (`sala.js`, `ambiente.js`):** sombreado de piedra caliza cálida con grano triplanar (reutilizando `muro.webp` y `suelo.webp`, 0 KB extra en texturas), sombra al pie de muros y muelle, braseros de bronce, norays con cabo, bancos exteriores, ánforas y macetones con olivo fuera del paso de `ocupa()`.
2. **Puerta principal abierta al vestíbulo (`sala.js`):** se recorta el muro de contención interior de `M.fuera.alto` que tapaba el vano en `z = 3.6`, dejando ver desde la plaza la alfombra turquesa, la rosa de los vientos, las lámparas y el fondo del vestíbulo.
3. **Templete portuario para el barco (`ambiente.js`, `oficina.js`):** sustituye el tablón moderno de madera sobre dos patas por un templete clásico con grada de mármol, columnas con basa y capitel, marco de bronce, frontón con teja y ánforas al pie.
4. **Sala de la isla más viva y ligera (`ambiente.js`, `maqueta.js`, `oficina.js`):** rosa de los vientos en el suelo en torno a la maqueta, bandeja marina bajo el relieve 3D, cuatro lámparas de bronce colgadas, cartas náuticas enmarcadas, pedestales de estudio, mesas con rollos de papiro y ánforas en los márgenes no andables (`|u| > 2.9`). Sin añadir personas que no trabajen y sin tocar la sala de la caída. Además, se quita el pase redundante de sombras y se recortan fuera de cámara los trabajadores de esta sala.

## Comprobado
- `sh junta.sh`: la salida pasa de `58.007.265` B a `58.017.658` B (**+10,1 KB**, límite 3 MB).
- `node prueba/toca.cjs <salida> 1` y `2`: **solo falla `404 /directorio.json`** (todo lo demás `bien`).
- Triángulos máximos medidos a 390 × 780 (`ERRS=0`):
  - `1-vista`: 231.413 · `2-plaza`: 219.257 · `2b-barco`: 135.340 · `2c-barco-cerca`: 146.775 · `3-hall`: 207.174 · `5-isla`: **347.488** (antes 597.592) · `5b-maqueta`: 346.280 · `8-fotos`: 176.188 (pico **347.488 ≤ 550.000**).
- Capturas 390 × 780 de `antes/`, `ahora/`, comparativas `…-antes-y-ahora.jpg` y paseo `paseo.mp4`.
- **No se ha tocado:** `mesa.js`, `estado.json`, la sala de la caída, ni `main`.
- **Sin comprobar:** en un móvil físico real (solo Playwright/Chromium a 390 × 780 en la nube).
