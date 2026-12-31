// EL PRIMER GIGANTE, metro a metro: por dónde se va, dónde están las escalas y cómo sube el mar. Solo números y funciones puras; corre en Node.
// Todo en el mundo: [x, y, z] con y a la altura de los pies. Rumbo g: se mira hacia (sin g, cos g), como s.g en andar.js.
//  RUTA: puntos del lazo, en orden → {n: nombre, p, m: metros andados hasta aquí (sin contar escalas), e: a este punto se llega por esa escala, suelo: pisa el terreno de la isla y no la obra}
//  ESCALAS: {id, pie, alto, paso, ancho, mira, entra, sale}; `larga` es la que se recoge y se cuelga (cuelga:1): hasta entonces no está · DESVIOS: los tres rincones con premio
//  LARGA: {coge: dónde cuelga enrollada en la calle, pies: dónde te pones, pone: dónde te pones para colgarla, cuelga: el gancho}
/** el edificio de El Ojo. No se dibuja hasta que se pasa por `asoma` (dentro del soportal, sin vistas): así no hay forma de verlo antes del mirador. Después, ya está siempre */
export const OJO={x:4,z:216,asoma:'soportal'};
/** el mar: bajo al despertar, llega a tus pies al medio minuto y al minuto y pico ya cubre la playa y los siete primeros travesaños */
export const BAJA=-.9,ALTA=2.25;
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
/** nivel del mar a los t segundos de despertar. vuelta: segundos desde que se cuelga la escala larga (null si aún no): el mar se va y la playa vuelve a estar seca */
export const NIVEL=(t,vuelta=null)=>{let a=0,b=0;const P=[[0,BAJA],[8,-.70],[34,-.02],[48,.50],[80,1.55],[118,ALTA]];for(let i=1;i<P.length;i++)if(t>P[i-1][0]){const[u,v]=P[i-1],[c,d]=P[i];a=v+(d-v)*Math.min(1,(t-u)/(c-u))}if(t<=0)a=BAJA;if(vuelta!=null)a+=(BAJA-a)*ss(0,55,vuelta);/* resaca: cuanto más sube, más se nota */return a+(.02+.03*ss(14,40,t)*(vuelta==null?1:1-ss(0,20,vuelta)))*Math.sin(t*.45)};
/** la cala donde vale este mar: dentro, NIVEL; fuera, el de siempre (0,05). Se funden en `funde` metros */
export const CALA={x0:60,x1:150,z0:225,z1:330,funde:25};
/** si te quedas en el agua, te lleva a la escala: metros por segundo hacia el pie del andamio, según te cubra (hondo = nivel − suelo). No mata: con más de 1,2 m, flotas hasta los travesaños */
export const empuja=(x,z,hondo)=>{const e=ESCALAS[0].entra,dx=e[0]-x,dz=e[2]-z,l=Math.hypot(dx,dz)||1,k=1.1*ss(.45,1.25,hondo)*ss(.3,2.5,l);return[dx/l*k,dz/l*k]};
/** punto de la ruta por su nombre */
export const punto=n=>RUTA.find(o=>o.n===n);
