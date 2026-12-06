/* AQVILA · OB-P1m · Monta la carpeta que se publica como página del usuario (Artifact PPPhJLeBHpetKbjzPVS1um).
   node gobierno/maquetas/muro/publica.mjs <carpeta>
   - Copia lo de archivos.json, las capturas de «novedades» y los vídeos de respaldo (OB-P1m-*.mp4) a sus mismas rutas.
   - index.html = la maqueta SIN <base href="../../../">: en la página publicada todo cuelga de la carpeta de la página, y esa base
     «sube tres carpetas», que en un móvil servido desde una ruta más honda se salía del Artifact (no bajaba nada y se quedaba en
     «Formando el muro…»). Sin base, las rutas son relativas a la página, sea cual sea su profundidad.
   - Añade la botonera «Momentos» (con «Ver en vídeo») que solo existe en la publicada. */
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
const RAIZ = new URL('../../../', import.meta.url).pathname, SAL = process.argv[2];
if (!SAL) { console.log('Uso: node gobierno/maquetas/muro/publica.mjs <carpeta>'); process.exit(1); }
const copia = f => { mkdirSync(dirname(SAL + '/' + f), { recursive: true }); copyFileSync(RAIZ + f, SAL + '/' + f); };
const lista = JSON.parse(readFileSync(RAIZ + 'gobierno/maquetas/muro/archivos.json', 'utf8')).archivos.filter(f => !f.endsWith('/index.html'));
const CAP = 'gobierno/capturas-tarea/';
const capturas = ['EX-OBP1d-c13-v.jpg', 'EX-OBP1d-m-verde.jpg', 'OB-P1v9-c13-v.jpg', 'OB-P1v9-c19.jpg', 'OB-P1v9-c28.jpg', 'OB-P1v9-m-rojo.jpg', 'OB-P1v9-m-verde.jpg'].map(f => CAP + f);
const videos = readdirSync(RAIZ + CAP).filter(f => /^(OB-P1m|MUR)-.*\.mp4$/.test(f) && statSync(RAIZ + CAP + f).size <= 15e6).map(f => CAP + f);   /* OB-P1v10e: ≤ 15 MB, el tope por archivo de la página publicada (fuera MUR-10-marcha a 2×: queda MUR-10-marcha-1x) */   /* OB-P1v10a: también los vídeos nítidos MUR-* */
for (const f of [...lista, ...capturas, ...videos]) copia(f);
/* OB-P1v10e · CA20: la botonera ofrece TODOS los vídeos MUR-*.mp4 que hay en la carpeta, con nombre en llano */
const LLANO = { 'MUR-07-parada': 'Duelo: parar', 'MUR-08-golpe': 'Duelo: golpear', 'MUR-09-relevo': 'Relevo al caer', 'MUR-10-marcha': 'Marcha de cerca',
  'MUR-10-marcha-1x': 'Marcha a velocidad real', 'MUR-13-fila-viva': 'Fila viva' };
const PELIS = videos.filter(f => /\/MUR-[^/]*\.mp4$/.test(f)).map(f => { const n = f.split('/').pop().replace(/\.mp4$/, '');
  return [f, '🎬 ' + (LLANO[n] || n.replace(/^MUR-\d+-/, '').replace(/-/g, ' '))]; });
const MOMENTOS = `<style>
#momentos{position:fixed;left:50%;transform:translateX(-50%);bottom:6px;z-index:50;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:96vw}
#momentos a{font:600 15px system-ui,sans-serif;color:#f5e6c8;background:rgba(30,20,10,.82);border:1px solid #c9a25a;border-radius:10px;padding:10px 12px;text-decoration:none;min-height:44px;box-sizing:border-box;display:flex;align-items:center}
#momentos a.si,#momentos a.ver{background:#c9a25a;color:#1e140a}
#momentos.cerrado a:not(#mtog):not(.ver){display:none}
body.guion #momentos{bottom:auto;top:64px}
</style>
<nav id="momentos" class="cerrado"><a id="mtog" href="#">Momentos ▾</a></nav>
<script>
(function(){const n=document.getElementById('momentos'),q=new URLSearchParams(location.search),g=q.has('choque30');
if(!g){const a=document.createElement('a');a.className='ver';a.href='?choque30=1';a.textContent='▶ Ver el choque entero (30 s)';n.insertBefore(a,n.firstChild);}
const vid=document.createElement('a');vid.href='#';vid.textContent='🎬 Ver en vídeo';vid.onclick=e=>{e.preventDefault();n.classList.add('cerrado');window.__respaldo&&window.__respaldo();};n.appendChild(vid);
const L=[...${JSON.stringify(PELIS)},['?momento=mano','Jugar el duelo'],['novedades.html','Qué cambió (versión 7)'],['?','Jugar'],['?choque30=1','Choque 30 s'],['?choque30=1&vista=arriba','Choque desde arriba'],['?momento=quieto','Quieto'],['?momento=rojo','Rojo'],['?momento=verde','Verde'],['?momento=choque','Choque'],['?momento=caidos','Caídos'],['?momento=cede','Cede'],['?momento=huida','Huida']];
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
