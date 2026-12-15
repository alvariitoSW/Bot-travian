# MAPAS-4 · Mapa vivo de Italia: geografía, época y fuentes

Datos en `js/gfx/mapa-italia-datos.js`. Época: 280 a.C. (la de la campaña de Roma). Para el Departamento de historia.

## Ciudades (las 16 de `D.CITIES` que caen en el marco, con el mismo id)
Sitio real de cada una (no el aproximado de `js/data.js`). Diferencias mayores con data.js: Volsinii (aquí en la peña de Orvieto,
Velzna, la que Roma arrasó en 264 a.C.; data.js la pone 0,5° al noroeste), Capua (Santa Maria Capua Vetere) y Agrigentum
(la colina de Acragante, no la costa). **Pase al Cerebro**: si se corrigen en data.js, el salto al entrar en el mapa de cerca desaparece.
Forma de cada ciudad (FORMA): reconstrucción probable. Roma con el Capitolio y la muralla serviana (Livio 6.32); Neapolis y Agrigentum
con trazado regular griego; Volsinii, Perusia, Clusium y Rusellae sobre su cerro con muralla etrusca; Mediolanum como oppidum de aldeas
(Polibio 2.34); Siracusa con Ortigia (Tucídides 6.3); Cartago con la Birsa (Apiano, Púnica 95). **Dictamen: probable / licencia de juego.**

## Caminos (280 a.C.)
- Vía Apia, Roma–Capua (312 a.C., Apio Claudio; Livio 9.29). **Histórico.**
- Vía Latina, Roma–Capua por el interior (camino antiguo, anterior a la Apia; Estrabón 5.3.9). **Histórico.**
- Vía Valeria hasta Alba Fucens (colonia del 303 a.C.; Livio 10.1) y Vía Salaria hacia Reate (camino de la sal, muy antiguo). **Histórico.**
- Camino de Etruria Roma–Volsinii–Clusium–Perusia y ramal a Rusellae: caminos de tierra, sin calzada (la Cassia y la Aurelia son posteriores). **Probable.**
- Capua–Benevento–Ásculo–Tarento y los de Sicilia: caminos de tierra (la Apia no llega a Tarento hasta después del 268). **Probable.**
- No salen la Aurelia (241), la Flaminia (220) ni la Emilia (187).

## Lugares
Heraclea (280) y Ásculo (279), batallas de Pirro; Benevento (275). Veyes en ruinas (tomada en 396; Livio 5.21). Himera en ruinas (409).
Ariminum no sale: es colonia del 268. Lago Fucino: lago hasta su desecación en el siglo XIX (Suetonio, Claudio 20, ya intentó vaciarlo):
**histórico**. Lagos con su nombre latino (Benaco, Lario, Verbano; Plinio, HN 2.224 y 3.131).

## Recursos (comarcas)
Grano: llanura del Po (Polibio 2.15), Campania, Apulia, Sicilia (Cicerón, Verrinas 2.3), valle del Bagradas. Madera: Sila (Dionisio 20.15),
Apeninos, Selva Ciminia (Livio 9.36), Córcega (Teofrasto, HP 5.8), Alpes. Piedra: mármol de Luna, travertino de Tíbur, toba de Campania,
latomías de Siracusa. Hierro: Elba y Populonia (Diodoro 5.13), Montes Metalíferos, Sulcis en Cerdeña. Lujos: los bienes de la campaña
(`D.CITIES[id].esp`), para que el mapa y el juego digan lo mismo. **Dictamen: histórico, con las cifras como licencia de juego.**

## Relieve
Terrain Tiles (SRTM, GMTED2010, ETOPO1, EU-DEM), ver `assets/mapa-italia/LICENSE.txt`. Costa actual: el delta del Po, la laguna veneta y
la costa de Ostia avanzaron desde la Antigüedad (la costa del 280 a.C. estaba más adentro). **Licencia de juego** (como en Grecia).
