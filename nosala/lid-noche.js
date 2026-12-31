// LA NOCHE EN LA PLAYA DE LA LID. Solo números y un cielo: es la hoja que se rellena para cambiar la luz, sin tocar nada más.
//   campo({luz:NOCHE}) en lid-campo.js. Lo que no se ponga aquí se queda como al alba (ALBA, en lid-campo.js, con lo que hace cada mando).
//   La luna está donde estaba el sol: baja y de frente, detrás del enemigo. No se mueve: las sombras de las pisadas y los charcos van pintados para ella.
//   Lo que manda (guía de arte): las sombras son azules (#424856), nunca negras; el único calor es el del fuego; al enemigo se le ve la silueta, las manos y la hoja a cuatro metros.
//   Para verla: node nosala/horno/lid/ver/foto.cjs http://localhost:8180 salida 1280 720 '7&que=guardia' "limpia();C.salta('acecho');return foto()"
export const NOCHE={
 // la luna: color y fuerza (recorta al enemigo por detrás y alumbra el suelo al mirar tierra adentro)
 sol:'#b4ccf5',solI:2.95,
 // luz fría de relleno desde detrás de ti: deja leer manos, cara y hoja a 4 m hacia la luna y de lado
 clave:'#9bb2d8',claveI:1.48,
 // la que baja del cielo y la que sube del barro: sombras azules (#424856), nunca negras
 cie:'#768db8',sue:'#424b60',hemiI:.92,
 // cuánto devuelven los metales y charcos · exposición: peleando y con ambiente(1)
 ent:.96,expo:[1.14,1.24],
 // niebla: [r,g,b de espaldas a la luna, cuánta a ras de suelo] · [r,g,b hacia la luna, cuánto se cierra] · cuánto se nota hacia la luna · cuánta en total
 niebla:[.115,.138,.192,.048],nieblaSol:[.24,.30,.41,2.55],haz:.90,densa:.019,
 // el disco de la luna: color, brillo del disco y del cerco · brillo de las gotas en la lente · tinte del humo
 disco:[.86,.93,1.08],discoI:2.35,cercoI:.42,gotas:[.55,.68,.95],humo:[.18,.21,.29],
 // el cielo: deja el color en c. Mantiene la cara hacia la luna (mu → 1) y levanta en azul frío el lado opuesto (mu → 0) para reflejos, caída y tierra adentro
 cielo:`
 vec2 wa=vec2(f3(vec3(q*.7,3.)),f3(vec3(q*.7+9.,5.)))-.5,q1=q*vec2(.50,1.25)+wa*1.3;vec3 q3_=vec3(q1,1.3);float n=vn(q3_)*.5+vn(q3_*2.03+1.7)*.25+vn(q3_*4.12+5.2)*.13+vn(q3_*8.4+12.)*.085;
 float D=smoothstep(.44,.70,n+.05*smoothstep(.3,1.,mu)),D2=smoothstep(.38,.86,f3(vec3(q1+hs*.20,1.3)));
 vec3 az=mix(vec3(.105,.134,.198),vec3(.032,.046,.088),smoothstep(0.,.62,y));
 // estrellas: pocas y sueltas, ninguna cerca de la luna ni del horizonte
 {vec3 s=d*150.,i=floor(s),f=fract(s)-.5;vec3 h=fract(sin(vec3(dot(i,vec3(127.1,311.7,74.7)),dot(i,vec3(269.5,183.3,246.1)),dot(i,vec3(113.5,271.9,124.6))))*43758.5453);float e=step(.9925,h.x)*smoothstep(.34,.0,length(f-(h-.5)*.4));az+=vec3(.82,.90,1.)*e*(.12+.75*h.y*h.y)*smoothstep(.10,.35,y)*(1.-smoothstep(.80,.97,mu));}
 vec3 luz=mix(vec3(.155,.185,.248),vec3(.46,.54,.68),pow(mu,5.)),som=mix(vec3(.068,.082,.122),vec3(.11,.135,.185),pow(mu,4.));
 vec3 c=mix(az,mix(luz,som,clamp(1.05*(1.-exp(-1.5*D2*D))+(n-.5)*.7,0.,1.)),D*.94);
 c+=vec3(.42,.54,.78)*(pow(mu,10.)*.10+pow(mu,90.)*.34)*(1.-.5*D2);`};
