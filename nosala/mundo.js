// El mundo entero sin cargas. Hay una copia gruesa de todo, siempre en memoria, y trozos finos de 128 m solo alrededor de ti: se piden antes de que hagan falta, los abre otro hilo y se sueltan cuando quedan atrás.
//   const D=await abreMundo({lee});  por cuadro: D.sigue(x,z)  ·  al empezar o al saltar lejos: await D.espera(x,z)
// Las preguntas (alt, hierba, camino, anda, repisa, pisa, ruina) contestan siempre: con el trozo fino si está y, si no, con la copia gruesa. Corre también en Node.
// Lo que puede salir mal y qué se hace: el trozo no llega → a los tres segundos se rellena con la copia gruesa y, si falla, se vuelve a pedir cada cuatro; no hay otro hilo (página empaquetada, navegador que no deja) → se abre aquí, a raciones de 2 ms.
import {LT,RES,NT,NA,NM,PASO,BASE,infla,alturas,monta,deGruesa,horizonte,deUna} from './trozo.js';
const {floor,round,max,min,hypot,abs}=Math,cl=(x,a,b)=>max(a,min(b,x));
export const VEN=4; // la ventana fina: 4 × 4 trozos (512 × 512 m). Contigo dentro, nunca hay menos de 182 m finos por ningún lado
const HOL=.08,ANTES=44,GUARDA=26,TARDA=3; // holgura para no ir y venir en la raya · metros de adelanto al pedir · trozos en memoria como mucho · segundos de paciencia
export async function abreMundo({lee,base='isla',obrero=true,ahora=()=>performance.now(),otra=4000,infla:abreB=infla}){const t=await abreB(new Uint8Array(await lee(base+'.bin'))),L=new DataView(t.buffer).getUint32(0,true),I=JSON.parse(new TextDecoder().decode(t.subarray(4,4+L))),d=t.subarray(4+L),c=k=>d.subarray(I.capas[k][0],I.capas[k][0]+I.capas[k][1]),{nx,nz,x0:X0,z0:Z0}=I,w=nx*NT/4,h=nz*NT/4,R4=RES*4;
 const pa=c('pas'),G={w,h,A:deUna(alturas(c('lo'),c('hi'),w,h)),cam:c('cam'),and:c('and'),pas:pa,pas2:c('pas2').map((v,k)=>v+pa[k]&255),pis:c('pis'),py:c('py')};
 const T=new Array(nx*nz).fill(null),E=new Map(),cola=[],mano=[];let ob=null,nid=0,vuela=0,mi=1e9,mj=1e9,t0=ahora();const vivos=[];
 // ---- quién abre los trozos ----
 const esp=new Map();if(obrero&&typeof Worker!=='undefined')try{ob=new Worker(new URL('./obrero.js',import.meta.url),{type:'module'});ob.onmessage=e=>{const p=esp.get(e.data.id);if(!p)return;esp.delete(e.data.id);e.data.mal?p.no(new Error(e.data.mal)):p.si(e.data.r)};ob.onerror=()=>{ob=null;D.hilo=false;for(const p of esp.values())p.no(new Error('sin obrero'));esp.clear()}}catch{ob=null}
 const alObrero=(m,t)=>new Promise((si,no)=>{const id=++nid;esp.set(id,{si,no});ob.postMessage({...m,id},t)});
 /** pone un generador en la fila de lo que se hace aquí a raciones */const aqui=g=>new Promise((si,no)=>mano.push({g,si,no}));
 const abre=async(q,ciudad)=>{const s=q.slice(0);if(ob)try{return await alObrero({b:new Uint8Array(q),ciudad},[q])}catch(e){if(ob)throw e;q=s}return aqui(monta(await abreB(new Uint8Array(q)),ciudad))};
 const D={I,G,T,rui1:c('rui'),lej:new Int16Array(c('lej').slice().buffer),X0,Z0,LT,nx,nz,ANCHO:nx*LT,FONDO:nz*LT,ciudad:false,hilo:!!ob,e:I.e||1,pedidos:0,soltados:0,
  /** la esquina de la ventana fina, en trozos */get marco(){return[mi,mj]},
  alt(x,z){const u=(x-X0)/LT,v=(z-Z0)/LT,i=floor(u),j=floor(v),t=i>=0&&j>=0&&i<nx&&j<nz?T[j*nx+i]:null;if(!t)return D.lejos(x,z);const a=(u-i)*NT+1,b=(v-j)*NT+1,p=a|0,q=b|0,f=a-p,g=b-q,k=q*NA+p,A=t.A,m=A[k]+(A[k+1]-A[k])*f,n=A[k+NA]+(A[k+NA+1]-A[k+NA])*f;return(m+(n-m)*g)*PASO+BASE},
  /** la altura de la copia gruesa */lejos(x,z){const u=(x-X0)/R4,v=(z-Z0)/R4;if(!(u>=0&&v>=0&&u<w-1&&v<h-1))return-14;const i=u|0,j=v|0,f=u-i,g=v-j,k=j*w+i,A=G.A,m=A[k]+(A[k+1]-A[k])*f,n=A[k+w]+(A[k+w+1]-A[k+w])*f;return(m+(n-m)*g)*PASO+BASE},
  /** el valor de una capa: fino si se puede. n: puntos por lado del trozo */capa(k,x,z,n){const u=(x-X0)/LT*n,v=(z-Z0)/LT*n,a=round(u),b=round(v),i=floor(a/n),j=floor(b/n);if(i<0||j<0||i>=nx||j>=nz)return 0;const t=T[j*nx+i];if(t)return t[k]?t[k][(b-j*n)*n+a-i*n]:0;const s=G[k],q=n/64;return s?s[min(h-1,b/q|0)*w+min(w-1,a/q|0)]:0},
  hierba:(x,z)=>D.capa(D.ciudad?'pas2':'pas',x,z,NM)/20-1,camino:(x,z)=>3-D.capa('cam',x,z,NT)/40,
  /** ¿se puede estar aquí? Ni pared, ni fondo del mar, ni un sitio del que no se vuelve */anda:(x,z)=>D.capa('and',x,z,NT)===1,
  /** seco, pero sin salida andando: de ahí te saca el mar */repisa:(x,z)=>D.capa('and',x,z,NT)===2,
  pisa(x,z){if(D.alt(x,z)<.02)return'agua';const s=I.suelos[D.capa('pis',x,z,NM)];return D.camino(x,z)<1.1&&/hierba/.test(s)?'tierra':/^hierba/.test(s)?D.hierba(x,z)>.35?'hierba_alta':'hierba':s},
  /** metros de muro que asoman (0 si la ciudad no se ve todavía) */ruina(x,z){if(!D.ciudad)return 0;const i=floor((x-X0)/LT),j=floor((z-Z0)/LT),t=T[j*nx+i];return t?.rui?D.capa('rui',x,z,NT)/20:0},
  /** ¿están abiertos todos los trozos finos a r metros? */listo(x,z,r=150){for(let j=floor((z-r-Z0)/LT);j<=floor((z+r-Z0)/LT);j++)for(let i=floor((x-r-X0)/LT);i<=floor((x+r-X0)/LT);i++)if(i>=0&&j>=0&&i<nx&&j<nz&&!T[j*nx+i])return false;return true},
  /** megas en memoria: la copia gruesa y los trozos abiertos */megas:()=>{let t=G.A.byteLength+d.length+G.pas2.length;for(const q of vivos)t+=q.bytes;return t/1048576},get abiertos(){return vivos.length},
  /** por cuadro: qué hace falta desde aquí, qué se suelta y, si no hay obrero, un poco de trabajo */sigue(x,z,ms=2){const r=ahora();marca(x,z);if(D.fijo)return;const quiere=falta(x,z);for(const k of quiere)if(!T[k]&&!E.has(k)){E.set(k,{t:r,x:0});cola.push(k)}
   cola.sort((a,b)=>lejos_(a,x,z)-lejos_(b,x,z));while(vuela<2&&cola.length)trae(cola.shift());
   for(const[k,e]of E)if(!e.x&&r-e.t>TARDA*1000){e.x=1;aqui(deGruesa(G,k%nx,k/nx|0)).then(q=>{if(!T[k])pon(k,q,true)})}
   yo=[x,z,new Set(quiere)];if(vivos.length>GUARDA||r-t0>1000){t0=r;suelta()}
   if(mano.length)trabaja(ms)},
  /** vuelve a traer un trozo que ya está (la tarjeta lo necesita otra vez y sus dibujos ya no se guardan); mientras llega, sigue valiendo el que hay */rehaz(k){if(!E.has(k)){E.set(k,{t:ahora(),x:1});cola.push(k)}},
  /** abre todo lo de alrededor y espera a que esté. Para empezar, y para saltar lejos */async espera(x,z,r=null){marca(x,z,true);const w=falta(x,z,0);yo=[x,z,new Set(w)];/* desde ya cuenta el sitio nuevo: si no, suelta() tira lo recién abierto */const q=w.filter(k=>!T[k]&&(r===null||lejos_(k,x,z)<r));await hasta(Promise.all(q.map(k=>E.get(k)?.p||trae(k,true))))},
  /** abre los trozos que tocan este círculo y los deja atados: para lo que se construye al cargar lejos de ti (el árbol) */async ata(x,z,r=0){const q=[];for(let j=floor((z-r-Z0)/LT);j<=floor((z+r-Z0)/LT);j++)for(let i=floor((x-r-X0)/LT);i<=floor((x+r-X0)/LT);i++)if(i>=0&&j>=0&&i<nx&&j<nz)q.push(j*nx+i);await hasta(Promise.all(q.map(k=>T[k]?0:E.get(k)?.p||trae(k,true))));for(const k of q)if(T[k])T[k].ata=true;return()=>{for(const k of q)if(T[k])T[k].ata=false}},
  /** cuánto asoma el terreno en ocho direcciones: para que el sol se mueva (suelo.js). En el obrero, o aquí de una vez */async horizonte(){if(ob)try{const A=G.A.slice();return await alObrero({que:'horizonte',A,w,h,res:R4},[A.buffer])}catch{}return deUna(horizonte(G.A,w,h,R4))},
  tira(){ob?.terminate();ob=null;vivos.length=0;T.fill(null);E.clear();cola.length=mano.length=0}};
 const lejos_=(k,x,z)=>{const a=X0+(k%nx)*LT,b=Z0+(k/nx|0)*LT;return hypot(max(a-x,0,x-a-LT),max(b-z,0,z-b-LT))};
 /** hace a raciones lo que toque hacer aquí */const trabaja=ms=>{const f=ahora()+ms;do{const m=mano[0];try{const s=m.g.next();if(s.done){mano.shift();m.si(s.value)}}catch(e){mano.shift();m.no(e)}}while(mano.length&&ahora()<f)};
 // esperar a algo sin que nadie llame a sigue(): lo que hubiera a medias se termina aquí
 const hasta=async p=>{let f=false;p.then(()=>f=true,()=>f=true);while(!f){if(mano.length)trabaja(30);await new Promise(r=>setTimeout(r,0))}return p};
 // suelta lo que sobra, empezando por lo más lejano: nunca hay más de GUARDA trozos si no hacen falta todos
 let yo=null;const suelta=()=>{if(!yo)return;const[x,z,s]=yo;vivos.sort((a,b)=>lejos_(a.k,x,z)-lejos_(b.k,x,z));for(let n=vivos.length-1;n>=0;n--){const q=vivos[n];if(s.has(q.k)||q.ata)continue;if(vivos.length>GUARDA||lejos_(q.k,x,z)>LT*2.6){T[q.k]=null;vivos.splice(n,1);D.soltados++}}};
 // la ventana se mueve de trozo en trozo cuando cruzas la mitad del tuyo, con holgura
 const eje=(m,v,ya)=>{const f=v-VEN/2+.5;return ya||abs(m-f)>3?floor(f):f>=m+1+HOL?m+1:f<m-HOL?m-1:m},marca=(x,z,ya)=>{mi=eje(mi,(x-X0)/LT,ya);mj=eje(mj,(z-Z0)/LT,ya)};
 const falta=(x,z,a=ANTES)=>{const s=new Set();const mete=(i0,j0)=>{for(let j=j0;j<j0+VEN;j++)for(let i=i0;i<i0+VEN;i++)if(i>=0&&j>=0&&i<nx&&j<nz)s.add(j*nx+i)};mete(mi,mj);if(a){const u=(x-X0)/LT-VEN/2+.5,v=(z-Z0)/LT-VEN/2+.5,e=a/LT;for(const q of[floor(u-e),floor(u+e)])for(const p of[floor(v-e),floor(v+e)])if(q!==mi||p!==mj)mete(q,p)}return[...s]};
 const pon=(k,q,apano=false)=>{const viejo=T[k];q.k=k;q.i=k%nx;q.j=k/nx|0;q.apano=apano;q.bytes=0;for(const n of['A','cam','and','pas','pas2','pis','rui','cel'])if(q[n])q.bytes+=q[n].byteLength;if(viejo){vivos.splice(vivos.indexOf(viejo),1);q.ata=viejo.ata}T[k]=q;vivos.push(q);if(vivos.length>GUARDA)suelta();D.alPoner?.(q)};
 const trae=(k,ya)=>{const c=cola.indexOf(k);if(c>=0)cola.splice(c,1);const e=E.get(k)||{t:ahora(),x:0};E.set(k,e);vuela++;D.pedidos++;const i=k%nx,j=k/nx|0,n=I.hay[k];if(ya)e.t=1e15;
  return e.p=(async()=>{try{if(!n)pon(k,ya?deUna(deGruesa(G,i,j)):await aqui(deGruesa(G,i,j)));else{const b=await lee(`${base}_${i}_${j}.bin`),g=ob||!ya?abre(b,n<0):abreB(new Uint8Array(b)).then(q=>deUna(monta(q,n<0)));pon(k,await g)}}catch(x){D.fallos=(D.fallos||0)+1;if(!T[k]||T[k].apano)setTimeout?.(()=>{if(T[k]?.apano)trae(k)},otra);else T[k].pide=false;if(!T[k])pon(k,deUna(deGruesa(G,i,j)),true)}finally{vuela--;E.delete(k)}})()};
 return D}
