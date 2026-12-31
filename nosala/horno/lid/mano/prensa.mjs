// El apretón de antebrazo, buscado en seco: node prensa.mjs   (sin navegador; usa tacto.js, el que cierra los dedos hasta tocar, y las medidas de la piel de la lucha)
// Dos diestras que se cogen por el antebrazo son la misma mano girada media vuelta: se busca una y sirve para las dos. Escribe lo que va en PRENSA (lid-mano.js)
import {register} from 'node:module';import fs from 'node:fs';const R_=new URL('../../../../',import.meta.url);
register('data:text/javascript,'+encodeURIComponent(`export async function resolve(s,c,n){if(s==='three')return{url:${JSON.stringify(new URL('_g/npm/node_modules/three/build/three.module.js',R_).href)},shortCircuit:true};return n(s,c)}`));
const {abre}=await import(R_+'nosala/datos.js'),{tacto,palo}=await import(R_+'nosala/tacto.js'),lee=async f=>{const b=fs.readFileSync(new URL('nosala/datos/'+f,R_));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
export const D=await abre(lee,'lid-piel'),G=D.geo('piel'),P=G.attributes.position.array,I=G.attributes.aI.array,W=G.attributes.aW.array,TC=tacto({ind:D.ind,p:P,i:I,w:W});
const de=(a,b)=>a.map((x,i)=>x-b[i]),pt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],un=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},cz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// el antebrazo derecho en su marco: x, de la muñeca al codo; y, hacia los pulsos; z = x × y
const w=D.ind.muñeca.R,codo=[-.334,1.173,.014],x=un(de(codo,w)),E=TC.MA.R.E,y=un(de(E.pal,x.map(v=>v*pt(E.pal,x)))),z=cz(x,y);
const cad=new Map();D.ind.grupos.forEach(([k,a,c])=>{if(k==='brazos'||k==='manos')for(let i=0;i<c;i++)cad.set(G.index.array[a+i],k)});
const Q=[];for(const v of cad.keys()){if(P[v*3]>-.2)continue;let b=0;for(let k=1;k<4;k++)if(W[v*4+k]>W[v*4+b])b=k;if(I[v*4+b]>=36)continue;const q=de([P[v*3],P[v*3+1],P[v*3+2]],w);Q.push([pt(q,x),pt(q,y),pt(q,z)])}
export const corte=t=>{const S=Q.filter(q=>Math.abs(q[0]-t)<.011);if(S.length<6)return null;const e=(k,s)=>Math.max(...S.map(q=>s*q[k]));const y1=e(1,1),y0=-e(1,-1),z1=e(2,1),z0=-e(2,-1);return{t,cy:(y0+y1)/2,ry:(y1-y0)/2,cz:(z0+z1)/2,rz:(z1-z0)/2,n:S.length}};
if(process.argv[1]===new URL(import.meta.url).pathname){for(let t=-.09;t<.2;t+=.015){const c=corte(t);console.log(c?Object.values(c).map(v=>(v*1000).toFixed(0).padStart(6)).join(''):t)}
 console.log('fd·x',pt(E.fd,x).toFixed(2),'pal·y',pt(E.pal,y).toFixed(2),'tr',[x,y,z].map(a=>pt(E.tr,a).toFixed(2)))}
