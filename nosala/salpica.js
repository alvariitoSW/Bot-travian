// Salpicaduras: agua blanca y rota en gotas finas desiguales y jirones ligeros de espuma sobre Points (0 triángulos extra, mismo coste o menor que hoy, sin vidrio turquesa ni bolitas iguales).
import * as T from 'three';
const {sin,cos,min,max,random:R}=Math;
/** Con {polvo:true} es tierra seca en vez de agua: y, la altura del suelo. s = salpica(M); s.rompe(x,z,{fuerza,ancho,largo,giro,y}) lanza una; s.pon(dt) cada cuadro */
export function salpica(M,{gotas=3600,mar=0,polvo=false,/** grueso de la gota, en metros */gota=.019}={}){
 const g=new T.BufferGeometry(),P=new Float32Array(gotas*3),V=new Float32Array(gotas*3),N=new Float32Array(gotas*3).fill(-99);
 const a=(n,x,k)=>g.setAttribute(n,new T.BufferAttribute(x,k).setUsage(T.DynamicDrawUsage));
 a('position',P,3);a('vel',V,3);a('nace',N,3);
 const u={t:{value:0},alto:{value:700},luz:{value:new T.Color(.955,.945,.92)},mar:{value:polvo?-1e3:mar},op:{value:polvo?.30:1},pol:{value:polvo?1:0}};
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,toneMapped:false,
  vertexShader:`attribute vec3 vel,nace;uniform float t,alto,mar,pol;varying float vA,vN,vSd;varying vec3 vD;void main(){
   float e=t-nace.x,v=e/max(nace.y,.01);vN=nace.z;vSd=fract(nace.x*917.3+position.x*19.1+position.z*23.7);
   if(e<0.||v>1.||nace.x<-50.){gl_Position=vec4(0.,0.,2.,1.);gl_PointSize=0.;vA=0.;vD=vec3(0.,1.,1.);return;}
   float drag=max(nace.z*1.3,.01);
   vec3 p=position+vel*(1.-exp(-e*drag))/drag+vec3(0.,-4.9*e*e*(1.-.55*nace.z),0.);
   vA=smoothstep(0.,.05,e)*(1.-v*v)*smoothstep(mar-.12,mar+.02,p.y)*mix(.92,.54,nace.z);
   vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;
   float sz=pol>.5?.46*(.45+v):mix(${gota}*(.42+1.25*vSd*vSd),.42*(.42+.92*v)*(.68+.62*vSd),nace.z);
   gl_PointSize=vA<=.005?0.:sz*alto*projectionMatrix[1][1]*.5/-q.z;
   vec3 w=vel*exp(-e*drag)+vec3(0.,-9.8*e*(1.-.55*nace.z),0.);
   vec2 s=(modelViewMatrix*vec4(w,0.)).xy;float l=length(s),k=nace.z>.5?(pol>.5?1.:1.25+min(.75,l*.22)):1.35+min(2.2,l*.55);
   vD=vec3(l>1e-3?s/l:vec2(0.,1.),k);gl_PointSize*=k;}`,
  fragmentShader:`uniform vec3 luz;uniform float op,pol;varying float vA,vN,vSd;varying vec3 vD;void main(){
   vec2 c_=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y);
   float al=dot(c_,vD.xy),la=c_.x*vD.y-c_.y*vD.x;
   if(pol>.5){float d=length(vec2(al,la*vD.z))*2.,a=pow(max(0.,1.-d),1.6);if(a*vA<.01)discard;gl_FragColor=vec4(luz,a*vA*op);return;}
   if(vN<.5){
    // gota o hilo estirado de agua blanca (o sangre): cabeza delante, cola afinada atrás, sin bolitas uniformes
    float laT=la*vD.z/(1.-.30*clamp(al*2.,-.8,.8));
    float d=length(vec2(al*2.,laT*2.));
    float a=smoothstep(1.,.26,d);if(a*vA<.012)discard;
    gl_FragColor=vec4(luz*(.95+.07*smoothstep(.6,.0,d)),a*vA*op);
   }else{
    // jirón blanco y roto de spray/espuma (sin tinte turquesa y sin nubes redondas)
    vec2 u=vec2(al,la*vD.z)*2.;float r=length(u);if(r>1.)discard;
    float ph=vSd*6.283,w=.5+.28*sin(u.x*6.2+ph+u.y*3.1)+.22*cos(u.y*7.4-ph*1.7-u.x*3.9);
    float a=smoothstep(.98,.16,r+(w-.48)*.55)*smoothstep(.24,.66,w);
    if(a*vA<.012)discard;
    gl_FragColor=vec4(luz*(.91+.11*w),a*vA*op);
   }}`});
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=20;o.visible=false;M.e.add(o);
 let i=0,t=0,tFin=-1;
 return{o,u,
  rompe(x,z,{fuerza=1,ancho=.35,largo=.5,giro=0,y=mar,n=700,/** cuánta es bruma y no gotas */bruma=.34}={}){
   const s=sin(giro),c=cos(giro);let fin=tFin;
   for(let k=0;k<n;k++,i=(i+1)%gotas){
    const w=R()*6.283,bx=cos(w)*ancho*(.7+.5*R()),bz=sin(w)*largo*(.7+.5*R()),ni=polvo||R()<bruma?.75+.25*R():.02;
    const h=(1.0+3.9*R()*R())*fuerza,f=(.35+1.1*R())*fuerza*(polvo?.42:1),dx=cos(w)*f,dz=sin(w)*f;
    const t0=t+R()*.16,dur=polvo?.8+1.1*R():ni>.5?.55+.5*R():.5+.7*R()*min(1.4,fuerza);
    P[i*3]=x+bx*c+bz*s;P[i*3+1]=y+.02;P[i*3+2]=z-bx*s+bz*c;
    V[i*3]=dx*c+dz*s;V[i*3+1]=h*(ni>.5?.62:1);V[i*3+2]=-dx*s+dz*c;
    N[i*3]=t0;N[i*3+1]=dur;N[i*3+2]=ni;
    if(t0+dur>fin)fin=t0+dur;
   }
   tFin=fin;o.visible=true;
   for(const k in g.attributes)g.attributes[k].needsUpdate=true;
  },
  pon(dt){t+=dt;u.t.value=t;u.alto.value=M.r.domElement.height;if(o.visible&&t>tFin+.1)o.visible=false;if(polvo)u.luz.value.setRGB(...(M.noche?[.09,.10,.12]:[.80,.66,.47]));else if(M.noche)u.luz.value.setRGB(.10,.13,.18)}}
}
