/* AQVILA · MAPAS-4 — datos del mapa vivo de Italia (el mismo motor que Grecia: mapa-grecia*.js, a través de mapa-region.js).
   Sin pantalla: corre también en Node. AQUÍ SOLO SE DICE DÓNDE ESTÁ CADA COSA Y CÓMO SE PINTA. Las reglas y cifras son de js/game.js y js/data.js.
   Época: la de la campaña de Roma, 280 a.C. (llega Pirro). Coordenadas en grados (lon, lat). 1 unidad del mapa = 10 km.
   Ciudades: las de D.CITIES (js/data.js) que caen en el marco, con el MISMO id, pero en su sitio real (el de data.js es aproximado;
   la diferencia mayor es Volsinii, que aquí está en la peña de Orvieto). Geografía y fuentes en gobierno/historia/MAPAS-4-mapa-italia.md. */

export const MARCO = { x0: 6.5, x1: 19.0, y0: 36.5, y1: 46.8, nx: 1728, nz: 1906, lon0: 12.75, lat0: 41.65, kx: 8.32, kz: 11.13 };
export const X = lon => (lon - MARCO.lon0) * MARCO.kx, Z = lat => -(lat - MARCO.lat0) * MARCO.kz;

export const TXT = { n: 'Italia', carta: 'ITALIA', entera: 'Italia entera', corazon: 'Las ciudades', lejos: 'Italia y sus mares', ciudad: 'La ciudad, de cerca', lujo: 'Lujo: solo en algunas ciudades', vientos: ['Favonio', 'Euro'] };

/* Recursos básicos: los de Grecia (mismo juego). Lujos: los bienes especiales de las ciudades de la campaña (D.CITIES[id].esp). */
export const BASICOS = {
  grano: { n: 'Grano', color: '#d9a92b' },
  madera: { n: 'Madera', color: '#4f7a3a' },
  piedra: { n: 'Piedra', color: '#b9b4a6' },
  hierro: { n: 'Hierro', color: '#6b7280' }
};
export const LUJOS = {
  sal: { n: 'Sal', color: '#eef0ee' },
  vino: { n: 'Vino', color: '#7b2346' },
  caballos: { n: 'Caballos', color: '#8a5a33' },
  pieles: { n: 'Pieles', color: '#9a7350' },
  marmol: { n: 'Mármol', color: '#e8e4da' },
  purpura: { n: 'Púrpura', color: '#8b2f7a' },
  maderanaval: { n: 'Madera de barcos', color: '#6d4c2f' },
  hierro: { n: 'Hierro', color: '#6b7280' }
};

/* Las ciudades de la campaña en el marco. costa: puerto propio. puerto: dónde fondean los barcos. lujo: su bien (el de data.js).
   et: hacia dónde cae la etiqueta. casas: tamaño del caserío (300 = Atenas). */
