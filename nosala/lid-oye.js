// Cómo suena la lid: el hierro, el escudo en el brazo, el barro, el aliento dentro del casco y la batalla de lejos. Las muestras, en datos/lid-son.bin (se fabrican en horno/lid/sonido).
//   const S=await oye(so,{lee});            so: la mesa de sonido.js; con null no suena nada y nada falla
//   S.da('escudo',{v,x,y,z})                un golpe suelto; sin x,z suena en ti. v: volumen (1); dentro:true, por el hueso (el casco que rueda junto a tu oreja, aunque ahoga esté puesto). Devuelve {para(seg)}
//   S.suceso(q,N)                           (añadido) lo mismo, pero le pasas cada suceso de filo.js (N.suc) y él elige qué suena, dónde y cuánto
//   S.batalla(k)  S.ahoga(k)  S.corazon(k)  S.resuella(k)  S.casco(k)    de 0 a 1, se quedan puestos y se mueven solos sin saltos
//   S.paso(dt,V)                            una vez por cuadro, con V de lid-vista.js: coloca los oídos, echa tus pasos y tu aliento
// La mesa: fuera (mundo) y batalla pasan por el tapón de los oídos (ahoga); el cuerpo (aliento, corazón, voz) se tapa menos, porque se oye por dentro. Todo a un limitador propio y de ahí al volumen general.
// Reparto: tu escudo, lo más fuerte; detrás, el escudazo y la herida; después su escudo y las hojas; pasos y aliento, por debajo; la batalla, un fondo que se agacha un instante cuando te dan.
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),DB=x=>10**(x/20),az=(a,b)=>a+Math.random()*(b-a),lp=(a,b,t)=>a+(b-a)*t;
// nombre: [volumen dB, metros sin perder, cuánto pierde, variación de tono, importancia, bus: f fuera, c cuerpo, segundos que el fondo se agacha]
const N={escudo:[8.5,1.5,.8,.05,9,'f',.5],escudazo:[4.5,1.5,.8,.05,9,'f',.45],bronce:[2.5,1.5,.9,.06,8,'f',.2],hierro:[1,1.5,.9,.06,8,'f',.2],roza:[1,1.5,1,.08,4,'f',0],maza:[1,1.5,.8,.02,10,'c',2.2],
 aire:[1,1.5,1,.08,4,'f',0],peso:[2,1.5,1,.05,5,'f',0],carne:[3,1.5,.9,.06,8,'f',.15],cae:[2.5,2,.9,.05,7,'f',.2],barro:[-2.5,1.6,1.1,.07,2,'f',0],charco:[-1,1.6,1.1,.07,2,'f',0],rueda:[2.5,1.5,1,.04,6,'f',0],recoge:[0,1.5,1,.04,5,'f',0],arreo:[2,1.5,1.2,.08,1,'f',0],
 espira:[0,1,1,.05,3,'c',0],aspira:[0,1,1,.05,3,'c',0],esfuerzo:[-1,1,1,.05,6,'c',0],quejido:[0,1,1,.04,9,'c',.3],ahogo:[1,1,1,.03,9,'c',0],
 rival_e:[0,2,.9,.05,6,'f',0],rival_q:[1,2,.9,.05,7,'f',0],rival_m:[1,2,.8,.04,8,'f',0],resopla:[0,1.5,1.2,.05,3,'f',0],reta:[.5,3,.8,.04,7,'f',0],corazon:[0,1,1,.02,6,'c',0]};
