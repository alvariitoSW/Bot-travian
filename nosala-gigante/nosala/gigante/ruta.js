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
// ── de aquí abajo lo escribe el horno (taller, ideas/gigante_uno/escribe.js): no se toca a mano ──
export const RUTA=[
 {"n":"despiertas","p":[103.5,0.396,258.5],"m":0,"suelo":1},
 {"n":"arena","p":[119,0.671,257.5],"m":15.5,"suelo":1},
 {"n":"pie del andamio","p":[130.584,0.026,269.223],"m":32,"suelo":1},
 {"n":"descansillo 1","p":[131.04,5.5,270.057],"m":33,"e":"pie"},
 {"n":"1 pie rampa","p":[128.232,5.5,271.591],"m":36.2},
 {"n":"1 gira rampa","p":[126.906,5.5,270.207],"m":38.1},
 {"n":"rampa de la rodilla","p":[135.331,10.9,265.605],"m":47.7},
 {"n":"descansillo 2","p":[136.218,10.9,267.228],"m":49.5},
 {"n":"2 este","p":[132.205,10.9,269.477],"m":54.1},
 {"n":"2 rodea","p":[131.422,10.9,268.253],"m":55.6},
 {"n":"2 al pie","p":[130.465,10.9,269.004],"m":56.8},
 {"n":"descansillo 3","p":[131.04,16.3,270.057],"m":58,"e":"muslo"},
 {"n":"3 pie rampa","p":[128.232,16.3,271.591],"m":61.2},
 {"n":"3 gira rampa","p":[126.906,16.3,270.207],"m":63.1},
 {"n":"rampa del faldon","p":[135.331,21.7,265.605],"m":72.7},
 {"n":"lo alto del andamio","p":[136.218,21.7,267.228],"m":74.6},
 {"n":"cabo este","p":[129.656,21.7,270.756],"m":82},
 {"n":"arranque","p":[128.697,21.7,269.001],"m":84},
 {"n":"relleno","p":[135.235,25.35,265.429],"m":91.5},
 {"n":"vuelta","p":[136.05,25.35,266.921],"m":93.2},
 {"n":"llegas a la cintura","p":[130.609,29,269.893],"m":99.4},
 {"n":"calle de la cintura","p":[129.5,29,271.411],"m":101.2},
 {"n":"boca del pasadizo","p":[125.551,29,273.568],"m":105.7},
 {"n":"dentro del gigante","p":[128.859,29,279.623],"m":112.6},
 {"n":"sale al mar","p":[132.311,29,285.942],"m":119.8},
 {"n":"terraza del mar","p":[138.733,29,282.889],"m":127},
 {"n":"torre, abajo","p":[140.616,29,281.747],"m":129.2},
 {"n":"torre 1","p":[147.9,33.363,277.768],"m":137.5},
 {"n":"torre 1b","p":[148.715,33.363,279.26],"m":139.2},
 {"n":"torre 2","p":[141.343,37.725,283.287],"m":147.6},
 {"n":"torre 2b","p":[140.529,37.725,281.795],"m":149.3},
 {"n":"torre 3, junto a la cara","p":[147.9,42.087,277.768],"m":157.7},
 {"n":"torre 3b","p":[148.715,42.087,279.26],"m":159.4},
 {"n":"entrada al balcón","p":[152.138,42.087,277.39],"m":163.3},
 {"n":"el balcón de la cara","p":[147.536,42.087,268.965],"m":172.9},
 {"n":"pie de la subida","p":[149.291,42.087,268.006],"m":174.9},
 {"n":"balcón alto","p":[153.893,46.45,276.431],"m":184.5},
 {"n":"torre 4","p":[141.343,46.45,283.287],"m":198.8},
 {"n":"puerta de la calle","p":[137.388,46.354,281.845],"m":203},
 {"n":"calle, primero","p":[134.45,46.463,284.029],"m":206.6},
 {"n":"calle, los dedos","p":[128.406,46.659,286.587],"m":213.2},
 {"n":"calle, fondo","p":[121.8,46.839,287.021],"m":219.8},
 {"n":"la escala larga","p":[118.749,46.905,286.042],"m":223},
 {"n":"soportal","p":[117.485,46.909,283.997],"m":225.4},
 {"n":"fin del soportal","p":[116.028,46.868,278.486],"m":231.1},
 {"n":"arranque del mirador","p":[116.688,46.78,273.554],"m":236.1},
 {"n":"mirador","p":[120.406,44.1,267.883],"m":242.9},
 {"n":"baja al brazo","p":[123.566,44.1,268.171],"m":246.1},
 {"n":"hombro","p":[129.882,41.9,268.354],"m":252.4},
 {"n":"brazo 1","p":[134.789,38.844,265.643],"m":258},
 {"n":"brazo 2","p":[143.276,35.788,262.238],"m":267.1},
 {"n":"brazo 3","p":[149.976,32.733,260.089],"m":274.2},
 {"n":"la mano","p":[161.207,29.497,253.743],"m":287.1,"suelo":1},
 {"n":"lo alto del acantilado","p":[156.8,29.42,251.2],"m":292.1,"suelo":1},
 {"n":"el pescante","p":[151.2,28.4,254.5],"m":298.6},
 {"n":"cuelgas la escala","p":[144.9,28.4,254.5],"m":304.9},
 {"n":"playa otra vez","p":[143.85,2.3,254.5],"m":306,"e":"larga","suelo":1},
 {"n":"fin del lazo","p":[130,0.677,260],"m":320.9,"suelo":1}];
