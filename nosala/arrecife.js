// Unas rocas en medio del mar: cinco agujas desiguales sobre un lomo de piedra, con coral en las grietas y el agua rompiéndoles encima.
// Esculpidas aquí. No suben ni bajan con las olas. Se ponen y se mueven a mano: rocas.pon(x, z). Medidas: MAR-Y-CUADRO.md (15 m de largo, 9 sobre el nivel medio).
import * as T from 'three';
const {sin,cos,PI,max,min,abs,exp,hypot}=Math,V=T.Vector3,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/** el camino del guion, en segundos: [derecha, delante] desde los ojos. Quietas hasta 2,5; luego, 8 m/s */
const CAM=[[-14.5,74.6],[4.2,67.9],[13.9,62.5],[22.2,61.5]];
export const camino=t=>{const u=max(0,t-2.5);let s=u<.6?8*u*u/1.2:8*(u-.3);for(let i=1;i<4;i++){const[a,b]=CAM[i-1],[c,d]=CAM[i],l=hypot(c-a,d-b);if(s<=l||i===3){const q=min(1,s/l);return[a+(c-a)*q,b+(d-b)*q]}s-=l}};
export const arrecife=M=>{let sem=48271;const az=(a=0,b=1)=>{sem=(sem*16807)%2147483647;return a+(b-a)*sem/2147483647};
 const P=[],N=[],A=[],tri=(a,b,c,k,o)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=hypot(...n);if(l<1e-6)return;n=n.map(x=>x/l);for(const p of[a,b,c]){P.push(...p);N.push(...n);A.push(k,o)}};
 // una aguja: losas rotas que suben; contrafuertes y grietas alternos, repisas a distinta altura y la punta cortada de través. Un canto cae a plomo; el otro baja a escalones
 const aguja=(u,y1,w,{z=0,y0=-7,in_=-.16,n=9,m=8,fl=.70,co=.9,pi=.13}={})=>{const L=Array.from({length:n},(_,k)=>({a:(k+az(-.28,.28))/n*2*PI,r:(k&1?az(.60,.84):az(1.0,1.26)),c:az(),d:az(.16,.36)})),F=[],gi=az(0,6);
  for(let i=0;i<=m;i++){const v=i/m,y=y0+(y1-y0)*v,s=max(0,y)/max(1,y1);
   F.push(L.map(({a,r,c,d})=>{const e=(v*2.3+c)%1,re=1-d*ss(.0,.10,e)*(1-e)*1.4,ba=pi+.98*(1-v)**co,ca=cos(a),q=w*ba*r*re*(ca<0?1+.30*(1-v):1-.10*s),x=u+in_*max(0,y)*.8;
    return[-(x+ca*q+az(-.05,.05)*w),y+(i===m?(ca*.62+sin(a+gi)*.25)*w*.36:i?az(-.16,.16)*(y1-y0)/m*2:0),z+sin(a)*q*fl+az(-.05,.05)*w]}))}
  const c=F[m].reduce((s,p)=>s.map((x,i)=>x+p[i]/n),[0,0,0]);
  for(let i=0;i<m;i++)for(let k=0;k<n;k++){const a=F[i][k],b=F[i][(k+1)%n],d=F[i+1][k],e=F[i+1][(k+1)%n],o=.30+.35*(L[k].r+L[(k+1)%n].r>1.9?1:.6)+.35*ss(-1,5,a[1]);(i*3+k)%2?(tri(a,b,d,0,o),tri(b,e,d,0,o)):(tri(a,b,e,0,o),tri(a,e,d,0,o))}for(let k=0;k<n;k++)tri(F[m][k],F[m][(k+1)%n],c,0,1)};
 aguja(.55,8.7,3.7,{m:13,n:11});aguja(-3.0,5.5,3.0,{z:.5,m:11,n:10});aguja(3.4,6.4,2.7,{z:-.4,m:12,n:10});aguja(5.7,3.8,2.2,{z:.6,m:9});aguja(-6.0,2.4,2.0,{z:-.3,m:8});
 // las que se apoyan en ellas, más bajas
 for(const[u,h,w,z,p]of[[-1.7,4.4,2.0,-1.0,.2],[1.9,5.0,1.7,-1.4,.12],[.9,3.0,2.2,-2.1,.3],[-1.6,2.1,2.2,-2.3,.35],[4.4,3.0,1.6,-1.6,.2],[-4.6,2.1,1.9,-1.6,.3],[2.6,1.9,2.0,-2.6,.35],[7.0,1.4,1.5,-.2,.3],[-3.2,1.2,2.0,-2.9,.4],[5.3,1.2,1.8,-2.5,.35],[2.2,4.5,1.7,1.4,.12],[-2.3,3.5,1.9,1.6,.2],[-7.1,1.1,1.3,-1.,.3]])aguja(u,h,w,{z,m:7,n:8,in_:az(-.26,-.05),pi:p,co:az(.7,1.0)});
 // el lomo que las junta: casi siempre debajo del agua
 {const n=26,m=9,F=[];for(let i=0;i<=n;i++){const u=i/n*2-1;F.push(Array.from({length:m+1},(_,k)=>{const a=k/m*PI,r=(1-u*u)**.5;return[-u*8.2,-7+(6.6+1.5*sin(u*7+1)*.5+az(-.35,.35))*r*sin(a)**.8,cos(a)*4.6*r+az(-.2,.2)]}))}for(let i=0;i<n;i++)for(let k=0;k<m;k++){const a=F[i][k],b=F[i][k+1],c=F[i+1][k+1],d=F[i+1][k];tri(a,c,b,0,.35);tri(a,d,c,0,.35)}}
 // coral: abanicos y dedos en lo bajo de las grietas, apagados
 for(let k=0;k<13;k++){const u=az(-6.4,6.4),y=az(-.4,1.9),z=-az(1.7,3.0),x=-u;for(let j=0;j<5;j++){const a=az(-1.0,1.0),l=az(.5,1.15),b=az(.05,.11);let p=[x+az(-.2,.2),y,z],r=b;for(let s=0;s<2;s++){const q=[p[0]+sin(a*(1+s*.4))*l*.5,p[1]+cos(a)*l*.5,p[2]-l*.16],r2=r*(s?.55:.9),R=(c,o,i)=>[c[0]+cos(i*2.094)*o,c[1],c[2]+sin(i*2.094)*o];for(let i=0;i<3;i++){tri(R(p,r,i),R(q,r2,i),R(p,r,i+1),1+(k%3)*.1,.8);tri(R(p,r,i+1),R(q,r2,i),R(q,r2,i+1),1+(k%3)*.1,.9)}p=q;r=r2}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('aM',new T.Float32BufferAttribute(A,2));
 const nv={value:new T.Vector4(0,2,0,0)},o=M.pon(g,M.pinta({nv},'attribute vec2 aM;varying vec3 w,nn,lo;varying vec2 M_;void main(){lo=position;M_=aM;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;nn=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*q;}',
 // nv: a qué altura está el agua ahora, hasta dónde ha mojado, cuánto rompe
 `uniform vec4 nv;varying vec3 w,nn,lo;varying vec2 M_;
 /* la luz de un incendio pegado no la blanquea: por encima de 1 crece despacio */
 vec3 cabe(vec3 L){vec3 e=max(L-1.,0.);return min(L,vec3(1.))+e/(1.+1.1*e);}void main(){if(M_.x>.5&&nv.w>.95)discard;/* agrandada, el coral se quedaría en el aire */vec3 N=normalize(nn),Vv=normalize(cameraPosition-w);if(dot(N,Vv)<0.)N=-N;vec2 l=vec2(lo.x+lo.z*.7,lo.y);vec4 a=texture2D(tL,l*vec2(.21,.075)),b=texture2D(tL,l*vec2(.55,.16)+.3),d=texture2D(tL,vec2(l.x*.34,l.y*.06-t*.16)+.6);N=normalize(N+vec3(a.z+b.z*.7,b.w*.6,a.w)*.42);
 float hi=smoothstep(nv.y+1.,nv.x-.5,w.y),ca=smoothstep(.62,.40,b.r*.6+a.g*.4);vec3 c=mix(vec3(.060,.066,.074),vec3(.150,.142,.128),a.r*.6+b.g*.4)*mix(1.,.62,ca)*mix(.55,1.,M_.y);c=mix(c,vec3(.070,.085,.060),smoothstep(.50,.62,a.g)*smoothstep(5.,1.,lo.y)*.6);if(M_.x>.5){float h=fract(M_.x+.001)*10.;c=h<.5?vec3(.21,.105,.095):h<1.5?vec3(.20,.165,.105):vec3(.115,.135,.125);}
 vec3 s=c*(cabe(luz(w,N,mix(.75,1.,M_.y)))*1.05+vec3(.17,.20,.25));s+=vec3(.018,.026,.033)*smoothstep(.1,.9,N.y)+fl*vec3(.045,.050,.060)*(.45+.55*smoothstep(-.2,.8,N.y));s+=brillo(w,N,Vv,34.)*.10*(.4+hi);
 // el agua que le cae: hilos blancos por las grietas, de donde llegó la ola hasta donde está
 float hl=smoothstep(.53,.66,d.r*.6+a.g*.25+b.g*.25-.03)*smoothstep(nv.y+1.6,nv.y-1.4,w.y+(b.r-.5)*2.4),ro=smoothstep(nv.x+.8+nv.z*1.0,nv.x-.5,w.y+(a.g-.5)*2.4+(b.r-.5)*1.2)*(.55+.6*b.g);float es=clamp(max(hl*.85,ro),0.,1.);
 vec3 bl=vec3(.62,.70,.72)*(cabe(luz(w,normalize(N+vec3(0.,.8,0.)),1.))*1.0+vec3(.100,.180,.195));s=mix(s,bl*(.50+.6*b.r),es*.84);/* sin rayo casi se funde con la noche: se ve el agua que le rompe */s=aire(s,w);float r_=min(1.,fl*2.6),no_=(1.-r_)*(1.-nv.w)*(1.-.42*es*smoothstep(3.2,.4,lo.y)*smoothstep(nv.x-1.5,nv.x-.2,w.y));/* nv.w: 1 = maciza, no se transparenta */{vec3 df=fg[1].xyz-w;float q_=clamp(fg[1].w*9./(40.+dot(df,df)),0.,1.);no_*=1.-q_;s*=1.-.72*q_;}/* al lado de un barco ardiendo, se ve: negra delante del fuego */gl_FragColor=vec4(s,1.-no_);/* a oscuras deja ver lo que tiene detrás */`,{side:2,transparent:true}),2);
 o.matrixAutoUpdate=true;let mo=1,tG=.4,qn=0;const H=[],p=new V(),E=M.peso.U.esp.value;
 const R={o,x:0,z:0,gira:0,radio:7,oculta:false,triangulos:P.length/9,/** el agua que rompe (1 = lo del guion; 0 = nada) */rompe:1,/** 0 = de noche se funde con lo que tiene detrás; 1 = maciza */solida:0,
  /** aquí y ahora. Nada de alturas: las rocas no flotan */
  pon(x,z,g=R.gira){R.x=x;R.z=z;R.gira=g;o.position.set(x,-11.5*(R.hondo||0)**2,z);o.rotation.y=g},
  /** se van para abajo: u de 0 a 1. A oscuras y de prisa, que casi no se vea */
  hunde(u){R.hondo=u;o.position.y=-11.5*u*u},
  quita(){R.oculta=true;o.visible=false;E[0].w=E[1].w=0},trae(){R.hondo=0;R.oculta=false;o.visible=true},
  mueve(dt){const ta=M.W.t.value;if(R.oculta)return;const y=(M.marEn(R.x-3,R.z-3)+M.marEn(R.x+3,R.z-3))/2,y0=nv.value.x,sube=dt>0?(y-y0)/dt:0;if(y>mo)mo=y;else mo+=(y+.6-mo)*(1-exp(-dt*.42));nv.value.set(y,mo+1.2,R.rompe*(.5+.5*ss(0,2.2,sube)),R.solida);
   // la mancha blanca alrededor, y la que deja al irse: redonda, se apaga en segundo y medio
   H.push([ta,R.x,R.z]);while(H.length&&ta-H[0][0]>1.05)H.shift();E[0].set(R.x,R.z-1.2,10.5,.98*R.rompe);const h=H[0],q=hypot(h[1]-R.x,h[2]-R.z);E[1].set(h[1],h[2]-.8,9.0,.62*ss(1,5,q)*R.rompe);
   tG-=dt;if(tG<0&&dt>0){tG=.62;qn++;const u=[4.6,-1.4,-5.4,1.6][qn%4],f=.75+.35*az()+.25*ss(0,2.5,sube);p.set(R.x+u*cos(R.gira),y+.3,R.z-2.2+u*sin(-R.gira));M.peso.rocio.salta(p,[az(-1.4,1.4),(4.4+1.5*az())*f*R.rompe,-1.1],1.05*f*R.rompe,3.6)}},
  suelta(){H.length=0;mo=1;tG=.2;qn=0}};R.pon(0,60);return R};
