/* Retaguardia y huidas de Heraclea, con las mallas y los movimientos del juego:
   un grupo que huye se cruza con otro que entra en el plano. Nadie acaba con un
   arma dentro, nadie salta de sitio y las astas conservan su longitud. */
import assert from 'node:assert/strict';
import {readFileSync as leer} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {anadeTestudo} from '../js/gfx/testudo.js';
// Desde el 24/12 el escudo y el arma tienen hueso propio: se montan igual que en el juego.
import {huesosSueltos} from '../js/gfx/soldado.js';
import {THREE} from '../js/gfx/models.js';
import {hazMovimientos} from '../js/gfx/movimientos.js';
// Con AQVILA_ARMAS=<archivo> se mide otra versión del motor.
const {crearContactos}=await import(process.env.AQVILA_ARMAS?pathToFileURL(process.env.AQVILA_ARMAS):'../js/batalla/armas.js');
const A=new URL('../assets/soldados/',import.meta.url),SC=1.05;
const atr=(a,k)=>({array:a,count:a.length/k,getX:i=>a[i*k],getY:i=>a[i*k+1],getZ:i=>a[i*k+2],getW:i=>a[i*k+3]});
function soldado(n){
  const j=JSON.parse(leer(new URL(n+'.json',A))),copia=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
  const b=copia(leer(new URL(n+'.bin',A))),base=new Uint16Array(copia(leer(new URL(j.anim+'.bin',A)))),N=j.verts,o=j.off;
  const idx=new (j.idx32?Uint32Array:Uint16Array)(b,o.idx,j.tris*3);
  const attributes={position:atr(new Float32Array(b,o.pos,N*3),3),aSkinI:atr(new Uint8Array(b,o.si,N*4),4),aSkinW:atr(new Uint8Array(b,o.sw,N*4),4),aSet:atr(new Uint8Array(b,o.set,N),1)};
  const {position:p,aSkinI:si,aSkinW:sw}=attributes,piezas={};let l=0;
  for(const [k,m] of Object.entries(j.piezas)){piezas[k]=[...new Set(idx.subarray(l,l+m*3))];l+=m*3;}
  const Q=hazMovimientos({j,n:N,pos:v=>[p.getX(v),p.getY(v),p.getZ(v)],peso:v=>['getX','getY','getZ','getW'].map(g=>[si[g](v),sw[g](v)/255]),piezas},base);
  const R=anadeTestudo(Q,j,base);Object.assign(j.clips,R.clips);
  const B=(a,k,norma)=>new THREE.BufferAttribute(a,k,norma);
  attributes.position=B(p.array,3);attributes.normal=B(new Float32Array(N*3),3);attributes.aSkinI=B(si.array,4);attributes.aSkinW=B(sw.array,4,true);
  const nv={j,geo:{index:{array:idx},attributes},idx0:idx};
  nv.crudo=Q.sueltos?huesosSueltos(nv,R.crudo,R.cuadros,Q,R.clips):R.crudo;
  return nv;
}
function tropa(s,cap){
  const cu=new Float32Array(cap*3),mu=new Float32Array(cap).fill(1),M=new Float32Array(cap*16),giros=new Map();
  return {s,giros,pies(){},desvia(i,p,q){giros.set(i,q);},
    malla:{instanceMatrix:{array:M},geometry:{attributes:{...s.geo.attributes,aCuadro:atr(cu,3),aMuestra:atr(mu,1)}}},
    pon(i,clip,t,x,z,yaw){
      const c=s.j.clips[clip],f=(t*c.fps)%(c.n-1),a=Math.floor(f),o=i*16,co=Math.cos(yaw)*SC,se=Math.sin(yaw)*SC;
      cu.set([c.ini+a,c.ini+a+1,f-a],i*3);
      M.set([co,0,-se,0, 0,SC,0,0, se,0,co,0, x,0,z,1],o);
    }};
}
let x=7;const azar=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
const modelos={hastatus:soldado('hastatus'),hoplita:soldado('hoplita'),falangita:soldado('falangita')};

// Quince hoplitas entran en el plano mientras treinta hastati huyen entre ellos.
{
  const dt=.025,C=crearContactos({inercia:true}),huyen=tropa(modelos.hastatus,30),esperan=tropa(modelos.hoplita,15),figs=[];
  const bloque=(tr,cols,filas,frente,fondo,x0,z0,corre)=>{
    for(let i=0;i<cols*filas;i++)figs.push({tr,i,id:figs.length,corre,ph:azar()*3,desde:corre?0:.35+(i%5)*.1,
      x:x0+((i%cols+.5)/cols-.5)*frente+(azar()-.5)*.5,z:z0+(.5-(Math.floor(i/cols)+.5)/filas)*fondo+(azar()-.5)*.5});
  };
  bloque(huyen,6,5,6,5,0,0,true);bloque(esperan,5,3,5.4,4,.3,-.6,false);
  let clavadas=0,mayor=0,largos=0,cruces=0,armas=0;
  for(let n=0;n<34;n++){
    const vistos=[];
    for(const f of figs){
      if(f.corre)f.z-=2.24*dt;
      if(n*dt<f.desde)continue;
      if(f.px==null){f.px=f.x;f.pz=f.z;}
      const dx=f.x-f.px,dz=f.z-f.pz,l=Math.hypot(dx,dz),k=Math.min(1,10*dt/(l||1));
      f.sx=f.px;f.sz=f.pz;f.px+=dx*k;f.pz+=dz*k;
      f.tr.pon(f.i,f.corre?'huir':'quieto',n*dt+f.ph,f.px,f.pz,f.corre?Math.PI:0);
      C.agregar(f.id,f.tr,f.i,true,null,true,!f.visto,f.corre,true);vistos.push(f);
    }
    const r=C.resolver(n?dt:0);
    clavadas+=r.despues;cruces+=r.pendientes;armas+=r.armas;
    for(const f of vistos){
      const c=C.desplazamiento(f.id);if(c){f.px+=c.dx;f.pz+=c.dz;}
      if(f.visto)mayor=Math.max(mayor,Math.hypot(f.px-f.sx,f.pz-f.sz));
      f.visto=true;
    }
    for(const tr of [huyen,esperan])for(const q of tr.giros.values()){largos=Math.max(largos,Math.abs(Math.hypot(...q)-1));}
  }
  console.log(`Huida: ${armas} armas, ${clavadas} clavadas, ${cruces} sin salida limpia, salto mayor ${(mayor*100).toFixed(0)} cm.`);
  assert.equal(clavadas,0,'ningún arma dibujada dentro de un hombre o un escudo');
  assert(mayor<.28,'nadie salta de sitio: '+mayor);
  assert(largos<1e-5,'el arma gira, no se estira');
}
// La pica no cambia: ni quien la lleva en marcha entre otros la empina.
{
  const C=crearContactos({inercia:true}),tr=tropa(modelos.falangita,3);
  for(let n=0;n<20;n++){
    for(let i=0;i<3;i++){tr.pon(i,'guardia',n*.025,i*1.5,0,0);C.agregar(i,tr,i,i===1,null,true,n===0,true,false);}
    C.resolver(n?.025:0);
  }
  for(const q of tr.giros.values())assert(q[3]>.999,'la pica sigue su propio gesto entre compañeros');
}
console.log('Retaguardia y huidas comprobadas.');
