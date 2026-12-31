#!/usr/bin/env node
/* AQVILA — jueces: un solo comando que dice si el juego funciona.
   Uso:  node gobierno/jueces.mjs            (todo lo que cambió: JZ1, ver abajo)
         node gobierno/jueces.mjs --todo     (todo, aunque no haya cambiado nada: la subida final de la 1.0)
         node gobierno/jueces.mjs --rapido   (solo las reglas, sin navegador: las que mandan en GitHub)
         node gobierno/jueces.mjs --parte recorrido   (solo esa parte: logica, recorrido, guerra, polis u ordenador; así lo lanza GitHub)
         node gobierno/jueces.mjs --seguido  (una prueba detrás de otra, como antes de JZ1; para medir o si la máquina va justa)
         node gobierno/jueces.mjs --liga     (J20a: SOLO la liga, sin navegador ni guerra jugada: test/sim.test.js entero con sus bots de
              partida entera, el bot investigador y el de ajustes por nivel. Va aparte de la subida, que corre sim.test.js con
              SIM_SIN_BOTS=1 y se salta esos bloques; ninguna vara se relaja, solo cambia el comando. Con memoria JZ1; --todo la repite.
              Informe en gobierno/capturas-liga/informe.json; no pisa gobierno/capturas/.
              J20b: la liga también acaba guardados de mitad de partida con cada bot: gobierno/liga.mjs, ver su cabecera.)
   J20b: una liga lanzada aparte (`node gobierno/liga.mjs &`) no frena la subida: al empezar, la subida la pausa (SIGSTOP a su
        grupo) y la reanuda al acabar, también si falla o se corta. La subida nunca lanza la liga.
   JG3: la subida juega también una partida de polis (la Partida nueva griega) en su propio navegador: ver partidaPolis().
   J20b: la subida pasa el juez de aspecto (gobierno/juez-aspecto.mjs --todas) sobre todas las fichas de gobierno/aspecto/.
   J20a: las pruebas con reloj de pared (marcadas «solo») corren antes y en serie, sin nada compitiendo.
   JZ1: cada prueba guarda en gobierno/jueces-cache.json la huella de los archivos que lee al dar APTO; si no cambió ninguno, no
        se repite (gobierno/jueces-cache.mjs). La lógica corre a la vez que el navegador y test/sim.test.js reparte sus campañas
        entre los núcleos (test/sim-paralelo.js). Los criterios de aprobado no cambian.
         node gobierno/jueces.mjs --area cerebro|musculo|batallas|mapas
              (MIN4: solo los pasos de navegador de esa área, más los que la preparan; capturas en
               gobierno/capturas-area/<área>/. Lo usa gobierno/juez-area.mjs. Sin lógica ni juez de la guerra.)
   Pasa test/sim.test.js, recorre el juego en un navegador a 390×844 y deja las capturas
   y un informe en gobierno/capturas/. Sale con código 1 si algo falla. */
import { spawnSync, spawn } from 'node:child_process';
import { cierre, servido, huella, leer as leeMemoria, guardar as guardaMemoria } from './jueces-cache.mjs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARGS_GL } from './navegador-gl.mjs';   // JZ-WIN: en Windows, la tarjeta; en la nube, SwiftShader

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAPIDO = process.argv.includes('--rapido');
/* JZ1: --todo repite todo aunque nada haya cambiado (subida final de la 1.0); --seguido, una prueba detrás de otra, como antes */
const TODO = process.argv.includes('--todo'), SEGUIDO = process.argv.includes('--seguido');
/* 25/12: --parte logica|recorrido|guerra|polis|ordenador (o varias con comas) corre solo esa parte. GitHub lanza una máquina para cada una: juntas, tres
   navegadores sin tarjeta gráfica se quitaban el procesador y las esperas se agotaban sin que el juego fallara */
const PARTES = ['logica', 'recorrido', 'guerra', 'polis', 'ordenador'];
const PARTE = process.argv.includes('--parte') ? String(process.argv[process.argv.indexOf('--parte') + 1]).split(',') : null;
if (PARTE && !PARTE.every(p => PARTES.includes(p))) { console.error('Partes: ' + PARTES.join(', ') + '.'); process.exit(2); }
const toca = p => !PARTE || PARTE.includes(p);
const LIGA = process.argv.includes('--liga');   // J20a: solo la liga (ver arriba)
const RITMO_MS = process.env.RITMO_MS === undefined ? 2000 : +process.env.RITMO_MS;   // J20a: ver gobierno/ritmo-pruebas.js
const HILOS_LOGICA = 2;   // pruebas de Node a la vez (sim.test.js ya reparte sus campañas en todos los núcleos)
const MEMORIA = leeMemoria(), NUEVA = {}; let saltadas = 0;
/* MIN4: cada paso del navegador dice de qué área es (de) y a qué otras áreas prepara (para): con --area solo corren los suyos,
   los comunes y los que preparan su estado. Sin --area corre todo, en el mismo orden de siempre (las mismas 43 comprobaciones). */
const AREA = process.argv.includes('--area') ? process.argv[process.argv.indexOf('--area') + 1] : null;
if (PARTE && (LIGA || AREA !== null)) { console.error('--parte no se combina con --area ni --liga.'); process.exit(2); }
if (LIGA && AREA !== null) { console.error('--liga no se combina con --area.'); process.exit(2); }
if (AREA !== null && !['batallas', 'cerebro', 'musculo', 'mapas'].includes(AREA)) { console.error('Áreas con pasos de navegador: batallas, cerebro, musculo, mapas (AM0).'); process.exit(2); }
const CAPS = AREA ? join(RAIZ, 'gobierno', 'capturas-area', AREA) : join(RAIZ, 'gobierno', LIGA ? 'capturas-liga' : 'capturas');
const CAPS_TAREA = AREA ? CAPS : join(RAIZ, 'gobierno', 'capturas-tarea');   // R3 y R4 dejan ahí sus capturas fijas
/* J20b: la liga de gobierno/liga.mjs no frena las subidas. Si hay una viva (candado gobierno/liga/.corre con su pid), la subida la
   pausa entera (SIGSTOP a su grupo de procesos) y la reanuda (SIGCONT) al salir, también si falla o se corta con Ctrl+C o una señal.
   Con --liga no se pausa nada. Un SIGKILL a la subida no se puede atender: entonces, a mano, `kill -CONT -<pid del candado>`. */
const LIGA_PAUSADA = (() => {
  if (LIGA) return null;
  let c; try { c = JSON.parse(readFileSync(join(RAIZ, 'gobierno', 'liga', '.corre'), 'utf8')); } catch (e) { return null; }
  const g = +c.grupo || +c.pid;
  try { process.kill(c.pid, 0); if (!/liga\.mjs/.test(readFileSync('/proc/' + c.pid + '/cmdline', 'utf8'))) return null; } catch (e) { return null; }
  try { const st = readFileSync('/proc/self/stat', 'utf8'); if (+st.slice(st.lastIndexOf(')') + 2).split(' ')[2] === g) return null; } catch (e) { }   // nunca pararse a sí misma
  try { process.kill(-g, 'SIGSTOP'); } catch (e) { return null; }
  const sigue = () => { try { process.kill(-g, 'SIGCONT'); } catch (e) { } };
  process.on('exit', sigue);
  for (const sg of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sg, () => { sigue(); process.exit(130); });
  console.log('Liga en marcha (pid ' + c.pid + '): pausada mientras dura la subida; sigue al acabar.');
  return g;
})();
const pasos = [];                       // { nombre, ok, detalle, captura }
const errores = [];                     // errores de consola del navegador
const t0 = Date.now();

function apunta(nombre, ok, detalle, captura, arrastrado) {   // arrastrado: no se llegó porque falló otro; cuenta como fallo, pero el veredicto lo dice aparte
  pasos.push({ nombre, ok: !!ok, detalle: detalle || '', captura: captura || null, ...(arrastrado ? { arrastrado: true } : {}) });
  console.log((ok ? '  ✔ ' : '  ✘ ') + nombre + (detalle ? ' — ' + detalle : ''));
}

/* ---------- 1. Lógica (con --area no corre: el juez de área pasa la lógica de su área) ----------
   JZ1: una fila por prueba. Se lanzan a la vez (hasta HILOS_LOGICA procesos; sim.test.js reparte además sus campañas) y,
   mientras, el navegador hace su recorrido. Con la memoria (gobierno/jueces-cache.mjs), la prueba cuyos archivos no cambiaron
   desde su último APTO no se repite. Los criterios de cada prueba no cambian. */
const bienMal = (r, n) => { const lineas = (r.stdout || '').split('\n').filter(l => /^(bien|MAL)\s/.test(l)), mal = lineas.filter(l => /^MAL/.test(l));
  return (r.status === 0 ? lineas.length + ' comprobaciones bien' : (mal.slice(0, 3).join(' | ') || (r.stderr || '').trim().split('\n').slice(-3).join(' | '))).slice(0, n || 400); };
