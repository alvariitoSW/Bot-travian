const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const vm=require('node:vm');
const Noche=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'noche.js'),'utf8')+'\nNoche');
function calle(){
 const n=new Noche(),s={x:0,d:0,h:0,lit:true,beat:0};
 assert.equal(n.interactuar(s),'');
 s.d=4;assert.equal(n.interactuar(s),'pozo');assert.equal(n.fase,1);
 s.x=-1;s.d=9.33;assert.equal(n.interactuar(s),'');
 s.beat=0;n.avanzar(s,4.2);assert.equal(n.interactuar(s),'aceite');
 assert.equal(n.pausa,'carta');n.avanzar(s,100);assert.equal(n.aceite,8);
 n.continuar(s);assert.equal(s.lit,false);return {n,s}
}
for(const modo of ['correr','caminar']){
 for(const fps of [10,24,36]){
  const {n,s}=calle(),dt=1/fps;
  let agotado=false;
  for(let i=0;i<fps*45&&s.d<43;i++){
   const rapido=n.carrera(modo==='correr',dt);agotado||=n.agotado;
   if(modo==='caminar'&&((!s.lit&&n.distancia<4&&n.aceite>0)||(s.lit&&n.distancia>7)))n.luz(s);
   s.d+=dt*(rapido?4.1:2.08);s.x=Math.min(1.34,s.x+1.5*dt);
   n.avanzar(s,dt);assert.equal(n.pausa,'');assert.ok(n.aceite>=0&&n.fondo>=0)
  }
  assert.equal(agotado,modo==='correr');assert.equal(n.interactuar(s),'faro');
  const final=modo==='correr'?1:2;
  assert.ok(!n.elegir(s,0));assert.ok(n.elegir(s,final));assert.equal(n.final,final);
  n.avanzar(s,8);assert.equal(n.pausa,'epilogo');n.continuar(s);n.avanzar(s,8);assert.equal(n.pausa,'');
  console.log(modo,fps,'fps simulados, final',final,'OK')
 }
}
const {n,s}=calle();for(let i=0;i<200;i++)n.avanzar(s,.05);
assert.equal(n.pausa,'caida');n.continuar(s);assert.equal(n.aceite,8);assert.equal(s.d,9.33);
n.luz(s);for(let i=0;i<81;i++)n.avanzar(s,.1);
assert.equal(n.aceite,0);assert.equal(s.lit,false);n.luz(s);assert.equal(s.lit,false);
console.log('Pausa, caída, regreso al mercado y aceite agotado OK');
