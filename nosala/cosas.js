// Las cosas del día: cuáles hay, dónde las deja el mar en cada partida, qué se junta con qué, y qué quita la sed y el hambre. Solo reglas: no dibuja y corre en Node.
// Todo vive en la partida guardada (E.bolsa, E.bebio, E.comio…): guardar el JSON es guardar la bolsa.
const {hypot,sin,cos,PI,min,max,floor,ceil,abs}=Math;
/** n = su nombre, en una palabra · come / bebe = se toma · w,f = lo que ocupa en la capa (ancho y fondo, en metros) */
export const COSAS={
 rama:{n:'palo',w:.66,f:.055},yesca:{n:'yesca',w:.24,f:.15},pedernal:{n:'pedernal',w:.13,f:.11},tela:{n:'tela',w:.24,f:.19},cuerda:{n:'cuerda',w:.25,f:.24},vela:{n:'vela',w:.48,f:.15},
 anfora:{n:'agua',bebe:1,w:.22,f:.36},datiles:{n:'dátiles',come:1,w:.21,f:.19},pez:{n:'pez',come:1,w:.29,f:.12},asado:{n:'asado',come:1,w:.29,f:.12},erizo:{n:'erizo',come:1,w:.13,f:.12},
 haz:{n:'leña',w:.56,f:.22},antorcha:{n:'antorcha',w:.70,f:.09},arpon:{n:'arpón',w:1.05,f:.07},balsa:{n:'balsa',w:.86,f:.26}};
// de qué está hecha cada cosa que se hace. El pedernal no se gasta: del canto salta una lasca, y la lasca es la punta
export const HECHAS={haz:{rama:1,yesca:1},antorcha:{rama:1,tela:1},arpon:{rama:1},balsa:{rama:3,cuerda:1,vela:1}};
const PIDE={haz:['rama','yesca'],antorcha:['rama','tela'],arpon:['rama','pedernal'],balsa:['rama','cuerda','vela']};
/** qué sale de dos cosas, mirando solo lo que son (o null) */
export const sale=(a,b)=>{for(const k in PIDE)if(a!==b&&PIDE[k].includes(a)&&PIDE[k].includes(b))return k;return null};
const azar=s=>{s=(floor(s)%2147483646+2147483646)%2147483646+1;for(let i=0;i<4;i++)s=(s*16807)%2147483647;return()=>{s=(s*16807)%2147483647;return s/2147483647}};
// lo que trae el mar, por montones: cada montón cae en un sitio. Los dos primeros son lo urgente, y caen cerca de donde despiertas
export const DIA=[['anfora'],['datiles'],['rama','rama'],['pedernal'],['rama','yesca'],['vela','rama'],['rama','rama'],['tela','cuerda'],['yesca','rama'],['tela'],['rama','yesca']];
// al alba no queda nada del barco, pero la marea ha traído palos: con ellos, la cuerda y la vela siempre hay balsa, se gastara lo que se gastara
export const ALBA=[['rama'],['rama','cuerda'],['rama'],['vela'],['rama','rama']];
/** Reparte los montones por los sitios [[x,z,g]…]. desde = donde despiertas; charca = {x,z,r} para los erizos. La misma semilla da siempre lo mismo.
 *  Devuelve [{k,x,z,g}…] */
export function reparte({sitios,semilla=1,desde=[0,0],charca=null,que=DIA}){const r=azar(semilla*7919+13),S=sitios.map(([x,z,g=0])=>({x,z,g,d:hypot(x-desde[0],z-desde[1])})).sort((a,b)=>a.d-b.d),L=[];
 const saca=(n,ini=0)=>S.splice(min(S.length-1,ini+floor(r()*n)),1)[0],usados=[];
 // el agua, en uno de los tres sitios más a mano; la comida, en uno de los tres siguientes
 que.forEach((m,i)=>{if(!S.length)S.push(...usados.splice(0).map(q=>({...q,v:(q.v||0)+1})));const q=que===DIA&&i<2?saca(3):saca(S.length);usados.push(q);
  // lo que comparte sitio no se amontona: cada cosa, a dos palmos de la otra
  const n=m.length+(q.v?1:0);m.forEach((k,j)=>{const a=q.g+(j+(q.v||0)*.5)/max(1,m.length)*2*PI,R=n>1?.36+.12*r()+.55*(q.v||0):0;L.push({k,x:q.x+sin(a)*R,z:q.z+cos(a)*R,g:q.g+(r()-.5)*(k==='rama'?1.1:6)})})});
 if(charca&&que===DIA)for(let i=0;i<2;i++){const a=r()*2*PI;L.push({k:'erizo',x:charca.x+sin(a)*(charca.r+.12),z:charca.z+cos(a)*(charca.r+.12),g:a})}
 return L}
