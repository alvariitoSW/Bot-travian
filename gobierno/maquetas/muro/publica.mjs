/* AQVILA · OB-P1m · Monta la carpeta que se publica como página del usuario (Artifact PPPhJLeBHpetKbjzPVS1um).
   node gobierno/maquetas/muro/publica.mjs <carpeta>
   - Copia lo de archivos.json, las capturas de «novedades» y los vídeos nítidos (MUR-*.mp4, también los del respaldo) a sus mismas rutas.
   - index.html = la maqueta SIN <base href="../../../">: en la página publicada todo cuelga de la carpeta de la página, y esa base
     «sube tres carpetas», que en un móvil servido desde una ruta más honda se salía del Artifact (no bajaba nada y se quedaba en
     «Formando el muro…»). Sin base, las rutas son relativas a la página, sea cual sea su profundidad.
   - Añade la botonera «Momentos» (con «Ver en vídeo») que solo existe en la publicada. */
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), SAL = process.argv[2];
if (!SAL) { console.log('Uso: node gobierno/maquetas/muro/publica.mjs <carpeta>'); process.exit(1); }
const copia = f => { mkdirSync(dirname(SAL + '/' + f), { recursive: true }); copyFileSync(RAIZ + f, SAL + '/' + f); };
const lista = JSON.parse(readFileSync(RAIZ + 'gobierno/maquetas/muro/archivos.json', 'utf8')).archivos.filter(f => !f.endsWith('/index.html'));
const CAP = 'gobierno/capturas-tarea/';
const capturas = ['EX-OBP1d-c13-v.jpg', 'EX-OBP1d-m-verde.jpg', 'OB-P1v9-c13-v.jpg', 'OB-P1v9-c19.jpg', 'OB-P1v9-c28.jpg', 'OB-P1v9-m-rojo.jpg', 'OB-P1v9-m-verde.jpg'].map(f => CAP + f);
const videos = readdirSync(RAIZ + CAP).filter(f => /^(VIVA|MUR)-.*\.mp4$/.test(f) && statSync(RAIZ + CAP + f).size <= 15e6).sort((a, b) => (/^VIVA-(13-intercambio\.|07)/.test(b) - /^VIVA-(13-intercambio\.|07)/.test(a)) || (b.startsWith('VIVA') - a.startsWith('VIVA')) || a.localeCompare(b))   /* CERCA-1: el duelo, arriba del todo */.map(f => CAP + f);   /* VIVA-1: los vídeos VIVA (con sonido) van los primeros */   /* OB-P1v10f: el respaldo «Ver en vídeo» abre ya los MUR; los OB-P1m-* no se copian */   /* OB-P1v10e: ≤ 15 MB, el tope por archivo de la página publicada (fuera MUR-10-marcha a 2×: queda MUR-10-marcha-1x) */   /* OB-P1v10a: también los vídeos nítidos MUR-* */
for (const f of [...lista, ...capturas, ...videos]) copia(f);
/* CERCA-2 · «De cerca»: una galería aparte (de-cerca.html) con las capturas nuevas a 2×: piel, yelmos, aviso, parada y la misma tarde */
const CERCA = [['VIVA-13-de-cerca', 'Tu fila de cerca: piel parda, tres bronces de yelmo'], ['VIVA-13-rival-abierto', 'El rival abierto, con coraza'], ['VIVA-07-aviso', 'La lanza que viene (aviso rojo con punta)'],
  ['VIVA-07-parada', 'Paras: chispas desde el canto del escudo'], ['VIVA-02-marcha', 'La marcha, la misma tarde'], ['VIVA-09-huida', 'La huida, la misma tarde'], ['VIVA-09-campo', 'La huida desde arriba'], ['VIVA-13-caidos-tarde', 'Los caídos, la misma tarde']];
for (const [n] of CERCA) copia(CAP + n + '.jpg');
writeFileSync(SAL + '/de-cerca.html', `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>De cerca</title>
<style>body{margin:0;background:#1e140a;color:#f5e6c8;font:16px system-ui,sans-serif;padding:16px}h1{font-size:20px;margin:0 0 12px}a{color:#c9a25a}figure{margin:0 0 18px}img{width:100%;height:auto;border-radius:8px;display:block}figcaption{margin-top:6px}</style></head><body>
<h1>De cerca (CERCA-2)</h1><p><a href="./">← Volver al muro</a></p>
${CERCA.map(([n, t]) => `<figure><img src="${CAP}${n}.jpg" alt="${t}" loading="lazy"><figcaption>${t}</figcaption></figure>`).join('\n')}
</body></html>`);
/* OB-P1v10f: la botonera va abajo a la izquierda, fuera del tercio central: en vertical encima de la palanca; en horizontal a su derecha */
/* OB-P1v10e · CA20: la botonera ofrece TODOS los vídeos MUR-*.mp4 que hay en la carpeta, con nombre en llano */
const LLANO = { 'VIVA-14-marcha': 'La marcha: peán, aulós y pasos (8 s)', 'VIVA-15-crisis': 'La crisis: tu ala cede (cuerno) (10 s)', 'VIVA-16-arriba': 'Desde arriba, al empezar (8 s)', 'VIVA-05-oleada': 'La batalla: oleadas de hombro (10 s)', 'VIVA-05-oleada-arriba': 'La batalla: oleadas desde arriba (10 s)', 'VIVA-13-intercambio': 'El duelo: golpes con intención (10 s)', 'VIVA-13-intercambio-antes': 'El duelo, antes (10 s)', 'VIVA-07-golpe': 'Duelo: tu golpe', 'VIVA-01-suena': 'El choque con sonido (30 s)', 'VIVA-02-marcha': 'Marcha desde el hombro', 'VIVA-04-choque': 'El choque: golpe de polvo en la línea (8 s)', 'VIVA-09-huida': 'Argos huye: cada uno a su paso; los tuyos aclaman (8 s)', 'VIVA-08-comba': 'Arriba y Cerca, sin corte (9 s)', 'MUR-07-parada': 'Duelo: parar', 'MUR-08-golpe': 'Duelo: golpear', 'MUR-09-relevo': 'Relevo al caer', 'MUR-10-marcha': 'Marcha de cerca',
  'MUR-13-fila-viva': 'Fila viva', 'MUR-04-huida': 'Huida' };
