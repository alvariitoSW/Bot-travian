// AQVILA — CG9: los 12 datos de cada tropa. node test/tropas.test.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const require = createRequire(import.meta.url);
const Tropas = require('../js/tropas.js');
let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }
const LISTA = 'hastati velites principes triarii equites vigiles milicia hoplitas falange peltastas honderos libios iberos galos sagrada jinetes numidas tesalios elefantes general'.split(' ');
const NUM = ['acierto', 'dano', 'perfora', 'carga', 'vida', 'armadura', 'escudo', 'defensa', 'moral', 'resistencia', 'velocidad'];

t('define globalThis.Tropas', () => assert.strictEqual(globalThis.Tropas, Tropas));
t('las 20 tropas tienen los 12 campos', () => {
  assert.strictEqual(LISTA.length, 20);
  for (const id of LISTA) {
    const d = Tropas.datos(id);
    for (const k of NUM) assert.ok(Number.isFinite(d[k]), id + '.' + k);
    assert.ok(d.tiro === null || (typeof d.tiro === 'object' && ['alc', 'dano', 'perfora', 'mun'].every(k => Number.isFinite(d.tiro[k]))), id + '.tiro');
    assert.ok(Tropas.DATOS[id].lleva.length <= 140, id + ' lleva');
    assert.ok(Tropas.DATOS[id].fuente && Tropas.DATOS[id].licencia, id + ' textos');
  }
  assert.strictEqual(Tropas.CAMPOS.length, 12);
});
t('veteranía: novato −1, veterano +1, élite +2; no toca vida ni armadura', () => {
  const [no, c, v, el] = Tropas.NIVELES.map(n => Tropas.datos('hastati', 'roma', n));
  assert.deepStrictEqual(Tropas.NIVELES, ['novato', 'curtido', 'veterano', 'elite']);
  assert.ok(v.acierto === c.acierto + 1 && v.defensa === c.defensa + 1 && v.moral === c.moral + 5);
  assert.ok(no.acierto === c.acierto - 1 && no.defensa === c.defensa - 1 && no.moral === c.moral - 5);
  assert.ok(el.acierto === c.acierto + 2 && el.defensa === c.defensa + 2 && el.moral === c.moral + 10);
  for (const x of [no, v, el]) { assert.strictEqual(x.vida, c.vida); assert.strictEqual(x.armadura, c.armadura); }
  assert.deepStrictEqual(Tropas.NIVELES.map(n => Tropas.VET[n].n), ['Novatos', 'Curtidos', 'Veteranos', 'Élite']);
});
t('de novato a élite: +3 acierto, +3 defensa, +15 moral; precio 0,9 → 1,2', () => {
  for (const id of LISTA) {
    const a = Tropas.datos(id, null, 'novato'), b = Tropas.datos(id, null, 'elite');
    if (b.moral < 100) assert.strictEqual(b.moral - a.moral, 15, id);
    assert.strictEqual(b.acierto - a.acierto, 3, id); assert.strictEqual(b.defensa - a.defensa, 3, id);
    assert.strictEqual(b.vida, a.vida, id); assert.strictEqual(b.armadura, a.armadura, id);
  }
  assert.deepStrictEqual(Tropas.NIVELES.map(n => Tropas.VET[n].precio), [0.9, 1, 1.1, 1.2]);
});