/** La bolsa. Cada cosa es {k,i}: qué es y su número, que no se repite. En coge, quita, come… vale el número o el nombre. */
export function bolsa({semilla=1,E={}}={}){E.bolsa??=[];E.bolsaN??=E.bolsa.reduce((m,q)=>max(m,q.i),0)+1;const da=q=>typeof q==='number'?E.bolsa.find(o=>o.i===q):E.bolsa.find(o=>o.k===q);
 const fuera=o=>{E.bolsa.splice(E.bolsa.indexOf(o),1);return o},mete=k=>{const o={k,i:E.bolsaN++};E.bolsa.push(o);return o};
 const B={E,semilla,get lista(){return E.bolsa},da,hay:q=>!!da(q),cuantas:k=>E.bolsa.reduce((n,o)=>n+(o.k===k),0),
  /** la mete y devuelve su número */coge:k=>COSAS[k]?mete(k).i:0,
  quita:q=>{const o=da(q);return o?fuera(o):null},
  /** qué saldría de juntarlas ahora mismo, y lo que se gastaría: {k,gasta:[números]} o null */
  puede(a,b){const p=da(a),q=da(b);if(!p||!q||p===q)return null;const k=sale(p.k,q.k);
   // de cada cosa hecha, una: así nadie se queda sin palos para la balsa por jugar
   if(!k||B.hay(k))return null;const g=[p,q].filter(o=>HECHAS[k][o.k]);for(const m in HECHAS[k]){let n=HECHAS[k][m]-g.filter(o=>o.k===m).length;for(const o of E.bolsa){if(n<=0)break;if(o.k===m&&!g.includes(o)){g.push(o);n--}}if(n>0)return null}
   // en la loma, el último palo es para el fuego: sin fuego no se sale de la tarde
   if(E.en==='tarde'&&!E.fuegoDia&&k!=='haz'&&!B.hay('haz')&&B.cuantas('rama')-(HECHAS[k].rama||0)<1)return null;
   return{k,gasta:g.map(o=>o.i)}},
  /** las junta: {k,i,gasta}, o null y todo se queda como estaba */
  junta(a,b){const r=B.puede(a,b);if(!r)return null;for(const i of r.gasta)fuera(da(i));return{...r,i:mete(r.k).i}},
  come(q){const o=da(q);if(!o||!COSAS[o.k].come)return false;fuera(o);E.comio=true;E.comido=(E.comido||0)+1;return true},
  /** del ánfora que lleva, o de un manantial si no se dice cuál */
  bebe(q){if(q!==undefined){const o=da(q);if(!o||!COSAS[o.k].bebe)return false;fuera(o)}E.bebio=true;return true},
  /** qué falta para el siguiente paso del fuego: 'haz' para montarlo, 'pedernal' para encenderlo, o null si no falta nada */faltaFuego:montado=>!montado&&!B.hay('haz')?'haz':montado&&!B.hay('pedernal')?'pedernal':null,
  /** el pez, al fuego */asa(){const o=da('pez');if(!o)return false;o.k='asado';return true},
  /** cuánta materia hay, contando lo que está dentro de lo hecho */materia(){const m={};for(const o of E.bolsa){const h=HECHAS[o.k];if(h)for(const k in h)m[k]=(m[k]||0)+h[k];else m[o.k]=(m[o.k]||0)+1}return m}};
 return B}
