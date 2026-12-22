/* Vista de Polis. Una unidad de mundo equivale a una parcela. X al este, Z al sur. */
class Costa {
  constructor(canvas,seleccionar,apuntar){
    const T=THREE;
    this.canvas=canvas;
    this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
    this.r.setClearColor(0xacc6bf,1);
    this.r.shadowMap.enabled=true;
    this.r.shadowMap.type=T.PCFShadowMap;
    this.r.shadowMap.autoUpdate=false;
    this.sc=new T.Scene();
    this.sc.fog=new T.FogExp2(0xfdeac6,0.009);
    this.cam=new T.OrthographicCamera(-1,1,1,-1,.1,80);
    this.luz=new T.DirectionalLight('#fff1cf',2.24);
    this.luz.castShadow=true;
    this.luz.shadow.mapSize.set(2048,2048);
    Object.assign(this.luz.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.5,far:41});
    this.luz.shadow.normalBias=.007;
    this.luz.shadow.bias=-.0002;
    this.luz.shadow.radius=1.6;
    this.luz.position.set(-4,12,10);
    this.luz.target.position.set(5,0,4);
    this.cielo=new T.HemisphereLight('#e4f3ff','#ce9672',1.64);
    this.sc.add(this.luz,this.luz.target,this.cielo);
    this.centro=new T.Vector3(4.65,.17,4.12);
    this.obj=this.centro.clone();
    this.rot=this.angulo=.54;
    this.zoom=this.escala=1;
    this.llaves=new Set();
    this.tiempo=0;
    this.estatico=new T.Group();
    this.ciudad=new T.Group();
    this.guias=new T.Group();
    this.barcos=[];
    this.rutas=[];
    this.sc.add(this.estatico,this.ciudad,this.guias);
    this.mat=new Map();
    this.geo=new Map();
    this.marcas=[];
    this.sel=seleccionar;
    this.apuntar=apuntar;
    this.reducido=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.enlazar();
  }
  azar(n){let a=(Math.sin(n*127.1+this.s.semilla*0.000034)*43758.5453);return a-Math.floor(a)}
  // La línea de costa se calcula a partir de las parcelas del motor. El paisaje continúa más allá.
  margen(x,z){
    let mar=6,tierra=6;
    const i=Math.round(x),j=Math.round(z);
    for(let b=j-2;b<=j+2;b++)for(let a=i-2;a<=i+2;a++){
      const dst=(x-a)**2+(z-b)**2;
      if(a<=0||b>9||this.s.mapa[Math.max(0,b)*10+Math.min(a,9)].terreno==='mar')mar=Math.min(mar,dst);
      else tierra=Math.min(tierra,dst);
    }
    const d=.79*(Math.sqrt(mar)-Math.sqrt(tierra));
    return d+.048*Math.sin(z*12+x*9)+.025*Math.cos(z*17-x*11);
  }
  altura(x,z){
    const d=this.margen(x,z);
    if(d<-.17)return Math.max(-1.35,d*.58-.04);
    const lejos=Math.max(-x,-z,x-9,z-9,0);
    const alza=lejos>0?Math.min(2.4,lejos*.45)*(.68+.32*Math.sin(x*1.6+z*.5)+.21*Math.sin(z*1.7+x*.45)+.1*Math.cos(z*4.4-x*1.7)):0;
    const fx=Math.floor(x),fz=Math.floor(z);
    const suave=a=>{a=Math.min(1,Math.max(0,(a-.31)/.38));return a*a*(3-2*a)};
    const h=(i,j)=>this.s.mapa[Math.min(9,Math.max(0,j))*10+Math.min(9,Math.max(0,i))]?.terreno==='colina'?.18:0;
    const sx=suave(x-fx),sz=suave(z-fz);
    const loma=(h(fx,fz)*(1-sx)+h(fx+1,fz)*sx)*(1-sz)+(h(fx,fz+1)*(1-sx)+h(fx+1,fz+1)*sx)*sz;
    const v=.12+.013*(x-z+3)+loma+alza;
    return Math.max(.085,v)*Math.min(1,Math.max(0,(d+.025)/.23))+Math.min(0,d)*.78;
  }
  textura(){
    const T=THREE, n=512,px=new Uint8Array(n*n*4);
    let seed=777;
    const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
    const noise=(j,oct,p)=>{
      const r=Array.from({length:oct*oct},rand);
      const f=(a,b)=>r[(b%oct)*oct+(a%oct)];
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const a=x*oct/n,b=y*oct/n,i=a|0,k=b|0,l=a-i,m=b-k;
        px[(y*n+x)*4+j]+=p*((f(i,k)*(1-l)+f(i+1,k)*l)*(1-m)+(f(i,k+1)*(1-l)+f(i+1,k+1)*l)*m);
      }
    };
    noise(0,8,90);noise(0,25,70);noise(0,64,50);noise(0,170,44);
    noise(1,29,100);noise(1,103,92);noise(1,250,62);
    for(let i=0;i<n*n;i++){px[i*4+2]=rand()*255;px[i*4+3]=255}
    const tex=new T.DataTexture(px,n,n);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.generateMipmaps=true;
    tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
    tex.needsUpdate=true;
    return tex;
  }
  relieve(){
    const T=THREE;
    this.ruido=this.textura();
    this.estacion={value:0};
    this.t={value:0};
    const geo=new T.PlaneGeometry(30,30,270,270);
    geo.rotateX(-Math.PI/2);geo.translate(5,0,4);
    const v=geo.attributes.position;
    const colors=[],mareas=[];
    for(let i=0;i<v.count;i++){
      const x=v.getX(i),z=v.getZ(i),h=this.altura(x,z),d=this.margen(x,z);
      v.setY(i,h);
      const k=this.s.mapa[Math.max(0,Math.min(9,Math.round(z)))*10+Math.max(0,Math.min(9,Math.round(x)))];
      const m=Math.min(1,Math.max(0,(d-.13)*2.1));
      const c=new T.Color(k.terreno==='fertil'?'#9ba758':k.terreno==='colina'?'#b4a064':'#b8b663');
      if(h>.65)c.lerp(new T.Color('#9c9371'),Math.min(1,h-0.65));
      c.lerp(new T.Color('#e6c58e'),1-m);
      colors.push(c.r,c.g,c.b);mareas.push(d);
    }
    geo.computeVertexNormals();
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    const suelo=new T.MeshLambertMaterial({vertexColors:true});
    suelo.onBeforeCompile=sh=>{
      sh.uniforms.grano={value:this.ruido};sh.uniforms.epoca=this.estacion;
      sh.vertexShader='varying vec3 punto;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n punto=position;');
      sh.fragmentShader='uniform sampler2D grano;uniform float epoca;varying vec3 punto;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 a=texture2D(grano,punto.xz*.169).rgb;
        vec3 b=texture2D(grano,punto.xz*.51).rgb;
        vec3 c=texture2D(grano,punto.xz*.058).rgb;
        float mancha=smoothstep(.43,.69,a.r*.62+b.g*.16+c.r*.22);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.29,.068),.69*mancha*smoothstep(.035,.15,punto.y));
        diffuseColor.rgb*=.5+.68*a.g+.22*b.r+.24*b.b;
        if(epoca==1.)diffuseColor.rgb*=vec3(1.14,.98,.85);
        if(epoca==2.)diffuseColor.rgb*=vec3(1.24,.91,.74);
        if(epoca==3.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.45,.37),.42);
      `);
    };
    this.tierra=new T.Mesh(geo,suelo);this.tierra.receiveShadow=true;this.estatico.add(this.tierra);
    const marGeo=new T.BufferGeometry();
    const aguaIndices=[];
    for(let i=0;i<geo.index.count;i+=3){
      const a=geo.index.getX(i),b=geo.index.getX(i+1),c=geo.index.getX(i+2);
      if(Math.min(mareas[a],mareas[b],mareas[c])<.08)aguaIndices.push(a,b,c);
    }
    marGeo.setAttribute('position',v);marGeo.setIndex(aguaIndices);
    marGeo.setAttribute('costa',new T.Float32BufferAttribute(mareas,1));
    const agua=new T.ShaderMaterial({
      uniforms:{agua:{value:this.ruido},tiempo:this.t},
      vertexShader:`attribute float costa;varying vec2 p;varying float d;
        void main(){p=position.xz;d=costa;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,0.,position.z,1.);}`,
      fragmentShader:`varying vec2 p;varying float d;uniform sampler2D agua;uniform float tiempo;
        void main(){
          float t=tiempo;
          vec3 a=texture2D(agua,p*.083+vec2(t*.006,0.)).rgb;
          vec3 b=texture2D(agua,p*vec2(.13,.4)+vec2(.015*t,.018*t)).rgb;
          vec3 c=texture2D(agua,p*vec2(.26,.65)+vec2(-.024*t,.021*t)).rgb;
          float w=-d+.25*(a.g-.5)+.16*(b.r-.5);
          vec3 col=mix(vec3(.29,.77,.71),vec3(.035,.484,.56),smoothstep(.0,1.55,w+.88*a.r-.32));
          col=mix(col,vec3(.024,.226,.36),smoothstep(.75,4.6,w+.6*a.g));
          col+=.13*(b.g+c.r-1.)+.085*(c.g-.5)+.12*(a.r-.5);
          float r=sin(w*33.-t*1.6+a.r*3.);
          col+=vec3(.52,.46,.39)*(smoothstep(.64,.99,r)*.55+.45)*(1.-smoothstep(.025,.42,w));
          col+=vec3(.89,.84,.69)*smoothstep(.65,.84,.53*b.g+.47*c.g);
          gl_FragColor=vec4(col,1.);
        }`
    });
    this.estatico.add(new T.Mesh(marGeo,agua));
  }
  primit(tipo,color){
    const T=THREE;
    if(!this.mat.has(color))this.mat.set(color,new T.MeshLambertMaterial({color}));
    if(!this.geo.has(tipo))this.geo.set(tipo,tipo==='piedra'?new T.DodecahedronGeometry(.55,0):tipo==='caja'?new T.BoxGeometry():new T.CylinderGeometry(.5,.52,1,12));
    return [this.geo.get(tipo),this.mat.get(color)];
  }
  // Agrupa la vegetación y el mobiliario repetidos en una sola llamada por material.
  lista(){this.lotes=new Map()}
  pieza(k,x,y,z,w,ang=0,h=w,d=w,color='#9d3e2d',inclinacion=0){
    const T=THREE;
    const nombre=k+'|'+color;
    if(!this.lotes.has(nombre))this.lotes.set(nombre,{k,color,ms:[]});
    const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(inclinacion,ang,0,'YXZ'));
    m.scale(new T.Vector3(w,h,d));m.setPosition(x,y,z);
    this.lotes.get(nombre).ms.push(m);
  }
  volcar(destino){
    const T=THREE;
    for(const {k,color,ms} of this.lotes.values()){
      let g;
      if(['caja','piedra','redondo'].includes(k)){
        g=new T.InstancedMesh(...this.primit(k,color),ms.length);
        ms.forEach((m,i)=>g.setMatrixAt(i,m));
      }else g=Recursos.staticInstances(k,ms,color);
      if(!g)continue;
      g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});
      destino.add(g);
    }
    this.lista();
  }
  flora(){
    this.lista();
    const r=i=>this.azar(i+73);
    for(let i=0;i<1960;i++){
      const a=i*6,x=-6+r(a)*23,z=-6+r(a+1)*19;
      if(x>-.56&&z>-.55&&x<9.5&&z<9.5&&this.margen(x,z)>.12)continue;
      const h=this.altura(x,z),m=this.margen(x,z);
      if(m<-.48||m>0&&r(a+2)>.72)continue;
      const b=r(a+4);
      if(m<.13||b<.22){
        let s=(m<.13?.04:.17)+r(a+2)**2*(m<.13?.36:1.04);
        this.pieza('piedra',x,h-.023,z,s,r(a+5)*6,s*.91,s*1.32,['#afa88e','#baa589','#9b9381'][i%3],b*1.6);
      }else{
        const k=b<.32?'cipres':b<.53?'olivo':b<.74?'pino':'algarrobo';
        this.pieza(k,x,h-.025,z,(k==='cipres'?.073:.045)*(.4+r(a+5)*.8),r(a+3)*6);
      }
    }
    this.volcar(this.estatico);
  }
  calzadas(){
    const T=THREE;
    const c=document.createElement('canvas');c.width=c.height=2048;
    const ctx=c.getContext('2d'), tam=2048/12;
    ctx.scale(tam,tam);ctx.translate(1,1);
    const r=i=>this.azar(i+431);
    const plaza=(x,z,a,l,color)=>{ctx.fillStyle=color;ctx.fillRect(x-a/2,z-l/2,a,l)};
    const mancha=(x,z,a,b,color)=>{
      ctx.save();ctx.translate(x,z);ctx.scale(a,b);
      const grad=ctx.createRadialGradient(0,0,.1,0,0,1);
      grad.addColorStop(0,color);grad.addColorStop(1,'#68452100');
      ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
    };
    this.caminos=[];
    let i=222;
    const lineas=new Map();
    for(const p of this.s.mapa){
      if(!p.tipo)continue;
      let {x,y:z,tipo}=p;
      const rural=['trigal','olivar','cantera'].includes(tipo);
      mancha(x,z,.85,.85,'#725937ce');
      if(tipo==='trigal'||tipo==='olivar'){
        plaza(x,z,.89,.86,'#775234');
        const cosecha=this.estacion.value===3?'#a17a47':this.estacion.value===0?'#c5ad40':'#da9830';
        for(let l=0;l<20;l++){
          plaza(x-.41+l*.043,z,.035,.8,tipo==='olivar'?'#ad8f55':cosecha);
          for(let a=0;a<39;a++)plaza(x-.41+l*.043+r(++i)*.013,z-.396+a*.0205,.032,.021,r(++i)>.4?'#fff5b438':'#56361444');
        }
      }else{
        plaza(x,z,.96,.96,rural?'#af945d':'#d7b885');
        for(let j=0;j<20;j++)for(let a=0;a<11;a++){
          plaza(x-.433+a*.087+(j%2)*.012,z-.449+j*.047,.083,.045,r(++i)>.5?'#fff8e426':'#8765421d');
        }
      }
      for(let j=0;j<2;j++)for(let a=0;a<2;a++){
        let dx=x-.5+(j?1:0)*a,dz=z-.5+(j?0:1)*a;
        lineas.set([dx,dz,j].join(),[dx,dz,dx+1-j,dz+j]);
      }
    }
    for(const [x,z,u,v] of lineas.values()){
      if(this.margen((x+u)/2,(z+v)/2)<.11)continue;
      ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(u,v);
      for(const [w,col] of [[.205,'#92683765'],[.155,'#e1c08d'],[.115,'#efd29c']]){
        ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke();
      }
      for(let j=0;j<95;j++)plaza(x+(u-x)*r(++i)+(v-z)*(r(++i)-.5)*.24,z+(v-z)*r(++i)+(u-x)*(r(++i)-.5)*.24,.006+r(++i)*.03,.019,r(++i)<.5?'#93704354':'#f9e6bb6f');
      if(this.margen(x,z)>.12&&this.margen(u,v)>.12)this.caminos.push([x,z,u,v]);
    }
    for(const {x,y:z,tipo} of this.s.mapa){
      if(tipo&&tipo!=='trigal')mancha(x,z,.63,.6,'#311708d9');
    }
    for(let j=0;j<51000;j++){
      const a=r(++i),b=r(++i);
      plaza(a*10-.5,b*10-.5,.015,.013,r(++i)>.5?'#63501b21':'#f9d89726');
    }
    if(!this.vias){
      const geo=new T.PlaneGeometry(12,12,240,240);
      geo.rotateX(-Math.PI/2);geo.translate(5,0,5);
      const v=geo.attributes.position;
      for(let a=0;a<v.count;a++)v.setY(a,this.altura(v.getX(a),v.getZ(a))+.006);
      geo.computeVertexNormals();
      const m=new T.MeshLambertMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
      this.vias=new T.Mesh(geo,m);this.vias.receiveShadow=true;this.vias.renderOrder=1;this.estatico.add(this.vias);
    }
    this.vias.material.map?.dispose();
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    this.vias.material.map=tex;
  }
  edificio(p,mini=false){
    const {x,y:z,tipo:k,nivel:n,id}=p,base=mini?0:this.altura(x,z)+.006;
    const esk=1+.09*(n-1);
    const estatua=(nombre,dx,dz,s,rot=0,dy=0,col)=>this.pieza(nombre,x+dx,base+dy,z+dz,s,rot,s*esk,s,col);
    const roca=(a,b,c,w,h,d,col,ang=0,t='caja')=>this.pieza(t,x+a,base+b,z+c,w,ang,h,d,col);
    const cip=(dx,dz,s=.04)=>estatua('cipres',dx,dz,s);
    const puesto=(dx,dz,ang=0,col='#a13229')=>estatua('prop_puesto_cart',dx,dz,.085,ang,0,col);
    const blanco='#fff0cc',ocre='#bc8651',rojo='#ad3e22';
    if(k==='agora'){
      roca(0,.026,0,.84,.05,.79,blanco);
      roca(0,.054,0,.79,.023,.73,blanco);
      estatua('grie_templo',0,-.07,.037,Math.PI/2,.055,'#176685');
      for(const i of [-1,1]){
        cip(.34*i,-.35,.052);
        roca(i*.32,.23,.32,.045,.36,.045,blanco,0,'redondo');
        roca(i*.32,.412,.32,.074,.035,.074,blanco);
        roca(i*.32,.452,.32,.036,.078,.036,ocre,0,'redondo');
      }
    }else if(k==='casa'){
      const casas=['grie_casa','grie_casa_b','grie_casa_c','grie_casa_d','grie_casa_e'];
      for(let j=0;j<3+(n>1?1:0);j++){
        let dx=j%2===0?-.205:.205,dz=j<2?-.21:.2;
        estatua(casas[(id+j)%5],dx,dz,.0295+(j===0?.0035:0),((j+id)%4)*Math.PI/2,0,j%2?'#b84825':'#22647a');
      }
      if(n===1){cip(.34,.227,.044);estatua('prop_pozo',.15,.22,.034)}
      cip(-.365,.04,.034);
    }else if(k==='templo'){
      for(let i=0;i<5;i++)roca(0,.023*i,0,.89-.025*i,.033,.92-.017*i,blanco);
      estatua('grie_templo',0,0,.037,0,.095);
      cip(-.354,-.31,.062);cip(.37,-.31,.052);cip(-.364,.247,.037);cip(.38,.247,.036);
    }else if(k==='puerto'){
      const [dx,dz]=mini?[0,1]:this.salidaPuerto(id);
      const ang=Math.atan2(dx,dz);
      estatua('puerto',dx*.14,dz*.14,.036,ang,mini?0:.012-base);
      for(let j=0;j<12;j++){
        const d=.32+j*.055;
        roca(dx*d-dz*.28,.016-base,dz*d+dx*.28,.189,.04,.052,'#a46b39',ang);
        if(j%4===0)roca(dx*d-dz*.18,.026-base,dz*d+dx*.18,.032,.26,.032,'#714726');
      }
      estatua('prop_cajas',dz*.2-dx*.32,-dx*.2-dz*.32,.055);
    }else if(k==='mercado'){
      estatua('mercado',-.016,-.05,.027,0,0,'#1f8091');
      puesto(-.26,.305,0,'#ac3920');puesto(.0,.31,0,'#ce8923');puesto(.25,.32,0,'#215978');
      cip(-.385,-.314);
    }else if(k==='trigal'){
      if(mini)roca(0,-.02,0,.88,.056,.8,'#dca335');
      estatua('granja',-.18,-.21,.021,Math.PI/2);
      for(let j=0;j<14;j++){
        let s=j*.061-.397;
        if(!mini&&this.estacion.value===3)continue;
        roca(s,.027,.207,.048,.064,.43,j%2?'#dca33b':'#e9b64b');
      }
      for(const m of [-1,1]){
        roca(m*.426,.061,.03,.021,.027,.81,ocre);
        for(let j=0;j<5;j++)roca(m*.426,.061,j*.2-.367,.024,.145,.024,ocre);
      }
      estatua('prop_paja',.27,-.23,.063);
    }else if(k==='olivar'){
      for(let a=-1;a<=1;a++)for(let j=-1;j<=1;j++){
        estatua('olivo',a*.288,j*.286,.026+this.azar(id+a+j)*.005,j*2.7+a);
      }
    }else if(k==='granero'){
      estatua('almacen',0,-.12,.039,Math.PI/2);estatua('prop_carreta',-.184,.3,.077);
      for(let j=0;j<3;j++)estatua('prop_sacos',.17+j*.087,.28,.058);
      cip(.397,.08);
    }else if(k==='taller'){
      estatua('aserradero',-.07,.014,.046,Math.PI/2);
      estatua('grie_casa_c',.195,-.16,.031);
      puesto(.255,.31,0,'#922f21');
      for(let j=0;j<4;j++)estatua('prop_vaso',-.34+.08*j,.35,.046);
    }else if(k==='cantera'){
      estatua('cantera',.018,0,.031,0);
      for(let j=0;j<5;j++)roca(-.2+.102*j,.06,.37,.09,.08,.105,'#f1deb1');
    }else if(k==='fuente'){
      for(const [y,w,h,col] of [[.015,.71,.045,blanco],[.06,.65,.065,'#ecc997'],[.097,.552,.018,'#39adbb'],[.14,.33,.13,blanco],[.26,.104,.21,blanco],[.36,.274,.06,'#faecc3'],[.42,.067,.1,ocre]])
        roca(0,y,0,w,h,w,col,0,'redondo');
      for(let i of [-1,1]){cip(i*.34,-.31,.049);estatua('olivo',i*.352,.3,.018)}
    }else if(k==='teatro'){
      roca(0,.03,.04,.84,.061,.84,blanco,0,'redondo');
      for(let j=-7;j<=7;j++){
        const a=j*.24;
        for(let t=0;t<5;t++){
          let l=.223+t*.052;
          roca(Math.sin(a)*l,.07+t*.024,-Math.cos(a)*l,.052+l*.14,.069+t*.032,.058,'#f4dbae',-a);
        }
      }
      roca(0,.152,.252,.58,.23,.085,rojo);roca(0,.281,.252,.65,.048,.12,blanco);
      for(let j=-2;j<=2;j++)roca(.123*j,.162,.304,.04,.192,.04,blanco,0,'redondo');
    }
    // Las leyes dejan una huella en las parcelas a las que se aplican.
    const rige=id=>!mini&&this.s.leyes.includes(id);
    if(k==='trigal'&&rige('acequias')){
      for(const lado of [-1,1]){
        roca(lado*.414,.06,0,.079,.072,.895,'#e6ce9f');
        roca(lado*.414,.1,0,.056,.011,.89,'#258ca6');
      }
      roca(0,.057,.414,.875,.062,.083,blanco);
      roca(0,.09,.414,.88,.015,.059,'#298fa1');
    }
    if(k==='casa'&&rige('deudas')&&n===1)estatua('grie_casa_b',.223,.235,.021,Math.PI/2);
    if(k==='casa'&&rige('tributo'))estatua('prop_vaso',-.34,.394,.071);
    if(k==='agora'&&rige('reparto')){
      puesto(0,.338,0,'#1f8091');
      for(const i of [-1,1])estatua('prop_sacos',.17*i,.35,.08);
    }
    if((k==='taller'||k==='cantera')&&rige('oficios')){
      estatua('prop_carreta',-.305,.25,.07,Math.PI/2);
      estatua('prop_cajas',.34,.12,.064);
    }
    if((k==='templo'||k==='teatro')&&rige('dionisias')||k==='agora'&&rige('liturgias')){
      for(const j of [-1,1]){
        roca(j*.37,.39,.33,.019,.78,.019,ocre);
        roca(j*.304,.68,.33,.13,.19,.012,k==='agora'?'#d69831':'#a83230');
        roca(j*.304,.615,.33,.13,.019,.014,'#ffcb71');
      }
    }
    if(n>1){
      roca(-.329,.346,.326,.018,.7,.018,ocre);
      for(let a=0;a<n-1;a++)roca(-.23,.65-a*.121,.326,.193,.094,.012,a?'#f4ae29':'#145880');
    }
  }
  salidaPuerto(id){
    const mar=i=>this.s.mapa[i]?.terreno==='mar';
    if(mar(id+10))return [0,1];
    if(mar(id-1))return [-1,0];
    return mar(id-10)?[0,-1]:[1,0];
  }
  prepararCiudad(){
    for(const ruta of this.rutas)ruta.im.geometry.dispose();
    for(const c of this.ciudad.children)c.traverse(n=>{if(n.isInstancedMesh)n.dispose()});
    this.ciudad.clear();this.lista();
    this.calzadas();
    for(const p of this.s.mapa){
      if(p.terreno==='mar')continue;
      if(p.tipo){this.edificio(p);continue}
      const r=i=>this.azar(p.id*327+i);
      const cantidad=p.terreno==='colina'?9:p.terreno==='fertil'?3:1+Math.floor(r(0)*6);
      for(let i=0;i<cantidad;i++){
        const dx=(r(i*6+1)-.5)*.79,dz=(r(i*6+2)-.5)*.8,x=p.x+dx,z=p.y+dz,y=this.altura(x,z);
        const j=r(i*6+3);
        if(y<.075)continue;
        if(p.terreno==='colina'&&j<.64){
          const w=.13+.33*r(i*6+4);
          this.pieza('piedra',x,y-.053,z,w,j*12,w*.9,w*1.35,['#baa481','#a59a80','#d1bc96'][i%3],j*3);
        }else if(j>.34||i===0){
          const k=j>.84?'cipres':j>.57?'olivo':'algarrobo';
          const s=(k==='cipres'?.057:.032)*(.47+.57*r(i*6+5));
          this.pieza(k,x,y-.009,z,s,j*65);
        }
      }
      if(p.terreno==='fertil'){
        for(let i=0;i<17;i++){
          const x=p.x+(r(i+60)-.5)*.86,z=p.y+(r(i+90)-.5)*.81;
          this.pieza('piedra',x,this.altura(x,z)+.024,z,.036,i,.04,.03,i%3?'#fff1a7':'#be6c36');
        }
      }
    }
    this.volcar(this.ciudad);
    this.puertos=this.s.mapa.filter(p=>p.tipo==='puerto');
    this.r.shadowMap.needsUpdate=true;
    this.habitantes();
  }
  habitantes(){
    const T=THREE;
    this.rutas=[];
    if(!this.caminos.length)return;
    for(const [k,col,cant] of [['ciudadana','#c74924',13],['ciudadana','#157b97',11],['sacerdote','#b28b26',9]]){
      const u=Recursos.getUnit(k);
      if(!u)continue;
      const n=Math.min(32,Math.ceil(cant*(this.s.poblacion/28)));
      const geo=Recursos.instancedGeometry(u,n),im=new T.InstancedMesh(geo,Recursos.unitMaterialReal(u,col),n);
      im.frustumCulled=false;this.ciudad.add(im);
      const senderos=[];
      for(let j=0;j<n;j++){
        const i=cant*11+j;
        const [x,z,u,v]=this.caminos[Math.floor(this.azar(i)*this.caminos.length)];
        senderos.push({x,z,u,v,f:this.azar(i+18)*13,vv:.093+this.azar(i+65)*.055,lado:(this.azar(i+48)-.5)*.084});
      }
      this.rutas.push({u,im,senderos});
    }
  }
  trafico(){
    const T=THREE;
    for(let i=0;i<6;i++){
      const barco=Recursos.staticMesh(i%2?'barco':'grie_nave',i===2?'#a44427':'#2d6d86');
      if(!barco)continue;
      const w=[.029,.026,.023,.021,.022,.031][i];
      barco.scale.setScalar(w);this.barcos.push(barco);this.sc.add(barco);
      const mancha=new T.Mesh(new T.CircleGeometry(1,28),
        new T.MeshBasicMaterial({color:'#002946',transparent:true,opacity:.37,depthWrite:false}));
      mancha.rotation.x=-Math.PI/2;
      mancha.scale.set(i%2?5:6,i%2?11:20,1);
      mancha.position.set(1.6,1.05,0);
      barco.add(mancha);
    }
    const alas=new T.BufferGeometry();
    alas.setAttribute('position',new T.Float32BufferAttribute([-.12,.04,.034,0,0,-.013,0,0,.026, .12,.04,.034,0,0,-.013,0,0,.026],3));
    this.aves=new T.InstancedMesh(alas,new T.MeshBasicMaterial({color:'#fffde6',side:T.DoubleSide}),9);
    this.aves.frustumCulled=false;this.sc.add(this.aves);
  }
  animar(t){
    const T=THREE,m=new T.Matrix4(),v=new T.Vector3();
    this.barcos.forEach((g,i)=>{
      const a=i*1.78;
      let x,z,rot;
      if(i===0){
        const p=this.puertos[0];
        g.visible=!!p;if(!p)return;
        const [dx,dz]=this.salidaPuerto(p.id);
        x=p.x+dx*1.52;z=p.y+dz*1.52;rot=Math.atan2(dx,dz)+1.4;
      }
      if(i===1){x=-.18;z=3.73;rot=.35}
      if(i===2){x=5.1+Math.sin(.033*t+1.5)*3.2;z=9.82+Math.cos(.033*t+1.5)*.48;rot=Math.atan2(3.2*Math.cos(.033*t+1.5),-.48*Math.sin(.033*t+1.5))}
      if(i===3){x=.77+Math.cos(t*.029)*.48;z=6.97+Math.sin(t*.029)*.25;rot=-1.24}
      if(i===4){x=-.85;z=1+Math.sin(t*.027)*4;rot=.12}
      if(i===5){
        g.visible=this.s.leyes.includes('cabotaje')&&!!this.puertos.length;
        if(!g.visible)return;
        x=1.39+Math.cos(t*.062)*.8;z=8.15+Math.sin(t*.062)*.42;rot=Math.atan2(-.8*Math.sin(t*.062),.42*Math.cos(t*.062));
      }
      g.position.set(x,-.015+.009*Math.sin(t*1.37+a),z);
      g.rotation.set(.013*Math.cos(t*1.46+a),rot,.038*Math.sin(t*.87+a),'YXZ');
    });
    this.rutas.forEach(({im,u,senderos})=>{
      const fr=im.geometry.attributes.aFrame;
      senderos.forEach(({x,z,u:xf,v:zf,f,vv,lado},i)=>{
        let a=(t*vv+f)%2,dir=a>1?-1:1;
        if(dir<0)a=2-a;
        const xx=x+(xf-x)*a+(zf-z)*lado,zz=z+(zf-z)*a+(xf-x)*lado;
        m.makeRotationY(Math.atan2((xf-x)*dir,(zf-z)*dir)).scale(v.setScalar(.032));
        m.setPosition(xx,this.altura(xx,zz)+.013,zz);im.setMatrixAt(i,m);
        fr.array[i]=Recursos.frameOf(u.clips.walk,t*(vv*8.6)+f);
      });
      fr.needsUpdate=im.instanceMatrix.needsUpdate=true;
    });
    for(let i=0;i<9;i++){
      const a=t*.128+i*.147+2.7*(i%2),rad=3.23+.46*(i%3);
      m.makeRotationY(-a).scale(v.set(.84,Math.sin(t*5+i)*.76+.27,1));
      m.setPosition(3+Math.cos(a)*rad,1.3+.134*i+.09*Math.sin(2*a),5.87+Math.sin(a)*rad);
      this.aves.setMatrixAt(i,m);
    }
    this.aves.instanceMatrix.needsUpdate=true;
  }
  miniaturas(){
    const T=THREE,sc=new T.Scene(),cam=new T.OrthographicCamera(-.73,.73,.583,-.55,.1,10);
    cam.position.set(1.7,1.96,2.52);cam.lookAt(0,.15,0);
    const d=new T.DirectionalLight('#fff0cb',2.45);d.position.set(-1.6,3,2);
    sc.add(d,new T.HemisphereLight('#fff7e2','#eed0ae',1.8));
    this.r.setClearColor(0,0);this.r.setSize(180,140,false);
    const f={};
    for(const k of Object.keys(Polis.edificios)){
      const g=new T.Group();sc.add(g);
      this.lista();this.edificio({x:0,y:0,tipo:k,id:43,nivel:1},true);this.volcar(g);
      this.r.render(sc,cam);
      f[k]=this.canvas.toDataURL('image/png');
      sc.remove(g);g.traverse(n=>{if(n.isInstancedMesh)n.dispose()});
    }
    this.r.setClearColor(0xacc6bf,1);
    return f;
  }
  bordeParcela(p,col,opacidad,relleno){
    const T=THREE,pts=[];
    for(const [u,v] of [[-.46,-.46],[.46,-.46],[.46,.46],[-.46,.46],[-.46,-.46]]){
      pts.push(new T.Vector3(p.x+u,Math.max(.063,this.altura(p.x+u,p.y+v)+.03),p.y+v));
    }
    const g=new T.Group();
    const l=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:col,depthTest:false,transparent:true,opacity:opacidad,depthWrite:false}));
    l.renderOrder=5;g.add(l);
    if(relleno){
      const geo=new T.BufferGeometry().setFromPoints(pts.slice(0,4));
      geo.setIndex([0,2,1,0,3,2]);
      const bg=new T.Mesh(geo,new T.MeshBasicMaterial({color:col,opacity:relleno,transparent:true,depthTest:false,depthWrite:false}));
      bg.renderOrder=4;g.add(bg);
    }
    return g;
  }
  limpiarGuias(g){
    if(!g)return;
    g.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material)n.material.dispose()});
    g.removeFromParent();
  }
  marcar(id,tipo,validos,plano){
    this.elegido=id;this.tipo=tipo;this.validos=validos;
    for(const g of [...this.guias.children])this.limpiarGuias(g);
    this.resalte=null;
    for(const p of this.s.mapa){
      if(p.terreno==='mar')continue;
      const elegido=id===p.id;
      if(elegido)this.guias.add(this.bordeParcela(p,'#ffec9c',1,.29));
      else if(tipo&&!p.tipo)this.guias.add(this.bordeParcela(p,validos.has(p.id)?'#9effcd':'#ff9673',.93,validos.has(p.id)?.24:.16));
      else if(plano)this.guias.add(this.bordeParcela(p,{centro:'#fcede0',puerto:'#69dbff',altura:'#ffc273',campo:'#b7f694'}[p.barrio],.88,.18));
    }
    this.sucio=true;
  }
  resaltar(id){
    if(this.sobre===id&&this.resalte)return;
    this.limpiarGuias(this.resalte);this.resalte=null;
    this.sobre=id;
    if(id!==null&&this.s&&this.s.mapa[id].terreno!=='mar'){
      this.resalte=this.bordeParcela(this.s.mapa[id],this.tipo&&!this.validos.has(id)?'#ff9866':'#fff1b7',1,.19);
      this.guias.add(this.resalte);
    }
    this.sucio=true;
  }
  encuadrar(id,acercar=false){
    const p=this.s.mapa[id];
    this.obj.set(p.x,.17,p.y);
    if(acercar)this.escala=Math.max(this.escala,1.65);
    this.sucio=true;
  }
  refrescar(s){
    this.s=s;this.estacion.value=(s.turno-1)%4;
    this.luz.color.set(['#fff1cf','#ffeabf','#ffdbb0','#eceefd'][this.estacion.value]);
    this.prepararCiudad();this.sucio=true;
  }
  reiniciar(s){
    this.s=s;
    for(const c of this.estatico.children){
      if(c.isMesh&&!c.isInstancedMesh){c.geometry.dispose();c.material.dispose()}
      c.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
    }
    this.vias.material.map.dispose();this.vias=null;this.ruido.dispose();
    this.estatico.clear();this.relieve();this.flora();this.comando('centro');
    this.refrescar(s);
  }
  async iniciar(s){
    const T=THREE;
    this.s=s;
    // Espera también a las texturas de uso diferido antes de hacer el catálogo.
    await Recursos.iniciar();
    let listo;
    const esperar=new Promise(res=>listo=res);
    T.DefaultLoadingManager.onLoad=listo;
    this.relieve();this.flora();this.refrescar(s);this.trafico();
    await esperar;
    T.DefaultLoadingManager.onLoad=undefined;
    this.fotos=this.miniaturas();
    this.medir();
    new ResizeObserver(()=>this.medir()).observe(this.canvas);
    this.arrancar();
    return this.fotos;
  }
  medir(){
    this.w=this.canvas.clientWidth;this.h=this.canvas.clientHeight;
    if(!this.w||!this.h)return;
    this.r.setPixelRatio(Math.min(window.devicePixelRatio,1.65,Math.sqrt(3000000/(this.w*this.h))));
    this.r.setSize(this.w,this.h,false);
    this.sucio=true;
  }
  camara(){
    const a=this.angulo,h=this.h,w=this.w;
    const alto=Math.max(6.6,Math.min(11.9,12.95*h/w))/this.zoom;
    const ancho=alto*w/h;
    this.unidad=ancho/w;
    const t=this.centro;
    const px=this.panel?Math.min(w*.32,370)/2:0,py=this.panel&&w<750?h*.12:0;
    const dx=w>=750?px*this.unidad:0,dy=py*this.unidad;
    Object.assign(this.cam,{left:-ancho/2+dx,right:ancho/2+dx,top:alto/2-dy,bottom:-alto/2-dy});
    this.cam.position.set(t.x+Math.sin(a)*14,t.y+11.6,t.z+Math.cos(a)*14);
    this.cam.lookAt(t);this.cam.updateProjectionMatrix();this.cam.updateMatrixWorld();
  }
  pantalla(id,alto=0){
    const {x,y:z}=this.s.mapa[id];
    const v=new THREE.Vector3(x,this.altura(x,z)+alto,z).project(this.cam);
    return [(v.x+1)*this.w/2,(1-v.y)*this.h/2];
  }
  parcela(x,y){
    if(!this.tierra)return null;
    const T=THREE,b=this.canvas.getBoundingClientRect();
    const r=new T.Raycaster();
    r.setFromCamera(new T.Vector2((x-b.left)/b.width*2-1,1-(y-b.top)/b.height*2),this.cam);
    const v=new T.Vector3(),plano=new T.Plane(new T.Vector3(0,1,0),-.18);
    for(let n=0;n<3;n++){
      r.ray.intersectPlane(plano,v);
      plano.constant=-Math.max(0,this.altura(v.x,v.z));
    }
    const i=Math.round(v.x),j=Math.round(v.z);
    if(i<0||i>9||j<0||j>9||this.s.mapa[i+j*10].terreno==='mar')return null;
    return i+j*10;
  }
  mover(dx,dy){
    const a=this.angulo,u=this.unidad||.01;
    this.obj.x=Math.max(-.5,Math.min(10,this.obj.x+u*(dx*Math.cos(a)+dy*Math.sin(a)*1.57)));
    this.obj.z=Math.max(-.5,Math.min(9,this.obj.z+u*(-dx*Math.sin(a)+dy*Math.cos(a)*1.57)));
    this.sucio=true;
  }
  comando(k){
    if(k==='mas'||k==='menos')this.escala=Math.min(4.5,Math.max(.64,this.escala*(k==='mas'?1.23:.81)));
    if(k==='izq'||k==='der')this.rot+=(k==='izq'?-1:1)*Math.PI/4;
    if(k==='centro'){this.escala=1;this.rot=.54;this.obj.set(4.65,.17,4.12)}
    this.sucio=true;
  }
  enlazar(){
    const c=this.canvas,punteros=new Map();let inicio=null,dist=0;
    const longitud=()=>{const [a,b]=punteros.values();return Math.hypot(a.x-b.x,a.y-b.y)};
    const limpiar=()=>{this.resaltar(null);this.apuntar(null)};
    c.oncontextmenu=e=>e.preventDefault();
    c.onwheel=e=>{e.preventDefault();this.comando(e.deltaY<0?'mas':'menos')};
    c.onpointerdown=e=>{
      c.setPointerCapture(e.pointerId);
      punteros.set(e.pointerId,{x:e.clientX,y:e.clientY});
      inicio=punteros.size===1?[e.clientX,e.clientY]:null;
      if(punteros.size===2)dist=longitud();
      limpiar();
    };
    c.onpointermove=e=>{
      const x=e.clientX,y=e.clientY;
      if(!punteros.has(e.pointerId)){
        if(e.pointerType==='touch')return;
        const id=this.parcela(x,y);
        this.resaltar(id);this.apuntar(id,x,y);
        return;
      }
      const a=punteros.get(e.pointerId);
      punteros.set(e.pointerId,{x,y});
      if(punteros.size===2){
        const d=longitud();this.escala=Math.min(4.5,Math.max(.64,this.escala*d/Math.max(1,dist)));dist=d;
      }else if(!inicio||Math.hypot(x-inicio[0],y-inicio[1])>5){
        inicio=null;
        if(e.buttons===2)this.rot-=(x-a.x)/140;
        else this.mover(a.x-x,a.y-y);
      }
    };
    c.onpointerup=e=>{
      punteros.delete(e.pointerId);
      if(inicio&&e.button===0)this.sel(this.parcela(e.clientX,e.clientY));
      inicio=null;
    };
    c.onpointercancel=e=>{punteros.delete(e.pointerId);inicio=null};
    c.onpointerleave=limpiar;
  }
  arrancar(){
    let ultimo=0;
    const frame=ms=>{
      requestAnimationFrame(frame);
      if(document.hidden||(!this.sucio&&document.querySelector('dialog[open]')))return;
      const mov=this.centro.distanceTo(this.obj)>.002||Math.abs(this.angulo-this.rot)>.001||Math.abs(this.zoom-this.escala)>.001;
      if(!this.sucio&&!mov&&((ms-ultimo)<46||this.reducido))return;
      const dt=Math.max(.001,Math.min(.1,(ms-ultimo)*.001));ultimo=ms;
      const f=this.reducido?1:1-Math.exp(-dt*13);
      this.centro.lerp(this.obj,f);this.angulo+=(this.rot-this.angulo)*f;this.zoom+=(this.escala-this.zoom)*f;
      if(!this.reducido)this.tiempo+=dt;
      this.t.value=this.tiempo;
      this.camara();
      this.animar(this.tiempo);
      this.r.render(this.sc,this.cam);
      if(this.posicionar)this.posicionar();
      this.sucio=false;
    };
    frame(performance.now());
  }
}
