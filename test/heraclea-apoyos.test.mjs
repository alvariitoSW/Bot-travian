/* Apoyos, inercia y gestos de Heraclea: el pie que pisa no resbala, nadie salta
   de sitio y ninguna guardia atraviesa el propio escudo. */
import assert from 'node:assert/strict';
import {readFileSync as leer} from 'node:fs';
import {apoyar,crearContactos,desviar,medirEscudo,posarEscudo,intrusion} from '../js/batalla/armas.js';
import {hazMovimientos} from '../js/gfx/movimientos.js';

// Un cuerpo que avanza a 0,6 m/s: cada pie o está clavado o va por el aire.
{
  const dt=.025,mundo=(e,m)=>m.map((p,i)=>[p[0]+e.sale[i][0],e.sale[i][1],p[2]+e.sale[i][2]]);
  let e=null,antes=null,pasos=0,juntos=0;
  for(let n=0;n<240;n++){
    const z=n*dt*.6,metas=[[-.12,0,z+.2],[.12,0,z-.2]];
    e=apoyar(e,metas,1,dt,0,.6);
    const ahora=mundo(e,metas),aire=e.p.map(p=>p.t<1);
    if(antes)for(let i=0;i<2;i++){
      const d=Math.hypot(ahora[i][0]-antes[i][0],ahora[i][2]-antes[i][2]);
      if(!aire[i]&&!e.iba?.[i])assert(d<1e-9,'el pie apoyado resbala '+d);
      if(aire[i]&&!e.iba?.[i])pasos++;
      assert(Math.hypot(e.sale[i][0],e.sale[i][2])<.271,'el pie se queda atrás');
    }
    if(aire[0]&&aire[1])juntos++;
    e.iba=aire;antes=ahora;
  }
  assert(pasos>=8,'da pasos para seguir al cuerpo');assert.equal(juntos,0,'nunca los dos pies en el aire');
}
// Quieto, no da ningún paso.
{
  let e=null;const m=[[-.12,0,.2],[.12,0,-.2]];
  for(let n=0;n<60;n++){e=apoyar(e,m,1,.025);assert.deepEqual(e.sale.flat().map(Math.abs),[0,0,0,0,0,0]);}
}
// Dos hombres encimados se separan andando: ningún fotograma supera un paso corto.
{
  const C=crearContactos({inercia:true}),x=[0,.3];
  let mayor=0;
  for(let n=0;n<60;n++){
    x.forEach((v,i)=>C.presencia(i,v,0,1));C.resolver(.025);
    x.forEach((v,i)=>{const d=C.desplazamiento(i)?.dx||0;mayor=Math.max(mayor,Math.abs(d));x[i]+=d;});
  }
  assert(Math.abs(x[1]-x[0])>.87,'acaban separados');assert(mayor<=2.4*.025+.0041,'sin saltos: '+mayor);
}
// Si el gesto pide cruzar un escudo, el arma se queda cerca de donde estaba.
{
  const v=[];for(const x of [-.4,.4])for(const y of [-.6,.6])for(const z of [-.03,.03])v.push([x,y,z]);
  const E=posarEscudo(medirEscudo(v),([x,y,z])=>[x,1.1+y,.6+z]);E.anterior=E;
  const p=[0,1.1,0],r=.03,u=[Math.sin(.95),0,Math.cos(.95)],lin=k=>p.map((q,i)=>q+u[i]*k);
  const anterior={a:lin(-.14),b:lin(1),p,x:.95,y:0};
  assert.equal(intrusion(anterior.a,anterior.b,r,E),0);
  const s=desviar({p,dir:[0,0,1],r,largo:1,cola:.14,anterior,resbala:true},[E],anterior);
  assert.equal(s.fondo,0);assert(!s.cruza);
  assert(Math.acos(Math.min(1,s.u[0]*u[0]+s.u[1]*u[1]+s.u[2]*u[2]))<.5,'no da la vuelta');
}
// Las guardias y las paradas dejan libre el propio escudo, con las mallas del juego.
// Desde el 24/12 el escudo y el arma tienen hueso propio, y se miden donde el juego los dibuja.
const A=new URL('../assets/soldados/',import.meta.url);
const GESTOS={hastatus:['guardia','guardia2','para_alta','para_baja'],triario:['guardia','guardia2','para_alta','para_baja'],hoplita:['guardia','guardia2','carga','paso_armado','para_alta','para_baja']};
const res=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
for(const [n,gestos] of Object.entries(GESTOS)){
  const j=JSON.parse(leer(new URL(n+'.json',A))),b=leer(new URL(n+'.bin',A)),a=leer(new URL(j.anim+'.bin',A)),piezas={};
  const idx=new (j.idx32?Uint32Array:Uint16Array)(b.buffer,b.byteOffset+j.off.idx,j.tris*3);let o=0;
  for(const [k,m] of Object.entries(j.piezas)){piezas[k]=[...new Set(idx.subarray(o,o+m*3))];o+=m*3;}
  const pos=v=>[0,1,2].map(i=>b.readFloatLE((v*3+i)*4+j.off.pos)),peso=v=>[0,1,2,3].map(i=>[b[j.off.si+v*4+i],b[j.off.sw+v*4+i]/255]);
  const m=hazMovimientos({j,n:j.verts,pos,peso,piezas},new Uint16Array(a.buffer,a.byteOffset,a.length/2));
  const cen=ids=>ids.reduce((s,v)=>{const p=pos(v);return s.map((x,i)=>x+p[i]/ids.length);},[0,0,0]);
  const esc=[...new Set(Object.entries(piezas).filter(([k])=>k.startsWith('escudo')).flatMap(([,v])=>v))],hE=b[j.off.si+esc[0]*4],E=medirEscudo(esc.map(pos));
  const asta=!!piezas.lanza_punta,pu=asta?piezas.lanza_asta:piezas.espada_puno,ho=asta?piezas.lanza_punta:piezas.espada_hoja,h=b[j.off.si+pu[0]*4],c=cen(pu),e=res(cen(ho),c),L=Math.hypot(...e),u=e.map(x=>x/L);
  let ma=0,mi=0;for(const v of [...pu,...ho]){const z=dot(res(pos(v),c),u);ma=Math.max(ma,z);mi=Math.min(mi,z);}
  for(const k of gestos){
    const cl=m.clips[k];assert(cl,n+' '+k);
    for(let f=0;f<cl.n;f++){
      const ap=(q,p)=>{const M=(m.sueltos&&m.fila(cl.ini+f,q===hE?'escudo':'arma'))||m.fila(cl.ini+f,j.huesos[q]);return [0,4,8].map(i=>M[i]*p[0]+M[i+1]*p[1]+M[i+2]*p[2]+M[i+3]);};
      const d=intrusion(ap(h,c.map((x,i)=>x+u[i]*mi)),ap(h,c.map((x,i)=>x+u[i]*ma)),asta?.031:.042,posarEscudo(E,p=>ap(hE,p)));
      assert(d<.002,`${n} ${k} ${f}: el arma entra ${(d*100).toFixed(1)} cm en su escudo`);
    }
  }
}
console.log('Pies clavados, cuerpos sin saltos, armas que no dan la vuelta y guardias libres del propio escudo.');
