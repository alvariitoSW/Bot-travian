/* node tools/atenas-portatil.mjs destino.html
   Empaqueta el capítulo, sin dependencias externas. El navegador resuelve los módulos
   ES con un mapa de importación y conserva los archivos binarios como URLs de Blob. */
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {posix,extname,resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const raiz=join(dirname(fileURLToPath(import.meta.url)),'..');
const bytes=f=>readFileSync(join(raiz,f)),texto=f=>bytes(f).toString('utf8');
const entrada='js/atenas/escena.js',tres='js/vendor/three.module.min.js';
const archivos=new Set(['atenas.html','css/atenas.css','icons/icon.svg','assets/fuentes/cinzel-700.woff2','assets/static/static.json','assets/static/terr_dirt.webp']);
const agregar=(d,ns,ext)=>ns.forEach(n=>archivos.add('assets/'+d+'/'+n+'.'+ext));
for(const d of ['static','units','politeia','soldados','musica','sonido','fuentes'])archivos.add('assets/'+d+'/LICENSE.txt');
for(const f of ['ciudadana.bin','ciudadana.webp','units.json'])archivos.add('assets/units/'+f);
agregar('politeia',['ciudad','puerto','asamblea','agora','tribunal','casa','consejo','santuario'].map(k=>'escena-'+k),'webp');
agregar('musica',['ciudad','batalla','victoria','derrota'],'mp3');
agregar('sonido',['aclamacion1','vuelo1','cuerno1','cuerno2','madera1','orden1','paso1','masa1','hierro1','hierro2','hierro3','escudo1','escudo2','escudo3'],'mp3');
const ind=JSON.parse(texto('assets/static/static.json'));
for(const k of ['cipres','olivo','grie_templo','grie_casa','pino','prop_carreta','prop_sacos']){
  archivos.add('assets/static/'+k+'.bin');
  for(const g of ind[k].groups)for(const campo of ['file','aoFile','specFile','normFile'])if(g[campo])archivos.add('assets/static/'+g[campo]);
}
for(const f of readdirSync(join(raiz,'assets/soldados')))if(/^(hoplita|hastatus|triario|galo[_.]|movimientos_escudo|movimientos_ob)/.test(f))archivos.add('assets/soldados/'+f);
const modulos={};
function incorporar(f){
  if(archivos.has(f))return;
  archivos.add(f);
  let src=texto(f);
  if(f!==tres){
    src=src.replace(/(\bfrom\s*|\bimport\(\s*)['"](\.[^'"]+\.js)['"]/g,(_,p,ruta)=>{
      const hijo=posix.normalize(posix.join(posix.dirname(f),ruta));
      incorporar(hijo);return p+"'aqvila/"+hijo+"'";
    });
    src=src.replace(/new URL\('(?:\.\.\/)+assets\/soldados\/', import.meta.url\).href/g,"'assets/soldados/'");
    if(src.includes('fetch('))src="const fetch = ruta => globalThis.fetch(globalThis.AQ_PORTATIL(ruta));\n"+src;
  }
  modulos['aqvila/'+f]=Buffer.from(src).toString('base64');
}
incorporar(entrada);
const delMenu=['assets/batallas/aliados.jpg','assets/batallas/noche.jpg','js/batalla/frente.js','js/batalla/campana.js','js/batalla/ejercito.js','js/batalla/armas.js'];
const sw=texto('sw.js'),pendientes=[...new Set([...archivos,...delMenu])].filter(f=>!sw.includes("'"+f+"'"));
if(pendientes.length){
  if(process.argv[2]!=='--cache')throw new Error('Faltan archivos en sw.js: '+pendientes.join(', '));
  writeFileSync(join(raiz,'sw.js'),sw.replace('const FILES = [',"const FILES = ["+pendientes.map(f=>"'"+f+"'").join(', ')+', '));
  console.log('Añadidos a la descarga inicial:',pendientes);
}
if(process.argv[2]==='--cache')process.exit(0);
if(!process.argv[2]||!process.argv[2].endsWith('.html'))throw new Error('Indica el HTML de salida');
const destino=resolve(process.argv[2]);
if([...archivos].some(f=>resolve(raiz,f)===destino))throw new Error('Elige un destino distinto del juego');
const mime={'.webp':'image/webp','.mp3':'audio/mpeg','.txt':'text/plain','.json':'application/json','.bin':'application/octet-stream'};
const medios={};
for(const f of archivos)if(f.startsWith('assets/')&&!f.endsWith('woff2'))medios[f]=[mime[extname(f)],bytes(f).toString('base64')];
const css=texto('css/atenas.css').replace('../assets/fuentes/cinzel-700.woff2','data:font/woff2;base64,'+bytes('assets/fuentes/cinzel-700.woff2').toString('base64'));
const arranque=`<script>
(()=>{
 const archivos=${JSON.stringify(medios)},urls=new Map();
 function blob(tipo,b64){
   const str=atob(b64),datos=new Uint8Array(str.length);
   for(let i=0;i<datos.length;i++)datos[i]=str.charCodeAt(i);
   return URL.createObjectURL(new Blob([datos],{type:tipo}));
 }
 window.AQ_PORTATIL=ruta=>{
   if(!archivos[ruta])return ruta;
   if(!urls.has(ruta))urls.set(ruta,blob(...archivos[ruta]));
   return urls.get(ruta);
 };
 const imports={};
 for(const [id,b64] of Object.entries(${JSON.stringify(modulos)}))imports[id]=blob('text/javascript',b64);
 const mapa=document.createElement('script');mapa.type='importmap';
 mapa.textContent=JSON.stringify({imports});document.head.append(mapa);
})();
</script>
<script type="module">
 import {DefaultLoadingManager} from 'aqvila/${tres}';
 DefaultLoadingManager.setURLModifier(window.AQ_PORTATIL);
 import('aqvila/${entrada}').catch(e=>{
   document.getElementById('panel').textContent='Abre esta copia con un navegador moderno como Edge o Chrome. '+e.message;
 });
</script>`;
const html=texto('atenas.html')
  .replace('<body>',process.argv.includes('--noche')?'<body data-reto="noche">':'<body>')
  .replace('icons/icon.svg','data:image/svg+xml;base64,'+bytes('icons/icon.svg').toString('base64'))
  .replace('<link rel="stylesheet" href="css/atenas.css">',()=>'<style>'+css+'</style>')
  .replace('src="assets/politeia/escena-ciudad.webp"','')
  .replace('<script type="module" src="js/atenas/escena.js"></script>',()=>arranque)
  .replace('</body>',()=>'<template id="licencia-three">'+texto('js/vendor/THREE-LICENSE').replaceAll('<','&lt;')+'</template></body>');
writeFileSync(destino,html);
console.log('Copia autónoma',destino,Object.keys(modulos).length,'módulos',Object.keys(medios).length,'recursos',Buffer.byteLength(html),'bytes');
