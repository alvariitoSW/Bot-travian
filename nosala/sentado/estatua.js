// La figura sentada: una sola escultura, hecha de bultos que se funden, y sus ocho estados. Solo números.
// Piernas cruzadas, manos en las rodillas, manto al hombro izquierdo, cinta en la frente con un disco. Invento nuestro sobre lo que se conoce del Indo.
import {cl,lp,fb,ss} from '../terreno.js';
const H=Math.hypot,sm=(a,b,k)=>{const h=cl(.5+.5*(b-a)/k);return lp(b,a,h)-k*h*(1-h)},sM=(a,b,k)=>-sm(-a,-b,k);
const ca=(p,a,b,r,s=r)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],h=cl((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]**2+d[1]**2+d[2]**2));return H(q[0]-d[0]*h,q[1]-d[1]*h,q[2]-d[2]*h)-lp(r,s,h)};
const el=(p,c,r)=>{const q=[(p[0]-c[0])/r[0],(p[1]-c[1])/r[1],(p[2]-c[2])/r[2]],l=H(...q);return(l-1)*Math.min(...r)};
const cj=(p,c,b,r)=>{const q=[0,1,2].map(i=>Math.abs(p[i]-c[i])-b[i]+r);return H(...q.map(v=>Math.max(v,0)))+Math.min(Math.max(...q),0)-r};
/** mira hacia +z; en metros; el suelo es y = 0 */
export function cuerpo(p,{cabeza=true}={}){const m=[Math.abs(p[0]),p[1],p[2]],s=p[0];
 // el bloque donde se sienta
 let d=cj(p,[0,.09,.02],[.60,.11,.46],.05);
 // piernas cruzadas
 d=sm(d,ca(m,[.15,.34,-.10],[.47,.31,.20],.145,.115),.05);d=sm(d,ca(m,[.47,.29,.20],[-.02,.27,.36],.105,.080),.04);d=sm(d,el(m,[.13,.28,.38],[.13,.065,.075]),.03);
 // tronco
 d=sm(d,el(p,[0,.42,-.12],[.27,.20,.21]),.08);d=sm(d,el(p,[0,.72,-.13],[.215,.27,.155]),.09);d=sm(d,el(m,[.09,.88,-.10],[.17,.13,.135]),.07);d=sm(d,ca(m,[.06,1.00,-.13],[.25,.95,-.13],.085,.095),.06);
 // brazos hasta las rodillas, manos abiertas
 d=sm(d,el(m,[.288,.925,-.13],[.088,.098,.092]),.03);d=sm(d,ca(m,[.300,.90,-.13],[.372,.665,-.095],.066,.054),.02);d=sm(d,el(m,[.338,.79,-.092],[.052,.105,.056]),.018);d=sm(d,el(m,[.352,.77,-.155],[.045,.10,.045]),.018);
 d=sm(d,el(m,[.378,.655,-.112],[.047,.047,.047]),.012);d=sm(d,ca(m,[.385,.640,-.070],[.410,.535,.085],.057,.047),.016);d=sm(d,ca(m,[.410,.535,.085],[.420,.462,.195],.047,.034),.014);
 // pulsera, clavículas y pecho
 {const u=ca(m,[.4155,.494,.146],[.4185,.476,.172],.047,.045);d=sm(d,u,.003)}d=sm(d,ca(m,[.03,.985,-.045],[.23,.985,-.075],.014,.011),.018);d=sm(d,el(m,[.095,.875,-.035],[.095,.062,.060]),.03);
 // el manto cruza el pecho y deja libre el hombro derecho
 {const k=(p[1]-.80)*.8+s+.03,c=sm(el(p,[0,.70,-.13],[.238,.34,.180]),ca(p,[-.06,1.0,-.13],[-.27,.95,-.13],.105,.115),.05),t=ss(.07,.03,Math.abs(c))*ss(.38,.46,p[1]);d-=t*(.013*ss(.010,-.010,k)+.009*ss(.022,.014,Math.abs(k+.022))+.0045*Math.sin((s*.75-p[1])*74+3*fb(s*5,p[1]*5,2))*ss(-.05,-.10,k))}
 // dedos y pliegue de las pantorrillas
 // cuello y cabeza
 d=sm(d,ca(p,[0,1.0,-.12],[0,1.13,-.10],.075,.068),.03);
 if(!cabeza) d=sM(d,p[1]-1.075+.05*Math.sin(s*31)+.18*s,.012);
 // lo que ha comido el viento
 return d+(fb(p[0]*5+3,p[1]*5+p[2]*4,2)-.375)*.016}
