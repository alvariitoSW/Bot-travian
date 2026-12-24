/* BT0 · Batallas a pantalla completa. Rehecho de cero el 11/12/2026 a petición del usuario («hacerlo de cero, bien y artístico»):
   el menú viejo era una hoja lateral pequeña, con pestañas de varias épocas y enlaces a maquetas borradas.
   Camino: portada (dos caminos) → mesa de escaramuza (tu bando | campo | rival, todo a la vista) o Ásculo (elige bando)
   → carga con arte → despliegue y batalla (js/ui-mando.js) → resultado. Idea de la batalla personalizada de Total War (MR3); solo la idea.
   Solo pantalla: el estado y las reglas del ejército son los de js/ui-escaramuza.js (ESC.API, ESC.accion).
   Arte: capturas de nuestro propio motor (assets/batallas/). */
import * as ESC from './ui-escaramuza.js';

const A = () => ESC.API, S = () => ESC.API.S(), Dt = () => window.DATA;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const den = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const ARTE = { aliados:'assets/batallas/aliados.jpg', escaramuza: 'assets/batallas/escaramuza.jpg', asculo: 'assets/batallas/asculo.jpg' };
ARTE.heraclea='assets/batallas/heraclea.jpg';
const CONSEJOS = [
  'Toca un manípulo tuyo y luego el sitio: allí marcha. Toca un enemigo: carga.',
  'Antes de empezar puedes mover y girar tus tropas. Nada se mueve hasta «Al combate».',
  'Un manípulo cansado pelea peor: los relevos de la legión están para eso.',
  'Por el flanco y por la espalda el escudo no protege.',
  'Los elefantes rompen las picas si cargan de frente.',
  '«Ojos del oficial» te baja a la primera fila de un manípulo.',
  'La moral cae con las bajas y al ver huir a los de al lado.'
];
const ASC = {
  pirro: { n: 'Ser Pirro', d: 'La falange, los hoplitas de Tarento, jinetes tesalios y 20 elefantes.' },
  roma: { n: 'Ser Roma', d: 'La legión de los cónsules en sus tres líneas, contra el rey.' }
};

let el = null, dep = {}, cargaT = null;
const V = { pant: 'portada', tab: ['ej', 'ej'], ficha: null, vet: 'curtido', aviso: '', res: null, ultimo: null, oculto: false };

export function abrir(d) {
  dep = d || {}; ESC.init(dep.init || {});
  if (!el) {
    el = document.createElement('div'); el.id = 'bt'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Batallas');
    el.addEventListener('click', alToque);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && el && !el.hidden && !V.oculto) atras(); });
    document.body.appendChild(el);
  }
  V.pant = 'portada'; V.ficha = null; V.aviso = ''; el.hidden = false; V.oculto = false; pinta();
}
export function cerrar() { if (el) el.hidden = true; clearInterval(cargaT); }
export function abierta() { return !!(el && !el.hidden); }

function atras() {
  if (V.ficha) V.ficha = null;
  else if (V.pant === 'mesa' || V.pant === 'asculo' || V.pant === 'res') V.pant = 'portada';
  else return cerrar();
  pinta();
}