const OTRO={paso:'barro',agua:'charco',tajo:'aire',cuerpo:'cae',casco:'maza',herida:'quejido',espada:'recoge',muere:'rival_m',dolor:'quejido',casco_suelo:'rueda',cuerpo_barro:'cae',coge:'recoge',hoja:'aire',respira:'aspira',grito:'reta',habla:'resopla'}; // otros nombres que alguien puede pedir
const MAX=14;
export async function oye(so,{lee=async f=>(await fetch('datos/'+f)).arrayBuffer(),hondo=null}={}){
 const nada={para(){}},mudo={da:()=>nada,suceso(){},batalla(){},ahoga(){},corazon(){},resuella(){},casco(){},paso(){},tira(){},nombres:Object.keys(N),voces:()=>0};
 if(!so?.ctx)return mudo;
 const ctx=so.ctx,fuera_=!!ctx.startRendering,B={};
 try{const[j,b]=await Promise.all([lee('lid-son.json'),lee('lid-son.bin')]),I=JSON.parse(new TextDecoder().decode(j)).s;await Promise.all(Object.entries(I).map(async([n,s])=>{B[n]=await Promise.all(s.m.map(([p,l])=>ctx.decodeAudioData(b.slice(p,p+l))));B[n].lazo=s.lazo}))}catch(e){console.warn('La lid, sin sonido: '+(e.message||e));return mudo}
 const suyo=[],G=(v,a)=>{const g=ctx.createGain();g.gain.value=v;if(a)g.connect(a);suyo.push(g);return g},F=(t,f,a,q=.5,g=0)=>{const b=ctx.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=g;b.connect(a);suyo.push(b);return b};
 // ---------- mesa ----------
 const sal=G(DB(-2),so.salida||ctx.destination),tope=ctx.createWaveShaper(),C=new Float32Array(1025);for(let i=0;i<1025;i++){const x=i/512-1,a=Math.abs(x);C[i]=Math.sign(x)*(a<.6?a:.6+.26*Math.tanh((a-.6)/.26))}tope.curve=C;tope.connect(sal);
 const lim=ctx.createDynamicsCompressor();for(const[k,v]of Object.entries({threshold:-9,knee:8,ratio:8,attack:.004,release:.18}))lim[k].value=v;const quita=G(DB(-1.6),tope);lim.connect(quita);suyo.push(tope,lim); // el limitador del navegador sube solo: aquí se le quita
 const tap2=F('lowpass',2e4,lim,.5),tapon=F('lowpass',2e4,tap2,.7),yelmo=F('highshelf',2200,tapon,.5,0),fuera=G(1,yelmo),bat=G(1,yelmo),tapC=F('lowpass',3400,lim,.5),cuerpo=G(1,tapC),zum=G(0,lim);
 const va=(P,v,t=.12)=>{if(Math.abs((P._v??1e9)-v)>Math.abs(v)*.01+1e-5){P._v=v;P.setTargetAtTime(v,ctx.currentTime,t)}};
 const pone=(p,x,y,z)=>{if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z)},sitio=(x,y,z,r,c,a)=>{const p=ctx.createPanner();p.panningModel='equalpower';p.distanceModel='inverse';p.refDistance=r;p.rolloffFactor=c;p.maxDistance=120;pone(p,x,y,z);p.connect(a);return p};
 // ---------- lechos: golpes, voces y mar, cada uno dos veces y desde sitios distintos, con largos que no casan ----------
 const lechos=[];const lecho=(n,v,a,des,tono=1,pan=null)=>{const b=B[n];if(!b?.lazo)return null;const s=ctx.createBufferSource(),[i,f]=b.lazo,g=G(v,null);s.buffer=b[0];s.loop=true;s.loopStart=i;s.loopEnd=f;s.playbackRate.value=tono;s.connect(g);if(pan!==null){const p=ctx.createStereoPanner?ctx.createStereoPanner():null;if(p){p.pan.value=pan;g.connect(p);p.connect(a);suyo.push(p)}else g.connect(a)}else g.connect(a);s.start(0,i+des*(f-i));lechos.push(s);return g};
 const gGol=G(0,bat),gVoc=G(0,bat),gMar=G(0,bat);lecho('lid_golpes',.8,gGol,0,1,-.45);lecho('lid_golpes',.62,gGol,.53,.89,.55);lecho('lid_voces',.8,gVoc,.2,1,.35);lecho('lid_voces',.6,gVoc,.71,.92,-.5);lecho('lid_mar',.8,gMar,0,1,-.3);lecho('lid_mar',.6,gMar,.47,.93,.4);lecho('zumbido',1,zum,0);
 // ---------- voces sueltas ----------
 const vivas=new Set(),ult={},L={x:0,y:1.6,z:0,s:0,c:1};let agacha=0,muerto=false;
 const elige=n=>{const k=B[n].length,u=ult[n]??=[];let i=0;if(k>1)do i=Math.floor(Math.random()*k);while(u.includes(i));u.push(i);while(u.length>Math.min(3,k-1))u.shift();return B[n][i]},suena=()=>!muerto&&(fuera_||ctx.state==='running');
 function da(n,{v=1,x,y,z,tono=1,dentro=false}={}){n=N[n]?n:OTRO[n];const c=N[n];if(!c||!B[n]||!suena()||!(v>0))return nada;const[db,ref,cae,dt,imp,bus,ag]=c,lejos=x!==undefined&&z!==undefined&&bus==='f'&&!dentro;let corte=2e4,k=1;
  if(lejos){const dx=x-L.x,dy=(y??1.2)-L.y,dz=z-L.z,d=Math.hypot(dx,dy,dz)||.01,tras=cl(-(dx*L.s+dz*L.c)/d);k=ref/(ref+cae*Math.max(0,d-ref));corte=16000/(1+d*.07)*(1-.5*tras)}
  const fz=DB(db)*v*k;if(fz<.004)return nada;const pe=imp+20*Math.log10(fz)/6;if(vivas.size>=MAX){let m=null;for(const q of vivas)if(!m||q.pe-(ctx.currentTime-q.t)*6<m.pe-(ctx.currentTime-m.t)*6)m=q;if(m.pe-(ctx.currentTime-m.t)*6>pe)return nada;m.para(.03)}
  const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=elige(n);s.playbackRate.value=tono*(1+az(-dt,dt));f.type='lowpass';f.Q.value=.4;f.frequency.value=corte;g.gain.value=DB(db+az(-1,.6))*v;s.connect(f);f.connect(g);const p=lejos?sitio(x,y??1.2,z,ref,cae,fuera):null,a=bus==='c'||dentro?cuerpo:fuera;if(p)g.connect(p);else g.connect(a);
  if(ag)agacha=Math.max(agacha,ag*Math.min(1.3,v*k));const q={pe,t:ctx.currentTime,para(t=.12){if(q.fin)return;q.fin=1;vivas.delete(q);g.gain.setTargetAtTime(0,ctx.currentTime,t/3);s.stop(ctx.currentTime+t*2)}};s.onended=()=>{q.fin=1;vivas.delete(q);s.disconnect();f.disconnect();g.disconnect();p?.disconnect()};vivas.add(q);s.start();return q}
 // ---------- lo que pasa en las reglas ----------
 const cola=[];const luego=(t,n,o)=>cola.push([t,n,o]),en=(e,y=1.2,k=1)=>({x:e.x,y,z:e.z,v:k});
 /** un suceso de filo.js. Lo que suena un poco después (el casco del que cae, su quejido) queda en cola */
 function suceso(q,R){const e=q.e,j=R?.j,k=j?.ac;switch(q.t){
  case'avisa':da('rival_e',en(e,1.5,q.n==='carga'?1:.7));luego(Math.max(.02,(q.pre||.5)-.16),q.n==='carga'?'peso':'aire',en(e,1.3,.9));if(Math.random()<.4)da('arreo',en(e,1.2,.8));break;
  case'para_tu':{const b=q.brazo??1;da('escudo',{...(e?{x:(L.x*2+e.x)/3,y:1.25,z:(L.z*2+e.z)/3}:{}),v:.92+.25*(1-b)});if(Math.random()<.45)luego(.05,'hierro',{...en(e,1.2,.35)});if(Math.random()<.35)luego(.10,'esfuerzo',{v:.55});break}
  case'para_el':if(q.con==='escudo'||q.con===undefined||q.con==='aspis'){da('bronce',en(e,1.2));if(Math.random()<.3)luego(.06,'roza',en(e,1.2,.7))}else da('hierro',en(e,1.3));break;
  case'hiere':da('carne',en(e,q.zona==='pierna'?.6:1.2,1));luego(.05,'rival_q',en(e,1.5,q.queda<=0?.6:1));break;
  case'escudazo':da('escudazo',en(e,1.2));luego(.07,'rival_q',en(e,1.5,q.abre?.9:.5));break;
  case'herida':da('carne',{v:.75});luego(.06,'quejido',{v:1});break;
  case'acto':if(q.n==='golpe'){const pe=q.k==='peso'||q.i===3;luego(Math.max(.01,(q.pre||.3)-.13),pe?'peso':'aire',{v:pe?1:.9});if(pe||Math.random()<.4)luego(Math.max(.01,(q.pre||.3)-.10),'esfuerzo',{v:pe?1:.6})}else if(q.n==='empuja'||q.n==='remata'){luego(.08,'esfuerzo',{v:.9});da('arreo',{v:1})}else if(q.n==='saca')da('roza',{v:.5});break;
  case'falla':da('aire',e?en(e,1.3,.7):{v:.6});break;
  case'quitado':da('hierro',e?en(e,1.3):{v:.9});luego(.03,'roza',e?en(e,1.3,.9):{v:.7});break;
  case'justo':luego(.02,'roza',{v:.8});break;
  case'rodilla':da('barro',{v:1.3});da('arreo',{v:1});luego(.08,'esfuerzo',{v:.8});break;
  case'cae':luego(.10,'rival_m',en(e,1.3));luego(.55,'cae',en(e,.2));luego(.80,'rueda',en(e,.1,.6));break;
  case'rehace':da('arreo',en(e||{x:L.x,z:L.z},1,.9));break;
  case'vencido':da('quejido',{v:1});luego(.4,'cae',{v:1});break;
  case'sin_aliento':da('ahogo',{v:.6});break}}
 // ---------- mandos ----------
 const A={bat:0,aho:0,cor:0,res:.3,yel:1},Q={...A};let tR=.4,saca=true,tC=.3,pas=null,fas=null,ruO=.5,ru=.5,tRu=0,acV=null;
 // lo que piden de fuera: si ya ponen ellos el paso, el mío calla (no suenan dos); el mazazo en tu casco, el casco que rueda y tu cuerpo en el barro se oyen por el hueso
 let tPie=-9;const pide=(n,o={})=>{if((OTRO[n]||n)==='barro'||(OTRO[n]||n)==='charco')tPie=ctx.currentTime;return da(n,n==='casco_suelo'||n==='casco'||n==='cuerpo_barro'&&o.x===undefined?{...o,dentro:true}:o)};
 return{da:pide,suceso,batalla(k){A.bat=cl(k)},ahoga(k){A.aho=cl(k)},corazon(k){A.cor=cl(k)},resuella(k){A.res=cl(k)},casco(k){A.yel=cl(k)},nombres:Object.keys(N),voces:()=>vivas.size,hay:n=>!!B[N[n]?n:OTRO[n]],
  paso(dt,V){if(muerto)return;dt=Math.min(dt,.1);const p=V?.p;if(p){L.x=p.x;L.y=p.y;L.z=p.z;const g=V.rumbo??0;L.s=Math.sin(g);L.c=Math.cos(g);so.oyente?.(p.x,p.y,p.z,g)}
   for(const k in A)Q[k]+=(A[k]-Q[k])*(1-Math.exp(-dt/(k==='aho'?(A.aho>Q.aho?.05:.5):k==='bat'?.7:.4)));for(let i=cola.length;i--;){const c=cola[i];if((c[0]-=dt)<=0){cola.splice(i,1);da(c[1],c[2])}}
   if(!suena())return;
   // tapón: de todo abierto a 190 Hz; baja también el volumen, y sube el zumbido grave
   const h=Q.aho,fc=20000*(190/20000)**Math.min(1,h*1.08);va(tapon.frequency,fc,.03);va(tap2.frequency,Math.min(2e4,fc*1.8),.03);va(fuera.gain,lp(1,.62,h),.05);va(tapC.frequency,3400*(700/3400)**h,.05);va(zum.gain,.34*h**1.6,.15);va(yelmo.gain,-4.5*Q.yel,.2);
   // la batalla respira: rachas lentas, y se calla un poco cuando te dan
   tRu-=dt;if(tRu<=0){tRu=az(2.5,6);ruO=Math.random()}ru+=(ruO-ru)*(1-Math.exp(-dt/1.8));agacha=Math.max(0,agacha-dt);const b=Q.bat,ca=1-.55*cl(agacha*3);va(bat.gain,ca*lp(1,.7,h),.05);va(gGol.gain,DB(-1)*b**1.1*(.65+.6*ru),.3);va(gVoc.gain,DB(-3.5)*b**1.3*(1.25-.6*ru),.3);va(gMar.gain,DB(-3.5)*lp(1,.40,b),.6);
   // tus pasos: cuando el pie carga
   if(V){let c=null;if(V.pasos!==undefined)c=V.pasos;else if(V.fase!==undefined&&(V.v||0)>.25)c=Math.floor(V.fase/Math.PI);if(c!==null){if(pas!==null&&c!==pas&&(V.v===undefined||V.v>.2)&&ctx.currentTime-tPie>.12){const ag=(hondo?.(L.x,L.z)??0)>.006;da(ag?'charco':'barro',{v:lp(.62,1.15,cl(((V.v??1)-.6)/2.2))});if(ag)da('barro',{v:.35});if(Math.random()<.35)da('arreo',{v:.8})}pas=c}}
   // tu aliento: saca, mete, y descansa si hay tiempo. Con el casco puesto se te viene encima
   const r=Q.res;tR-=dt;if(tR<=0){const v=lp(.30,1.05,r)*lp(.62,1,Q.yel);if(r>.02){da(saca?'espira':'aspira',{v,tono:lp(.94,1.10,r)});}const T=1/lp(.24,.72,r);tR=T*(saca?.52:.48)*az(.94,1.07);saca=!saca}
   // el corazón: de 58 a 118 por minuto
   tC-=dt;if(tC<=0){tC=60/lp(58,118,Q.cor)*az(.98,1.02);if(Q.cor>.03)da('corazon',{v:Q.cor**.8*1.1})}},
  tira(){muerto=true;cola.length=0;for(const q of[...vivas])q.para(.02);for(const s of lechos){try{s.stop()}catch{}s.disconnect()}const f=()=>{for(const n of suyo)n.disconnect()};fuera_||ctx.state!=='running'?f():setTimeout(f,120);for(const n in B)delete B[n]}}}