const PELIS = videos.filter(f => /\/(VIVA|MUR)-[^/]*\.mp4$/.test(f)).map(f => { const n = f.split('/').pop().replace(/\.mp4$/, '');
  return [f, '🎬 ' + (LLANO[n] || n.replace(/^(VIVA|MUR)-\d+-/, '').replace(/-/g, ' '))]; });
const MOMENTOS = `<style>
#momentos{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:calc(max(14px,env(safe-area-inset-bottom)) + 126px);z-index:50;display:flex;flex-direction:column;align-items:flex-start;gap:6px;max-height:calc(100vh - 210px);overflow-y:auto;max-width:62vw}
#momentos a{font:600 15px system-ui,sans-serif;color:#f5e6c8;background:rgba(30,20,10,.82);border:1px solid #c9a25a;border-radius:10px;padding:10px 12px;text-decoration:none;min-height:44px;box-sizing:border-box;display:flex;align-items:center}
#momentos a.si,#momentos a.ver{background:#c9a25a;color:#1e140a}
#momentos a.ver{max-width:116px;line-height:1.15;font-size:14px;padding:8px 10px}
@media (orientation:landscape){#momentos{left:calc(max(14px,env(safe-area-inset-left)) + 124px);bottom:max(14px,env(safe-area-inset-bottom));max-height:calc(100vh - 80px)}}
#momentos.cerrado a:not(#mtog):not(.ver){display:none}
body.guion #momentos{bottom:auto;top:64px}
body.batalla #momentos{bottom:auto;top:64px;left:auto;right:max(14px,env(safe-area-inset-right));align-items:flex-end;max-height:calc(100vh - 80px)}
body.batalla #momentos.cerrado a.ver{display:none}   /* VIVA-2: en la batalla, plegado arriba a la derecha: abajo a la izquierda van las órdenes */
</style>
<nav id="momentos" class="cerrado"><a id="mtog" href="#">Momentos ▾</a></nav>
<script>
(function(){const n=document.getElementById('momentos'),q=new URLSearchParams(location.search),g=q.has('choque30');
if(!g){const a=document.createElement('a');a.className='ver';a.href='?choque30=1';a.textContent='▶ El choque con sonido (30\\u00a0s)';n.insertBefore(a,n.firstChild);}
if(q.get('momento')!=='mano'){const a=document.createElement('a');a.className='ver';a.href='?momento=mano&vivo=1';a.textContent='▶ El duelo (golpes)';n.insertBefore(a,n.firstChild);}
if(!q.has('batalla')){const a=document.createElement('a');a.className='ver';a.href='?batalla=1';a.textContent='▶ Jugar la batalla';n.insertBefore(a,n.firstChild);}   /* VIVA-2: el botón principal, el primero */
{const a=document.createElement('a');a.className='ver';a.href='de-cerca.html';a.textContent='📷 De cerca';n.insertBefore(a,n.firstChild.nextSibling);}
const vid=document.createElement('a');vid.href='#';vid.textContent='🎬 Ver en vídeo';vid.onclick=e=>{e.preventDefault();n.classList.add('cerrado');window.__respaldo&&window.__respaldo();};n.appendChild(vid);
const L=[...${JSON.stringify(PELIS)},['?momento=mano','Jugar el duelo'],['?','Jugar'],['?choque30=1','Choque 30 s'],['?choque30=1&vista=arriba','Choque desde arriba'],['?momento=quieto','Quieto'],['?momento=rojo','Rojo'],['?momento=verde','Verde'],['?momento=choque','Choque'],['?momento=caidos','Caídos'],['?momento=cede','Cede'],['?momento=huida','Huida']];
for(const[h,t]of L){const a=document.createElement('a');a.href=h;a.textContent=t;if(location.search===h.replace(/^\\?$/,''))a.className='si';n.appendChild(a);}
document.getElementById('mtog').onclick=e=>{e.preventDefault();n.classList.toggle('cerrado');};})();
</script>
`;
let html = readFileSync(RAIZ + 'gobierno/maquetas/muro/index.html', 'utf8');
const base = '<base href="../../../">', mod = '<script type="module" src="gobierno/maquetas/muro/escena.js"></script>';
if (!html.includes(base) || !html.includes(mod)) throw new Error('index.html no tiene la base o el módulo esperados');
html = html.replace(base, '').replace(mod, MOMENTOS + mod);
writeFileSync(SAL + '/index.html', html);
/* tamaño total: el Artifact y el móvil sufren con carpetas grandes */
const pesa = d => readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? pesa(d + '/' + e.name) : statSync(d + '/' + e.name).size), 0);
const MB = pesa(SAL) / 1048576;
if (MB > 60) console.log(`AVISO: la carpeta pesa ${MB.toFixed(1)} MB (más de 60 MB)`);
console.log('Publicable en', SAL, '·', lista.length + capturas.length + videos.length + 1, 'archivos ·', videos.length, 'vídeos ·', PELIS.length, 'en la botonera ·', MB.toFixed(1), 'MB');
