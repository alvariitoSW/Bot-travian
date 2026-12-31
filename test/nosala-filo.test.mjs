// Las reglas de pelear de cerca (nosala/filo.js), jugadas miles de veces sin dibujar.
import {readFileSync,existsSync} from 'node:fs';import {filo,GOLPE,DE_FUERA,VIDA,COGE,SUYA,CLASE,ang} from '../nosala/filo.js';import {pelea,mide,huye} from './util/nosala-filo-robots.mjs';
const GES=process.env.GES||new URL('../nosala/datos/ges.json',import.meta.url);
let bien=0,mal=0;const vale=(q,x,o='')=>{q?bien++:mal++;console.log((q?'bien  ':'MAL   ')+x+(o!==''?'  ['+o+']':''))},dt=1/30;
const corre=(N,s,e={},f)=>{const S=[];for(let i=0;i<s/dt&&!N.fin;i++){f&&f(i*dt,N);N.paso(dt,typeof e==='function'?e(i*dt,N):e);for(const q of N.suc)S.push({...q,t0:N.t})}return S},hay=(S,t)=>S.filter(q=>q.t===t);
const solo=(o={},f={})=>filo({enemigos:[{x:0,z:1,g:0,alerta:false,clase:'hombre',...o}],...f});
const G3=['espada','lanza','escudo'],AR=['espada','escudo','lanza'];

console.log('lo de siempre');
{const a=pelea({semilla:5}),b=pelea({semilla:5}),c=pelea({semilla:6});vale(a.t===b.t&&a.N.j.vida===b.N.j.vida&&JSON.stringify(a.N.cuentas)===JSON.stringify(b.N.cuentas),'misma semilla, misma pelea');vale(a.t!==c.t,'otra semilla, otra pelea')}
{let baja=0,corto=9,det=9,una=0,dos=0,antes=0;for(let s=1;s<=60;s++)for(const k of[1,2,3]){const reg=[],r=pelea({semilla:s,mano:'torpe',arma:AR[s%3],quien:G3.slice(0,k),reg});let v=VIDA;const av={};for(const q of reg){if(q[4]<v){baja=Math.max(baja,v-q[4]);v=q[4]}}if(k<3)una=Math.max(una,r.N.cuentas.maxVez);else dos=Math.max(dos,r.N.cuentas.maxVez)}
 vale(baja===1,'un golpe nunca te mata: quita una de '+VIDA,baja);vale(una===1,'contra uno o dos, pegan de uno en uno',una);vale(dos===2,'contra tres, dos a la vez como mucho',dos)}
{let m=9,d=9;for(let s=1;s<=80;s++){const N=filo({semilla:s,enemigos:[{x:0,z:2,g:Math.PI,arma:AR[s%3],clase:s%2?'hombre':'muerto'},{x:0,z:-2,g:0,arma:'espada',clase:'hombre'}],vida:99});for(const q of corre(N,12))if(q.t==='avisa'&&q.n!=='segundo'){if(q.detras)d=Math.min(d,q.pre);else m=Math.min(m,q.pre)}}
 vale(m>=.60,'todo ataque avisa al menos 0,60 s antes',m.toFixed(2)+' s');vale(d>m+.1,'el que te viene de detrás avisa más',d.toFixed(2)+' s')}