/** la cabeza, aparte y más fina: es lo que se mira */
export function testa(p0,sinBarba){const e=1/1.16,p=[p0[0]*e,1.09+(p0[1]-1.09)*e,-.085+(p0[2]+.085)*e],m=[Math.abs(p[0]),p[1],p[2]];
 let q=el(p,[0,1.285,-.092],[.106,.140,.128]);q=sm(q,el(p,[0,1.215,-.030],[.080,.095,.078]),.04);q=sm(q,el(m,[.058,1.232,-.005],[.036,.034,.036]),.03);
 // cuencas, ojos de concha con su párpado, cejas largas
 q=sM(q,-el(m,[.042,1.268,.056],[.034,.017,.022]),.012);q=sm(q,el(m,[.041,1.265,.024],[.0255,.0125,.0165]),.0015);const E=el(m,[.041,1.265,.022],[.0300,.0165,.0170]);q=sm(q,sM(E,1.2695-p[1]+Math.abs(m[0]-.041)*.18,.002),.002);q=sm(q,sM(E,p[1]-1.2560-Math.abs(m[0]-.041)*.12,.002),.002);
 q=sm(q,ca(m,[.012,1.290,.046],[.050,1.300,.034],.0085,.0075),.008);q=sm(q,ca(m,[.050,1.300,.034],[.083,1.284,-.002],.0075,.005),.008);
 // nariz recta y ancha, con aletas
 q=sm(q,ca(p,[0,1.286,.043],[0,1.232,.066],.0095,.0125),.007);q=sm(q,el(m,[.0135,1.229,.056],[.0095,.0085,.0115]),.005);
 // boca cerrada, labios gruesos
 q=sm(q,el(p,[0,1.197,.034],[.044,.024,.030]),.015);q=sm(q,ca(m,[0,1.2035,.061],[.030,1.1985,.046],.0068,.0035),.003);q=sm(q,ca(m,[0,1.1915,.0605],[.025,1.1945,.048],.0078,.004),.003);
 // barba corta, en mechones rectos, con su borde
 if(!sinBarba){let b=el(p,[0,1.165,-.012],[.088,.066,.080]);b=sm(b,cj(p,[0,1.135,.012],[.060,.040,.045],.03),.03);b=sM(b,-el(p,[0,1.203,.062],[.047,.026,.050]),.006);b=sM(b,p[1]-1.222-Math.max(0,m[0]-.05)*1.2,.006);b-=.0032*Math.sin(p[0]*330)*ss(1.20,1.17,p[1]);q=sm(q,b,.004)}
 q=sm(q,el(m,[.110,1.258,-.075],[.014,.036,.024]),.008);q=sM(q,-el(m,[.121,1.258,-.066],[.009,.022,.013]),.005);
 // pelo peinado hacia atrás, cinta y disco
 {let h=el(p,[0,1.305,-.100],[.114,.132,.134]);h=sM(h,1.318-p[1]-Math.max(0,-.03-p[2])*1.5,.008);h-=.0028*Math.sin(Math.atan2(p[0],p[2]+.1)*46);q=sm(q,h,.004);const r=H(p[0]/.119,(p[2]+.095)/.140);q=sm(q,sM(Math.abs(r-1)*.125-.0085,Math.abs(p[1]-1.338)-.0135,.004),.003);q=sm(q,sM(H(p[0],p[1]-1.338)-.0235,Math.abs(p[2]-.050)-.012,.004),.003);q=sM(q,-(H(p[0],p[1]-1.338,(p[2]-.066))-.0085),.002);q=sm(q,el(p,[0,1.300,-.232],[.058,.052,.044]),.012)}
 q=sm(q,ca(p,[0,1.03,-.105],[0,1.15,-.085],.066,.060),.03);
 return q/e+(fb(p[0]*9+3,p[1]*9+p[2]*7,2)-.375)*.006}
/** la mano, aparte y fina: palma y cinco dedos sobre la rodilla */
export function mano(p){const m=[Math.abs(p[0]),p[1],p[2]];let d=ca(m,[.420,.466,.190],[.424,.452,.232],.032,.030);d=sm(d,el(m,[.426,.447,.262],[.045,.021,.048]),.014);
 const D=[[.392,.452,.290,.386,.412,.362],[.413,.455,.302,.411,.409,.383],[.435,.454,.301,.437,.407,.381],[.456,.449,.290,.462,.403,.361]];for(const[a,b,c,e,f,g]of D){const q=[(a+e)/2,(b+f)/2+.013,(c+g)/2];d=sm(d,sm(ca(m,[a,b,c],q,.0128,.0120),ca(m,q,[e,f,g],.0120,.0098),.003),.0035)}
 d=sm(d,sm(ca(m,[.398,.447,.232],[.372,.436,.272],.0155,.0135),ca(m,[.372,.436,.272],[.366,.418,.305],.0135,.0105),.004),.006);return d}
export const CAJA_M=[.325,.50,.37,.51,.165,.415];
export const CAJA_T=[-.17,.17,1.02,1.50,-.36,.14];

