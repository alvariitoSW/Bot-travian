// Graba el recorrido fotograma a fotograma, con paso de tiempo fijo y la vista que lleva el juego: node nosala/gigante/video.cjs <carpeta> <carpeta npm con three> [nombre de un trozo…]
// Deja un .mp4 por trozo; luego se juntan. Va despacio (sin tarjeta gráfica, casi un segundo por fotograma): se puede partir en varias órdenes, cada una con sus trozos.
const http=require('http'),fs=require('fs'),path=require('path'),{spawnSync}=require('child_process'),RAIZ=path.resolve(__dirname,'../..'),OUT=process.argv[2],NPM=process.argv[3],SOLO=process.argv.slice(4),TIP={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.webp':'image/webp'},FPS=+process.env.FPS||24;
/* [nombre, desde qué punto, lo que hace antes sin grabar, lo que graba] */
const T=[['01-despierta','',`await NADA(.3)`,`await HASTA(()=>C().D.fin,8);await NADA(6)`],
 ['02-escala','arena',`await HASTA(()=>D('pie del andamio')<2.6,20,1)`,`await SIGUE(6)`],
 ['03-mar','3 al pie',`await NADA(9.5);await HASTA(()=>C().s.y>20.4,20,1)`,`await SIGUE(6)`],
 ['04-aves','lo alto del andamio',`await NADA(.3)`,`await SIGUE(5.5)`],
 ['05-cara','torre 2b',`await NADA(.2)`,`await SIGUE(10)`],
 ['06-calle','puerta de la calle',`await NADA(.2)`,`await SIGUE(8)`],
 ['07-mirador','fin del soportal',`await NADA(.2)`,`await SIGUE(11)`],
 ['08-brazo','hombro',`await NADA(.2)`,`await SIGUE(4.5)`],
 ['09-cuelga','el pescante',`await NADA(.2);await HASTA(()=>C().lleva>=3,20,1)`,`await SIGUE(6)`],
 ['10-baja','el pescante',`await HASTA(()=>C().sube&&C().s.y<14,90,1)`,`await SIGUE(4)`],
 ['11-fin','el pescante',`await HASTA(()=>C().s.y<4.2,120,1)`,`await HASTA(()=>C().estado().fin,12,1);await NADA(6.5)`]];
const sv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=u.startsWith('/_g/npm/')?path.join(NPM,u.slice(8)):path.join(RAIZ,u);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':TIP[path.extname(f)]||'application/octet-stream'});r.end(b)})}).listen(0,'127.0.0.1');
(async()=>{await new Promise(r=>sv.listening?r():sv.on('listening',r));fs.mkdirSync(OUT,{recursive:true});const b=await require('playwright').chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const[n,de,antes,graba]of T){if(SOLO.length&&!SOLO.some(s=>n.startsWith(s)))continue;const p=await b.newPage({viewport:{width:1280,height:720}}),dir=path.join(OUT,n);fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);let k=0;await p.exposeFunction('GUARDA',s=>fs.writeFileSync(path.join(dir,String(k++).padStart(5,'0')+'.jpg'),Buffer.from(s.slice(23),'base64')));p.on('pageerror',e=>console.log('ERROR',e.message));
await p.goto(`http://127.0.0.1:${sv.address().port}/nosala/nosala.html?graba&cap=gigante&c=${process.env.CAL||.85}&h=720`);await p.waitForFunction('window.listo||window.__f',null,{timeout:300000,polling:500});const t0=Date.now();
await p.evaluate(`(async()=>{const N=NOSALA,M=N.M,dib=M.dibuja,{RUTA,ESCALAS}=await import('./gigante/ruta.js'),cv=M.gl.canvas,PT=n=>RUTA.find(o=>o.n===n),Z={ox:0,oz:0,x:0,z:0};window.requestAnimationFrame=()=>0;M.dibuja=()=>{};let rec=false;const dt=1/${FPS};
 window.C=()=>N.cap;const s=()=>N.cap.s;window.D=n=>Math.hypot(PT(n).p[0]-s().x,PT(n).p[2]-s().z);
 const hacia=(x,z)=>{const y=N.cap.cam.yaw,dx=x-s().x,dz=z-s().z,l=Math.hypot(dx,dz)||1,ox=dx/l,oz=dz/l;return{ox,oz,x:-(ox*Math.cos(y)-oz*Math.sin(y)),z:ox*Math.sin(y)+oz*Math.cos(y),q:.75}};window.HACIA=n=>hacia(PT(n).p[0],PT(n).p[2]);
 window.UN=async m=>{N.paso(dt,m);if(rec){dib(dt,N.cap.foco());await GUARDA(cv.toDataURL('image/jpeg',.93))}};
 window.NADA=async t=>{for(let i=0;i<t/dt;i++)await UN(Z)};/* la tecla de andar, y nada más: el camino y la vista los lleva el juego */const W_=()=>{const y=N.cap.cam.yaw;return{x:0,z:1,ox:Math.sin(y),oz:Math.cos(y),q:1}};window.SIGUE=async t=>{for(let i=0;i<t/dt;i++)await UN(W_())};window.HASTA=async(f,t,w)=>{for(let i=0;i<t/dt&&!f();i++)await UN(w?W_():Z)};window.VA=async(n,t)=>{for(let i=0;i<t/dt&&D(n)>.42;i++)await UN(HACIA(n))};window.RUTA_=async n=>{for(let k=N.cap.Q.aqui+1;k<RUTA.length;k++){await VA(RUTA[k].n,30);if(RUTA[k].n===n)break}};
 window.VAP=async(x,z,t)=>{for(let i=0;i<t/dt&&Math.hypot(x-s().x,z-s().z)>.3;i++)await UN(hacia(x,z))};/* como con el ratón: gira la vista con arranque y frenada */window.MIRA=async(yw,pt,t)=>{const c=N.cap.cam,y0=c.yaw,p0=c.pit,d=Math.atan2(Math.sin(yw-y0),Math.cos(yw-y0)),n=Math.round(t/dt);for(let i=1;i<=n;i++){const k=i/n,q=k*k*(3-2*k);c.yaw=y0+d*q;c.pit=p0+(pt-p0)*q;await UN(Z)}};
 const esc=(d)=>async(id,t)=>{const e=ESCALAS.find(e=>e.id===id);let a=0;for(let i=0;i<t/dt;i++){const u=N.cap.sube;if(u){a=1;await UN({ox:Math.sin(N.cap.cam.yaw)*d,oz:Math.cos(N.cap.cam.yaw)*d,x:0,z:d,q:.8})}else if(a)break;else await UN(hacia(s().x+Math.sin(e.mira)*d,s().z+Math.cos(e.mira)*d))}};window.SUBE=esc(1);window.BAJA=t=>esc(-1)('larga',t);
 window.EMPIEZA=()=>{for(let i=0;i<8;i++){M.cam.updateMatrixWorld();N.cap.g.paso(.4,N.cap.foco())}for(let i=0;i<2;i++)dib(1e-3,N.cap.foco());rec=true};${de?`await N.cap.ve(${JSON.stringify(de)});`:''}${antes};EMPIEZA();${graba}})()`);
await p.close();const r=spawnSync('ffmpeg',['-y','-loglevel','error','-framerate',''+FPS,'-i',path.join(dir,'%05d.jpg'),'-vf','scale=1280:720','-c:v','libx264','-crf','17','-preset','fast','-pix_fmt','yuv420p',path.join(OUT,n+'.mp4')]);console.log(n,k,'fotogramas',((Date.now()-t0)/1e3).toFixed(0)+' s',String(r.stderr||''))}
await b.close();sv.close()})().catch(e=>{console.log(e);process.exit(1)});
