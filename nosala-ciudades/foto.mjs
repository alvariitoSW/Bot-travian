// Fotos de las ciudades, sin instalar nada raro. Hace falta Node 18 o más y Playwright con Chromium.
//   node foto.mjs                    lista las escenas
//   node foto.mjs plaza              una foto        → fotos/plaza.jpg
//   node foto.mjs plaza calle fuente varias seguidas (las del mismo grupo cargan una sola vez)
//   node foto.mjs --juntas plaza    además deja fotos/plaza-antes-y-ahora.jpg, con la foto de partida encima
//   node foto.mjs --abre plaza      deja la página abierta en un servidor, para mirarla en el navegador
//   ANCHO=800 ALTO=450 QN=800 node foto.mjs plaza    borrador rápido
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const AQUI=path.dirname(fileURLToPath(import.meta.url)),RAIZ=process.env.RAIZ||path.join(AQUI,'base'),SAL=process.env.SALIDA||path.join(AQUI,'fotos');
const {GRUPOS,ESCENAS}=JSON.parse(fs.readFileSync(path.join(AQUI,'escenas.json'),'utf8'));
const PESOS=JSON.parse(fs.readFileSync(path.join(AQUI,'pesos.json'),'utf8')),args=process.argv.slice(2),juntas=args.includes('--juntas'),abre=args.includes('--abre'),pide=args.filter(a=>!a.startsWith('--'));if(!pide.length){for(const k in ESCENAS)console.log(k.padEnd(18),ESCENAS[k].que);process.exit()}
for(const k of pide)if(!ESCENAS[k]&&k){console.log('No existe la escena',k);process.exit(1)}
let pw;for(const d of [import.meta.url,'/usr/lib/node_modules/x','/usr/local/lib/node_modules/x','/opt/node22/lib/node_modules/x'])try{pw=createRequire(d)('playwright');break}catch{}
if(!pw){console.log('Falta Playwright: npm i playwright && npx playwright install chromium');process.exit(1)}
const TIPO={js:'text/javascript',mjs:'text/javascript',html:'text/html',json:'application/json',webp:'image/webp',png:'image/png',jpg:'image/jpeg'},usa=new Set();
const srv=http.createServer((q,r)=>{const f=path.normalize(path.join(RAIZ,decodeURIComponent(q.url.split('?')[0])));if(!f.startsWith(RAIZ)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){console.log('NO ESTÁ',q.url);r.writeHead(404).end();return}usa.add(path.relative(RAIZ,f));r.writeHead(200,{'content-type':(TIPO[f.split('.').pop()]||'application/octet-stream')+';charset=utf-8','cache-control':'no-store'});fs.createReadStream(f).pipe(r)});
await new Promise(s=>srv.listen(+process.env.PUERTO||0,'127.0.0.1',s));const URLB='http://127.0.0.1:'+srv.address().port;fs.mkdirSync(SAL,{recursive:true});
if(abre){console.log('Abre en el navegador:',URLB+GRUPOS[ESCENAS[pide[0]].grupo],'\nEn la consola del navegador: '+ESCENAS[pide[0]].js+'M.foto(5)\nCtrl+C para cerrar');await new Promise(()=>{})}
const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let mal=0;
for(const g of new Set(pide.map(k=>ESCENAS[k].grupo))){
 const p=await b.newPage({viewport:{width:+process.env.ANCHO||1600,height:+process.env.ALTO||900}});p.setDefaultTimeout(900000);p.on('pageerror',e=>console.log('ERROR',e.message));p.on('console',m=>{const t=m.text();if(/ERROR|Error/.test(t))console.log(t.slice(0,400))});
 const t0=Date.now();await p.goto(URLB+GRUPOS[g].replace(/qn=\d+/,'qn='+(process.env.QN||'1600')));await p.waitForFunction('window.listo||window.__f',null,{timeout:900000});const f=await p.evaluate('window.__f');if(f){console.log('FALLO al cargar',g,f);mal=1;await p.close();continue}
 for(const k of pide.filter(k=>ESCENAS[k].grupo===g)){const r=await p.evaluate(`(()=>{const V=(x,y,z,a,b,c,f)=>{M.cam.fov=f;M.cam.near=.12;M.cam.far=3500;M.cam.updateProjectionMatrix();M.cam.position.set(x,typeof y==="string"?M.alt(x,z)+ +y:y,z);M.cam.lookAt(a,b,c)};${ESCENAS[k].js};${GRUPOS[g].includes('griego')?'GRK.pon();':GRUPOS[g].includes('monumentos')?'CIU.pon(200);':''}return M.foto(5)})()`);await p.screenshot({path:path.join(SAL,k+'.jpg'),type:'jpeg',quality:90});const d=Math.round(100*(r.tri/PESOS[k].tri-1));console.log(k,'→ fotos/'+k+'.jpg ·',Math.round(r.tri/1000)+' mil triángulos ('+(d>0?'+':'')+d+' % sobre la base) ·',r.ll,'dibujos (base '+PESOS[k].dibujos+') ·',((Date.now()-t0)/1000).toFixed(0)+' s');
  if(juntas){const a=f=>'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64'),h=await b.newPage({viewport:{width:1200,height:1354}});await h.setContent(`<style>*{margin:0}img{width:1200px;height:675px;display:block;margin-bottom:4px}b{position:absolute;left:14px;font:700 26px sans-serif;background:#111;color:#fff;padding:4px 12px}</style><b style="top:12px">ANTES</b><img src="${a(path.join(AQUI,'antes',k+'.jpg'))}"><b style="top:691px">AHORA</b><img src="${a(path.join(SAL,k+'.jpg'))}">`);await h.waitForTimeout(200);await h.screenshot({path:path.join(SAL,k+'-antes-y-ahora.jpg'),type:'jpeg',quality:88});await h.close()}}
 await p.close()}
await b.close();srv.close();if(process.env.USA)fs.writeFileSync(process.env.USA,[...usa].sort().join('\n'));process.exit(mal);
