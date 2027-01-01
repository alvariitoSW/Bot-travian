# 023 (Paso 1) · La sala de la lucha y dos trabajadores distintos

Primera entrega por pasos, tal como pedía el encargo: **solo La lucha y sus dos primeros trabajadores**, con fotos de antes y de ahora desde el mismo sitio, para que puedas verlo y decir si seguimos con las otras cinco salas y el resto del equipo.

## Qué ha cambiado

1. **La sala de la lucha ya se reconoce nada más entrar:**
   - En los dos paños centrales de yeso (frente al círculo de arena) cuelgan **escudos redondos griegos** con bronce, madera de cedro y dibujos geométricos propios (sin letras, sin calaveras ni adornos de otros juegos), dejando mucho yeso limpio entre medias.
   - Debajo llevan **armeros de madera con lanzas de práctica**, un **banco bajo de piedra y cedro con espadas de madera** y dos pequeños soportes de lanzas en las esquinas de entrada.
   - El **círculo de arena del centro** se queda donde estaba, ahora rematado con un aro fino de bronce con remaches, y cuatro lámparas de bronce junto al lucernario dan luz cálida sin tapar el cielo.
   - Todas las mesas, los tablones y los carteles colgados siguen leyéndose desde la puerta igual que antes, y el pasillo central sigue despejado.

2. **Dos trabajadores distintos y vivos (Tideo y ChatGPT):**
   - **Tideo (veterano, sentado):** más alto y ancho, piel más curtida al sol, pelo y barba canosos, quitón azul pizarra, manto griego de lana sobre el hombro izquierdo con broche de bronce y cinturón de cuero. Como no tiene tarea activa ahora mismo, no finge escribir: está sentado con calma, medio vuelto hacia la sala, respirando despacio y girando la cabeza para mirarte cuando te acercas.
   - **ChatGPT (joven, de pie):** más bajo y delgado, afeitado, piel más clara, pelo castaño con cinta griega (*taenia*) en la frente, quitón corto ocre-lino y correa cruzada de cuero con hebilla de bronce. Como está en espera, no finge trabajar: está de pie tranquilo junto a su taburete, respirando y mirándote al acercarte.

---

## Fotos (antes y ahora desde el mismo sitio)

### 1. La sala de la lucha desde la puerta
![La lucha antes y ahora desde la puerta](01-puerta-antes-y-ahora.jpg)

### 2. Tideo (primer trabajador: veterano sentado, sin fingir trabajar)
![Tideo antes y ahora](02-trabajador-1-antes-y-ahora.jpg)

### 3. ChatGPT (segundo trabajador: joven de pie junto a su taburete)
![ChatGPT antes y ahora](03-trabajador-2-antes-y-ahora.jpg)

---

## Vídeo corto (8 segundos)

[Ver el paseo por La lucha y a los dos trabajadores respirando y mirándote (MP4, 1,8 MB)](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/salas-y-gente/entregas/antigravity-023/lucha-y-gente-023.mp4)

---

## Números medidos (antes y ahora)

| Vista | Triángulos antes → ahora | Llamadas de dibujo antes → ahora | Cambio de llamadas |
|---|---:|---:|---:|
| Desde la puerta | 174.602 → 182.190 | 85 → 91 | +6 (+7,1 %) |
| Centro de la sala | 142.179 → 149.767 | 65 → 71 | +6 (+9,2 %) |
| Tideo de cerca | 160.208 → 168.688 | 82 → 89 | +7 (+8,5 %) |
| ChatGPT de cerca | 142.478 → 150.563 | 70 → 79 | +9 (+12,9 %) |

- **Triángulos máximos a la vista:** 182.190 (límite: 350.000).
- **Subida máxima de llamadas de dibujo:** +12,9 % (límite: +15 %).
- **Peso añadido a la página montada (`junta.sh`):** +15,4 KB (de 101.383.571 B a 101.398.980 B; límite: +12 MB).

## Qué se ha probado y qué no

- **Probado:**
  - Montaje limpio de la página con `junta.sh`, comparación visual foto a foto desde las mismas cámaras y revisión de fotogramas del vídeo.
  - Pruebas de `heraclea/oficina/prueba/` que corren con los archivos públicos: `solo.mjs`, `bandeja.cjs`, `director.cjs`, `informes.cjs`, `pedidos.cjs`, `sin-claude.cjs` y `suena.cjs` todas en verde (`TODO BIEN`); `toca.cjs 2`, `puntos.cjs`, `varios.cjs` y `vigia.cjs` pasan todas sus comprobaciones funcionales igual que antes (solo marcan los mismos avisos de archivos privados no incluidos en el paquete público, comprobado contra la copia anterior).
  - Juez general del proyecto (`jueces.mjs --rapido`): **APTO** (41 comprobaciones).
- **No probado:**
  - No se ha probado en un móvil físico real ni con la edición privada que lleva `privado.json`, `directorio.json` y los visores 3D aparte.
  - Falta todavía hacer las otras cinco salas y las otras seis personas: se para aquí hasta que digas si este tono te encaja.