/** Cómo se ordenan en la capa: filas de cerca a lejos, lo pequeño delante y lo largo atrás. Devuelve {número: [x, z, giro]} desde el centro de la tela (x a la izquierda de él, z hacia fuera) */
export function ordena(L,{ancho=.92,fondo=.94}={}){const LAR=k=>COSAS[k].w>.5,P=[],pe=L.filter(o=>!LAR(o.k)).sort((a,b)=>COSAS[a.k].f-COSAS[b.k].f||a.k.localeCompare(b.k)||a.i-b.i),la=L.filter(o=>LAR(o.k)).sort((a,b)=>(a.k==='rama')-(b.k==='rama')||COSAS[b.k].f-COSAS[a.k].f||a.i-b.i),F=[];
 let f=null;for(const o of pe){const w=COSAS[o.k].w+.035;if(!f||f.w+w>ancho){f={L:[],w:0,f:0};F.push(f)}f.L.push(o);f.w+=w;f.f=max(f.f,COSAS[o.k].f)}
 // los palos, uno junto a otro; a partir del quinto, encima
 let nr=0;for(const o of la){if(o.k==='rama'&&nr++>3){P.push([o,nr-5]);continue}F.push({L:[o],w:COSAS[o.k].w,f:COSAS[o.k].f,l:1})}
 const s=F.reduce((a,q)=>a+q.f,0),sep=min(.07,F.length>1?max(-.03,(fondo-.10-s)/(F.length-1)):0),R={},ra=[];let z=-(s+sep*(F.length-1))/2;
 for(const q of F){let x=q.w/2;for(const o of q.L){const w=COSAS[o.k].w+.035,h=sin(o.i*7.3)*.5;R[o.i]=[q.l?h*.05:x-w/2,z+q.f/2,q.l?h*.10:h*.42,0];if(o.k==='rama')ra.push(o.i);x-=w}z+=q.f+sep}
 for(const[o,n]of P){const b=R[ra[n%3]],c=R[ra[n%3+1]];R[o.i]=[(b[0]+c[0])/2+.02*sin(o.i),(b[1]+c[1])/2,(b[2]+c[2])/2+.04*sin(o.i*3),.045]}
 aparta(L.filter(o=>!P.some(p=>p[0]===o)),R,ancho,fondo);for(const[o,n]of P){const b=R[ra[n%3]],c=R[ra[n%3+1]];R[o.i][0]=(b[0]+c[0])/2+.02*sin(o.i);R[o.i][1]=(b[1]+c[1])/2}return R}
/** el bulto de una cosa tendida, en redondeles: [[x,z]…] desde su centro, y su radio. Con el largo y el gordo de verdad y ya girada */
export const bulto=(k,r=0)=>{const{w,f}=COSAS[k],R=min(w,f)/2,h=abs(w-f)/2,g=r+(k==='anfora'?.25:0),u=w>=f?[cos(g),-sin(g)]:[sin(g),cos(g)],n=h>.01?min(16,2*ceil(h/R/.8)+1):1;return{R,L:Array.from({length:n},(_,i)=>{const t=n>1?(i/(n-1)*2-1)*h:0;return[u[0]*t,u[1]*t]})}};
/** cuánto se pisan dos cosas puestas en [x,z,giro] (negativo: lo que las separa), y hacia dónde apartar la segunda */
export const pisan=(a,A,b,B)=>{let m=-9,n=[0,1];for(const p of a.L)for(const q of b.L){const x=B[0]+q[0]-A[0]-p[0],z=B[1]+q[1]-A[1]-p[1],d=hypot(x,z),k=a.R+b.R-d;if(k>m){m=k;n=d>1e-4?[x/d,z/d]:[0,1]}}return[m,n]};
// las que se tocan se apartan la mitad cada una, sin salirse de la tela
const aparta=(L,R,ancho,fondo)=>{const B=L.map(o=>bulto(o.k,R[o.i][2])),E_=B.map(b=>[0,1].map(c=>b.R+max(...b.L.map(p=>abs(p[c])))));for(let v=0;v<90;v++){let hay=0;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=R[L[i].i],b=R[L[j].i],[m,n]=pisan(B[i],a,B[j],b),e=m+.016;if(e>0){hay=1;for(let c=0;c<2;c++){a[c]-=n[c]*e*.5;b[c]+=n[c]*e*.5}}}
  L.forEach((o,i)=>{const p=R[o.i];[ancho,fondo].forEach((T,c)=>{const l=max(0,T/2-E_[i][c]);p[c]=max(-l,min(l,p[c]))})});if(!hay)break}};