export const POLIS = [
  { id: 'roma', et: 'der', n: 'Roma', lon: 12.485, lat: 41.892, costa: false, puerto: [12.235, 41.73], puertoN: 'Ostia', lujo: 'sal', lujoDe: 'salinas de la boca del Tíber', color: '#9b1c1c', pri: 1, casas: 300 },
  { id: 'capua', et: 'der', n: 'Capua', lon: 14.255, lat: 41.083, costa: false, puerto: [14.09, 40.815], puertoN: 'Dicearquía', lujo: 'caballos', lujoDe: 'la caballería campana', color: '#b0603a', pri: 1, casas: 270 },
  { id: 'neapolis', et: 'abajo', n: 'Neapolis', lon: 14.25, lat: 40.848, costa: true, puerto: [14.26, 40.82], puertoN: 'Puerto de Neapolis', lujo: 'sal', lujoDe: 'salinas de la costa', color: '#3d6fa8', pri: 2, casas: 220 },
  { id: 'tarentum', et: 'der', n: 'Tarentum', lon: 17.24, lat: 40.472, costa: true, puerto: [17.2, 40.455], puertoN: 'Puerto de Tarento', lujo: 'caballos', lujoDe: 'los jinetes tarentinos', color: '#2f5fa8', pri: 1, casas: 270 },
  { id: 'volsinii', et: 'izq', n: 'Volsinii', lon: 12.112, lat: 42.718, costa: false, lujo: 'hierro', lujoDe: 'el hierro de Etruria', color: '#6a4a8c', pri: 2, casas: 190 },
  { id: 'perusia', et: 'der', n: 'Perusia', lon: 12.389, lat: 43.112, costa: false, lujo: 'maderanaval', lujoDe: 'los bosques del Tíber alto', color: '#7a5a9a', pri: 3, casas: 170 },
  { id: 'clusium', et: 'izq', n: 'Clusium', lon: 11.948, lat: 43.017, costa: false, lujo: 'maderanaval', lujoDe: 'los bosques del Clanis', color: '#7a5a9a', pri: 3, casas: 160 },
  { id: 'rusellae', et: 'izq', n: 'Rusellae', lon: 11.16, lat: 42.83, costa: false, lujo: 'maderanaval', lujoDe: 'los bosques de la Maremma', color: '#7a5a9a', pri: 3, casas: 140 },
  { id: 'mediolanum', et: 'der', n: 'Mediolanum', lon: 9.19, lat: 45.464, costa: false, lujo: 'pieles', lujoDe: 'los rebaños y cazas de los ínsubres', color: '#3f7a3a', pri: 2, casas: 160 },
  { id: 'messana', et: 'der', n: 'Messana', lon: 15.553, lat: 38.193, costa: true, puerto: [15.575, 38.19], puertoN: 'Puerto de Mesina', lujo: 'vino', lujoDe: 'el vino de Mamertino', color: '#8c3d3d', pri: 2, casas: 190 },
  { id: 'syracusae', et: 'der', n: 'Syracusae', lon: 15.287, lat: 37.075, costa: true, puerto: [15.32, 37.06], puertoN: 'Puerto Grande', lujo: 'marmol', lujoDe: 'las canteras (latomías)', color: '#3a7f8c', pri: 1, casas: 300 },
  { id: 'agrigentum', et: 'izq', n: 'Agrigentum', lon: 13.585, lat: 37.305, costa: false, puerto: [13.565, 37.255], puertoN: 'Emporio', lujo: 'vino', lujoDe: 'viñas y olivares de Acragante', color: '#8c6a3d', pri: 2, casas: 240 },
  { id: 'panormus', et: 'der', n: 'Panormus', lon: 13.36, lat: 38.118, costa: true, puerto: [13.385, 38.145], puertoN: 'Puerto de Panormo', lujo: 'sal', lujoDe: 'salinas', color: '#a06a2c', pri: 2, casas: 210 },
  { id: 'lilybaeum', et: 'izq', n: 'Lilybaeum', lon: 12.44, lat: 37.8, costa: true, puerto: [12.415, 37.8], puertoN: 'Puerto de Lilibeo', lujo: 'sal', lujoDe: 'salinas de Mozia', color: '#a06a2c', pri: 3, casas: 180 },
  { id: 'carales', et: 'der', n: 'Carales', lon: 9.115, lat: 39.222, costa: true, puerto: [9.11, 39.2], puertoN: 'Puerto de Carales', lujo: 'sal', lujoDe: 'salinas del estanque', color: '#a06a2c', pri: 3, casas: 160 },
  { id: 'carthago', et: 'der', n: 'Carthago', lon: 10.323, lat: 36.853, costa: true, puerto: [10.34, 36.84], puertoN: 'Cotón', lujo: 'purpura', lujoDe: 'tintes fenicios', color: '#a06a2c', pri: 1, casas: 300 }
];

/* cómo es cada ciudad (mismas claves que FORMA de mapa-grecia-vida.js: nR calles, acro*: su peña, reticula: calles en cuadrícula,
   aldeas: varias aldeas, muralla: cerca de piedra). Reconstrucción probable, con fuente en el documento de historia. */
