// Nosala: la partida entera. Aquí están la portada, el paso de un capítulo a otro, guardar, las pistas y lo que se nota en los bordes. Cada capítulo vive en su archivo.
// Un capítulo es async ctx => ({paso(dt,m) → sucesos, cam, foco(), fin:null|'nombre', toque(px,py), doble(), abajo(), arriba(), agacha(), tablilla(), capa(), mantiene(si), gira(dx,dy), rueda(d), tira()})
import {crea} from './motor.js';import {loma} from './loma.js';import {cl,ss,lp} from './terreno.js';import {sonido} from './sonido.js';import {manos,vibra} from './manos.js';import {CAPS,ORDEN} from './capitulos.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),{min,max,exp}=Math,ve=(i,v)=>$(i).classList.toggle('ve',!!v),espera=()=>new Promise(r=>requestAnimationFrame(r)),duerme=ms=>new Promise(r=>setTimeout(r,ms));
const dedo=matchMedia('(pointer:coarse)').matches,movil=dedo&&min(screen.width,screen.height)<760,CAL=+(q.get('c')||(movil?.5:.85)),TOPE=+(q.get('h')||(movil?540:720)),pantalla=n=>{document.body.dataset.p=n;$('inicio').hidden=n!=='inicio'};
let ALTO=TOPE,DET=movil?.7:.6,DETX=1,M=null,cap=null,so=null,E=null,mo=null,sigue=false,vez=0,vivo=0,pend=false,quien='';const lee=window.NOSALA_LEE||(async f=>{const r=await fetch('datos/'+f);if(!r.ok)throw new Error('Falta '+f);return r.arrayBuffer()});
const tam=()=>{const a=cl(innerWidth/max(1,innerHeight),.45,2.4),H=Math.round(Math.sqrt(ALTO*ALTO*16/9/a)),W=Math.round(H*a);if(M){M.mide(W,H);M.cam.fov=a<1?62:50;M.cam.updateProjectionMatrix();cap?.mide?.(M.cam.fov)}return[W,H]};
// ---------- guardar: en este aparato y, si la página lo permite, en la cuenta ----------
const LL='nosala-partida-1';let db=null;const base=(async()=>{try{db=await window.claude?.use?.('db')}catch{}return db})(),nueva=()=>({v:1,semilla:(Math.random()*1e6)|0,partidas:0,cap:ORDEN[0],vueltas:0,rota:false,bolsa:null,bebio:false,comio:false,visto:{}});
const guarda=async()=>{if(!E||q.has('graba'))return;E.cuando=new Date().toISOString();const t=JSON.stringify(E);try{localStorage.setItem(LL,t)}catch{}try{await base;await db?.doc('partida/actual').set({cuando:E.cuando,E:t})}catch(e){console.warn(e)}};
const carga=async()=>{let a=null,b=null;try{a=JSON.parse(localStorage.getItem(LL))}catch{}try{await Promise.race([base,duerme(2500)]);const d=await db?.doc('partida/actual').get();const v=d?.data?.()||d?.data||d;if(v?.E)b=JSON.parse(v.E)}catch{}const m=!a?b:!b?a:(a.cuando>b.cuando?a:b);return m?.v===1&&CAPS[m.cap]?m:null};
// ---------- lo que se dice: poco ----------
const letra=(i,t,ms)=>{const d=$(i);clearTimeout(d.r);if(!t){d.classList.remove('ve');return}d.textContent=t;d.classList.add('ve');d.r=setTimeout(()=>d.classList.remove('ve'),ms)};let tp=0;
const ctx={dedo,movil,vibra,lee,so:null,M:null,E:null,di:(t,ms=5200)=>letra('dice',t,ms),voz:(t,ms=2600)=>letra('voz',t,ms),T:(a,b)=>dedo?a:b,guarda,
 // cada cosa se explica una vez, y cuando hace falta
 pista(k,a,b=a){if(E.visto[k]||tp>0)return false;E.visto[k]=1;ctx.di(ctx.T(a,b),5400);tp=6.6;return true},calla(s=5){tp=max(tp,s)},
 tel(v,s=.9){const t=$('tel');t.style.transition=s?`opacity ${s}s`:'none';t.classList.toggle('no',!v)},vig(v){v=v.toFixed(2);if(v!==ctx._v)$('vig').style.opacity=ctx._v=v},san(){ve('san',1);setTimeout(()=>ve('san',0),90);vibra([70,40,110])},punto(v){if(v!==ctx._p)ve('pun',ctx._p=v)},
 /** letrero del final de un capítulo; al tocar, hace f */
 fin(t,s,o,f){$('ft').textContent=t;$('fs').textContent=s||'';$('fo').textContent=o||'';ve('fin',1);$('fin').setAttribute('aria-hidden','false');ctx._f=null;setTimeout(()=>ctx._f=f,900)},finFuera(){ve('fin',0);$('fin').setAttribute('aria-hidden','true');ctx._f=null},
 /** el mar te devuelve a la playa: una vuelta más, y el poste tiene una muesca nueva */
 async vuelve(){const yo=vivo;E.vueltas=(E.vueltas||0)+1;Object.assign(E,{bolsa:[],balsa:0,bebio:false,comio:false,dia:0,en:"",cogido:[],fuegoDia:false});await duerme(700);so?.pon('o_fin',{});ctx.di('Nadie sale de Nosala.',4200);await duerme(4600);if(vivo===yo&&!q.has('graba'))ctx.va('orilla',{vuelta:1,sin:1})},
 /** los créditos, sobre el mar; y después, un cursor en una pantalla negra */
 async creditos(){const yo=vivo,sg=()=>vivo===yo,L=[['Nosala','Primera parte'],['Ya no hay nadie en la isla.',''],['Hecho entre dos','una persona y una máquina'],['El soldado','Meshy (CC BY 4.0). Movimientos: CMU Graphics Lab Motion Capture Database y Quaternius'],['El Ciego y el viejo','esculpidos aquí a partir de MakeHuman'],['Las voces','sintéticas, con Chatterbox Multilingual'],['El fuego, el mar, la hierba y el viento','no son dibujos: son fórmulas']];
  const c=$('cre');c.hidden=false;for(const[a,b]of L){$('cr1').textContent=a;$('cr2').textContent=b;await duerme(60);c.classList.add('ve');await duerme(3300);if(!sg())break;c.classList.remove('ve');await duerme(1150)}c.classList.remove('ve');if(!sg()){c.hidden=true;return}
  ctx.tel(true,3);so?.calla?.(3);await duerme(4200);c.hidden=true;if(!sg())return;const o=$('otra'),p=$('ov');p.textContent='';o.hidden=false;await duerme(2600);for(const l of 'otra vez.'){if(!sg())break;p.textContent+=l;await duerme(120+Math.random()*190)}await duerme(3600);o.hidden=true;if(!sg())return;E.hecho=true;E.cap=ORDEN[0];await guarda();await sal()},
 /** pasa a otro capítulo, o repite este */va(n,o={}){sale={n,o}}};
