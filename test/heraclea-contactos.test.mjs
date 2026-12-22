import assert from 'node:assert/strict';
import {medirEscudo,posarEscudo,intrusion,cruzaEntre,desviar} from '../js/batalla/armas.js';
import {crearLucha} from '../js/gfx/lucha.js';

// Escudo de madera sobre el plano XY. Los controles incluyen las esquinas
// fuera del antiguo volumen redondo y la cara posterior.
const vertices=[];
for(const x of [-.38,.38])for(const y of [-.62,.62])for(const z of [-.035,.035])vertices.push([x,y,z]);
const tabla=medirEscudo(vertices);
for(const ang of [0,.38,1.35,Math.PI]){
  const c=Math.cos(ang),s=Math.sin(ang);
  const pose=([x,y,z])=>[.15+c*x+s*z,1.1+y,1-s*x+c*z];
  const E=posarEscudo(tabla,pose);
  for(const [x,y] of [[0,0],[.365,.60],[-.36,-.59],[.33,-.60]]){
    const a=pose([x,y,-.4]),b=pose([x,y,.4]);
    assert(intrusion(a,b,.03,E)>.03);
    assert(intrusion(b,a,.03,E)>.03);
  }
  assert.equal(intrusion(pose([.44,.2,-.4]),pose([.44,.2,.4]),.03,E),0);
  const arma={p:pose([0,0,-1]),dir:[s,0,c],r:.033,largo:1.04,cola:.14};
  const r=desviar(arma,[E]);
  assert(r.antes>0&&r.fondo===0);
  assert.equal(intrusion(r.a,r.b,.033,E),0);
}
const quieto=posarEscudo(tabla,([x,y,z])=>[x,y+1,z+1]);
const movido=posarEscudo(tabla,([x,y,z])=>[x,y+1,z+1.2]);
movido.anterior=quieto;
const inicio={a:[-.15,1,.75],b:[.15,1,.75]},fin={a:[-.15,1,1.5],b:[.15,1,1.5]};
assert(cruzaEntre(fin.a,fin.b,inicio,movido,movido.r+.04));
assert(!cruzaEntre([1,1,1.5],[1.2,1,1.5],{a:[1,1,.75],b:[1.2,1,.75]},movido,movido.r+.04));
const tronco={a:[0,.95,1.3],b:[0,1.6,1.36],r:.23,tipo:'cuerpo'};
const brazo={a:[.31,1.45,.8],b:[.18,.98,.79],r:.1,tipo:'cuerpo'};
const espada={a:[-.5,1.03,.82],b:[0,1.14,.85],r:.035,tipo:'arma'};
for(const largo of [.92,1.45,2.1,5.4]){
  const arma={p:[0,1.1,0],dir:[0,0,1],r:.041,largo,cola:.13};
  const obstaculos=[tronco,brazo,quieto,espada];
  const r=desviar(arma,obstaculos);
  for(const v of obstaculos)assert.equal(intrusion(r.a,r.b,arma.r,v),0);
  assert(Math.abs(Math.hypot(...r.a.map((v,i)=>v-r.b[i]))-largo-.13)<1e-6);
}
// Canal de 85 mm para un asta de 80 mm, con el puño en el centro.
// El ángulo que lo atraviesa queda entre dos direcciones de búsqueda.
const canal=[];
for(const eje of [0,1])for(const lado of [-1,1]){
  const puntos=[];
  for(const d of [.0425,1.3])for(const u of [-1.4,1.4])for(const z of [-1.5,1.5])
    puntos.push(eje?[u,lado*d,z]:[lado*d,u,z]);
  canal.push(posarEscudo(medirEscudo(puntos),p=>p));
}
const giro=.115;
const recta=desviar({p:[0,0,0],dir:[Math.sin(giro),0,Math.cos(giro)],r:.04,largo:1,cola:1},canal);
assert(recta.antes>0&&recta.fondo===0);
assert(Math.abs(recta.b[0])<.00251&&Math.abs(recta.b[1])<.00251);

// Comprobar la posición del cuerpo y el instante de la animación al
// enlazar dos fases, tanto con el escudo como con la espada.
const lucha=crearLucha();
for(const empuja of [true,false])for(const alt of ['alto','bajo']){
  const pose=(st,u)=>{
    const f={lucha:true,est:0,du:{rival:{},ux:0,uz:1,t0:0,dur:1,empuja,st,alt}};
    const [clip,t]=lucha.mov(f,u);
    return {clip,t,paso:f.lx,tronco:f.cab};
  };
  const fases=empuja?['carga','empuje','recupera']:['arma','golpe','recupera'];
  for(let i=1;i<fases.length;i++){
    const a=pose(fases[i-1],1),b=pose(fases[i],0);
    assert.equal(a.clip,b.clip);
    for(const k of ['t','paso','tronco'])assert(Math.abs(a[k]-b[k])<1e-6);
  }
  const fin=pose('recupera',1);
  assert.equal(fin.paso,0);assert.equal(fin.tronco,0);
}
console.log('Escudos inclinados, cantos, barrido, desvíos y continuidad de los ataques comprobados.');