export const FORMA = {
  roma: { nR: 8, acroD: 0.32, acroR: 0.14, acroAng: 2.6, alto: 2.2, muralla: true },          // Capitolio y muralla serviana
  capua: { reticula: 0.05, est: 1.2, ang: 0, muralla: true },                                  // llanura, trazado regular
  neapolis: { reticula: 0.42, est: 1.4, ang: 0.42, acroD: 0.5, acroR: 0.12, alto: 1.4 },       // trazado hipodámico (plateiai)
  tarentum: { nR: 6, est: 1.8, ang: 0.3, acroD: 0.6, acroR: 0.12, alto: 1 },                   // en la lengua entre los dos mares
  volsinii: { nR: 6, acroD: 0, acroR: 0.55, alto: 3.5, muralla: true },                        // sobre la peña de toba de Orvieto
  perusia: { nR: 6, acroD: 0, acroR: 0.4, alto: 3, muralla: true },
  clusium: { nR: 5, acroD: 0, acroR: 0.35, alto: 2.2, muralla: true },
  rusellae: { nR: 5, acroD: 0.2, acroR: 0.3, alto: 2.4, muralla: true },
  mediolanum: { aldeas: 3 },                                                                   // oppidum de los ínsubres
  messana: { nR: 6, est: 1.6, ang: 1.4 },
  syracusae: { nR: 8, est: 1.5, ang: 0.7, acroD: 0.6, acroR: 0.16, acroAng: 3.6, alto: 1.2, muralla: true },   // Ortigia y Acradina
  agrigentum: { reticula: 0.1, est: 1.4, ang: 0.2, acroD: 0.55, acroR: 0.16, acroAng: 1.6, alto: 3 },
  panormus: { nR: 6, est: 1.5, ang: 0.2 },
  lilybaeum: { reticula: 0.3, est: 1.4, ang: 0.3, muralla: true },
  carales: { nR: 5, acroD: 0.5, acroR: 0.15, alto: 2 },
  carthago: { nR: 8, acroD: 0.4, acroR: 0.16, acroAng: 4.0, alto: 1.8, muralla: true }        // Birsa
};

/* Zonas de recursos básicos: cada uno en 3 o más comarcas. r en km. */
export const ZONAS = [
  { t: 'grano', n: 'Llanura del Po', lon: 10.6, lat: 45.1, r: 55 },
  { t: 'grano', n: 'Campania', lon: 14.3, lat: 41.0, r: 24 },
  { t: 'grano', n: 'Campiña del Lacio', lon: 12.75, lat: 41.62, r: 16 },
  { t: 'grano', n: 'Apulia', lon: 15.65, lat: 41.45, r: 32 },
  { t: 'grano', n: 'Sicilia de los trigales', lon: 14.0, lat: 37.55, r: 42 },
  { t: 'grano', n: 'Llanura de Catania', lon: 14.9, lat: 37.4, r: 14 },
  { t: 'grano', n: 'Valle del Bagradas', lon: 9.8, lat: 36.75, r: 26 },
  { t: 'madera', n: 'Sila', lon: 16.5, lat: 39.3, r: 28 },
  { t: 'madera', n: 'Apeninos', lon: 13.4, lat: 42.3, r: 38 },
  { t: 'madera', n: 'Selva Ciminia', lon: 12.18, lat: 42.38, r: 13 },
  { t: 'madera', n: 'Córcega', lon: 9.1, lat: 42.2, r: 34 },
  { t: 'madera', n: 'Alpes', lon: 9.8, lat: 46.25, r: 45 },
  { t: 'piedra', n: 'Mármol de Luna', lon: 10.12, lat: 44.08, r: 9 },
  { t: 'piedra', n: 'Travertino de Tíbur', lon: 12.75, lat: 41.95, r: 8 },
  { t: 'piedra', n: 'Toba de Campania', lon: 14.12, lat: 40.86, r: 8 },
  { t: 'piedra', n: 'Latomías de Siracusa', lon: 15.27, lat: 37.09, r: 6 },
  { t: 'hierro', n: 'Isla de Elba', lon: 10.3, lat: 42.78, r: 12 },
  { t: 'hierro', n: 'Montes Metalíferos', lon: 11.0, lat: 43.15, r: 16 },
  { t: 'hierro', n: 'Montes de Sulcis', lon: 8.6, lat: 39.3, r: 20 }
];

