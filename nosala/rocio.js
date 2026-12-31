// Golpes de agua que saltan y caen: la proa que se clava, la mar que rompe en unas rocas. Todos en un solo dibujo; cada gota se calcula en la tarjeta.
import * as T from 'three';
export const rocio=(M,U,{N=32,q=140}={})=>{const A=Array.from({length:N},()=>new T.Vector4(0,-99,0,-99)),B=Array.from({length:N},()=>new T.Vector4(0,0,0,1)),L=new Array(N).fill(1);let i=0;
 const g=new T.BufferGeometry(),n=N*q,z=new Float32Array(n*4);let s=9173;for(let k=0;k<n*4;k++){s=(s*16807)%2147483647;z[k]=s/2147483647}g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('aZ',new T.InstancedBufferAttribute(z,4));
 const o=new T.InstancedMesh(g,M.pinta({ra4:{value:A},rb4:{value:B},an4:{value:L}},`uniform vec4 ra4[${N}],rb4[${N}];uniform float an4[${N}];attribute vec4 aZ;varying vec2 u;varying vec4 vC;varying float z,ed,ti_;void main(){int i=gl_InstanceID%${N};vec4 o=ra4[i],f=rb4[i];float k=f.w,T_=t-o.w-aZ.x*.22,D=(.65+.58*aZ.y)*mix(.8,1.18,min(1.,k));u=position.xy;z=aZ.w*7.;if(T_<0.||T_>D||k<.01){gl_Position=vec4(0.,0.,2.,0.);return;}float a=aZ.z*6.283,rp=fract(aZ.z*13.7);
 // tres clases sin confeti: 0 = gota fina y transparente de tamaño muy variado (58%), 1 = jirón de agua roto (22%), 2 = velo de agua pulverizada (20%)
 ti_=rp<.58?0.:rp<.80?1.:2.;
 float sz=aZ.y*aZ.y*aZ.y;
 vec3 v=f.xyz*(ti_>1.5?.34+.42*aZ.w:.42+.78*aZ.w)+vec3(cos(a),.36*sin(a*3.),sin(a))*1.15*k*(.20+aZ.y);v.y*=.55+.65*fract(aZ.w*7.3);
 vec3 la=normalize(vec3(f.z,0.,-f.x)+vec3(1e-4,0.,0.));
 float grav=ti_>1.5?-2.6:-5.2,wind=ti_>1.5?1.45:.65;
 vec3 q=o.xyz+la*(fract(aZ.x*5.7)-.5)*an4[i]+v*T_+vec3(VI.x*wind,grav,VI.y*wind)*T_*T_,ve=v+vec3(0.,grav*2.,0.)*T_;
 float e=T_/D,l=distance(q,cameraPosition);
 float s=ti_<.5?(.006+.024*sz):ti_<1.5?(.020+.038*aZ.y+.028*T_):(.16+.28*aZ.y+.34*T_);
 s=max(s*sqrt(k),l*(ti_<.5?.0008:.0014));
 ed=ti_<.5?-1.:e;
 vec3 Vv=normalize(cameraPosition-q),li=luz(q,vec3(0.,1.,0.),1.)*1.15+vec3(.048,.092,.108)+brillo(q,normalize(vec3(0.,1.,0.)+Vv*.35),Vv,48.)*.35;
 vec3 tint=ti_<.5?vec3(.50,.63,.69):ti_<1.5?vec3(.58,.68,.73):vec3(.54,.66,.72);
 float alBase=ti_<.5?(.30+.34*fract(aZ.y*17.3)):ti_<1.5?(.32+.24*aZ.w):(.13+.11*aZ.w);
 float fade=smoothstep(0.,ti_>1.5?.22:.06,e)*smoothstep(1.,ti_>1.5?.32:.62,e);
 vC=vec4(aire(tint*li*(.72+.40*fract(aZ.y*11.3)),q),alBase*fade*smoothstep(.65,1.8,l));
 vec4 c=viewMatrix*vec4(q,1.);vec2 vp=(viewMatrix*vec4(ve,0.)).xy;float vl=length(vp);vp=vl>.01?vp/vl:vec2(0.,1.);
 float la_=ti_<.5?(1.0+.18*min(vl,4.)):ti_<1.5?(1.22+.12*min(vl,4.)):1.08;
 float an_=ti_<.5?.72:ti_<1.5?.68:1.18;
 c.xy+=vp*position.y*s*la_+vec2(vp.y,-vp.x)*position.x*s*an_;gl_Position=projectionMatrix*c;}`,
 `varying vec2 u;varying vec4 vC;varying float z,ed,ti_;void main(){float r=length(u),a;
 if(ti_<.5){a=smoothstep(1.,.18,r);a=a*a;}
 else if(ti_<1.5){float n=texture2D(tL,u*vec2(.55,.28)+z).r*.48+texture2D(tL,u*vec2(1.8,.90)+z*1.7).g*.52;a=smoothstep(.05,.18,(1.-r)*.78+(n-.52)*2.4-ed*.72);}
 else{float n=texture2D(tL,u*.45+z).r*.55+texture2D(tL,u*1.15+z*1.9).g*.45;a=smoothstep(1.,.08,r)*smoothstep(.26,.78,n+(1.-r)*.35);}
 a*=vC.a;if(a<.015)discard;gl_FragColor=vec4(vC.rgb,a);`,{transparent:true,depthWrite:false}),1);o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(16),16);o.count=n;o.frustumCulled=false;o.renderOrder=5;M.e.add(o);
 return{o,/** sale de p con velocidad v; k = tamaño; an = metros a lo ancho; antes = segundos que ya lleva */salta(p,v,k=1,an=1.5,antes=0){A[i].set(p.x,p.y,p.z,M.W.t.value-antes);B[i].set(v[0],v[1],v[2],k);L[i]=an;i=(i+1)%N},limpia(){for(const a of A)a.w=-99}}};
