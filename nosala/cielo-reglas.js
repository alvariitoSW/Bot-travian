// Los cielos de los dioses: colores, tiempos y qué tapa cada uno. Solo números: corre también en Node (test/nosala-tormenta.test.mjs).
// Un cielo NO es una regla nueva: mueve lo que ya existe (la racha que tapa el oído, el fuego, las huellas y el aire que quita la vista).
const {exp,max,min,sin}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
// nub = las nubes, en nueve colores: sombra (lejos y cerca del sol), luz (dos), canto, pie (dos) y velo (dos). Los de las cuatro horas son los de loma.js
export const NUB={
 noche:[[.022,.034,.062],[.07,.10,.16],[.11,.155,.25],[.40,.52,.74],[.62,.80,1.1],[.035,.055,.095],[.14,.19,.29],[.060,.085,.14],[.42,.55,.80]],
 ocaso:[[.27,.30,.43],[.58,.36,.34],[1.02,.66,.52],[1.65,.80,.34],[1.6,.95,.42],[.58,.45,.52],[1.02,.52,.28],[.78,.56,.54],[1.7,.76,.32]],
 manana:[[.42,.52,.60],[.66,.58,.52],[1.12,1.02,.90],[1.60,1.18,.74],[1.5,1.15,.70],[.62,.74,.76],[1.05,.86,.62],[1,1.02,1],[1.7,1.30,.84]],
 alba:[[.30,.32,.52],[.62,.38,.44],[.86,.62,.72],[1.60,.78,.54],[1.6,.80,.52],[.60,.48,.64],[1.05,.58,.48],[.82,.56,.68],[1.65,.76,.54]]};