/** superficie a partir de la función, con un punto por casilla. paso en metros */
export function talla(f,caja,paso){const[x0,x1,y0,y1,z0,z1]=caja,nx=Math.ceil((x1-x0)/paso),ny=Math.ceil((y1-y0)/paso),nz=Math.ceil((z1-z0)/paso),D=new Float32Array((nx+1)*(ny+1)*(nz+1)),k=(i,j,l)=>(l*(ny+1)+j)*(nx+1)+i;
 for(let l=0;l<=nz;l++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)D[k(i,j,l)]=f([x0+i*paso,y0+j*paso,z0+l*paso]);
 const id=new Int32Array(D.length).fill(-1),P=[],N=[],I=[],e=paso*.6;for(let l=0;l<nz;l++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let s=0,x=0,y=0,z=0,neg=0;const V=[];for(let q=0;q<8;q++){const v=D[k(i+(q&1),j+(q>>1&1),l+(q>>2))];V.push(v);if(v<0)neg++}if(!neg||neg===8)continue;
  for(const[a,b]of[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]])if(V[a]<0!==V[b]<0){const t=V[a]/(V[a]-V[b]);x+=lp(a&1,b&1,t);y+=lp(a>>1&1,b>>1&1,t);z+=lp(a>>2,b>>2,t);s++}
  const p=[x0+(i+x/s)*paso,y0+(j+y/s)*paso,z0+(l+z/s)*paso];id[k(i,j,l)]=P.length/3;P.push(...p);const n=[0,1,2].map(q=>{const a=[...p],b=[...p];a[q]+=e;b[q]-=e;return f(a)-f(b)}),L=H(...n)||1;N.push(n[0]/L,n[1]/L,n[2]/L)}
 const cu=(a,b,c,d,v)=>{if(a<0||b<0||c<0||d<0)return;v?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 for(let l=1;l<nz;l++)for(let j=1;j<ny;j++)for(let i=1;i<nx;i++){const o=D[k(i,j,l)]<0;if(o!==D[k(i+1,j,l)]<0)cu(id[k(i,j-1,l-1)],id[k(i,j,l-1)],id[k(i,j,l)],id[k(i,j-1,l)],o);if(o!==D[k(i,j+1,l)]<0)cu(id[k(i-1,j,l-1)],id[k(i-1,j,l)],id[k(i,j,l)],id[k(i,j,l-1)],o);if(o!==D[k(i,j,l+1)]<0)cu(id[k(i-1,j-1,l)],id[k(i,j-1,l)],id[k(i,j,l)],id[k(i-1,j,l)],o)}
 // sombra de rincón: cuánto hueco hay delante de cada punto
 const A=[];for(let v=0;v<P.length;v+=3){let a=0;for(const d of[.05,.12,.24])a+=Math.max(0,d-f([P[v]+N[v]*d,P[v+1]+N[v+1]*d,P[v+2]+N[v+2]*d]))/d;A.push(cl(1-a*.42,.22,1))}
 return{P,N,A,I}}
export const CAJA_=[-.68,.68,-.06,1.52,-.52,.56];
/** la escultura entera: cuerpo a un paso, cabeza al doble de fino */
export const figura=(paso,cabeza=true)=>{const c=talla(p=>cuerpo(p,{cabeza}),CAJA_,paso);if(!cabeza)return c;const t=talla(testa,CAJA_T,paso*.42),o=c.P.length/3;for(const k of['P','N','A'])for(const v of t[k])c[k].push(v);for(const i of t.I)c.I.push(i+o);if(paso<.05){const h=talla(mano,CAJA_M,paso*.32);for(const s of[1,-1]){const q=c.P.length/3;for(let i=0;i<h.P.length;i+=3){c.P.push(h.P[i]*s,h.P[i+1],h.P[i+2]);c.N.push(h.N[i]*s,h.N[i+1],h.N[i+2])}for(const v of h.A)c.A.push(v);for(let i=0;i<h.I.length;i+=3)s>0?c.I.push(h.I[i]+q,h.I[i+1]+q,h.I[i+2]+q):c.I.push(h.I[i]+q,h.I[i+2]+q,h.I[i+1]+q)}}return c};
/** pone una talla en el mundo. mira: 0 norte (+x), π/2 este (+z) */
export function pon(G,t,{x,y,z,mira,hunde=0,vuelca=0,k=1}){const o=G.P.length/3,g=Math.PI/2-mira,c=Math.cos(g),s=Math.sin(g),cv=Math.cos(vuelca),sv=Math.sin(vuelca);const R=(a,b,d)=>{const p=a*cv-b*sv,q=a*sv+b*cv;return[p*c+d*s,q,-p*s+d*c]};
 for(let v=0;v<t.P.length;v+=3){const p=R(t.P[v]*k,(t.P[v+1])*k,t.P[v+2]*k),n=R(t.N[v],t.N[v+1],t.N[v+2]);G.P.push(x+p[0],y-hunde+p[1]+(vuelca?.42*k:0),z+p[2]);G.N.push(...n);G.U.push(t.P[v]*1.7+t.P[v+2],p[1]-hunde,1,t.A[v/3]*lp(.5,1,ss(0,.35,p[1]-hunde)))}for(const i of t.I)G.I.push(i+o)}