/* DU0a: piezas. Copia de las cifras de CG9 (24/11) antes de las piezas, para comprobar que no se mueven más de ±1. */
const HOY = {
  hastati: [9, 9, 1, 4, 10, 4, 8, 9, 60, 60, 1.6],
  velites: [6, 5, 1, 2, 9, 1, 3, 6, 45, 55, 2],
  principes: [11, 10, 1, 5, 10, 6, 8, 11, 70, 65, 1.5],
  triarii: [10, 10, 2, 4, 10, 7, 8, 15, 85, 75, 1.4],
  equites: [11, 10, 2, 14, 14, 4, 5, 9, 65, 70, 3.6],
  vigiles: [6, 6, 0, 2, 10, 1, 4, 7, 50, 55, 1.5],
  milicia: [5, 6, 0, 2, 10, 1, 4, 5, 40, 50, 1.5],
  hoplitas: [8, 9, 1, 4, 10, 5, 8, 12, 65, 70, 1.4],
  falange: [9, 10, 3, 4, 10, 5, 2, 17, 75, 85, 1.3],
  peltastas: [6, 5, 1, 2, 9, 1, 3, 6, 45, 55, 2],
  honderos: [4, 3, 3, 1, 9, 0, 0, 5, 45, 60, 2],
  libios: [9, 9, 1, 4, 10, 6, 8, 10, 60, 85, 1.5],
  iberos: [11, 10, 2, 5, 10, 2, 4, 8, 60, 60, 1.7],
  galos: [13, 14, 1, 6, 10, 0, 6, 6, 45, 30, 1.8],
  sagrada: [12, 12, 2, 4, 10, 7, 8, 14, 90, 80, 1.4],
  jinetes: [9, 9, 1, 12, 14, 2, 4, 7, 60, 65, 3.4],
  numidas: [8, 6, 1, 10, 13, 0, 2, 9, 60, 75, 4],
  tesalios: [12, 11, 2, 16, 14, 6, 5, 10, 75, 70, 3.4],
  elefantes: [10, 14, 4, 28, 90, 6, 0, 6, 50, 25, 2.1],
  general: [17, 14, 2, 10, 20, 8, 6, 16, 100, 90, 3.2],
};
const CASILLA = {
  espada: { ligera: ['milicia', 'vigiles', 'galos'], media: ['hastati', 'iberos'], pesada: ['principes', 'libios'], muy_pesada: ['sagrada'] },
  lanza: { media: ['hoplitas'], pesada: ['triarii'] }, pica: { pesada: ['falange'] },
  tiro: { muy_ligera: ['velites', 'honderos'], ligera: ['peltastas'] },
  caballeria: { muy_ligera: ['numidas'], ligera: ['jinetes'], media: ['equites'], pesada: ['tesalios'] },
  elefante: { muy_pesada: ['elefantes'] }, heroe: { pesada: ['general'] } };