export const DISCO={noche:[0,0,0,1],ocaso:[7,4.2,1.7,.99958],manana:[7,5.4,3.2,.99968],alba:[6.5,3,1.5,.99946]};
// ---------- los seis cielos ----------
// colores: [hex, fuerza], como HORA en loma.js. bru = aire: lo que hay siempre, lo que hay a ras de suelo y lo deprisa que se acaba al subir
// disco: [r,g,b,tamaño]; turb = agua gris en vez de turquesa; negro, luna, estr = sol negro, luna, estrellas (0–1); techo = nubes bajas de tormenta, con su color oscuro y claro
// sol, clave, hemi, amb, expo: la luz del soldado. hacia: de dónde viene la luz en cada sitio (sin poner = donde estaba)
export const CIELOS={
 // POSEIDÓN, molesto: gris perla, viento y agua
 lluvia:{dios:'poseidon',cSol:['#cfd8d6',.34],cCie:['#9db0b8',.74],cReb:['#8f958e',.24],aA:['#8d9fa8',.60],aS:['#cdd4cc',.84],hA:['#73868f',.60],hB:['#586a74',.54],cGl:[.10,.11,.10],cHz:[.30,.34,.33],hp:2.2,gl:.20,bru:[.0040,.0052,.05],sat:1.10,punta:[.80,.80,.72],
  nub:NUB.manana,disco:[0,0,0,1],techo:1,tA:[.20,.245,.27],tB:[.66,.73,.74],cort:.75,sol:'#dbe4e2',solI:.9,clave:['#c9d6da',.30],hemi:['#a9bcc6','#6f6c62',1.05],amb:.42,expo:1.06,nB:[.27,.35,.39],nS:[.60,.66,.62],nK:2.4,
  agua:.8,viento:.10,mar:1.7,marL:.62,turb:.45,rayos:0},
 // POSEIDÓN, enfadado: la tormenta de la primera noche, pero de día
 tormenta:{dios:'poseidon',cSol:['#c4d6cc',.20],cCie:['#6d8c97',.56],cReb:['#6f7d78',.20],aA:['#49626d',.44],aS:['#c3cda8',.60],hA:['#34494f',.40],hB:['#22343c',.36],cGl:[.16,.18,.11],cHz:[.12,.15,.13],hp:4.6,gl:.12,bru:[.0052,.0050,.05],sat:1.0,punta:[.86,.90,.84],
  nub:NUB.manana,disco:[0,0,0,1],techo:1,tA:[.045,.068,.080],tB:[.235,.31,.32],cort:1,sol:'#cfe0da',solI:.55,clave:['#9fbcc0',.32],hemi:['#7f9ca6','#474a44',.95],amb:.28,expo:1.10,nB:[.10,.16,.19],nS:[.50,.56,.42],nK:4,
  agua:1,viento:.24,mar:2.5,marL:.42,turb:.72,rayos:1},
 // HELIOS, enfadado: el sol sigue ahí, negro. Alrededor de todo el horizonte queda una raya de brasa, como en un eclipse de verdad
 negro:{dios:'helios',cSol:['#c3cbe6',.62],cCie:['#4a5682',.40],cReb:['#8a4a38',.22],aA:['#7d4438',.46],aS:['#e8743c',.66],hA:['#232a4c',.50],hB:['#080a18',.70],cGl:[.20,.12,.10],cHz:[.20,.17,.20],hp:2.4,gl:.12,bru:[.0009,.0030,.04],sat:1.0,punta:[1.15,1.15,1.15],
  nub:[[.020,.022,.040],[.045,.036,.050],[.075,.078,.13],[.36,.26,.26],[1.0,.56,.36],[.12,.066,.066],[.46,.20,.12],[.045,.048,.085],[.32,.22,.24]],disco:[0,0,0,1],negro:1,estr:1,techo:0,sol:'#b9c4ea',solI:1.7,clave:['#8a78a8',.12],hemi:['#5a68a4','#4a2c26',1.25],amb:.17,expo:1.42,nB:[.040,.044,.085],nS:[.44,.17,.08],nK:2,
  agua:0,viento:-.10,mar:.7,marL:.36,turb:.5,rayos:0},
 // HELIOS, víspera: el ocaso que no acaba. El sol se para a un dedo del mar
 rojo:{dios:'helios',cSol:['#ff7444',2.15],cCie:['#7f7fb8',.66],cReb:['#86647c',.24],aA:['#86587e',.68],aS:['#ff7440',1.02],hA:['#7c5088',.70],hB:['#232a5e',.80],cGl:[.95,.30,.10],cHz:[.62,.24,.11],hp:2.6,gl:.34,bru:[.0011,.0042,.04],sat:1.06,punta:[.80,.66,.56],
  nub:[[.24,.15,.30],[.50,.15,.17],[.88,.36,.38],[1.70,.48,.18],[1.8,.62,.24],[.52,.24,.34],[1.05,.30,.14],[.72,.30,.42],[1.75,.46,.20]],disco:[2.6,.80,.22,.99885],techo:0,sol:'#ff8456',solI:3.7,clave:['#ff9a78',.22],hemi:['#9a86c4','#8a4634',.85],amb:.34,expo:1.02,nB:null,nS:null,nK:2.6,
  hacia:{loma:[-.47,.070,-.86],cala:[-.47,.172,-.86]},agua:0,viento:-.14,mar:.75,marL:.78,turb:.35,rayos:0},
 // HELIOS: el amanecer que no llega. Luz de escarcha y mar de niebla
 frio:{dios:'helios',cSol:['#ffd8c6',1.0],cCie:['#7fa8e6',.84],cReb:['#a9a6bc',.28],aA:['#86a8dc',.80],aS:['#ffcdbc',.98],hA:['#7ea4dc',.88],hB:['#2f558f',.88],cGl:[.52,.32,.29],cHz:[.34,.24,.23],hp:3.0,gl:.24,bru:[.0014,.0085,.16],sat:1.02,punta:[.92,.98,1.08],
  nub:[[.34,.42,.62],[.60,.50,.62],[.82,.80,.94],[1.45,.96,.88],[1.5,1.0,.90],[.62,.66,.84],[1.02,.78,.78],[.80,.80,.96],[1.5,1.0,.92]],disco:[4.6,3.5,3.1,.99935],techo:0,sol:'#ffd6cc',solI:2.3,clave:['#dfe4ff',.22],hemi:['#9fbaf0','#8088a0',1.0],amb:.40,expo:1.06,nB:null,nS:null,nK:3,
  hacia:{loma:[.47,.075,.86],cala:[.47,.058,.86]},agua:0,viento:-.18,mar:.6,marL:.85,turb:.45,rayos:0},
 // HELIOS: el sol clavado arriba. Nada da sombra y todo quema
 fijo:{dios:'helios',cSol:['#fff0d4',3.0],cCie:['#a4c8d8',.70],cReb:['#e8c69a',.46],aA:['#dfeae2',1.08],aS:['#fff2d8',1.26],hA:['#7dbccb',1.02],hB:['#2380ac',1.02],cGl:[.55,.52,.42],cHz:[.42,.39,.30],hp:1.4,gl:.10,bru:[.0011,.0030,.04],sat:1.10,punta:[.96,.93,.80],
  nub:[[.62,.72,.80],[.80,.80,.78],[1.35,1.33,1.26],[1.6,1.5,1.3],[1.5,1.4,1.15],[.86,.95,.98],[1.1,1.05,.95],[1.2,1.24,1.24],[1.6,1.5,1.35]],disco:[9,8,6,.99925],techo:0,sol:'#fff0d8',solI:4.4,clave:['#fff0dc',.20],hemi:['#b4d6ea','#d8b48a',1.15],amb:.50,expo:1.02,nB:null,nS:null,nK:2,
  hacia:{loma:[-.24,.93,-.28],cala:[.24,.93,.28]},agua:0,viento:-.20,mar:.55,marL:1.05,rayos:0}};
