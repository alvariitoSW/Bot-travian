// graba escenas con el motor de verdad, en silencio, para medirlas. node prueba.cjs
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const ES={ // [segundo, estado]
 hoguera:[175,[[0,{dia:0}]]], calma:[70,[[0,{}]]], sube:[60,[[0,{}],[8,{peligro:.4}],[24,{peligro:.7}],[38,{peligro:1}],[50,{peligro:0}]]], baja:[45,[[0,{peligro:1}],[15,{peligro:0}]]], susto:[25,[[0,{}],[9,{peligro:1}]]],
 dios:[60,[[0,{}],[6,{dios:1}],[32,{dios:1,ira:1}]]], cueva:[50,[[0,{}],[6,{cueva:.6,lado:-1}],[24,{cueva:1,dentro:1}],[38,{cueva:1,dentro:1,peligro:.7}]]], recuerdo:[45,[[0,{}],[5,'recuerdo']]], todo:[30,[[0,{peligro:1,dios:1,ira:1,cueva:1,dentro:1}]]], eterno:[100,[[0,{peligro:.45}]]]};
(async()=>{const s=http.createServer((q,r)=>{const f=path.join(__dirname,'pag',decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('.js')?'text/javascript':f.endsWith('html')?'text/html':'application/octet-stream'});r.end(d)})}).listen(8123);
 fs.writeFileSync(__dirname+'/pag/vacia.html','<!doctype html>');const b=await chromium.launch(),quiero=process.argv.slice(2);fs.mkdirSync(__dirname+'/esc',{recursive:true});
 await Promise.all(Object.entries(ES).filter(([n])=>!quiero.length||quiero.includes(n)).map(async([n,[seg,pasos]])=>{const p=await b.newPage();p.on('console',m=>console.log(n,m.text()));p.on('pageerror',e=>console.log(n,'ERROR',e.message));await p.goto('http://localhost:8123/vacia.html');
  const r=await p.evaluate(async([seg,pasos])=>{const {musica}=await import('/musica.js');const c=new OfflineAudioContext(2,seg*44100,44100);let x=7;const azar=()=>(x=(x*16807)%2147483647)/2147483647;const mu=await musica({ctx:c,azar,pausas:.6});const di=[];let i=0;
   for(let k=1;k<seg*10;k++){const t=k/10;c.suspend(t).then(()=>{while(i<pasos.length&&t>=pasos[i][0]){const o=pasos[i++][1];o==='recuerdo'?mu.recuerdo():mu.pon(o)}mu.tic();if(di.at(-1)?.[1]!==mu.dice)di.push([t,mu.dice]);c.resume()})}
   const b=await c.startRendering(),o=new Int16Array(b.length*2),A=b.getChannelData(0),B=b.getChannelData(1);let pk=0;for(let i=0;i<b.length;i++){pk=Math.max(pk,Math.abs(A[i]),Math.abs(B[i]));o[2*i]=Math.max(-1,Math.min(1,A[i]))*32767;o[2*i+1]=Math.max(-1,Math.min(1,B[i]))*32767}
   let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return{pk,di,s:btoa(s)}},[seg,pasos]);
  fs.writeFileSync(`${__dirname}/esc/${n}.raw`,Buffer.from(r.s,'base64'));console.log(n,'pico',r.pk.toFixed(2),r.di.map(d=>d.join(' ')).join(' · '))}));
 await b.close();s.close()})()
