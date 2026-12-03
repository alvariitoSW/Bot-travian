# RD8 · Árboles, mar y cielo: cuatro repositorios a fondo (03/12)

Pedido del usuario (03/12, «1b»). Sirve a `OBJETIVOS.md`, línea de aspecto cuidado y fluido en el móvil, y a la
**Politeia nueva (PL9)**: mini ciudad griega en una montaña, salir a caballo al monte y viaje por mar entre islas.
Solo estudio: **no toca el juego** (nada en `js/` ni `assets/`). Maquetas en `gobierno/maquetas/rd8/`, capturas
en `gobierno/capturas-tarea/RD8-*.jpg`. Aquí todo se pinta por software: los cuadros/s **no son los del móvil**;
solo sirven para comparar entre sí.

## Resumen
| Repositorio | Qué es | Licencia | ¿Con nuestra three 0.170? | Veredicto |
|---|---|---|---|---|
| **ez-tree** | Generador de árboles | MIT (código) | **Sí**, sin cambios salvo rutas de import | **Sí, como taller** para sacar olivo, ciprés, pino y encina |
| **ABYSSAL** | Océano y tormentas por fórmulas | MIT | Arranca, pero 2–4 cuadros/s e imagen rota aquí | **No en el juego**; tomar 3 ideas para nuestro mar |
| **three-geospatial** | Cielo y bruma físicos de la Tierra | MIT | **Sí** (librería 0.17) | **No ahora**; quizá en la 2.ª versión de PL9 |
| **foliage-mass** | Taller de árboles y rocas (chino) | Código: no comercial; lo generado: libre | No se pudo ejecutar aquí | **Solo como taller manual** desde su web, si el usuario quiere |

## 1. ez-tree (Daniel Greenheck)
- **Licencia**: `LICENSE` línea 1 «MIT License», línea 3 «Copyright (c) 2024 Daniel Greenheck». Los árboles que
  genera son geometría nuestra; si copiáramos su código al juego, aviso MIT en `js/vendor/`.
  Texturas de su demo: cortezas de ambientCG **CC0** (`src/app/public/textures/LICENSE.md`); las hojas, «bajo la
  licencia del proyecto». **En el clon no vienen** (están en Git LFS: punteros de 131 bytes). Por eso las hojas de la
  prueba son **nuestras, pintadas en un lienzo** (hoja de olivo, escama de ciprés, mechón de pino).
- **Prueba**: `maquetas/rd8/arboles.html` usa `js/vendor/three.module.min.js` (0.170). Solo hubo que añadir `.js`
  a los import y leer sus presets como JSON. Funciona a la primera.
- **Medidas** (triángulos; glb = solo geometría, sin comprimir):

| Árbol | Detalle completo | Recortado para móvil | glb móvil | 0 A.D. actual |
|---|---|---|---|---|
| Olivo | 7 480 | **2 894** | 134 KB | 119 |
| Ciprés | 2 136 | **992** | 46 KB | 268 |
| Pino piñonero | 9 592 | **3 854** | 176 KB | 1 064 (pino de Alepo) |

  El recorte usa las propias opciones de ez-tree (`sectionStride 2`, `segmentFactor 0.6`, `leafStride 2`, hoja de
  un plano). **Presupuesto** (`arte.json`): ciudad 300 000 triángulos; árboles en ciudad: 15 olivos, 60 cipreses,
  30 pinos. Con los de ez-tree recortados: 15×2 894 + 60×992 + 30×3 854 = **219 000**, el 73 % del tope de la
  ciudad solo en árboles. Con 0 A.D.: 36 000. **Tal cual no cabe**: hace falta un segundo recorte (un nivel lejano
  de cartón, o unos 600–1 000 triángulos por árbol) y casas con instancias.
- **Cuadros/s aquí** (vista de ciudad, 390×844): 26,5 recortado; 15,5 completo. Vista cerca: 39.
- **Aspecto**: el **ciprés** sale muy bien (columna oscura, mejor silueta que el de 0 A.D.); el **olivo** se lee
  como olivo (tronco retorcido, copa gris-verde); el **pino piñonero** aún no tiene la copa en sombrilla: pide
  ajustar la receta. Encina: no probada (sería una variante del olivo con hoja oscura).
- **Cómo usarlo**: como **taller**, no dentro del juego. Se genera una vez, se exporta a glb/nuestro `.bin` y el
  juego no carga ez-tree. Ventaja: árboles con licencia limpia (MIT + hojas propias) para PL9 sin depender de 0 A.D.

## 2. ABYSSAL (natural-disasters, Davi «Token-Gremlin»)
- **Licencia**: `LICENSE` línea 1 «MIT License», línea 3 «Copyright (c) 2026 Davi (Token-Gremlin)». No trae arte:
  todo es código (460 KB; 116 KB comprimido).
- **Con three 0.170**: arranca sin errores (pide r169). Preset más bajo («potato»), sin ajuste automático.
- **Medida aquí**: **2,4 cuadros/s** en horizontal y 4,1 en vertical; arranque 5–7 s. La imagen sale rota en el
  render por software (cuadros, rayas): no se puede juzgar su aspecto aquí. El barco (`barco.bin` y
  `grie_trirreme.bin`) lo añadí a su escena pero **no llegó a verse**; habría que leer la altura de la ola en la CPU
  (no la ofrece) para que flote. Capturas: `RD8-mar-calma-h.jpg`, `RD8-mar-tormenta-v.jpg`.
