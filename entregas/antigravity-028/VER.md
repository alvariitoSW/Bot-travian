# Relevo 028 · El muerto de guardia: que el pinchazo pinche

**Rama:** `antigravity/guardia-muerto-3` (continúa sobre la entrega de la 026).  
**Alcance:** solo el golpe de estocada (`te_pincha`) en `nosala/lid-rival.js` y `nosala/lid-vivo.js`. El resto de los golpes, la ropa, la cara y los hombres vivos en cualquier otro movimiento no cambian. El paso 2 (combate encadenado) sigue parado hasta que tú lo revises.

## Qué se veía mal y qué se ha arreglado
En la versión anterior (`026`), al preparar y lanzar la estocada la espada se levantaba hacia el cielo (llegaba a **88°** de desvío al salir y **56°** con el brazo ya estirado, con la mano demasiado pegada a la cara). El motivo era doble: la mano seguía sujetando la empuñadura en agarre recto de corte (a ~90° del antebrazo) y la trayectoria tiraba de la mano hacia el centro, contra el escudo y el pecho.

Ahora, durante la estocada:
1. **Agarre de estocada sin forzar la muñeca:** la mano rota la empuñadura en diagonal dentro de la palma (pomo en el talón de la mano) y el codo baja por detrás de la mano, manteniendo la muñeca dentro de su tope anatómico (**máximo 18,0° de lado**, por debajo del límite de 20°).
2. **Punta directa al pecho en todo el tramo:** desde que el brazo empieza a salir hasta que alcanza y empieza a recoger (`t = 0,77 s` a `t = 1,70 s`), la hoja queda alineada con el brazo y **siempre por debajo de 15° de desvío** respecto al pecho del rival (máximo **13,5°** al cargar; **1,9°** al lanzarse y **2,7°** en el momento de máxima extensión).
3. **Tres tiempos claros:** recoge con codo bajo, estira empujando con el pie atrasado y la cadera, y vuelve limpio a la guardia.

## Vídeo (antes y ahora, normal y a cámara lenta `0,25×`)
- **Descargar / ver vídeo completo (`21 s`, `2,1 MB`):** [te-pincha-antes-y-ahora.mp4](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/guardia-muerto-3/entregas/antigravity-028/te-pincha-antes-y-ahora.mp4)  
  Orden dentro del vídeo: primero la versión `026` (de lado `1×` y `0,25×`, desde los ojos `1×` y `0,25×`) y después la versión `028` en el mismo orden.

## Fotos comparativas

### 1. De lado: lanzándose y con el brazo estirado (antes vs ahora)
![Comparativa lateral lanzándose y estirado](./01-estocada-lado-antes-ahora.jpg)

### 2. Desde los ojos del rival en el impacto (antes vs ahora)
![Comparativa desde los ojos del rival](./02-estocada-ojos-antes-ahora.jpg)

### 3. Los tres tiempos de la estocada nueva (recoge, estira, vuelve)
![Tres tiempos de la estocada](./03-tres-tiempos.jpg)

## Medición cuadro a cuadro (`te_pincha`, 30 Hz)
Ángulo entre la hoja y la línea recta al pecho del rival (`hoja-pecho`), comparación antes (`026`) vs ahora (`028`), junto con el ángulo entre la hoja y el antebrazo y la desviación lateral de la muñeca:

| Tiempo (`s`) | Fase (`u`) | Antes 026 (`hoja-pecho`) | Ahora 028 (`hoja-pecho`) | Antes (`hoja-antebrazo`) | Ahora (`hoja-antebrazo`) | Muñeca lado (ahora) |
|---:|---:|---:|---:|---:|---:|---:|
| 0,77 | -0,63 | 67,1° | 12,8° | 48,5° | 7,8° | 17,8° |
| 0,80 | -0,60 | 66,3° | 10,4° | 48,5° | 9,5° | 13,8° |
| 0,83 | -0,56 | 65,7° | 7,7° | 48,5° | 9,6° | 9,9° |
| 0,87 | -0,53 | 65,2° | 11,1° | 48,5° | 14,7° | 9,4° |
| 0,90 | -0,50 | 64,4° | 8,3° | 48,6° | 15,7° | 10,7° |
| 0,93 | -0,46 | 62,6° | 8,0° | 48,8° | 14,1° | 12,3° |
| 0,97 | -0,43 | 59,2° | 7,5° | 49,1° | 13,2° | 13,3° |
| 1,00 | -0,40 | 52,8° | 11,1° | 49,4° | 12,8° | 14,3° |
| 1,03 | -0,36 | 43,4° | 12,9° | 49,5° | 11,4° | 15,3° |
| 1,07 | -0,33 | 33,3° | 13,5° | 49,0° | 9,3° | 15,3° |
| 1,10 | -0,30 | 38,7° | 12,8° | 49,7° | 10,7° | 14,8° |
| 1,13 | -0,26 | 52,0° | 12,2° | 56,5° | 14,2° | 12,3° |
| 1,17 | -0,23 | 52,3° | 3,7° | 57,5° | 33,2° | 6,8° |
| 1,20 | -0,20 | 22,4° | 2,9° | 49,0° | 39,3° | 12,9° |
| 1,23 | -0,16 | 15,8° | 12,5° | 57,2° | 17,8° | 1,3° |
| 1,27 | -0,13 | 11,0° | 5,2° | 50,9° | 22,1° | 2,1° |
| 1,30 | -0,10 | 88,0° | 1,9° | 51,4° | 8,9° | 17,3° |
| 1,33 | -0,06 | 61,3° | 2,5° | 51,7° | 22,4° | 4,0° |
| 1,37 | -0,03 | 61,6° | 2,6° | 52,0° | 18,2° | 8,3° |
| **1,40** | **0,00** | **56,0°** | **2,7°** | **50,4°** | **16,5°** | **9,9°** |
| 1,43 | 0,04 | 64,4° | 2,9° | 51,8° | 17,9° | 8,6° |
| 1,47 | 0,07 | 69,1° | 2,4° | 50,0° | 17,1° | 9,3° |
| 1,50 | 0,10 | 70,7° | 1,0° | 48,4° | 9,2° | 17,3° |
| 1,53 | 0,14 | 72,9° | 2,0° | 48,6° | 12,1° | 14,5° |
| 1,57 | 0,17 | 66,2° | 4,3° | 50,4° | 13,4° | 15,6° |
| 1,60 | 0,20 | 48,2° | 6,7° | 49,8° | 7,5° | 17,8° |
| 1,63 | 0,24 | 44,2° | 9,1° | 49,1° | 14,8° | 17,8° |
| 1,67 | 0,27 | 48,7° | 11,3° | 49,2° | 19,1° | 17,8° |
| 1,70 | 0,30 | 52,5° | 13,1° | 49,3° | 20,5° | 17,8° |

## Comprobaciones pasadas (sin tocar ninguna prueba)
- `audita-guardia.cjs --strict`: **0 cruces (`totalCruces5mm: 0`, `peorPenMm: 0`)**, **0 rozaduras de falda/escudo**, muñeca dentro de tope en los 13 movimientos (`lado <= 18,0°`, `ext <= 18,6°`, `flex <= 1,6°`), `58.952` triángulos.
- Pruebas automáticas de `nosala/` (`nosala-guardia`, `nosala-lid`, `nosala-filo`, `nosala-atraviesa`, `nosala-manos`, `nosala-fuerza`): **todas en verde** sin modificar ninguna prueba.
- `node gobierno/jueces.mjs --rapido`: **`VEREDICTO: APTO · 57 comprobaciones · 499 s`**.
