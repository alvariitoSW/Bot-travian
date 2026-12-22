/* Vista local de la campaña. Publica el juego sin conexión y sus modelos
   y nunca acepta notas, partidas ni escrituras. Se cierra con Ctrl+C. */
import {createServer} from 'node:http';
import {createReadStream,readFileSync,realpathSync,statSync} from 'node:fs';
import {dirname,extname,join,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';
const base=realpathSync(join(dirname(fileURLToPath(import.meta.url)),'..'));
const lista=readFileSync(join(base,'sw.js'),'utf8').split('const FILES = ')[1].split(';')[0];
const permitidos=new Set([...lista.matchAll(/'([^']+)'/g)].map(m=>m[1]));
permitidos.add('sw.js');
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',
  svg:'image/svg+xml',webmanifest:'application/manifest+json',json:'application/json',jpg:'image/jpeg',
  webp:'image/webp',png:'image/png',woff2:'font/woff2',mp3:'audio/mpeg',glb:'model/gltf-binary',ogg:'audio/ogg'};
const host='127.0.0.1:8786';
const url='http://'+host+'/?batalla='+(process.argv.includes('--heraclea')?'heraclea':'aliados');
const abrir=()=>{if(process.argv.includes('--abrir')&&process.platform==='win32')
  execFile('powershell.exe',['-NoProfile','-Command',"Start-Process -FilePath '"+url+"'"],{windowsHide:true});};
const servidor=createServer((req,res)=>{
  const negar=()=>{res.writeHead(404);res.end();};
  if(req.headers.host!==host||!['GET','HEAD'].includes(req.method))return negar();
  try{
    let ruta=decodeURIComponent(new URL(req.url,url).pathname.slice(1));
    if(ruta.endsWith('/')||!ruta)ruta+='index.html';
    // Los modelos pesados se descargan bajo demanda y no están en FILES.
    const recurso=/^assets\/(?:[\w.-]+\/)*[\w.-]+\.(?:bin|glb|webp|json|jpg|png|svg|mp3|woff2)$/i.test(ruta);
    if(ruta.includes('..')||ruta.includes('\\')||!(permitidos.has(ruta)||recurso))return negar();
    const f=realpathSync(join(base,ruta));
    if(recurso&&!f.startsWith(join(base,'assets')+sep))return negar();
    if(!f.startsWith(base+sep)||!statSync(f).isFile())return negar();
    res.writeHead(200,{'Content-Type':mime[extname(f).slice(1)]||'application/octet-stream',
      'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin',
      'X-Aqvila':'campana'});
    if(req.method==='HEAD')return res.end();
    createReadStream(f).on('error',()=>res.destroy()).pipe(res);
  }catch{negar();}
});
servidor.on('error',async e=>{
  if(e.code==='EADDRINUSE'){
    const r=await fetch(url,{method:'HEAD',redirect:'manual'}).catch(()=>null);
    if(r?.headers.get('X-Aqvila')==='campana'){console.log(url);abrir();return;}
  }
  console.error(e.message);process.exitCode=1;
});
servidor.listen(8786,'127.0.0.1',()=>{console.log('AQVILA  '+url+'\nCierra esta ventana para detener el servidor local.');abrir();});
