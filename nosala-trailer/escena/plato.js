// El plató: dibuja la escena en alto rango y la revela como cine (halo, rayos, foco, niebla baja, color, grano, párpados).
import * as T from 'three';import {REV} from './horas.js';
const V=T.Vector3;
export function plato(M,W,H,{mues=4}={}){const{r,e,cam,U}=M;M.mide(W,H);r.toneMapping=T.NoToneMapping;
 const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};
 const rtA=new T.WebGLRenderTarget(W,H,{...o,depthBuffer:true,stencilBuffer:false,samples:mues});rtA.depthTexture=new T.DepthTexture(W,H,T.FloatType);
 const rt=(w,h)=>new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),o);const B=[],S=[];for(let i=1;i<=6;i++){B.push(rt(W/2**i,H/2**i));S.push(rt(W/2**i,H/2**i))}const rG=rt(W/4,H/4),rG2=rt(W/4,H/4),rF=rt(W/2,H/2),rN=rt(W,H);
 const es=new T.Scene(),oc=new T.OrthographicCamera(-1,1,1,-1,0,1),tri=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3)));tri.frustumCulled=false;es.add(tri);
 const VS='varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
 const mat=(un,fs)=>new T.ShaderMaterial({uniforms:un,vertexShader:VS,fragmentShader:'varying vec2 u;\n'+fs,depthTest:false,depthWrite:false});const v=x=>({value:x});
 const pasa=(m,t)=>{tri.material=m;r.setRenderTarget(t);r.render(es,oc)};
 const mBaja=mat({t:v(null),px:v(new T.Vector2()),um:v(0)},`uniform sampler2D t;uniform vec2 px;uniform float um;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(i%2==0?-1.:1.,i<2?-1.:1.);vec3 a=min(texture2D(t,u+d*px).rgb,vec3(24.));if(um>0.){float l=max(a.r,max(a.g,a.b));a*=max(0.,l-um)/(l+.001);a/=1.+l*.05;}c+=a;}gl_FragColor=vec4(c*.25,1.);}`);
 const mSube=mat({t:v(null),b:v(null),px:v(new T.Vector2()),k:v(1)},`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,u).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i%2==0?-1.:1.,i<2?-1.:1.);c+=texture2D(t,u+d*px).rgb*2.;}c+=(texture2D(t,u+vec2(px.x,0.)*1.6).rgb+texture2D(t,u-vec2(px.x,0.)*1.6).rgb+texture2D(t,u+vec2(0.,px.y)*1.6).rgb+texture2D(t,u-vec2(0.,px.y)*1.6).rgb);gl_FragColor=vec4(texture2D(b,u).rgb+c/16.*k,1.);}`);
 const DEP=`uniform sampler2D tD;uniform float cn,cf;float lej(vec2 q){float z=texture2D(tD,q).r*2.-1.;return 2.*cn*cf/(cf+cn-z*(cf-cn));}`;
 // niebla baja y calima, pegada al suelo, con jirones
 const uN={t:v(null),tD:v(rtA.depthTexture),cn:v(.1),cf:v(900),inv:v(new T.Matrix4()),cp:v(new V()),L:U.L,nB:U.nB,nS:U.nS,bru:v(new T.Vector4(0,1,0,0)),tm:v(0),tR:v(M.tL),bl:v(new T.Vector4(0,0,0,0)),pvp:v(new T.Matrix4()),mb:v(0),fo:v(5),seg:v(0)};
 const mNie=mat(uN,DEP+`uniform sampler2D t,tR;uniform mat4 inv,pvp;uniform vec3 cp,L;uniform vec4 nB,nS,bru,bl;uniform float tm,mb,fo,seg;
 vec3 mu(vec2 q){vec4 w=inv*vec4(q*2.-1.,texture2D(tD,q).r*2.-1.,1.);return w.xyz/w.w;}
 void main(){vec3 w=mu(u);vec3 c=texture2D(t,u).rgb;if(mb>0.){vec4 p=pvp*vec4(w,1.);vec2 ve=(u-(p.xy/p.w*.5+.5))*mb;if(seg>0.)ve*=smoothstep(seg*.6,seg*1.5,abs(lej(u)-fo));float l=length(ve);ve*=min(1.,.06/max(l,1e-5));if(l>.0012){vec3 s=vec3(0.);for(int i=0;i<9;i++)s+=min(texture2D(t,u+ve*(float(i)/8.-.5)).rgb,vec3(30.));c=s/9.;}}
  if(bru.x>0.){vec3 d=w-cp;float l=min(length(d),160.);d/=length(d);float s=0.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<12;i++){float f=(float(i)+j)/12.;f*=f;float x=l*f;vec3 p=cp+d*x;float n=texture2D(tR,p.xz*vec2(.021,.030)+tm*vec2(.010,.004)).r*.6+texture2D(tR,p.xz*.083+vec2(tm*.016,p.y*.12)).g*.4;float h=max(0.,p.y-bru.z);s+=exp(-h/bru.y)*smoothstep(.30,.68,n)*l*2.*max(f,.004)/12./sqrt(max(f,.004))*.5;}
   float a=1.-exp(-s*bru.x);float m=max(dot(d,L),0.);vec3 nc=mix(nB.rgb,nS.rgb,.25+.75*pow(m,3.))*(1.+bru.w*pow(m,12.));c=mix(c,nc,a*.94);}
  gl_FragColor=vec4(c,1.);}`);
 // rayos: el cielo claro que se cuela entre las cosas
 const mRa=mat({t:v(null),tD:v(rtA.depthTexture),so:v(new T.Vector2())},`uniform sampler2D t,tD;uniform vec2 so;void main(){vec2 d=(so-u)/26.*.9;vec2 q=u+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 c=vec3(0.);float k=1.;for(int i=0;i<26;i++){vec2 z=clamp(q,.001,.999);float ci=step(.99995,texture2D(tD,z).r);vec3 a=min(texture2D(t,z).rgb,vec3(6.));c+=ci*a*k*smoothstep(.55,.0,length((z-so)*vec2(2.35,1.)));q+=d;k*=.95;}gl_FragColor=vec4(c/26.,1.);}`);
 // foco: desenfoque en disco según la distancia
 const uF={t:v(null),tD:v(rtA.depthTexture),cn:v(.1),cf:v(900),fo:v(6),ab:v(0),as:v(W/H)};const COC=`uniform float fo,ab,as;float coc(float d){return clamp(ab*abs(d-fo)/max(d,.05),0.,1.)*sign(d-fo);}`;
 const mFo=mat(uF,DEP+COC+`uniform sampler2D t;void main(){float d0=lej(u),c0=abs(coc(d0));vec3 s=min(texture2D(t,u).rgb,vec3(20.));float w=1.,mx=c0;float g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=1;i<40;i++){float r=sqrt(float(i)/40.),a=float(i)*2.39996+g;vec2 q=u+vec2(cos(a),sin(a)*as)*r*.020;float d=lej(q),c=abs(coc(d));if(d>d0)c=min(c,c0*1.3);float k=smoothstep(r-.12,r+.02,c);vec3 a3=min(texture2D(t,q).rgb,vec3(20.));k*=1.+.4*min(3.,max(a3.r,max(a3.g,a3.b)));s+=a3*k;w+=k;if(d<d0)mx=max(mx,k*c);}gl_FragColor=vec4(s/w,mx);}`);
 const uZ={t:v(rN.texture),tF:v(rF.texture),tB:v(S[0].texture),tG:v(rG.texture),tD:v(rtA.depthTexture),cn:v(.1),cf:v(900),fo:v(6),ab:v(0),as:v(W/H),ex:v(1),sa:v(1),co:v(1),so:v(new V()),lu:v(new V(1,1,1)),ha:v(.10),ra:v(0),vi:v(1),gr:v(.030),se:v(0),pa:v(1),de:v(new T.Vector4(0,0,0,0)),ne:v(0),ag:v(0),tm:v(0),rj:v(0),ti:v(new V(1,1,1)),fr:v(0),ca:v(0)};
 const mFin=mat(uZ,DEP+COC+`uniform sampler2D t,tF,tB,tG;uniform float ex,sa,co,ha,ra,vi,gr,se,pa,ne,ag,tm,rj,fr,ca;uniform vec3 so,lu,ti;uniform vec4 de;
 float h_(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec3 aces(vec3 x){x=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.);}
 void main(){vec2 q=u;if(ag>0.){q+=ag*vec2(sin(u.y*17.+tm*2.1)*.006+sin(u.y*6.-tm*1.3)*.010,cos(u.x*13.+tm*1.7)*.009);}vec2 c0=u-.5;
  vec3 c=texture2D(t,q).rgb;if(ca>0.){c.r=texture2D(t,q+c0*ca).r;c.b=texture2D(t,q-c0*ca).b;}
  vec4 f=texture2D(tF,q);float cc=ab>0.?max(abs(coc(lej(q))),f.a):0.;c=mix(c,f.rgb,smoothstep(.06,.30,cc));
  c+=texture2D(tB,q).rgb*ha;c+=texture2D(tG,q).rgb*ra;c*=ex*ti;c=mix(c,de.rgb,de.a);
  c=aces(c*1.25);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sa);c=clamp(mix(c,c*c*(3.-2.*c),clamp((co-1.)*6.,0.,1.)),0.,1.);c+=so*(1.-l)*(1.-l);c*=mix(vec3(1.),lu,smoothstep(.2,.9,l));
  c=mix(c,vec3(dot(c,vec3(.35,.5,.15)))*vec3(1.,.93,.86),se);c=mix(c,c*vec3(1.1,.45,.38),rj);
  float v2=dot(c0*vec2(1.,1.12),c0*vec2(1.,1.12));c*=1.-vi*v2*1.05;
  float g=h_(gl_FragCoord.xy+fract(tm*7.13)*513.)+h_(gl_FragCoord.xy*.71+fract(tm*3.7)*311.)-1.;c+=g*gr*(1.15-.7*l);
  if(pa<1.){float yy=abs(c0.y)*2.+c0.x*c0.x*1.3;c*=smoothstep(pa*1.35+.0,pa*1.35-.34*(.25+pa),yy);}
  gl_FragColor=vec4(clamp(c*(1.-ne),0.,1.),1.);}`);
 const px=(m,t,k=1)=>m.uniforms.px.value.set(k/t.width,k/t.height);const PV=new T.Matrix4(),pvA=new T.Matrix4();let prim=true;const P={};const pr=new V();
 const base={foco:6,ab:0,halo:.10,rayos:0,vi:1,gr:.03,se:0,pa:1,de:null,ne:0,ag:0,rj:0,ex:1,ti:null,bruma:null,mb:.5,ca:.0012,sa:1,um:.9};
 const pl={P,W,H,rtA,nueva(){for(const k in P)delete P[k];Object.assign(P,base);prim=true},
  dibuja(dt,foco,tm=0){const R=REV[M.hora]||REV.dia;r.setRenderTarget(rtA);r.toneMapping=T.NoToneMapping;M.dibuja(dt,foco);
   PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);if(prim){pvA.copy(PV);prim=false}
   for(const q of[uN,uF,uZ]){q.cn.value=cam.near;q.cf.value=cam.far}
   uN.t.value=rtA.texture;uN.inv.value.copy(PV).invert();uN.cp.value.copy(cam.position);uN.tm.value=tm;uN.pvp.value.copy(pvA);uN.mb.value=P.mb;uN.fo.value=P.foco;uN.seg.value=P.seg||0;const b=P.bruma;uN.bru.value.set(b?b[0]:0,b?b[1]:1,b?b[2]:0,b?b[3]||0:0);pasa(mNie,rN);pvA.copy(PV);
   let a=rN;for(let i=0;i<6;i++){mBaja.uniforms.t.value=a.texture;px(mBaja,a,.5*(i?1:1));mBaja.uniforms.um.value=i?0:P.um/(P.ex*R[0]);pasa(mBaja,B[i]);a=B[i]}
   a=B[5];for(let i=4;i>=0;i--){mSube.uniforms.t.value=a.texture;mSube.uniforms.b.value=B[i].texture;px(mSube,a,1);mSube.uniforms.k.value=1.0;pasa(mSube,S[i]);a=S[i]}
   let ra=0;if(P.rayos){pr.copy(cam.position).addScaledVector(M.dirL,100).project(cam);const de=M.dirL.dot(cam.getWorldDirection(new V()));if(de>.1){ra=P.rayos*Math.min(1,(de-.1)*2);mRa.uniforms.so.value.set(pr.x*.5+.5,pr.y*.5+.5);mRa.uniforms.t.value=rN.texture;pasa(mRa,rG2);mBaja.uniforms.t.value=rG2.texture;px(mBaja,rG2,1);mBaja.uniforms.um.value=0;pasa(mBaja,rG)}}
   uF.t.value=rN.texture;uF.fo.value=uZ.fo.value=P.foco;uF.ab.value=uZ.ab.value=P.ab;if(P.ab>0)pasa(mFo,rF);
   uZ.ha.value=P.halo;uZ.ra.value=ra;uZ.ex.value=R[0]*P.ex;uZ.sa.value=R[1]*P.sa;uZ.co.value=R[2];uZ.so.value.set(...R[3]);uZ.lu.value.set(...R[4]);uZ.vi.value=P.vi;uZ.gr.value=P.gr;uZ.se.value=P.se;uZ.pa.value=P.pa;uZ.de.value.set(...(P.de||[0,0,0,0]));uZ.ne.value=P.ne;uZ.ag.value=P.ag;uZ.rj.value=P.rj;uZ.tm.value=tm;uZ.ca.value=P.ca;uZ.ti.value.set(...(P.ti||[1,1,1]));
   pasa(mFin,null)}};pl.nueva();return pl}
