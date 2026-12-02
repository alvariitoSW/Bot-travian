# RD6c · El óleo, estudiado a fondo (02/12/2026)

**Pedido** (usuario, 02/12, sobre RD6b): «hay que estudiarlo mejor». Estudio de director de arte; nada entra en el juego.
Sirve a la línea de **arte y mundo** de `OBJETIVOS.md`; para después de la 1.0. Sigue a `RD6-oleo-patch.md` y `RD6b-oleo-usos.md`.

- Página para el móvil (solo JPEG, 429 KB, 7 imágenes): https://claude.ai/artifact/WsZaxaN2NuC4QnpMtgh38Q
- Pinceles: `gobierno/maquetas/oleo/pinceles3.py` (A, B, C; código nuestro, numpy y Pillow).
- Capturas: `gobierno/capturas-tarea/RD6c-*.jpg` (todas miradas).

## 1. Cómo lo usan los juegos de verdad (ideas, de memoria; no se verificó en la red en esta sesión)
| Juego (familia) | Qué pintan | Qué NO pintan | Por qué |
|---|---|---|---|
| Total War (Roma, Troya, Pharaoh) | Pantallas de carga, portada, tarjetas de suceso y dilema, retratos | El campo de batalla y el mapa en juego: 3D limpio | En la batalla hay que leer tropas, banderas y distancias |
| Crusader Kings / Imperator | Una ilustración por suceso, siempre con el mismo marco y estilo | El mapa (se pinta la *carta*, no se filtra el 3D) | El cuadro es premio y ambiente; el mapa es herramienta |
| Civilization VI | Lo no explorado como dibujo a pluma sobre papel; retratos | Lo explorado: 3D nítido | La pintura marca «lo que no sabes»; no estorba |
| Ikariam / Travian | Todo es arte 2D pintado a mano desde el principio | — | Nace pintado; no es un filtro sobre 3D |
| Ficha `REF-batallas-referencias.md` §PL6 | Láminas de Politeia: un cuadro por lugar, franja oscura con nombre | Botones y cifras | La interfaz va nítida encima |

**Reglas que se sacan** (las que usaría un director de arte):
1. **Se pinta lo que se mira quieto** (carga, portada, sucesos, premios). **No se pinta lo que se maneja** (batalla, mapa, ciudad en uso).
2. **La interfaz nunca se pinta**: botones, cifras y nombres van nítidos encima (en RD6c la ciudad pintada entera quedó ilegible).
3. **Un cuadro tiene foco**: detalle donde mira el ojo y pincelada gruesa en los bordes. Un filtro igual en toda la imagen
   parece «borroso», no «pintado».
4. **El cuadro se compone, no se filtra**: los buenos parten de una escena montada para él (luz baja, siluetas claras, un centro).
   Lo que ya es pintura (láminas de Politeia, carta de Grecia) no gana nada repintado.
5. **Un solo estilo y un solo marco** para todos los cuadros: si cada suceso parece de un pintor distinto, se nota.

## 2. Calidad del pincel: tres variantes de verdad distintas (5 escenas: ciudad, ágora, choque, mapa, portada)
Detalle a tamaño real: `RD6c-1-pinceles-detalle.jpg` (antes · RD6b · A · B · C).

| Pincel | Qué hace | Cómo queda | Taller (780×1688) |
|---|---|---|---|
| RD6b (el de antes) | Pinceladas cortas, radio 4–14 px, repasa todo lo fino | Casi igual que la foto a 390 px: por eso el ágora y el mapa «no cambiaban» | 4–6 s |
| **A · óleo grueso dirigido** | Trazos largos y curvos que siguen la forma (radio 8–30 px, hasta 12 toques), se paran en los bordes; 35 % de paleta de pigmentos de época; empaste fuerte | **Se lee como cuadro.** Solo, emborrona el centro; **con foco** (centro casi nítido) es lo mejor de todo | 4–5 s |
| B · fresco | 5 valores, 12 pigmentos de tierra (ocre, siena, tierra verde, azul egipcio, cal…), contorno oscuro, enlucido con manchas | Muy de época (pared de Pompeya), pero **apagado y lechoso**: se pierden caras y tropas | 2 s |
| C · lienzo suave (Kuwahara) | Aplana en manchas guardando los bordes; trama de lienzo y viñeta | A tamaño de móvil parece **desenfocado** más que pintado. Es el único que cabe en vivo | 1,5 s |

