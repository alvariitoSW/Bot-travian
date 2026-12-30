// Abre nosala/sentado.html y juega el tramo entero, sin tocar el juego. Desde la raíz del repositorio:
//   npm i --no-save three@0.188 playwright && npx playwright install chromium
//   node nosala/auditoria-sentado/robot.cjs [carpeta para capturas]        → juega y dice el estado tras cada tramo
//   node nosala/auditoria-sentado/robot.cjs --sirve                        → solo sirve: http://localhost:8123/nosala/sentado.html
const http=require('http'),fs=require('fs'),path=require('path'),RAIZ=path.resolve(__dirname,'../..'),TRES=path.resolve(require.resolve('three'),'../../..'),T={html:'text/html',js:'text/javascript',mjs:'text/javascript',json:'application/json',jpg:'image/jpeg',webp:'image/webp'};
const sv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),[b,k]=u.startsWith('/_g/npm/node_modules/')?[TRES,21]:[RAIZ,1],f=path.normalize(path.join(b,u.slice(k)));if(!f.startsWith(b)){r.writeHead(403);return r.end()}fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(e?'':d)})}).listen(8123,'127.0.0.1');
if(process.argv[2]!=='--sirve')(async()=>{const OUT=process.argv[2];if(OUT)fs.mkdirSync(OUT,{recursive:true});
const b=await require('playwright').chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:800,height:450}});p.on('pageerror',e=>console.log('ERROR',e.message));
await p.goto('http://localhost:8123/nosala/sentado.html');await p.click('#en');await p.waitForFunction('window.NOSALA&&document.body.dataset.p==="isla"||window.__f',null,{timeout:300000});await p.waitForTimeout(1000);
await p.evaluate(`(()=>{const N=NOSALA,Y=window.Y=N.Y,M=N.M;window.Tr=N.Tr;window.f=()=>Y.tr.p.map(v=>v.toFixed(2)).join(' ')+' '+Y.tr.est;const dib=M.dibuja;M.dibuja=()=>{};requestAnimationFrame=()=>0;window.foto=()=>dib(1/30,Y.so.o.position);
window.R={dt:1/30,t:0,un(m){const s=Y.s;if(m.a){const dx=m.a[0]-s.x,dz=m.a[1]-s.z,l=Math.hypot(dx,dz)||1;m={...m,ox:dx/l,oz:dz/l,z:1,x:0};const v=Y.viga;if(v){m.ox-=v.la[0]*v.e*1.5;m.oz-=v.la[1]*v.e*1.5}}this.t+=this.dt;N.cuadro(this.dt,m)},
ve(x,z,o={}){let n=0;while(n++<14/this.dt){if(Y.tr.est==='suelo'&&Math.hypot(x-Y.s.x,z-Y.s.z)<(o.r||.28))return true;this.un({a:[x,z]})}return'NO '+f()},
con(m,s,q){for(let i=0;i<s/this.dt;i++){this.un(m);if(q&&Y.tr.est===q)return true}return f()},salta(m){return Y.salta({x:0,z:0,ox:0,oz:0,...m})},
/* si resbala y queda colgado, vuelve a subir con el salto, como el jugador */viga(){let n=0;for(let k=0;k<6;k++){let i=0;while(i++<240&&Y.tr.est!=='barra'){if(Y.tr.est==='suelo'&&Math.hypot(5-Y.s.x,-24.9-Y.s.z)<.28)return'resbalones: '+n;R.un({a:[5,-24.9]})}n++;R.con({},.6);R.salta({});R.con({},1)}return'NO '+f()},
gatera(q){let i=0;while(Y.tr.est!=='gatera'&&i++<300)R.un({a:[6.3,-25.9]});i=0;while(Y.tr.est==='gatera'&&i++<q)R.un({ox:0,oz:0,z:1,x:0});return f()}}})()`);
for(const[n,q]of RUTA){const r=await p.evaluate(`(()=>{const r=(()=>${q})();foto();return JSON.stringify(r)+'  t='+R.t.toFixed(0)+' s'})()`);console.log(n.padEnd(12),r);if(OUT)await p.screenshot({path:path.join(OUT,n+'.jpg'),type:'jpeg'})}
console.log(await p.evaluate('window.__f||"sin errores"'));await b.close();sv.close()})();
const RUTA=[
['raja',"[R.con({},.5),R.con({ox:0,oz:0,z:1,x:0},12,'suelo'),R.con({ox:1,oz:0},.6)]"],
['sala',"[R.ve(-6,-12),R.con({},2.5),R.ve(-3,-12.4),R.ve(-2.9,-15)]"],
['regazo',"[R.ve(-2.9,-20.8),R.salta({ox:0,oz:-1}),R.con({},.9),R.con({z:1},4,'suelo')]"],
['pared',"[R.ve(-.6,-22.9),R.ve(-.6,-23.9),R.ve(-1,-24.4),R.con({ox:0,oz:-1},.3),R.salta({ox:0,oz:-1}),R.con({},1),R.con({z:1},11,'suelo')]"],
['viga',"[R.ve(-1.6,-25.6),R.ve(.4,-25.9),R.ve(1.2,-25.15),R.ve(3.2,-25.02,{r:.15}),R.viga()]"],
['gatera',"[R.ve(6.4,-25.2),R.gatera(400),R.con({ox:-1,oz:0},.8)]"],
['cuarto',"[R.ve(1.5,-29),R.ve(7,-29.1),R.ve(9.9,-28.3),R.ve(10.8,-26.6),R.ve(10.7,-24.95),R.con({},.5)]"],
['soga-atada',"[Tr.toca(),R.con({},2.3),Tr.toca(),R.con({},2.3),Tr.toca(),R.con({},11)]"],
['chimenea',"[R.ve(13.05,-25),R.salta({ox:0,oz:1}),R.con({z:1},15,'suelo')]"],
['losa',"[R.ve(13.1,-29.9),R.ve(2.9,-29.9),R.ve(2.7,-27.4),R.ve(2.7,-26.6),R.con({},1.5),(()=>{let i=0;while(Y.s.z<-25.15&&i++<90)R.un({ox:0,oz:1,z:1,x:0,corre:1})})(),R.salta({ox:0,oz:1}),R.con({},1.2),R.con({z:1},3)]"],
['esquina',"[(()=>{let i=0;while(i++<260&&!(Y.s.z>-21.65&&Y.tr.est==='cuelga'))R.un({x:-1})})(),f()]"],
['mirador',"(()=>{let i=0;R.con({z:1},1);while(i++<300&&Y.tr.h&&!Y.tr.busca(0,0,true,true))R.un({});return[Y.salta({x:0,z:-1,ox:0,oz:0}),R.con({},.7),R.con({z:1},4,'suelo')]})()"],
['bajada',"[R.ve(7,-20.3),Tr.toca(),R.con({},1),R.ve(6.65,-19.3,{r:.12}),R.salta({ox:0,oz:1}),R.con({z:-1},17,'suelo')]"],
['salida',"[R.ve(3,-15),R.ve(-5,-13.2),R.ve(-9.2,-12.1),R.con({ox:-1,oz:0},3),f()]"]];
