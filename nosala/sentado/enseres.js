// Lo que queda de quien vivió dentro: el esqueleto sentado, la bocina, la cama, los cuencos, la muñeca, las lámparas de ofrenda. Bultos fundidos; todo por código.
import {talla} from './estatua.js';import {cl,lp,fb,ss} from '../terreno.js';import * as I from './interior.js';
const H=Math.hypot,{abs,max,min,sin,cos,PI}=Math,sm=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return lp(b,a,h)-k*h*(1-h)};
const ca=(p,a,b,r,s=r)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],h=cl((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2||1));return H(q[0]-d[0]*h,q[1]-d[1]*h,q[2]-d[2]*h)-lp(r,s,h)};
const el=(p,c,r)=>{const q=[(p[0]-c[0])/r[0],(p[1]-c[1])/r[1],(p[2]-c[2])/r[2]];return(H(...q)-1)*min(...r)};
const hu=(p,a,b,r)=>min(ca(p,a,b,r),H(p[0]-a[0],p[1]-a[1],p[2]-a[2])-r*1.75,H(p[0]-b[0],p[1]-b[1],p[2]-b[2])-r*1.7); // un hueso con sus dos cabezas
/** esqueleto sentado con las piernas cruzadas y las manos en las rodillas: la postura del gigante. Mira a +z */
export function huesos(p){const m=[abs(p[0]),p[1],p[2]],s=p[0]>0;let d=1;
 // piernas cruzadas
 d=min(d,hu(m,[.09,.13,-.10],[.36,.17,.20],.017));d=min(d,hu(s?[p[0],p[1],p[2]]:[-p[0],p[1]-.035,p[2]-.03],[.36,.15,.20],[-.02,.055,.29],.014));d=min(d,ca(m,[.03,.045,.30],[.12,.03,.37],.018,.012));
 // pelvis y espalda, algo vencida
 d=min(d,max(el(m,[.085,.19,-.12],[.075,.085,.055]),-el(m,[.075,.205,-.085],[.05,.055,.04])));
 for(let i=0;i<14;i++){const t=i/13,y=.20+t*.40,z=-.135+.055*sin(t*2.6)*.6+t*t*.055;d=min(d,el(p,[.012*sin(t*3),y,z],[.021,.0125,.021]))}
 // costillas: aros caídos por delante
 for(let i=0;i<8;i++){const y=.335+i*.030,r=.105+.022*sin(i/7*PI),q=[m[0]/r,(p[2]+.045)/(r*.78)],a=Math.atan2(q[0],-q[1]),R=H(...q);if(a>2.55)continue;const dy=p[1]-(y-.035*(1-cos(a))*.75);d=min(d,H((R-1)*r*.85,dy)-.0058)}
 d=min(d,max(ca(p,[0,.40,.045],[0,.53,.03],.011),0-1));
 // hombros y brazos
 d=min(d,ca(m,[.02,.565,.025],[.155,.575,-.055],.0075));d=min(d,max(el(m,[.115,.51,-.135],[.052,.075,.012]),-1));
 d=min(d,hu(m,[.175,.555,-.06],[.235,.315,-.03],.0125));d=min(d,hu(m,[.235,.315,-.03],[.315,.225,.155],.0085));
 // manos sobre las rodillas; a la derecha le falta la punta del corazón
 for(let i=0;i<4;i++){const x=.295+i*.020,L=(!s&&i===1)?.030:.060;d=min(d,ca(m,[.312,.222,.165],[x,.215,.205],.005));d=min(d,ca(m,[x,.215,.210],[x+.003,.195,.210+L],.0052,.0042))}
 // cráneo, vencido hacia delante
 {const c=[p[0],p[1]-.70,p[2]-.0],k=.20,y=c[1]*cos(k)-c[2]*sin(k)*-1,z=c[2]*cos(k)-c[1]*sin(k),q=[abs(c[0]-.01),y,z];let h=el(q,[0,.035,-.015],[.070,.078,.092]);h=sm(h,el(q,[0,-.030,.045],[.046,.050,.045]),.02);h=sm(h,ca(q,[.045,-.005,.050],[.060,-.005,.0],.010),.008);h=max(h,-el(q,[.029,.005,.080],[.0195,.018,.026]));h=max(h,-el(q,[0,-.024,.092],[.0105,.017,.018]));h=max(h,-(abs(y+.0565)-.0022-(z<.05?0:0)));if(z>.055&&y<-.045&&y>-.072)h-=.0012*sin(q[0]*420);h=min(h,ca(q,[.050,-.045,.0],[.018,-.085,.066],.0105,.012));d=min(d,h)}
 return d}