console.log('los gestos');
{const F={...DE_FUERA};if(GES){const g=JSON.parse(readFileSync(GES,'utf8')).g;for(const k in g)F[k]=g[k].golpe}else{F.tajo1=.45;F.tajo2=.56;F.lanzada=.55}let peor=0,q='';for(const a in GOLPE)for(const k in GOLPE[a]){const{pre,clip:[n,v,de=0]}=GOLPE[a][k],e=Math.abs(pre-(F[n]-de)/v);if(!(e<=peor)){peor=e;q=a+'/'+k}}
 vale(peor<=.03,'el hierro llega cuando el brazo llega: el momento del golpe sale del clip'+(GES?'':' (sin ges.json: números copiados)'),q+' '+peor.toFixed(3)+' s')}
{const N=filo({enemigos:[{x:0,z:9,g:Math.PI}]});vale(N.abajo()==='agacha','deslizar abajo sin peligro cerca: agacharse, lo hace la página');vale(N.arriba===undefined,'deslizar arriba no existe aquí: es siempre la tablilla')}
{const p=(ox,oz)=>{const N=filo({enemigos:[{x:0,z:1.6,g:Math.PI}]});N.j.ox=ox;N.j.oz=oz;N.toque();return N.j.ac.k};vale([p(0,0),p(0,1),p(1,0),p(0,-1)].join()==='quieto,adelante,lado,atras','el toque pega hacia donde andas')}
{const N=filo({arma:'lanza',enemigos:[{x:0,z:.9,g:Math.PI}]});N.toque();vale(N.j.ac.k==='cerca','con la lanza y él pegado, no hay punta: empujón con el asta')}
{const N=filo({vida:99,enemigos:[{x:0,z:1.3,g:Math.PI,vida:9,est:'abierto',dura:9}]});N.toque();const ok=N.toque();corre(N,.4);const si=N.toque();vale(ok===null&&N.cuentas.atropellos>=1&&N.j.ac?.trop>=1&&si!=='encadena','tocar antes de que suene el golpe: te atropellas y se acaba el combo');
 const M=filo({vida:99,enemigos:[{x:0,z:1.3,g:Math.PI,vida:9,est:'abierto',dura:9}]});M.toque();corre(M,.4);const a=M.toque();corre(M,.55);const b=M.toque();corre(M,.7);const c=M.toque();vale(a==='encadena'&&b==='encadena'&&c!=='encadena','tocar cuando suena: hasta tres golpes, no más',[a,b,c].join(' '))}

console.log('parar');
{let par=0,her=0,jus=0,ab=0,der=0;for(let s=1;s<=60;s++){const mk=arma=>filo({semilla:s,arma,enemigos:[{x:0,z:1.7,g:Math.PI}]});
  let N=mk('escudo');N.mantiene(true);let S=corre(N,6);par+=hay(S,'para_tu').length;her+=hay(S,'herida').length;
  N=mk('escudo');N.mantiene(true);let q=null,fue=false;S=corre(N,5,{},()=>{const a=N.amenaza();if(!fue&&a&&a.q<.16){fue=true;N.mantiene(false)}});if(hay(S,'justo').length)jus++;
  N=mk('espada');fue=false;let d2=false;S=corre(N,5,(t,N)=>{const a=N.amenaza();if(!fue&&a&&a.q<.16){fue=true;N.j.ox=0;N.j.oz=1;N.abajo()}return{ox:0,oz:0}},()=>{if(N.j.dentro&&!N.j.ac&&!d2){d2=true;if(N.toque()==='derriba')der++}});if(hay(S,'justo').length)ab++}
 vale(par>60&&her<par*.2,'escudo en alto y de frente: para',`${par} parados, ${her} heridas en 60 ratos`);vale(jus>=50,'soltar justo antes: se lo abres',jus+' de 60');vale(ab>=50&&der>=45,'con la espada, quitarse a tiempo hacia él: queda dentro, y el toque lo derriba',`${ab} y ${der} de 60`)}
{const v=a=>{let k=0;for(let s=1;s<=20;s++){const N=filo({semilla:s,arma:a,vida:99,enemigos:[{x:0,z:2.2,g:Math.PI,vida:99,arma:'espada'}]});N.mantiene(true);if(hay(corre(N,25,{},()=>{if(!N.j.man&&!N.j.ac)N.mantiene(true)}),'vencido').length)k++}return k};const e=v('escudo'),l=v('lanza');vale(e>=16&&l===20,'cubrirse para siempre no vale: el brazo se vence',`escudo ${e}, lanza ${l} de 20`)}
{const g=(z,g0)=>{const N=filo({arma:'escudo',vida:99,enemigos:[{x:0,z:1.8,g:Math.PI},{x:0,z:-1.8,g:0}]});return N};let d=0,f=0;for(let s=1;s<=40;s++){const N=filo({semilla:s,arma:'escudo',vida:99,enemigos:[{x:0,z:-1.6,g:0,est:'ataca',n:'golpe',pre:.3,hecho:false,av0:9,seg:0}]});N.j.guar=1;N.j.man=true;const S=corre(N,.4);d+=hay(S,'herida').length}vale(d>30,'el escudo no tapa la espalda',d+' de 40')}

