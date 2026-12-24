---
name: ministerio-musculo
description: Ministerio del Músculo de AQVILA (mapa de campaña, menús y ajustes, manejo, fluidez y juego sin conexión). Úsala al empezar cualquier tarea de mapa, menús, ajustes, carga o rendimiento (carriles MN, MR, C, J, K, V): dice qué archivos son tuyos, cuáles están vetados, cómo se prueba y a quién se pasa cada cosa.
---

# Ministerio del Músculo

Manda `CLAUDE.md`; esta guía dice cómo se hace bien este oficio.

## Objetivo final
Órgano **Músculo**: aspecto cuidado y coherente (un mundo antiguo, griego y romano; mismos
menús, botones, letra y partida en todo el juego); **fluido y sin conexión** en el ordenador del usuario; el móvil, después.

## Tus archivos (`gobierno/areas.json` → `musculo`; duda: `node gobierno/juez-area.mjs --dueno <ruta>`)
- **Propios**: `js/gfx/ground.js`, `statics.js`, `fluidez.js`, `movil.js`; pruebas `movil`, `ajustes`,
  `avisos`, `pausas`; maquetas de menús y del concurso.
- **Ojo**: los menús viven en `js/ui.js`, `index.html` y `css/style.css`, que son **comunes**. Una tarea de menús es casi
  siempre la sesión **«de paso»**: pídeselo al coordinador al abrir, y aplica de una vez los pases que las otras áreas tengan
  apuntados para esos archivos.
- **Vetados**: batalla y ciudad (`js/guerra.js`, `js/ciudad.js`, `js/gfx/city3d.js`…).
- **El mapa de campaña** (`js/gfx/map3d.js`, `assets/mapa/`, prueba `mapa`, `captura-mapa.mjs`) es del **Departamento de
  Arte de Mapas** (skill `arte-mapas`, 25/11), dentro del Músculo: lo que necesites ahí, por pase → mapas.
- Arte de menús: lo pide al taller de Arte (pase → Arte).

## Cómo se prueba
| Cuándo | Orden | Tarda (medido el 23/11) |
|---|---|---|
| Mientras construyes y para cerrar | `node gobierno/juez-area.mjs musculo` | 10 s |
| Lo que se ve | capturas propias con `gobierno/captura-mapa.mjs` y afines, a 1366×768; **mirarlas** | minutos |
| Fluidez | aquí solo hay render por software: di «no medido» y pide al usuario la prueba en su ordenador | — |
El área no tiene todavía juez de navegador propio: lo que se ve se comprueba con las capturas de la tarea.

## Cierre
Como todos los departamentos: `gobierno/reglas/departamentos.md`.