**Elegido: A con foco** para todo lo fijo. B, como mucho, para un marco de «suceso antiguo» (no recomendado: ensucia).
C solo si algún día se quiere algo en vivo, y no luce lo bastante para pagarlo (ver §3).

## 3. Cada uso, con coste real
Peso medido en webp calidad 80. Tiempo en el móvil: el pincel A escrito en JavaScript, medido en Chromium con la CPU
frenada ×4 (≈ móvil medio): **1,6 s** solo los trazos a 780×1688, **≈2 s** con lo demás; a 390×844, ≈0,5 s. El C en CPU:
2,3 s. **No medido en su móvil.**

| Uso | Antes/después | Peso | Gasto al jugar | Qué rompe | Licencia de juego | Juicio |
|---|---|---|---|---|---|---|
| **Portada y pantalla de carga** | `RD6c-2-portada-v.jpg` | 108 KB (hoy 87 KB): +21 KB | Ninguno (lámina hecha en taller) | Nada; el título va nítido encima | No (la escena es nuestra) | **Sí. Lo mejor**: con foco se lee el foro y el resto es cuadro |
| **Cuadro de sucesos y novedades** | `RD6c-4-suceso-v.jpg` (A), `RD6c-4b-suceso-fresco-v.jpg` (B) | 7–17 KB c/u | Ninguno | Nada, si se compone para él; una captura cualquiera recortada sale oscura y confusa | Sí, si el suceso se ilustra con escena inventada: apuntarlo | **Sí, pero con escenas montadas** para cada cuadro, no recortes |
| **Foto al óleo al ganar o perder** | `RD6c-5-foto-final-v.jpg` | ≈10 KB de código | ≈2 s una vez (a 390 px, 0,5 s) con aviso «Pintando…» | Si la última imagen es fea (humo, cámara mala), el cuadro también | No | **Sí, después de la 1.0**: barato y es un premio personal |
| Fondos de Politeia | `RD6c-3-politeia-agora-v.jpg` | 57 KB (hoy 121) | Ninguno | **Las caras y la gente**: la lámina ya es pintura y se empasta | — | **No** repintar las actuales. Sí, si algún lugar nuevo nace de una escena 3D nuestra |
| Mapa de Grecia | `RD6c-7-mapa-v.jpg` | — | — | Nombres de mares y costas | — | **No**: ya es una carta pintada |
| Ciudad en vivo | `RD6c-6-ciudad-vivo-v.jpg` (C simulado, interfaz nítida) | ≈5 KB de sombreador | Estimado (no medido): 13–26 ms por cuadro a 780×1688 en un móvil medio (≈100 lecturas por píxel); a media resolución 4–7 ms | Fluidez; los marcadores de obra y los edificios pequeños se vuelven manchas | No | **No**: cuesta un tercio del cuadro y a 390 px parece desenfoque |

## 4. Recomendación, en orden
1. **Portada y pantalla de carga con A con foco**, desde una escena montada para ella (luz baja, foro en el centro).
   Coste ≈ 0,3 M. +21 KB. Después de la 1.0.
2. **Foto al óleo al acabar la batalla** (A en JS, a 390×844 para que tarde ≈0,5 s; botón «Guardar foto»). ≈ 0,8 M.
   Después de la 1.0; pide la prueba en su móvil.
3. **Cuadros de sucesos y novedades**, uno a uno, cada uno con su escena montada y el mismo marco. ≈ 0,15 M c/u.
4. **No**: repintar láminas de Politeia o la carta, ni nada en vivo (ciudad, mapa, batalla).

Licencia: lo pintado sobre arte de 0 A.D. o Meshy sigue siendo CC BY-SA 3.0 con su crédito. Los pinceles son nuestros.
Los pigmentos de la paleta B/A son aproximados (colores de pigmentos romanos conocidos: ocres, siena, tierra verde, azul
egipcio, cinabrio, negro de humo); es aspecto, no dato histórico.

## Preguntas al usuario
1. ¿Qué pincel? **(A) óleo grueso con foco [recomendado]**: se lee como cuadro y el centro se entiende · (B) fresco romano: muy de época pero apagado.
2. ¿Qué se pinta? **(A) solo lo que se mira quieto: portada, carga, sucesos, foto final [recomendado]**: así lo hacen los juegos de estrategia; lo que se maneja queda nítido · (B) también la ciudad en vivo: cuesta fluidez y a 390 px parece borroso.
3. ¿Repintamos las láminas de Politeia? **(A) no [recomendado]**: ya son pintura; el pincel les quita caras · (B) sí, para que todo tenga el mismo trazo.