let sale=null;const toca=()=>{const f=ctx._f;if(!f)return false;ctx._f=null;f();return true};$('fin').addEventListener('click',toca);
// ---------- las manos ----------
const h=n=>(...a)=>sigue&&vivo?cap?.[n]?.(...a):undefined;mo=manos($('t'),{activo:()=>!!(vivo&&sigue&&cap),toque:(x,y)=>toca()||h('toque')(x,y),doble:h('doble'),abajo:h('abajo'),arriba:h('arriba'),agacha:h('agacha'),tablilla:h('tablilla'),capa:h('capa'),mantiene:h('mantiene'),gira:h('gira'),rueda:h('rueda'),pausa:()=>vivo&&pausa(sigue)});ctx.mo=mo;
// ---------- montar un capítulo: se tira el de antes entero, con su lienzo, y se levanta el nuevo ----------
async function tiraTodo(){try{cap?.tira?.()}catch(e){console.warn(e)}cap=null;ctx.punto(false);if(M){const r=M.r;M=null;try{r.dispose();r.forceContextLoss()}catch{}$('lz').textContent=''}}
async function monta(n,o={}){quien=n;const C=CAPS[n],t0=performance.now();mo.suelta();ctx.tel(true,.5);await duerme(520);so?.calla?.(.8);$('pt').textContent=o.sin?'':C.linea||'';$('ll').style.width='0';$('paso').hidden=false;letra('dice');letra('voz');ctx.finFuera();$('sal').hidden=$('cre').hidden=$('otra').hidden=true;await tiraTodo();await espera();await espera();
 const cv=document.createElement('canvas');$('lz').append(cv);const[w,hh]=tam();M=await crea({canvas:cv,lee,ancho:w,alto:hh,sitio:C.sitio(CAL,E),avisa:p=>$('ll').style.width=p*86+'%'});cv.addEventListener('webglcontextlost',e=>{if(M&&M.r.domElement===cv){e.preventDefault();corta()}});M.movil=movil;DETX=C.det||1;if(M.mando)M.mando.det=DET=min(DET,DETX);ctx.det=v=>{DETX=v;if(M?.mando)M.mando.det=DET=min(DET,v)};
 ctx.M=M;ctx.E=E;ctx.sigue=ORDEN[ORDEN.indexOf(n)+1]||null;ctx.so=so;ctx.semilla=E.semilla;ctx.op=o;so?.sigue?.();cap=await C.crea(ctx);tam();E.cap=n;guarda();paso(1/60);
 // los dibujantes se preparan a la vez y sin dejar la página parada; si tarda demasiado, se sigue igual
 try{await Promise.race([M.r.compileAsync(M.e,M.cam),duerme(30000)])}catch(e){console.warn(e)}$('ll').style.width='100%';M.dibuja(1/60,cap.foco());await espera();
 // la línea se lee aunque cargue deprisa
 if(C.linea&&!o.sin&&!q.has('graba'))await duerme(max(0,1900-(performance.now()-t0)));$('paso').hidden=true;tp=0;med.length=0;so?.sigue?.();ctx.tel(false,C.abre??1.2);window.NOSALA={M,cap,ctx,E,paso:cuadro,quien:n,va:ctx.va}}
