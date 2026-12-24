/* AQVILA — la Constitución se cumple a sí misma: cabe en una página, lo que cita existe y ninguna skill manda otra cosa.
   La fecha de vencimiento solo avisa: el juego no se para porque el usuario no haya contestado. */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const lee = f => readFileSync(join(RAIZ, f), 'utf8');
let malos = 0;
const ok = (c, t) => { console.log((c ? 'bien ' : 'MAL  ') + t); if (!c) malos++; };

const TOPE = 7000, C = lee('CLAUDE.md'), bytes = Buffer.byteLength(C);
ok(bytes <= TOPE, 'CLAUDE.md cabe en una página: ' + bytes + ' de ' + TOPE + ' bytes');

const hojas = [...new Set([...C.matchAll(/`(gobierno\/reglas\/[\w-]+\.md)`/g)].map(m => m[1]))];
const sinHoja = hojas.filter(h => !existsSync(join(RAIZ, h)));
ok(hojas.length >= 4 && !sinHoja.length, 'las hojas que cita existen (' + hojas.length + ')' + (sinHoja.length ? '; faltan: ' + sinHoja.join(', ') : ''));
const sueltas = readdirSync(join(RAIZ, 'gobierno/reglas')).filter(f => !hojas.includes('gobierno/reglas/' + f));
ok(!sueltas.length, 'no hay hojas sueltas que nadie cite' + (sueltas.length ? ': ' + sueltas.join(', ') : ''));

/* las skills de la tabla de departamentos, más las dos de mirar fuera */
const D = existsSync(join(RAIZ, 'gobierno/reglas/departamentos.md')) ? lee('gobierno/reglas/departamentos.md') : '';
const skills = [...new Set([...D.split('\n').filter(l => /^\|/.test(l)).flatMap(l => [...l.matchAll(/`([\w-]+)`/g)].map(m => m[1])), 'radar', 'ingenieria-reversa'])];
const ruta = s => '.claude/skills/' + s + '/SKILL.md';
const sinSkill = skills.filter(s => !existsSync(join(RAIZ, ruta(s))));
ok(skills.length >= 16 && !sinSkill.length, 'cada departamento tiene su skill (' + skills.length + ')' + (sinSkill.length ? '; faltan: ' + sinSkill.join(', ') : ''));

const RETIRADAS = ['plan-socialista', 'bitacora', 'cuadro-de-mando', 'ahorro'];
const vivas = RETIRADAS.filter(s => existsSync(join(RAIZ, '.claude/skills', s)));
ok(!vivas.length, 'las skills retiradas siguen retiradas' + (vivas.length ? ': ' + vivas.join(', ') : ''));

/* ninguna skill de departamento ni ayudante manda leer o rellenar lo que ya es archivo */
const VIEJO = /plan-socialista|(?:TABLERO|BITACORA|MINISTERIOS|OBJETIVOS|METODO|VIGIA)\.md|gobierno\/partes\/|sesión de subida|390×844|844×390/;
const ayudantes = readdirSync(join(RAIZ, '.claude/agents')).filter(f => /\.md$/.test(f)).map(f => '.claude/agents/' + f);
const chocan = [...skills.filter(s => !sinSkill.includes(s)).map(ruta), ...ayudantes].flatMap(f => lee(f).split('\n').map((l, i) => VIEJO.test(l) ? f + ':' + (i + 1) : null).filter(Boolean));
ok(!chocan.length, 'ninguna skill ni ayudante manda a los documentos archivados' + (chocan.length ? ': ' + chocan.slice(0, 6).join(', ') : ''));

const v = C.match(/Vence: (\d{4}-\d{2}-\d{2})/);
ok(!!v || !/a prueba/.test(C), 'si está a prueba, lleva fecha' + (v ? ': ' + v[1] : ''));
if (v && new Date().toISOString().slice(0, 10) > v[1]) console.log('AVISO: la prueba venció el ' + v[1] + '. Preguntar al usuario si se queda; mientras, sigue valiendo.');

if (malos) { console.log('FALLO constitucion: ' + malos + ' comprobaciones mal'); process.exit(1); }
console.log('constitucion: OK');