- **El autor lo dice en su README** («Browser support»): «Mobile is not a target. The projected grid and the cloud
  march are both far too expensive for phone-class hardware at any useful resolution.»
- **¿Qué recortar para un móvil?** Casi todo: nubes en volumen, TAA, desenfoque, lluvia de 15 000 gotas, FFT. Lo
  que queda ya lo tenemos más barato. **Ideas que sí sirven** para el viaje por mar de PL9 (reescritas, no copiadas):
  1. Espuma donde la ola rompe (según lo empinada que está), no pintada.
  2. La escala de Beaufort como «mando» del mar: viento, altura y periodo del oleaje salen de un número 0–12.
  3. Calma → tormenta como transición lenta de parámetros (su clase `Weather` acerca cada valor a su objetivo).

## 3. three-geospatial (Shota Matsuda, takram)
- **Licencia**: `LICENSE` línea 1 «The MIT License (MIT)», línea 3 «Copyright (c) 2024 Shota Matsuda».
- **Con three 0.170**: sí (piden ≥ 0.170). Usé los paquetes publicados (atmosphere 0.17, geospatial 0.7,
  postprocessing 6.38) con su ejemplo `examples/importmap.html`, sin compilar. Maqueta `maquetas/rd8/cielo.html`.
- **Peso**: ~95 KB comprimidos de la librería + **postprocessing** (otra librería, 330 KB sin comprimir, ~80 KB
  comprimida), que no es la que ya tenemos. Nubes: aparte y más caras (no probadas: mismo problema que ABYSSAL).
- **Coste**: el cálculo inicial de las tablas del cielo tardó **86 s** aquí (en un móvil, segundos). Se evita
  usando sus tablas ya calculadas (48 KB en `packages/atmosphere/assets`). Pintado: 11 cuadros/s aquí con la
  ciudad (por el posproceso en coma flotante).
- **Aspecto**: cielo con degradado físico y luz del sol según hora y lugar (Atenas, 21 de junio). Es bonito al
  ocaso, pero **la diferencia con un buen degradado propio es pequeña** para lo que cuesta. Está pensado para la
  Tierra entera (coordenadas del globo), lo que obliga a mover la escena a ese sistema.
- **Veredicto**: no ahora. Lo que nos da (cielo según la hora, bruma que se funde con el cielo) lo cubre la idea
  de FF1 (una función de color para cielo y bruma) con unas líneas propias.

## 4. foliage-mass-prototype (koerye)
- **Licencia** (`LICENSE`): línea 1 «Non-Commercial Software License (With Unrestricted Commercial Use of
  Generated Assets)». §1(b): se puede ejecutar «como herramienta solo para producir recursos generados, aunque sean
  para uso comercial». §2(b): prohibido meter su código en un juego comercial. §3: lo generado (glb, texturas,
  imágenes) es **libre para cualquier uso**. O sea: **su código nunca entra en el juego; lo que saques con él, sí.**
  **Ojo**: algunas texturas de su carpeta (`手绘风格繁茂绿叶灌木 PNG素材.png` = «material PNG de arbusto pintado
  a mano») no dicen de dónde salen. Antes de usar un glb suyo hay que comprobar qué textura lleva dentro.
- **¿Se pudo ejecutar aquí?** **No.** Las dependencias se instalan (sin Electron), pero arrancar su servidor
  (`vite`, que ejecuta los complementos de su proyecto) lo **bloqueó la seguridad de esta sesión**. No lo rodeé.
  Su web de demo (`koerye.github.io`) no la probé. Por el código: tiene API para guiarlo desde fuera
  (`window.__studio.loadPreset`, `setLod({targetTriangles})`, `exportGlbBase64`; `window.__rockStudio` para rocas)
  y **reducción a un número de triángulos**: justo lo que necesitamos para árboles ligeros. Sin roca ni árbol
  medidos.
- **Veredicto**: útil como taller **manual** (el usuario o una sesión con permiso abre su web, saca un glb y lo
  medimos con `node gobierno/arte.mjs`). Su estilo por defecto es «pintado/arcilla», más caricatura que el nuestro.

## Plan de uso para PL9
1. **Árboles (1 sesión, ~1,5 M)**: receta de ez-tree para olivo, ciprés, pino piñonero y encina, con hojas
   propias; dos niveles (≈1 000 triángulos cerca, cartón lejos); exportar a nuestro `.bin` con `tools/`; crédito
   MIT de ez-tree en `assets/static/LICENSE.txt`. Solo para la mini ciudad y el monte de PL9.
2. **Mar del viaje (media sesión, junto a MAR)**: las 3 ideas de ABYSSAL (espuma por pendiente, Beaufort como
   mando, transición calma→tormenta) en el mar propio de `maquetas/pl9/mar.js`. Nada de su código.
3. **Cielo**: no entra; la idea de FF1 basta.
4. **Rocas**: si el usuario quiere, foliage-mass a mano desde su web, comprobando la textura.

## Gasto
Ver `gobierno/partes/2026-12-03-RD8.md`.