/* ---------- toques ---------- */
function alToque(e) {
  const b = e.target.closest('[data-bt]'); if (!b || b.disabled) return;
  const v = b.dataset.bt, i = v.indexOf(':'), k = i < 0 ? v : v.slice(0, i), x = i < 0 ? '' : v.slice(i + 1);
  const Z = A(); V.aviso = '';
  switch (k) {
    case 'salir': return cerrar();
    case 'atras': return atras();
    case 'pant': V.pant = x; V.ficha = null; if (x === 'mesa') Z.asegura(); break;
    case 'pue': { const [l, d] = x.split(',').map(Number), P = Z.PUEBLOS, p = S().pueblo[l]; let n = P[(P.indexOf(p) + d + P.length) % P.length];
      if (n === S().pueblo[1 - l]) n = P[(P.indexOf(n) + d + P.length) % P.length];
      ESC.accion((l ? 'riv:' : 'mio:') + n); V.tab[l] = 'ej'; break; }
    case 'tab': { const [l, t] = x.split(','); V.tab[+l] = t; break; }
    case 'ficha': { const [t, l] = x.split(','); V.ficha = { t, l: +l }; V.vet = 'curtido'; break; }
    case 'fichax': V.ficha = null; break;
    case 'vet': V.vet = x; break;
    case 'fadd': ESC.accion('sube:' + V.ficha.l + ',' + Z.clave(V.ficha.t, V.vet)); break;
    case 'fquita': { const e2 = S().ej[V.ficha.l], kk = e2[Z.clave(V.ficha.t, V.vet)] ? Z.clave(V.ficha.t, V.vet) : Object.keys(e2).find(q => Z.base(q) === V.ficha.t);
      if (kk) ESC.accion('baja:' + V.ficha.l + ',' + kk); break; }
    case 'go': return empieza(ESC.batalla(), 'escaramuza');
    case 'aliados': return aliados();
    case 'heraclea': return heraclea(x,x==='choque');
    case 'otra': if(V.ultimo==='heraclea')return heraclea(V.bando); if(V.ultimo==='aliados')return aliados(); V.pant = V.ultimo === 'asculo' ? 'asculo' : 'mesa'; break;
    case 'asc': return empieza(ESC.asculo(x), 'asculo');
    case 'rapida': case 'resolver': return rapida(k);
    default: ESC.accion(v);   /* sube, baja, bolsa, dif, gusto, campo, tipico, vacia, guarda, carga, borra: las reglas de siempre */
  }
  if (!V.aviso) V.aviso = S().aviso || '';
  pinta();
}

/* ---------- pintar ---------- */
function pinta() {
  if (!el) return;
  const sc = [...el.querySelectorAll('.bt-lista')].map(n => n.scrollTop);
  const P = { portada, mesa, asculo, carga, res: resultado }[V.pant] || portada;
  el.className = 'bt-' + V.pant;
  el.innerHTML = P() + (V.ficha && V.pant === 'mesa' ? ficha() : '');
  el.querySelectorAll('.bt-lista').forEach((n, i) => { if (sc[i]) n.scrollTop = sc[i]; });
}
const fondo = (img, cls) => '<div class="bt-fondo ' + (cls || '') + '" style="background-image:url(' + img + ')"></div><div class="bt-velo"></div>';
const cab = (titulo, vuelve) => '<header class="bt-cab"><button class="bt-atras" data-bt="' + (vuelve ? 'atras' : 'salir') + '"><i aria-hidden="true">‹</i>' + (vuelve ? 'Batallas' : 'Menú') + '</button><h1>' + titulo + '</h1><span></span></header>';