// las pruebas escritas con node:test: cuántas pasan o, si falla, cuáles
const nodeTest = (r, n) => { const o = r.stdout || '', mal = o.split('\n').filter(l => /^\s*not ok|^\s*✖/.test(l)); return (r.status === 0 ? (o.match(/^(?:#|ℹ) pass (\d+)/m)?.[1] || '?') + ' comprobaciones bien' : mal.slice(0, 3).join(' | ') || (r.stderr || '').trim().split('\n').slice(-3).join(' | ')).slice(0, n || 400); };
const ultima = r => (((r.stdout || '') + (r.stderr || '')).trim().split('\n').filter(Boolean).slice(-1)[0] || '').slice(0, 200);
const LOGICA = [
  { id: 'politeia', nombre: 'Politeia (año político, sin pantalla)', f: 'test/politeia.test.mjs', t: 60000, lee: bienMal },   // PL1, 28/11
  { id: 'politeia-ui', nombre: 'Politeia de pie (pantalla de la plaza)', f: 'test/politeia-ui.test.mjs', t: 480000, pantalla: true, lee: bienMal },   // PL3, 28/11; 25/12: tarda 90 s aquí y 124-180 s en GitHub: con 180 s se cortaba a medias
  { id: 'sim', nombre: 'Pruebas de lógica (sin los bots de partida entera: van a la liga)', f: 'test/sim.test.js', t: 5400000, env: { SIM_SIN_BOTS: '1' }, lee: r => ((r.status === 0 ? r.stdout : r.stderr || r.stdout) || '').trim().split('\n').filter(Boolean).slice(r.status === 0 ? -1 : -6).join(' | ').slice(0, 400) },
  { id: 'sim-liga', nombre: 'Liga · pruebas de lógica con los bots de partida entera', f: 'test/sim.test.js', t: 5400000, liga: true, lee: r => ((r.status === 0 ? r.stdout : r.stderr || r.stdout) || '').trim().split('\n').filter(Boolean).slice(r.status === 0 ? -1 : -6).join(' | ').slice(0, 400) },
  // CM6: los % del cuadro y del menú del juego; también depende del tablero y de los .md que la memoria no sigue sola
  { id: 'porcentajes', nombre: 'Porcentajes del cuadro y del menú (CM6)', f: 'test/cuadro-porcentajes.test.mjs', t: 180000, extra: ['gobierno/TABLERO.md', 'gobierno/BITACORA.md', 'gobierno/cuadro.mjs', 'gobierno/cuadro.json'], lee: bienMal },
  // La Constitución: tamaño, hojas, skills y fecha. Depende de textos que la memoria no sigue sola
  { id: 'constitucion', nombre: 'Constitución (tamaño, hojas y skills)', f: 'test/constitucion.test.mjs', t: 60000, extra: ['CLAUDE.md', 'AGENTS.md', ...listaDe('gobierno/reglas', /\.md$/), ...listaDe('.claude/agents', /\.md$/), ...skillsPropias()], lee: bienMal },
  { id: 'pausas', nombre: 'Pausas del reloj con motivo', f: 'test/pausas.test.mjs', t: 120000, lee: bienMal },
  { id: 'encargos', nombre: 'Encargos del Senado e hitos', f: 'test/encargos.test.mjs', t: 60000, lee: bienMal },
  { id: 'movil', nombre: 'Copia de la partida, nota y parada', f: 'test/movil.test.mjs', t: 60000, lee: bienMal },
  { id: 'ciudad', nombre: 'Reglas de la ciudad nueva', f: 'test/ciudad.test.mjs', t: 300000, solo: true, lee: bienMal },   // J20a: CN9a mide tiempos (< 2,5 s y < 1 s): a solas
  { id: 'senado', nombre: 'Senado nuevo (sala de votos)', f: 'test/senado.test.js', t: 120000, lee: bienMal },
  { id: 'epoca', nombre: 'Decisiones y grandes obras (240–151 a.C.)', f: 'test/epoca.test.js', t: 60000, lee: bienMal },
  { id: 'campo', nombre: 'Toparse en el camino (campaña, sin pantalla)', f: 'test/campo.test.mjs', t: 180000, lee: bienMal },
  { id: 'guerra', nombre: 'Guerra nueva (motor sin pantalla)', f: 'test/guerra.test.mjs', t: 120000, lee: bienMal },
  { id: 'nosala', nombre: 'Nosala: pies, agua, choques y marea', f: 'test/nosala.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-ciego', nombre: 'Nosala: la noche del Ciego', f: 'test/nosala-ciego.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-piernas', nombre: 'Nosala: corre con piernas de persona y no deja las manos muertas', f: 'test/nosala-piernas.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-mando', nombre: 'Nosala: el pulgar manda y el cuerpo obedece (correr, agacharse, aliento)', f: 'test/nosala-mando.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-manos', nombre: 'Nosala: los brazos no se meten en el cuerpo y las manos llegan a donde van', f: 'test/nosala-manos.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-atraviesa', nombre: 'Nosala: ni brazos, ni manos, ni capa se atraviesan al coger, al andar ni parado', f: 'test/nosala-atraviesa.test.mjs', t: 90000, lee: bienMal },
  { id: 'nosala-cosas', nombre: 'Nosala: las cosas del día', f: 'test/nosala-cosas.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-oficio', nombre: 'Nosala: fabricar con las manos', f: 'test/nosala-oficio.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-obrador', nombre: 'Nosala: el trazo del ratón y del dedo', f: 'test/nosala-obrador.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-faena', nombre: 'Nosala: talar, el casco y la lanza', f: 'test/nosala-faena.test.mjs', t: 60000, lee: nodeTest },
  { id: 'nosala-aguante', nombre: 'Nosala: el cuerpo, la sed y el sueño', f: 'test/nosala-aguante.test.mjs', t: 60000, lee: nodeTest },
  { id: 'nosala-tacto', nombre: 'Nosala: los dedos se cierran hasta tocar', f: 'test/nosala-tacto.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-atar', nombre: 'Nosala: las dos manos trabajan juntas', f: 'test/nosala-atar.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-tormenta', nombre: 'Nosala: la noche de tormenta', f: 'test/nosala-tormenta.test.mjs', t: 120000, lee: bienMal },
  { id: 'nosala-musica', nombre: 'Nosala: qué música suena en cada momento', f: 'test/nosala-musica.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-pasos', nombre: 'Nosala: a qué suena cada suelo', f: 'test/nosala-pasos.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-carga', nombre: 'Nosala: de un capítulo a otro sin cargas', f: 'test/nosala-carga.test.mjs', t: 60000, lee: nodeTest },
  { id: 'nosala-portada', nombre: 'Nosala: la portada (fichas, fotos, puertas y créditos)', f: 'test/nosala-portada.test.mjs', t: 60000, lee: nodeTest },
  { id: 'nosala-pasto', nombre: 'Nosala: pasto alto, tumbarse y viento que guía', f: 'test/nosala-pasto.test.mjs', t: 60000, lee: nodeTest },
  { id: 'nosala-camara', nombre: 'Nosala: la cámara se pone detrás sola, no se mete en la nuca y no da tirones', f: 'test/nosala-camara.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-coger', nombre: 'Nosala: la mano llega a la cosa, y solo entonces la cosa se mueve', f: 'test/nosala-coger.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-toca', nombre: 'Nosala: el mundo contesta (fuego, lo que se toca, el tronco caído, la balsa)', f: 'test/nosala-toca.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-pistas', nombre: 'Nosala: los avisos llegan a tiempo y se van', f: 'test/nosala-pistas.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-timon', nombre: 'Nosala: el timón pesa y cada ola se juzga', f: 'test/nosala-timon.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-fuerza', nombre: 'Nosala: cada aparato dibuja lo que puede', f: 'test/nosala-fuerza.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-filo', nombre: 'Nosala: las reglas de la lid (golpes, guardia y aguante)', f: 'test/nosala-filo.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-capitan', nombre: 'Nosala: el barco grande, de la calma al choque', f: 'test/nosala-capitan.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-lid', nombre: 'Nosala: la lid en primera persona, de principio a fin', f: 'test/nosala-lid.test.mjs', t: 120000, lee: bienMal },
  { id: 'nosala-guardia', nombre: 'Nosala: el muerto de guardia, desde fuera y desde los ojos', f: 'test/nosala-guardia.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-nota', nombre: 'Nosala: la nota del laboratorio', f: 'test/nosala-nota.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-palma', nombre: 'Nosala: las manos se apoyan de verdad', f: 'test/nosala-palma.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-coyunturas', nombre: 'Nosala: dobla la articulación, no el hueso', f: 'test/nosala-coyunturas.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-nuevo', nombre: 'Nosala: el protagonista nuevo aguanta las dos caídas', f: 'test/nosala-nuevo.test.mjs', t: 60000, lee: bienMal },
  { id: 'nosala-retoque', nombre: 'Nosala: corregir un movimiento con el dedo', f: 'test/nosala-retoque.test.mjs', t: 60000, lee: bienMal },
  { id: 'alejandro', nombre: 'Campaña de Alejandro (textos, finales y batallas)', f: 'test/alejandro.test.mjs', t: 120000, lee: bienMal },
  { id: 'simulador', nombre: 'Simulador de batallas (manípulos)', f: 'test/simulador.test.mjs', t: 120000, solo: true, lee: bienMal },
  { id: 'guerra-juego', nombre: 'Guerra en el juego (bot y guardar a mitad)', f: 'test/guerra-juego.test.mjs', t: 120000, lee: r => bienMal(r, 300) },
  { id: 'fichas', nombre: 'Fichas de las piezas', f: 'gobierno/fichas.mjs', t: 60000, todo: true, lee: r => { const l = (r.stdout || '').trim().split('\n').filter(Boolean);
    return (r.status === 0 ? l.filter(x => /^Resumen/.test(x)).join('') : l.filter(x => /✘ /.test(x) && !/^  ✘ (edificio|tropa|ciudad|hecho|faccion|mejora) /.test(x)).slice(0, 3).join(' | ')).slice(0, 400); } },
  { id: 'mapa', nombre: 'Alturas reales del mapa', f: 'test/mapa.test.mjs', t: 60000, todo: true, lee: r => ((r.stdout || '').trim().split('\n').slice(-2).join(' | ') || (r.stderr || '').trim().split('\n').slice(-2).join(' | ')).slice(0, 400) },
  { id: 'saber', nombre: 'Reglas del Saber', f: 'test/saber.test.mjs', t: 120000, lee: ultima },
  { id: 'investigador', nombre: 'Bot investigador', f: 'test/investigador.test.mjs', t: 1800000, lee: ultima, liga: true },   // ~13 min solo (campaña larga hasta el 150 desde CDe4); J20a: va a la liga
  { id: 'ajustes', nombre: 'Ajustes y dificultades (bot por nivel)', f: 'test/ajustes.test.mjs', t: 1800000, lee: ultima, liga: true },
  { id: 'diplomacia', nombre: 'Diplomacia (alianza, tributo, IA construye)', f: 'test/diplomacia.test.mjs', t: 60000, lee: bienMal },
  { id: 'ciudad-pc', nombre: 'Ciudad en ordenador (servicios, guardar, motivos)', f: 'test/ciudad-pc.test.mjs', t: 120000, lee: ultima },
  { id: 'lustro', nombre: 'Construir Roma (censo final; ni parado ni al azar se gana)', f: 'test/lustro.test.mjs', t: 180000, lee: ultima },
  { id: 'sonido-ciudad', nombre: 'Sonido de la ciudad', f: 'test/sonido-ciudad.test.mjs', t: 60000, lee: ultima },
  /* J20b: juez de aspecto en la subida: toda ficha gobierno/aspecto/<id>.md (nota ≥ 8,5, 8–12 cosas, referencias, captura de partida,
     exámenes que cierran con nota). Sin navegador, segundos. Su memoria: las fichas y lo que citan (archivosAspecto), no todo lo servido */
  { id: 'aspecto', nombre: 'Juez de aspecto (fichas de objetivo y notas)', f: 'gobierno/juez-aspecto.mjs', args: ['--todas'], t: 60000, archivos: () => archivosAspecto(), lee: r => r.status === 0 ? ultima(r)
    : ((r.stdout || '').split('\n').filter(l => /FALLA|^· ficha/.test(l)).filter((l, i, a) => /FALLA/.test(l) || /FALLA/.test(a[i + 1] || '')).slice(0, 4).join(' | ') || ultima(r)).slice(0, 400) },
  /* J20b: liga desde partidas a medias (gobierno/liga.mjs): acaba los guardados de gobierno/liga/partidas/ con cada bot. Sus partidas cuentan en la memoria */
  { id: 'liga-mitad', nombre: 'Liga · bots desde partidas a medias', f: 'gobierno/liga.mjs', t: 1800000, liga: true, archivos: () => listaDe('gobierno/liga/partidas', /\.json$/), lee: ultima },
];
/* J20b: archivos de los que dependen pasos con memoria propia */
function skillsPropias() { try { return readdirSync(join(RAIZ, '.claude/skills')).map(d => '.claude/skills/' + d + '/SKILL.md').filter(f => { try { return statSync(join(RAIZ, f)).isFile(); } catch (e) { return false; } }); } catch (e) { return []; } }
function listaDe(dir, re) { try { return readdirSync(join(RAIZ, dir)).filter(f => re.test(f)).map(f => dir + '/' + f); } catch (e) { return []; } }
function archivosAspecto() {
  const fichas = listaDe('gobierno/aspecto', /\.md$/), citados = [];
  for (const f of fichas) for (const m of readFileSync(join(RAIZ, f), 'utf8').matchAll(/(?:gobierno|js|test|assets)\/[\w.\/-]+\.[a-z0-9]+/gi)) { try { if (statSync(join(RAIZ, m[0])).isFile()) citados.push(m[0]); } catch (e) { } }
  return [...fichas, ...citados];
}
/* lanza un proceso sin parar a los demás; devuelve lo mismo que spawnSync (status, stdout, stderr) */
function corre(args, timeout, env) {
  return new Promise(ok => {
    const h = spawn(process.execPath, args, { cwd: RAIZ, env: env ? Object.assign({}, process.env, env) : process.env }); let out = '', err = '', fin = false, cortada = false;
    h.stdout.on('data', d => { out += d; }); h.stderr.on('data', d => { err += d; });
    const reloj = setTimeout(() => { if (!fin) { cortada = true; h.kill('SIGKILL'); } }, timeout);
    h.on('close', status => { fin = true; clearTimeout(reloj); ok({ status, stdout: out, stderr: err, cortada }); });
  });
}
/* J20a: la cola se prepara antes (memoria JZ1); las filas «solo» salen de ella y corren en aSolas(), ANTES que nada más */
function preparaLogica() {
  const filas = LOGICA.filter(p => !!p.liga === LIGA && !(RAPIDO && p.pantalla));   // J20a: la liga y la subida no se mezclan; --rapido, solo reglas (sin navegador)
  /* si la prueba abre un navegador o recorre carpetas (o se marca con todo), depende de todo lo que se sirve */
  const huellaDe = p => { const c = cierre([p.f]), todo = !p.archivos && (p.todo || c.some(x => /\.m?js$/.test(x) && /playwright|readdirSync|readdir\(/.test(readFileSync(join(RAIZ, x), 'utf8'))));
    return huella([...c, ...(p.extra || []), ...(todo ? servido() : []), ...(p.archivos ? p.archivos() : []), 'gobierno/jueces.mjs', 'gobierno/jueces-cache.mjs']); };
  const cola = [];
  for (const p of filas) {
    p.huella = huellaDe(p); const m = MEMORIA[p.id];
    if (!TODO && m && m.huella === p.huella && m.ok) { apunta(p.nombre, true, 'sin cambios en sus archivos desde su APTO del ' + m.fecha.slice(0, 16).replace('T', ' ') + ' (memoria; --todo la repite)'); saltadas++; continue; }
    cola.push(p);
  }
  if (cola.length) console.log('Juez 1 · lógica: ' + cola.map(p => p.f.replace(/^(test|gobierno)\//, '')).join(', ') + (cola.length < filas.length ? ' (las demás, sin cambios)' : ''));
  return cola;
}
async function correFila(p, nota) {
  const t = Date.now(), r = await corre([p.f, ...(p.args || [])], p.t, p.env), ok = r.status === 0;
  apunta(p.nombre, ok, (r.cortada ? 'se cortó por tiempo a los ' + p.t / 1000 + ' s, sin acabar: ' : '') + p.lee(r) + ' (' + Math.round((Date.now() - t) / 1000) + ' s' + (nota || '') + ')');
  if (ok) NUEVA[p.id] = { huella: p.huella, ok: true, fecha: new Date().toISOString() };
}
/* J20a: las pruebas «solo» miden tiempos con el reloj de pared: corren primero, en serie, sin lógica ni navegador compitiendo */
async function aSolas(cola) {
  const solas = cola.filter(p => p.solo); if (!solas.length) return;
  console.log('Juez 0 · a solas (pruebas con reloj): ' + solas.map(p => p.f.replace(/^(test|gobierno)\//, '')).join(', '));
  for (const p of solas) { cola.splice(cola.indexOf(p), 1); await correFila(p, ', a solas'); }
}
async function logica(cola) {
  const hilos = SEGUIDO ? 1 : Math.max(1, Math.min(cola.length, HILOS_LOGICA));
  await Promise.all(Array.from({ length: hilos }, async () => { for (let p; (p = cola.shift());) await correFila(p); }));
}

/* ---------- 2. Navegador ---------- */
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8' };
function servidor(vistos) {   // JG3: con «vistos» (un Set), apunta cada archivo servido (la huella de la partida de polis)
  return new Promise(ok => {
    const s = createServer(async (req, res) => {
      try {
        let ruta = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
        if (ruta === '') ruta = 'juegos.html'; else if (/[/\\]$/.test(ruta)) ruta += 'index.html';   // JZ-WIN: en Windows normalize() deja «\» al final
        if (ruta.startsWith('..')) throw new Error('fuera');
        const datos = await readFile(join(RAIZ, ruta)); if (vistos) vistos.add(ruta.split(/[\\/]/).join('/'));
        res.writeHead(200, { 'Content-Type': TIPOS[extname(ruta)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(datos);
      } catch (e) { res.writeHead(404); res.end('no encontrado'); }
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

async function navegador() {
  console.log('Juez 2 · recorrido en navegador (390×844)' + (AREA ? ' · área ' + AREA : ''));
  let chromium;
  try { chromium = createRequire(import.meta.url)('playwright').chromium; }
  catch (e) { apunta('Abrir el navegador', false, 'Playwright no está instalado: ' + e.message.split('\n')[0]); return; }
  await rm(CAPS, { recursive: true, force: true }); await mkdir(CAPS, { recursive: true });
  const srv = await servidor(), url = 'http://127.0.0.1:' + srv.address().port + '/';
  const br = await chromium.launch({ args: ARGS_GL });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  /* J20a: fotogramas espaciados (gobierno/ritmo-pruebas.js); RITMO_MS=0 lo quita */
  if (RITMO_MS > 0) await ctx.addInitScript({ content: 'window.__ritmoMs=' + RITMO_MS + ';' + readFileSync(join(RAIZ, 'gobierno', 'ritmo-pruebas.js'), 'utf8') });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errores.push(m.text().slice(0, 300)); });
  page.on('pageerror', e => errores.push('EXCEPCIÓN: ' + String(e.message).slice(0, 300)));

  let n = 0;
  /* sin tarjeta gráfica, tras avanzar una batalla con cuadro() quedan fotogramas en cola y la foto espera a que se dibujen (en GitHub, más de 30 s) */
  const foto = async nombre => { const f = String(++n).padStart(2, '0') + '-' + nombre + '.jpg'; await page.screenshot({ path: join(CAPS, f), type: 'jpeg', quality: 72, timeout: 120000 }); return f; };
  const espera = ms => page.waitForTimeout(ms);
  const estado = (fn, arg) => page.evaluate(fn, arg);
  // cierra los avisos históricos que tapen la pantalla (no los de batalla)
  const cierraAvisos = async () => { for (let i = 0; i < 12; i++) { const b = page.locator('#modal:not([hidden]) [data-act="close"]').first(); if (!(await b.count())) break; await b.click(); await espera(120); } };
  const paso = async (nombre, quien, fn) => {
    const q = typeof quien === 'string' ? { de: quien } : quien;
    if (AREA && q.de !== 'comun' && q.de !== AREA && !(q.para || []).includes(AREA)) return null;   // de otra área: no corre
    if (AREA && q.de !== 'comun' && q.de !== AREA) nombre += ' (preparación, de ' + q.de + ')';
    /* tras: el paso que tiene que haber ido bien para que este signifique algo (sin batalla no hay resultado que mirar). Sigue siendo un
       fallo, pero dice de quién es la culpa en vez de un error que no se entiende */
    if (q.tras && hechos[q.tras] === false) { hechos[q.id] = false; apunta(nombre, false, 'no se llegó: falló «' + q.tras + '»', null, true); return false; }
    try {
      if (q.partida) await ponPartida();
      const r = await fn(); hechos[q.id] = !!r.ok; apunta(nombre, r.ok, r.detalle, r.captura); if (!r.ok) await recoge(); return r.ok; }
    catch (e) { let c = null; try { c = await foto('fallo'); } catch (x) { } hechos[q.id] = false; apunta(nombre, false, String(e.message).split('\n')[0].slice(0, 300), c); await recoge(); return false; }
  };
  /* Que un fallo no arrastre a los pasos siguientes (25/12: una sola prueba que dejaba abierta la pantalla de Batallas daba 20 fallos
     falsos). Tras un paso que falla se cierra lo que tape la pantalla y se vuelve al tamaño de siempre; el fallo ya está apuntado. */
  const hechos = {};
  const recoge = async () => {
    await estado(() => {
      const pulsa = q => { const b = document.querySelector(q); if (b) b.click(); };
      if (window.__mn && !window.__mn.cerrado && window.__mn.terminar) window.__mn.terminar();
      const bt = document.getElementById('bt'); if (bt) bt.hidden = true;
      if (window.ForoUI && ForoUI.activo) ForoUI.cerrar();
      pulsa('#hoja:not([hidden]) [data-act="hojax"]'); if (window.UI && UI.infoCierra) UI.infoCierra();
    }).catch(() => { });
    /* si la página iba atascada, el cambio de tamaño puede no entrar a la primera, y todo lo de después saldría tumbado */
    for (let k = 0; k < 4; k++) { await page.setViewportSize({ width: 390, height: 844 }).catch(() => { }); await espera(500); if (await estado(() => innerWidth === 390 && innerHeight === 844).catch(() => false)) break; }
    await cierraAvisos().catch(() => { });
  };
  /* los pasos de dentro de la partida empiezan en ella aunque el que la abría haya fallado (ese fallo ya está apuntado) */
  const ponPartida = async () => {
    if (await estado(() => !!(window.Game && Game.state) && !UI.menu)) return;
    await estado(() => { const b = document.createElement('button'); b.dataset.act = 'new'; document.body.appendChild(b); b.click(); b.remove(); });
    await page.waitForFunction(() => Game.state && !UI.menu, null, { timeout: 60000 }); await espera(2500); await cierraAvisos();
    await estado(() => { const a = Game.state.ajustes; if (a) a.asesor = false; Game.autoVivo = true; });
  };

  try {
    await paso('El juego carga y aparecen los modelos', 'comun', async () => {
      await page.goto(url, { waitUntil: 'load' });
      await page.waitForSelector('#menu [data-pn="nueva"]:visible', { timeout: 30000 });
      const t = Date.now();
      const modelos = await page.waitForFunction(() => window.UI && window.UI.cityV, null, { timeout: 90000 }).then(() => true, () => false);
      await espera(1500);
      return { ok: modelos, detalle: modelos ? 'modelos listos en ' + ((Date.now() - t) / 1000).toFixed(0) + ' s' : 'los modelos 3D no llegaron a cargar en 90 s', captura: await foto('menu') };
    });

    /* BT0 (11/12): Batallas es una pantalla propia (#bt, js/ui-batallas.js), rehecha de cero a petición del usuario. Las entradas viejas
       «Testudo a pie» y «Falange a pie» (maquetas aparte) se quitaron entonces; aquí se recorren los caminos que hay ahora. El detalle
       a tamaño de ordenador y con ratón lo mira gobierno/juez-ordenador.mjs */
    const BATALLAS = '#menu .pa-losa[data-act="hoja"][data-v="escaramuza"]';
    await paso('Batallas: se abre, sus caminos caben y se vuelve al menú', 'batallas', async () => {
      await page.click(BATALLAS); await page.waitForSelector('#bt.bt-portada', { timeout: 20000 });
      const c = await estado(() => [...document.querySelectorAll('#bt .bt-camino')].map(b => { const r = b.getBoundingClientRect(); return { t: b.innerText.replace(/\s+/g, ' ').trim(), v: b.dataset.bt || '', h: Math.round(r.height), i: Math.round(r.left), d: Math.round(r.right) }; }));
      const cap = await foto('batallas'), hay = v => c.some(x => x.v === v), caben = c.every(x => x.h >= 44 && x.i >= 0 && x.d <= 390);
      for (const v of ['mesa', 'asculo']) { await page.click('#bt [data-bt="pant:' + v + '"]'); await page.waitForSelector('#bt.bt-' + v, { timeout: 10000 }); await page.click('#bt [data-bt="atras"]'); await page.waitForSelector('#bt.bt-portada', { timeout: 10000 }); }
      await page.click('#bt [data-bt="salir"]');
      const vuelve = await estado(() => document.getElementById('bt').hidden) && await page.isVisible(BATALLAS), ok = hay('pant:mesa') && hay('pant:asculo') && caben && vuelve;
      return { ok, detalle: ok ? c.length + ' caminos (' + c.map(x => x.t.slice(0, 28)).join(' | ') + '); cada uno abre y vuelve; «Menú» devuelve a la portada' : JSON.stringify({ c, vuelve }).slice(0, 380), captura: cap };
    });

    /* de la mesa a la batalla en vivo: «Al combate» → despliegue → «Al combate». window.__mn puede ser de una batalla ya cerrada */
    const entraEnBatalla = async bando => {
      await page.click(BATALLAS); await page.waitForSelector('#bt.bt-portada', { timeout: 20000 });
      await page.click('#bt [data-bt="pant:' + (bando ? 'asculo' : 'mesa') + '"]');
      await page.setViewportSize({ width: 844, height: 390 }); await espera(500);
      await page.click(bando ? '#bt [data-bt="asc:' + bando + '"]' : '#bt [data-bt="go"]');
      return page.waitForFunction(() => window.__mn && window.__mn.lista && !window.__mn.cerrado && window.__mn.despliegue(), null, { timeout: 180000 }).then(() => true, () => false);
    };
    const terminaBatalla = async () => {   // se acaba con el mismo simulador y se lee la pantalla del resultado
      await estado(() => { const g = window.__mn, S = g.S; if (S.pausa) g.pausa(false); g.Sim.avanzar(S, Math.max(0, S.limite - S.t) + 1); g.salta(1); });
      await page.waitForSelector('#mn-seguir:visible', { timeout: 20000 }); await page.click('#mn-seguir');
      await page.waitForSelector('#bt.bt-res', { timeout: 20000 });
      return estado(() => document.querySelector('#bt h1').textContent + ' · ' + document.querySelector('#bt .bt-tabla').innerText.replace(/\s+/g, ' '));
    };
    const alMenu = async () => { await page.click('#bt [data-bt="salir"]'); await page.setViewportSize({ width: 390, height: 844 }); await espera(800); };

    /* CG4: se ordena y se mira el efecto en el simulador (no el aviso: con render por software va a ~1 fotograma/s); la partida guardada no cambia */
    await paso('Escaramuza: batalla en vivo, de la mesa al resultado', 'batallas', async () => {
      const guardada = await estado(() => localStorage.getItem('aqvila-save-v1'));
      if (!(await entraEnBatalla())) return { ok: false, detalle: 'la batalla no llegó a estar lista', captura: await foto('escaramuza-carga') };
      await page.click('#mn-desp-go'); await espera(500);
      const empezada = await estado(() => !window.__mn.despliegue());
      await estado(() => window.__mn.pausa(true));
      const id = await estado(() => { const u = window.__mn.S.man.find(u => u.lado === 0 && u.tropa === 'hastati') || window.__mn.S.man.find(u => u.lado === 0); return u.id; });
      const elegidos = await estado(i => window.__mn.elegir([i]), id);
      const meta = await estado(i => { const u = window.__mn.S.man[i]; return { x: u.x + 25, y: u.y + 40 }; }, id);
      const noMueve = await estado(m => window.__mn.ordenar({ tipo: 'mover', x: m.x, y: m.y }), meta);
      const noForma = await estado(() => window.__mn.ordenar({ tipo: 'formar', forma: 'testudo' }));
      await estado(() => { window.__mn.pausa(false); window.__mn.salta(12); window.__mn.cuadro(0.1); });
      const efecto = await estado(i => { const u = window.__mn.S.man[i]; return { mueve: !!u.dest || u.orden === 'mover', testudo: u.forma === 'testudo' || u.luego === 'testudo', forma: u.forma, dest: u.dest }; }, id);
      const cap = await foto('escaramuza-mando');
      const cifras = await estado(() => { const e = window.__mn.estado(); return { tri: e.tri, llamadas: e.llamadas }; });
      const res = await terminaBatalla(), capFin = await foto('escaramuza-resultado'); await alMenu();
      const despues = await estado(() => localStorage.getItem('aqvila-save-v1'));
      const ok = empezada && elegidos.includes(id) && !noMueve && !noForma && efecto.mueve && efecto.testudo && /^(Victoria|Derrota)/.test(res) && guardada === despues && !(await page.locator('#mn').count());
      return { ok, detalle: ok ? 'manípulo ' + id + ' en marcha y en testudo; «' + res + '»; ' + cifras.tri + ' triángulos, ' + cifras.llamadas + ' llamadas; partida guardada intacta'
        : 'empezada ' + empezada + ', elegido ' + JSON.stringify(elegidos) + ', aviso mover «' + noMueve + '», aviso testudo «' + noForma + '», efecto ' + JSON.stringify(efecto) + ', resultado «' + res + '», guardada igual ' + (guardada === despues), captura: ok ? cap : capFin };
    });

    /* UNA-4 + BT2 (usuario, 10 y 11/12): «Ojos del oficial» sustituye a «Bajar a pie»: la cámara baja a la primera fila de la MISMA batalla
       (mismos hombres, el reloj sigue), sin botones de duelo, y «Subir a la colina» devuelve el mando. De paso, es la prueba de Ásculo */
    await paso('Ásculo: «Ojos del oficial» y volver al mando', 'batallas', async () => {
      if (!(await entraEnBatalla('roma'))) return { ok: false, detalle: 'Ásculo no llegó a estar lista', captura: await foto('asculo-carga') };
      const ele = await estado(() => window.__mn.S.man.filter(u => u.lado === 1 && u.tropa === 'elefantes').reduce((s, u) => s + u.n, 0));
      await page.click('#mn-desp-go'); await espera(500);
      const a = await estado(() => { const M = window.__mn; M.pausa(false); M.salta(1); M.cuadro(0.1); const u = M.S.man.find(u => u.lado === 0 && u.tropa === 'hastati'); M.elegir([u.id]); return { id: u.id, y: M.camaraY(), t: M.S.t, n: M.S.man.length }; });
      /* cuarenta cuadros seguidos: se lee un punto del lienzo cada diez para que la máquina los termine de dibujar antes de tocar nada
         (sin tarjeta gráfica se quedaban en cola más de 30 s y el toque siguiente no llegaba) */
      const avanza = () => estado(() => { const g = document.querySelector('#mn canvas').getContext('webgl2'), px = new Uint8Array(4); for (let k = 1; k <= 40; k++) { window.__mn.cuadro(0.1); if (g && k % 10 === 0) g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } });
      await page.click('#mn-ficha [data-oficial]', { timeout: 120000 });
      await avanza();
      const b = await estado(() => ({ y: window.__mn.camaraY(), t: window.__mn.S.t, n: window.__mn.S.man.length })), duelo = await page.isVisible('#mn-duelo');
      const cap = await foto('ojos-del-oficial');
      await page.click('#mn-subir', { timeout: 120000 }); await avanza();
      const c = await estado(() => window.__mn.camaraY()), res = await terminaBatalla(); await alMenu();
      const ok = ele === 20 && b.y < 6 && b.y < a.y / 3 && b.t > a.t + 3 && b.n === a.n && !duelo && c > 20 && /^(Victoria|Derrota)/.test(res);
      return { ok, detalle: (ok ? '' : 'MAL: ') + ele + ' elefantes de Pirro; la vista baja de ' + a.y.toFixed(0) + ' a ' + b.y.toFixed(1) + ' m y la batalla sigue (' + (b.t - a.t).toFixed(1) + ' s); ' + (duelo ? 'con' : 'sin') + ' botones de duelo; arriba de nuevo a ' + c.toFixed(0) + ' m; «' + res + '»', captura: cap };
    });

    await paso('Nueva partida: se ve el mapa', 'comun', async () => {
      await page.click('#menu [data-pn="nueva"]:visible'); await page.click('#menu [data-pn="campana"], #menu [data-pncamp]'); await page.click('#menu [data-act="new"]'); await espera(2500); await cierraAvisos();
      await estado(() => { const a = Game.state.ajustes; if (a) a.asesor = false; Game.autoVivo = true; });      // CN14-C: el asesor de serie no cambia el recorrido
      const ok = await estado(() => !!Game.state && !UI.menu && Game.myCities().includes('roma'));
      return { ok, detalle: ok ? await estado(() => Game.dateStr(Game.state.t)) : 'no hay partida', captura: await foto('ciudad-inicio') };
    });

    await paso('Ciudad en 3D', { de: 'cerebro', partida: true }, async () => {
      await espera(3000);   // la partida nueva abre en la Ciudad
      const ok = await estado(() => !document.getElementById('citywrap').hidden && !!document.querySelector('#citywrap canvas'));
      return { ok, detalle: ok ? '' : 'no aparece la vista 3D de la ciudad', captura: await foto('ciudad') };
    });

    await paso('Ajustes y asesor: dificultad en Ajustes (☰)', { de: 'musculo', partida: true }, async () => {
      await page.click('#tira-b'); await page.click('#tpanel [data-act="menumodo"]'); await espera(500);   // CDe3: el menú se abre desde el panel de la tira, ya no hay pestaña «Gobierno»
      await page.click('#hoja [data-act="hoja"][data-v="ajustes"]'); await espera(400);   // K12a: Ajustes es una hoja inferior
      const hay = await estado(() => !!document.getElementById('ajustes') && !!document.getElementById('dif-g') && !!document.getElementById('ase-g'));
      let dura = false, sigue = false, alto = 0;
      if (hay) {
        alto = await estado(() => Math.min(...[...document.querySelectorAll('#ajustes .chip')].map(b => b.getBoundingClientRect().height)));
        await page.click('#ajustes [data-act="dif"][data-v="dura"]'); await espera(300);
        dura = await estado(() => Game.ajustes().dif === 'dura');
        sigue = await estado(() => { Game.save(); return JSON.parse(localStorage.getItem('aqvila-save-v1')).ajustes.dif === 'dura'; });
        await page.click('#ajustes [data-act="dif"][data-v="normal"]'); await espera(300);
      }
      const normal = await estado(() => Game.ajustes().dif === 'normal');
      await page.click('#hoja [data-act="hojax"]'); await espera(300);
      await page.click('#tabs3 [data-v="ciudad"]'); await espera(500);
      const ok = hay && dura && sigue && normal && alto >= 40;
      return { ok, detalle: ok ? 'bloque Ajustes presente; «Dura» se guarda; vuelve a Normal' : 'ajustes=' + hay + ' dura=' + dura + ' guardada=' + sigue + ' normal=' + normal + ' botón=' + alto + ' px' };
    });

    await paso('Construir un edificio', { de: 'cerebro', partida: true }, async () => {
      // Ciudad: se elige una ficha de la bandeja, se ve el fantasma, se pulsa «Construir aquí»; luego ficha de pieza y Gobierno limpio
      const fallos = [];
      await page.click('#tabs3 [data-v="ciudad"]'); await espera(1500); await cierraAvisos();
      // CD1/CDe1: ya no hay bandeja .pza; se abre «Construir» (#cbtn), la familia Producción y la granja
      await page.waitForSelector('#cbtn', { timeout: 10000 }).catch(() => fallos.push('no hay botón «Construir»'));
      await page.locator('#cbtn').first().tap().catch(() => fallos.push('no se pudo pulsar «Construir»')); await espera(600);
      await page.locator('#cmenu [data-f="produccion"]').first().tap().catch(() => fallos.push('no se abre la familia Producción')); await espera(600);
      await page.locator('#cmenu [data-id="granja"]').first().tap().catch(() => fallos.push('no está la granja en el menú')); await espera(1200);
      const linea = () => estado(() => { const l = document.getElementById('linea'); return l.hidden ? '' : l.textContent.trim(); });
      const lin = await linea(); if (!lin) fallos.push('al elegir la ficha no aparece el fantasma ni la línea');
      // CN14-A: la cifra grande de la línea sale al colocar una pieza con efecto y cambia al moverla (se lee antes y después)
      { const cifra = () => estado(() => { const c = document.getElementById('l-cifra'); return c ? c.textContent.trim() : null; });
        const conEf = await estado(() => { const r = UI.sel3 && Game.notaSitio('roma', UI.sel3.id, UI.sel3.x, UI.sel3.z); return !!(r && r.efecto); });
        if (conEf) { const c1 = await cifra(); if (c1 === null) fallos.push('no existe #l-cifra'); else if (!c1) fallos.push('la cifra del efecto está vacía al elegir la pieza');
          const pt = await estado(() => { const E = Game.ciudadE('roma'), pz = UI.sel3.id; let a = null, ef = Game.notaSitio('roma', pz, UI.sel3.x, UI.sel3.z).efecto; for (let x = E.foro.x - 200; x <= E.foro.x + 200; x += 20) for (let z = E.foro.z - 200; z <= E.foro.z + 200; z += 20) { const n = Game.notaSitio('roma', pz, x, z); if (n && n.efecto && n.efecto.txt !== ef.txt && (!a || n.vale)) a = { x, z }; } if (!a) return null; UI.cityV.mirar(a.x, a.z, 300, 0); return UI.cityV.aPantalla(a.x, a.z, 0); });
          if (pt) { await espera(600); await page.touchscreen.tap(pt.x, pt.y); await espera(800); const c2 = await cifra(); if (c2 === c1) fallos.push('la cifra no cambia al mover la pieza (' + c1 + ')'); } } }
      const captura = await foto('construir');
      // si el sitio no vale, se toca el suelo en el mejor sitio verde
      // CDe4: antes de «Construir aquí» se comprueba con la misma función que usa el juego al colocar (notaSitio → huella de ciudad.js) que el sitio está libre;
      // si no, se busca otro libre y válido y se toca ahí (hasta 5 intentos). Se arregla la prueba: el juego decía «Mal sitio: Ya hay un edificio» con razón.
      const sitioLibre = () => estado(() => { const s = UI.sel3; if (!s || !s.id || s.mover) return false; const n = Game.notaSitio('roma', s.id, s.x, s.z); return !!(n && n.vale) && !document.getElementById('b-si').disabled; });
      const probados = [], nObras = () => estado(() => Game.state.cities.roma.obras.length);
      /* JU1 + CDe4: con fotogramas lentos (render por software) el botón desaparece al pulsarlo antes de que Playwright reciba el acuse del clic, y entre
         comprobar el sitio y pulsar pueden pasar segundos (la ciudad sigue viva). Por eso se comprueba y se pulsa en UN solo paso dentro de la página;
         si el sitio resulta ocupado, se busca otro y se repite (hasta 5 veces). Se mira el efecto (la obra entra en la cola), no el acuse. */
      for (let k = 0; k < 5 && !(await nObras()); k++) {
        for (let j = 0; j < 5 && ((k > 0 && j === 0) || !(await sitioLibre())); j++) {
          const pt = await estado(ex => { const E = Game.ciudadE('roma'), pz = (UI.sel3 && UI.sel3.id) || (UI.bsel && UI.bsel.id) || 'granja'; let m = null; for (let x = E.foro.x - 250; x <= E.foro.x + 250; x += 10) for (let z = E.foro.z - 250; z <= E.foro.z + 250; z += 10) { if (ex.some(q => q.x === x && q.z === z)) continue; const n = Game.notaSitio('roma', pz, x, z); if (n && n.vale && (!m || n.nota > m.n)) m = { n: n.nota, x, z }; } if (!m) return null; UI.cityV.mirar(m.x, m.z, 300, 0); return { ...UI.cityV.aPantalla(m.x, m.z, 0), gx: m.x, gz: m.z }; }, probados);
          if (!pt) { fallos.push('no hay ningún sitio libre y válido'); break; }
          probados.push({ x: pt.gx, z: pt.gz }); await espera(800); await page.touchscreen.tap(pt.x, pt.y); await espera(700);
        }
        const r = await estado(() => { const s = UI.sel3, bs = document.getElementById('b-si'), n = s && s.id && !s.mover && Game.notaSitio('roma', s.id, s.x, s.z); if (!(n && n.vale) || bs.disabled) return 'ocupado: ' + (n && n.razones ? n.razones.join(', ') : 'sin selección'); bs.click(); return 'pulsado'; });
        await espera(1800);
        if (!(await nObras())) { if (k === 4) fallos.push('«Construir aquí» no metió la obra tras 5 intentos (' + r + ' · ' + await estado(() => document.getElementById('linea').textContent.trim().slice(0, 80)) + ')'); }
      }
      await espera(300);
      const obra = await estado(() => { const c = Game.state.cities.roma.obras[0]; return c ? { n: Game.state.cities.roma.obras.length, t: c.b ? DATA.BUILD[c.b].n : c.pieza } : null; });
      if (!obra || obra.n !== 1) fallos.push('la obra no entró en la cola (' + (obra ? obra.n : 0) + ' obras)');
      // ficha de una pieza ya colocada
      let fichaOk = false;
      for (let k = 0; k < 4 && !fichaOk; k++) {
        const e = await estado(() => { const E = Game.ciudadE('roma'), e = E.edificios.find(q => !q.obra && !q.ruina && DATA.BUILD[q.tipo] && q.x !== undefined); if (!e) return null; UI.cityV.mirar(e.x, e.z, 260, 0); return { x: e.x, z: e.z }; });
        if (!e) break; await espera(2500);
        const p = await page.evaluate(e => UI.cityV.aPantalla(e.x, e.z, 4), e); await page.touchscreen.tap(p.x, p.y); await espera(700);
        fichaOk = await estado(() => !!document.querySelector('#fichab .ficha [data-act="mejpz"], #fichab .ficha .nv5-no'));   // CE3: regla de CE1, ningún edificio pasa del Foro; al nivel del Foro la ficha enseña el aviso «⚠ Sube antes el Foro» en vez de «Mejorar»
      }
      if (!fichaOk) fallos.push('la ficha de una pieza no enseña «mejorar»');
      const captura2 = await foto('construir-ficha');
      await estado(() => { const c = document.querySelector('#fichab [data-act="cclose"]'); if (c) c.click(); });
      await page.click('#tira-b'); await page.click('#tpanel [data-act="hoja"][data-v="ciudad"]'); await espera(1200);   // MN1: lo que era «Gobierno» es ahora la ficha de ROMA ▾ (#hoja .fciu)
      const gob = await estado(() => { const f = document.querySelector('#hoja .fciu'), c = document.querySelector('#hoja .hcuerpo'); if (!f || !c) return { falta: true }; return { up: f.querySelectorAll('[data-act="up"]').length, solar: /solar/i.test(f.innerText), anillo: !!f.querySelector('.gani'), atajos: f.querySelectorAll('.gatajos .gat').length, scroll: Math.round(f.getBoundingClientRect().height - c.clientHeight) }; });
      if (gob.falta) fallos.push('ROMA ▾ no abre la hoja con la ficha de la ciudad (.fciu)');
      if (gob.up) fallos.push('la ficha de ROMA ▾ tiene botones de subir edificio'); if (gob.solar) fallos.push('la ficha de ROMA ▾ dice «solar»');
      if (!gob.falta && (!gob.anillo || gob.atajos < 4)) fallos.push('la ficha de ROMA ▾ (K12a) sin anillo de felicidad o sin atajos (' + gob.atajos + ')'); if (gob.scroll > 2) fallos.push('la ficha de ROMA ▾ no cabe en la hoja: hace scroll (' + gob.scroll + ' px)');
      const enObras = await estado(() => { const f = document.querySelector('#hoja .fciu'); return !!f && /obra|construy|hasta|⏳|🔨/i.test(f.innerText); });
      await estado(() => { const x = document.querySelector('#hoja [data-act="hojax"]'); if (x) x.click(); }); await espera(300);
      await page.click('#tabs3 [data-v="imperio"]'); await espera(1000);
      const imp = await estado(() => document.getElementById('view').innerText.length > 40); if (!imp) fallos.push('Imperio no abre');
      await page.click('#tabs3 [data-v="ciudad"]'); await espera(500);
      return { ok: !fallos.length, detalle: fallos.length ? fallos.join('; ') : 'en obras: ' + obra.t + ' · fantasma «' + lin.slice(0, 50) + '» · ficha con mejorar · ficha de ROMA ▾ limpia' + (enObras ? '' : ' (sin texto de obra en la ficha de ROMA ▾)'), captura };
    });

    await paso('Reclutar tropas', { de: 'cerebro', partida: true }, async () => {
      await page.click('#tabs3 [data-v="mapa"]'); await espera(500); await page.click('#tabs3 [data-v="tropas"]'); await espera(500);   // MN1: sin modos; la barra lleva al mapa y a Tropas
      const b = page.locator('#view [data-act="train"]:not(.no)').first(); await b.scrollIntoViewIfNeeded(); await b.click(); await espera(500);
      const q = await estado(() => Game.state.cities.roma.train.map(t => t.n + ' ' + DATA.UNITS[t.u].n).join(', '));
      return { ok: !!q, detalle: q ? 'en instrucción: ' + q : 'no se reclutó nada', captura: await foto('reclutar') };
    });

    await paso('Abrir el Códice', { de: 'cerebro', partida: true }, async () => {
      await page.click('#tira-b'); await page.click('#tpanel [data-act="menumodo"]'); await page.click('#hoja [data-act="tab"][data-v="log"]'); await espera(500);
      await page.click('#view [data-act="codice"]'); await espera(500);
      const r = await page.evaluate(() => ({ n: document.querySelectorAll('#view .cdx').length, h: document.querySelectorAll('#view .lic-h').length, w: document.documentElement.scrollWidth }));
      const ok = r.n >= 15 && r.h > 0;
      const captura = await foto('codice');
      await page.click('#view [data-act="codice"][data-v=""]'); await espera(300);
      return { ok, detalle: r.n + ' fichas, ' + r.h + ' históricas', captura };
    });

    let objetivo = '';
    await paso('Atacar una ciudad vecina', { id: 'Atacar una ciudad vecina', de: 'musculo', para: ['batallas', 'mapas'], partida: true }, async () => {
      objetivo = await estado(() => Game.neighbors('roma').filter(n => Game.state.cities[n].owner !== 'roma' && !Game.edge('roma', n)[2]).sort((a, b) => Game.power(Game.state.cities[a].units) - Game.power(Game.state.cities[b].units))[0] || '');
      if (!objetivo) return { ok: false, detalle: 'Roma no tiene vecina enemiga por tierra' };
      await page.evaluate(id => { UI.sel = id; UI.sheetKey = ''; }, objetivo);
      await page.click('#tabs3 [data-v="mapa"]'); await espera(600);
      await page.click('#sheet [data-act="pick"]'); await espera(500);
      const captura = await foto('atacar');
      await page.click('#mbox [data-act="send"]'); await espera(400);
      const ok = await estado(() => Game.state.marches.some(m => m.owner === 'roma'));
      return { ok, detalle: ok ? 'el ejército marcha hacia ' + await page.evaluate(id => DATA.CITIES[id].n, objetivo) : 'el ejército no salió', captura };
    });

    await paso('Llega la batalla', { id: 'Llega la batalla', tras: 'Atacar una ciudad vecina', de: 'batallas', para: ['musculo'] }, async () => {
      // se adelanta el reloj del juego en vez de esperar meses de campaña
      for (let i = 0; i < 400; i++) {
        const hay = await estado(() => { for (let k = 0; k < 20 && !Game.state.pending.length && !Game.state.over; k++) Game.tick(0.25); return Game.state.pending.length > 0; });
        await cierraAvisos(); if (hay) break;
      }
      await page.waitForSelector('#mbox [data-act="bview"]', { timeout: 15000 });
      return { ok: true, detalle: await estado(() => document.querySelector('#mbox h2').textContent), captura: await foto('aviso-batalla') };
    });

    // CG4b: la batalla de la campaña es la del simulador (js/simulador.js), como Escaramuzas: hoja «¿Cómo quieres librar la batalla?»
    // (js/ui-batalla-rapida.js) y «Jugar en vivo» abre el mando (js/ui-mando.js, window.__mn). Con más de 600 hombres pasa antes por la maniobra.
    await paso('Dirigir la batalla (horizontal): una orden con el dedo', { id: 'Dirigir la batalla', tras: 'Llega la batalla', de: 'batallas', para: ['musculo'] }, async () => {
      await page.setViewportSize({ width: 844, height: 390 });
      await page.click('#mbox [data-act="bview"]'); await espera(1500);
      for (let i = 0; i < 14 && !(await page.locator('#br-el').count()); i++) {
        if (await page.locator('.m-choque [data-a="batalla"]').count()) { await page.click('.m-choque [data-a="batalla"]'); await espera(800); break; }
        if (await page.locator('[data-a="pasar"]').count()) { await page.click('[data-a="pasar"]'); await espera(400); } else await espera(400);
      }
      const hoja = await page.waitForSelector('#br-el', { timeout: 30000 }).then(() => true, () => false);
      if (!hoja) return { ok: false, detalle: 'no salió la hoja «¿Cómo quieres librar la batalla?»', captura: await foto('batalla') };
      const opciones = await page.locator('#br-el [data-k="vivo"], #br-el [data-k="rapida"], #br-el [data-k="resolver"]').count();
      await page.click('#br-el [data-k="vivo"]');
      await page.waitForFunction(() => window.__mn && window.__mn.lista === true, null, { timeout: 180000 }).catch(() => {});
      const lista = await estado(() => !!(window.__mn && window.__mn.lista));
      if (!lista) return { ok: false, detalle: 'la pantalla de mando no llegó a estar lista', captura: await foto('batalla') };
      await espera(2000); await page.waitForFunction(() => window.__mn.cine() !== 'apertura', null, { timeout: 60000 }).catch(() => {});
      /* una orden con el dedo: tocar un manípulo tuyo y luego «Alto» (BT1: la barra común; en el simulador, «aguantar») */
      const id = await estado(() => { const S = window.__mn.S, u = S.man.find(m => m.lado === 0 && m.tropa === 'hastati' && m.estado === 'firme') || S.man.find(m => m.lado === 0); return u.id; });
      /* se toca en el campo, como el jugador; si los paneles lo tapan (móvil apaisado y ejército pequeño, 25/12), se toca su tarjeta de abajo,
         que es la otra manera de elegirlo. El toque en el campo lo exigen juez-guerra.mjs (de pie) y juez-ordenador.mjs (ratón) */
      const p = await estado(i => { const p = window.__mn.pantalla(i), e = document.elementFromPoint(p.x, p.y); return { x: p.x, y: p.y, libre: !!e && e.id === 'mn-lienzo' }; }, id);
      if (p.libre) await page.touchscreen.tap(Math.round(p.x), Math.round(p.y)); else await page.tap('#mn-tropas .mn-tr[data-id="' + id + '"]');
      await espera(700); const elegido = (await estado(() => window.__mn.estado().sel)).includes(id);
      const b = page.locator('#mn-ordenes .mn-o[aria-label="Alto"]').first();
      if (elegido && await b.count()) { await b.click(); await espera(500); }
      const obedece = await estado(i => { const u = window.__mn.S.man[i]; return u.orden === 'aguantar' && u.mando === 'jugador'; }, id);
      const retirar = await page.isVisible('#mn-retirar');
      const captura = await foto('batalla');
      const ok = opciones === 3 && retirar && elegido && obedece;
      return { ok, detalle: ok ? 'hoja de tres opciones; en vivo, «Retirarse» y un manípulo que obedece «Alto» dado con el dedo' + (p.libre ? '' : ' (elegido por su tarjeta: en el campo lo tapan los paneles)') : 'opciones ' + opciones + ', retirar ' + retirar + ', elegido ' + elegido + ', obedece ' + obedece, captura };
    });

    await paso('La batalla termina y se aplica el resultado', { tras: 'Dirigir la batalla', de: 'batallas', para: ['musculo'] }, async () => {
      // se acaba con el mismo simulador (sin pintar cada paso); el cartel final da paso al resultado
      await estado(() => { const g = window.__mn, S = g.S; if (S.pausa) g.pausa(false); g.Sim.avanzar(S, Math.max(0, S.limite - S.t) + 1); g.salta(1); });
      await page.waitForSelector('#mn-seguir:visible', { timeout: 20000 });
      await page.click('#mn-seguir');
      await page.waitForSelector('#mbox [data-act="bdone"]', { timeout: 20000 });
      const titulo = await estado(() => document.querySelector('#mbox h2').textContent);
      const captura = await foto('resultado');
      await page.click('#mbox [data-act="bdone"]'); await espera(500);
      await page.setViewportSize({ width: 390, height: 844 }); await espera(800); await cierraAvisos();
      const ok = await estado(() => !document.querySelector('#mn') && Game.state.stats.battles >= 1);
      return { ok, detalle: titulo, captura };
    });

    /* En localhost el juego no guarda nada para jugar sin conexión, a propósito (10/12, js/ui.js EN_PC): se prueba como en la web, con otro nombre que
       lleva a este mismo servidor (los navegadores tratan *.localhost como sitio seguro). La partida se copia allí */
    await paso('Recargar sin red: la partida sigue y se puede luchar', { de: 'musculo', partida: true }, async () => {
      const era = await estado(() => { Game.save(); return { k: JSON.stringify([Game.state.t, Game.state.stats.battles, Game.myCities()]), s: localStorage.getItem('aqvila-save-v1') }; });
      /* ventana aparte: quitar la red aquí no se la quita a la partida que siguen usando los demás pasos */
      const ctx2 = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
      if (RITMO_MS > 0) await ctx2.addInitScript({ content: 'window.__ritmoMs=' + RITMO_MS + ';' + readFileSync(join(RAIZ, 'gobierno', 'ritmo-pruebas.js'), 'utf8') });
      const p2 = await ctx2.newPage(); let fuera = false;
      p2.on('pageerror', e => errores.push('EXCEPCIÓN (sin red): ' + String(e.message).slice(0, 300)));
      p2.on('console', m => { if (m.type() === 'error' && !(fuera && /ERR_INTERNET_DISCONNECTED|Failed to load resource/.test(m.text()))) errores.push(m.text().slice(0, 300)); });
      try {
        await p2.goto(url.replace('127.0.0.1', 'juego.localhost'), { waitUntil: 'load' });
        await p2.evaluate(s => localStorage.setItem('aqvila-save-v1', s), era.s);
        const sw = await p2.evaluate(() => 'serviceWorker' in navigator ? Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(r => setTimeout(() => r(false), 120000))]) : false);   // «ready» llega cuando está todo guardado (57 MB)
        if (!sw) return { ok: false, detalle: 'el service worker no se activó en 2 min' };
        fuera = true; await ctx2.setOffline(true);
        await p2.reload({ waitUntil: 'load' });
        await p2.waitForSelector('#menu [data-act="continue"]', { timeout: 30000 }); await p2.click('#menu [data-act="continue"]');
        const sigue = await p2.waitForFunction(k => window.Game && Game.state && !UI.menu && JSON.stringify([Game.state.t, Game.state.stats.battles, Game.myCities()]) === k, era.k, { timeout: 30000 }).then(() => true, () => false);
        const modelos = await p2.waitForFunction(() => window.UI && window.UI.cityV && UI.cityV.listo, null, { timeout: 60000 }).then(() => true, () => false);
        await p2.waitForTimeout(2500); const f = String(++n).padStart(2, '0') + '-sin-red.jpg'; await p2.screenshot({ path: join(CAPS, f), type: 'jpeg', quality: 72 });
        await p2.reload({ waitUntil: 'load' }); await p2.click(BATALLAS); await p2.click('#bt [data-bt="pant:mesa"]'); await p2.click('#bt [data-bt="go"]');
        const lucha = await p2.waitForFunction(() => window.__mn && window.__mn.lista && window.__mn.estado().figuras > 100, null, { timeout: 120000 }).then(() => true, () => false);
        const ok = sigue && modelos && lucha;
        return { ok, detalle: !sigue ? 'la partida guardada no se recuperó' : !modelos ? 'la partida vuelve, pero los modelos 3D no cargan sin red' : !lucha ? 'la partida vuelve, pero la batalla no carga sin red' : 'partida, ciudad en 3D y una escaramuza, sin conexión', captura: f };
      } finally { await ctx2.close().catch(() => { }); }
    });

    /* MAPAS-1/3/4 (11/12, «un mundo, cinco escalas»): la pestaña Mapa abre en el mapa vivo de cerca (en la campaña, Italia); «Mediterráneo» lleva al
       mapa grande con sus ocho zonas; tocar Italia vuelve a entrar en el vivo; una zona sin mapa vivo (Africa) acerca la cámara y «← volver» la devuelve */
    const mapaVivo = () => page.waitForFunction(() => { const g = UI.map && UI.map.gr; return !!(g && g.region === 'italia' && g.mapa && g.caja.style.opacity === '1' && !g.caja.hidden); }, null, { timeout: 60000 }).then(() => true, () => false);
    const mapaGrande = () => page.waitForFunction(() => !UI.map.gr && [...document.querySelectorAll('.mlabel.zona')].filter(e => e.style.display !== 'none').length === 8, null, { timeout: 30000 }).then(() => true, () => false);
    /* las zonas que quedan fuera de la pantalla se nombran en el borde, con flecha («← Gallia»): es el mismo botón */
    const zona = z => estado(z => [...document.querySelectorAll('.mlabel.zona')].find(e => e.style.display !== 'none' && e.textContent.replace(/[^A-Za-zÀ-ÿ ]/g, '').trim() === z).click(), z);
    /* el mapa recuerda dónde lo dejaste: si estaba en el grande, se entra en Italia tocándola */
    const italiaDeCerca = async () => { await espera(4000); if (await estado(() => !UI.map.gr) && await mapaGrande()) await zona('Italia'); return mapaVivo(); };
    const abreMapa = async () => { await estado(() => { Game.state.speed = 0; const m = document.getElementById('modal'); if (m) m.hidden = true; if (UI.closeSheet) UI.closeSheet(); }); await page.click('#tabs3 [data-v="mapa"]'); };
    await paso('Mapa por escalones: Italia de cerca, «Mediterráneo», y tocar una zona acerca y «← volver» devuelve', { partida: true, de: 'musculo', para: ['mapas'] }, async () => {
      const fallos = [];
      const ciudades = () => estado(() => [...document.querySelectorAll('.mpg .mg-polis, .mpg .mpg-ciu')].filter(e => e.offsetParent).map(e => e.textContent.trim().replace(/(\d+|sin fundar)$/, '').trim()));   // MAPAS-7: detrás del nombre va la guarnición
      const vista = () => estado(() => ({ x: UI.map.roma.c.x, z: UI.map.roma.c.z, dist: UI.map.roma.c.dist, migas: document.querySelector('.mmigas').innerText.replace(/\s+/g, ' '), volver: !!document.querySelector('.mmigas [data-volver]') }));
      await abreMapa(); if (!(await italiaDeCerca())) return { ok: false, detalle: 'desde la pestaña Mapa no se llega a Italia de cerca', captura: await foto('escalon-no-abre') };
      let c0 = []; for (let k = 0; k < 20 && !c0.includes('Roma'); k++) { c0 = await ciudades(); await espera(500); } if (!c0.includes('Roma') || c0.length < 5) fallos.push('de cerca faltan ciudades: ' + c0.join(', '));
      const fotoZona = await foto('escalon-italia');
      await page.click('.mpg [data-a="volver"]'); if (!(await mapaGrande())) fallos.push('«Mediterráneo» no lleva al mapa grande con sus ocho zonas');
      /* la cámara llega deslizándose (MAPAS-7): se mide cuando ya está quieta */
      const quieta = () => page.waitForFunction(() => { const m = UI.map.roma, e = m.esc; return !e.anim && !m.zoomA && e.aRoma === undefined; }, null, { timeout: 30000, polling: 500 }).catch(() => { fallos.push('la cámara no llega a pararse al salir al mapa grande'); });
      await quieta(); await espera(2500); await quieta(); if (!(await mapaGrande())) fallos.push('el mapa grande no enseña sus ocho zonas');
      await foto('escalon-mare'); const antes = await vista();
      await zona('Africa'); await espera(1500); await page.waitForFunction(() => !UI.map.esc.anim, null, { timeout: 20000 }).catch(() => { }); const dentro = await vista();
      if (!(dentro.dist < antes.dist * 0.6 && /Africa/.test(dentro.migas) && dentro.volver)) fallos.push('tocar Africa no acerca (' + Math.round(antes.dist) + ' a ' + Math.round(dentro.dist) + ', «' + dentro.migas + '»)');
      if (dentro.volver) await page.click('.mmigas [data-volver]'); await espera(1000); await page.waitForFunction(() => !UI.map.esc.anim, null, { timeout: 20000 }).catch(() => { }); const fin = await vista();
      if (!(Math.abs(fin.x - antes.x) < 0.01 && Math.abs(fin.z - antes.z) < 0.01 && Math.abs(fin.dist - antes.dist) < 0.01 && !/Africa/.test(fin.migas))) fallos.push('«← volver» no deja la vista como estaba: ' + JSON.stringify({ antes, fin }));
      if (await mapaGrande()) { await zona('Italia'); if (!(await mapaVivo())) fallos.push('tocar Italia no abre su mapa de cerca'); else { let c = []; for (let k = 0; k < 20 && !c.includes('Roma'); k++) { c = await ciudades(); await espera(500); } if (!c.includes('Roma')) fallos.push('Italia de cerca, sin Roma (' + c.join(', ') + ')'); } }
      return { ok: !fallos.length, detalle: fallos.length ? fallos.join('; ') : 'abre en Italia de cerca (' + c0.length + ' ciudades); «Mediterráneo», ocho zonas; Africa acerca la cámara (' + Math.round(antes.dist) + ' a ' + Math.round(dentro.dist) + ') y «← volver» la devuelve; tocar Italia vuelve a entrar', captura: fotoZona };
    });

    await paso('C8b menú del mapa en cinco cosas; se entra tocando Roma y la miga devuelve al mapa (≥44 px, ≥11 px)', { partida: true, de: 'musculo', para: ['mapas'] }, async () => {
      await abreMapa(); const cerca = await italiaDeCerca();
      const ves = () => estado(() => Object.fromEntries(['tira', 'turno', 'tabs3'].map(i => { const e = document.getElementById(i), r = e.getBoundingClientRect(), cs = getComputedStyle(e); return [i, !e.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.bottom > 0 && r.top < innerHeight]; })));
      const medir = () => estado(() => ({ tab: UI.tab, tira: !!document.getElementById('tira').getBoundingClientRect().height, sinMiga: !document.getElementById('miga') }));   // CDe3: ya no hay miga; se vuelve al mapa con la pestaña Mapa
      const v = await ves(); await foto('menu-mapa');
      const cinco = v.tira && v.turno && v.tabs3, fuera = true;
      // MN1: en horizontal la barra de seis es una columna fina a la izquierda; tira, fecha, ☰ y «Pasar estación» siguen a la vista
      await page.setViewportSize({ width: 844, height: 390 }); await espera(1200);
      const vh = await ves(), col = await estado(() => { const r = document.getElementById('tabs3').getBoundingClientRect(); return { w: Math.round(r.width), l: Math.round(r.left), alto: Math.round(r.height) }; });
      await foto('menu-mapa-h');
      await page.setViewportSize({ width: 390, height: 844 }); await espera(1200);
      const horiz = vh.tira && vh.turno && vh.tabs3 && col.w < 90 && col.l < 10 && col.alto > col.w;
      /* tocar Roma en el mapa: la primera vez, su ficha; la segunda, se entra. El toque va al rótulo, como el dedo */
      await mapaVivo(); const roma = () => estado(() => { const e = [...document.querySelectorAll('.mpg .mg-polis, .mpg .mpg-ciu')].find(e => e.offsetParent && /^Roma/.test(e.textContent.trim())); if (!e) return false; e.click(); return true; });
      const hayRoma = await roma(); await espera(800);
      const ficha = await estado(() => { const b = document.querySelector('#sheet [data-act="entrar"]'); return b ? b.innerText : ''; });
      await roma(); await page.waitForFunction(() => UI.tab === 'city', null, { timeout: 20000 }).catch(() => { }); await espera(1000);
      const ciu = await medir(); await foto('miga-ciudad');
      await page.click('#tabs3 [data-v="mapa"]'); await espera(2500);
      const vuelta = await medir();
      const ok = cerca && hayRoma && cinco && fuera && horiz && /Entrar en Roma/.test(ficha) && ciu.tab === 'city' && ciu.tira && ciu.sinMiga && vuelta.tab === 'map';
      return { ok, detalle: ok ? 'en el mapa: tira, ☰, «Pasar estación» y la barra de seis (en horizontal, columna de ' + col.w + ' px a la izquierda); la ficha dice «' + ficha + '»; tocar Roma entra y la pestaña Mapa vuelve al mapa' : JSON.stringify({ cerca, hayRoma, v, vh, col, ficha, ciu, vuelta }) };
    });

    await paso('Barra de seis: Ciudad, Senado, Saber, Tropas, Mapa e Imperio (palabra entera, ≥44 px, cada toque a su vista)', { partida: true, de: 'musculo', para: ['mapas'] }, async () => {
      await estado(() => { Game.state.speed = 0; const m = document.getElementById('modal'); if (m) m.hidden = true; const x = document.querySelector('#hoja [data-act="hojax"]'); if (x && !document.getElementById('hoja').hidden) x.click(); }); await espera(400);
      const VISTA = { ciudad: 'city', senado: 'senado', saber: 'saber', tropas: 'army', mapa: 'map', imperio: 'imperio' }, fallos = [];
      const med = await estado(() => [...document.querySelectorAll('#tabs3 [data-act="barra"]')].map(b => { const r = b.getBoundingClientRect(), s = b.querySelector('span') || b, cs = getComputedStyle(b); return { v: b.dataset.v, t: s.textContent.trim(), vis: !b.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.top >= 0 && r.bottom <= innerHeight + 1, alto: Math.round(r.height), corta: b.scrollWidth > b.clientWidth || s.scrollWidth > s.clientWidth || s.getBoundingClientRect().width > b.clientWidth + .5 }; }));
      const vs = med.map(m => m.v).join(',');
      if (vs !== Object.keys(VISTA).join(',')) fallos.push('la barra tiene «' + vs + '»');
      for (const m of med) { if (!m.vis) fallos.push(m.v + ' no se ve'); if (m.alto < 44) fallos.push(m.v + ' mide ' + m.alto + ' px de alto'); if (m.corta || m.t.length < 4) fallos.push(m.v + ' con la palabra cortada («' + m.t + '»)'); }
      let captura = '';
      for (const v of Object.keys(VISTA)) {
        await page.click('#tabs3 [data-act="barra"][data-v="' + v + '"]'); await espera(v === 'mapa' || v === 'ciudad' ? 1500 : 800);
        await estado(() => { const m = document.getElementById('modal'); if (m && !m.hidden) m.hidden = true; });
        if (v === 'senado' && await estado(() => !!(window.ForoUI && ForoUI.activo))) {   // SV1 (11/12): «Senado» acerca la cámara al Foro; de ahí, la Curia entra en el Senado y su barra vuelve
          await page.click('#foro .fo-l[data-id="curia"]'); await espera(300); await page.click('#foro .fo-ficha button'); await espera(800);
        } else if (v === 'senado') fallos.push('«Senado» no abre el Foro');
        const r = await estado(v => { const on = [...document.querySelectorAll('#tabs3 [data-act="barra"].on')].map(b => b.dataset.v); const malos = [...document.querySelectorAll('button, [data-act]')].filter(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && r.bottom > 0 && r.top < innerHeight && /^\s*(Gobierno|Guerra)\s*$/i.test(e.innerText || ''); }).map(e => e.innerText.trim()); return { vista: document.getElementById('app').dataset.vista, on, malos }; }, v);
        if (r.vista !== VISTA[v]) fallos.push(v + ' lleva a «' + r.vista + '»'); if (r.on.join() !== v) fallos.push(v + ' marca .on en «' + r.on.join() + '»'); if (r.malos.length) fallos.push(v + ': botón visible «' + r.malos[0] + '»');
        if (v === 'senado') captura = await foto('barra-seis');
      }
      await page.click('#tabs3 [data-act="barra"][data-v="ciudad"]'); await espera(1200);
      return { ok: !fallos.length, detalle: fallos.length ? fallos.join('; ') : 'seis botones de ' + Math.min(...med.map(m => m.alto)) + ' px o más, palabras enteras (' + med.map(m => m.t).join(' · ') + '); cada toque abre su vista y se marca', captura };
    });

    await paso('CN22/ES20 avisos: máx. 2 avisos y hoja de estación (≤ 2/3 de pantalla)', { de: 'cerebro', partida: true }, async () => {
      await estado(() => { const a = Game.state.ajustes; if (a) a.asesor = false; Game.state.speed = 0; });
      await cierraAvisos();
      if (!(await page.locator('#turno:not([hidden])').count())) return { ok: false, detalle: 'no hay botón «Pasar estación»' };
      /* ES20: dos toques seguidos pasan UNA estación y la hoja sale sola, una vez (sin llamar a UI.consejoModal) */
      const t0 = await page.evaluate(() => { UI.infoCierra(); Game.autoVivo = true; window.__hojas = 0; window.__obsH = new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.id === 'inf') window.__hojas++; }); window.__obsH.observe(document.body, { childList: true }); const t = Game.state.t, b = document.getElementById('turno'); b.click(); b.click(); return t; });
      await espera(500);
      const toasts = await estado(() => document.querySelectorAll('#toasts .toast').length);
      for (let i = 0; i < 20 && !(await estado(() => !!document.getElementById('inf'))); i++) { await cierraAvisos(); await estado(() => { Game.state.pending.length = 0; }); await espera(300); }
      const sola = await estado(() => { window.__obsH.disconnect(); return { n: window.__hojas, dt: Game.state.t, oculto: document.getElementById('turno').hidden || getComputedStyle(document.getElementById('turno')).display === 'none' }; });
      const unaVez = sola.n === 1 && Math.abs(sola.dt - t0 - 3) < 1e-6 && sola.oculto;
      const m = await estado(() => { const r = id => { const e = document.getElementById(id); return e ? e.getBoundingClientRect() : null; }; const i = r('inf'), a = r('inf-mas'), b = r('inf-seguir'); return { i: i && i.height, a: a && a.height, b: b && b.height }; });
      if (await page.locator('#inf-mas').count()) await page.click('#inf-mas'); await espera(200);
      const d = await estado(() => { const e = document.getElementById('inf-seguir'); if (!e) return null; const r = e.getBoundingClientRect(); return { b: r.bottom, l: r.left, r: r.right }; });
      const captura = await foto('inf-detalle');
      await estado(() => { UI.infoCierra(); });
      const dentro = !!d && d.b <= 844 && d.l >= 0 && d.r <= 390;
      const ok = unaVez && toasts <= 2 && !!m.i && m.i <= 844 * 2 / 3 + 1 && (m.a === null || m.a >= 40) && m.b >= 40 && dentro;
      return { ok, detalle: 'hoja sola ' + sola.n + ' vez/veces, ' + (sola.dt - t0) + ' meses pasados con dos toques, botón oculto ' + sola.oculto + '; avisos=' + toasts + ' #inf=' + (m.i | 0) + ' px; «Ver más»=' + (m.a | 0) + ' «Empezar la estación»=' + (m.b | 0) + ' px; detalle ' + (dentro ? 'dentro' : 'FUERA') + ' de pantalla', captura };
    });

    await paso('R3 sin reloj (ES20): no hay velocidad ni pausas; el tiempo solo pasa con «Pasar estación»', { de: 'musculo', partida: true }, async () => {
      await cierraAvisos(); await estado(() => { UI.modalQ = []; UI.modalOpen = false; document.getElementById('modal').hidden = true; const inf = document.getElementById('inf'); if (inf) inf.remove(); document.body.classList.remove('conhojaest'); });
      await estado(() => document.querySelector('#tabs3 [data-v="ciudad"]').click()); await espera(1200);
      const t0 = await estado(() => Game.state.t); await espera(3000);
      const m = await estado(() => { const b = document.getElementById('turno'), r = b.getBoundingClientRect(); return { t: Game.state.t, speed: !!document.getElementById('speed'), pausa: !!document.getElementById('pausa'), ajuste: !!document.getElementById('aj-pausas'), ve: !b.hidden && r.height >= 44 && r.top >= 0 && r.bottom <= innerHeight, txt: b.innerText.replace(/\s+/g, ' ').trim() }; });
      const ok = m.t === t0 && !m.speed && !m.pausa && !m.ajuste && m.ve && /Pasar estación/i.test(m.txt);
      return { ok, detalle: ok ? 'el tiempo quieto 3 s; sin botón de velocidad ni línea de pausa; «' + m.txt + '» a la vista' : JSON.stringify({ t0, m }) };
    });

    await paso('R4 aviso del asesor: una frase corta que se lee entera', { de: 'musculo', partida: true }, async () => {
      const tarea = async nombre => { await page.screenshot({ path: join(CAPS_TAREA, nombre), type: 'jpeg', quality: 80 }); return nombre; };
      await cierraAvisos(); await estado(() => { UI.modalQ = []; UI.modalOpen = false; document.getElementById('modal').hidden = true; const inf = document.getElementById('inf'); if (inf) inf.remove(); const s = Game.state; s.speed = 0; UI.pausa = null; if (s.ajustes) { s.ajustes.asesor = true; s.ajustes.vistos = []; delete s.ajustes.asesorMes; delete s.ajustes.asesorMs; } UI.modo3 = 'mirar'; UI.linK = null; });
      await estado(() => document.querySelector('#tabs3 [data-v="ciudad"]').click()); await espera(800);
      const salio = await page.waitForFunction(() => { const l = document.getElementById('linea'); return l && !l.hidden && /leccion/.test(l.className); }, null, { timeout: 20000 }).then(() => true, () => false);
      await espera(300);
      const m = await estado(() => { const l = document.getElementById('linea'), r = l.getBoundingClientRect(), t = document.getElementById('l-texto'); return { txt: t.innerText, n: t.innerText.length, l: r.left, r: r.right, alto: r.height, rotoH: t.scrollWidth > t.clientWidth + 1 }; });
      const f = await tarea('R4-aviso-asesor.jpg');
      await estado(() => { const s = Game.state; if (s.ajustes) s.ajustes.asesor = false; UI.linK = null; });
      const ok = salio && m.n <= 80 && m.l >= 0 && m.r <= 390 && m.alto <= 90 && !m.rotoH;
      return { ok, detalle: ok ? '«' + m.txt + '» (' + m.n + ' caracteres, ' + Math.round(m.alto) + ' px de alto)' : JSON.stringify({ salio, m }), captura: f };
    });

    await paso('Región de Italia: mapa con 7 ciudades', { de: 'musculo', para: ['mapas'] }, async () => {
      await page.evaluate(() => Game.save());
      await page.reload({ waitUntil: 'load' });
      await page.waitForSelector('#menu [data-pn="nueva"]:visible', { timeout: 30000 });
      await page.waitForFunction(() => window.UI && window.UI.map, null, { timeout: 60000 }).catch(() => { });
      await page.click('#menu [data-pn="nueva"]:visible'); await page.click('#menu [data-act="newregion"]'); await espera(3500); await cierraAvisos();
      await page.evaluate(() => { Game.state.speed = 0; UI.dirty = true; document.querySelector('#tabs3 [data-v="mapa"]').click(); }); await espera(2500);
      const r = await estado(() => ({ reg: Game.regionId(), vis: UI.map ? Object.keys(UI.map.cities).filter(i => UI.map.cities[i].grp.visible && Game.state.cities[i]).length : -1, fantasmas: UI.map ? Object.keys(UI.map.cities).filter(i => UI.map.cities[i].grp.visible && !Game.state.cities[i]).length : 0, rutas: UI.map ? UI.map.aristas.filter(e => e.line.visible).length : -1 }));
      const ok = r.reg === 'italia' && r.vis === 7 && r.fantasmas === 0;
      return { ok, detalle: ok ? '7 ciudades visibles, ' + r.rutas + ' rutas' : 'región ' + r.reg + ', visibles ' + r.vis + ', fantasmas ' + r.fantasmas, captura: await foto('italia') };
    });

    await paso('I8 partida corta: menú, en pie, fundar, continuar y final con resumen', { de: 'musculo', para: ['mapas'] }, async () => {
      const recarga = async () => { await page.evaluate(() => Game.save()); await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#menu [data-pn="nueva"]:visible', { timeout: 30000 }); await page.waitForFunction(() => window.UI && window.UI.cityV && window.UI.cityV.listo, null, { timeout: 90000 }).catch(() => { }); };
      await recarga();   // el menú vuelve a estar a la vista (la partida de Italia seguía abierta)
      const abreCorta = async () => { await page.evaluate(() => PORTADA.vista('nueva')); await page.click('#menu [data-act="hoja"][data-v="corta"]'); await espera(400); };
      await abreCorta();   // K12a-B: «Partida corta» vive en una hoja inferior (#hoja), no en #menu
      const menu = await estado(() => { const m = document.getElementById('menu'), h = document.getElementById('hoja'), b = [...h.querySelectorAll('[data-act="cortaen"],[data-act="cortafun"]')]; return { n: b.length, fuera: b.some(e => e.getBoundingClientRect().right > 390 || e.getBoundingClientRect().left < 0), sw: Math.max(m.scrollWidth, h.scrollWidth) }; });
      const fm = await foto('i8-menu');
      // 1) en pie: región de Italia con el modo
      await page.click('#hoja [data-act="cortaen"]'); await espera(3000); await cierraAvisos();
      const pie = await estado(() => ({ modo: Game.modo() && Game.modo().id, fase: Game.modoFase(), reg: Game.regionId(), mias: Game.myCities().length, vis: UI.map ? Object.keys(UI.map.cities).filter(i => UI.map.cities[i].grp.visible && Game.state.cities[i]).length : -1, city: UI.city }));
      // 2) fundar de la nada: abre la pantalla de fundar con el reloj parado
      await recarga(); await abreCorta();
      await page.click('#hoja [data-act="cortafun"]'); await espera(1500); await cierraAvisos();
      await page.waitForFunction(() => window.UI.fundar && window.UI.fundar.vale, null, { timeout: 60000 });
      const t0 = await estado(() => { Game.state.speed = 1; return Game.state.t; }); await espera(1500);
      const fun = await estado(() => ({ fundando: Game.fundando(), t: Game.state.t, mias: Game.myCities().length, linea: (document.getElementById('linea').innerText || '') }));
      const ff = await foto('i8-fundar');
      // continuar: la partida a medio fundar se recupera con su pantalla de fundar
      await recarga(); await page.click('#menu [data-act="continue"]');
      await page.waitForFunction(() => window.UI.fundar, null, { timeout: 60000 });
      await page.waitForFunction(() => window.UI.fundar.vale, null, { timeout: 30000 });
      await cierraAvisos();   // CN18: «Dónde lo dejaste» sale al continuar y tapa los botones
      await page.click('#b-si'); await page.waitForFunction(() => !window.UI.fundar && Game.myCities().length === 1, null, { timeout: 40000 }); await espera(800); await cierraAvisos();
      const fd = await estado(() => ({ fase: Game.modoFase(), mias: Game.myCities(), city: UI.city, cap: Game.state.capital }));
      // 3) final con resumen (se fuerza) y final de campaña sin resumen
      await estado(() => { const s = Game.state; s.over = { win: true, why: 'Prueba', resumen: Game.resumen() }; UI.overShown = false; UI.modalQ = []; UI.modalOpen = false; document.getElementById('modal').hidden = true; Game.onEvent('over'); });
      await espera(500);
      const fin = await estado(() => ({ res: !!document.querySelector('#mbox .resumen'), btn: !!document.querySelector('#mbox [data-act="tomenu"]'), filas: document.querySelectorAll('#mbox .rs-f').length }));
      const fo = await foto('i8-final');
      const ok = menu.n === 2 && !menu.fuera && menu.sw <= 390 && pie.modo === 'corta' && pie.fase === 'jugando' && pie.reg === 'italia' && pie.mias === 2 && pie.vis === 7 &&
        fun.fundando && fun.t === t0 && fun.mias === 0 && /Beneventum/.test(fun.linea) && fd.fase === 'jugando' && fd.mias.length === 1 && fd.city === fd.cap && fd.cap === 'beneventum' && fin.res && fin.btn && fin.filas >= 8;
      return { ok, detalle: ok ? 'menú con 2 botones; en pie: Italia, 2 ciudades, 7 en el mapa; fundar: reloj parado, continuar reabre, ciudad ' + fd.cap + ' es tuya; final con ' + fin.filas + ' filas' : JSON.stringify({ menu, pie, fun, t0, fd, fin }), captura: fo };
    });
  } finally {
    await br.close().catch(() => { }); srv.close();
  }
  apunta('Sin errores de consola' + (AREA ? ' (pasos de ' + AREA + ')' : ''), errores.length === 0, errores.length ? errores.length + ' error(es): ' + errores.slice(0, 3).join(' ‖ ') : '');
}

/* ---------- 2b. Juez de la guerra jugada de verdad (GC2 y CG4b: gobierno/juez-guerra.mjs, ~23 min, hasta 40 en una máquina lenta; solo en el recorrido completo) ---------- */
async function guerraJugada() {
  console.log('Juez 2 · Guerra jugada de verdad (gobierno/juez-guerra.mjs)');
  const r = await corre(['gobierno/juez-guerra.mjs', 'dpr=1'], 2400000);   /* J20a: escala 1, como el recorrido (las medidas son en px de pantalla, no cambian) */   /* CG4b: la batalla de la campaña con el simulador, ~23 min aquí sin carga; con la máquina ocupada, más */
  const lineas = (r.stdout || '').split('\n'), mal = lineas.filter(l => /MAL:|^prueba:|^consola:|^excepción:/.test(l)), avisos = lineas.filter(l => /AVISO/.test(l)).length, bien = lineas.filter(l => /^\s*bien:/.test(l)).length;
  apunta('Guerra jugada de verdad (entrar, salir, maniobra, primer toque, arte)', r.status === 0, r.status === 0 ? bien + ' comprobaciones bien' + (avisos ? ' · ' + avisos + ' aviso(s) de fallos conocidos del juego (ver salida de juez-guerra.mjs)' : '') : (mal.length + ' mal: ' + mal.filter(l => !/^prueba:/.test(l)).map(l => l.replace(/^\s*MAL:\s*/, '')).join(' | ') + ' ' + (mal.length ? '' : (r.stderr || '').trim().split('\n').slice(-3).join(' | '))).slice(0, 1200));
  return r.status === 0;
}

/* ---------- 2b bis. El juego en ordenador, con ratón (gobierno/juez-ordenador.mjs): cada comprobación suya es una fila del informe ---------- */
async function enOrdenador() {
  console.log('Juez 2 · el juego en ordenador, 1366×768 (gobierno/juez-ordenador.mjs)');
  const r = await corre(['gobierno/juez-ordenador.mjs'], 1200000), lineas = (r.stdout || '').split('\n'), n = lineas.filter(l => /^\s*bien:/.test(l)).length, mal = lineas.filter(l => /^\s*MAL:/.test(l));
  for (const l of mal) apunta('En ordenador · ' + l.replace(/^\s*MAL:\s*/, '').slice(0, 300), false);
  if (r.status === 0) apunta('El juego en ordenador (portada, batallas, Foro y campaña)', true, n + ' comprobaciones bien');
  else if (!mal.length) apunta('El juego en ordenador', false, 'el juez no terminó: ' + (r.stderr || r.stdout || '').trim().split('\n').slice(-2).join(' | ').slice(0, 300));
}

/* ---------- 2c. JG3 · Partida de polis (la Partida nueva griega de la 2.0), en su propio navegador a 390×844 ----------
   Menú → Partida nueva → Atenas → arranque en el 800 a.C. (ágora, casas, aldeanos de Meshy y ningún muñeco de bloque) → MAPA de Grecia con
   las 8 polis y ni un nombre romano a la vista → Imperio solo con «Dominio por las armas» → «Pasar estación» → sin errores de consola.
   Capturas en gobierno/capturas-polis/ (aparte: el recorrido borra gobierno/capturas/ al empezar y los dos van a la vez).
   Memoria: la huella son los archivos que el navegador pidió de verdad en su último APTO (sin service worker, que pediría todo). */
const CAPS_POLIS = join(RAIZ, 'gobierno', 'capturas-polis');
const POLIS_GR = ['Atenas', 'Esparta', 'Corinto', 'Argos', 'Tebas', 'Mégara', 'Mileto', 'Calcis'];
const ROMANOS = /\b(Roma|Volsinii|Capua|Tarentum|Mediolanum|Messana|Syracusae|Agrigentum|Panormus|Lilybaeum|Carales|Carthago|Corinthus|Neapolis|Massalia|Ostia|Mare Internum|Tyrrhenum)\b/;
async function partidaPolis(vistos) {
  console.log('Juez 2 · partida de polis (390×844)');
  let chromium;
  try { chromium = createRequire(import.meta.url)('playwright').chromium; }
  catch (e) { apunta('Partida de polis: abrir el navegador', false, 'Playwright no está instalado: ' + e.message.split('\n')[0]); return; }
  await rm(CAPS_POLIS, { recursive: true, force: true }); await mkdir(CAPS_POLIS, { recursive: true });
  const srv = await servidor(vistos), url = 'http://127.0.0.1:' + srv.address().port + '/', err = [];
  const br = await chromium.launch({ args: ARGS_GL });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  if (RITMO_MS > 0) await ctx.addInitScript({ content: 'window.__ritmoMs=' + RITMO_MS + ';' + readFileSync(join(RAIZ, 'gobierno', 'ritmo-pruebas.js'), 'utf8') });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') err.push(m.text().slice(0, 300)); });
  page.on('pageerror', e => err.push('EXCEPCIÓN: ' + String(e.message).slice(0, 300)));
  let n = 0;
  const foto = async nombre => { const f = 'P' + String(++n).padStart(2, '0') + '-' + nombre + '.jpg'; await page.screenshot({ path: join(CAPS_POLIS, f), type: 'jpeg', quality: 72 }); return '../capturas-polis/' + f; };
  const estado = (fn, arg) => page.evaluate(fn, arg);
  const accion = (a, v) => estado(([a, v]) => { const b = document.createElement('button'); b.dataset.act = a; if (v) b.dataset.v = v; document.body.appendChild(b); b.click(); b.remove(); }, [a, v]);
  const limpia = () => estado(() => { const m = document.getElementById('modal'); if (m && !m.hidden && !m.querySelector('[data-act="close"]')) return; for (const b of document.querySelectorAll('#modal:not([hidden]) [data-act="close"]')) b.click(); const l = document.getElementById('linea'); if (l) l.hidden = true; });
  let sigue = true;
  const paso = async (nombre, fn) => {
    if (!sigue) { apunta('Partida de polis · ' + nombre, false, 'no se llegó: falló un paso anterior', null, true); return; }
    try { const r = await fn(); apunta('Partida de polis · ' + nombre, r.ok, r.detalle, r.captura); if (!r.ok && r.corta) sigue = false; }
    catch (e) { let c = null; try { c = await foto('fallo'); } catch (x) { } apunta('Partida de polis · ' + nombre, false, String(e.message).split('\n')[0].slice(0, 300), c); sigue = false; }
  };
  try {
    await paso('menú → Partida nueva → elegir Atenas', async () => {
      await page.goto(url, { waitUntil: 'load' });
      await page.waitForSelector('#menu [data-pn="nueva"]:visible', { timeout: 30000 });
      await estado(() => { UI.semillaPolis = 1013; });   // la misma comarca cada vez (la de las capturas de PN3)
      await page.click('#menu [data-pn="nueva"]:visible'); await page.waitForTimeout(500);
      const ids = await estado(() => [...document.querySelectorAll('#menu [data-pnpolis]')].filter(e => e.offsetParent).map(e => e.dataset.pnpolis));
      const c1 = await foto('eleccion');
      await page.click('#menu [data-pnpolis="atenas"]'); await page.waitForTimeout(400);
      const ficha = await estado(() => { const b = document.querySelector('#menu [data-act="newpolis"]'); return b ? { txt: b.innerText.replace(/\s+/g, ' ').trim(), alto: Math.round(b.getBoundingClientRect().height) } : null; });
      await foto('ficha-atenas');
      const ok = ids.length === 8 && !!ficha && ficha.alto >= 44 && /Atenas/.test(ficha.txt);
      return { ok, corta: true, detalle: ok ? '8 polis a elegir; «' + ficha.txt + '» (' + ficha.alto + ' px)' : JSON.stringify({ ids, ficha }), captura: c1 };
    });
    await paso('arranque en el 800 a.C. con ágora, casas y aldeanos de Meshy (ningún muñeco de bloque)', async () => {
      await page.click('#menu [data-act="newpolis"]');
      await page.waitForFunction(() => window.Game && Game.state && !UI.menu && UI.cityV && UI.cityV.listo, null, { timeout: 90000 });
      await estado(() => { const a = Game.state.ajustes; if (a) a.asesor = false; });
      /* las escenas que dibuja la ciudad: para contar a la gente por lo que se pinta de verdad */
      await estado(() => { const r = UI.cityV.r, o = r.render; window.__escenas = new Set(); r.render = function (s, c) { window.__escenas.add(s); return o.call(this, s, c); }; });
      await page.waitForTimeout(2500); await limpia();
      const arriba = await estado(() => !!UI.cityV.enPlano);
      const cA = await foto('ciudad-arriba');
      if (arriba) { await accion('cplano'); await page.waitForFunction(() => !UI.cityV.enPlano, null, { timeout: 20000 }); }
      /* aldeanos de Meshy: mallas instanciadas con su escala (userData.k/dy, js/gfx/vida.js); muñecos de bloque: las de 270 con color por vértice */
      const cuenta = () => { let m = 0, b = 0; for (const e of window.__escenas || []) e.traverse(o => { if (!o.isInstancedMesh || !o.visible) return; if (o.userData.k !== undefined && o.userData.dy !== undefined) m += o.count; else if (o.material && o.material.vertexColors && o.instanceMatrix.count === 270) b += o.count; }); return { m, b }; };
      await page.waitForFunction(new Function('return (' + cuenta.toString() + ')().m > 0'), null, { timeout: 45000 }).catch(() => { });
      await page.waitForTimeout(1500); await limpia();
      const g = await estado(new Function('return (' + cuenta.toString() + ')()'));
      const m = await estado(() => { const E = Game.ciudadE('roma'), vis = e => e.offsetParent !== null && getComputedStyle(e).display !== 'none';
        const rot = [...document.querySelectorAll('#citywrap *')].filter(e => !e.children.length && vis(e)).map(e => e.textContent.trim());
        return { polis: Game.polis(), fecha: Game.dateStr(Game.state.t), barra: (document.getElementById('res') || document.body).innerText.replace(/\s+/g, ' ').slice(0, 120), casas: E.parcelas.filter(l => l.casa && !l.casa.ruina).length, foro: !!E.foro, agora: rot.includes('Ágora'), foroRomano: rot.some(t => /^Foro\b/.test(t)), mias: Game.myCities().length }; });
      const cB = await foto('ciudad-cerca');
      const ok = m.polis === 'atenas' && /800 a\.C\./.test(m.fecha) && m.foro && m.agora && !m.foroRomano && m.casas >= 5 && m.mias === 1 && g.m > 0 && g.b === 0;
      return { ok, corta: true, detalle: (ok ? '' : 'MAL: ') + m.fecha + '; Ágora ' + (m.agora ? 'a la vista' : 'NO') + '; ' + m.casas + ' casas; ' + g.m + ' aldeanos de Meshy; ' + g.b + ' muñecos de bloque' + (ok ? '' : ' · ' + JSON.stringify({ m, arriba, cA })), captura: cB };
    });
    await paso('MAPA = mapa vivo de Grecia con las 8 polis y ninguna ciudad romana', async () => {
      await accion('tab', 'map');
      await page.waitForFunction(() => UI.map && UI.map.gr && UI.map.gr.mapa && UI.map.gr.mapa.listo, null, { timeout: 60000 });
      await page.waitForTimeout(4000); await limpia(); await page.waitForTimeout(300);
      const L = await estado(ROM => { const caja = document.querySelector('#mapwrap .mpg'), vis = e => e.offsetParent !== null && getComputedStyle(e).display !== 'none';
        const polis = caja ? [...caja.querySelectorAll('.mg-polis')].filter(vis).map(e => e.textContent.trim()) : [];
        const rotulos = caja ? [...caja.querySelectorAll('.mg-e')].filter(vis).map(e => e.textContent.trim()) : [];
        /* un rótulo romano cuenta si se ve: está a la vista y nada lo tapa en su centro */
        const encima = [...document.querySelectorAll('#mapwrap .mlabel, #mapwrap .mmigas')].filter(e => { const r = e.getBoundingClientRect(); if (!vis(e) || !r.width || r.right < 0 || r.left > innerWidth || r.bottom < 0 || r.top > innerHeight) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && e.contains(t); }).map(e => e.textContent.trim());
        const romanos = [...rotulos, ...encima].filter(t => new RegExp(ROM).test(t));
        const mia = caja && caja.querySelector('.mg-polis.mia');
        return { tab: UI.tab, grecia: !!caja && vis(caja), polis, mia: mia ? mia.textContent.trim() : null, encima, romanos }; }, ROMANOS.source);
      const c = await foto('mapa-grecia');
      const nombres = L.polis.map(t => t.replace(/tu polis$/, '').trim()), faltan = POLIS_GR.filter(p => !nombres.includes(p));
      const ok = L.tab === 'map' && L.grecia && nombres.length === 8 && !faltan.length && /^Atenas/.test(L.mia || '') && /tu polis/.test(L.mia || '') && !L.romanos.length && !L.encima.length;
      return { ok, detalle: ok ? '8 polis (' + nombres.join(', ') + '), «' + L.mia + '»; ni un nombre romano a la vista' : JSON.stringify({ faltan, L }).slice(0, 380), captura: c };
    });
    await paso('Imperio con solo «Dominio por las armas»', async () => {
      await limpia(); await accion('tab', 'imperio'); await page.waitForTimeout(2500); await limpia();
      const I = await estado(() => { const vis = e => e.offsetParent !== null; const cajas = [...document.querySelectorAll('.cam-caja')].filter(vis).map(e => e.innerText.replace(/\s+/g, ' ').trim());
        return { tab: UI.tab, cajas, otros: /Tus caminos|Camino de (las armas|l comercio|la política|la ciudad)/.test(document.body.innerText) }; });
      const c = await foto('imperio');
      const ok = I.tab === 'imperio' && I.cajas.length >= 1 && I.cajas.every(t => /^Dominio por las armas/.test(t)) && !I.otros;
      return { ok, detalle: ok ? '«' + I.cajas[0].slice(0, 90) + '»' : JSON.stringify(I).slice(0, 380), captura: c };
    });
    await paso('«Pasar estación» funciona', async () => {
      await limpia(); await estado(() => document.querySelector('#tabs3 [data-v="ciudad"]').click()); await page.waitForTimeout(1200); await limpia();
      const a = await estado(() => ({ t: Game.state.t, fecha: Game.dateStr(Game.state.t), txt: document.getElementById('turno').innerText.replace(/\s+/g, ' ').trim() }));
      await page.click('#turno');
      const paso1 = await page.waitForFunction(t => Game.state.t > t, a.t, { timeout: 60000 }).then(() => true, () => false);
      await page.waitForTimeout(2000);
      const d = await estado(() => ({ t: Game.state.t, fecha: Game.dateStr(Game.state.t), hoja: !!document.getElementById('inf'), sigue: !!Game.state && !Game.state.over && Game.polis() === 'atenas' }));
      const c = await foto('pasar-estacion');
      const ok = /Pasar estación/i.test(a.txt) && paso1 && d.t === a.t + 3 && d.fecha !== a.fecha && /800 a\.C\./.test(d.fecha) && d.sigue;
      return { ok, detalle: ok ? a.fecha + ' → ' + d.fecha + (d.hoja ? ', con su hoja de estación' : '') : JSON.stringify({ a, d, paso1 }), captura: c };
    });
  } finally {
    await br.close().catch(() => { }); srv.close();
  }
  apunta('Partida de polis · sin errores de consola', err.length === 0, err.length ? err.length + ' error(es): ' + err.slice(0, 3).join(' ‖ ') : '');
}
/* JG3: memoria de la partida de polis: los archivos que pidió el navegador en su último APTO, más este juez */
async function polisConMemoria() {
  const base = ['gobierno/jueces.mjs', 'gobierno/jueces-cache.mjs', 'gobierno/ritmo-pruebas.js'], m = MEMORIA.polis, nombre = 'Partida de polis';
  if (!TODO && m && m.ok && Array.isArray(m.archivos) && m.huella === huella([...m.archivos, ...base])) {
    apunta(nombre, true, 'sin cambios en los ' + m.archivos.length + ' archivos que carga desde su APTO del ' + m.fecha.slice(0, 16).replace('T', ' ') + ' (memoria; capturas de entonces; --todo la repite)'); saltadas++; return; }
  const vistos = new Set(), antes = pasos.length, t = Date.now(); await partidaPolis(vistos);
  console.log('  · ' + nombre + ': ' + Math.round((Date.now() - t) / 1000) + ' s');
  const archivos = [...vistos].filter(r => { try { return statSync(join(RAIZ, r)).isFile(); } catch (e) { return false; } }).sort();
  if (pasos.length > antes && pasos.slice(antes).every(p => p.ok)) NUEVA.polis = { huella: huella([...archivos, ...base]), ok: true, fecha: new Date().toISOString(), archivos };
}

/* JZ1: un juez de pantalla se salta si no cambió nada de lo que ve el navegador desde su último APTO */
async function conMemoria(id, nombre, extra, fn) {
  const h = huella([...servido(), ...cierre(extra)]), m = MEMORIA[id];
  if (!TODO && m && m.huella === h && m.ok) { apunta(nombre, true, 'sin cambios en lo que ve el navegador desde su APTO del ' + m.fecha.slice(0, 16).replace('T', ' ') + ' (memoria; capturas de entonces; --todo lo repite)'); saltadas++; return; }
  const antes = pasos.length, t = Date.now(); await fn();
  console.log('  · ' + nombre + ': ' + Math.round((Date.now() - t) / 1000) + ' s');
  if (pasos.slice(antes).every(p => p.ok)) NUEVA[id] = { huella: h, ok: true, fecha: new Date().toISOString() };
}
const visual = async () => {
  /* J20a: el recorrido y la guerra jugada van a la vez, cada uno en su navegador (antes, uno detrás de otro: 19 + 26 min) */
  const nav = () => conMemoria('navegador' + (AREA ? '-' + AREA : ''), 'Recorrido en navegador' + (AREA ? ' · área ' + AREA : ''), ['gobierno/jueces.mjs', 'gobierno/ritmo-pruebas.js'], navegador);
  const gue = () => conMemoria('guerra-jugada', 'Guerra jugada de verdad', ['gobierno/juez-guerra.mjs', 'gobierno/ritmo-pruebas.js'], guerraJugada);   // con --area batallas, juez-area.mjs la pasa aparte
  /* el juego a tamaño de ordenador y con ratón (25/12): gobierno/juez-ordenador.mjs */
  const ord = () => conMemoria('ordenador', 'El juego en ordenador', ['gobierno/juez-ordenador.mjs', 'gobierno/ritmo-pruebas.js'], enOrdenador);
  if (AREA) return nav();
  /* JG3: cada juez, en su propio navegador. 25/12: dos a la vez como mucho (con más, sin tarjeta gráfica, se agotan las esperas) */
  const cola = [['recorrido', nav], ['guerra', gue], ['ordenador', ord], ['polis', polisConMemoria]].filter(([p]) => toca(p)).map(([, f]) => f);
  await Promise.all(Array.from({ length: SEGUIDO ? 1 : 2 }, async () => { for (let f; (f = cola.shift());) await f(); }));
};
/* la lógica (procesos aparte) y el navegador corren a la vez: el recorrido pasa mucho rato esperando a la página */
const COLA = AREA || !toca('logica') ? [] : preparaLogica();
await aSolas(COLA);
const grupos = [...(AREA ? [] : [() => logica(COLA)]), ...(RAPIDO || LIGA || (PARTE && PARTE.every(p => p === 'logica')) ? [] : [visual])];
if (SEGUIDO) for (const g of grupos) await g(); else await Promise.all(grupos.map(g => g()));
{ const m = leeMemoria(); Object.assign(m, NUEVA); if (Object.keys(NUEVA).length) guardaMemoria(m); }

const fallos = pasos.filter(p => !p.ok);
const informe = { fecha: new Date().toISOString(), segundos: Math.round((Date.now() - t0) / 1000), ok: fallos.length === 0, rapido: RAPIDO, liga: LIGA, area: AREA, todo: TODO, saltadas, pasos, errores };
if (!RAPIDO) await mkdir(CAPS, { recursive: true });
if (!RAPIDO) await writeFile(join(CAPS, 'informe.json'), JSON.stringify(informe, null, 1));
console.log('\n' + (informe.ok ? 'VEREDICTO: APTO' : 'VEREDICTO: NO APTO (' + fallos.length + ' fallo' + (fallos.length > 1 ? 's' : '') + (fallos.some(f => f.arrastrado) ? ', ' + fallos.filter(f => f.arrastrado).length + ' de ellos por no llegar' : '') + ')') + ' · ' + pasos.length + ' comprobaciones' + (saltadas ? ' (' + saltadas + ' sin cambios, de memoria)' : '') + ' · ' + informe.segundos + ' s' + (AREA ? ' · área ' + AREA : '') + (LIGA ? ' · liga' : '') + (RAPIDO ? '' : ' · capturas en ' + CAPS.slice(RAIZ.length + 1) + '/'));
process.exit(informe.ok ? 0 : 1);
