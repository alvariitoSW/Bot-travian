// Una copia pequeña del laboratorio, suelta, para que otras IA trabajen en ella sin el resto del juego:
//   node nosala/lab/aparta.mjs <carpeta nueva> [carpeta de three]      sin la segunda, baja three 0.188.0 (MIT) de jsDelivr
// Dentro: node abre.mjs enseña la página; node nosala/lab/revisa.mjs y mide.mjs miden. No borra ni pisa nada: la carpeta tiene que estar vacía o no existir.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const[,,D,TRES]=process.argv,L=path.dirname(fileURLToPath(import.meta.url)),A=path.dirname(L),V='0.188.0';
if(!D){console.error('Falta la carpeta: node nosala/lab/aparta.mjs <carpeta nueva>');process.exit(1)}if(fs.existsSync(D)&&fs.readdirSync(D).length){console.error('Esa carpeta no está vacía, y no piso nada: '+D);process.exit(1)}
// three, lo primero: si no llega, no se deja nada a medias
const tres={};for(const f of['three.module.js','three.core.js','LICENSE']){const s=f==='LICENSE'?f:'build/'+f;if(TRES)tres[f]=fs.readFileSync(path.join(TRES,s));else{const r=await fetch(`https://cdn.jsdelivr.net/npm/three@${V}/${s}`).catch(()=>null);if(!r?.ok){console.error('No llega three '+V+'. Pásale su carpeta: node nosala/lab/aparta.mjs <carpeta nueva> <node_modules/three>');process.exit(1)}tres[f]=Buffer.from(await r.arrayBuffer())}}
const pon=(f,b)=>{const p=path.join(D,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,b)},va=new Set(),sigue=f=>{if(va.has(f))return;va.add(f);const t=fs.readFileSync(f,'utf8');for(const m of t.matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g))sigue(path.resolve(path.dirname(f),m[1]))};
for(const f of['laboratorio.js','lab/mide.mjs','lab/revisa.mjs'])sigue(path.join(A,f));for(const f of va)pon('nosala/'+path.relative(A,f).replaceAll('\\','/'),fs.readFileSync(f));
for(const f of['lab/LEEME.md','lab/lista.json','lab/propuestas.json',...fs.readdirSync(L+'/datos').map(f=>'lab/datos/'+f),...['env.rgbe','sol_c.webp','sol_n.webp','sol_o.webp','esc_c.webp','esc_n.webp','esc_o.webp','piel_c.webp','piel_n.webp','indice.json','mundo.bin',...['mov','mov2','ges','esp','ropa','piel'].flatMap(k=>[k+'.json',k+'.bin'])].map(f=>'datos/'+f)])pon('nosala/'+f,fs.readFileSync(path.join(A,f)));
pon('nosala/laboratorio.html',fs.readFileSync(A+'/laboratorio.html','utf8').replace(/\/_g\/npm\/node_modules\/three\/build\//,'../tres/'));
for(const f in tres)pon('tres/'+f,tres[f]);
pon('abre.mjs',`// Abre el laboratorio: node abre.mjs, y en el navegador http://127.0.0.1:8393
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.dirname(fileURLToPath(import.meta.url)),T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp'},P=+process.env.PUERTO||8393;
http.createServer((q,r)=>{let u;try{u=decodeURIComponent(q.url.split('?')[0])}catch{u='/x'}if(u==='/'){r.writeHead(302,{location:'/nosala/laboratorio.html'});return r.end()}const f=path.join(R,u);if(!f.startsWith(R+path.sep)){r.writeHead(403);return r.end()}fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(P,'127.0.0.1',()=>console.log('http://127.0.0.1:'+P));
`);
pon('EMPIEZA.md',`# Laboratorio del soldado, copia para trabajar con varias IA
Es una copia de trabajo de \`nosala/lab\` (repositorio alvariitoSW/Bot-travian). Lo que se cambie aquí **no llega al juego**: se propone, y quien dirige el proyecto decide.

1. Lee \`nosala/lab/LEEME.md\`. Ahí están las reglas, el formato de las propuestas y los topes de cada articulación.
2. Hace falta Node 18 o más. \`node nosala/lab/revisa.mjs\` mide los 29 movimientos; \`node abre.mjs\` enseña la página.
3. Deja lo tuyo en \`propuestas/<tu nombre>/\`: un \`.json\` por propuesta y un \`.md\` con la orden que usaste y los números de antes y después.

## Reparto
- **Una propone.** Busca los giros que quitan un fallo y manda la propuesta con sus números.
- **Otra intenta tumbarla.** Vuelve a medirla con \`revisa.mjs --propuesta\` y la mira en la página, de lado y de espaldas. Dice qué empeora. No arregla nada.
- **Otra junta.** Se queda con lo que ha pasado las dos cosas y escribe un resumen de diez líneas, en español llano.

## Primer encargo
**Sentarse.** Ya corregido, la cadera izquierda gira hasta 30 grados más de lo que da un cuerpo. Encontrar qué lo causa y proponer cómo quitarlo sin que los pies patinen ni las manos entren en las piernas.
\`node nosala/lab/revisa.mjs sentado --detalle\`
Está bien hecho si la fila «propuesta, corregida» baja en «dobla mal», no sube en «se atraviesa» y, mirándolo, sigue pareciendo una persona que se sienta. Si con giros fijos no se puede, decirlo y explicar qué habría que rehacer también vale.
`);
let n=0,s=0;const cu=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?cu(p):(n++,s+=fs.statSync(p).size)}};cu(D);console.log(`${D}: ${n} archivos, ${(s/1e6).toFixed(1)} MB`);
