# RD7 · Seis escenas de three.js: qué sirve a AQVILA (02/12/2026)

Encargo del usuario (02/12, pasado desde la sesión de la app médica): «que se estudie también en el juego de Roma»
(What the Water Keeps) y repartir por proyecto las ideas de seis escenas. **Estudio: nada entra en el juego.**
Solo ideas reescritas; ningún código ni arte ajeno.

## Tarea 1 · What the Water Keeps
- **Qué es** (búsqueda web; su web no abre desde aquí): de Kevin Ngo, 9/11/2026, hecho con IA (código, arte con Tripo 3D,
  sonido). Paseo lento en barca, a la luz de un farol, por ocho mundos de ensueño; se rema o se deja llevar la corriente.
  Sin combate ni reloj. Acaba con un desembarco al atardecer y estrellas al alba. Sin compilación: un `index.html`, three.js
  copiado en `vendor/` y módulos sueltos (igual que AQVILA).
- **Licencia**: `dill-lk/What-the-Water-Keeps` **no es el código del autor**: su README dice que es una reconstrucción
  desempaquetada del juego cerrado original. Su MIT solo cubre ese trabajo y deja fuera «conceptos, arte, modelos y música
  originales». Por la línea roja de Exteriores (nada descompilado) **no se leyó su código**: se clonó, se leyó solo
  `LICENSE` y `README`, y se borró. Del listado de archivos solo se vio que tiene piezas separadas para barca, remero,
  farol, «camino», «guía», tela, vida (peces, aves, insectos…) y un posprocesado «gouache» (pintura al agua).
- **Cómo guía y cuenta**: sin carteles. Guían la corriente, la luz del farol y lo que vive en la orilla; la historia la
  cuentan los cambios de mundo y la luz (atardecer → noche → alba), no el texto.
- **Ideas para AQVILA**: (a) guiar sin flechas en la introducción de PL9 (luz, camino, sonido); (b) un paseo en barco
  tranquilo como entrada o descanso (remontar el Tíber hasta Roma, o llegar al Pireo); (c) mucha vida pequeña en la orilla
  para que el mundo respire (AQVILA ya tiene `vida.js` y `mapa-grecia-vida.js`).

## Tarea 2 · Qué traería, de lo barato a lo grande
Precio en sesiones y millones de tokens (M). «Ya lo tiene» = no hace falta.

| # | Idea (de dónde) | Precio | Encaje |
|---|---|---|---|
| — | Velocidad 1×/2×/4× (Lanternfall) | 0 | Ya lo tiene la batalla grande (`ui-mando.js`) |
| — | Sacudida de cámara (Lanternfall) | 0 | Ya la tiene (temblor en las cargas, `cine-mando.js`) |
| — | Figuras con esqueleto hecho por código (Lanternfall) | — | No: ya hay soldados animados de 0 A.D. |
| 1 | Calidad que baja sola en la batalla: píxeles 1→0,75→0,5, luego 30 fps fijos, tope ~2 MP (Crimson Loong, Lanternfall) | 1 sesión, ~0,8 M | Sirve a «fluido» (1.0). El mapa de Grecia ya lo hace |
| 2 | Cámara con muelle suave al seguir y al tocar (Lanternfall) | ½ sesión, ~0,4 M | Pulido; poco se nota |
| 3 | Mirada viva: soldados quietos que mueven la cabeza a saltitos (Feather, MIT) | 1 sesión, ~1 M | Animación; juez de aspecto |
| 4 | Guion de tiempos para cinemáticas (Crimson Loong) | 1–2 sesiones, ~1,5 M | Para la intro de PL9 y el final de partida |
| 5 | Guiar sin carteles en la intro (What the Water Keeps) | 2 sesiones, ~2 M | Diseño de PL9 |
| 6 | Batalla al ocaso o víspera en el campamento: niebla y hasta 4 antorchas (Lanternfall) | 1–2 sesiones, ~1,5 M | Gráficos. La noche se quitó de la ciudad; aquí sería solo batalla |
| 7 | «Momento justo»: la batalla corre y 2–3 veces pide una orden con poco tiempo (Lanternfall) | 2–3 sesiones, ~2,5 M | Cambia reglas: decide el usuario. Ya hay arengas con pausa |
| 8 | Agua mejor en mapa y puertos: reflejo, espuma en costa (Water Pro como techo) | 2–3 sesiones, ~2,5 M | Arte de Mapas. Water Pro es comercial y WebGPU: no se compra |
| 9 | Campos de batalla por código con semilla, en hilos y con niveles de detalle (Fjord Flight MIT, Crimson Loong) | 4+ sesiones, ~5 M | Variedad de terreno; riesgo en móviles |
| 10 | Paseo en barco por el Tíber o al Pireo (What the Water Keeps) | 4–6 sesiones, ~6 M, mucho arte | Después de la 1.0 |
| 11 | Mejoras permanentes entre partidas (Lanternfall) | 2–3 sesiones | Choca con la campaña sin plazo; quizá en Escaramuzas |

**Veredicto**: con la 1.0 en curso y la cuenta justa esta semana, no se construye nada ahora. Lo que sirve ya
(1) puede entrar sacando otra línea; 4 y 5 alimentan el diseño de PL9; el resto, a «Después de la 1.0».

Fuentes: búsqueda web (X de Kevin Ngo, vibegamer.io, amusehall.com, techbytes.app); `LICENSE` y `README` del repositorio
de dill-lk; informe conjunto de la sesión de la app médica (claude.ai/artifact/ULGBwsKPEM6sJNh4BED5vR).
