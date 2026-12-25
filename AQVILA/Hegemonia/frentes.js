/* Capa estratégica del atlas. La animación interpola posiciones ya decididas.
   El reloj visual jamás altera tropas, plazos ni recursos de la partida. */
class Frentes{
  constructor(carta){
    this.carta=carta;this.rutas={};this.fichas=[];this.capa='campana';
    for(const d of Mundo.red){
      const cv=new T.CatmullRomCurve3(Relieve.ruta(d).map(([x,y])=>punto(x,y,.10)),false,'catmullrom',.26);
      const puntos=cv.getPoints(70);
      for(const q of puntos)q.y=elevar(terreno(q.x,q.z))+.045;
      const l=new T.Line(new T.BufferGeometry().setFromPoints(puntos),new T.LineDashedMaterial({color:'#fff4c4',dashSize:.14,gapSize:.11,transparent:true,opacity:.46,depthWrite:false,depthTest:false}));
      l.computeLineDistances();l.renderOrder=1;
      carta.scene.add(l);this.rutas[d.id]={cv,l,d};
    }
    const geo=new T.PlaneGeometry(ancho,alto,128,92);
    geo.rotateX(-Math.PI/2);geo.translate((x0+x1)/2,0,(39-(y0+y1)/2)*1.24);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,elevar(terreno(pos.getX(i),pos.getZ(i)))+.025);
    this.velo=document.createElement('canvas');this.velo.width=1480;this.velo.height=990;
    const mapa=new T.CanvasTexture(this.velo);mapa.colorSpace=T.SRGBColorSpace;
    this.dominios=new T.Mesh(geo,new T.MeshBasicMaterial({map:mapa,transparent:true,depthTest:false,depthWrite:false}));
    this.dominios.visible=false;carta.scene.add(this.dominios);
    for(const k of [...Mundo.ids,'cali']){
      this.ficha(k,false);
      if(k!=='cali')this.ficha(k,true);
    }
  }
  ficha(k,mercante){
    const c=this.carta,propia=k==='cali';
    const color=propia?'#ffcd62':Mundo.potencias[k].color;
    const el=document.createElement('button');el.type='button';
    el.className='estandarteMapa'+(mercante?' cargaMapa':'');
    el.style.setProperty('--pabellon',color);el.hidden=true;el.dataset.a=propia?'guarnicion':(mercante?'mercante:':'potencia:')+k;
    c.labels.append(el);
    const barco=Recursos.staticMesh(mercante?'barco':'grie_nave',color);
    const punta=new T.Mesh(new T.ConeGeometry(.1,.32,4),new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false}));
    const linea=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color,transparent:true,opacity:.93,depthTest:false,depthWrite:false}));
    punta.renderOrder=5;linea.renderOrder=4;
    barco.visible=punta.visible=linea.visible=false;
    const aro=new T.Mesh(new T.RingGeometry(.26,.32,36),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:.9,depthWrite:false,depthTest:false}));
    aro.rotation.x=-Math.PI/2;aro.renderOrder=4;aro.visible=false;
    c.scene.add(barco,punta,linea,aro);
    let im=null,u=null;
    if(!mercante){
      u=modeloMil(propia?'hoplita':Mundo.potencias[k].tropa);
      if(u){
        im=new T.InstancedMesh(Recursos.instancedGeometry(u,6),Recursos.unitMaterialReal(u,color),6);
        im.frustumCulled=false;im.visible=false;c.scene.add(im);
      }
    }
    this.fichas.push({k,mercante,el,barco,punta,linea,aro,im,u,color});
  }
  colorear(w){
    const ctx=this.velo.getContext('2d'),a=this.velo.width,b=this.velo.height;
    const x=n=>(n-x0)*a/ancho,y=n=>(y1-n)*b/(y1-y0);
    ctx.clearRect(0,0,a,b);
    for(const id of Mundo.enclaves){
      const c=Liga.ciudades[id],color=Mundo.potencias[w.p[id].dueno].color;
      const r=Mundo.ids.includes(id)?134:93;
      const grad=ctx.createRadialGradient(x(c.x),y(c.y),0,x(c.x),y(c.y),r);
      grad.addColorStop(0,color+'c4');grad.addColorStop(.52,color+'91');grad.addColorStop(1,color+'00');
      ctx.fillStyle=grad;ctx.fillRect(x(c.x)-r,y(c.y)-r,r*2,r*2);
    }
    this.dominios.material.map.needsUpdate=true;
  }
  actualizar(s,seleccion,capa){
    const w=s.liga.mundo;
    this.w=w;this.capa=capa;
    const comercio=capa==='comercio',politica=capa==='dominios',estrategia=capa==='campana';
    this.dominios.visible=politica;
    if(politica)this.colorear(w);
    const accesibles=Mundo.conectadas(s);
    const comercioActual=comercio?Mercado.parte(s):null;
    const recorrido=comercioActual?.nodos[seleccion]?.ruta||comercioActual?.envio?.ruta||[];
    const trayecto=new Set(recorrido.slice(1).map((id,i)=>Mundo.ady[recorrido[i]][id].id));
    for(const {l,d} of Object.values(this.rutas)){
      const aliada=accesibles.has(d.a)&&accesibles.has(d.b);
      const abierta=accesibles.has(d.a)||accesibles.has(d.b);
      const elegida=seleccion&&(seleccion===d.a||seleccion===d.b);
      const bloqueo=s.liga.amenaza&&[d.a,d.b].includes(s.liga.amenaza.id);
      l.material.color.set(bloqueo?'#ff7754':elegida?'#fff5b0':aliada?'#aeffb0':abierta?'#97e6ff':d.tierra?'#7b542c':'#d9e5e9');
      l.material.opacity=elegida?.97:aliada?.86:abierta?.69:comercio?.47:politica?.09:.18;
      l.material.dashSize=aliada?.46:.145;
      if(comercio&&trayecto.size){
        if(trayecto.has(d.id)){l.material.color.set('#ffda72');l.material.opacity=1;l.material.dashSize=2}
        else l.material.opacity=bloqueo?.8:.21;
      }
    }
    for(const f of this.fichas){
      const {k,el,mercante}=f,propia=k==='cali',g=w.guardia;
      const e=propia?(g?{en:g.id,n:Ejercito.estado(s,g.i).sanos,tipo:'cubrir'}:null):mercante?w.f[k].convoy:w.f[k].e;
      f.activa=!!e&&(propia||mercante&&comercio||!mercante&&estrategia);
      f.barco.visible=f.punta.visible=f.linea.visible=f.aro.visible=false;
      if(f.im)f.im.visible=false;
      el.hidden=true;
      if(!f.activa)continue;
      f.e=e;f.r=e.a?this.rutas[Mundo.ady[e.en][e.a].id]:null;
      f.inversa=f.r?.d.b===e.en;
      const nombre=propia?Ejercito.nombres[g.i]:Liga.ciudades[k].nombre;
      const lugar=Liga.ciudades[e.a||e.en].nombre;
      const llegada=e.a?' hacia '+lugar+' · '+(e.fin-w.hoy)+' est.':' en '+lugar;
      el.title=nombre+ (mercante?' · Convoy':(' · '+e.n+' efectivos'))+llegada;
      el.setAttribute('aria-label',el.title);
      el.innerHTML='<i>'+(mercante?ico('barco',14):propia?'★':Mundo.potencias[k].sigla)+'</i><b>'+(mercante?'4':e.n)+'</b>';
      el.classList.toggle('hostil',e.tipo==='asedio'||!!(e.a&&s.liga.socios.includes(e.a)&&['tomar','saquear'].includes(e.tipo)));
      f.terrestre=!mercante&&(!f.r||f.r.d.tierra);
      f.t=Relieve.avance(w,e);
      f.anterior=f.clave===e.en+'-'+e.a?f.visibleT??f.t:f.t;
      f.clave=e.en+'-'+e.a;f.inicio=performance.now();
      if(f.r){
        const trazo=f.r.cv.getPoints(64);
        f.linea.geometry.dispose();f.linea.geometry=new T.BufferGeometry().setFromPoints(trazo);
        f.linea.visible=f.punta.visible=true;
      }
    }
  }
  centrar(k,mercante=false){
    const f=this.fichas.find(o=>o.k===k&&o.mercante===mercante);
    if(!f?.activa)return;
    const p=f.r?f.r.cv.getPointAt(f.inversa?1-f.t:f.t):this.carta.ciudades[f.e.en].p;
    const c=this.carta;c.x=p.x;c.z=p.z;c.zoom=Math.max(c.zoom,2.1);c.dibujar(performance.now());
  }
  dibujar(ms,escala,colocar,presentes){
    if(!this.w)return;
    const c=this.carta,m=new T.Matrix4(),v=new T.Vector3(),eje=new T.Vector3(0,1,0);
    for(const f of this.fichas){
      if(!f.activa)continue;
      const {el,r,im,barco,aro}=f;
      let p,rot=0;
      if(r){
        const t=clamp((ms-f.inicio)/1350,0,1);
        f.visibleT=f.anterior+(f.t-f.anterior)*t*(2-t);
        const va=f.visibleT+.026*Math.sin(ms*.0013+f.inicio);
        const q=f.inversa?1-va:va,dir=r.cv.getTangentAt(q);
        p=r.cv.getPointAt(q);if(f.inversa)dir.negate();
        rot=Math.atan2(dir.x,dir.z);
        f.punta.position.copy(r.cv.getPointAt(clamp(q+(f.inversa?-1:1)*.14,.08,.92)));
        f.punta.quaternion.setFromUnitVectors(eje,dir.normalize());f.punta.scale.setScalar(escala);
      }else{
        p=c.ciudades[f.e.en].p.clone();
        const fase=1.5+Mundo.ids.indexOf(f.k)*2.4;
        p.x+=.85*escala*Math.cos(fase);p.z+=.8*escala*Math.sin(fase);
      }
      p.y=elevar(terreno(p.x,p.z))+.11;
      aro.visible=true;aro.position.copy(p);aro.scale.setScalar(escala*(1+.07*Math.sin(ms*.005)));
      if(f.terrestre&&im){
        im.visible=true;
        const fr=im.geometry.attributes.aFrame;
        im.count=Math.min(6,Math.ceil(f.e.n/8));
        for(let j=0;j<im.count;j++){
          const dx=(j%3-1)*.18*escala,dz=(Math.floor(j/3)-.5)*.24*escala;
          const x=p.x+dx*Math.cos(rot)+dz*Math.sin(rot),z=p.z-dx*Math.sin(rot)+dz*Math.cos(rot);
          m.makeRotationY(rot).scale(v.setScalar(.077*escala));m.setPosition(x,elevar(terreno(x,z))+.06,z);
          im.setMatrixAt(j,m);fr.array[j]=Recursos.frameOf(f.u.clips[r?'walk':'idle'],ms*.00085+j*.24);
        }
        im.instanceMatrix.needsUpdate=fr.needsUpdate=true;
      }else{
        barco.visible=true;barco.position.copy(p);barco.rotation.set(.025*Math.cos(ms*.003),rot,.025*Math.sin(ms*.002),'YXZ');
        barco.scale.setScalar((f.mercante?.021:.026)*escala);
      }
      // Las banderas se separan de los nombres al alejar la cámara.
      let puesto=false;
      for(const [dx,dy] of [[0,-24],[0,24],[38,-14],[-38,-14],[40,14],[-40,14],[0,-50],[0,50],[67,-32],[-67,32]]){
        const [x,y]=colocar(p,el,dy,dx);
        if(el.hidden||x<22||x>c.w-22||y<14||y>c.h-12)continue;
        if(presentes.some(([u,z,tam])=>Math.abs(u-x)<(tam||72)&&Math.abs(z-y)<26))continue;
        presentes.push([x,y,54]);puesto=true;break;
      }
      el.hidden=!puesto;
    }
  }
}