const corta=()=>{vivo=0;so?.pausa();pantalla('inicio');$('fr').textContent='Se ha cortado la imagen. Recarga la página: la partida está guardada.';$('en').hidden=$('sg').hidden=true};
function paso(dt,m){tp-=dt;m||=mo.mando(cap.cam?.yaw??0);return cap.paso(dt,m)}
function cuadro(dt,m){if(!cap||!M)return[];const e=paso(dt,m);if(cap&&M)M.dibuja(dt,cap.foco());return e}
// ---------- jugar ----------
const med=[],ff=[];let bu=0;
async function jugar(e,n,o={}){if(vivo)return;E=e;let ac=null;if(!so)try{ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});ac.resume()}catch{}const yo=vivo=++vez;sigue=true;$('pa').hidden=true;ctx.tel(true,0);pantalla('isla');$('t').focus?.({preventScroll:true});try{history.pushState({n:1},'')}catch{}
 try{if(ac&&!so){$('paso').hidden=false;$('pt').textContent='';try{so=await sonido({lee,ctx:ac})}catch(x){console.warn(x);so=null}}so?.arranca();await monta(n,o)}catch(x){console.error(x);window.__f=String(x.stack||x);vivo=0;$('paso').hidden=true;pantalla('inicio');$('fr').textContent='Este navegador no ha podido dibujar la isla.';return}
 let a=await espera();while(vivo===yo){const b=await espera(),real=(b-a)/1000,dt=min(max(real,1e-3),.05);a=b;
  if(sale){const s=sale;sale=null;try{await monta(s.n,s.o)}catch(x){console.error(x);window.__f=String(x.stack||x);corta();return}a=await espera();continue}
  if(!sigue)continue;if(pend){pend=false;tam()}cuadro(dt);
  // fluidez: si va justo, primero menos hierba; después, menos puntos
  if(real<4){med.push(min(real,.5));if(med.length>=50){const m=med.reduce((p,c)=>p+c)/med.length;med.length=0;if(m>1/36){bu=0;const mucho=m>1/24;if(M.mando&&DET>.45)M.mando.det=DET=mucho?.4:max(.4,DET-.2);else if(ALTO>360){ALTO=max(360,ALTO-60);pend=true}if(mucho&&ALTO>420){ALTO=max(420,ALTO-120);pend=true}}else if(m<1/50&&++bu>4){bu=0;if(ALTO<TOPE){ALTO+=60;pend=true}else if(DET<DETX){DET=min(DETX,DET+.2);if(M.mando)M.mando.det=DET}}ff.push([quien.slice(0,2),+(1/m).toFixed(1),ALTO,+DET.toFixed(1)]);if(ff.length%16===0)apunta('ritmo')}}}}