/* Caminos de tierra y calzadas del 280 a.C. (la Vía Apia es del 312; la Aurelia y la Flaminia, posteriores, no salen) */
export const CAMINOS = [
  [[12.485, 41.892], [12.56, 41.82], [12.66, 41.73], [12.9, 41.5], [13.06, 41.4], [13.25, 41.32], [13.42, 41.37], [13.6, 41.31], [13.8, 41.25], [14.0, 41.17], [14.255, 41.083]],   // Vía Apia
  [[12.485, 41.892], [12.68, 41.78], [12.95, 41.68], [13.25, 41.62], [13.5, 41.55], [13.8, 41.43], [14.05, 41.24], [14.255, 41.083]],   // Vía Latina
  [[12.485, 41.892], [12.6, 41.93], [12.8, 41.96], [13.05, 42.03], [13.41, 42.08]],   // Vía Valeria (hasta Alba Fucens)
  [[12.485, 41.892], [12.55, 42.0], [12.65, 42.15], [12.86, 42.4]],   // Vía Salaria (hacia Reate)
  [[12.485, 41.892], [12.4, 42.02], [12.3, 42.25], [12.2, 42.45], [12.112, 42.718], [11.97, 42.88], [11.948, 43.017], [12.18, 43.08], [12.389, 43.112]],   // camino de Etruria
  [[12.112, 42.718], [11.8, 42.74], [11.45, 42.78], [11.16, 42.83]],
  [[14.255, 41.083], [14.25, 40.95], [14.25, 40.848]],
  [[14.255, 41.083], [14.5, 41.1], [14.78, 41.13], [15.1, 41.1], [15.56, 41.2], [16.0, 41.0], [16.5, 40.75], [16.9, 40.6], [17.1, 40.56], [17.24, 40.472]],   // por el Samnio y Apulia a Tarento
  [[15.553, 38.193], [15.4, 38.1], [15.2, 37.9], [15.05, 37.7], [14.95, 37.45], [15.0, 37.25], [15.15, 37.12], [15.287, 37.075]],
  [[13.36, 38.118], [13.45, 37.85], [13.55, 37.6], [13.585, 37.305]],
  [[12.44, 37.8], [12.7, 37.95], [13.0, 38.02], [13.36, 38.118]]
];

/* Lagos que el relieve da como tierra llana y se pintan como agua (como el Copais de Grecia). rx, rz en km; hmax: altura del agua (m), lo que sube más no es lago.
   El Fucino se desecó en el siglo XIX: en el 280 a.C. era un lago grande. */
export const LAGOS = [
  { n: 'Trasimeno', lon: 12.1, lat: 43.14, rx: 7.5, rz: 6, hmax: 300 },
  { n: 'Lago Volsiniense', lon: 11.93, lat: 42.6, rx: 6, rz: 6.5, hmax: 345 },
  { n: 'Fucino', lon: 13.55, lat: 42.0, rx: 8, rz: 5.5, hmax: 700 },
  { n: 'Benaco', lon: 10.66, lat: 45.62, rx: 7, rz: 20, hmax: 110 },
  { n: 'Lario', lon: 9.27, lat: 45.98, rx: 4, rz: 18, hmax: 250 },
  { n: 'Verbano', lon: 8.6, lat: 45.95, rx: 4, rz: 22, hmax: 240 }
];

