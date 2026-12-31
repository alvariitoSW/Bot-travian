// EL MUERTO QUE SIGUE DE GUARDIA. Es la hoja que se rellena para cambiar quién es: cuerpo, cara, piel, ropa rota y cómo se tiene en pie. No toca el motor.
//   Es un hombre de lid-rival.js (RR.uno) con otra pintura: pelea con sus mismos gestos y con las reglas de los muertos de filo.js (CLASE.muerto: anda despacio, avisa más, aguanta cuatro cortes).
//   Quién es: un compañero al que nadie enterró. Se tiene que notar que fue un soldado: no es un monstruo. Nada de sangre fresca ni de huesos de feria.
//   Para verlo: node nosala/horno/lid/ver/foto.cjs http://localhost:8180 salida 1280 720 '7&que=guardia' "limpia();C.salta('acecho');cam(1.6,1.6,-5.2, 0,1.2,-7.5);return foto()"
const {sin,cos,max,min}=Math;
/** las reglas de esta pelea (filo.js): vida, son los cortes que aguanta; arma, 'espada', 'escudo' o 'lanza' */
export const REGLAS={clase:'muerto',arma:'escudo',vida:4};
// los trozos de pintura (GLSL) se meten justo antes de la luz. Tienen vRe (el punto del cuerpo de pie, en metros: y, la altura; x, a los lados; z, hacia delante), rui(vec3) (manchas de 0 a 1), diffuseColor, roughnessFactor y totalEmissiveRadiance.
export const MUERTO={casco:false,coraza:true,escudo:true,arma:'espada',blason:1,genio:'pesado',cabeza:'pelo',talla:1.05,
 // la cara: facciones de −1 a 1 y pico (mira QUIEN en lid-rival.js). Mejilla hundida, pómulo y ceja salientes, barba descuidada
 cara:{piel:'#b9bfae',pelo:'#3f3d3a',brillo:.7,lana:'#4b4a45',mejilla:1.5,pomulo:1.3,arco:1.1,ceño:.3,barba:.35,menton:.1,canas:.5},
 pinta:{clave:'muerto',
  // piel sin sangre: gris verdosa, más oscura en manos, pies y cuencas
  piel:`float a=rui(vRe*vec3(9.,7.,9.)),b=rui(vRe*31.+4.),l=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 g=mix(vec3(l)*vec3(.86,1.,.93),diffuseColor.rgb,.30);g*=mix(vec3(1.),vec3(.52,.56,.62),smoothstep(.48,.72,a*.7+b*.3));
   float ex=max(smoothstep(.62,.80,abs(vRe.x)),smoothstep(.40,.10,vRe.y));g*=1.-.45*ex;diffuseColor.rgb=g;roughnessFactor=mix(roughnessFactor,.82,.6);`,
  // el pelo, apelmazado de sal
  pelo:`float s=rui(vRe*vec3(60.,18.,60.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.31,.30),.35*smoothstep(.5,.8,s));`,
  // la túnica: desteñida, con el bajo comido y rotos
  tela:`float a=rui(vRe*vec3(11.,8.,11.)),b=rui(vRe*vec3(38.,24.,38.)+7.),f=a*.65+b*.35;float ba=smoothstep(.98,.70,vRe.y);if(f<.20+.24*ba)discard;float o=smoothstep(.09,.0,f-(.20+.24*ba));
   float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l)*vec3(.92,.97,1.),.55)*(1.-.55*o);`,
  // el bronce: verde donde la sal ha comido
  bronce:`float v=smoothstep(.42,.70,rui(vRe*13.)*.6+rui(vRe*47.)*.4);diffuseColor.rgb=mix(diffuseColor.rgb*.75,vec3(.045,.080,.066),v*.75);roughnessFactor=mix(roughnessFactor,.88,v);`,
  cuero:`diffuseColor.rgb*=.72;`},
 // cómo se tiene: se suma a su postura en cada cuadro. W son los números de la postura e ID, su sitio: hy altura de la cadera, hl y cl ladeo de cadera y pecho, ci pecho adelante, ca cabeza abajo, cr cabeza ladeada, ho hombros arriba, my mano de la espada, dz punta de la espada. v, a qué velocidad va; t, segundos; e, el enemigo de filo.js
 postura(dt,{W,ID,v,t,e}){const vivo=e&&!/ataca|cae|duele/.test(e.est)?1:.35,p=min(1,v/.8);
  W[ID.ci]+=.13*vivo;W[ID.ca]+=.16*vivo;W[ID.cr]+=(.12+.03*sin(t*.7))*vivo;W[ID.ho]-=.35*vivo;W[ID.my]-=.05*vivo;W[ID.hy]-=.018*vivo;
  // al andar se vence sobre una pierna
  W[ID.hl]+=.07*p*sin(t*3.1)*vivo;W[ID.cl]+=.09*p*sin(t*3.1+.5)*vivo}};