// ---------- cuánto tarda cada cosa en llegar ----------
/** segundos: cambio de luz; lo que tarda en mojarse y en secarse el suelo; el mar en picarse y en calmarse */
export const TIEMPO={cambia:9,moja:14,seca:75,pica:12,calma:40,llueve:3,escampa:4,viento:4};
/** al entrar una tormenta: primero el techo, luego la luz, después el agua. u = 0–1 del cambio */
export const CURVA={techo:u=>ss(0,.80,u),luz:u=>ss(.12,.78,u),agua:u=>ss(.62,.90,u)};
/** el rayo da UN destello y luego un resplandor que se va despacio: da tiempo a ver, y no hay parpadeo que dañe a quien tiene epilepsia (WCAG 2.3.1: nunca más de tres por segundo). suave = para quien lo pida: sube despacio y a la mitad */
export const destello=(t,suave=false)=>t<0?0:suave?.42*ss(0,.35,t)*exp(-max(0,t-.35)*2.2):.72*exp(-t*9)+.42*exp(-t*2.3)*ss(1.9,1.2,t),ENTRE_RAYOS=[10,16],LEJOS=[420,960];
/** el trueno llega después que la luz, a unos 340 m por segundo */
export const espera=m=>m/340;
// ---------- lo que tapa: la misma «racha» que ya usa ciego.js (0 = nada, 1 = no oye casi nada) ----------
/** lluvia: tapa siempre un poco, y poco (con más, quien anda sin mirar salía vivo cinco noches de cada diez en vez de dos).
 *  trueno: segundos desde que empezó a sonar (−1 = no suena). Tapa casi todo durante tres segundos: es una racha de viento que se ve venir, porque antes está el rayo */
export const DURA=3,tapa=(agua,trueno=-1)=>max(.10*agua,trueno<0?0:.92*ss(DURA+.6,DURA-.4,trueno)*ss(-.01,.15,trueno));
/** el reloj de la tormenta: cuándo cae cada rayo, a cuántos metros y cuándo llega su trueno. Es el mismo para el dibujo (cielo.js) y para los robots. paso(dt) → [{t:'rayo'|'trueno',d}] */
export function reloj(azar=Math.random){const az=(a,b)=>a+(b-a)*azar();let sig=az(4,7),tr=-1,cola=[],L=[];const R={
 /** cae ahora mismo, a d metros */cae(d=az(...LEJOS)){sig=az(...ENTRE_RAYOS);cola.push([espera(d),d]);L.push({t:'rayo',d});return d},
 paso(dt,cae=true){if(tr>=0&&(tr+=dt)>DURA+1)tr=-1;for(let i=0;i<cola.length;i++)if((cola[i][0]-=dt)<=0){const d=cola.splice(i--,1)[0][1];tr=0;L.push({t:'trueno',d})}if(cae&&(sig-=dt)<=0)R.cae();return L.splice(0)},
 /** segundos que lleva sonando el trueno, o −1 */get trueno(){return tr},calla(){tr=-1;cola=[];L=[]}};return R}
/** bajo la copa del árbol casi no llueve: 1 al raso, .12 junto al tronco. En el dibujo (cielo.js) son los mismos metros */
export const COPA=[10.5,14.5],alRaso=(d)=>.12+.88*ss(...COPA,d);
/** fuego al raso: cuánto queda de llama (y, con ella, del corro que respeta el Ciego). Bajo techo, 1 */
export const llama=agua=>1-.45*agua;
/** la antorcha: cuántas veces más deprisa se la come el agua */
export const TEA_AGUA=3;
/** cuánto se ve, en metros: donde el aire ya se come el 80 % (bru, a la altura de los ojos) */
export const seVe=c=>{const k=c.bru[0]+c.bru[1]*exp(-1.6*c.bru[2]);return 14+1.609/k};
/** la huella: cuánto dura respecto a la de siempre, según llueve o está el suelo mojado. En barro se marca más; lloviendo se borra */
export const huella=(agua,mojado)=>({honda:1+.5*mojado*(1-agua),dura:agua>.2?.25:1});
