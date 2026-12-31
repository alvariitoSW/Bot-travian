// El zurrón: la manga de cuero de un remo, cerrada por abajo con cuerda y por arriba con una jareta. Aquí, solo su cuerpo: colgando de la mano mientras se ata, sentado y abierto junto a la capa, y lleno a la espalda.
//   cuello(q) la punta fruncida que se ata, con el eje en x y la mano en x = −.03 · colgajo(q) lo demás, colgando de x = −.085 hacia −y · bolson(q,{ll,bo}) de pie sobre y = 0: ll = lo lleno que va (0…1), bo = lo abierta que está la boca (0…1)
// q = una masa de piezas.js. No guardan nada: los mismos números dan siempre el mismo saco.
import {fb,cl,ss,lp} from './terreno.js';import {CAPA} from './pieles.js';
const {sin,cos,PI,max,min,abs,hypot,sqrt,exp,sign}=Math,P2=2*PI,CUR=CAPA.cuero,mz=(a,b,t)=>a.map((x,i)=>lp(x,b[i],t)),osc=(c,k)=>c.map(x=>x*k);
// de curtido claro a oscuro, y lo que se roza, casi crudo
const CLA=[1.22,1.12,.98],OSC=[.66,.58,.50],ROCE=[1.75,1.60,1.34],NP=11;
const piel=(u,v,s=0)=>mz(CLA,OSC,ss(.34,.66,fb(u*5+s,v*6+s,3)));
/** los pliegues de donde se frunce: hondos y desiguales. a = ángulo, k = cuánto se frunce */
const frunce=(a,k,s=0)=>1+k*(.62*cos(a*NP+1.3*sin(a*2+s))+.38*cos(a*(NP-4)+s*2+.8));
export const CUE={r:.0160,xg:-.030,xm:-.085,x1:.060,lar:.36};
/** la punta que se ata: por la derecha se abre en volante; por la izquierda sigue el colgajo */
export function cuello(q){const X=[-.092,-.070,-.045,-.020,.005,.022,.040,.056,.068,.080,.092,.103,.112],n=44;q.capa(CUR);
 const R=x=>CUE.r*(1+.10*ss(-.05,-.092,x))+ss(.058,.112,x)**1.35*.040,F=x=>.13+.30*ss(.056,.105,x),P=(a,x,e=0)=>{const k=ss(.058,.112,x),r=R(x)*frunce(a,F(x),.7)-e;return[x+.010*k*sin(a*3+1),cos(a)*r*(1-.10*k),sin(a)*r]};
 q.red(n,X.length-1,(u,v,i,j)=>{const a=u*P2,x=X[j],f=frunce(a,1,.7);return[P(a,x),[x/.085,u*1.6],osc(piel(x*6,u*3),(.62+.30*f)*(j===X.length-1?1.25:1)),[0,-.02,0]]});
 // el canto del volante, crudo, y por dentro
 q.canto();q.red(n,1,(u,v,i,j)=>{const a=u*P2;return[P(a,.112,j*.0032),[u*3,j*.03],osc(ROCE,.85+.25*fb(a*3,1,2)),[0,.2,0]]});
 q.canto();q.red(n,2,(u,v,i,j)=>{const a=u*P2,x=[.112,.088,.064][j];return[P(a,x,.0032),[x/.085,u*1.6+.4],osc([1.30,1.18,1],[.80,.42,.12][j]),[0,.2,0]]});return q}
/** el cuero que cuelga de la mano: sale fruncido hacia −x, dobla y cae en −y, casi plano. La boca, abajo, abierta y lacia */
export function colgajo(q){const n=36,m=15,L=CUE.lar,W=s=>lp(.017,.150,ss(.02,.62,s)**.8)*(1-.10*ss(.6,1,s)),G=s=>lp(.016,.026,ss(0,.35,s))*(1+.5*sin(s*7)*ss(.2,.5,s))*(1-.35*ss(.75,1,s)),EJ=s=>{const k=s*L,r=.045,b=min(PI/2,k/r);return[-r*sin(b),-(r*(1-cos(b))+max(0,k-r*PI/2)),b]};
 const P=(a,s,e=0)=>{const[x,y,b]=EJ(s),pl=.20*ss(.55,.02,s)+.05,w=(W(s)-e)*frunce(a,pl*.8,.7),g=(G(s)-e)*frunce(a,pl,.7),u=cos(a)*g+.012*sin(s*9+sin(a)*3)*ss(.15,.6,s),z=sin(a)*w;/* de través a la caída */return[x-cos(b)*0-u*sin(b)*-1*-1,y+u*cos(b)-.010*ss(.8,1,s)*sin(a*3+1),z]};
 q.capa(CUR);q.red(n,m,(u,v,i,j)=>{const a=u*P2,s=v,f=frunce(a,1,.7);return[P(a,s),[s*L/.085,u*3.2],osc(piel(s*3,u*4,1),(.74+.20*f*ss(.6,.1,s)+.16*cos(a))*(j===m?1.2:1)*(1+.35*abs(sin(a))**9)),[0,-.02,0]]});
 q.canto();q.red(n,1,(u,v,i,j)=>[P(u*P2,1,j*.0032),[u*4,j*.03],osc(ROCE,.9),[0,.2,0]]);q.canto();q.red(n,2,(u,v,i,j)=>[P(u*P2,1-.09*j,.0032),[(1-.09*j)*L/.085,u*3.2+.4],osc([1.30,1.18,1],[.7,.34,.10][j]),[0,.2,0]]);return q}
