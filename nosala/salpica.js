// Salpicaduras: láminas de agua que se doblan y caen + gotas estiradas traslúcidas (sin bolitas blancas ni humo).
import * as T from 'three';
const {sin,cos,min,max,random:R}=Math;
/** Con {polvo:true} es tierra seca en vez de agua: y, la altura del suelo. s = salpica(M); s.rompe(x,z,{fuerza,ancho,largo,giro,y}) lanza una; s.pon(dt) cada cuadro */
export function salpica(M,{gotas=3600,mar=0,polvo=false,/** grueso de la gota, en metros */gota=.019}={}){
 // ---- 1) Gotas estiradas y jirones finos de spray en un solo InstancedMesh (mismo coste de pasadas que Points) ----
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));
 g.setIndex([0,1,2,1,3,2]);
 const P=new Float32Array(gotas*3),V=new Float32Array(gotas*3),N=new Float32Array(gotas*3).fill(-99);
 const bP=new T.InstancedBufferAttribute(P,3).setUsage(T.DynamicDrawUsage),bV=new T.InstancedBufferAttribute(V,3).setUsage(T.DynamicDrawUsage),bN=new T.InstancedBufferAttribute(N,3).setUsage(T.DynamicDrawUsage);
 g.setAttribute('aP',bP);g.setAttribute('aV',bV);g.setAttribute('aN',bN);
 const u={t:{value:0},alto:{value:700},luz:{value:new T.Color(.955,.945,.92)},mar:{value:polvo?-1e3:mar},op:{value:polvo?.30:1},pol:{value:polvo?1:0}};
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,toneMapped:false,side:2,
  vertexShader:`attribute vec3 aP,aV,aN;uniform float t,mar,pol;varying vec2 vU;varying float vA,vK,vSd;void main(){
   float e=t-aN.x,dur=max(aN.y,.01),v=e/dur,ni=aN.z;vU=position.xy;vK=ni;vSd=fract(aN.x*137.3+aP.x*19.1+aP.z*23.7);
   if(e<0.||v>1.||aN.x<-50.){gl_Position=vec4(0.,0.,2.,0.);vA=0.;return;}
   float drag=mix(.45,1.85,ni),grav=mix(9.8,4.2,ni);
   vec3 p=aP+aV*(1.-exp(-e*drag))/drag+vec3(0.,-.5*grav*e*e,0.);
   vec3 vel=aV*exp(-e*drag)+vec3(0.,-grav*e,0.);
   vA=smoothstep(0.,.045,e)*(1.-v*v)*smoothstep(mar-.10,mar+.025,p.y);
   if(vA<.005){gl_Position=vec4(0.,0.,2.,0.);return;}
   vec4 q=modelViewMatrix*vec4(p,1.);
   vec2 sv=(modelViewMatrix*vec4(vel,0.)).xy;float sl=length(sv);vec2 dir=sl>.01?sv/sl:vec2(0.,1.),lat=vec2(dir.y,-dir.x);
   // gotas muy variadas y estiradas en la dirección del vuelo (nunca bolitas redondas ni nubes de humo)
   float var=.45+1.15*vSd*vSd;
   float rW=pol>.5?mix(.09,.28,v)*var:mix(${(gota*.68).toFixed(4)}*var,${(gota*5.8).toFixed(4)}*(.45+.95*v),ni);
   float est=pol>.5?1.15:mix(1.75+min(3.8,sl*.72),1.55+min(1.6,sl*.35),ni);
   q.xy+=dir*position.y*rW*est+lat*position.x*rW;
   gl_Position=projectionMatrix*q;}`,
  fragmentShader:`uniform vec3 luz;uniform float op,pol;varying vec2 vU;varying float vA,vK,vSd;
   float h2(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x);}
   float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
   void main(){if(vA<.005)discard;
   float r=length(vU);if(r>1.)discard;
   float agua=step(.5,luz.b)*(1.-pol);
   if(pol>.5){float a=pow(max(0.,1.-r),1.7)*vA*op;if(a<.01)discard;gl_FragColor=vec4(luz,a);return;}
   if(vK<.5){
    // gota o hilo estirado de agua: cabeza más gruesa delante, cola fina atrás, cuerpo traslúcido con brillo solar
    float x=vU.x/(1.-.28*vU.y),d=length(vec2(x,vU.y));if(d>1.)discard;
    float cuerpo=smoothstep(1.,.22,d);
    float brillo=smoothstep(.58,.08,length(vU-vec2(-.16,.24)));
    vec3 col=mix(luz,mix(vec3(.24,.52,.50),luz,.42+.58*brillo),agua);
    float al=cuerpo*vA*op*mix(.88,mix(.34,.74,brillo),agua);
    if(al<.015)discard;gl_FragColor=vec4(col,al);
   }else{
    // jirón roto de agua pulverizada (traslúcido y desgarrado, nunca nube opaca de humo)
    float n=vn(vU*3.8+vec2(vSd*9.1,vSd*17.3))*.6+vn(vU*8.5-vec2(vSd*13.7,vSd*5.3))*.4;
    float forma=smoothstep(.96,.18,r+(n-.46)*.95)*smoothstep(.32,.72,n);
    vec3 col=mix(luz,mix(vec3(.38,.60,.59),luz,.55+.35*n),agua);
    float al=forma*vA*op*mix(.40,.28,agua);
    if(al<.012)discard;gl_FragColor=vec4(col,al);
   }}`});
 const o=new T.InstancedMesh(g,m,1);
 o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(16),16);
 o.count=gotas;o.frustumCulled=false;o.renderOrder=20;M.e.add(o);

 // ---- 2) Láminas curvas de agua que suben, se doblan y caen rasgándose (solo agua, +1 pasada total) ----
 const conLam=!polvo&&gota>.008;
 let oL=null,aLO,aLD,aLK,bLO,bLD,bLK,iL=0;
 const NL=12;
 if(conLam){
  const nx=10,ny=5,LP=[],LI=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)LP.push(i/nx,j/ny,0);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;LI.push(a,b,a+1,b,b+1,a+1)}
  const gL=new T.BufferGeometry();gL.setAttribute('position',new T.Float32BufferAttribute(LP,3));gL.setIndex(LI);
  aLO=new Float32Array(NL*4);aLD=new Float32Array(NL*4);aLK=new Float32Array(NL*4);
  for(let k=0;k<NL;k++)aLO[k*4+3]=-99;
  bLO=new T.InstancedBufferAttribute(aLO,4).setUsage(T.DynamicDrawUsage);
  bLD=new T.InstancedBufferAttribute(aLD,4).setUsage(T.DynamicDrawUsage);
  bLK=new T.InstancedBufferAttribute(aLK,4).setUsage(T.DynamicDrawUsage);
  gL.setAttribute('aO',bLO);gL.setAttribute('aD',bLD);gL.setAttribute('aK',bLK);
  const mL=new T.ShaderMaterial({uniforms:{t:u.t,luz:u.luz,mar:u.mar},transparent:true,depthWrite:false,side:2,toneMapped:false,
   vertexShader:`attribute vec4 aO,aD,aK;uniform float t,mar;varying vec3 vU;varying float vEd,vSd,vNy;void main(){
    float e=t-aO.w,dur=max(aK.y,.01);vEd=e/dur;vSd=aK.w;
    if(e<0.||vEd>1.||aO.w<-50.){gl_Position=vec4(0.,0.,2.,0.);vU=vec3(0.);vNy=1.;return;}
    float ux=position.x,uy=position.y,ar=sin(ux*3.14159);
    // arco de lámina líquida que sale hacia fuera, se dobla con la gravedad y cae
    float ta=max(0.,e-(1.-uy)*.13);
    float vy=aK.x*(.62+.48*ar),vr=aD.z*(.55+.55*ar);
    float dist=vr*ta,alt=vy*ta-4.9*ta*ta;
    float ang=(ux-.5)*aD.w;float ca=cos(ang),sa=sin(ang);
    vec2 f_=vec2(aD.x*ca-aD.y*sa,aD.x*sa+aD.y*ca);
    float labio=sin(uy*3.14159)*aK.z*(.4+.6*vEd);
    vec3 w=vec3(aO.x+f_.x*(dist+labio),max(mar-.06,aO.y+alt),aO.z+f_.y*(dist+labio));
    vU=vec3(ux,uy,ta);vNy=clamp(.35+.65*(vy-9.8*ta)/max(vy,.5),0.,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`uniform vec3 luz;varying vec3 vU;varying float vEd,vSd,vNy;
    float h2(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    void main(){if(vEd<0.||vEd>1.)discard;
     vec2 uv=vec2(vU.x*4.2+vSd*7.1,vU.y*2.4-vEd*1.8);
     float n1=vn(uv),n2=vn(uv*2.7+vec2(n1*.6,vSd*3.1)),n=n1*.48+n2*.52;
     float bordeL=smoothstep(0.,.18,vU.x+(n-.5)*.22)*smoothstep(1.,.82,vU.x+(n-.5)*.22);
     float bordeA=smoothstep(1.,.48,vU.y+(n-.46)*.62)*smoothstep(0.,.12,vU.y+.04);
     float rasga=smoothstep(mix(.12,.74,vEd)+.24*vU.y,mix(.24,.86,vEd)+.24*vU.y,n);
     float al=bordeL*bordeA*rasga*smoothstep(0.,.08,vEd)*smoothstep(1.,.55,vEd);
     if(al<.03)discard;
     float esp=clamp(smoothstep(.38,.90,vU.y+(n-.46)*.45)*.86+smoothstep(.54,.76,n2)*.60,0.,1.);
     vec3 cuerpo=mix(vec3(.16,.48,.47),vec3(.38,.70,.68),vNy*.60+.40*n1);
     vec3 col=mix(cuerpo,luz*(.90+.15*n2),esp);
     gl_FragColor=vec4(col,al*mix(.44,.76,esp));}`});
  oL=new T.InstancedMesh(gL,mL,1);
  oL.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(16),16);
  oL.count=NL;oL.frustumCulled=false;oL.renderOrder=19;M.e.add(oL);
 }

 let i=0,t=0;
 return{o,oL,u,
  rompe(x,z,{fuerza=1,ancho=.35,largo=.5,giro=0,y=mar,n=700,/** cuánta es bruma/spray y no gotas */bruma=.34}={}){
   const s=sin(giro),c=cos(giro);
   // gotas estiradas + spray roto
   for(let k=0;k<n;k++,i=(i+1)%gotas){
    const w=R()*6.283,bx=cos(w)*ancho*(.65+.55*R()),bz=sin(w)*largo*(.65+.55*R());
    const ni=polvo||R()<bruma*.62?.68+.32*R():.02;
    const h=(.9+3.6*R()*R())*fuerza,f=(.40+1.25*R())*fuerza*(polvo?.42:1),dx=cos(w)*f,dz=sin(w)*f;
    P[i*3]=x+bx*c+bz*s;P[i*3+1]=y+.02;P[i*3+2]=z-bx*s+bz*c;
    V[i*3]=dx*c+dz*s;V[i*3+1]=h*(ni>.5?.58:1);V[i*3+2]=-dx*s+dz*c;
    N[i*3]=t+R()*.14;N[i*3+1]=polvo?.8+1.1*R():ni>.5?.42+.40*R():.44+.62*R()*min(1.3,fuerza);N[i*3+2]=ni;
   }
   bP.needsUpdate=bV.needsUpdate=bN.needsUpdate=true;
   // láminas líquidas que se doblan y caen al romper el agua
   if(conLam&&fuerza>=.18&&n>=18){
    const nL=fuerza>.7?3:fuerza>.38?2:1;
    for(let q=0;q<nL;q++){
     const k=(iL++)%NL,j=k*4,a=giro+(q-(nL-1)*.5)*1.45+(R()-.5)*1.2,dx=sin(a),dz=cos(a);
     aLO[j]=x+dx*(.08+ancho*.35);aLO[j+1]=y+.01;aLO[j+2]=z+dz*(.08+largo*.25);aLO[j+3]=t+q*.035;
     aLD[j]=dx;aLD[j+1]=dz;aLD[j+2]=(.65+.95*R())*min(1.5,fuerza);aLD[j+3]=1.05+.75*R();
     aLK[j]=(1.65+1.75*R())*min(1.4,fuerza);aLK[j+1]=.42+.32*min(1.3,fuerza);aLK[j+2]=.12+.14*min(1.2,fuerza);aLK[j+3]=R();
    }
    bLO.needsUpdate=bLD.needsUpdate=bLK.needsUpdate=true;
   }
  },
  pon(dt){t+=dt;u.t.value=t;u.alto.value=M.r.domElement.height;if(polvo)u.luz.value.setRGB(...(M.noche?[.09,.10,.12]:[.80,.66,.47]));else if(M.noche)u.luz.value.setRGB(.10,.13,.18)}}
}
