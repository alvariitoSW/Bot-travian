// El zurrón: la manga de cuero de un remo, cerrada por abajo con cuerda y por arriba con una jareta. Aquí, solo su cuerpo: abierto junto a la capa o cerrado a la espalda. Quién lo lleva y cómo se mueve, en mochila.js.
//   bolson(q,{ll,bo}) de pie sobre y = 0: ll = lo lleno que va (0…1), bo = lo abierta que está la boca (0…1)
// q = una masa de piezas.js. No guardan nada: los mismos números dan siempre el mismo saco.
import {fb,cl,ss,lp} from './terreno.js';
/** lo que pega a la espalda va más plano */export const PLA=.62;
const {sin,cos,PI,max,min,abs,hypot,sqrt,exp,sign}=Math,P2=2*PI,mz=(a,b,t)=>a.map((x,i)=>lp(x,b[i],t)),osc=(c,k)=>c.map(x=>x*k);
// de curtido claro a oscuro, y lo que se roza, casi crudo
const CLA=[1.02,.88,.72],OSC=[.50,.42,.35],ROCE=[1.50,1.32,1.06],NP=11;
const piel=(u,v,s=0)=>mz(CLA,OSC,ss(.34,.66,fb(u*5+s,v*6+s,3)));
/** los pliegues de donde se frunce: hondos y desiguales. a = ángulo, k = cuánto se frunce */
const frunce=(a,k,s=0)=>1+k*(.62*cos(a*NP+1.3*sin(a*2+s))+.38*cos(a*(NP-4)+s*2+.8));
/** de pie. Alto H con la boca cerrada; k = qué piel lleva */
export const talla=(ll=.5,bo=0)=>{const e=cl(ll);return{H:lp(.315,.455,e),w:lp(.104,.188,e**.85),d:lp(.050,.150,e),b:cl(bo)}};
export function bolson(q,{ll=.5,bo=0,k:CUR=0}={}){const t=talla(ll,bo),n=48,S=[0,.03,.08,.15,.24,.34,.45,.56,.66,.75,.82,.875,.915,.945,.97,1],m=S.length-1,YC=.80;
 // el perfil: abajo se frunce hacia el nudo, la panza cae por su peso y arriba la jareta
 const pa=s=>{const c=ss(0,.17,s)**.62,y=s/YC;let k=c*(1-.13*ss(.42,.95,y));const cer=s>.60?lp(k,.215,ss(.60,YC+.075,s)):k,ab=k*(1-.06*ss(.6,1,s));k=lp(cer,ab,t.b);if(s>YC+.075)k=lp(lp(.215,.42,ss(YC+.075,1,s)),k*(1+.05*ss(.9,1,s)),t.b);return k},
  pli=s=>.20*ss(.16,.0,s)+lp(.24*ss(.62,.86,s),.035*ss(.6,.9,s),t.b)+.012,
  P=(a,s,e=0)=>{const k=pa(s),f=frunce(a,pli(s),.4),q_=2.35,c=cos(a),z=sin(a),g=(abs(c)**q_+abs(z)**q_)**(-1/q_),re=1-ss(.05,.25,s)*(1-ss(.7,.9,s)),su=lp(g,1,re);
   // lo de dentro empuja: bultos anchos donde va lleno, y arrugas de través donde va vacío
   const bu=1+.10*(fb(c*1.7+4,s*4+z*1.7,2)-.45)*ss(.05,.3,s)*ss(1,.7,s)*(.5+ll),ar=(1-ll)*.030*sin(s*38+3*sin(a*2))*ss(.10,.3,s)*ss(.8,.6,s);const X=c*(t.w*k*su*bu+ar*.3-e)*f,Z=(z>0?PLA:1)*z*(t.d*lp(k,k**.8,.4)*su*bu+ar*.25-e)*f,so=(1-ll)*.10*ss(.35,.9,s);
   return[X,(s-.02*ss(.12,0,s))*t.H/YC*.80*(1-.10*t.b)+.0045*sin(a*5+1)*ss(.93,1,s)-(1-ll)*.03*ss(.5,1,s)*cos(a*2),Z-so*t.d]};
 q.capa(CUR);q.red(n,m,(u,v,i,j)=>{const a=u*P2,s=S[j],f=frunce(a,1,.4),pl=pli(s)*3.2,h=piel(cos(a)*.9+s*2,sin(a)*.9+s,2);
  // el roce de abajo y de los cantos, y lo oscuro en lo hondo del pliegue
  let c=osc(h,(1-.42*pl*(1-cl(f*.5+.12)))*(j===0?.7:1));c=mz(c,ROCE,.34*ss(.60,.80,fb(cos(a)*6,s*9+sin(a)*6,3))+.10*ss(.12,.06,s));return[P(a,s),[s*t.H/.21+.03*sin(a*3),u*lp(2.6,4,ll)+.04*sin(s*9)],c,[0,-.03+.05*fb(a*2,s*7,2),0]]});
 // la boca: el canto y por dentro, que se ve cuando está abierta
 q.canto();q.red(n,1,(u,v,i,j)=>[P(u*P2,1,j*.0036),[u*9,j*.03],osc(ROCE,.80+.3*fb(u*20,2,2)),[0,.2,0]]);const SI=t.b>.1?[15,14,13,12,11,10,9,8,7,6,5,4,3,2]/* las mismas filas que por fuera: con menos, el forro cortaba las arrugas y se veían agujeros */:[15,14,13,12];q.canto();q.red(n,SI.length-1,(u,v,i,j)=>{const s=S[SI[j]];return[P(u*P2,s,.0036+.0026*min(1,j)),[s*4,u*7+.3],osc([1.25,1.12,.94],lp(.70,.05,min(1,j/11)**.6)),[0,.2,0]]});
 return q}
/** por dónde le aprieta la cuerda del cuello: [[x,y,z]…], vuelta y media y dos cabos */
export function lazo({ll=.5,bo=0}={}){const t=talla(ll,bo),s=.872,k=lp(.215,.86,t.b),y=s*t.H*(1-.10*t.b),L=[],x=t.w*k*1.12,z=t.d*lp(k,k**.8,.4)*1.12,p=(a,r,h)=>[cos(a)*x*r,y+h,sin(a)*z*r*(sin(a)>0?PLA:1)];for(let i=0;i<=20;i++){const a=-PI/2+.2+i/20*P2*1.55;L.push(p(a,1.03+.03*(i%2),.006*i/20-.003))}const f=L[L.length-1],q=L[0];return[[[q[0]+.030,y-.085,q[2]-t.d*.55],[q[0]+.018,y-.045,q[2]-t.d*.34],[q[0]+.006,y-.008,q[2]-.010],...L,[f[0]-.004,y-.006,f[2]-.012]]]}
