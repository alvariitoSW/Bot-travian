// La lid (nosala/cap-lid.js): el guion entero jugado sin dibujar. Que siempre se llega al final, que caer y despertar duran lo que deben, que hay pelea de verdad y que la cabeza no se va de sitio.
import {register} from 'node:module';
const mini=new URL('./util/tres-mini.mjs',import.meta.url).href,nada='data:text/javascript,'+encodeURIComponent(['campo','fondo','ojo','hierro','brazos','rivales','oye','salpica'].map(n=>`export const ${n}=()=>{throw new Error('sin ${n}')};`).join(''));
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return{url:${JSON.stringify(mini)},shortCircuit:true};if(/lid-(campo|fondo|ojo|hierro|brazos|rival|oye|salpica)\\.js$/.test(s))return{url:${JSON.stringify(nada)},shortCircuit:true};return n(s,c)}`));
const T=await import('three'),{lid,FASES,CAE}=await import('../nosala/cap-lid.js');
let mal=0;const vale=(si,t,o='')=>{console.log((si?'bien ':'MAL  ')+t+(o!==''?'  ['+o+']':''));if(!si)mal++},dt=1/30,{sin,cos,atan2,hypot,max,min,abs}=Math;
const cosa=()=>({position:new T.Vector3(),quaternion:new T.Quaternion(),rotation:new T.Euler(),visible:true}),pieza=()=>({o:cosa(),tira(){}});
/** las piezas, de mentira: apuntan lo que se les pide */
const piezas=R=>({hierro:async()=>({xifos:pieza,aspis:pieza,casco:pieza,tira(){}}),fondo:async()=>({viveza:1,paso(){},tira(){}}),brazos:async()=>({suceso(){},planoEscudo(p,n){n.set(0,0,1);return p.set(0,1.2,0)},paso(d,V,S){R.gestos.add(S.gesto);if(S.gesto&&!(S.u>=0&&S.u<=1))R.u=S.u},tira(){}}),salpica:()=>new Proxy({},{get:()=>()=>{}}),
 oye:async()=>({da(n){R.son[n]=(R.son[n]||0)+1},batalla(k){R.k(k)},ahoga(k){R.k(k);R.ahoga=k},corazon(k){R.k(k)},resuella(k){R.k(k)},paso(){},tira(){}}),ojo:()=>R.O={nivel:2,foco:3,hondura:1,borr:0,doble:0,parpado:1,casco:1,gris:0,rojo:0,negro:0,blanco:0,luz:1,estela:1,gotas(){},pon(){},tira(){}},
 rivales:async()=>({golpe:()=>.5,tira(){},uno(){const r={x:0,z:0,ve(){},pon(x,z){r.x=x;r.z=z},paso(d,e){if(e){r.x=e.x;r.z=e.z}},suceso(){},guion(n,o){R.guion.push(n);r.x=o.x??r.x;r.z=o.z??r.z;return{t:0,dura:1.5,golpe:.5,fin:true}},mira(){},herida(){},punto(z,p){return p.set(r.x,z==='ojos'?1:1.2,r.z)},tira(){}};return r}})});
/** una partida entera. mano: 'nada' no toca, 'pulsa' aporrea, 'cuida' se cubre y pega en los huecos */
async function juega(mano,semilla,paso=()=>dt){const R={gestos:new Set(),guion:[],son:{},fases:[],k(k){if(!(k>=0&&k<=1.0001))R.fuera=k},peor:0,malo:0},M={cam:{position:new T.Vector3(),quaternion:new T.Quaternion()},e:{add(){}},SOL:new T.Vector3(.18,.13,-.98),alt:()=>0,hondo:()=>0,tira(){}};let fin=0,f='',t=0,n=0;
 const C=await lid({M,lee(){},semilla,nivel:2,piezas:piezas(R),fin(){fin=1}});const p0=new T.Vector3();
 let dt=1/30;for(;t<400&&!fin;t+=dt){dt=paso(n);const e=C.estado();if(e.f!==f){f=e.f;R.fases.push([f,t])}let m=null;const N=C.N,J=N.j,E=N.E[0];
  if(mano==='pulsa'&&++n%4===0)C.toque();if(mano==='cuida'){if(/duelo/.test(f)){const a=N.amenaza(),d=hypot(E.x-J.x,E.z-J.z),g=atan2(E.x-J.x,E.z-J.z);if(a&&a.q<.5){if(!C.G.man)C.mantiene(true)}else{if(C.G.man)C.mantiene(false);if(/duele|abierto|suelo/.test(E.est)||++n%50===0)C.toque()}if(d>1.6)m={ox:sin(g),oz:cos(g)}}else if(++n%24===0)C.toque()}
  C.paso(dt,m);const O=R.O;for(const k of['parpado','borr','doble','negro','blanco','rojo','gris'])if(!(O[k]>=-1e-6&&O[k]<=1.0001))R.malo=k+' '+O[k]+' en '+f;const p=M.cam.position;if(!(p.y>.05&&p.y<2.1))R.malo='ojos a '+p.y+' en '+f;const l=p.distanceTo(p0);if(t>.5&&O.negro<1){if(f==='golpe')R.caida=max(R.caida||0,l);else if(l>R.peor){R.peor=l;R.donde=C.G.f+' '+C.G.t.toFixed(2)}}p0.copy(p)}
 R.t=t;R.fin=fin;R.N=C.N;R.C=C;C.tira();return R}
const dur=(R,f)=>{const i=R.fases.findIndex(q=>q[0]===f);return i<0?NaN:(R.fases[i+1]?.[1]??R.t)-R.fases[i][1]};
const P={};for(const m of['nada','pulsa','cuida']){P[m]=[];for(let s=1;s<=12;s++)P[m].push(await juega(m,s*13+1))}const todas=Object.values(P).flat();
vale(todas.every(r=>r.fin&&r.fases.map(q=>q[0]).join()===FASES.join()),'se juegue como se juegue, se llega al final y por todas las fases',todas.length+' partidas');
{const L=P.cuida.map(r=>r.t);vale(min(...L)>55&&max(...L)<240,'jugada con cuidado dura entre uno y cuatro minutos',L.map(x=>x.toFixed(0)).join(' '))}
vale(max(...P.nada.map(r=>r.t))<230,'sin tocar nada tampoco se queda parada',max(...P.nada.map(r=>r.t)).toFixed(0)+' s');
{const g=todas.map(r=>dur(r,'golpe'));vale(min(...g)>9&&max(...g)<13,'el mazazo, la caída y el que te salva: de 9 a 13 segundos',min(...g).toFixed(1)+' a '+max(...g).toFixed(1))}
{const a=max(...P.nada.map(r=>dur(r,'despierta'))),b=max(...P.pulsa.map(r=>dur(r,'despierta')));vale(a<24&&b<a&&b>5,'despertar: tocando se abren antes los ojos, pero nunca de golpe',`sin tocar ${a.toFixed(1)} s, tocando ${b.toFixed(1)} s`)}
vale(todas.every(r=>['mazazo','remata','derriba','cae_lado','arrodilla','tiende'].every(n=>r.guion.includes(n))),'los tres hombres hacen su parte');
vale(todas.every(r=>['cae','suelo','alza','mano','coge'].every(n=>r.gestos.has(n))&&r.u===undefined),'tus manos también: caer, el barro, pararlo, la mano que te dan y la espada');
{const c=P.cuida.map(r=>{const q=r.N.cuentas;return q.dados+q.parados+q.heridas+q.quitados+q.aire});vale(min(...c)>=4,'en el segundo duelo hay intercambio de golpes',c.join(' '))}
{const v=P.cuida.filter(r=>!r.C.G.perdidas).length,w=P.pulsa.filter(r=>!r.C.G.perdidas).length;vale(v>w,'cubrirse y esperar el hueco gana más que aporrear',`${v} y ${w} de 12 sin perder`)}
vale(todas.every(r=>!r.malo&&!r.fuera),'la vista, los párpados y el sonido no se salen de su sitio',todas.find(r=>r.malo||r.fuera)?.malo||'');
{const p=max(...todas.map(r=>r.peor));vale(p<.13,'la cabeza nunca salta de un cuadro a otro',p.toFixed(2)+' m, '+todas.find(r=>r.peor===p).donde);const c=max(...todas.map(r=>r.caida));vale(c<.25,'y al caer va deprisa, pero no salta',c.toFixed(2)+' m')}
{const L=[];for(let s=1;s<=5;s++){let q=s*7919;const r=await juega('cuida',s,()=>{q=(q*16807)%2147483647;return .001+.049*(q%1000)/1000});L.push(r)}for(const d of[.1,.25,.5])L.push(await juega('cuida',3,()=>d));vale(L.every(r=>r.fin&&!r.malo&&isFinite(r.C.W.p.x)),'aguanta un ordenador que va a tirones',L.map(r=>r.t.toFixed(0)).join(' '))}
{/* los de verdad guardan su ropero en M.armario y M.vestuario: si lo hicieran en el del juego, el protagonista saldría vestido con la ropa de la lucha */const {piezas:pz}=await import('../nosala/cap-lid.js'),PZ=piezas({son:{},gestos:new Set(),guion:[],fases:[]}),viste=f=>async(M,o)=>{M.armario??='de la lucha';M.vestuario??='de la lucha';return f(M,o)};PZ.brazos=viste(PZ.brazos);PZ.rivales=viste(PZ.rivales);
 const M={e:{add(){}},armario:null,vestuario:null};await pz(M,{lee(){},PZ});vale(M.armario===null&&M.vestuario===null,'la gente de la lucha no toca el ropero del juego')}
console.log(mal?`\n${mal} mal`:'\ntodo bien');process.exit(mal?1:0);
