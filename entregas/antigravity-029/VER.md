# Relevo 029 · El muerto de guardia: que respire mal y nunca esté quieto

**Rama:** `antigravity/guardia-muerto-3` (continúa sobre la entrega de la `028`).  
**Alcance:** solo la postura de guardia (`en_guardia`) del muerto en `nosala/lid-vivo.js` y `nosala/lid-rival.js`. Los hombres vivos usan las mismas hojas y no cambian. El combate encadenado (paso 2) sigue parado a la espera de que revises esta guardia.

## Qué faltaba de la 026 y qué ha cambiado ahora
En la versión anterior (`026`/`028`), el muerto en guardia solo tenía un encorvamiento fijo y el mismo sistema de espera que un soldado vivo: respiración suave y completamente periódica cada `2,5 s`, gestos vivos de esgrima (`tantea`, `hombro`, `asoma`, `sube`), cambios bruscos a guardia alta por encima del hombro (que parecían un aviso de golpe) y cabeza casi erguida (`4°–15°`) que seguía al rival sin retardo.

Ahora, solo para el muerto en guardia:
1. **Respira mal, a tirones y con pausas desiguales:** la respiración ya no es un vaivén regular, sino tirones en dos tiempos con trabas y pausas largas o cortas desiguales (`0,35 s` a `2,15 s`). Pecho (`9°` a `23°`) y hombros (`7,1 cm` de recorrido) suben y se desploman de forma visible de frente, de lado y desde tus ojos; la boca acompaña cada bocanada.
2. **La cabeza le cuelga con peso y llega tarde:** cae hacia delante (`16°` a `26°`) y hacia un lado (`5°` a `23°`) con deriva propia e inercia detrás de cada tirón del pecho, mientras los ojos te siguen mirando desde abajo.
3. **La espada nunca está quieta del todo (sin parecer aviso):** la punta vaga y cae despacio por peso y cansancio (`40 cm` de recorrido vertical y `43 cm` lateral) y luego él la recoge lentamente, manteniendo siempre la mano baja (`1,05–1,15 m`) y sin echarla atrás ni subirla como un aviso de ataque.
4. **Tres ritmos independientes:** respiración, cabeza y espada llevan tiempos distintos e irregulares, sin bucle visible durante los 16 segundos seguidos.

## Vídeo (16 s antes + 16 s ahora, mismas tres cámaras)
- **Descargar / ver vídeo completo (`32 s`, `6,4 MB`):** [en-guardia-antes-y-ahora.mp4](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/guardia-muerto-3/entregas/antigravity-029/en-guardia-antes-y-ahora.mp4)  
  Primero 16 segundos seguidos de la versión anterior (`028`) y después 16 segundos seguidos de la versión nueva (`029`), viendo a la vez **de frente**, **de lado** y **desde los ojos** con exactamente las mismas cámaras.

## Fotos comparativas

### 1. De frente y de lado (antes vs ahora)
![Comparativa de frente y de lado](./01-guardia-frente-lado-antes-ahora.jpg)

### 2. Cabeza caída y mirada desde abajo (antes vs ahora, desde los ojos)
![Comparativa de cabeza caída y ojos](./02-cabeza-y-ojos-antes-ahora.jpg)

### 3. Respiración a tirones y espada que cae y se recoge (ahora, de lado y desde los ojos)
![Respiración y espada en la guardia nueva](./03-respiracion-y-espada-029.jpg)

## Comprobaciones pasadas (sin cambiar ninguna prueba)
- `audita-guardia.cjs --strict`: **0 cruces (`totalCruces5mm: 0`, `peorPenMm: 0`)** en los 13 movimientos, **0 rozaduras de falda/escudo**, muñeca dentro de tope (`lado <= 18,0°`, `ext <= 18,6°`, `flex <= 1,6°`), `58.952` triángulos.
- Pruebas automáticas de `nosala/` (`nosala-guardia`, `nosala-lid`, `nosala-filo`, `nosala-atraviesa`, `nosala-manos`, `nosala-fuerza`): **todas en verde** sin modificar ninguna prueba.
- `node gobierno/jueces.mjs --rapido`: **`VEREDICTO: APTO · 57 comprobaciones · 510 s`**.

## Qué no se ha podido comprobar
- No se ha probado en móvil físico (solo captura WebGL en navegador sin pantalla, auditoría estricta a 30 Hz y pruebas automáticas).