{const f=(arma)=>{let k=0;for(let s=1;s<=20;s++){const N=filo({semilla:s,arma,vida:99,enemigos:[{x:0,z:1.3,g:Math.PI,vida:9,est:'abierto',dura:9}]});N.toque();corre(N,.45);N.mantiene(true);corre(N,.6);if(N.j.guar>0)k++}return k};vale(f('escudo')===20,'dado el golpe, mantener ya te cubre: el brazo del escudo no espera al de la espada',f('escudo')+' de 20')}
console.log('por la espalda');
{const T=(o,f,ag=true)=>{const N=solo(o,f);N.j.agach=ag;return N.toque()};vale(T()==='agarra','agachado, detrás y sin que se entere: lo coges');vale(T({},{},false)!=='agarra','de pie, no');vale(T({g:Math.PI})!=='agarra','de frente, no');vale(T({clase:'muerto'})!=='agarra','a los muertos no los coge esto: los coge ronda.js');vale(T({},{arma:'lanza'})!=='agarra','con la lanza en la mano, no');vale(T({},{arma:'escudo'})==='agarra','con el escudo sí: va colgado a la espalda')}
const cogido=(o,f)=>{const N=solo(o,f);N.j.agach=true;N.toque();corre(N,.7);return N};
{const N=cogido();N.mantiene(true);const S=corre(N,2);vale(hay(S,'remate').length===1&&N.fin==='quedas','con uno cogido, mantener acaba')}
{const N=cogido();N.toque();const S=corre(N,4);N.toque();S.push(...corre(N,3));vale(hay(S,'pregunta').length===2&&!hay(S,'remate').length,'con uno cogido, cada toque es una pregunta: el dedo que machaca no mata',hay(S,'pregunta').length)}
{const N=cogido();const a=N.abajo();vale(a==='suelta'&&!N.j.coge&&N.E[0].est!=='cae','con uno cogido, deslizar abajo lo suelta',a)}
{const N=cogido(),h=hay(corre(N,12),'se_suelta')[0]?.t0||99;vale(Math.abs(h-COGE.aguanta.hombre)<1,'si no decides, se suelta',h.toFixed(1)+' s')}
{let S=0,D=0;for(let s=1;s<=20;s++){const N=filo({semilla:s,enemigos:[{x:0,z:1,g:0,alerta:false,clase:'hombre'},{x:0,z:3,g:Math.PI,clase:'hombre'}]});N.j.agach=true;N.toque();S+=hay(corre(N,5),'avisa').length;const M=filo({semilla:s,enemigos:[{x:0,z:1,g:0,alerta:false,clase:'hombre'},{x:0,z:3,g:Math.PI,clase:'hombre'},{x:0,z:-2.5,g:0,clase:'hombre'}]});M.j.agach=true;M.toque();D+=hay(corre(M,5),'avisa').length>0}let q=0;for(let s=1;s<=10;s++){const O=filo({semilla:s,enemigos:[{x:0,z:1,g:0,alerta:false,clase:'hombre'},{x:0,z:3,g:Math.PI,clase:'muerto'}]});O.j.agach=true;O.toque();q+=hay(corre(O,5),'le_da_al_suyo').length}
 vale(S===0,'con un hombre sujeto delante, su compañero no pega',S+' ataques en 20 ratos');vale(D>=15,'pero si son dos, el otro te busca la espalda',D+' de 20');vale(q>0,'los muertos sí, y le dan a él',q+' en 10');}