// ---------- lo que se apunta para mejorar el juego: fluidez y cómo acaba cada noche ----------
const ID='p'+Math.random().toString(36).slice(2,9);let vn=0;const apunta=ctx.apunta=async(que,o={})=>{try{await base;if(!db||!M)return;const g=M.gl,x=g.getExtension('WEBGL_debug_renderer_info'),f=new Date().toISOString();await db.doc('juego/'+f.replace(/[^0-9]/g,'').slice(0,17)+(vn++%10)).set({fecha:f,sesion:ID,que,cap:quien,datos:JSON.stringify(o),ff:JSON.stringify(ff.slice(-32)),tarjeta:String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)),ventana:innerWidth+'x'+innerHeight,movil})}catch(e){console.warn(e)}};
const pausa=p=>{if(!vivo||!cap)return;sigue=!p;$('pa').hidden=!p;mo.suelta();p?so?.pausa():so?.sigue();if(p){try{document.exitPointerLock?.()}catch{}$('sal').hidden=true;$('se').focus()}else $('t').focus?.({preventScroll:true})};
$('ay').textContent=ctx.T('Izquierdo: andar; más lejos, correr. Derecho: arrastra, mirar · toca, usar · tócate a ti, tus cosas · dos toques, silbar o contestar · mantén y suelta, tirar · hacia abajo, agacharte · hacia arriba, la tablilla.','W A S D andar · Mayúsculas correr · E usar · B tus cosas · C agacharte · botón derecho apuntar · F silbar o contestar · M la tablilla.');
addEventListener('blur',()=>{if(vivo&&sigue&&!q.has('graba'))pausa(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&vivo&&sigue)pausa(true)});addEventListener('popstate',()=>{if(vivo&&sigue)pausa(true)});addEventListener('resize',()=>{if(M&&cap){tam();if(vivo&&!sigue)M.dibuja(1e-3,cap.foco())}});
// ---------- portada ----------
const sal=async()=>{vivo=0;so?.pausa();$('pa').hidden=true;$('cre').hidden=$('otra').hidden=true;await tiraTodo();pantalla('inicio');portada()};
let G=null;const portada=async()=>{G=await carga();$('sg').hidden=!G;if(G)$('sg').textContent='Seguir: '+CAPS[G.cap].nombre;$('en').textContent=G?'Partida nueva':'Empezar';$('en').className=G?'se':'';$('sg').className='';if(G)$('en').before($('sg'))};
$('en').onclick=()=>{const e=nueva();if(G){e.partidas=(G.partidas||0)+1;e.visto=G.visto||{}}jugar(e,ORDEN[0])};$('sg').onclick=()=>jugar(G,G.cap);$('sal').onclick=()=>pausa(true);$('se').onclick=()=>pausa(false);$('ot').onclick=()=>sal();
for(const n of ORDEN){const b=document.createElement('button');b.className='se';b.textContent=CAPS[n].nombre;b.onclick=()=>jugar({...(G||nueva()),cap:n},n);$('mo').append(b)}
portada();
// para probar y grabar: ?graba&cap=noche
if(q.has('graba')){E={...nueva(),semilla:+(q.get('s')||7),...(q.get('E')?JSON.parse(q.get('E')):{})};vivo=++vez;sigue=true;pantalla('isla');monta(q.get('cap')||ORDEN[0],q.has('sin')?{sin:1}:{}).then(()=>{ctx.tel(false,0);window.listo=1}).catch(e=>window.__f=String(e.stack||e))}