/* Nombres sobre el mapa (mismas clases que Grecia). Nombres de época en su forma española. */
export const LUGARES = [
  { n: 'Mar Tirreno', c: 'mar', lon: 11.1, lat: 40.5 }, { n: 'Mar Adriático', c: 'mar', lon: 15.2, lat: 43.2 }, { n: 'Mar Jónico', c: 'mar', lon: 17.9, lat: 38.2 },
  { n: 'Mar Ligur', c: 'mar', lon: 8.7, lat: 43.75, a: [10, 90] }, { n: 'Mar de Cerdeña', c: 'mar', lon: 7.2, lat: 39.4, a: [10, 90] }, { n: 'Mar de Sicilia', c: 'mar', lon: 12.0, lat: 36.9, a: [10, 90] },
  { n: 'Golfo de Tarento', c: 'golfo', lon: 17.1, lat: 39.95 }, { n: 'Cráter (golfo de Neapolis)', c: 'golfo', lon: 14.15, lat: 40.7 }, { n: 'Estrecho de Mesina', c: 'golfo', lon: 15.62, lat: 38.24, a: [1.5, 20] },
  { n: 'Etruria', c: 'region', lon: 11.55, lat: 43.2 }, { n: 'Lacio', c: 'region', lon: 12.95, lat: 41.72 }, { n: 'Campania', c: 'region', lon: 14.45, lat: 40.98 },
  { n: 'Samnio', c: 'region', lon: 14.6, lat: 41.5 }, { n: 'Apulia', c: 'region', lon: 16.0, lat: 41.1 }, { n: 'Lucania', c: 'region', lon: 15.9, lat: 40.4 },
  { n: 'Brucio', c: 'region', lon: 16.35, lat: 39.1 }, { n: 'Umbría', c: 'region', lon: 12.65, lat: 42.95 }, { n: 'Piceno', c: 'region', lon: 13.5, lat: 43.1 },
  { n: 'Galia Cisalpina', c: 'region', lon: 10.0, lat: 45.25 }, { n: 'Liguria', c: 'region', lon: 8.6, lat: 44.35 }, { n: 'África', c: 'region', lon: 9.3, lat: 36.7 },
  { n: 'Sicilia', c: 'islaG', lon: 14.2, lat: 37.62 }, { n: 'Cerdeña', c: 'islaG', lon: 9.0, lat: 40.05 }, { n: 'Córcega', c: 'islaG', lon: 9.05, lat: 42.15 },
  { n: 'Ilva (Elba)', c: 'isla', lon: 10.25, lat: 42.77 }, { n: 'Lípara', c: 'isla', lon: 14.95, lat: 38.48 }, { n: 'Capri', c: 'isla', lon: 14.24, lat: 40.55, a: [1, 14] }, { n: 'Égadas', c: 'isla', lon: 12.3, lat: 37.98 },
  { n: 'Etna', c: 'monte', lon: 15.0, lat: 37.75, a: [1.5, 60] }, { n: 'Vesubio', c: 'monte', lon: 14.43, lat: 40.82 }, { n: 'Apeninos', c: 'monte', lon: 13.7, lat: 42.35, a: [6, 80] },
  { n: 'Alpes', c: 'monte', lon: 9.9, lat: 46.4, a: [8, 120] }, { n: 'Monte Albano', c: 'monte', lon: 12.7, lat: 41.74 }, { n: 'Monte Gárgano', c: 'monte', lon: 15.95, lat: 41.8 },
  { n: 'Sila', c: 'monte', lon: 16.5, lat: 39.3 }, { n: 'Monte Érix', c: 'monte', lon: 12.59, lat: 38.04, a: [0.8, 9] }, { n: 'Monte Circeo', c: 'monte', lon: 13.05, lat: 41.23, a: [0.8, 9] },
  { n: 'Río Tíber', c: 'golfo', lon: 12.36, lat: 42.3, a: [1.5, 16] }, { n: 'Río Po', c: 'golfo', lon: 10.8, lat: 45.03, a: [3, 30] }, { n: 'Río Arno', c: 'golfo', lon: 10.9, lat: 43.72, a: [1.5, 14] },
  { n: 'Río Volturno', c: 'golfo', lon: 14.1, lat: 41.17, a: [1.5, 12] },
  { n: 'Trasimeno', c: 'golfo', lon: 12.1, lat: 43.14, a: [1.5, 16] }, { n: 'Lago Volsiniense', c: 'golfo', lon: 11.93, lat: 42.6, a: [1.5, 14] }, { n: 'Fucino', c: 'golfo', lon: 13.55, lat: 42.0, a: [1.5, 16] },
  { n: 'Benaco', c: 'golfo', lon: 10.66, lat: 45.62, a: [1.5, 18] },
  { n: 'Ostia', c: 'lugar', lon: 12.29, lat: 41.755 }, { n: 'Veyes', c: 'lugar', lon: 12.4, lat: 42.02, s: 'ruina' }, { n: 'Tarquinia', c: 'lugar', lon: 11.76, lat: 42.25 },
  { n: 'Cumas', c: 'lugar', lon: 14.055, lat: 40.85 }, { n: 'Pompeya', c: 'lugar', lon: 14.49, lat: 40.75 }, { n: 'Tíbur', c: 'lugar', lon: 12.8, lat: 41.96 },
  { n: 'Preneste', c: 'lugar', lon: 12.89, lat: 41.84 }, { n: 'Alba Fucens', c: 'lugar', lon: 13.41, lat: 42.08 }, { n: 'Benevento', c: 'lugar', lon: 14.78, lat: 41.13 },
  { n: 'Heraclea', c: 'lugar', lon: 16.63, lat: 40.21, a: [0, 22] }, { n: 'Ásculo', c: 'lugar', lon: 15.56, lat: 41.2, a: [0, 22] }, { n: 'Regio', c: 'lugar', lon: 15.65, lat: 38.11 },
  { n: 'Crotona', c: 'lugar', lon: 17.13, lat: 39.08 }, { n: 'Turios', c: 'lugar', lon: 16.5, lat: 39.72 }, { n: 'Metaponto', c: 'lugar', lon: 16.82, lat: 40.38 },
  { n: 'Brundisio', c: 'lugar', lon: 17.94, lat: 40.64 }, { n: 'Ancona', c: 'lugar', lon: 13.51, lat: 43.62 }, { n: 'Sena Gálica', c: 'lugar', lon: 13.22, lat: 43.72 },
  { n: 'Pisa', c: 'lugar', lon: 10.4, lat: 43.72 }, { n: 'Génova', c: 'lugar', lon: 8.93, lat: 44.41 }, { n: 'Populonia', c: 'lugar', lon: 10.49, lat: 42.99 },
  { n: 'Cere', c: 'lugar', lon: 12.1, lat: 42.0 }, { n: 'Anzio', c: 'lugar', lon: 12.63, lat: 41.45 }, { n: 'Gela', c: 'lugar', lon: 14.25, lat: 37.07 },
  { n: 'Selinunte', c: 'lugar', lon: 12.82, lat: 37.585 }, { n: 'Segesta', c: 'lugar', lon: 12.83, lat: 37.94 }, { n: 'Catania', c: 'lugar', lon: 15.09, lat: 37.5 },
  { n: 'Tauromenio', c: 'lugar', lon: 15.29, lat: 37.85 }, { n: 'Himera', c: 'lugar', lon: 13.82, lat: 37.97, s: 'ruina' }, { n: 'Nora', c: 'lugar', lon: 9.015, lat: 38.985 },
  { n: 'Tarros', c: 'lugar', lon: 8.44, lat: 39.875 }, { n: 'Olbia', c: 'lugar', lon: 9.5, lat: 40.92 }, { n: 'Alalia', c: 'lugar', lon: 9.51, lat: 42.11 },
  { n: 'Útica', c: 'lugar', lon: 10.06, lat: 37.06 }, { n: 'Hipona Diarrito', c: 'lugar', lon: 9.87, lat: 37.27 }, { n: 'Clupea', c: 'lugar', lon: 11.1, lat: 36.85 }
];

/* Vistas de cámara de capturas y botones: centro (lon, lat) y ancho de pantalla en decenas de km (en vertical) */
export const VISTAS = {
  entera: { lon: 12.75, lat: 41.6, a: 104 }, corazon: { lon: 13.3, lat: 41.4, a: 30 }, comarca: { lon: 12.55, lat: 41.85, a: 3.2 },
  lacio: { lon: 12.7, lat: 41.75, a: 9 }, sicilia: { lon: 14.1, lat: 37.65, a: 32 }, campania: { lon: 14.3, lat: 40.95, a: 9 }
};