function portada() {
  return fondo('assets/batallas/noche.jpg', 'bt-lento') + cab('Batallas') +
    '<main class="bt-caminos">' +
    '<section class="bt-camino bt-siris" style="background-image:linear-gradient(90deg,#09121cf5 0%,#09121ca6 45%,#09121c22),url('+ARTE.heraclea+')">' +
      '<div><small>Lucania · 280 a. C.</small><h2>Heraclea</h2><p>Roma ha cruzado el Siris. Pirro aguarda con la falange y veinte elefantes.</p></div>' +
      '<div class="bt-siris-acciones"><button data-bt="heraclea:roma">Mandar Roma</button><button data-bt="heraclea:pirro">Ser Pirro</button><button data-bt="heraclea:choque">Ver el choque</button></div></section>' +
    '<button class="bt-camino bt-aliados" data-bt="aliados"><span class="bt-cam-img" style="background-image:url(' + ARTE.aliados + ')"></span>' +
      '<span class="bt-cam-tx"><small>Ejército mixto · 4.200 soldados</small><b>La legión aliada</b><em>Despliega seis tipos de tropa. Frena al enemigo con los hoplitas y envuelve sus alas con la caballería.</em><span class="bt-cam-go">Organizar el ejército</span></span></button>' +
    '<a class="bt-camino bt-noche" href="atenas.html?reto=noche"><span class="bt-cam-img" style="background-image:url(assets/batallas/noche.jpg)"></span>' +
      '<span class="bt-cam-tx"><small>Combate cercano · 4 modos</small><b>El paso del Ática</b><em>Elige tropas para una escolta, un asalto, el estandarte o un duelo personal.</em><span class="bt-cam-go">Librar batalla</span></span></a>' +
    '<button class="bt-camino" data-bt="pant:mesa"><span class="bt-cam-img" style="background-image:url(' + ARTE.escaramuza + ')"></span>' +
      '<span class="bt-cam-tx"><small>A tu medida</small><b>Escaramuza</b><em>Elige dos pueblos, compra cada ejército tropa a tropa, colócalo en el campo y lucha.</em><span class="bt-cam-go">Montar la batalla</span></span></button>' +
    '<button class="bt-camino" data-bt="pant:asculo"><span class="bt-cam-img" style="background-image:url(' + ARTE.asculo + ')"></span>' +
      '<span class="bt-cam-tx"><small>Batalla histórica</small><b>Ásculo, 279 a.C.</b><em>Pirro de Epiro contra la legión. Falange, manípulos, tiradores y elefantes.</em><span class="bt-cam-go">Elegir bando</span></span></button>' +
    '</main>';
}

function asculo() {
  const Z = A(), lista = b => { const e = ESC.asculo(b).ejercitos[0], p = b === 'pirro' ? 'epiro' : 'roma';
    return '<ul class="bt-asc-l">' + Object.keys(e).map(t => '<li>' + Z.retrato(t, p) + '<span>' + esc((Dt().UNITS[t] || {}).n || t) + '</span><b>' + den(e[t]) + '</b></li>').join('') + '</ul>'; };
  return fondo(ARTE.asculo) + cab('Ásculo, 279 a.C.', true) +
    '<main class="bt-asc"><p class="bt-asc-intro">Apulia, verano del 279 a.C. Pirro, rey de Epiro, ha venido a Italia a ayudar a Tarento. Delante, dos ejércitos consulares. ' +
      'Ganó el rey, pero con tantas bajas que de aquí viene la «victoria pírrica». Unos 3.000 por bando, a escala.</p>' +
    '<div class="bt-asc-b">' + ['pirro', 'roma'].map(b => '<section class="bt-asc-c" style="--fac:' + Z.col(b === 'pirro' ? 'epiro' : 'roma') + '">' + (dep.init && dep.init.escudoSvg ? dep.init.escudoSvg(Z.col(b === 'pirro' ? 'epiro' : 'roma')) : '') +
      '<h2>' + ASC[b].n + '</h2><p>' + ASC[b].d + '</p>' + lista(b) + '<button class="bt-sello" data-bt="asc:' + b + '">Al combate</button></section>').join('') + '</div></main>';
}

/* la mesa: tu bando a la izquierda, el campo en medio, el rival a la derecha; arriba el dinero y la dificultad; abajo «Al combate» */
function mesa() {
  const Z = A(), s = S();
  const ops = (k, lista, sel) => '<div class="bt-seg">' + lista.map(([v, n, d]) => '<button class="' + (sel === v ? 'on' : '') + '" data-bt="' + k + ':' + v + '">' + esc(n) + (d ? '<small>' + esc(d) + '</small>' : '') + '</button>').join('') + '</div>';
  const bolsas = ops('bolsa', Object.keys(Z.BOLSAS).map(b => [b, Z.BOLSAS[b].n, den(Z.BOLSAS[b].d) + ' ◎']).concat([['gusto', 'A mi gusto', 'tú eliges']]), s.gusto ? 'gusto' : s.bolsa);
  const dif = s.gusto ? '' : ops('dif', Object.keys(Z.DIF).map(d => [d, Z.DIF[d].n, Z.DIF[d].d]), s.dif);
  return fondo(ARTE.escaramuza, 'bt-borroso') + cab('Escaramuza', true) +
    '<div class="bt-ajustes"><div><span class="bt-rot">Dinero de cada bando</span>' + bolsas + '</div>' + (dif ? '<div><span class="bt-rot">Dificultad · dinero del rival</span>' + dif + '</div>' : '') + '</div>' +
    '<main class="bt-mesa">' + bando(0) + centro() + bando(1) + '</main>' +
    '<footer class="bt-pie"><p class="bt-aviso' + (V.aviso ? ' on' : '') + '" role="status">' + esc(V.aviso || (Z.NOMBRE[s.pueblo[0]] + ' contra ' + Z.NOMBRE[s.pueblo[1]] + ' · ' + Z.CAMPOS[s.campo])) + '</p>' +
      '<button class="bt-sec" data-bt="rapida">Batalla rápida<small>tres rondas de planear</small></button><button class="bt-sec" data-bt="resolver">Resolver sin mirar<small>la deciden los tribunos</small></button>' +
      '<button class="bt-sello bt-go" data-bt="go"' + (ESC.listo() ? '' : ' disabled') + '>Al combate</button></footer>';
}

