# RD6b · ¿Para qué sirve el óleo en AQVILA? (02/12/2026)

**Pedido** (usuario, 02/12, literal): «Estudia para qué se puede usar» (el pintor al óleo de patch.gg, estudiado en
`RD6-oleo-patch.md`). La página de RD6 no le cargaba en el móvil: esta entrega es ligera (imágenes JPEG y texto).
Estudio, no construcción: nada entra en `js/` ni `assets/`. Sirve a la línea de **arte y mundo** de `OBJETIVOS.md`, para
después de la 1.0.

- **Página para el móvil**: https://claude.ai/artifact/5ytnupqhJpDomGjgVqJA4r (524 KB en total, 8 JPEG; sin three.js).
  Copia del HTML: `gobierno/maquetas/oleo/oleo-usos.html` (las imágenes son las de `capturas-tarea`, reducidas).

## Cómo se hornearon los ejemplos
Con un **pincel nuestro sobre capturas** (`gobierno/maquetas/oleo/oleo2d.py`, numpy y Pillow, código propio): la misma
idea que el pintor de patch.gg (pinceladas alargadas orientadas por los bordes, tres pasadas de grande a fino, luz cálida y
sombra fría, relieve de empaste y trama de lienzo), pero sobre la imagen ya hecha y no sobre la escena 3D. 4–6 s por
captura de 780×1688. `nitido.py` devuelve encima la interfaz nítida (botones, cajas de nombre), como iría en el juego.
El pintor 3D de verdad se ve en el ejemplo 6 (templo de RD6). Diferencia: el 3D es más fino y no se ensucia en los bordes,
pero cada escena hay que montarla con paletas a mano; el 2D vale para cualquier captura y es tosco de cerca.

## Ejemplos (antes | después) en `gobierno/capturas-tarea/`
| Archivo | Qué | Juicio al mirarla |
|---|---|---|
| `RD6b-1-ciudad-v.jpg` | Ciudad griega 3D | Funciona: aire de cuadro; se pierde detalle fino de casas |
| `RD6b-2-agora-v.jpg` | Ágora de Politeia | Apenas cambia: la lámina ya es pintura |
| `RD6b-3-choque-v.jpg`, `RD6b-6-muro-h.jpg` | Muro de hoplitas en el choque | Bien como foto fija; algo oscura |
| `RD6b-4-mapa-v.jpg` | Mapa de Grecia | Casi no se nota: la carta ya parece pintada |
| `RD6b-5-portada-v.jpg`, `RD6b-7-portada-h.jpg` | Portada | Lo más agradecido |

## Usos, de lo más barato a lo más caro
| Uso | Gasto al jugar | Peso | Encaje (0 A.D. / láminas del usuario) | Coste | Veredicto |
|---|---|---|---|---|---|
| Portada y pantalla de carga | Fijo | ≈150 KB | Bueno / bueno | 0,3 M | **Sí** |
| Cuadro de la novedad de cada versión | Fijo | ≈60 KB | Bueno | 0,1 M c/u | **Sí** |
| Fondos de lugares de Politeia, desde escenas 3D nuestras | Fijo | ≈100 KB c/u | Bueno / muy bueno | 0,2 M c/u (+0,8 M taller 3D) | **Sí** |
| Ilustraciones de sucesos | Fijo | ≈50 KB c/u | Bueno | 0,1–0,2 M c/u | Sí, poco a poco |
| «Foto al óleo» al ganar o perder (pintar la captura en el móvil, en JS) | 1–2 s una vez | ≈10 KB código | Bueno (pantalla entera) | 0,8–1 M | **Sí**, la más vistosa |
| Tarjetas de tropa | Fijo | ≈30 KB × 30 | Regular | 0,6 M | Quizá |
| Retratos de jefes de casa | Fijo | ≈40 KB c/u | Regular: caras pobres en 0 A.D. | 0,8 M | Quizá |
| Repasar láminas ya pintadas (ágora, mapa) | — | — | — | — | No |
| Ciudad en vivo | Cada cuadro, mucho | ≈20 KB | Bueno si es toda la escena | 3–5 M | Quizá, si su móvil va fluido (pregunta B de RD6) |
| Mapa de campaña en vivo | Cada cuadro | ≈20 KB | — | 4–6 M | No |
| Batalla o cámara de cine en vivo | Imposible con 1.000–2.000 soldados | — | — | ≥8 M | No |

Licencia: lo pintado sobre arte de 0 A.D. o Meshy sigue siendo CC BY-SA 3.0 con su crédito. El pincel 2D es nuestro (sin
aviso MIT); el 3D de patch.gg lleva el aviso MIT si se copia.

## Preguntas al usuario
1. ¿Por dónde empezamos? (A) portada y pantalla de carga [recomendado] · (B) fondos de Politeia · (C) foto al óleo al acabar la batalla.
2. ¿Con qué pincel? (A) el nuestro sobre capturas [recomendado] · (B) el 3D de patch.gg.
3. ¿Cuándo? (A) después de la 1.0 [recomendado] · (B) ahora, quitando otra tarea.
4. Foto al óleo al ganar/perder: (A) apuntarla para después de la 1.0 [recomendado] · (B) no.
