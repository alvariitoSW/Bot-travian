# Relevo 024 · El barco grande — Paso 1 (el barco entero)

**Rama:** `antigravity/barco-entero` (nacida de `main`).  
**Alcance:** solo **Paso 1** (el jugador clavado al timón y el barco entero moviéndose con las olas). El **Paso 2** (abrir los ojos remando y sonido de tormenta) queda parado hasta que revises y apruebes este paso.

## Qué ha cambiado

Antes, al empujar el timón a izquierda o derecha, el capitán caminaba de lado por toda la popa (**1,61 metros** de recorrido lateral), soltaba alternativamente las manos de la madera (hasta **4,4 cm** de separación) y la cámara amortiguaba el 80 % del balanceo, de modo que el horizonte apenas se inclinaba mientras la cubierta parecía deslizarse debajo de ti.

Ahora, en `nosala/capitan-juego.js`, `nosala/capitan.js` y `nosala/cabeceo.js` (sin tocar `capitan-reglas.js` ni ninguna prueba):

1. **Tú, clavado al barco.** El capitán y la cámara quedan fijos en su puesto de popa y solidarios con el casco (`M.nave`). Al meter timón no te desplazas: el barco entero gira y escora suavemente hacia el viraje sobre un muelle amortiguado. Girar la mirada con el dedo o el ratón (`gira`) sigue siendo libre.
2. **Manos pegadas a la vara.** Ninguna mano se separa de la madera durante giros ni olas, ni siquiera en el mayor balanceo; los brazos cargan el esfuerzo y el alcance del hombro se mantiene siempre dentro de la longitud real del brazo (`l1 + l2 = 0,504 m`) para evitar tirones de muñeca.
3. **Horizonte visible y sin sacudidas secas.** Se elimina el temblor seco de cámara al chocar las olas y se amortigua el cabeceo, el balanceo y el empuje lateral del casco para que el horizonte acompañe al barco de forma pesada y suave.

## Vídeo comparativo (15 segundos · mismo tramo, misma semilla)

Dos golpes de timón fuertes (estribor `1,5–4,5 s` y babor `5,5–8,8 s`) seguidos de la ola grande (`8–15 s`), capturados cuadro a cuadro del capítulo real (`CAPITAN`, `capitan-juego.js`):

- **[Ver vídeo comparativo (MP4, 6,3 MB, 15 s)](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/barco-entero/entregas/antigravity-024/barco-antes-y-ahora.mp4)**

## Fotos antes y ahora

### 1. Primer golpe de timón a estribor (`t = 3,0 s`)
![Antes y ahora en el giro a estribor](giro-estribor.jpg)

### 2. Segundo golpe de timón a babor (`t = 7,2 s`)
![Antes y ahora en el giro a babor](giro-babor.jpg)

### 3. Ola grande (`t = 13,2 s` · antes se soltaba la mano derecha)
![Antes y ahora en la ola grande](ola-grande.jpg)

### 4. Encuadre en móvil vertical (`390 × 844`, `t = 7,2 s`)
![Antes y ahora en móvil vertical](movil-babor.jpg)

## Cifras medidas en los 15 segundos (300 cuadros, física a 60 Hz)

| Medida | Antes (`main`) | Ahora (`antigravity/barco-entero`) |
|---|---|---|
| Distancia cabeza → agarre del timón | `0,81785 – 0,85610 m` (**varía 38,25 mm**) | **`0,82807 – 0,82807 m` (varía 0,00 mm)** |
| Distancia cabeza → eje de la vara | `0,80948 – 0,83217 m` (**varía 22,69 mm**) | **`0,82801 – 0,82801 m` (varía 0,00 mm)** |
| Desplazamiento lateral del capitán en popa | **1.608,0 mm** (`1,61 m` de lado a lado) | **0,0 mm** (fijo en `x = −0,52 m`) |
| Hueco máximo de las manos respecto a la vara (`izq / dcha`) | **43,67 mm / 43,67 mm** | **0,00 mm / 0,00 mm** |
| Grados máximos de **proa** (casco / cámara desde neutro) | **12,89°** casco · **5,24°** cámara | **7,52°** casco · **7,35°** cámara |
| Grados máximos de **lado** (casco / cámara) | **5,29°** casco · **1,01°** cámara | **5,73°** casco · **6,23°** cámara |
| Tirón angular máximo en balanceo (sacudida seca) | **199,9 °/s²** | **26,8 °/s²** (−87 %) |
| Giro libre de mirada (`gira(0.35, 0.18)`) | `22,49°` | **`22,44°`** (intacto) |
| Triángulos máximos (límite: 350.000) | `235.150` | **`235.150`** |
| Llamadas de dibujo máximas (límite: 60) | `32` | **`32`** |
| Errores de consola o página | `0` | **`0`** |

## Pruebas pasadas

- `node gobierno/jueces.mjs --rapido` → **`VEREDICTO: APTO · 57 comprobaciones · 504 s`** (incluye `test/nosala-capitan.test.mjs`, `test/nosala-timon.test.mjs`, `test/nosala-tormenta.test.mjs`, `test/nosala-camara.test.mjs`, `test/nosala-portada.test.mjs` y el resto de `test/nosala*.test.mjs`, sin modificar ninguna prueba).
- `nosala/capitan.html?mano` comprobado en Playwright a `t = 6,0 s`: `0` errores (`226.201` triángulos, `30` llamadas).

## Qué queda pendiente o sin probar en aparato real

- **Paso 2** (abrir los ojos remando, tormenta al inicio y marcas para voces) no se ha tocado: queda a la espera de que apruebes este Paso 1.
- La prueba de tacto con el pulgar se ha verificado por código (`paso(dt, m)` idéntico, `capitan-reglas.js` sin cambios) y con encuadre vertical `390 × 844` en Playwright, no con el dedo en un móvil físico real.
- Tampoco se ha medido el rendimiento en el portátil Intel HD 620 real (solo recuento de triángulos y llamadas en SwiftShader).
