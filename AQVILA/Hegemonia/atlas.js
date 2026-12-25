const T=THREE;
const {x0,x1,y0,y1,w,h}=elevacion,alto=(y1-y0)*1.24,ancho=x1-x0;
const punto=(x,y,n=0)=>new T.Vector3(x,n,(39-y)*1.24);
const cota=Relieve.cota,clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const terreno=(x,z)=>Relieve.altitud(x,39-z/1.24);
const elevar=m=>.0004*Math.max(0,m);
function mapaPintado(){
  const c=document.createElement('canvas'),W=c.width=2480,H=c.height=1584,ctx=c.getContext('2d',{willReadFrequently:true});
  const X=x=>(x-x0)*W/ancho,Y=y=>(y1-y)*H/(y1-y0);
  function camino(coords,cerrar=false){
    ctx.beginPath();
    for(let i=0;i<coords.length;i++){
      const [x,y]=coords[i];
      if(!i)ctx.moveTo(X(x),Y(y));else ctx.lineTo(X(x),Y(y));
    }
    if(cerrar)ctx.closePath();
  }
  ctx.fillStyle='#fff';
  for(const isla of litoral){camino(isla,true);ctx.fill()}
  const pix=ctx.getImageData(0,0,W,H),d=pix.data;
  const mezclar=(a,b,t)=>a+(b-a)*t;
  function luma(a,b,t){return [mezclar(a[0],b[0],t),mezclar(a[1],b[1],t),mezclar(a[2],b[2],t)]}
  let seed=395;
  const azul=[15,71,93],profundo=[14,51,78],turquesa=[41,123,128],hielo=[225,223,203];
  const verde=[102,133,81],estepa=[178,154,96],bosque=[67,99,66],piedra=[157,137,107],desierto=[216,173,110];
  // El relieve procede de los datos de AQVILA y la paleta se calcula a escala de la carta.
  for(let j=0;j<H;j++){
    const lat=y1-j/H*(y1-y0);
    for(let i=0;i<W;i++){
      const lon=x0+i*ancho/W;
      const x=i>>2,y=j>>2,a=(i%4)*.25,b=(j%4)*.25,n=y*w+x;
      const m=mezclar(mezclar(cota[n],cota[n+1],a),mezclar(cota[n+w],cota[n+w+1],a),b);
      const rx=mezclar(cota[n+1]-cota[n],cota[n+w+1]-cota[n+w],b);
      const ry=mezclar(cota[n+w]-cota[n],cota[n+w+1]-cota[n+1],a);
      const f=4*(j*W+i);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const ruido=seed/4294967296-.5;
      const veta=.44*Math.cos(lon*4.2+lat*3.6)+.27*Math.sin(lon*2.7-lat*9)+.17*Math.sin(lon*13.8+lat*15.3);
      let color,luz=1;
      if(d[f+3]>120){
        const sur=clamp((37.4-lat+veta*.5)/4,0,1);
        const arido=clamp(sur+.17+veta*.16+ruido*.13,0,1);
        color=luma(verde,estepa,arido);
        if(m>270)color=luma(color,bosque,clamp((m-270)/850,0,1)*(1-sur*.8));
        if(m>950)color=luma(color,piedra,clamp((m-950)/800,0,1));
        if(m>1700)color=luma(color,hielo,clamp((m-1700)/880,0,1));
        if(sur>.37)color=luma(color,desierto,(sur-.37)*1.5);
        luz=1.04+clamp((rx+ry*.8)*.00096,-.41,.63)+ruido*.16+veta*.047;
      }else{
        const fondo=Math.max(0,-m);
        color=fondo<1300?luma(turquesa,azul,Math.pow(fondo/1300,.51)):luma(azul,profundo,clamp((fondo-1300)/2200,0,1));
        luz=1+ruido*.08+veta*.023+clamp((rx+ry)*.00018,-.13,.14);
      }
      d[f]=color[0]*luz;d[f+1]=color[1]*luz;d[f+2]=color[2]*luz;d[f+3]=255;
    }
  }
  ctx.putImageData(pix,0,0);
  ctx.lineJoin='round';
  for(const [w,col] of [[17,'#67d0c119'],[8,'#75e0ca34'],[3.5,'#8bd2bd80'],[1.9,'#ebdfab']]){
    ctx.strokeStyle=col;ctx.lineWidth=w;
    for(const isla of litoral){camino(isla,true);ctx.stroke()}
  }
  ctx.strokeStyle='#4b8c93cc';
  for(const r of hidrografia.rios)for(const l of r.l){
    ctx.lineWidth=Math.max(.85,r.w*1.25);camino(l);ctx.stroke();
  }
  ctx.strokeStyle='#f9e3b61a';ctx.lineWidth=1;
  for(let n=-10;n<38;n+=5){camino([[n,y0],[n,y1]]);ctx.stroke()}
  for(let n=30;n<52;n+=5){camino([[x0,n],[x1,n]]);ctx.stroke()}
  const textura=new T.CanvasTexture(c);textura.colorSpace=T.SRGBColorSpace;textura.anisotropy=4;
  return textura;
}
const colores={capital:'#ffd87a',abierta:'#90dced',aliada:'#a6e099',peligro:'#ff6842',lejana:'#dfd9c5'};
class Carta {
  constructor(canvas,labels,seleccion){
    this.canvas=canvas;this.labels=labels;this.seleccion=seleccion;
    this.zoom=1;this.x=12.4;this.z=-.1;this.activo=false;
    this.scene=new T.Scene();this.scene.background=new T.Color('#102c3a');
    this.cam=new T.OrthographicCamera(-1,1,1,-1,.1,150);
    this.r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
    this.r.setPixelRatio(Math.min(1.5,devicePixelRatio));
    const suelo=new T.PlaneGeometry(ancho,alto,w-1,h-1);
    suelo.rotateX(-Math.PI/2);suelo.translate((x0+x1)/2,0,(39-(y1+y0)/2)*1.24);
    const v=suelo.attributes.position;
    for(let i=0;i<v.count;i++)v.setY(i,elevar(cota[i]));
    const textura=mapaPintado();
    this.scene.add(new T.Mesh(suelo,new T.MeshBasicMaterial({map:textura})));
    const sol=new T.DirectionalLight('#fff1cb',2.45);sol.position.set(-11,14,4);
    this.scene.add(sol,new T.HemisphereLight('#fff6de','#e3bf94',1.8));
    this.ciudades={};this.rotulos=[];
    const nombres=[['I B E R I A',-3.5,40.5],['G A L I A',2.2,46.6],['I T A L I A',11.9,44.55],['I L I R I A',18.9,43.9],['T R A C I A',26.3,42.15],['A S I A',32.1,39.65],['L I B I A',13.5,31.2],['E G I P T O',27.9,29.52],['N U M I D I A',5.2,34.2],['Mar de Alborán',-2.14,36.03,true],['Mar Tirreno',11.65,39.46,true],['Mar Jónico',17.23,35.63,true],['Mar de Creta',25,34.27,true],['M A R   M E D I T E R R Á N E O',6.9,38.85,true]];
    for(const [n,x,y,mar] of nombres){
      const el=document.createElement('span');el.className=mar?'tinta mar':'tinta';el.textContent=n;
      this.labels.append(el);this.rotulos.push({el,p:punto(x,y,.07)});
    }
    for(const c of Object.values(Liga.ciudades)){
      const p=punto(c.x,c.y),h=elevar(terreno(c.x,p.z));
      const g=new T.Group();g.position.copy(p);g.position.y=h+.06;
      const capital=c.id==='cali';
      const tam=capital?1.26:1;
      const base=new T.Mesh(new T.CylinderGeometry(.42,.49,.12,32),new T.MeshStandardMaterial({color:'#a27940'}));
      g.add(base);
      const marca=new T.Mesh(new T.RingGeometry(.5,.546,48),new T.MeshBasicMaterial({color:'#ffd893',side:T.DoubleSide,transparent:true,opacity:.93,depthTest:false}));
      marca.rotation.x=-Math.PI/2;marca.position.y=.075;marca.renderOrder=3;g.add(marca);
      for(const [k,x,z,m] of [['grie_templo',0,-.08,.026],['grie_casa',-.23,.16,.017],['grie_casa_c',.19,.18,.018],['cipres',-.32,-.1,.05]]){
        const o=Recursos.staticMesh(k,'#993e28');
        if(o){o.scale.setScalar(m);o.position.set(x,.074,z);o.rotation.y=.49;g.add(o)}
      }
      this.scene.add(g);
      const el=document.createElement('button');el.type='button';el.className='ciudadLiga';el.dataset.a='destino:'+c.id;
      el.setAttribute('aria-label',c.nombre);this.labels.append(el);
      this.ciudades[c.id]={c,g,marca,el,tam,p:g.position};
    }
    // La miniatura usa la misma textura y proyección de la carta grande.
    this.fondo=textura.image;
    const mini=this.mini=document.createElement('canvas');
    mini.id='miniLiga';mini.width=400;mini.height=210;
    mini.setAttribute('aria-label','Vista general del Mediterráneo. Arrastra para mover la carta.');
    mini.title='Arrastra para navegar · WASD o flechas';
    canvas.parentElement.append(mini);
    const situar=e=>{
      const r=mini.getBoundingClientRect();
      this.x=x0+clamp((e.clientX-r.left)/r.width,0,1)*ancho;
      this.z=(39-y1)*1.24+clamp((e.clientY-r.top)/r.height,0,1)*alto;
      this.dibujar(performance.now());
    };
    mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);situar(e)};
    mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId))situar(e)};
    this.frentes=new Frentes(this);
    this.eventos();
    this.medida=new ResizeObserver(()=>this.medir());this.medida.observe(canvas);
  }
  actualizar(s,id,capa){
    this.sel=id;this.partida=s;this.huellaMini=null;
    this.frentes.actualizar(s,id,capa);
    for(const {c,marca,el} of Object.values(this.ciudades)){
      const est=Liga.estado(s,c);
      const dueno=s.liga.mundo.p[c.id]?.dueno,dominio=dueno&&capa==='dominios';
      const texto=est==='peligro'?'!':est==='aliada'?'✓':est==='capital'?'★':dominio?Mundo.potencias[dueno].sigla:'';
      el.className='ciudadLiga '+est+(c.id===id?' actual':'');
      const crisis=est==='aliada'&&!!Aliadas.prever(s,c.id).motivo;
      el.classList.toggle('crisisLocal',crisis);
      el.innerHTML='<i>'+(crisis?'!':texto)+'</i>'+c.nombre;
      const tinta=dueno?Mundo.potencias[dueno].color:colores.capital;
      el.classList.toggle('dominioMapa',!!dominio);
      el.style.setProperty('--dominio',tinta);
      marca.material.color.set(est==='peligro'?colores.peligro:tinta);
    }
    this.medir();
  }
  medir(){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    if(!w||!h)return;
    this.w=w;this.h=h;
    this.r.setSize(w,h,false);
    this.minimo=Math.max(w/44,h/23.38);
    if(w<710)this.minimo=Math.max(w/26,Math.min(w/14,h/21));
    this.dibujar(performance.now());
  }
  centrar(id){
    if(id){
      const c=Liga.ciudades[id];
      this.x=c.x;this.z=(39-c.y)*1.24;
      this.zoom=Math.max(this.zoom,this.w<750?1.38:1.55);
    }else{
      this.zoom=1;this.x=this.w<710?19:12.48;this.z=-.45;
    }
    this.dibujar(performance.now());
  }
  escala(f,x=this.w/2,y=this.h/2){
    const antes=this.zoom;
    this.zoom=clamp(this.zoom*f,this.w<710?.76:1,4);
    this.mover((x-this.w/2)*(1-antes/this.zoom),(y-this.h/2)*(1-antes/this.zoom));
  }
  mover(dx,dy){
    this.x+=dx/this.px;this.z+=dy/this.px/.84;this.dibujar(performance.now());
  }
  dibujar(ms){
    if(!this.w||!this.h||!this.activo)return;
    const px=this.px=this.minimo*this.zoom;
    const a=this.w/px/2,b=this.h/px/2;
    const lim=(v,l,r)=>l>=r?(l+r)/2:clamp(v,l,r);
    this.x=lim(this.x,x0+a-.12,x1-a+.12);
    this.z=lim(this.z,(39-y1)*1.24+b/.83-.1,(39-y0)*1.24-b/.83+.1);
    Object.assign(this.cam,{left:-a,right:a,top:b,bottom:-b});
    this.cam.position.set(this.x,51,33+this.z);this.cam.lookAt(this.x,0,this.z);
    this.cam.updateProjectionMatrix();this.cam.updateMatrixWorld();
    const colocar=(p,el,dy,dx=0)=>{
      const v=p.clone().project(this.cam);
      const x=Math.round((v.x+1)*this.w/2+dx),y=Math.round((1-v.y)*this.h/2+dy);
      el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
      el.hidden=x<0||y<0||x>this.w||y>this.h;
      return [x,y];
    };
    const escala=clamp(34/px,.47,1.9),presentes=[];
    const prioridad=c=>c.id===this.sel?0:c.id==='cali'?1:Mundo.ids.includes(c.id)?2:3;
    for(const {c,el,p,g,tam} of Object.values(this.ciudades).sort((a,b)=>prioridad(a.c)-prioridad(b.c))){
      const vertical=['tarento','mileto','roma','masalia','cirene','gadir','atenas','alejandria','emporion','panormo','ebuso'].includes(c.id)?-1:1;
      g.scale.setScalar(escala*tam);
      const [x,y]=colocar(p,el,vertical*(16+escala*tam*px*.48));
      if(!el.hidden&&prioridad(c)>2&&this.zoom<1.38&&this.frentes.capa==='campana'&&el.classList.contains('lejana')&&(this.w<1000||!['gadir','ebuso','cirene','caralis'].includes(c.id)))el.hidden=true;
      if(!el.hidden){
        for(const [u,v] of presentes)if(Math.abs(x-u)<94&&Math.abs(y-v)<26&&c.id!==this.sel)el.hidden=true;
        if(!el.hidden)presentes.push([x,y]);
      }
    }
    this.frentes.dibujar(ms,escala,colocar,presentes);
    for(const {el,p} of this.rotulos){
      const [x,y]=colocar(p,el,0);
      if(presentes.some(([u,v])=>Math.abs(x-u)<105&&Math.abs(y-v)<26))el.hidden=true;
    }
    this.vistaGeneral(a,b);
    this.r.render(this.scene,this.cam);
  }
  vistaGeneral(a,b){
    const s=this.partida,m=this.mini;
    if(!s||this.w<760||this.h<540)return;
    const clave=[this.x,this.z,a,b].join(',');
    if(this.huellaMini===clave)return;
    this.huellaMini=clave;
    const ctx=m.getContext('2d'),X=x=>(x-x0)/ancho*m.width,Y=y=>(y1-y)*1.24/alto*m.height;
    ctx.drawImage(this.fondo,0,0,m.width,m.height);
    ctx.fillStyle='#0719254d';ctx.fillRect(0,0,m.width,m.height);
    for(const c of Object.values(Liga.ciudades)){
      const est=Liga.estado(s,c);
      ctx.beginPath();ctx.arc(X(c.x),Y(c.y),c.id==='cali'||this.sel===c.id?6:3.5,0,Math.PI*2);
      ctx.fillStyle=this.sel===c.id?'white':colores[est];ctx.fill();
      ctx.strokeStyle='#132836';ctx.lineWidth=1.5;ctx.stroke();
    }
    const l=X(this.x-a),t=Y(39-(this.z-b/.84)/1.24),w=2*a/ancho*m.width,h=2*b/.84/alto*m.height;
    ctx.fillStyle='#ffeca21d';ctx.fillRect(l,t,w,h);
    ctx.strokeStyle='#ffe9ae';ctx.lineWidth=3;ctx.strokeRect(l,t,w,h);
  }
  mostrar(si){
    this.activo=si;cancelAnimationFrame(this.raf);
    if(!si)return;
    this.medir();let ultimo=0;
    const loop=ms=>{
      if(!this.activo)return;
      if(!document.hidden&&!document.querySelector('dialog[open]')&&ms-ultimo>55){
        this.dibujar(ms);ultimo=ms;
      }
      this.raf=requestAnimationFrame(loop);
    };
    this.raf=requestAnimationFrame(loop);
  }
  eventos(){
    const c=this.canvas,punteros=new Map(),dist=()=>{const [a,b]=punteros.values();return Math.hypot(a.x-b.x,a.y-b.y)};
    let inicio,d;
    c.onwheel=e=>{e.preventDefault();this.escala(Math.exp(-e.deltaY*.0012),e.offsetX,e.offsetY)};
    c.onpointerdown=e=>{
      c.setPointerCapture(e.pointerId);inicio=[e.clientX,e.clientY];
      punteros.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(punteros.size===2){inicio=null;d=dist()}
    };
    c.onpointermove=e=>{
      const a=punteros.get(e.pointerId);if(!a)return;
      const x=e.clientX,y=e.clientY;
      punteros.set(e.pointerId,{x,y});
      if(punteros.size===2){const ahora=dist();this.escala(ahora/Math.max(1,d));d=ahora;return}
      if(inicio&&Math.hypot(x-inicio[0],y-inicio[1])<4)return;
      inicio=null;this.mover(a.x-x,a.y-y);
    };
    c.onpointercancel=e=>{punteros.delete(e.pointerId);inicio=null};
    c.onpointerup=e=>{
      punteros.delete(e.pointerId);
      if(!inicio)return;
      inicio=null;let id=null,radio=29;
      for(const [k,{p}] of Object.entries(this.ciudades)){
        const q=p.clone().project(this.cam),dx=(1+q.x)*this.w/2-e.offsetX,dy=(1-q.y)*this.h/2-e.offsetY;
        const r=Math.hypot(dx,dy);if(r<radio){radio=r;id=k}
      }
      this.seleccion(id);
    };
  }
}
return Carta;