const CALIDAD = { triarii: 'elite', sagrada: 'elite', general: 'elite', principes: 'veterano', milicia: 'novato', vigiles: 'novato', velites: 'novato' };
const ALIADOS = ['numidas', 'iberos', 'galos', 'tesalios', 'libios', 'jinetes'];
t('cada tropa declara rama, peso, calidad y origen, y está en su casilla', () => {
  assert.deepStrictEqual(Object.keys(Tropas.RAMA), ['espada', 'lanza', 'pica', 'tiro', 'caballeria', 'elefante', 'heroe']);
  assert.deepStrictEqual(Object.keys(Tropas.PESO), ['muy_ligera', 'ligera', 'media', 'pesada', 'muy_pesada']);
  let vistos = 0;
  for (const r in CASILLA) for (const p in CASILLA[r]) for (const id of CASILLA[r][p]) {
    const b = Tropas.DATOS[id]; vistos++;
    assert.strictEqual(b.rama, r, id); assert.strictEqual(b.peso, p, id);
    assert.strictEqual(b.calidad, CALIDAD[id] || 'curtido', id); assert.strictEqual(Tropas.nivelInicial(id), b.calidad, id);
    assert.strictEqual(b.origen, ALIADOS.includes(id) ? 'aliado' : 'ciudadano', id);
    const d = Tropas.datos(id); assert.ok(d.rama === r && d.peso === p && d.origen === b.origen && d.calidad === b.calidad, id + ' datos()');
  }
  assert.strictEqual(vistos, 20); assert.strictEqual(Object.keys(Tropas.DATOS).length, 30);   // 20 de CG9 + 10 griegas (DU0b)
});
t('cifras curtidas = rama + peso + retoque, y a ±1 de las de hoy (moral ±5, velocidad ±0,1)', () => {
  for (const id of LISTA) {
    const b = Tropas.DATOS[id], d = Tropas.datos(id);
    NUM.forEach((k, i) => {
      const suma = Tropas.RAMA[b.rama][k] + Tropas.PESO[b.peso][k] + (b.retoque[k] || 0);
      assert.ok(Math.abs(b[k] - suma) < 1e-9, id + '.' + k + ' no sale de las piezas');
      const tol = k === 'moral' ? 5 : k === 'velocidad' ? 0.1 + 1e-9 : 1;
      assert.ok(Math.abs(d[k] - HOY[id][i]) <= tol, id + '.' + k + ' ' + HOY[id][i] + ' → ' + d[k]);
    });
  }
  assert.deepStrictEqual(Tropas.datos('velites').tiro, { arma: 'jabalina', alc: 30, dano: 8, perfora: 2, mun: 7 });
  assert.deepStrictEqual(Tropas.datos('honderos').tiro, { arma: 'honda', alc: 60, dano: 2, perfora: 1, mun: 25 });
  assert.deepStrictEqual(Tropas.datos('numidas').tiro, { arma: 'jabalina', alc: 30, dano: 8, perfora: 2, mun: 7 });
});
t('retoques pocos: media ≤ 3 campos por tropa', () => {
  const total = LISTA.reduce((a, id) => a + Object.keys(Tropas.DATOS[id].retoque).length, 0);
  assert.ok(total / LISTA.length <= 3, 'media ' + total / LISTA.length);
});
t('aguante 0,30 / 0,26 / 0,22 / 0,17 según nivel; datos() sin nivel da curtido', () => {
  assert.deepStrictEqual(Tropas.NIVELES.map(n => Tropas.datos('hastati', 'roma', n).aguante), [0.30, 0.26, 0.22, 0.17]);
  assert.strictEqual(Tropas.datos('triarii').vet, 'curtido'); assert.strictEqual(Tropas.datos('triarii').aguante, 0.26);
  assert.strictEqual(Tropas.datos('galos', 'galos').aguante, 0.26);
});
const MERC = Object.assign({}, Tropas.DATOS.hastati, { id: 'merc_prueba', origen: 'mercenario', calidad: 'veterano' });
t('mercenario de prueba: aguante entre 0,35 y 0,40 en todo nivel, y no sube', () => {
  for (const n of Tropas.NIVELES) { const a = Tropas.datos(MERC, null, n).aguante; assert.ok(a >= 0.35 && a <= 0.40, n + ' ' + a); }
  assert.deepStrictEqual(Tropas.ORIGEN.mercenario, { aguante: 0.38, sube: false });
  let r = { tropa: MERC, nivel: 'veterano', xp: 0 };
  for (let i = 0; i < 10; i++) r = Tropas.trasBatalla(r, { lucho: true, quedan: 50 });
  assert.strictEqual(r.nivel, 'veterano'); assert.strictEqual(r.xp, 0);
});
t('trasBatalla: sube con la experiencia y nunca baja', () => {
  let r = Tropas.trasBatalla(null, {});
  assert.deepStrictEqual(r, { tropa: null, nivel: 'curtido', xp: 0 });
  r = Tropas.trasBatalla({ tropa: 'velites' }, { lucho: false, quedan: 100 });
  assert.deepStrictEqual(r, { tropa: 'velites', nivel: 'novato', xp: 0 });
  const r0 = r;
  r = Tropas.trasBatalla(r, { lucho: true, quedan: 80 }); assert.ok(r.nivel === 'curtido' && r.xp === 1 && r0.xp === 0, 'curtido con 1');
  r = Tropas.trasBatalla(r, { lucho: true, quedan: 0 }); assert.strictEqual(r.xp, 1, 'sin supervivientes no suma');
  r = Tropas.trasBatalla(r, { lucho: true, quedan: 5 }); r = Tropas.trasBatalla(r, { lucho: true, quedan: 5 });
  assert.ok(r.nivel === 'veterano' && r.xp === 3, 'veterano con 3');
  for (let i = 0; i < 3; i++) r = Tropas.trasBatalla(r, { lucho: true, quedan: 5 });
  assert.ok(r.nivel === 'elite' && r.xp === 6, 'élite con 6');
  assert.strictEqual(Tropas.trasBatalla({ tropa: 'hastati', nivel: 'elite', xp: 0 }, { lucho: true, quedan: 9 }).nivel, 'elite', 'no baja');
  assert.strictEqual(Tropas.trasBatalla({ tropa: 'triarii', nivel: 'novato', xp: 0 }, {}).nivel, 'elite', 'no baja de su nivel inicial');
  assert.strictEqual(Tropas.trasBatalla({ tropa: 'principes', xp: 0 }, {}).nivel, 'veterano');
});
t('el pueblo retoca: libios de Cartago más armadura; elefantes de Epiro con tiro', () => {
  assert.ok(Tropas.datos('libios', 'cartago').armadura > Tropas.datos('libios', 'roma').armadura);
  assert.ok(Tropas.datos('elefantes', 'epiro').tiro && !Tropas.datos('elefantes', 'cartago').tiro);
  assert.ok(Tropas.datos('jinetes', 'galos').carga > Tropas.datos('jinetes', 'iberos').carga);
  assert.ok(Tropas.datos('jinetes', 'iberos').acierto > Tropas.datos('jinetes', 'galos').acierto);
});
t('no se contaminan los datos base y se memoriza', () => {
  Tropas.datos('elefantes', 'epiro');
  assert.strictEqual(Tropas.DATOS.elefantes.tiro, null);
  assert.strictEqual(Tropas.datos('galos', 'galos'), Tropas.datos('galos', 'galos', 'curtido'));
});
t('tropa desconocida usa los de milicia', () => assert.strictEqual(Tropas.datos('xyz').acierto, Tropas.datos('milicia').acierto));
t('barras entre 0 y 1', () => {
  for (const id of LISTA) for (const v of Tropas.NIVELES) {
    const b = Tropas.barras(id, 'roma', v);
    for (const k of ['ataque', 'armadura', 'vida', 'moral']) assert.ok(b[k] >= 0 && b[k] <= 1, id + k);
  }
  assert.ok(Tropas.barras('elefantes').vida < 1.0001);
});
t('coherencia: galos menos armadura que príncipes; triarios y falange contra caballería', () => {
  assert.ok(Tropas.datos('galos').armadura < Tropas.datos('principes').armadura);
  assert.ok(Tropas.datos('principes').armadura > Tropas.datos('hastati').armadura);
  assert.ok(Tropas.datos('triarii').contra.cab > 1 && Tropas.datos('falange').contra.cab > 1);
  assert.ok(Tropas.datos('velites').contra.ele > 1);
});
t('BOLSAS y PRECIO', () => { for (const k of ['pequena', 'mediana', 'grande']) assert.ok(Tropas.BOLSAS[k] > 0, k); assert.ok(Tropas.BOLSAS.pequena < Tropas.BOLSAS.mediana && Tropas.BOLSAS.mediana < Tropas.BOLSAS.grande); assert.ok(Object.keys(Tropas.PRECIO).length >= 17 && Object.values(Tropas.PRECIO).every(v => v >= 150)); });
/* DU0b: tropas de la polis griega, con su casilla, su investigación y su fuente. */
const GR = Tropas.GRECIA;
const GRIEGAS = { tureoforos: ['espada', 'media'], toracitas: ['espada', 'pesada'], hoplitas: ['lanza', 'media'], escogidos: ['lanza', 'pesada'],
  falangitas: ['pica', 'pesada'], jabalineros: ['tiro', 'muy_ligera'], honderos_rodios: ['tiro', 'muy_ligera'], peltastas: ['tiro', 'ligera'],
  arqueros_cretenses: ['tiro', 'ligera'], tarentinos: ['caballeria', 'muy_ligera'], jinetes_polis: ['caballeria', 'ligera'], tesalios: ['caballeria', 'pesada'],
  elefantes: ['elefante', 'muy_pesada'], estratego: ['heroe', 'pesada'] };