{let roto=0,t=0,n=0;for(let s=1;s<=150;s++){let q=s*7919;const u=()=>(q=(q*48271)%2147483647)/2147483647;const N=filo({semilla:s,arma:AR[s%3],vida:9,enemigos:[0,1,2,3,4,5,6].map(i=>({x:u()*6-3,z:u()*6-3,g:u()*6,arma:AR[i%3],clase:u()<.5?'muerto':'hombre',alerta:u()<.6}))});const t0=performance.now();for(let i=0;i<900&&!N.fin;i++){const r=u();if(r<.10)N.toque();else if(r<.13)N.mantiene(true);else if(r<.16)N.mantiene(false);else if(r<.18)N.abajo();else if(r<.195)N.cambia(AR[i%3]);N.paso(dt,{ox:u()*2-1,oz:u()*2-1,corre:u()<.2,agach:u()<.3});n++}t+=performance.now()-t0;for(const o of[N.j,...N.E])if(![o.x,o.z,o.g,o.vida].every(Number.isFinite))roto++}
 vale(roto===0,'a manotazos, contra siete: nada se rompe',n+' pasos');vale(t/n<.2,'y no pesa',(t/n*1000).toFixed(0)+' millonésimas de segundo por paso')}

console.log('quién gana (120 peleas por casilla)');
const n=120,g=(o,k='gana')=>mide(o,n)[k];
for(const a of AR){const p=g({arma:a,mano:'pulsa'}),u=g({arma:a}),b=g({arma:a,mano:'buena'}),t=g({arma:a,quien:G3});vale(p<=5,a+': pulsar sin parar pierde, hasta contra uno',p.toFixed(0)+' %');vale(u>=75&&b>=u-6,a+': contra uno se gana con cuidado',`normal ${u.toFixed(0)} %, buena ${b.toFixed(0)} %`);vale(t<=12,a+': contra tres, la mano normal no puede',t.toFixed(0)+' %')}
{const e=g({mano:'torpe'}),c=g({arma:'escudo',mano:'torpe'});vale(c>e+10,'ir a por el escudo se nota: la mano torpe gana más con él',`espada ${e.toFixed(0)} %, con escudo ${c.toFixed(0)} %`);const h=AR.map(a=>g({arma:a,mano:'erizo'}));vale(Math.max(...h)<=45,'cubrirse siempre y pegar a compás desde detrás tampoco vale',h.map(Math.round).join(' · ')+' %')}
for(const a of['espada','escudo']){const d=mide({arma:a,quien:G3.slice(0,2)},n);vale(d.gana>=15&&d.gana<=75&&d.heridas>=1.5,a+' contra dos: se sufre',`${d.gana.toFixed(0)} %, ${d.heridas.toFixed(1)} heridas`)}
{const c=(a,b)=>g({arma:a,estilo:b,mano:'buena'});const e=[c('escudo','escudo'),c('escudo','espada')],l=[c('lanza','lanza'),c('lanza','escudo'),c('lanza','espada')],s=[c('espada','espada'),c('espada','escudo')];vale(e[0]>e[1]+20&&l[0]>Math.max(l[1],l[2])+15&&s[0]>s[1]+20,'cada arma pide su manera: usarla como otra se paga',`escudo ${e.map(Math.round)} · lanza ${l.map(Math.round)} · espada ${s.map(Math.round)}`)}
{let k=0;for(let s=1;s<=60;s++)k+=huye({mano:'torpe',quien:G3,semilla:s}).sale;vale(k>=57,'de tres muertos se escapa corriendo, hasta la mano torpe',k+' de 60')}
console.log(`\n${bien} bien, ${mal} mal`);process.exit(mal?1:0);
