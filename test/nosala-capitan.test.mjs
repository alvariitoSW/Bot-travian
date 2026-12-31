// Repetir las mismas órdenes en tiempo de juego, independientemente de las imágenes por segundo.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {capitan} from '../nosala/capitan-reglas.js';

const fuente=readFileSync(new URL('../nosala/capitan-reglas.js', import.meta.url),'utf8');
assert.ok(Buffer.byteLength(fuente)<14000);
assert.doesNotMatch(fuente,/\b(document|window|three)\b|Math\.random/);
function azar(semilla) {
  let x=semilla;
  return () => (x=x*48271%2147483647)/2147483647;
}
const fijo=()=>.5;
const cerca=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol, a+' frente a '+b);
const suma=S=>S.remos.izq+S.remos.dcha;
const fases=['calma','ola','rocas','aprende','cruce','solas','viene','silencio','luz','negro'];
const cortes=[8,18,24,34,46,50,60,68,70,Infinity];
const señales='saluda contesta aviso_ola ola rayo apaga tapa_luz cruza parte traga mira viene pasa_debajo golpe luz_quieta choca fin'.split(' ');

function mano(nombre,semilla) {
  if (nombre==='nada') return ()=>({});
  if (nombre==='a oscuras') return t=>({farol:t===0});
  if (nombre==='loca') {
    // Una decisión cada medio segundo. Cada toque entra una sola vez.
    const a=azar(semilla+997);
    let anterior=-1, timon, rema;
    return t=>{
      const i=Math.floor(t*2);
      const cambia=i!==anterior;
      if (cambia) {anterior=i; timon=2*a()-1; rema=a()}
      return {timon,rema,farol:cambia && a()<.19};
    };
  }
  assert.ok(nombre==='buena' || nombre==='tarde');
  return reloj=>{
    const t=reloj-(nombre==='tarde' ? 1:0);
    return {
      farol:t===2.5 || t===3.5 || t===54 || t===61,
      timon:(t>=18 && t<21 || t>=34 && t<38.5) ? 1:0,
      rema:t>=8 && t<13 || t>=18 && t<22.5 || t>=34 && t<39 || t>=63 && t<70
    };
  };
}

function numeros(dato) {
  if (typeof dato==='number') assert.ok(Number.isFinite(dato));
  else if (dato && typeof dato==='object') for (const k in dato) numeros(dato[k]);
}
function juega(nombre,semilla,hz) {
  const S=capitan({azar:azar(123457*semilla)}), mueve=mano(nombre,semilla);
  const lista=[], fuera=new Set();
  let ultimo=0, palada=0, faro, distancia=Infinity;
  for (let i=0;!S.fin && i<75*hz;i++) {
    const ev=S.paso(1/hz,mueve(S.t));
    numeros(S); numeros(ev);
    assert.equal(S.fase,fases[cortes.findIndex(c=>S.t<c)]);
    assert.ok(S.palada>=palada && S.filas>=15 && S.filas<=25);
    palada=S.palada;
    assert.ok(Math.abs(S.x)<=1 && S.luces.length===7 && S.v>=0);
    assert.ok(['','rema','anda','tapa'].includes(S.ayuda));
    for (const x of [S.aliento,S.fuerza,S.farol]) assert.ok(x>=0 && x<=1);
    for (const x of [S.remos.izq,S.remos.dcha]) assert.ok(Number.isInteger(x) && x>=0 && x<=25);
    for (const l of S.luces) {
      assert.ok(['encendida','tapada','apagada','hundida'].includes(l.est));
      if (l.est==='apagada' || l.est==='hundida') fuera.add(l.n);
      else assert.ok(!fuera.has(l.n),'se volvió a encender '+l.n);
    }
    for (const evento of ev) {
      assert.ok(señales.includes(evento.t));
      assert.ok(S.t-ultimo<=5,'hueco hasta '+evento.t+' en '+S.t);
      ultimo=S.t;
      lista.push({...evento,en:S.t});
      if (evento.t==='luz_quieta') faro={x:evento.x,z:evento.z};
      if (evento.t==='rayo') {
        assert.ok(S.rocas.on);
        cerca(evento.x,S.rocas.x); cerca(evento.z,S.rocas.z);
      }
      if (evento.t==='parte') assert.ok(evento.cuantos>0 && ['izq','dcha'].includes(evento.lado));
    }
    if (faro) {
      cerca(S.rocas.x,faro.x); cerca(S.rocas.z,faro.z);
      const d=Math.hypot(faro.x-S.sitio.x,faro.z-S.sitio.z);
      assert.ok(d<=distancia+1e-8 && d>=12.5-1e-8,'la proa se pasa o retrocede');
      distancia=d;
    }
  }
  assert.ok(S.fin && S.t>=68 && S.t<=74 && S.fase==='negro');
  cerca(distancia,12.5);
  const fin=JSON.stringify(S);
  assert.deepEqual(S.paso(.25,{farol:true,timon:1,rema:1}),[]);
  assert.equal(JSON.stringify(S),fin);
  const por=t=>lista.filter(e=>e.t===t);
  assert.deepEqual(lista.slice(-2).map(e=>e.t),['choca','fin']);
  assert.deepEqual(por('apaga').map(e=>e.luz),['delante','izq3','dcha2','dcha3','izq1','izq2']);
  assert.equal(S.luces.find(l=>l.n==='dcha1').est,'tapada');
  assert.equal(por('tapa_luz')[0].luz,'dcha1');
  assert.ok(por('tapa_luz')[0].en<por('apaga')[2].en && por('apaga')[2].en<por('mira')[0].en);
  assert.equal(por('saluda').length,2);
  assert.equal(por('rayo').length,3);
  assert.equal(por('pasa_debajo').length+por('golpe').length,1);
  assert.equal(50-suma(S),por('parte').reduce((n,e)=>n+e.cuantos,0));
  assert.equal(25-S.filas,por('golpe').reduce((n,e)=>n+e.filas,0));
  const cruce=por('parte').filter(e=>e.en>=34 && e.en<46);
  assert.equal(cruce.length,1);
  if (nombre==='buena') {
    assert.ok(suma(S)>=40 && S.filas===25 && por('ola')[0].bien);
    assert.ok(cruce[0].cuantos>=3 && cruce[0].cuantos<=5);
    assert.equal(por('contesta').length,1);
  }
  if (nombre==='nada' || nombre==='a oscuras') {
    const tapado=nombre==='a oscuras';
    assert.equal(S.filas,tapado ? 25:21);
    assert.equal(cruce[0].cuantos,12);
    assert.equal(por('aviso_ola')[0].en,tapado ? 10.5:8);
    assert.equal(por('cruza')[0].en,tapado ? 36.5:34);
    assert.equal(por('contesta').length,0);
  }
  return {lista,remos:suma(S),filas:S.filas};
}