export const ESCALAS=[
 {"id":"pie","pie":[130.776,0.1,269.574],"alto":5.4,"paso":0.3,"ancho":0.5,"mira":0.5,"entra":[130.561,0.1,269.179],"sale":[131.064,5.5,270.101]},
 {"id":"muslo","pie":[130.776,10.9,269.574],"alto":5.4,"paso":0.3,"ancho":0.5,"mira":0.5,"entra":[130.561,10.9,269.179],"sale":[131.064,16.3,270.101]},
 {"id":"larga","cuerda":1,"cuelga":1,"pie":[144.3,2.3,254.5],"alto":26.1,"paso":0.3,"ancho":0.5,"mira":1.5708,"entra":[143.85,2.3,254.5],"sale":[144.9,28.4,254.5]}];
export const DESVIOS=[
 {"n":"la casa de la mesa puesta","de":"calle de la cintura","L":[[128.36,29,272.034],[127.161,29,269.84],[125.867,29,267.47]]},
 {"n":"la proa del balcón de la cara","de":"el balcón de la cara","L":[[147.536,42.087,268.965],[147.008,42.087,268],[146.577,42.087,267.21]]},
 {"n":"la casa de las redes","de":"calle, fondo","L":[[121.375,46.85,286.978],[122.167,46.872,289.975],[122.628,46.885,291.716]]}];
export const TRAMOS=[[[127.432,5.5,269.919],[134.804,10.9,265.892],0.72],[[127.432,16.3,269.919],[134.804,21.7,265.892],0.72],[[129.355,21.7,268.641],[134.621,25.35,265.765],0.7],[[135.436,25.35,267.257],[130.653,29,269.869],0.7],[[141.143,29,281.459],[147.286,33.363,278.103],0.7],[[148.101,33.363,279.595],[141.958,37.725,282.951],0.7],[[141.143,37.725,281.459],[147.286,42.087,278.103],0.7],[[149.674,42.087,268.708],[153.558,46.45,275.817],0.72],[[119.363,44.1,270.142],[116.688,46.78,273.554],0.95],[[129.882,41.9,268.354],[123.566,44.1,268.171],0.92]];
export const BRAZO={peldano:0.1798,n:69};
export const NACE={"p":[103.5,0.396,258.5],"g":1.194};
/** medido con rayos contra la malla: puntos del camino, entre el soportal y el mirador, desde los que asoma El Ojo; y cuánto de él se ve desde el pretil */
export const VISTA={"antes":0,"mirador":1};
export const MIRADOR={"p":[119.658,44.1,267.599],"r":2.6,"mira":[4,216]};
export const MANO={"p":[161.207,29.497,253.743]};
export const LARGA={"coge":[118.768,48.238,284.786],"pies":[118.749,46.905,286.042],"cuelga":[144.3,28.4,254.5],"pone":[145.3,28.4,254.5]};