/** de pie. Alto H con la boca cerrada; el nudo de abajo queda debajo cuando va a la espalda (nudo:true lo dibuja) */
export const talla=(ll=.5,bo=0)=>{const e=cl(ll);return{H:lp(.335,.405,e),w:lp(.118,.165,e**.8),d:lp(.062,.128,e),b:cl(bo)}};
export function bolson(q,{ll=.5,bo=0,nudo=true}={}){const t=talla(ll,bo),n=48,S=[0,.03,.08,.15,.24,.34,.45,.56,.66,.75,.82,.875,.915,.945,.97,1],m=S.length-1,YC=.80;
 // el perfil: abajo se frunce hacia el nudo, la panza cae por su peso y arriba la jareta
 const pa=s=>{const c=ss(0,.17,s)**.62,y=s/YC;let k=c*(1-.13*ss(.42,.95,y));const cer=s>.60?lp(k,.215,ss(.60,YC+.075,s)):k,ab=k*(1-.06*ss(.6,1,s));k=lp(cer,ab,t.b);if(s>YC+.075)k=lp(lp(.215,.42,ss(YC+.075,1,s)),k*(1+.05*ss(.9,1,s)),t.b);return k},
  pli=s=>.20*ss(.16,.0,s)+lp(.24*ss(.62,.86,s),.035*ss(.6,.9,s),t.b)+.012,
  P=(a,s,e=0)=>{const k=pa(s),f=frunce(a,pli(s),.4),q_=2.35,c=cos(a),z=sin(a),g=(abs(c)**q_+abs(z)**q_)**(-1/q_),re=1-ss(.05,.25,s)*(1-ss(.7,.9,s)),su=lp(g,1,re);
   // lo de dentro empuja: bultos anchos donde va lleno, y arrugas de través donde va vacío
   const bu=1+.10*(fb(c*1.7+4,s*4+z*1.7,2)-.45)*ss(.05,.3,s)*ss(1,.7,s)*(.5+ll),ar=(1-ll)*.030*sin(s*38+3*sin(a*2))*ss(.10,.3,s)*ss(.8,.6,s);const X=c*(t.w*k*su*bu+ar*.3-e)*f,Z=z*(t.d*lp(k,k**.8,.4)*su*bu+ar*.25-e)*f,so=(1-ll)*.10*ss(.35,.9,s);
   return[X,(s-.02*ss(.12,0,s))*t.H/YC*.80*(1-.10*t.b)+.0045*sin(a*5+1)*ss(.93,1,s)-(1-ll)*.03*ss(.5,1,s)*cos(a*2),Z-so*t.d]};
 q.capa(CUR);q.red(n,m,(u,v,i,j)=>{const a=u*P2,s=S[j],f=frunce(a,1,.4),pl=pli(s)*3.2,h=piel(cos(a)*.9+s*2,sin(a)*.9+s,2);
  // el roce de abajo y de los cantos, y lo oscuro en lo hondo del pliegue
  let c=osc(h,(1-.42*pl*(1-cl(f*.5+.12)))*(j===0?.7:1));c=mz(c,ROCE,.34*ss(.60,.80,fb(cos(a)*6,s*9+sin(a)*6,3))+.10*ss(.12,.06,s));return[P(a,s),[s*t.H/.085*1.25,u*lp(6,9,ll)],c,[0,-.03+.05*fb(a*2,s*7,2),0]]});
 // la boca: el canto y por dentro, que se ve cuando está abierta
 q.canto();q.red(n,1,(u,v,i,j)=>[P(u*P2,1,j*.0036),[u*9,j*.03],osc(ROCE,.80+.3*fb(u*20,2,2)),[0,.2,0]]);q.canto();q.red(n,4,(u,v,i,j)=>[P(u*P2,[1,.93,.80,.58,.34][j],.0036),[[1,.93,.80,.58,.34][j]*4,u*7+.3],osc([1.25,1.12,.94],[.70,.44,.22,.09,.03][j]),[0,.2,0]]);
 // las pinzas del costado, cosidas
 return q}
