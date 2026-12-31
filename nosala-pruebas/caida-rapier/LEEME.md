# Prueba de caída con Rapier3D (`nosala-pruebas/caida-rapier/`)

Prueba aislada (no entra en el juego ni toca `nosala/cuerpo.js`, `nosala/mov.js`, créditos ni `main`).

## Qué motor usa
- `@dimforge/rapier3d-compat` **0.21.0** (licencia **Apache 2.0**, comprobada en el `LICENSE` del paquete).
- No se sube ningún binario de Rapier al repositorio: `index.html` lo busca primero en `/_rapier/rapier.mjs` (instalación temporal en local) y, si no está, carga el módulo ESM desde jsDelivr (`https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/dist/rapier.mjs`).
- Cómo abrirlo en local: servir la raíz del repositorio (con `/_g/` apuntando a Three.js y `/_rapier/` al `dist/` de `@dimforge/rapier3d-compat@0.21.0`) y abrir `/nosala-pruebas/caida-rapier/index.html`.

## Qué hace la prueba
- Mismo soldado, misma cámara lateral, misma luz y mismo suelo plano con cuadrícula de 1 m que `nosala/sala.html`.
- 15 segmentos dinámicos con colisionadores medidos sobre la piel real (`AN.MO` de `nosala/lab/anatomia.js`), 4 bisagras físicas (`JointData.revolute`) en codos, rodillas, muñecas y tobillos con los topes exactos de `TOPES` (`anatomia.js`), y pares restauradores pasivos en columna, cuello, hombros y caderas.
- Hasta el instante de pérdida de equilibrio (`suelta`) manda la animación de siempre; después entra Rapier heredando velocidad lineal y angular de cada parte, con tono muscular que decae poco a poco y reflejo de brazos buscando el suelo por delante.
- Botón en `index.html` para alternar entre **Con Rapier** y **De siempre (a mano)**, selector de las 4 caídas (`rodar-atras`, `andando`, `corriendo`, `parado`), capas de cuerpo (`Soldado`, `Piel`, `Músculos`, `Huesos`) y medidas en vivo.

## Medidas comprobadas en navegador (Chromium, Tanda 2, 120 Hz = 2 subpasos/cuadro)

| Caída | Modo | Suelta | Hunde mano | Hunde cabeza | Codo (mín..máx) | Rodilla (mín..máx) | Vel. máx. cabeza | Excesos `TOPES` (`excesos(G)`) | Física (ms/cuadro) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `rodar-atras` | De siempre (a mano) | — | 9,3 cm | 0,0 cm | 1,8°..127,0° | 7,1°..131,9° | 3,41 m/s (0,83 s) | 101/124 (máx. 19,3° `codo.L.lado`) | — |
| `rodar-atras` | **Rapier3D** | 0,30 s | 3,8 cm | 0,0 cm | 6,7°..120,3° | 79,5°..145,0° | 3,09 m/s (0,52 s) | 5/105 (máx. 11,0° `espalda.dobla`) | 5,30 ms |
| `andando` | **Rapier3D** | 0,45 s | 5,4 cm | 0,0 cm | 8,1°..145,2° | -2,0°..72,1° | 4,34 m/s (0,83 s) | 73/89 (máx. 43,9° `cadera.L.abre`) | 2,78 ms |
| `corriendo` | **Rapier3D** | 0,40 s | 6,0 cm | 0,0 cm | -2,5°..101,6° | -2,0°..117,1° | 6,86 m/s (0,65 s) | 11/92 (máx. 28,5° `hombro.R.cruza`) | 1,87 ms |
| `parado` | **Rapier3D** | 0,30 s | 0,0 cm | 0,0 cm | -1,5°..145,1° | 11,4°..145,0° | 3,97 m/s (0,70 s) | 0/98 (0,0°) | 2,08 ms |

*(Nota: la primera simulación de la sesión —`rodar-atras`— incluye el calentamiento JIT/WASM en Chromium: 5,30 ms/cuadro; las siguientes ya estabilizadas corren en 1,87–2,78 ms/cuadro.)*

## Tiras de 8 fotos de lado (misma escala)
- `fotos/rodar-atras-mano.jpg` (caída de siempre, 0,00 s – 1,60 s)
- `fotos/rodar-atras-rapier.jpg` (con Rapier, 0,00 s – 1,60 s)
- `fotos/andando-rapier.jpg` (con Rapier, 0,25 s – 1,65 s)
- `fotos/corriendo-rapier.jpg` (con Rapier, 0,20 s – 1,60 s)
- `fotos/parado-rapier.jpg` (con Rapier, 0,15 s – 1,65 s)

## Qué se ve mal (veredicto tras la 2.ª tanda)
Tras dos tandas de ajuste **se para y se informa honestamente**: aunque Rapier aporta peso real al impacto, evita que la cabeza atraviese el suelo (0,0 cm en las 4 caídas) y mantiene codos y rodillas dentro de `TOPES`, **todavía se nota comportamiento de muñeco de trapo en las caídas completas**:
1. **`andando` (1,05 s – 1,45 s):** al apoyar las manos el impulso le hace volcar sobre la coronilla con la cadera levantada, la pierna izquierda abierta de forma forzada (`cadera.L.abre` -43,9°) y los brazos enredados bajo la cabeza.
2. **`parado` (1,01 s – 1,65 s):** pese a dar 0/98 excesos y 0,0 cm de hundimiento, cae primero de rodillas y queda encogido con la frente al suelo en lugar de frenar el torso con los brazos extendidos por delante.
3. **`corriendo` (0,80 s – 1,60 s):** aunque a 0,60 s lanza bien los brazos hacia delante y el golpe tiene peso real, al tocar el suelo los codos ceden demasiado rápido, los brazos quedan atrapados bajo el pecho (`hombro.R.cruza` +28,5°) y las manos se hunden 6,0 cm en el pico del impacto.
4. **`rodar-atras` (0,91 s – 1,60 s):** cae con más peso inicial que la animación a mano y reduce los excesos de 101/124 a 5/105, pero al tocar el suelo queda tendido boca arriba sin poder rodar ni levantarse por sí solo.
5. **Autocolisión desactivada entre miembros:** para evitar rebotes explosivos en el solver, los segmentos solo chocan contra el suelo; en impactos fuertes (`corriendo`, `andando`) un antebrazo puede rozar o cruzarse con el tronco/pierna.
6. **Dedos rígidos:** la mano es un bloque rígido en física; al apoyar no abre ni flexiona los dedos contra el suelo.

**Conclusión para «Pulir movimientos»:** Rapier puro no sustituye hoy a las caídas animadas de Nosala (se necesitaría un controlador activo de seguimiento de pose completa o un sistema híbrido que mezcle física en el impacto y animación al rodar y levantarse).