/** el manto que le queda: cae por la espalda y un hombro */
export const manto=p=>{const pl=.010*sin(Math.atan2(p[0],p[2]+.05)*17+3*fb(p[1]*6,p[0]*5,2)),y=p[1];let c=min(el(p,[0,.42,-.075],[.205,.24,.115]),1);c=sm(c,el(p,[0,.12,-.10],[.30,.16,.20]),.10);c=sm(c,ca(p,[.0,.60,-.06],[.17,.585,-.065],.045,.050),.05);c+=pl*ss(.62,.3,y);const cas=abs(c)-.0045;/* abierto por delante y por el lado derecho */const ab=max(p[2]-(-.055+.10*(p[0]>0?1:0)*ss(.30,.60,y)+.05*sin(p[0]*21)),-(y-.004));let q=max(cas,ab);q=max(q,-(fb(p[0]*13+3,y*13+p[2]*9,2)-.62)*.2-.0+(0));return max(q,y-.655)};
export const cuenco=p=>max(max(el(p,[0,.075,0],[.088,.078,.088]),-el(p,[0,.098,0],[.074,.070,.074])),p[1]-.083);
export const lampara=p=>{let d=max(max(el(p,[0,.030,0],[.056,.034,.056]),-el(p,[0,.054,0],[.042,.026,.042])),p[1]-.046);return min(d,max(max(ca(p,[.035,.030,0],[.078,.038,0],.018,.013),-ca(p,[.03,.052,0],[.09,.054,0],.010)),p[1]-.050))};
export const tinaja=p=>{const y=p[1],r=H(p[0],p[2]);let d=el(p,[0,.27,0],[.225,.27,.225]);d=sm(d,max(r-.10,abs(y-.55)-.055),.05);d=min(d,H(r-.108,(y-.598))-.018);d=max(d,-ca(p,[0,.50,0],[0,.75,0],.078));return max(d,-y)+.0025*sin(y*150)*ss(.38,.34,abs(y-.05))};
/** bocina de bronce: metro y medio, boca de campana */
export const bocina=p=>{const t=cl((p[0]+.55)/1.1),r=.016+.012*t+.12*Math.pow(t,7),q=H(p[1]-.05*t*t,p[2]);let d=max(abs(q-r)-.0035,abs(p[0])-.55);for(const a of[-.50,-.2,.15,.38])d=min(d,H(p[0]-a,max(0,abs(q-(.016+.012*cl((a+.55)/1.1)+.12*Math.pow(cl((a+.55)/1.1),7)))-.003))-.0055);return d};
/** la muñeca: un palo, trapo y pelo de esparto */
export const muneca=p=>{const m=[abs(p[0]),p[1],p[2]];let d=el(p,[0,.185,0],[.030,.034,.028]);d=sm(d,ca(p,[0,.06,0],[0,.15,0],.034,.020),.012);d=sm(d,ca(p,[0,.005,0],[0,.06,0],.052,.032),.015);d=sm(d,ca(m,[.015,.135,0],[.072,.095,.012],.012,.009),.006);return d+.0016*sin(p[1]*260)*ss(.145,.13,p[1])};
export const estera=p=>{const d=[abs(p[0])-.40,abs(p[1]-.02-.012*sin(p[2]*5)*sin(p[0]*4))-.012,abs(p[2])-.88];return H(...d.map(v=>max(v,0)))+min(max(...d),0)-.006+.003*sin(p[0]*150)*sin(p[2]*90)};
export const manta=p=>{const d=[abs(p[0]-.03*sin(p[2]*7))-.30,abs(p[1]-.075)-.045-.012*sin(p[0]*19+p[2]*3),abs(p[2])-.23];return H(...d.map(v=>max(v,0)))+min(max(...d),0)-.02};
export const estaca=p=>ca(p,[0,0,0],[.0,.10,.42],.032,.026)+.003*sin(p[2]*80);
export const concha=p=>{const a=Math.atan2(p[0],p[2]),r=H(p[0],p[2]);return max(abs(el(p,[0,0,0],[.045,.022,.040]))-.003,-p[1])+.0012*sin(a*22)*ss(0,.02,r)};
export const taba=p=>max(sm(ca(p,[-.012,.010,0],[.012,.010,0],.010),el(p,[0,.010,0],[.011,.013,.009]),.004),-1);
const T=(f,c,paso)=>talla(f,c,paso);
/** lo pone todo. M = lo que devuelve dentro.js. pin: p => altura del suelo */
export function pon(M,{atada=true}={}){const{cosa,T:Th}=M,su=(x,z,y0)=>{let y=y0+.9;while(y>y0-1.2&&I.piedra([x,y,z],'lengua')>.015)y-=Math.max(.006,I.piedra([x,y,z],'lengua')*.6);return y};
 const B='#b9a888',BA='#a4603a',TE='#6e2f28',MA='#6b4a2e',ES='#b59a62';
 // el último: en el mirador, mirando al mar
 {const x=14.75,z=-25.35,g=Math.atan2(.82,-.57),y=su(x,z,19.2);cosa(T(huesos,[-.40,.40,.0,.82,-.24,.42],.0085),'#cdbd9c',[x,y,z],g);cosa(T(manto,[-.36,.36,-.01,.70,-.36,.10],.011),TE,[x,y,z],g,{});M.ultimo=[x,y,z,g];
  cosa(T(cuenco,[-.1,.1,-.01,.1,-.1,.1],.006),BA,[x-.30,su(x-.30,z+.50,19.2),z+.50],0)}
 // el cuarto
 {const y=su(13.35,-26.3,10.6);cosa(T(estera,[-.45,.45,-.02,.07,-.93,.93],.018),ES,[13.3,y,-26.25],.05);cosa(T(manta,[-.4,.4,-.0,.18,-.3,.3],.014),TE,[13.3,y+.02,-26.75],.2);
  cosa(T(tinaja,[-.28,.28,-.01,.64,-.28,.28],.016),BA,[10.55,su(10.55,-26.7,10.6),-26.7],1);cosa(T(tinaja,[-.28,.28,-.01,.64,-.28,.28],.016),'#8d5232',[11.05,su(11.05,-26.95,10.6),-26.95],2);
  cosa(T(cuenco,[-.1,.1,-.01,.1,-.1,.1],.006),BA,[12.45,su(12.45,-25.7,10.6),-25.7],0);cosa(T(cuenco,[-.1,.1,-.01,.1,-.1,.1],.006),'#7d4a30',[12.65,su(12.65,-25.45,10.6)+.035,-25.45],0,{rx:PI*.94});
  cosa(T(bocina,[-.6,.6,-.17,.24,-.17,.17],.0075),'#b98a3c',[12.4,su(12.4,-23.2,10.95)+.15,-23.12],.0,{rug:.38,met:1,k:'metal'})}
 // el escondite
 {const y=su(-9.55,-24.35,10.6);cosa(T(muneca,[-.1,.1,-.06,.24,-.07,.07],.006),'#9a7b52',[-9.55,y+.06,-24.35],1.2,{rx:-.25});for(const[a,b,c]of[[-9.25,-24.05,0],[-9.18,-24.13,1],[-9.32,-24.17,2.2]])cosa(T(taba,[-.03,.03,-.005,.03,-.02,.02],.004),'#cdbd9c',[a,su(a,b,10.6),b],c);cosa(T(concha,[-.06,.06,-.01,.03,-.05,.05],.004),'#d8c3a8',[-9.45,su(-9.45,-24.75,10.6),-24.75],.7)}
 // lámparas de ofrenda, a los pies del gigante: las trajo la gente de la ciudad
 {const t=T(lampara,[-.07,.10,-.01,.06,-.07,.07],.009),n=130,m=cosa(t,BA,[0,0,0],0,{n}),q=new Th.Object3D();let s=11;const az=()=>(s=(s*16807)%2147483647)/2147483647;const L=[];let i=0,vu=0;while(i<n&&vu++<900){const f=az(),x=-2.9+(az()+az()-1)*4.6,z=-20.9+f*f*2.6;if(L.some(a=>H(a[0]-x,a[1]-z)<.14))continue;L.push([x,z]);const y=su(x,z,2.6);q.position.set(x,y-.004,z);const ca=az()<.18;q.rotation.set(ca?2.4:(az()-.5)*.2,az()*6.3,0);q.scale.setScalar(.85+az()*.5);q.updateMatrix();m.setMatrixAt(i++,q.matrix)}m.count=i;m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()}
 // las sogas
 cosa(T(estaca,[-.06,.06,-.06,.17,-.06,.48],.012),MA,[10.35,11.75,-24.55],-PI/2);
 const S=I.SOGA,pan=(a,b,h,n=6)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return a.map((v,k)=>v+(b[k]-v)*t-(k===1?h*4*t*(1-t):0))});
 if(atada){M.soga([[10.02,11.84,-24.55],...pan([9.6,11.95,-24.58],S.agujero,.0,2),...pan(S.agujero,S.boca,.10,8).slice(1),...pan(S.boca,S.anilla,.04,6).slice(1)],.05);M.soga(pan([S.anilla[0]+.05,S.anilla[1],S.anilla[2]+.05],[I.LENGUA.x-1.15-.62,10.6,I.LENGUA.z],.25,10),.05);
  // tres vueltas alrededor de la boca, bien apretadas
  }
 else{M.soga([[S.anilla[0]+.1,S.anilla[1],S.anilla[2]+.15],[-6.8,11.2,-23],[-6.75,10.4,-22.3],[-6.75,7,-22.3],[-6.75,4,-22.3]],.05)}
 M.soga([...Array.from({length:26},(_,i)=>[I.LENGUA.x-.55-(atada?1.15:0)+.02*sin(i),19.3+i*.2,I.LENGUA.z])],.06);M.soga([...Array.from({length:26},(_,i)=>[I.LENGUA.x+.55-(atada?1.15:0)+.02*cos(i),19.3+i*.2,I.LENGUA.z])],.06);
 M.cosas.lengua.position.x=atada?-1.15:M.vaiven||0}
