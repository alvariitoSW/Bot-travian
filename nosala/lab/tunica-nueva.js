import {entalla,acompaña} from '../entalla.js';

// Un muelle amortiguado por lado. La tela persigue la inclinación del muslo
// con retraso. Cada cuadro parte del patrón en reposo, nunca del cuadro anterior.
export function bajo(pos,Z){
 const p=pos.array, base=p.slice(), bordes=[], izq=[], peso=[];
 for(let i=0;i<p.length;i+=3){
  if(p[i+1]>=1.015)continue;
  bordes.push(i);
  izq.push(Math.max(0,Math.min(1,.5+(p[i]-.02)*4)));
  peso.push(Math.min(1,((1.015-p[i+1])/.32)**2));
 }
 const lado=h=>{
  let x=0,v=0;
  return dt=>{
   const pie=Z[h*12+9],meta=Math.max(-.016,Math.min(.016,.024*pie));
   v+=(255*(meta-x)-26*v)*dt;
   x+=v*dt;
   return Math.max(-.018,Math.min(.018,x-meta));
  };
 };
 const L=lado(2), R=lado(8);
 return segundos=>{
  const dt=Math.min(.033,Math.max(0,segundos));
  const a=L(dt),b=R(dt);
  for(let j=0;j<bordes.length;j++){
   const i=bordes[j],d=peso[j]*(b+(a-b)*izq[j]);
   p[i+2]=base[i+2]+d;
   p[i+1]=base[i+1]+Math.abs(d)*.38;
  }
  pos.needsUpdate=true;
 };
}

export async function tunicaNueva(M,so,lee,movil=M.movil){
 const {pieza}=await import('./pelo-nuevo.js');
 const m=so.ropa, anterior=m.geometry, cuerpo=so.nuevo.m.geometry.attributes;
 const g=await pieza(lee,'tunica',movil);
 if(so.ropa!==m||m.geometry!==anterior){g.dispose();throw Error('Ha cambiado la ropa durante la carga')}
 const a=g.attributes,I=g.index.array,P=cuerpo.position.array,N=cuerpo.normal.array;
 const p=entalla(a.position.array,I,P,N,{aire:.012});
 a.position.array.set(p);
 acompaña(p,a.normal.array,I,a.aI.array,a.aW.array,P,N,cuerpo.aI.array,cuerpo.aW.array);
 const paso=bajo(a.position,so.nuevo.tx.image.data);
 // Conservar el material del juego con su tejido, desgaste, humedad y sombras.
 m.geometry=g;
 return {m,paso,quita(){
  if(m.geometry===g)m.geometry=anterior;
  g.dispose();
 }};
}
