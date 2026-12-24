let noche=new Noche(),panelActual='',ultimaFase=-1,proxLatido=0,anterior=0;
const actos=['I · La llamada','II · El último puesto','III · La subida','IV · El puerto'];
const metas=['Escucha el pozo','Busca aceite bajo el toldo izquierdo','Alcanza el brasero del mirador','Mira hacia el mar'];
const acciones=['Escuchar el pozo','Recoger el frasco y leer la carta','Examinar el brasero'];
const resumen=[
 'Hace seis días enterraste a tu hermano. Esta noche alguien repite vuestra vieja contraseña desde el fondo del pozo. Tres golpes. Una pausa. Otro golpe.',
 'En la cuerda reconoces un trozo de la vela de tu hermano. La vendedora de aceite ha dejado una luz bajo el segundo toldo de la izquierda.',
 'La sombra te sigue hasta el mirador. La luz la mantiene a distancia. Apaga la lámpara cuando puedas y guarda aceite para las últimas escaleras. El brasero ya tiene leña.',
 'La marea cambia. Aún puedes recorrer la calle o empezar de nuevo.'
];
function audioEstado(){
 if(!ambience)return;
 if(document.hidden||noche.pausa||!$('credits').hidden)ambience.pause();
 else if(ambience.paused)ambience.play().catch(()=>{})
}
function dialogo(){
 if(panelActual===noche.pausa)return;
 panelActual=noche.pausa;keys.clear();drag=null;audioEstado();
 const tipo=panelActual;$('velo').hidden=!tipo;
 if(!tipo){$('panel').innerHTML='';return}
 $('help').className='off';$('place').className='off';
 const salvados=noche.final===1;
 const contenido={
  carta:['Una carta bajo el ánfora','«Me enterraste con la capa de otro, hermano. Volvemos esta noche con doce sacos de cebada. Si ves una vela negra detrás de mí, no enciendas el fuego. Mamá sabe por qué».','La firma es de Doro. A tu espalda, algo arrastra los pies sobre la piedra.','El frasco da ocho segundos de luz. F detiene a la sombra mientras la lámpara esté encendida. Mantén Mayús para correr y suelta para recuperar el aliento.',['E','Guardar la carta y subir']],
  decision:['La vela negra','Entre la lluvia reconoces la barca de Doro. Detrás asoma la proa de una galera enemiga. Ambas buscan el paso entre los arrecifes.','Si enciendes el fuego, tu hermano podrá entrar con el grano. La galera también verá el canal.','Tu elección decidirá qué le queda al barrio al amanecer.',['1','Encender la señal y guiar a Doro'],['2','Dejar el puerto a oscuras']],
  caida:['Una mano en el hombro','No oyes pasos. Solo a tu hermano contando hasta tres. Vuelves a abrir los ojos bajo el toldo del mercado.','','Enciende la lámpara con F cuando sientas la sombra cerca. Puedes correr con Mayús.',['E','Volver al mercado con el frasco lleno']],
  epilogo:salvados?['El precio del pan','Doro salta al muelle antes de que echen la amarra. Lleva tu nombre tatuado en la muñeca. Por primera vez en seis noches, tu madre duerme.','Al alba reparten la cebada. En la torre del puerto ondea el estandarte enemigo.','Tu hermano regresa  ·  12 sacos de cebada  ·  Puerto ocupado',['E','Volver a la calle'],['R','Probar otro desenlace']]:['El puerto a oscuras','La galera vira hacia mar abierto. Al amanecer, un pescador te entrega una tabla con las iniciales de Doro. Tu madre la usa para atrancar la puerta.','Los guardias siguen en la torre. En la plaza se hace cola para recibir media ración. Desde el pozo vuelven a sonar tres golpes.','Doro desaparecido  ·  Raciones a la mitad  ·  Puerto libre',['E','Volver a la calle'],['R','Probar otro desenlace']],
  diario:['Diario de guardia',resumen[noche.fase],noche.fase===3?(salvados?'Doro ha vuelto. El puerto está ocupado.':'Doro no volvió. El puerto sigue libre.'):metas[noche.fase]+'.','WASD caminar · Ratón o flechas mirar · E interactuar · Mayús correr · F lámpara · V cambiar vista · Q calidad · H controles.',['J','Continuar'],['R','Reiniciar la noche']]
 }[tipo];
 const [titulo,uno,dos,pie,...botones]=contenido;
 $('panel').innerHTML='<small>Tarento &nbsp; ◆ &nbsp; '+(tipo==='epilogo'?'Amanecer':actos[noche.fase])+'</small><h1 id="titular">'+titulo+'</h1><p>'+uno+'</p>'+(dos?'<p><em>'+dos+'</em></p>':'')+'<footer>'+pie+'</footer>'+botones.map(([k,a])=>'<button type="button" data-accion="'+k+'"><kbd>'+k+'</kbd>'+a+'</button>').join('');
 $('panel').scrollTop=0
}
function accion(k){
 const s=state;
 if(k==='KeyR'){reset();dialogo();return}
 if(k==='KeyJ'||k==='Escape'){
  if(!noche.pausa)noche.pausa='diario';else if(noche.pausa==='diario')noche.continuar(s)
 }else if(noche.pausa==='decision'){
  if(noche.elegir(s,['Digit1','Numpad1'].includes(k)?1:['Digit2','Numpad2'].includes(k)?2:0)){
   noise('madera2',.47);s.yaw=1.03;s.pitch=-.085;s.zoomNow=2.2;s.zoom=2.2
  }
 }else if(noche.pausa){
  if(k==='KeyE'||k==='Enter')noche.continuar(s)
 }else if(k==='KeyF')noche.luz(s);
 else if(k==='KeyV')s.primera=!s.primera;
 else if(k==='KeyE'){
  const resultado=noche.interactuar(s);
  if(resultado==='pozo'){noise('madera2',.74);played=1}
  if(resultado==='aceite'||resultado==='faro')noise('madera2',.3)
 }
 dialogo()
}
function pulsarBoton(e){
 const b=e.target.closest('button');if(!b)return;
 const key=b.dataset.accion;accion((/\d/.test(key)?'Digit':'Key')+key)
};
function marcar(){
 const s=state,n=noche,f=n.fase;
 if(ultimaFase!==f){
  $('capitulo').textContent=actos[f];$('objetivo').textContent=metas[f];$('rumbo').hidden=f===3;
  $('vital').hidden=$('acecho').hidden=f!==2;$('ayudaBreve').hidden=f===2;ultimaFase=f
 }
 if(f<3){
  const [x,d]=n.destino,angulo=Math.atan2(x-s.x,d-s.d)-s.yaw;
  $('aguja').style.transform='rotate('+angulo+'rad)';
  $('metros').textContent=Math.round(Math.hypot(s.x-x,s.d-d))+' m'
 }
 let peligro=0;
 if(f===2){
  peligro=clamp((6-n.distancia)/5,0,1);
  $('aceite').style.transform='scaleX('+n.aceite/8+')';$('aire').style.transform='scaleX('+n.fondo/4.5+')';
  $('acecho').textContent=s.lit?'La sombra se detiene':n.distancia<4&&n.aceite>0?'F  ·  Enciende la lámpara':n.aceite<=0?'Sin aceite':'La sombra te sigue';
  if(!s.lit&&peligro>.16&&t>proxLatido&&!n.pausa){noise('paso2',.25+peligro*.48);proxLatido=t+.8-peligro*.53}
 }
 $('peligro').style.opacity=peligro*(s.lit?.14:.76+.22*Math.sin(t*7));
 if(s.beat>0&&played===1&&s.beat<3.88){noise('madera2',.67);played=2}
 if(s.beat>0&&played===2&&s.beat<3.06){noise('madera2',.74);played=3}
 const line=n.cerca(s)&&s.beat<=0?'<kbd>E</kbd> '+acciones[f]:n.tiempo>0?n.frase:f===3&&n.campanada?'<kbd>J</kbd> Leer el desenlace &nbsp; <kbd>R</kbd> Otra noche':'';
 if(line!==lastLine){$('prompt').innerHTML=line?'<span>'+line+'</span>':'';lastLine=line}
 dialogo()
}
// Utilería de la misión. Una sola luz dinámica de mano, los destellos son planos aditivos.
let frasco,faro,fuego,guias=[],ascuas=[],barca,balsa,haloFaro,haloFrasco;
function utileria(sprite){
 $('panel').onclick=pulsarBoton;
 const metal=new T.MeshStandardMaterial({color:0xb47737,metalness:.65,roughness:.36});
 const oscuro=new T.MeshStandardMaterial({color:0x493227,roughness:.71});
 function pieza(parent,geo,mat,x,y,z){
  const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const caliente=new T.MeshBasicMaterial({color:0xffb043,toneMapped:false});
 const aro=(r,g=.014)=>new T.TorusGeometry(r,g,5,18).rotateX(pi/2);
 frasco=new T.Group();world.add(frasco);frasco.position.set(-2.51,.982,-9.28);
 pieza(frasco,new T.SphereGeometry(.12,12,10),metal,0,.135,0).scale.y=1.14;
 pieza(frasco,new T.CylinderGeometry(.043,.061,.14,10),metal,0,.297,0);
 pieza(frasco,aro(.054,.012),caliente,0,.348,0);
 pieza(frasco,new T.TorusGeometry(.073,.012,6,12),metal,.091,.224,0);
 haloFrasco=sprite(-2.43,1.42,9.28,1.3,0xffb647,.8);
 faro=new T.Group();world.add(faro);faro.position.set(2.46,heightAt(43.32),-43.32);
 for(let i=0;i<3;i++){
  const a=i*2*pi/3;
  const pata=pieza(faro,new T.CylinderGeometry(.042,.065,1.29,8),oscuro,Math.cos(a)*.35,.61,Math.sin(a)*.35);
  pata.rotation.z=.12*Math.cos(a);pata.rotation.x=-.12*Math.sin(a)
 }
 pieza(faro,new T.CylinderGeometry(.64,.3,.35,18),metal,0,1.26,0);
 pieza(faro,aro(.646,.033),metal,0,1.43,0);
 pieza(faro,aro(.37,.024),metal,0,.54,0);
 for(let i=0;i<5;i++)pieza(faro,new T.CylinderGeometry(.061,.084,1.08,7),oscuro,0,1.48+i*.032,0).rotation.set(1.48,i*.6,i*1.16);
 fuego=new T.Group();faro.add(fuego);
 for(let i=0;i<7;i++){
  const a=i*2.4;
  const f=pieza(fuego,new T.SphereGeometry(.13,7,5),caliente,Math.cos(a)*.21,1.77,Math.sin(a)*.21);
  f.scale.y=1.2+i*.27;ascuas.push(f)
 }
 haloFaro=sprite(2.46,faro.position.y+1.86,43.32,4,0xff9239,.95);
 for(let j=0;j<2;j++){
  const casco=new T.Group();world.add(casco);
  pieza(casco,new T.CylinderGeometry(1.15,.62,1,9),oscuro,0,0,0).scale.z=3.2;
  pieza(casco,new T.CylinderGeometry(.07,.12,6,8),oscuro,0,3,0);
  const vela=new T.MeshBasicMaterial({color:j?0x111722:0xbabbab,side:T.DoubleSide});
  pieza(casco,new T.PlaneGeometry(4.7,3.8),vela,0,3.6,.02).rotation.y=-1.05;
  pieza(casco,new T.SphereGeometry(.17,7,6),caliente,0,.92,2.4);
  if(j)balsa=casco;else barca=casco
 }
 const punto=new T.SphereGeometry(.046,7,5);
 for(let i=0;i<3;i++)guias.push(pieza(world,punto,caliente,0,0,0))
}
function ambiente(){
 const n=noche,s=state,a=n.barco,rescate=n.final===1;
 barca.position.set(30-15*(rescate?a:-a),-2.85+.11*Math.sin(t),-58+10*a);
 balsa.position.set(41-17*(rescate?a:-a),-2.82,-64+11*a);
 balsa.visible=rescate||a<.84;barca.visible=rescate||a<.76;
 frasco.visible=haloFrasco.visible=n.fase===1;haloFrasco.material.opacity=.7+.21*Math.sin(t*3);
 fuego.visible=rescate;haloFaro.visible=rescate||n.fase===2;
 haloFaro.material.opacity=(rescate?1.18:.45)+.11*Math.sin(t*4);
 for(let i=0;i<ascuas.length;i++)ascuas[i].scale.y=1.84+i*.29+.49*Math.sin(i+t*7);
 for(let i=0;i<guias.length;i++){
  const p=guias[i];p.visible=n.fase<3;
  if(p.visible){
   const [x,d]=n.destino,r=1+.22*Math.sin(i+t*1.75);
   p.position.set(x,heightAt(d)+(n.fase===2?2.36:1.75)+i*.163+.058*Math.sin(t*2+i),-d);
   p.scale.set(.51*r,1.43*r,.51*r)
  }
 }
 if(n.fase===2&&n.pausa!=='carta'){
  const g=groups[5],d=n.sombra,yaw=d>s.d?0:pi;
  g.visible=true;g.rotation.y=yaw;
  g.position.set(s.x*.78-Math.cos(yaw)*1.095,heightAt(d)+.068+.08*Math.sin(t*2),-d+5.58*Math.cos(yaw))
 }else if(n.fase===3)groups[5].visible=false
}
