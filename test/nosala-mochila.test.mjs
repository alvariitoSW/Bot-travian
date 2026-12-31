// El zurrón: de qué sale, cuánto cabe y qué forma tiene. node test/nosala-mochila.test.mjs
import {bolsa,CABEN} from '../nosala/cosas.js';import {bolson,talla,lazo} from '../nosala/saco.js';
let mal=0;const di=(b,t)=>{console.log((b?'bien ':'MAL ')+t);if(!b)mal=1};
{const B=bolsa({E:{}}),u=B.coge('cuero'),r=B.coge('cuerda'),m0=B.materia(),s=B.junta(r,u);di(s?.k==='zurron'&&B.hay('zurron')&&!B.hay('cuero')&&Math.abs(B.metros('cuerda')-4.5)<1e-6,'un cuero y metro y medio de cuerda: el resto del rollo se queda');di(['cuero','cuerda'].every(k=>Math.abs(B.materia()[k]-m0[k])<1e-5),'y no se pierde ni un palmo');const v=B.coge('cuero');di(!B.puede(v,r),'uno, y no dos')}
{const B=bolsa({E:{}}),u=B.coge('cuero'),r=B.coge('cuerda',{q:1.2});di(!B.junta(u,r)&&B.hay('cuero')&&B.metros('cuerda')===1.2,'con un cabo corto no sale, y nada se toca')}
{const llena=(E,k)=>{const B=bolsa({E});let n=0;while(B.cabe(k)&&n<99){B.coge(k);n++}return[n,B]},[a]=llena({vivir:{}},'yesca'),[b]=llena({vivir:{},bolsa:[{k:'zurron',i:1}]},'yesca'),[c]=llena({vivir:{}},'rama'),[d]=llena({vivir:{},bolsa:[{k:'zurron',i:1}]},'rama'),[e,B]=llena({},'rama');di(a===CABEN.hatillo[0]&&c===CABEN.hatillo[1]&&b===CABEN.zurron[0]&&d===CABEN.zurron[1],`caben ${a} y ${c} sin él; con él, ${b} y ${d}`);di(e===99,'en la historia no hay tope');
 const M=bolsa({E:{vivir:{}}});for(let i=0;i<14;i++)M.coge('cuerda');di(M.cabe('cuerda'),'un cabo se anuda al rollo: siempre cabe')}
// la forma: cerrada, sin puntos perdidos, y la espalda más plana que la panza
const masa=()=>{const P=[],q={P,capa(){return q},canto(){return q},red(w,h,f){const L=[];for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)L.push(f(i/w,j/h,i,j)[0]);P.push(L);return q}};return q};
let peor=0,plano=true,crece=0,sale=0;for(const ll of[0,.333,.667,1])for(const bo of[0,.25,1]){const q=bolson(masa(),{ll,bo}),t=talla(ll,bo),F=q.P[0],D=q.P[q.P.length-1];if(q.P.flat().flat().some(v=>!Number.isFinite(v)))peor=9;const z=F.map(p=>p[2]);if(Math.max(...z)>-Math.min(...z)*.85)plano=false;if(!bo){const w=Math.max(...F.map(p=>p[0]));if(w<crece)peor=8;crece=w}
 // lo de dentro no asoma: en la misma fila y la misma columna, más cerca del eje
 const an=49;for(let j=0;j<D.length/an;j++)for(let i=0;i<an;i++){const p=D[j*an+i];let m=9,b=null;for(let f=i;f<F.length;f+=an){const d=Math.abs(F[f][1]-p[1]);if(d<m){m=d;b=F[f]}}if(m>.004||Math.hypot(p[0],p[2])>Math.hypot(b[0],b[2]))sale++}
 if(lazo({ll,bo})[0].some(p=>p.some(v=>!Number.isFinite(v))||p[1]<t.H*.4))peor=7}
di(!peor,'todas las tallas salen enteras, y lleno es más ancho que vacío');di(plano,'por la espalda va más plano que por fuera');di(!sale,'el forro no asoma por fuera');
process.exit(mal);
