// Las unidades son metros y segundos de juego. El reloj se detiene durante los diálogos.
class Noche {
 constructor(){
  this.fase=0;this.pausa='';this.final=0;this.aceite=8;this.fondo=4.5;
  this.agotado=false;this.sombra=0;this.distancia=99;this.barco=0;
  this.frase='';this.tiempo=0;this.tregua=0;this.campanada=0;this.duracion=0
 }
 get destino(){return [[2.38,4.35],[-2.38,9.28],[2.46,43.32]][this.fase]}
 cerca(s){
  const p=this.destino;return p&&Math.hypot(s.x-p[0],s.d-p[1])<([2.74,2.52,2.9][this.fase])
 }
 decir(texto,duracion=4){this.frase=texto;this.tiempo=duracion}
 interactuar(s){
  if(this.pausa||!this.cerca(s)||s.beat>0)return '';
  if(!this.fase){
   s.seen=true;s.beat=4.18;this.fase=1;
   this.decir('«Abre, hermano. Tengo frío».',4.18);return 'pozo'
  }
  if(this.fase===1){
   this.fase=2;this.pausa='carta';this.fondo=4.5;this.agotado=false;this.sombra=4.1;this.distancia=s.d-this.sombra;
   return 'aceite'
  }
  if(this.fase===2){this.pausa='decision';return 'faro'}
  return ''
 }
 elegir(s,n){
  if(this.pausa!=='decision'||(n!==1&&n!==2))return false;
  this.pausa='';this.final=n;this.fase=3;s.lit=n===1;this.distancia=99;
  this.decir(n===1?'La primera llama prende. Una a una, las barcas cambian de rumbo.':'Cubres el brasero. La galera enemiga pasa de largo.',5.5);
  return true
 }
 continuar(s){
  if(this.pausa==='caida'){
   s.x=-.76;s.d=9.33;s.h=0;s.rotation=s.yaw=0;s.pitch=-.048;s.zoomNow=2.1;
   this.sombra=4.1;this.distancia=5.23;this.aceite=8;this.fondo=4.5;this.agotado=false
  }
  if(['caida','carta'].includes(this.pausa)){
   s.lit=false;this.tregua=2.8;
   this.decir('Sube al mirador. Si la sombra se acerca, enciende la lámpara con F.',4.5)
  }
  if(this.pausa!=='decision')this.pausa=''
 }
 luz(s){
  if(this.fase===2&&!s.lit&&this.aceite<=0){this.decir('No queda aceite. ¡Corre!',1.8);return}
  s.lit=!s.lit
 }
 carrera(corre,dt){
  if(this.fase!==2)return !!corre;
  if(this.fondo>1.3)this.agotado=false;
  const sprint=!!corre&&!this.agotado;
  this.fondo=Math.max(0,Math.min(4.5,this.fondo+dt*(sprint?-1:.73)));
  if(this.fondo===0)this.agotado=true;
  return sprint
 }
 avanzar(s,dt){
  if(this.pausa)return;
  this.duracion+=dt;this.tiempo=Math.max(0,this.tiempo-dt);this.tregua=Math.max(0,this.tregua-dt);
  if(this.fase===1&&s.beat<=0&&this.tiempo===0&&this.frase.includes('hermano. Tengo'))
   this.decir('Una voz desde el mercado. «¡La señal! ¡Trae el aceite!»',3.6);
  if(this.fase===3){
   this.barco=Math.min(1,this.barco+dt/7);
   if(this.barco===1&&!this.campanada){this.campanada=1;this.pausa='epilogo'}
  }
  if(this.fase!==2)return;
  if(s.lit){
   this.aceite=Math.max(0,this.aceite-dt);
   if(this.aceite===0){s.lit=false;this.decir('La mecha se apaga.',1.9)}
  }
  const dx=s.d-this.sombra;
  if(!this.tregua){
   const veloz=Math.abs(dx)>9?4.7:3.47;
   const paso=s.lit?(Math.abs(dx)<4?-.85:0):veloz;
   this.sombra+=Math.sign(dx)*Math.min(Math.abs(dx),paso*dt);
   this.sombra=Math.max(2.4,Math.min(44.9,this.sombra))
  }
  this.distancia=Math.hypot(s.d-this.sombra,s.x*.22);
  if(this.distancia<1.09&&!s.lit&&!this.tregua)this.pausa='caida'
 }
}
if(typeof module!=='undefined'&&typeof window==='undefined')module.exports=Noche;
