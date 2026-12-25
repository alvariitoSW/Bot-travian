/* AQVILA · campaña de Alejandro: persas e indios. Apunta en las tablas del soldado nuevo (soldado.js, testudo.js) sus colores, su equipo y sus posturas.
   Los modelos los hace tools/alejandro/disfraza.py (assets/soldados/persa-*, indio-*) y los jinetes y elefantes, tools/alejandro/hornea.py (assets/units).
   Colores: los vivos de los persas, por el «sarcófago de Alejandro» y el mosaico de Issos; el algodón blanco de los indios, por Arriano (Indica 16). El reparto exacto es licencia de juego. */
import { PUEBLOS, EQUIPO } from './soldado.js';
import { MANERAS } from './testudo.js';
const PERSA = { pelo: [[0.30, 0.27, 0.26], [0.80, 0.70, 0.60]], barba: [0.09, 0.07, 0.05], piel: [[1.0, 0.90, 0.82], [0.74, 0.61, 0.52]],
  telas: ['#6a3f96', '#7a3a8a', '#c9963a', '#4a4f96', '#8a3550', '#5c3a8c'], escudos: ['#8a6a3a', '#7a4a8a', '#9a7a4a', '#6a3f8a'] };
const INDIO = { pelo: [[0.25, 0.22, 0.22], [0.45, 0.40, 0.38]], barba: [0.06, 0.05, 0.05], piel: [[0.62, 0.48, 0.40], [0.36, 0.26, 0.20]],
  telas: ['#e8dfcc', '#f0e8d6', '#d9cbb0', '#e2a24a', '#efe6d2', '#cf7f34'], escudos: ['#b06a1c', '#a8803c', '#c08a3a', '#8f5a24'] };
Object.assign(PUEBLOS, { persa: PERSA, indio: INDIO, 'persa-ligero': PERSA, 'persa-guardia': PERSA, 'indio-ligero': INDIO, 'indio-infante': INDIO });
EQUIPO['persa-guardia'] = EQUIPO['indio-infante'] = { yelmo: false, capa: false, manos: true };
MANERAS['persa-ligero'] = MANERAS['indio-ligero'] = MANERAS.peltasta;
MANERAS['persa-guardia'] = MANERAS['indio-infante'] = MANERAS.hoplita;
