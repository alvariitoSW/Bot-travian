# El muerto de guardia · Paso 1 (entrega 026)

Se han corregido los cinco fallos señalados y la falda atravesando el escudo: ahora los 13 movimientos dan **0 cruces mayores de 5 mm** (antes 37 cuadros, hasta 77,3 mm), la falda deja de salir por la cara delantera del escudo (**0 cuadros** frente a 556 en total, 108/121 en guardia), la muñeca derecha queda dentro de límites humanos (**18,0°** de lado frente a 42,4° antes), la estocada sale desde el pie de atrás y la cadera, y los ojos muertos sin brillo miran con iris legible y gestos distintos al acechar, golpear y encajar.

Lo que sigue siendo más flojo: en la estocada con el tope de 20° de muñeca la hoja queda ligeramente elevada (~25° sobre la horizontal) para no forzar la articulación, y falta validar las animaciones en pantalla de móvil real y a 60 Hz en directo (todas las medidas de esta entrega están hechas en Chromium sin pantalla).

## Vídeo (antes y después desde la misma cámara + pelea entera desde los ojos)

- MP4 (2,0 MB, 960×540, H.264): [guardia-paso1.mp4](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/guardia-muerto-3/entregas/antigravity-026/guardia-paso1.mp4)
  - Primera parte (`0,0–9,3 s`): **Antes | Ahora** lado a lado desde la misma cámara en `en_guardia`, `anda` y `te_pincha`.
  - Segunda parte (`9,3–19,4 s`): pelea completa desde los ojos contra el muerto de guardia hasta derribarlo.

## Cruces medidos a 30 Hz en los 13 movimientos

Medido con `nosala/horno/lid/audita-guardia.cjs --strict` sobre los 13 movimientos de `sala-guardia.html` (mano derecha, antebrazo derecho y hoja contra cara, tronco, muslos y escudo; además de falda contra la cara delantera del escudo y ángulos de muñeca derecha). Triángulos totales: **58.952** (antes 58.960; límite 350.000).

| Movimiento | Cruces > 5 mm (antes → ahora) | Peor penetración (antes → ahora) | Falda en escudo (antes → ahora) | Muñeca ext/flex/lado ahora |
| --- | ---: | ---: | ---: | :---: |
| `en_guardia` | 0 → **0** | 0,0 → **0,0 mm** | 108/121 (163,2 mm) → **0** | 0° / 0° / 18,0° |
| `anda` | 0 → **0** | 0,0 → **0,0 mm** | 86/109 (224,9 mm) → **0** | 0° / 0° / 18,0° |
| `te_pega` | 0 → **0** | 0,0 → **0,0 mm** | 54/83 (142,5 mm) → **0** | 0° / 0° / 18,0° |
| `te_pega_alto` | 0 → **0** | 0,0 → **0,0 mm** | 48/83 (144,5 mm) → **0** | 0° / 0° / 18,0° |
| `te_pincha` | 0 → **0** | 0,0 → **0,0 mm** | 45/83 (137,8 mm) → **0** | 0° / 0° / 18,0° |
| `se_echa` | 5 → **0** | 46,2 → **0,0 mm** | 45/93 (87,1 mm) → **0** | 0° / 0° / 18,0° |
| `se_tapa` | 0 → **0** | 0,0 → **0,0 mm** | 44/58 (168,6 mm) → **0** | 0° / 0° / 18,0° |
| `le_das` | 8 → **0** | 38,2 → **0,0 mm** | 42/59 (189,6 mm) → **0** | 0° / 0° / 18,0° |
| `le_das_pierna` | 8 → **0** | 38,1 → **0,0 mm** | 42/59 (189,8 mm) → **0** | 0° / 0° / 18,0° |
| `le_das_brazo` | 15 → **0** | 77,3 → **0,0 mm** | 42/59 (190,0 mm) → **0** | 0° / 0° / 18,0° |
| `cae` | 0 → **0** | 0,0 → **0,0 mm** | — | 1,5° / 0° / 18,0° |
| `cae_espaldas` | 1 → **0** | 23,2 → **0,0 mm** | — | 1,0° / 1,1° / 18,0° |
| `cae_bruces` | 0 → **0** | 0,0 → **0,0 mm** | — | 18,6° / 1,6° / 18,0° |
| **Total** | **37 → 0** | **77,3 → 0,0 mm** | **556 → 0** | **≤ 66° / 52° / 20°** |

## Las cinco fotos en el mismo segundo (antes y ahora)

### 1. En guardia (`2,64 s`)
![En guardia 2,64 s](01-en-guardia-2.64.jpg)

### 2. Cara y ojos muertos sin brillo (`en_guardia 3,43 s`)
![Cara y ojos 3,43 s](02-cara-ojos-3.43.jpg)

### 3. Muñeca derecha dentro de límites y puño cerrado (`en_guardia 3,43 s`)
![Muñeca y agarre 3,43 s](03-muneca-agarre-3.43.jpg)

### 4. Manga del codo derecho sin aros flotantes (`anda 2,75 s`)
![Manga del codo derecho 2,75 s](04-manga-codo-2.75.jpg)

### 5. Estocada (`te_pincha 3,03 s`) y fases de carga / clavada
![Te pincha 3,03 s](05-te-pincha-3.03.jpg)
![Fases de la estocada: carga y clavada](08-te-pincha-fases.jpg)

## Falda en el escudo al girarse (`en_guardia 1,71 s` y `2,29 s`)

![Falda en escudo 1,71 s](06-falda-escudo-1.71.jpg)
![Falda en escudo 2,29 s](07-falda-escudo-2.29.jpg)

## Expresiones de la cara (`acechar`, `golpear`, `encajar`)

![Expresiones: acechar, golpear, encajar](09-cara-expresiones.jpg)

## Referencias de movimiento humano abierto para la estocada (`te_pincha`)

- Chen et al. (2017), *Biomechanics of fencing sport: A scoping review*, PLOS One (`PMC5302478`): cadena en guardia → carga en pierna trasera → empuje y fondo con extensión de brazo → recogida.
- Bottoms et al. (2020), *An applied paradigm for simple analysis of the lower limb kinematic chain in the fencing attacking lunge* (`PMC7857475`, captura óptica Vicon 3D): secuencia proximal-a-distal de cadera, rodilla y tobillo traseros correlacionada (`r = 0,81`) con el empuje horizontal.
- Szczęsna et al. (2021), *Optical motion capture dataset of selected techniques in Kyokushin karate* (`PMC7813879`, dataset Vicon C3D abierto): técnica de golpe directo con pierna adelantada contraria (carga de cadera → giro de cadera por delante del hombro → brazo alineado detrás del puño).
- `nosala/horno/lid/golpes.py` (`punta`, líneas 92–105): referencia interna de estocada del propio repositorio.