const manos=['buena','nada','loca','tarde','a oscuras'];
const series={};
for (const nombre of manos) {
  const resultados=[];
  for (let i=1;i<=20;i++) {
    const base=juega(nombre,i,30);
    resultados.push(base.remos);
    for (const hz of [20,60]) {
      const prueba=juega(nombre,i,hz);
      assert.equal(prueba.lista.length,base.lista.length);
      prueba.lista.forEach(({en,...datos},k)=>{
        const {en:t,...esperados}=base.lista[k];
        cerca(en,t,.25);
        assert.deepEqual(datos,esperados);
      });
    }
  }
  series[nombre]=resultados;
  console.log('bien',nombre,Math.min(...resultados),'a',Math.max(...resultados),'remos');
}
for (let i=0;i<20;i++) assert.ok(series.buena[i]>series.tarde[i] && series.tarde[i]>series.nada[i]);
for (const hz of [4,120]) for (const nombre of manos) juega(nombre,5,hz);
console.log('bien cinco manos, veinte semillas, tres ritmos y los dos extremos del paso');

function hasta(S,t,m={}) {
  const eventos=[];
  while (S.t<t-1e-9) eventos.push(...S.paso(Math.min(.25,t-S.t),m));
  return eventos;
}
{
  const S=capitan({azar:fijo});
  const puntos=[['izq1',-3.4,250],['izq2',-5,165],['izq3',-16.2,150],['delante',2.5,300],
    ['dcha1',12.5,82],['dcha2',22.5,84],['dcha3',8,240]];
  for (const [n,a,d] of puntos) {
    const l=S.luces.find(l=>l.n===n);
    cerca(Math.atan2(-l.x,l.z)*180/Math.PI,a); cerca(Math.hypot(l.x,l.z),d);
    assert.equal(l.est,'encendida');
  }
  S.paso(.175,{farol:true}); cerca(S.farol,.5);
  S.paso(.175,{}); cerca(S.farol,0);
  for (const t of [2,5.75]) {
    hasta(S,t); assert.equal(S.luces[4].est,'tapada');
    hasta(S,t+.75); assert.equal(S.luces[4].est,'encendida');
  }
  hasta(S,10.5); cerca(S.ola.d,30);
  hasta(S,18); assert.ok(S.rocas.x>S.sitio.x);
  hasta(S,24); const x=S.rocas.x; hasta(S,28); assert.ok(S.rocas.x<x);
  assert.equal(S.luces[4].est,'tapada');
  assert.ok(S.rocas.z<S.luces[4].z);
  hasta(S,28.75);
  cerca(S.rocas.x,S.luces[4].x); cerca(S.rocas.z,S.luces[4].z);
  hasta(S,32.75); cerca(S.rocas.x,S.luces[5].x); cerca(S.rocas.z,S.luces[5].z);
  hasta(S,36.25); assert.equal(S.ardiendo,null);
  hasta(S,36.5); assert.equal(S.ardiendo.est,'viene');
  hasta(S,39); assert.equal(S.ardiendo.est,'roza');
  hasta(S,43); assert.equal(S.ardiendo.est,'baja');
}
console.log('bien luces, dos saludos, aprendizaje y cruce');
{
  const S=capitan({azar:fijo});
  hasta(S,10.99); assert.equal(S.ayuda,'');
  hasta(S,11); assert.equal(S.ayuda,'rema');
  hasta(S,12,{rema:1}); assert.equal(S.ayuda,'');
  hasta(S,21); assert.equal(S.ayuda,'anda');
  hasta(S,21.1,{timon:1}); assert.equal(S.ayuda,'');
  hasta(S,52.99); assert.equal(S.ayuda,'');
  hasta(S,53); assert.equal(S.ayuda,'tapa');
  S.paso(.1,{farol:true}); assert.equal(S.ayuda,'');
  hasta(S,54); const d=S.ola.d;
  hasta(S,56); assert.ok(S.ola.d<d);
  hasta(S,60); assert.equal(S.filas,25);
  for (const t of [58.65,58.66]) {
    const q=capitan({azar:fijo});
    hasta(q,t); q.paso(.1,{farol:true}); hasta(q,60);
    assert.equal(q.filas,t===58.65 ? 25:21);
  }
}
console.log('bien ayudas solo tras tres segundos y farol con tiempo para taparse');
function giro(rema) {
  const S=capitan({azar:fijo});
  hasta(S,2,{rema});
  const tope=.17*(rema ? 1:.25);
  while (Math.abs(S.w)<tope/2 && S.t<7) S.paso(1/60,{timon:1,rema});
  assert.ok(S.t-2>=1.2 && S.t-2<=2.5 && S.rumbo<0 && S.sitio.x<0);
  hasta(S,7,{timon:1,rema});
  const w=-S.w;
  while (-S.w>w/2 && S.t<11) S.paso(1/60,{rema});
  assert.ok(S.t-7>=1.2 && S.t-7<=2.5);
  return w;
}
cerca(giro(0)/giro(1),.25,.01);
{
  const S=capitan({azar:fijo});
  hasta(S,1,{timon:-1}); cerca(S.x,-1);
  hasta(S,3,{timon:1}); cerca(S.x,1);
  hasta(S,8);
  const mal=hasta(S,13,{timon:1,rema:1}).find(e=>e.t==='ola');
  assert.ok(!mal.bien && mal.grados>25 && suma(S)<50);
}
console.log('bien inercia, timón, agarre con los remos y ola de lado');
{
  // Favorecer a quien tapa al empezar tiene un coste, incluso si vuelve a abrir a mitad del aviso.
  const S=capitan({azar:fijo});
  S.paso(.25,{farol:true});
  hasta(S,8);
  assert.equal(S.ola,null);
  S.paso(.25,{farol:true});
  assert.equal(hasta(S,13).filter(e=>e.t==='aviso_ola').length,1);
  assert.equal(S.tapa,false);
  const a=azar(921);
  for (let i=0;i<20;i++) {
    const Q=capitan({azar:a}), lista=[];
    for (let j=0;!Q.fin && j<8600;j++) {
      const dt=(1+a()*29)/120;
      lista.push(...Q.paso(dt,{timon:2*a()-1,rema:a(),farol:a()<.08}));
      numeros(Q);
    }
    cerca(Q.t,71);
    for (const t of ['ola','cruza','traga','viene','choca','fin']) {
      assert.equal(lista.filter(e=>e.t===t).length,1);
    }
    assert.equal(lista.filter(e=>e.t==='rayo').length,3);
    assert.equal(lista.filter(e=>e.t==='apaga').length,6);
    assert.equal(lista.filter(e=>e.t==='golpe'||e.t==='pasa_debajo').length,1);
  }
}
console.log('bien ritmo variable y avisos sin duplicar');
console.log('todo bien');