function bando(l) {
  const Z = A(), s = S(), p = s.pueblo[l], c = Z.col(p), d = Z.dinero(l), g = Z.gasto(l), pc = Math.min(100, Math.round(100 * g / (d || 1)));
  const gusto = s.gusto ? '<div class="bt-gusto"><button data-bt="gusto:' + l + ',-1000" aria-label="Mil menos">−</button><b>' + den(d) + ' ◎</b><button data-bt="gusto:' + l + ',1000" aria-label="Mil más">+</button></div>' : '';
  const tab = V.tab[l], gu = l === 0 ? Z.guardados() : [];
  const tabs = '<div class="bt-tabs"><button class="' + (tab === 'ej' ? 'on' : '') + '" data-bt="tab:' + l + ',ej">Ejército<small>' + Z.cuenta(l) + '/' + Z.TOPE + '</small></button>' +
    '<button class="' + (tab === 'rec' ? 'on' : '') + '" data-bt="tab:' + l + ',rec">+ Reclutar</button>' +
    (gu.length ? '<button class="' + (tab === 'gua' ? 'on' : '') + '" data-bt="tab:' + l + ',gua">Guardados</button>' : '') + '</div>';
  const cuerpo = tab === 'rec' ? reclutar(l) : tab === 'gua' ? guardadosHtml(gu) : ejercito(l);
  const herr = '<div class="bt-herr"><button data-bt="tipico:' + l + '">' + (l ? 'Que lo monte la máquina' : 'Ejército típico') + '</button><button data-bt="vacia:' + l + '">Vaciar</button>' +
    (l ? '' : '<button data-bt="guarda:">Guardar</button>') + '</div>';
  return '<section class="bt-bando" data-lado="' + l + '" style="--fac:' + c + '">' +
    '<div class="bt-est"><button class="bt-fl" data-bt="pue:' + l + ',-1" aria-label="Pueblo anterior">‹</button>' +
      '<div class="bt-est-c">' + (dep.init && dep.init.escudoSvg ? dep.init.escudoSvg(c) : '') + '<span><small>' + (l ? (s.rivMano ? 'Rival · retocado por ti' : 'Rival · lo monta la máquina') : 'Tu pueblo') + '</small><b>' + Z.NOMBRE[p] + '</b><em>' + esc(Z.RASGO[p] || '') + '</em></span></div>' +
      '<button class="bt-fl" data-bt="pue:' + l + ',1" aria-label="Pueblo siguiente">›</button></div>' +
    '<div class="bt-fondos"><span>Quedan <b>' + den(d - g) + ' ◎</b> de ' + den(d) + '</span><i><b style="width:' + pc + '%"></b></i><small>' + den(Z.hombres(l)) + ' hombres</small></div>' + gusto +
    tabs + '<div class="bt-lista">' + cuerpo + '</div>' + herr + '</section>';
}
const hombresTxt = (t, n) => { const u = Dt().UNITS[t] || {}; return den(n) + (u.cls === 'cav' ? ' jinetes' : u.cls === 'ele' ? ' elefantes' : ' hombres'); };
function ejercito(l) {
  const Z = A(), e = S().ej[l], p = S().pueblo[l], ORD = { inf: 0, tiro: 1, cab: 2 };
  const ks = Object.keys(e).filter(k => e[k] > 0).sort((a, b) => (ORD[Z.cat(Z.base(a))] - ORD[Z.cat(Z.base(b))]) || Z.precio(b, p) - Z.precio(a, p));
  if (!ks.length) return '<div class="bt-vacio"><p>' + (l ? 'El rival' : 'Tu ejército') + ' está vacío.</p><button data-bt="tab:' + l + ',rec">+ Reclutar tropas</button></div>';
  return '<div class="bt-cartas">' + ks.map(k => { const t = Z.base(k), u = Dt().UNITS[t], n = e[k], v = Z.vetDe(k);
    return '<div class="bt-carta"><button class="bt-ret" data-bt="ficha:' + t + ',' + l + '" aria-label="Ficha de ' + esc(u.n) + '">' + Z.retrato(t, p) + '<span class="bt-n">×' + n + '</span>' +
      (v !== 'curtido' ? '<span class="bt-vet ' + v + '">' + (v === 'veterano' ? 'Veteranos' : 'Novatos') + '</span>' : '') + '</button>' +
      '<b>' + esc(u.n) + '</b><small>' + hombresTxt(t, n * Z.tam(t)) + '</small>' +
      '<div class="bt-mm"><button data-bt="baja:' + l + ',' + k + '" aria-label="Quitar un manípulo">−</button><button data-bt="sube:' + l + ',' + k + '" aria-label="Añadir un manípulo">+</button></div></div>'; }).join('') + '</div>';
}
const GRUPOS = [['inf', 'Infantería'], ['tiro', 'Tiradores'], ['cab', 'Caballería'], ['ele', 'Elefantes']];
function reclutar(l) {
  const Z = A(), p = S().pueblo[l], ts = Object.keys(Z.tropas(p)), gr = t => (Dt().UNITS[t] || {}).cls === 'ele' ? 'ele' : Z.cat(t);
  return GRUPOS.map(([g, nom]) => { const de = ts.filter(t => gr(t) === g).sort((a, b) => Z.precio(a, p) - Z.precio(b, p)); if (!de.length) return '';
    return '<p class="bt-grupo">' + nom + '</p><div class="bt-cartas">' + de.map(t => { const u = Dt().UNITS[t], n = Z.deTropa(l, t), pr = Z.precio(t, p), caro = Z.gasto(l) + pr > Z.dinero(l) || Z.cuenta(l) >= Z.TOPE;
      return '<div class="bt-carta bt-rec' + (n ? ' on' : '') + (caro ? ' caro' : '') + '"><button class="bt-ret" data-bt="sube:' + l + ',' + t + '" aria-label="Añadir ' + esc(u.n) + ' por ' + den(pr) + ' denarios">' + Z.retrato(t, p) +
        (n ? '<span class="bt-n">×' + n + '</span>' : '') + '<span class="bt-mas">+</span></button><b>' + esc(u.n) + '</b><small>' + den(pr) + ' ◎ · ' + hombresTxt(t, Z.tam(t)) + '</small>' +
        '<button class="bt-i" data-bt="ficha:' + t + ',' + l + '">Ficha</button></div>'; }).join('') + '</div>'; }).join('');
}
function guardadosHtml(g) {
  return '<div class="bt-guard">' + g.map((x, i) => '<div><button data-bt="carga:' + i + '">' + esc(x.n) + '</button><button class="bt-x" data-bt="borra:' + i + '" aria-label="Borrar">×</button></div>').join('') + '</div>';
}
function centro() {
  const Z = A(), s = S(), h0 = Z.hombres(0), h1 = Z.hombres(1), g0 = Z.gasto(0), g1 = Z.gasto(1), pc = Math.round(100 * g0 / ((g0 + g1) || 1));
  const prev = k => dep.init && dep.init.campoPrev ? dep.init.campoPrev(k, Z.col(s.pueblo[1])).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ') : '';
  return '<section class="bt-centro">' +
    '<div class="bt-vs"><b style="color:' + Z.col(s.pueblo[0]) + '">' + Z.NOMBRE[s.pueblo[0]] + '</b><span>contra</span><b style="color:' + Z.col(s.pueblo[1]) + '">' + Z.NOMBRE[s.pueblo[1]] + '</b></div>' +
    '<div class="bt-balanza" style="--a:' + Z.col(s.pueblo[0]) + ';--b:' + Z.col(s.pueblo[1]) + '"><i style="width:' + pc + '%"></i></div>' +
    '<div class="bt-cifras"><span><b>' + den(h0) + '</b> hombres</span><span>valor del ejército</span><span><b>' + den(h1) + '</b> hombres</span></div>' +
    '<div class="bt-campo">' + prev(s.campo) + '<span>' + Z.CAMPOS[s.campo] + '</span></div>' +
    '<div class="bt-campos">' + Object.keys(Z.CAMPOS).map(k => '<button class="' + (s.campo === k ? 'on' : '') + '" data-bt="campo:' + k + '">' + prev(k) + '<span>' + Z.CAMPOS[k] + '</span></button>').join('') + '</div>' +
    '</section>';
}
/* ficha de una tropa: retrato grande, los datos de js/tropas.js, veteranía y añadir */
function ficha() {
  const Z = A(), { t, l } = V.ficha, p = S().pueblo[l], u = Dt().UNITS[t] || {}, TT = Z.T(), v = V.vet;
  const d = TT && TT.datos ? (() => { try { return TT.datos(t, p, v); } catch (e) { return null; } })() : null;
  const num = x => String(Math.round(x * 10) / 10).replace('.', ',');
  let datos = '';
  if (d && TT.CAMPOS) {
    const grupos = []; TT.CAMPOS.forEach(([c, nom, ex, g]) => { let G = grupos.find(x => x[0] === g); if (!G) grupos.push(G = [g, []]); G[1].push([c, nom, ex]); });
    datos = grupos.map(([g, cs]) => '<div class="bt-fg"><p>' + esc(g) + '</p>' + cs.map(([c, nom, ex]) => '<div title="' + esc(ex) + '"><span>' + esc(nom) + '</span><b>' +
      esc(c === 'tiro' ? (d.tiro ? d.tiro.alc + ' m · ' + d.tiro.mun + ' dardos' : '—') : num(d[c])) + '</b></div>').join('') + '</div>').join('');
  } else datos = '<div class="bt-fg"><p>Datos</p>' + [['Ataque', u.atk], ['Defensa', u.def], ['Moral', u.mor], ['Velocidad', u.spd]].map(([k, x]) => '<div><span>' + k + '</span><b>' + x + '</b></div>').join('') + '</div>';
  const n = Z.deTropa(l, t), lleva = (d && d.lleva) || u.d || '', fte = d && d.fuente;
  return '<div class="bt-velo2" data-bt="fichax"></div><div class="bt-ficha" role="dialog" aria-label="Ficha de ' + esc(u.n) + '" style="--fac:' + Z.col(p) + '">' +
    '<div class="bt-f-ret">' + Z.retrato(t, p) + '</div><div class="bt-f-cu"><button class="bt-x bt-f-x" data-bt="fichax" aria-label="Cerrar">×</button>' +
    '<small>' + Z.NOMBRE[p] + ' · ' + esc(Z.queEs(t)) + '</small><h2>' + esc(u.n) + '</h2><p class="bt-f-sub">' + Z.unidadTxt(t) + ' por manípulo · sabe: ' + Z.sabe(t).map(esc).join(', ') + '</p>' +
    '<div class="bt-seg bt-f-vet">' + Object.keys(Z.VETS).map(k => '<button class="' + (v === k ? 'on' : '') + '" data-bt="vet:' + k + '">' + Z.VETS[k] + '</button>').join('') + '</div>' +
    '<div class="bt-f-datos">' + datos + '</div>' + (lleva ? '<p class="bt-f-lleva">' + esc(lleva) + (fte ? ' <i>(' + esc(fte) + ')</i>' : '') + '</p>' : '') +
    '<div class="bt-f-pie"><span>' + den(Z.precio(Z.clave(t, v), p)) + ' ◎ el manípulo' + (n ? ' · tienes ' + n : '') + '</span>' + (n ? '<button class="bt-sec" data-bt="fquita">Quitar uno</button>' : '') +
    '<button class="bt-sello" data-bt="fadd">Añadir</button></div>' + (V.aviso ? '<p class="bt-aviso on">' + esc(V.aviso) + '</p>' : '') + '</div></div>';
}