const NUEVAS = Object.keys(Tropas.DATOS).filter(id => !LISTA.includes(id));
t('Grecia: cada tropa existe y está en la casilla del diagrama', () => {
  assert.deepStrictEqual(NUEVAS.sort(), Object.keys(GRIEGAS).filter(id => !LISTA.includes(id)).sort());
  for (const id in GRIEGAS) {
    const b = Tropas.DATOS[id]; assert.ok(b, id + ' no existe');
    assert.strictEqual(b.rama, GRIEGAS[id][0], id); assert.strictEqual(b.peso, GRIEGAS[id][1], id);
    assert.ok(Tropas.RAMA[b.rama] && Tropas.PESO[b.peso], id + ' casilla');
    assert.ok(Tropas.NIVELES.includes(b.calidad) && Tropas.ORIGEN[b.origen], id + ' calidad/origen');
  }
});
t('Grecia: las nuevas sacan sus cifras de las piezas, con figura vieja, fuente, dictamen y lleva ≤ 140', () => {
  for (const id of NUEVAS) {
    const b = Tropas.DATOS[id], d = Tropas.datos(id);
    assert.ok(/^[a-z_]+$/.test(id), id + ' id');
    NUM.forEach(k => assert.ok(Math.abs(b[k] - (Tropas.RAMA[b.rama][k] + Tropas.PESO[b.peso][k] + (b.retoque[k] || 0))) < 1e-9, id + '.' + k));
    assert.ok(Object.keys(b.retoque).length <= 2, id + ' retoques');
    assert.ok(LISTA.includes(b.figura), id + ' figura ' + b.figura);
    assert.ok(b.fuente && b.licencia && b.lleva && b.lleva.length <= 140, id + ' textos');
    assert.ok(Tropas.DICTAMENES.includes(b.dictamen), id + ' dictamen ' + b.dictamen);
    for (const k of NUM) assert.ok(Number.isFinite(d[k]), id + '.' + k);
    assert.ok(d.tiro === null || ['alc', 'dano', 'perfora', 'mun'].every(k => Number.isFinite(d.tiro[k])), id + '.tiro');
    if (b.rama === 'tiro') assert.ok(d.tiro, id + ' tira');
  }
});
t('Grecia: cada investigación abre tropas que existen, su «pide» existe y tiene fuente y dictamen', () => {
  const inv = GR.investiga;
  assert.strictEqual(Object.keys(inv).length, 9);
  for (const k in inv) {
    const x = inv[k];
    assert.ok(/^[a-z]+$/.test(k) && x.n, k);
    assert.ok(x.abre.length >= 1 && x.abre.every(id => GRIEGAS[id]), k + ' abre');
    assert.ok(Array.isArray(x.pide) && x.pide.every(p => inv[p] && p !== k), k + ' pide');
    assert.ok(x.fuente && Tropas.DICTAMENES.includes(x.dictamen), k + ' fuente/dictamen');
  }
  assert.deepStrictEqual(inv.cotamalla.pide, ['escudooval']);
  assert.deepStrictEqual(inv.hondayarco.abre, ['honderos_rodios', 'arqueros_cretenses']);
});
t('Grecia: tres iniciales sin investigar; ninguna se queda sin camino; el estratego viene con la polis', () => {
  const abiertas = Object.values(GR.investiga).flatMap(x => x.abre);
  assert.deepStrictEqual(GR.inicio, ['hoplitas', 'jabalineros', 'jinetes_polis']);
  for (const id of GR.inicio) assert.ok(!abiertas.includes(id), id + ' se investiga');
  assert.deepStrictEqual(GR.conPolis, ['estratego']);
  assert.strictEqual(new Set(abiertas).size, abiertas.length, 'una tropa abierta dos veces');
  for (const id in GRIEGAS) assert.ok(GR.inicio.includes(id) || GR.conPolis.includes(id) || abiertas.includes(id), id + ' sin camino');
  for (const id of [...GR.inicio, ...GR.conPolis, ...abiertas]) assert.ok(GRIEGAS[id], id + ' no es griega');
});
t('Grecia: coherencia de pesos', () => {
  assert.ok(Tropas.datos('toracitas').armadura > Tropas.datos('tureoforos').armadura);
  assert.ok(Tropas.datos('escogidos').armadura > Tropas.datos('hoplitas').armadura);
  assert.ok(Tropas.datos('tarentinos').velocidad > Tropas.datos('jinetes_polis').velocidad);
  assert.ok(Tropas.datos('falangitas').contra.cab > 1 && Tropas.datos('escogidos').contra.cab > 1);
});
t('el archivo no usa Math.random, Date ni process', () => {
  const s = readFileSync(new URL('../js/tropas.js', import.meta.url), 'utf8');
  assert.ok(!/Math\.random|\bDate\b|\bprocess\b/.test(s));
});
t('carga como módulo ES', async () => { await import('../js/tropas.js'); });
/* DU1 · CA2: munición por arma en proporción 7 / 25 / 15 (jabalina / honda / arco, Rome II, estudio IR1) y jabalina casi como la espada */
t('DU1: munición 7 / 25 / 15 por arma y jabalina con daño ≥ 0,8 × espada', () => {
  const mun = { jabalina: new Set(), honda: new Set(), arco: new Set() };
  for (const id of LISTA) for (const p of [null, 'roma', 'cartago', 'epiro', 'macedonia', 'galos', 'iberos']) { const r = Tropas.datos(id, p).tiro; if (r) { assert.ok(mun[r.arma], id + ': arma ' + r.arma); mun[r.arma].add(r.mun); } }
  assert.deepStrictEqual([...mun.jabalina], [7]); assert.deepStrictEqual([...mun.honda], [25]); assert.deepStrictEqual([...mun.arco], [15]);
  const espada = Tropas.datos('hastati').dano;
  for (const id of ['velites', 'peltastas', 'numidas']) assert.ok(Tropas.datos(id).tiro.dano >= 0.8 * espada, id + ': ' + Tropas.datos(id).tiro.dano + ' frente a ' + espada);
});

console.log(mal ? 'FALLOS: ' + mal : 'TODO BIEN (' + n + ')'); process.exit(mal ? 1 : 0);
