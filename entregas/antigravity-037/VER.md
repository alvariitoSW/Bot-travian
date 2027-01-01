# Relevo 037 · El pinchazo: el pie delantero pisa a tiempo

**Rama:** `antigravity/guardia-muerto-3` (sigue a las entregas `028` y `029`).  
**Referencia:** `myc72hcfl2tvzh`  
**Alcance:** sincronización de la zancada del pie delantero en la estocada (`te_pincha`) dentro de `nosala/lid-rival.js`, conservando intactas la línea recta de la espada (`028`) y la guardia viva (`029`).

## Qué fallaba y qué se ha arreglado
En la versión anterior (`d5e9c25f`), al arrancar el avance de `te_pincha` (`t = 1,07 s`), el pie trasero (`R`) daba el paso primero y bloqueaba la zancada del pie delantero (`L`) hasta `t = 1,33 s`. Como resultado, en el instante de máxima extensión del brazo (`t = 1,40 s`), el pie delantero seguía suspendido a **18,4 cm del suelo** (`ly = 0,261 m`) y además volvía a levantarse para recolocarse hacia atrás al recoger.

Ahora, en `nosala/lid-rival.js`:
1. **Zancada adelantada del pie delantero (`L`):** en cuanto empieza la salida de la estocada (`0,36 s` antes del golpe), `L` lanza primero un paso dirigido (`lun`) con duración ajustada para apoyar justo antes de que llegue la punta.
2. **Pie clavado sin resbalar ni rebote al recoger:** se bloquea la deriva hacia atrás del punto de apoyo durante el vuelo y se frena la sobrepredicción (`D.freno`) al recoger el pie trasero (`R`), de modo que `L` pisa plano a **`t = 1,300 s` (96 ms antes de `golpe = 1,396 s`)** y se queda clavado en el mismo sitio (`lz = 0,697..0,704 m`, `ly = 0,077..0,086 m`) durante toda la extensión y la recogida.

## Vídeo de perfil (`1×` y cámara lenta `0,25×`)
- **Ver / descargar vídeo (`949 KB`):** [te-pincha-pie-037.mp4](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/guardia-muerto-3/entregas/antigravity-037/te-pincha-pie-037.mp4)

## Tira de cuatro tiempos (perfil)
![Cuatro tiempos de te_pincha con pie delantero clavado](./01-pie-clavado-4-tiempos.jpg)

## Medición cuadro a cuadro (`te_pincha`, `golpe = 1,396 s`)

| Tiempo (`s`) | Antes `L.y` (`m`) | Ahora `L.y` (`m`) | Ahora `L.z` (`m`) | Muñeca `R.z` (`m`) | Ángulo hoja-pecho |
|---:|---:|---:|---:|---:|---:|
| 1,000 | 0,077 | 0,077 | 0,162 | -0,088 | 9,4° |
| 1,100 | 0,077 | 0,188 | 0,359 | -0,062 | 13,1° |
| 1,200 | 0,088 | 0,143 | 0,608 | 0,157 | 6,0° |
| **1,300** | **0,121** | **0,077 (clavado)** | **0,697** | **1,191** | **6,6°** |
| 1,367 | 0,231 (en el aire) | 0,077 (clavado) | 0,697 | 1,370 | 9,5° |
| **1,400 (golpe)** | **0,261 (18,4 cm en el aire)** | **0,079 (clavado)** | **0,699** | **1,395** | **9,3°** |
| 1,500 | 0,113 | 0,086 (clavado) | 0,704 | 1,288 | 4,9° |
| 1,633 | 0,160 (salto atrás) | 0,077 (clavado) | 0,697 | 0,636 | 8,5° |

## Comprobaciones pasadas (sin tocar ninguna prueba)
- `audita-guardia.cjs --strict`: **0 cruces (`totalCruces5mm: 0`, `peorPenMm: 0`)**, **0 rozaduras de falda/escudo**, muñeca dentro de tope (`lado <= 18,0°`, `ext <= 18,6°`, `flex <= 1,6°`), `58.952` triángulos.
- Todas las pruebas de `nosala/` (`nosala-guardia`, `nosala-filo`, `nosala-lid`, `nosala-coyunturas`, `nosala-atraviesa`, `nosala-manos`, `nosala-fuerza`): **en verde sin tocar ninguna prueba**.