/* ---------- carga y batalla ---------- */
export function heraclea(bando,choque=false,cuerpo=false){
  V.bando=bando==='pirro'?'pirro':'roma';
  empieza({...ESC.heraclea(V.bando),choque:choque||cuerpo,cuerpo},'heraclea');
}
export function aliados(){
  const ejercitos=[{hastati:720,hoplitas:480,triarii:240,galos:240,velites:240,equites:180},
    {galos:1080,hoplitas:480,hastati:360,jinetes:180}];
  ejercitos.pueblos=['roma','galos'];
  empieza({ejercitos,semilla:987,pueblo:'roma',fac:'galos',campo:'llano'},'aliados');
}

function empieza(e, arte) {
  if (arte === 'escaramuza' && !ESC.listo()) { V.aviso = 'Los dos bandos necesitan tropas.'; return pinta(); }
  if (!window.UIMando) { V.aviso = 'No se ha podido cargar la batalla.'; return pinta(); }
  const Z = A(), fac = (Dt().FACTIONS || {})[e.fac] || {};
  V.ultimo = arte; V.carga = { arte, t: Z.NOMBRE[e.pueblo] + ' contra ' + Z.NOMBRE[e.fac], sub: (e.escenario === 'asculo' ? 'Ásculo, 279 a.C. · ' : '') + Z.CAMPOS[e.campo], pc: 4, consejo: CONSEJOS[(Math.random() * CONSEJOS.length) | 0] };
  if(arte==='heraclea'){
    V.carga.t='Heraclea';
    V.carga.sub='Río Siris · 280 a. C. · '+(e.pueblo==='roma'?'Roma':'Epiro');
    V.carga.consejo=e.choque?'Q y E cambian la altura. Pulsa V para volver al mando.':
      e.pueblo==='roma'?'Rodea la falange y guarda lanceros para los elefantes.':'Protege los flancos. Los elefantes esperan en reserva hasta el choque.';
  }
  V.pant = 'carga'; pinta();
  const cfg = { semilla: e.semilla, ejercitos: e.ejercitos, campo: e.campo, col: fac.col, desplegar: true, escenario:e.escenario, choque:e.choque, cuerpo:e.cuerpo };
  const fin = r => { const B = r && r.estado; V.res = { R: (B && B.resultado) || { como: 'retirada', motivo: '', t: 0, bajas: [0, 0], inicial: [0, 0] }, yo: e.pueblo, el: e.fac }; V.pant = 'res'; el.hidden = false; pinta(); };
  setTimeout(() => {   /* deja pintar la carga antes de que el motor ocupe el procesador */
    try { window.UIMando.abrir(cfg, fin); } catch (x) { V.pant = arte==='heraclea'?'portada':arte === 'asculo' ? 'asculo' : 'mesa'; V.aviso = 'No se ha podido cargar la batalla.'; pinta(); return; }
    clearInterval(cargaT); const t0 = Date.now();
    cargaT = setInterval(() => {
      const m = window.__mn, ya = m && m.lista, fuera = m && m.cerrado;
      const b = el.querySelector('.bt-barra i'); V.carga.pc = ya ? 100 : Math.min(94, V.carga.pc + (94 - V.carga.pc) * 0.04); if (b) b.style.width = V.carga.pc + '%';
      if (ya || fuera || Date.now() - t0 > 120000) { clearInterval(cargaT); if (V.pant === 'carga') { el.classList.add('bt-sale'); setTimeout(() => { if (V.pant === 'carga') el.hidden = true; }, 450); } }
    }, 150);
  }, 60);
}
function carga() {
  const c = V.carga || {};
  return fondo(ARTE[c.arte] || ARTE.escaramuza, 'bt-lento') + '<main class="bt-carga"><p class="bt-c-sub">' + esc(c.sub || '') + '</p><h1>' + esc(c.t || '') + '</h1>' +
    '<div class="bt-barra"><i style="width:' + (c.pc || 4) + '%"></i></div><p class="bt-c-con"><b>Consejo</b> ' + esc(c.consejo || '') + '</p></main>';
}
function resultado() {
  const Z = A(), x = V.res; if (!x) return portada();
  const R = x.R, t = { victoria: 'Victoria', derrota: 'Derrota', retirada: 'Retirada' }[R.como] || 'Fin', m = Math.floor((R.t || 0) / 60), sg = Math.round((R.t || 0) % 60);
  const fila = (n, a, b) => '<div><span>' + n + '</span><b>' + a + '</b><b>' + b + '</b></div>';
  const hay = Array.isArray(R.muertos) && Array.isArray(R.heridos);
  return fondo(ARTE[V.ultimo] || ARTE.escaramuza, 'bt-borroso') + '<main class="bt-res ' + esc(R.como) + '"><p class="bt-c-sub">' + Z.NOMBRE[x.yo] + ' contra ' + Z.NOMBRE[x.el] + ' · ' + m + ' min ' + sg + ' s</p><h1>' + t + '</h1>' +
    (R.motivo ? '<p class="bt-res-m">' + esc(R.motivo) + '</p>' : '') +
    '<div class="bt-tabla"><div><span></span><b>' + Z.NOMBRE[x.yo] + '</b><b>' + Z.NOMBRE[x.el] + '</b></div>' +
      fila('Al empezar', den(R.inicial[0]), den(R.inicial[1])) + fila('Bajas', den(R.bajas[0]), den(R.bajas[1])) +
      (hay ? fila('Muertos', den(R.muertos[0]), den(R.muertos[1])) + fila('Heridos', den(R.heridos[0]), den(R.heridos[1])) : '') + '</div>' +
    (R.prisioneros > 0 ? '<p class="bt-res-m">Sus ' + den(R.prisioneros) + ' heridos caen prisioneros.</p>' : '') + (R.cautivos > 0 ? '<p class="bt-res-m">Tus ' + den(R.cautivos) + ' heridos caen prisioneros.</p>' : '') +
    '<div class="bt-res-b"><button class="bt-sec" data-bt="salir">Volver al menú</button><button class="bt-sec" data-bt="pant:portada">Batallas</button><button class="bt-sello" data-bt="otra">Otra vez</button></div></main>';
}
/* batalla rápida y resolver sin mirar: las pantallas de js/ui-batalla-rapida.js; al volver, la mesa con el resultado en el aviso */
function rapida(k) {
  if (!ESC.listo()) { V.aviso = 'Los dos bandos necesitan tropas.'; return pinta(); }
  const b = ESC.batalla(), c = ((Dt().FACTIONS || {})[b.fac] || {}).col;
  const vuelve = r => { el.hidden = false; V.oculto = false; V.pant = 'mesa'; V.aviso = r ? (r.victoria ? 'Victoria' : 'Derrota') + ' en la batalla rápida: ' + r.bajasTotal[0] + ' bajas tuyas, ' + r.bajasTotal[1] + ' del rival.' : ''; pinta(); };
  import('./ui-batalla-rapida.js').then(() => { el.hidden = true; V.oculto = true; window.UIBatallaRapida[k === 'rapida' ? 'abrir' : 'resolver'](Object.assign(b, { col: c }), vuelve); })
    .catch(() => { V.aviso = 'No se ha podido abrir.'; pinta(); });
}
