/* BU1 · La batalla jugada y «Resolver» van con las mismas reglas.
   La capa hombre a hombre de js/batalla/campana.js solo da los gestos de la primera fila: con ella o sin ella, el mismo choque acaba igual.
   Y las habilidades del simulador son las mismas que enseña js/batalla/tropas.js. Uso: node test/bu1-mismas-reglas.test.mjs */
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import * as C from '../js/batalla/campana.js';
import { TROPAS } from '../js/batalla/tropas.js';
const require = createRequire(import.meta.url);
const Z = require('../js/simulador.js');

for (const [tropa, modelo] of Object.entries(C.MODELOS)) {
  const a = Z.HABILIDAD[tropa], b = TROPAS[modelo].habilidad;
  assert(a, 'el simulador conoce la habilidad de ' + tropa);
  for (const k of ['id', 'dura', 'recarga', 'empuje', 'defensa', 'ataque', 'cubre', 'fijo']) assert.equal(a[k], b[k], tropa + '.' + k);
}

const EJ = [[{ hastati: 480, principes: 480, triarii: 240, velites: 240 }, { hoplitas: 960, falange: 480 }], [{ hastati: 360, principes: 360, triarii: 180 }, { galos: 1600 }]];
let usadas = 0;
for (let e = 0; e < EJ.length; e++) for (const sem of [3, 11]) {
  const fin = [];
  for (const vivo of [false, true]) {
    const x = EJ[e].slice(); x.pueblos = ['roma', e ? 'galos' : 'tarento'];
    const S = Z.crear({ semilla: sem + e, ejercitos: x, tacticas: true });
    if (vivo) C.iniciar(S, Z);
    Z.avanzar(S, S.limite + 1);
    usadas += S.man.filter(u => u.listaEn).length;
    fin.push(JSON.stringify([S.resultado && S.resultado.como, S.man.map(u => Math.round(u.n))]));
  }
  assert.equal(fin[1], fin[0], 'mismo final jugando y resolviendo (ejército ' + e + ', semilla ' + sem + ')');
}
assert(usadas > 0, 'los tribunos usan las habilidades');
delete Z.motorCercano;
console.log('BU1: jugar y «Resolver» acaban igual en 4 choques; habilidades iguales a las de tropas.js. OK');
