// El pulido del tramo (30/12/2026): los colores de la guía (IDENTIDAD.md) puestos en un solo sitio. Solo números y fórmulas de dibujo; aspecto.js y las piezas llaman aquí con una línea corta.
// PU va detrás de COM: usa tL, tS, cSol, cCie, noc y uvS. Nada de esto añade llamadas de dibujo ni triángulos.
export const PU=`
const vec3 LU=vec3(.3,.59,.11);
/* el sol en la piedra, menos teñido que en la hierba: la roca es ocre y el naranja lo pone solo la luz */
vec3 solR(){return mix(cSol,vec3(dot(cSol,LU))*vec3(1.10,1.,.86),.42*(1.-noc));}
/* piedra: fondo, piedra, canto lavado y rotura. c: la franja que toca a esa altura. Una sola veta rojiza, estrecha */
vec3 ocre(float c){vec3 o=mix(vec3(.275,.215,.170),vec3(.42,.335,.262),smoothstep(.36,.50,c));o=mix(o,vec3(.47,.285,.200),smoothstep(.448,.468,c)*smoothstep(.505,.485,c)*.65);o=mix(o,vec3(.56,.450,.345),smoothstep(.50,.60,c));return mix(o,vec3(.66,.540,.420),smoothstep(.62,.68,c)*.7);}
/* la sombra es azul y se ve dentro: el color propio cede a un gris de plata que coge el azul del cielo. k: cuánto */
vec3 enS(vec3 c,float so,float k){float s=1.-min(so,1.);return mix(c,dot(c,LU)*vec3(1.52,1.04,.66),s*k*(1.-noc))*(1.+.34*s*(1.-noc));}
/* el borde de la sombra, roto con el dibujo de la hierba en vez de borroso */
float borde(float s,float a,float b,float ds){float w=mix(.27,.45,smoothstep(16.,110.,ds));return smoothstep(.5-w,.5+w,s+((a-.5)*.7+(b-.5)*.8)*2.4*s*(1.-s));}
/* la senda de pies: 1,4 m, el borde comido por la hierba. dc: metros al eje */
float senda(float dc,float a,float b,float c){return smoothstep(.13,-.13,dc-.78-(b-.5)*.8+(a-.5)*1.1+(c-.5)*.75);}
/* lo que hay entre la senda y el campo vuelve a ser hierba corta: antes era tierra hasta 2 m del eje. ca: el camino de mapa() (1 a menos de 0,7 m) */
/* la cima y la repisa son piedra: ahí no */float enPena(vec2 P){return step(length((P-vec2(330.,-30.))*vec2(.86,1.)),30.);}
float orla(float g,float ca,float az,vec2 P){return ca<.01||enPena(P)>.5?g:max(g,mix(-.45,.20,smoothstep(1.02,.50,ca+(az-.5)*.55)));}
/* de lejos el llano no son pinceladas: manchas de 40 a 120 m de plata, pasto seco y tierra, más oscuras en lo hondo */
vec3 manchas(vec3 h,vec2 P,float n0,float n1,float n2,float m,float ao,float ds){float k=smoothstep(38.,120.,ds);if(k<.01)return h;float q=texture2D(tL,P*.026+.5).g-.5+(n2-.5)*1.1+(n1-.5)*.7,a=texture2D(tL,P*.0031+.37).r*.62+n0*.38+q*.16,b=texture2D(tL,P*.0052+vec2(.71,.12)).g+q*.20,g=dot(h,LU);
 vec3 c=g*mix(vec3(1.34,1.00,.44),vec3(1.30,1.04,.66),.5);c=mix(c,g*vec3(1.18,1.02,.74)*1.26,smoothstep(.505,.545,a));c=mix(c,g*vec3(1.36,.97,.66)*.70,smoothstep(.55,.59,b)*.85);/* matas sueltas: puntos oscuros que dan la escala */c=mix(c,g*vec3(.86,1.06,.62)*.50,smoothstep(.575,.66,m)*(.45+.55*smoothstep(.40,.62,n2)));return mix(h,c*mix(.62,1.,smoothstep(.55,.97,ao)),k*(1.-.6*noc));}
/* la ciudad de lejos deja de ser un plano: las calles se tuercen (solo en la pintura) y casi la mitad está comida por tierra y matas */
vec2 tuerce(vec2 P,float a,float b){return vec2(sin(P.y*.083+a*9.)+.6*sin(P.y*.21+b*7.),sin(P.x*.071+a*11.)+.6*sin(P.x*.19+b*8.))*1.15;}
float comida(float a,float b,float c){return mix(.10,1.,smoothstep(.455,.545,a*.55+b*.30+c*.15));}
`;
/** árboles dentro de la ciudad: uno por patio en una casa de cada cuatro, y nunca pegados a un muro. Van con las acacias de siempre, sin llamada nueva. Da [x, y, z, alto, giro, forma] */
export function patios(N,D,sem,libre=()=>true){const r=sem(77031),L=[];for(const c of N.CASAS){const q=r(),a=r(),b=r(),h=r(),g=r();if(q>.27||L.length>25)continue;const x=c.x0+9+a*7,z=c.z0+9+b*4;if(!libre(x,z))continue;L.push([x,D.alt(x,z)-.05,z,3.2+2.6*h,g*6.283,h>.5?1:0])}return L}
/** las casas casi enteras asoman más: de lejos, la altura es lo que las separa de un plano */
export const asoma=(sobre,donde,estado)=>(x,z)=>{const h=sobre(x,z);if(h<=0)return h;const d=donde(x,z);return d&&d.m==='casa'&&estado(d)===2?h*1.5:h};
/** el hombro del coloso asomaba delante de la ciudad como un cono de sal: se le baja el pico. P: puntos en 1/800 m, sin girar; s: dónde está y cuánto gira. Es la misma memoria que luego da la sombra y el choque, así que todo cuadra */
export function achata(P,s,[cx,cz,y0,r]=[344.3,-22.6,46.9,7]){const c=Math.cos(s.g),n=Math.sin(s.g);for(let i=0;i<P.length;i+=3){const x=P[i]/800,z=P[i+2]/800,d=Math.hypot(s.x+c*x+n*z-cx,s.z-n*x+c*z-cz),y=P[i+1]/800+s.y-y0;if(d<r&&y>0){const k=Math.min(1,(r-d)/2.4);P[i+1]=Math.round((y0-s.y+y*(1-.74*k*k*(3-2*k)))*800)}}}