// ---- lo que se coge: antebrazo (con su muñequera) y mano del otro, cada corte como dos palos juntos, que es ovalado
export const GR=Math.PI/180,gi=(e,a,v)=>{const c=Math.cos(a),s=Math.sin(a),k=pt(e,v)*(1-c),q=cz(e,v);return v.map((x,i)=>x*c+q[i]*s+e[i]*k)};
export const piezas=(ex,la,cuero=.0050)=>{const X=v=>gi(E.pal,la*GR,gi(E.tr,ex*GR,v)),A=X(x),Y=X(y),Z=X(z),L=[];for(const s of[-1,1]){const p=[],r=[];for(const t of[-.085,-.06,-.03,-.012]){const c=corte(t);p.push([0,1,2].map(i=>x[i]*t+y[i]*c.cy*.6+z[i]*s*(c.rz-c.ry*.8)));r.push(c.ry*.78)}for(const t of[.012,.024,.026,.045,.07,.09,.108,.112,.15,.19]){const q=t>=.026&&t<=.108,ry=.0215+.07*Math.max(0,t-.02)+(q?cuero:0),rz=.0285+.05*Math.max(0,t-.02)+(q?cuero:0);p.push([0,1,2].map(i=>A[i]*t+Z[i]*s*(rz-ry)));r.push(ry)}L.push(palo(p,r))}return{L,A,Y,Z}};
/** v: ladeo del eje de la media vuelta (dos), dónde cae la otra muñeca (dos), y cuánto se dobla la muñeca hacia atrás y hacia el meñique */
export const mide=(v,ver)=>{const[a1,a2,s,d,ex,la]=v,a=un([0,1,2].map(i=>E.tr[i]+E.fd[i]*Math.tan(a1)+E.pal[i]*Math.tan(a2))),u=un(de(E.fd,a.map(k=>k*pt(E.fd,a)))),n=cz(a,u),n_=pt(n,E.pal)<0?n.map(k=>-k):n,p=[0,1,2].map(i=>u[i]*s+n_[i]*d),q=[...a,0],{L,A}=piezas(ex,la),h=TC.agarre({l:'R',muñeca:{p,q},piezas:L,modo:'puño',fuerza:.5}),hu=TC.dice.hueco.map(o=>o.map(k=>k*1000));
 const C=TC.dice.C;let pm=[],m=9;const pal=TC.MA.R.pal;for(let i=0;i<pal.length;i+=3){const k=TC.lejos(C,[pal[i],pal[i+1],pal[i+2]])*1000;pm.push(k);m=Math.min(m,k)}pm.sort((a,b)=>a-b);const cer=pm[Math.floor(pm.length*.3)],cer6=pm[Math.floor(pm.length*.6)];
 const B=TC.gira(q,A),ch=Math.acos(Math.max(-1,Math.min(1,-pt(A,B))))/GR;
 // lo que rodea cada dedo: el ángulo que barre alrededor del antebrazo del otro
 const qi=[-q[0],-q[1],-q[2],0],eje=TC.gira(qi,A);let ro=0;for(const f of[1,2,3,4]){const S=TC.dice.S[f],k=un(de(S[2].b,S[0].a));ro+=Math.abs(pt(k,eje))}
 const[S0,S1]=RANGO,s_=x=>x*x,ma=Math.max;let c=0;for(let f=0;f<5;f++)for(let i=0;i<3;i++){const g=hu[f][i],pe=f?[.3,1,1.4][i]:[0,.2,1.2][i];c+=pe*(s_(ma(0,g-1)/3)+3*s_(ma(0,-g-2)/1.5))}
 c+=6*s_(ma(0,-m-2)/2)+2*s_(ma(0,cer-1.5)/2)+.6*s_(ma(0,cer6-6)/4)+6*s_(ma(0,ch-CH)/4)+4*s_(ma(0,ex-28)/8)+4*s_(ma(0,4-ex)/8)+4*s_(ma(0,la-24)/6)+3*s_(ma(0,-la-6)/6)+3.0*ro+6*s_(ma(0,s-S1)/.01)+6*s_(ma(0,S0-s)/.01);
 return ver?{c,h:[...h],hu,m,cer,cer6,ch,ro,p,a,v,A}:c};
/** cuánto se quiebran entre sí los dos antebrazos, en grados: tirando, casi en línea. Con más, los codos se iban para arriba */const CH=3,RANGO=[+(process.argv[4]??.03),+(process.argv[5]??.07)];let se=+(process.argv[2]||3);const az=()=>(se=(se*16807)%2147483647)/2147483647;
if(process.argv[1]===new URL(import.meta.url).pathname){let me=null,mc=1e9;const t0=Date.now();for(let r=0;r<+(process.argv[3]||24);r++){let v=[(az()-.5)*.9,(az()-.5)*.8,.02+az()*.09,.03+az()*.03,10+az()*18,az()*24],c=mide(v),pa=[.2,.2,.02,.008,8,8];for(let i=0;i<260;i++){const w=v.map((x,k)=>x+(az()+az()-1)*pa[k]*(az()<.5?1:0)),e=mide(w);if(e<c){c=e;v=w}else if(i%30===29)pa=pa.map(x=>x*.72)}if(c<mc){mc=c;me=v;console.log(r,c.toFixed(2),v.map(x=>x.toFixed(3)).join(' '))}}
 const o=mide(me,1);console.log((Date.now()-t0)/1e3,'s');console.log(JSON.stringify(o,(k,v)=>typeof v==='number'?+v.toFixed(3):v))}
