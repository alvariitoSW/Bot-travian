/* Presentación independiente de la campaña. Nada que ocurra en este módulo
   cambia tropas o recursos. Las posiciones se interpolan entre pasos de Campal. */
let motorValle;
function valle(host,b,marcar){
  const T=THREE,F=b.f,escena=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.4,530);
  const motor=motorValle??=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  const canvas=motor.domElement;host.prepend(canvas);
  motor.setPixelRatio(Math.min(1.45,devicePixelRatio));motor.toneMapping=T.ACESFilmicToneMapping;motor.toneMappingExposure=1.03;
  const lluvia=F.est===2,bruma=F.est===3;
  const cielo=bruma?'#d8e3e1':lluvia?'#aec4c9':'#ffe6c0';
  escena.background=new T.Color(cielo);escena.fog=new T.Fog(cielo,bruma?42:78,bruma?180:243);
  const sol=new T.DirectionalLight(lluvia?'#f7faff':'#ffe4b6',lluvia?1.62:2.16);
  sol.position.set(-56,84,-58);escena.add(sol,new T.HemisphereLight('#fffaf1','#9d7955',1.62));
  const borde=new T.DirectionalLight('#fff6de',.65);borde.position.set(45,24,80);escena.add(borde);
  const objetos=new Set(),mallas=[],fondos={};
  const usar=a=>{objetos.add(a);return a};
  function pieza(geo,mat,x=0,y=0,z=0){
    const o=new T.Mesh(usar(geo),usar(mat));o.position.set(x,y,z);escena.add(o);return o;
  }
  const plano=(w,h)=>new T.PlaneGeometry(w,h).rotateX(-Math.PI/2);
  const material=color=>new T.MeshLambertMaterial({color});
  const base=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1});
  const oro='#ffdc78',propio='#087797',enemigo='#ad2821',cian='#6fe5ff',rojo='#ff7e57';
  const m=new T.Matrix4(),v=new T.Vector3(),obj=new T.Object3D();
  let semilla=(F.x*46124+F.y*1795)>>>0;
  const azar=()=>((semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)/4294967296);
  const suelo=(x,z)=>Relieve.altura(F,x,z);
  function relieve(x,z){
    let h=suelo(x,z);
    if(F.tipo==='playa'&&x*F.lado>40)return h;
    const fuera=Math.max(0,Math.abs(z)-52,Math.abs(x)-60);
    return Math.min(20,h)+Math.min(fuera,47)*(.37+.14*Math.sin(x*.17+F.fase)+.21*Math.sin((x-z)*.08));
  }
  function modelo(k,x,z,t,giro=0,y=relieve(x,z)){
    obj.position.set(x,y,z);obj.rotation.set(0,giro,0);obj.scale.setScalar(t);obj.updateMatrix();
    (fondos[k]??=[]).push(obj.matrix.clone());
  }
  const topografia=new T.PlaneGeometry(300,260,300,260);topografia.rotateX(-Math.PI/2);
  const p=topografia.attributes.position,cl=new Float32Array(p.count*3);
  const color=new T.Color(),ocre=new T.Color(lluvia?'#867461':'#b18a57'),hierba=new T.Color(F.est===1?'#979448':bruma?'#77785c':'#758447');
  const roca=new T.Color('#97816a'),arena=new T.Color('#e3c18c'),senda=new T.Color('#e1c192');
  const camino=(x,z)=>Math.abs(x-Math.sin(z*.097+F.fase)*4.5);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),h=relieve(x,z),zona=Relieve.zona(F,x,z);
    const col=.49+.24*Math.sin(z*.28+x*.087)+.22*Math.cos(x*.26-z*.17)+azar()*.19;
    color.copy(ocre).lerp(hierba,col);
    if(zona==='Risco'||h>10)color.lerp(roca,.65);
    if(zona==='Arena'||zona==='Río')color.lerp(arena,.89);
    else if(zona==='Olivar')color.set('#6c733b');
    if(camino(x,z)<2+azar()&&zona!=='Río')color.lerp(senda,.8);
    if(zona==='Vado')color.set('#afa183');
    const veta=Math.sin(x*.67+Math.sin(z*.81))*Math.cos(z*.49-x*.21);
    color.multiplyScalar(.79+.28*azar()+veta*.12);color.toArray(cl,i*3);
    p.setY(i,h);
  }
  topografia.setAttribute('color',new T.BufferAttribute(cl,3));topografia.computeVertexNormals();
  // Textura de tierra, hierba y rodadas. Se genera una vez y queda fija al lugar.
  const tex=document.createElement('canvas');tex.width=tex.height=2048;
  const ctx=tex.getContext('2d');ctx.fillStyle='#f8f6ea';ctx.fillRect(0,0,2048,2048);
  const X=x=>1024+x*2048/300,Z=z=>1024+z*2048/260;
  for(let i=0;i<10500;i++){
    const x=azar()*2048,y=azar()*2048;
    ctx.fillStyle=i%3?'#74442115':'#6c78451d';
    ctx.beginPath();ctx.ellipse(x,y,azar()*23+1,azar()*10+1,azar()*3,0,Math.PI*2);ctx.fill();
  }
  for(let i=0;i<270000;i++){
    const x=azar()*2048,y=azar()*2048;
    ctx.fillStyle=i%3?'#4628134a':'#79614163';ctx.fillRect(x,y,azar()*3+.6,azar()*1.7+.3);
  }
  function sombra(x,z,r){
    ctx.save();ctx.translate(X(x),Z(z));ctx.rotate(.58);ctx.scale(r*10,r*6);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#1e140595');g.addColorStop(1,'#30241600');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  for(const k of [-1,1]){
    ctx.beginPath();for(let z=-68;z<=68;z++)ctx.lineTo(X(k*.92+Math.sin(z*.097+F.fase)*4.5),Z(z));
    ctx.strokeStyle='#6b472b5a';ctx.lineWidth=2;ctx.stroke();
  }
  for(let i=0;i<670;i++){
    const x=azar()*214-107,z=azar()*182-91;
    const olivar=Relieve.zona(F,x,z)==='Olivar',y=relieve(x,z);
    if(y<.3||camino(x,z)<4||Math.abs(x)<48&&Math.abs(z)<51&&!olivar&&Relieve.zona(F,x,z)!=='Risco')continue;
    const tipo=olivar?'olivo':azar()<.52?'cipres':F.tipo==='paso'?'pino':'algarrobo';
    modelo(tipo,x,z,(olivar?.22:.32)+azar()*.28,azar()*6.28);
    sombra(x+1.3,z+1,olivar?2.45:3.4);
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=-F.lado*(39+i*9),z=-63+j*9;
    if(relieve(x,z)>0){modelo('grie_casa'+(i===0?'':'_b'),x,z,.56,azar()*.5);sombra(x,z,6)}
  }
  modelo('grie_templo',-F.lado*16,-68,1.12,-.36);sombra(-F.lado*16,-68,11);
  for(const lado of [-1,1])for(let i=0;i<3;i++){
    const z=lado*(46+i*3),x=Math.sin(z*.097+F.fase)*4.5+lado*6;
    modelo(i===0?'prop_carreta':i===1?'prop_sacos':'prop_cajas',x,z,.61,i);sombra(x,z,1.8);
  }
  const mapa=usar(new T.CanvasTexture(tex));mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
  const tierra=pieza(topografia,new T.MeshLambertMaterial({map:mapa,vertexColors:true}));
  // Costa y vados. El color del agua se aclara en la zona de rompiente.
  if(['playa','vado'].includes(F.tipo)){
    const agua=new T.PlaneGeometry(300,260,330,285);agua.rotateX(-Math.PI/2);
    const w=agua.attributes.position,azul=new T.Color('#134c6d'),verde=new T.Color('#46aba6'),espuma=new T.Color('#d3f0e2');
    const colores=new Float32Array(w.count*3);
    for(let i=0;i<w.count;i++){
      const x=w.getX(i),z=w.getZ(i),d=-relieve(x,z);
      color.copy(verde).lerp(azul,Math.min(1,Math.max(0,d*.28))).multiplyScalar(.89+azar()*.15);
      if(d<.24)color.lerp(espuma,.66);
      color.toArray(colores,i*3);
    }
    agua.setAttribute('color',new T.BufferAttribute(colores,3));
    pieza(agua,new T.MeshBasicMaterial({vertexColors:true}),0,.01,0);
    if(F.tipo==='playa')for(let i=-2;i<=2;i++)modelo('grie_nave',(67+azar()*10)*F.lado,i*28,.52+azar()*.1,-F.lado*(.6+azar()*.5),0);
    const trazos=[];
    for(let i=0;i<1150;i++){
      const x=azar()*190-95,z=azar()*180-90;
      if(relieve(x,z)<0)trazos.push(x,.07,z,x+azar()*1.3,.07,z+.13);
    }
    const olas=new T.LineSegments(usar(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(trazos,3))),usar(new T.LineBasicMaterial({color:'#fff8df',transparent:true,opacity:.45})));
    escena.add(olas);
  }
  for(const [k,lista] of Object.entries(fondos)){
    const piezas=Recursos.staticInstances(k,lista,k==='grie_nave'?enemigo:propio);
    if(piezas){escena.add(piezas);piezas.traverse(o=>{if(o.isInstancedMesh)mallas.push(o)})}
  }
  function instancias(g,mat,n){
    const im=new T.InstancedMesh(usar(g),usar(mat),n);
    im.frustumCulled=false;escena.add(im);mallas.push(im);return im;
  }
  const rocas=instancias(new T.DodecahedronGeometry(1,1),material('#86735b'),730);
  let num=0;
  for(let i=0;i<730;i++){
    let x=azar()*158-79,z=azar()*122-61;
    const y=relieve(x,z),tipo=Relieve.zona(F,x,z);
    if(y<-.1||camino(x,z)<3)continue;
    const r=tipo==='Risco'||Math.abs(x)>51?azar()*2.2+.22:azar()*.28+.06;
    obj.rotation.set(azar(),azar()*6,azar());obj.position.set(x,y-.07,z);
    obj.scale.set(r,r*(.42+.4*azar()),r*(.57+.32*azar()));obj.updateMatrix();
    if(r>.4)sombra(x+r*.34,z+r*.44,r*1.14);
    rocas.setColorAt(num,color.setScalar(.66+azar()*.45));rocas.setMatrixAt(num++,obj.matrix);
  }
  rocas.count=num;
  const hierbas=[];
  for(let i=0;i<9300;i++){
    const x=azar()*126-63,z=azar()*112-56,y=relieve(x,z);
    if(y<.32||camino(x,z)<3||Relieve.zona(F,x,z)==='Arena'||Math.sin(z*.17)*Math.sin(x*.25)<-.13)continue;
    for(let j=-1;j<=1;j++)hierbas.push(x-.09,y-.03,z,x+j*.19,y+.12+azar()*.27,z+.04,x+.09,y-.03,z);
  }
  pieza(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(hierbas,3)),new T.MeshBasicMaterial({side:T.DoubleSide,color:F.est===1?'#9b864e':'#788239'}));
  const penumbra=document.createElement('canvas');penumbra.width=penumbra.height=64;
  const pincel=penumbra.getContext('2d'),grad=pincel.createRadialGradient(32,32,1,32,32,32);
  grad.addColorStop(0,'#1c130dec');grad.addColorStop(.56,'#180f0b94');grad.addColorStop(1,'#180f0b00');
  pincel.fillStyle=grad;pincel.fillRect(0,0,64,64);
  const sombraSuave=usar(new T.CanvasTexture(penumbra));
  const objetivos=b.hitos.map(h=>{
    const aro=new T.RingGeometry(8.7,9,80);aro.rotateX(-Math.PI/2);
    const q=aro.attributes.position;
    for(let j=0;j<q.count;j++)q.setY(j,suelo(h.x+q.getX(j),h.z+q.getZ(j))+.15);
    const circ=pieza(aro,base(oro,.86),h.x,0,h.z),y=suelo(h.x,h.z);
    pieza(new T.CylinderGeometry(.065,.098,6.1,8),material('#74431c'),h.x,y+3,h.z);
    pieza(new T.ConeGeometry(.27,.73,8),material(oro),h.x,y+6.32,h.z);
    const paño=pieza(new T.BoxGeometry(1.85,1.26,.07),material(oro),h.x+.92,y+5.23,h.z);
    return {h,circ,paño};
  });
  const columnas=u=>Math.min(17,Math.ceil(Math.sqrt(u.max*1.6)));
  const formaciones=b.grupos.map(u=>{
    if(!u.max)return null;
    const t=modeloMil(u.tipo)||Recursos.getUnit(u.tipo);
    const im=new T.InstancedMesh(usar(Recursos.instancedGeometry(t,u.max)),Recursos.unitMaterialReal(t,u.l?enemigo:propio),u.max);
    im.frustumCulled=false;escena.add(im);mallas.push(im);
    const sombra=instancias(plano(1.52,2.38),new T.MeshBasicMaterial({map:sombraSuave,transparent:true,opacity:.76,depthWrite:false}),u.max);
    const rotulo=document.createElement('button');rotulo.className='insigniaBatalla '+(u.l?'hostil':'');
    rotulo.dataset.bat='grupo'+u.j;rotulo.title=Campal.tropas[u.i];host.append(rotulo);
    const pos=new T.Vector3(u.x,0,u.z);
    const bandera=pieza(new T.BoxGeometry(1.1,1.81,.06),material(u.l?enemigo:propio));
    const asta=pieza(new T.CylinderGeometry(.036,.054,4.6,6),material('#72401c'));
    const barra=pieza(new T.BoxGeometry(1.48,.08,.08),material(oro));
    return {t,u,im,sombra,rotulo,pos,bandera,asta,barra,ang:u.angulo,prev:Campal.numero(u),caidos:[]};
  });
  const venablos=instancias(new T.CylinderGeometry(.039,.039,1.62,4).rotateX(Math.PI/2),base('#46331b'),36);
  const anillo=pieza(new T.RingGeometry(7.5,7.77,64).rotateX(-Math.PI/2),base(cian,.87));
  const guia=new T.Line(usar(new T.BufferGeometry().setFromPoints(Array.from({length:32},()=>new T.Vector3()))),usar(new T.LineDashedMaterial({color:'#fff29f',dashSize:1.6,gapSize:1,depthTest:false,transparent:true,opacity:.8})));
  guia.frustumCulled=false;escena.add(guia);
  const iconos=objetivos.map(({h},i)=>{
    const el=document.createElement('button');el.className='objetivoBatalla';el.dataset.bat='hito'+i;el.innerHTML='<b>'+['I','II','III'][i]+'</b>';el.title='Ocupar · '+h.nombre;host.append(el);return el;
  });
  const particulas=instancias(new T.IcosahedronGeometry(1,0),base('#e1bd87',.12),180);
  let gotas;
  if(lluvia){
    const g=[];
    for(let i=0;i<3300;i++){
      const x=azar()*138-69,z=azar()*118-59,y=azar()*65;
      g.push(x,y,z,x+.16,y-.94,z);
    }
    gotas=new T.LineSegments(usar(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(g,3))),usar(new T.LineBasicMaterial({color:'#edf9ff',transparent:true,opacity:.29})));
    escena.add(gotas);
  }
  let w=0,h=0,zoom=1,angulo=0,inclinacion=.79,centro=new T.Vector3(0,1.4,1),arrastre=null,seguir=false,pendiente=true;
  const rayo=new T.Raycaster(),cursor=new T.Vector2(),lim=(n,a,b)=>Math.max(a,Math.min(n,b));
  function ajustar(k){
    pendiente=true;
    if(k==='vista'){zoom=1;angulo=0;inclinacion=.79;centro.set(0,1.4,1);seguir=false}
    else if(k==='cerca'){seguir=true;zoom=Math.max(2.4,1.38/cam.aspect);inclinacion=.46}
    else if(k==='girar')angulo+=.45;
    else zoom=lim(zoom*(k==='mas'?1.26:.79),.85,9);
  }
  canvas.onwheel=ev=>{ev.preventDefault();ajustar(ev.deltaY<0?'mas':'menos')};
  canvas.oncontextmenu=ev=>ev.preventDefault();
  canvas.onpointerdown=ev=>{
    arrastre={x:ev.clientX,y:ev.clientY,a:angulo,i:inclinacion,p:centro.clone(),giro:ev.button===2||ev.shiftKey,mueve:false};
    canvas.setPointerCapture(ev.pointerId);
  };
  canvas.onpointermove=ev=>{
    if(!arrastre)return;
    const a=arrastre,dx=ev.clientX-a.x,dy=ev.clientY-a.y;
    if(Math.hypot(dx,dy)<5&&!a.mueve)return;
    a.mueve=true;pendiente=true;
    if(a.giro){angulo=a.a-dx*.006;inclinacion=lim(a.i+dy*.004,.24,1.39)}
    else{
      seguir=false;
      const mov=cam.position.distanceTo(centro)*.71/h,cos=Math.cos(angulo),sin=Math.sin(angulo);
      centro.x=lim(a.p.x-mov*(dx*cos+dy*sin),-55,55);
      centro.z=lim(a.p.z-mov*(dy*cos-dx*sin),-42,42);
      centro.y=suelo(centro.x,centro.z)+1;
    }
  };
  canvas.onpointercancel=()=>{arrastre=null};
  canvas.onpointerup=ev=>{
    const a=arrastre;arrastre=null;if(!a||a.mueve)return;
    const r=canvas.getBoundingClientRect();
    cursor.set(2*(ev.clientX-r.left)/r.width-1,1-2*(ev.clientY-r.top)/r.height);
    rayo.setFromCamera(cursor,cam);
    const q=rayo.intersectObject(tierra,false)[0]?.point;
    if(q)marcar(lim(q.x,-48,48),lim(q.z,-40,40));
  };
  const etiquetas=[];
  function proyectar(el,x,y,z,prioridad=0){
    v.set(x,y,z).project(cam);el.hidden=v.z>1||v.z<0||Math.abs(v.x)>.98||Math.abs(v.y)>.97;
    if(el.hidden)return;
    const px=(1+v.x)*w*.5,py=(1-v.y)*h*.5;
    const chico=w<710||h<570,ancho=chico?35:53,alto=chico?22:30;
    let cy=py;
    if(prioridad){
      for(let j=0;j<5;j++){
        if(!etiquetas.some(p=>Math.abs(p.x-px)<ancho&&Math.abs(p.y-cy)<alto))break;
        cy+=alto*prioridad;
      }
    }
    etiquetas.push({x:px,y:cy});
    el.style.left=px+'px';el.style.top=(cy+(prioridad?alto*.44:0))+'px';
  }
  let seleccion=-1;
  function dibujar(t,sel,dt,pausa){
    if(pausa&&!pendiente&&seleccion===sel&&host.clientWidth===w&&host.clientHeight===h)return;
    seleccion=sel;pendiente=!pausa;
    if(host.clientWidth!==w||host.clientHeight!==h){
      w=host.clientWidth;h=host.clientHeight;motor.setSize(w,h,false);cam.aspect=w/h;
      cam.updateProjectionMatrix();
    }
    const movil=cam.aspect<.87;
    const distancia=Math.max(h<570?136:126,139/cam.aspect*.92)/zoom;
    const foco=formaciones[sel],alpha=pausa?1:1-Math.exp(-dt*8);
    if(seguir&&foco)centro.lerp(v.set(foco.u.x,suelo(foco.u.x,foco.u.z)+1,foco.u.z),pausa?1:.14);
    const r=distancia*Math.cos(inclinacion);
    cam.position.set(Math.sin(angulo)*r,distancia*Math.sin(inclinacion),Math.cos(angulo)*r).add(centro);
    cam.position.y=Math.max(cam.position.y,relieve(cam.position.x,cam.position.z)+3);
    cam.lookAt(centro);cam.updateMatrixWorld();
    cam.setViewOffset(w,h,0,h*.05,w,h);
    escena.fog.near=distancia*(bruma?.66:.99);escena.fog.far=distancia+(bruma?60:137);
    etiquetas.length=0;
    for(const [i,{h,circ,paño}] of objetivos.entries()){
      const c=h.control>0?cian:h.control<0?rojo:oro;
      circ.material.color.set(c);paño.material.color.set(c);
      proyectar(iconos[i],h.x,suelo(h.x,h.z)+6,h.z);iconos[i].style.color=c;
    }
    let motas=0,lanzas=0;
    for(const a of formaciones){
      if(!a)continue;
      const {t:modelo,u,im,sombra,rotulo,pos,bandera,asta,barra}=a;
      const visible=!u.espera&&Math.abs(u.z)<56;
      im.visible=sombra.visible=bandera.visible=asta.visible=barra.visible=visible;
      if(!visible){rotulo.hidden=true;continue}
      pos.lerp(v.set(u.x,0,u.z),alpha);
      a.ang+=Math.atan2(Math.sin(u.angulo-a.ang),Math.cos(u.angulo-a.ang))*alpha;
      const x=pos.x,z=pos.z,y=suelo(x,z);
      const n=Campal.numero(u),jinete=u.i===3,tiro=u.i===4;
      const fr=im.geometry.attributes.aFrame,cols=columnas(u),rows=Math.ceil(u.max/cols);
      const sin=Math.sin(a.ang),cos=Math.cos(a.ang),combate=u.ataque>=0;
      const clip=modelo.clips[combate?(tiro?'attack_ranged':'attack_melee'):u.avanza?(u.carga||u.huida?'run':'walk'):'idle'];
      const tam=jinete?.39:.44;
      for(let j=0;j<a.prev;j++){
        const fila=Math.floor(j/cols),col=j%cols;
        const lateral=(col-(Math.min(cols,u.max-fila*cols)-1)*.5)*(jinete?1.19:.91)+.072*Math.sin(j*16);
        const fondo=((rows-1)*.5-fila)*(jinete?1.94:1.09)+.09*Math.cos(j*46);
        const px=x+lateral*cos+fondo*sin,pz=z+fondo*cos-lateral*sin,py=suelo(px,pz);
        if(j>=n){a.caidos.push({px,py,pz,t,ang:a.ang});continue}
        const anim=combate&&!tiro&&fila>2?modelo.clips.idle:clip;
        fr.array[j]=Recursos.frameOf(anim,(t*(u.carga?1.3:1)+j*.371)%anim.dur);
        m.makeRotationY(a.ang).scale(v.setScalar(tam));m.setPosition(px,py+.036,pz);im.setMatrixAt(j,m);
        m.makeRotationY(.75).scale(v.set(.87,1,jinete?1.55:1));m.setPosition(px+.21,py+.082,pz+.31);sombra.setMatrixAt(j,m);
        if(j%13===0&&motas<180&&(u.avanza||combate)&&!lluvia){
          const k=(t*.84+j*.641)%1;
          m.makeScale(.58+k,.15+k*.6,.71+k);m.setPosition(px+k,py+.2+k*.54,pz+k);
          particulas.setMatrixAt(motas++,m);
        }
      }
      a.prev=n;a.caidos=a.caidos.filter(q=>t-q.t<8);
      let total=n;
      for(const q of a.caidos){
        const muerte=modelo.clips.death;
        fr.array[total]=Recursos.frameOf(muerte,Math.min(muerte.dur-.04,t-q.t));
        m.makeRotationY(q.ang).scale(v.setScalar(tam));m.setPosition(q.px,q.py+.03,q.pz);im.setMatrixAt(total++,m);
      }
      im.count=total;sombra.count=n;
      fr.needsUpdate=im.instanceMatrix.needsUpdate=sombra.instanceMatrix.needsUpdate=true;
      if(tiro&&combate){
        const d=b.grupos[u.ataque];
        for(let j=0;j<18;j++){
          const k=(t*.9+j*.237)%1;
          const px=x+(d.x-x)*k+Math.sin(j)*4,pz=z+(d.z-z)*k+Math.cos(j)*3;
          const py=y+1.6+(suelo(d.x,d.z)-y)*k+23*k*(1-k);
          obj.position.set(px,py,pz);obj.scale.setScalar(1);obj.lookAt(px+d.x-x,py+23*(1-2*k),pz+d.z-z);obj.updateMatrix();
          venablos.setMatrixAt(lanzas++,obj.matrix);
        }
      }
      asta.position.set(x,y+2.3,z);barra.position.set(x,y+4.46,z);bandera.position.set(x,y+3.53,z);
      bandera.rotation.y=barra.rotation.y=angulo;
      proyectar(rotulo,x,y+6.5,z,u.l?-1:1);
      if(u.huida)rotulo.hidden=true;
      rotulo.classList.toggle('elegido',sel===u.j);
      const texto=(movil&&!seguir?'':(u.i===3?'♞ ':u.i===4?'➶ ':''))+n;
      if(rotulo.textContent!==texto)rotulo.textContent=texto;
      rotulo.style.setProperty('--moral',Math.round(u.moral)+'%');
    }
    anillo.visible=!!foco&&Campal.activa(foco.u);guia.visible=false;
    if(anillo.visible){
      const {x,z}=foco.pos,pu=foco.u,attr=anillo.geometry.attributes.position;
      for(let j=0;j<attr.count;j++)attr.setY(j,suelo(x+attr.getX(j),z+attr.getZ(j))+.18);
      attr.needsUpdate=true;anillo.position.set(x,0,z);
      const d=pu.orden==='atacar'||pu.orden==='ir'?pu.dest:pu.orden==='avanzar'?b.hitos[pu.slot]:null;
      if(d){
        guia.visible=true;const a=guia.geometry.attributes.position;
        for(let j=0;j<a.count;j++){
          const px=x+(d.x-x)*j/31,pz=z+(d.z-z)*j/31;
          a.setXYZ(j,px,suelo(px,pz)+.35,pz);
        }
        a.needsUpdate=true;guia.computeLineDistances();
      }
    }
    for(const [mesh,n] of [[venablos,lanzas],[particulas,motas]]){mesh.count=n;mesh.instanceMatrix.needsUpdate=true}
    if(gotas)gotas.position.y=-(t*19%18);
    motor.render(escena,cam);
  }
  return {dibujar,ajustar,actualizar(){pendiente=true},cerrar(){
    canvas.onpointercancel=canvas.onwheel=canvas.onpointerdown=canvas.onpointerup=canvas.onpointermove=canvas.oncontextmenu=null;
    for(const im of mallas)im.dispose();
    for(const a of objetos)a.dispose();motor.renderLists.dispose();canvas.remove();
  }};
}
