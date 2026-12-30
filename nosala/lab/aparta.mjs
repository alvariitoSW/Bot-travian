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
for(const f of['pasa.py','lee.py','lista2.py','cuece2.py','reales.py','mira.py','ficha.py','propuesta.py'])pon('nosala/horno/cuerpo/'+f,fs.readFileSync(path.join(A,'horno/cuerpo',f),'utf8').replace("'/home/user/Bot-travian/nosala/datos/indice.json'","os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../datos/indice.json')"));
for(const f of['lab/LEEME.md','lab/METODO.md',...fs.readdirSync(L+'/encargos').map(f=>'lab/encargos/'+f),'lab/lista.json','lab/propuestas.json',...fs.readdirSync(L+'/datos').map(f=>'lab/datos/'+f),...['env.rgbe','sol_c.webp','sol_n.webp','sol_o.webp','esc_c.webp','esc_n.webp','esc_o.webp','piel_c.webp','piel_n.webp','indice.json','mundo.bin',...['mov','mov2','ges','esp','ropa','piel'].flatMap(k=>[k+'.json',k+'.bin'])].map(f=>'datos/'+f)])pon('nosala/'+f,fs.readFileSync(path.join(A,f)));
pon('nosala/laboratorio.html',fs.readFileSync(A+'/laboratorio.html','utf8').replace(/\/_g\/npm\/node_modules\/three\/build\//,'../tres/'));
for(const f in tres)pon('tres/'+f,tres[f]);
pon('abre.mjs',`// Abre el laboratorio: node abre.mjs, y en el navegador http://127.0.0.1:8393
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.dirname(fileURLToPath(import.meta.url)),T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp'},P=+process.env.PUERTO||8393;
http.createServer((q,r)=>{let u;try{u=decodeURIComponent(q.url.split('?')[0])}catch{u='/x'}if(u==='/'){r.writeHead(302,{location:'/nosala/laboratorio.html'});return r.end()}const f=path.join(R,u);if(!f.startsWith(R+path.sep)){r.writeHead(403);return r.end()}fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(P,'127.0.0.1',()=>console.log('http://127.0.0.1:'+P));
`);
pon('EMPIEZA.md',`# Los movimientos de Nosala, copia para trabajar con varias IA
Es una copia de trabajo de \`nosala/lab\` (repositorio alvariitoSW/Bot-travian). **Hasta el 13 de enero de 2027 aquí solo se propone:** nada de esto llega al juego hasta que quien dirige el proyecto lo mira y le pone nota.

**No hace falta ejecutar nada.** Cada encargo de \`nosala/lab/encargos/\` lleva dentro los datos y los números de hoy. Las pruebas las pasa Claude al recogerlo.

## Quién hace qué
1. **ChatGPT (Codex) y Antigravity hacen el mismo encargo, cada una por su lado,** sin leer la respuesta de la otra.
2. **Después se cambian los papeles:** cada una intenta tumbar la propuesta de la otra. No la arregla: dice en qué segundo falla y por qué. Si no encuentra nada, dice qué ha mirado.
3. **Claude cuece las dos,** las mide, las mira en vídeo de lado y de frente, y las pasa por un examen a ciegas junto a la de ahora. Si una gana y cumple el listón, la sube. Si no gana ninguna, se queda la que hay y se dice por qué.

## Los encargos, por orden. Uno cada vez
- **S1-levantarse.md** · soldado: levantarse del suelo, dolorido.
- **E1-actores-enemigos.md** · enemigos: elegir los actores. Se puede hacer a la vez que S1.
- **S2-lanzar.md** · soldado: tirar la jabalina.
- **S3-clavar.md** · soldado: clavar una estaca.

## Dónde se deja
En \`propuestas/\`, con tu nombre delante. No cambies nada de fuera de esa carpeta. Pon COMPROBADO solo en lo que hayas hecho de verdad; lo demás, SUPUESTO.
Para saber más: \`nosala/lab/METODO.md\` (cómo se hace un movimiento y el listón) y \`nosala/lab/LEEME.md\` (topes de cada articulación).

## Nunca
Movimientos o piezas de juegos comerciales. Claves, contraseñas ni datos personales. Subir ramas o tocar el repositorio. Aflojar un tope para que salga verde: si crees que un tope está mal, dilo con una fuente.

## Para quien sí pueda ejecutar (Node 18 o más; Python con numpy y scipy)
    node abre.mjs                                                          la página, en http://127.0.0.1:8393
    node nosala/lab/revisa.mjs                                             la prueba del cuerpo, los 30 movimientos
    python3 nosala/horno/cuerpo/propuesta.py salida propuestas/x-S1.json   cocer una propuesta (capturas en bvh/)
    node nosala/lab/revisa.mjs --banco salida/reales --haz x-S1 --detalle
Las capturas: https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/140/140_04.bvh (la carpeta, siempre con tres cifras).
`);
pon('propuestas/LEEME.md','Aquí van las respuestas de los encargos, con el nombre de cada IA delante.\n');
let n=0,s=0;const cu=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);e.isDirectory()?cu(p):(n++,s+=fs.statSync(p).size)}};cu(D);console.log(`${D}: ${n} archivos, ${(s/1e6).toFixed(1)} MB`);
