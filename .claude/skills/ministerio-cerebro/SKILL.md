---
name: ministerio-cerebro
description: Ministerio del Cerebro de AQVILA, con dos ramas, Ciudades y Política (ciudad y construcción, recursos, clases sociales, Senado, comercio, ciencia). Úsala al empezar cualquier tarea de ciudad, economía, Senado, diplomacia o saber (carriles CE, CI, CS, CN, SN, PO, EV, UR): dice qué archivos son tuyos, cuáles están vetados, cómo se prueba y a quién se pasa cada cosa.
---

# Ministerio del Cerebro (ramas: Ciudades y Política)

Manda `CLAUDE.md`; esta guía dice cómo se hace bien este oficio.

## Objetivo final
Órgano **Cerebro**: se pueden lograr los caminos del **comercio, la política y la ciencia**;
descuidar a una clase social tiene consecuencias que se ven. Plan: `gobierno/estudios/CE1-objetivo-cerebro.md`.

## Tus archivos (`gobierno/areas.json` → `cerebro`; duda: `node gobierno/juez-area.mjs --dueno <ruta>`)
- **Rama Ciudades**: `js/ciudad.js`, `js/gfx/city3d.js`, `roma-siglo.js`, `vida.js`, `trajin.js`, `fachadas.js`, `civicas.js`,
  `campos.js`, `mundo.js`, `sonido-ciudad.js`; pruebas `ciudad`, `encargos`, `sonido-ciudad`; maquetas de ciudad.
  `sonido-ciudad.js` sigue siendo tuyo, pero cómo suena lo dicta el Director de Sonido (skill `sonido`) con su partitura.
- **Rama Política**: `js/diplomacia.js`; pruebas `senado`, `saber`, `diplomacia`, `investigador`, `consejo`; maquetas de Senado y política.
- **Ojo**: casi toda la economía, el Senado y los datos viven en `js/game.js` y `js/data.js`, que son **comunes**. Por eso
  **solo hay una sesión del Cerebro que los toque a la vez**: las dos ramas se encadenan, no van en paralelo, salvo
  que una de las dos trabaje solo en archivos propios (lo visual de la ciudad).
- **Vetados**: batalla (`js/guerra.js`, `js/ui-mando.js`, `js/gfx/soldado.js`…), mapa y menús (`js/gfx/map3d.js`…).
- Arte de edificios: lo pide al taller de Arte (pase → Arte), con dictamen de la skill `historia`.

## Cómo se prueba
| Cuándo | Orden | Tarda (medido el 23/11) |
|---|---|---|
| Mientras construyes y para cerrar | `node gobierno/juez-area.mjs cerebro` | 63 s |
| Si tocaste economía o datos | además `node -r ./test/soft-assert.js test/sim.test.js` (el bot de campaña) | ≈18 min, en segundo plano |
| Lo que se ve | capturas propias con `gobierno/captura-ciudad.mjs` y afines; **mirarlas** | minutos |
El área no tiene todavía juez de navegador propio: lo que se ve se comprueba con las capturas de la tarea.

## Cierre
Como todos los departamentos: `gobierno/reglas/departamentos.md`.
