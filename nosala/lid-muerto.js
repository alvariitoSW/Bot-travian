// EL MUERTO QUE SIGUE DE GUARDIA. Es la hoja que se rellena para cambiar quién es: cuerpo, cara, piel, ropa rota y cómo se tiene en pie. No toca el motor.
//   Es un hombre de lid-rival.js (RR.uno) con otra pintura: pelea con sus mismos gestos y con las reglas de los muertos de filo.js (CLASE.muerto: anda despacio, avisa más, aguanta cuatro cortes).
//   Quién es: un compañero al que nadie enterró. Se tiene que notar que fue un soldado: no es un monstruo. Nada de sangre fresca ni de huesos de feria.
//   Para verlo: node nosala/horno/lid/ver/foto.cjs http://localhost:8180 salida 1280 720 '7&que=guardia' "limpia();C.salta('acecho');cam(1.6,1.6,-5.2, 0,1.2,-7.5);return foto()"
const {sin,cos,max,min}=Math;
/** las reglas de esta pelea (filo.js): vida, son los cortes que aguanta; arma, 'espada', 'escudo' o 'lanza' */
export const REGLAS={clase:'muerto',arma:'escudo',vida:4};
// oscuro de sangre muerta sobre el cuerpo (las manchas de MUGRE en piel, tela, bronce y cuero); la rociada en el aire viene de lid-salpica.js
const SANGRE_MUERTA=`float ro_=smoothstep(1.9,2.8,diffuseColor.r/max(max(diffuseColor.g,diffuseColor.b),.004))*step(.01,san_+her_[0].w+her_[1].w+her_[2].w+her_[3].w);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.011,.013)*(.75+.5*rui(vRe*70.)),ro_*.90);roughnessFactor=mix(roughnessFactor,.86,ro_);`;
// los trozos de pintura (GLSL) se meten justo antes de la luz. Tienen vRe (el punto del cuerpo de pie, en metros: y, la altura; x, a los lados; z, hacia delante), rui(vec3) (manchas de 0 a 1), diffuseColor, roughnessFactor y totalEmissiveRadiance.
export const MUERTO={casco:false,coraza:true,escudo:true,arma:'espada',blason:1,genio:'pesado',cabeza:'pelo',talla:1.05,
 // la cara: facciones de −1 a 1 y pico (mira QUIEN en lid-rival.js). Piel pegada al hueso: mejilla muy hundida, pómulo y arco salientes, quijada chupada, nariz afilada, barba seca y canosa
 cara:{piel:'#b2b9ac',pelo:'#373633',brillo:.64,lana:'#575952',quijada:-.16,nariz:.75,ceño:-.85,barba:.24,arco:1.75,pomulo:1.85,menton:.65,mejilla:2.30,caballete:1.5,aletas:-.35,ancho:-.05,largo:.06,canas:.64},
 pinta:{clave:'muerto2',
  // piel sin sangre: cuencas hundidas, ojos velados sin brillo vivo, labios secos y agrietados, piel tirante sobre el hueso y costras de sal seca
  piel:`${SANGRE_MUERTA}
   float a=rui(vRe*vec3(9.,7.,9.)),b=rui(vRe*31.+4.),sal=smoothstep(.65,.85,rui(vRe*vec3(36.,26.,36.)+2.)*.62+rui(vRe*vec3(135.,95.,135.))*.38);
   if(ojo>.5){float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(.13,.145,.155)*(.65+.5*l),diffuseColor.rgb*.45,.28);roughnessFactor=.74;catch_*=.10;}
   else{
    float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 g=mix(vec3(l)*vec3(.88,.98,.94),diffuseColor.rgb,.20);
    g*=mix(vec3(1.),vec3(.44,.49,.56),smoothstep(.42,.72,a*.68+b*.32));
    float ex=max(smoothstep(.56,.78,abs(vRe.x)),smoothstep(.42,.10,vRe.y));g*=1.-.50*ex;
    if(vBo<1.5&&vRe.y>1.36){
     float lx=abs(vRe.x-.0265),fr=smoothstep(.038,.076,vRe.z);
     float cue=exp(-pow((lx-.032)/.018,2.)-pow((vRe.y-1.566)/.015,2.))*fr;
     float hme=exp(-pow((lx-.043)/.019,2.)-pow((vRe.y-1.518)/.021,2.))*smoothstep(.032,.070,vRe.z);
     float sie=exp(-pow((lx-.062)/.016,2.)-pow((vRe.y-1.584)/.018,2.))*smoothstep(.018,.055,vRe.z);
     float lab=exp(-pow((vRe.y-1.501)/.0085,2.))*smoothstep(.032,.014,lx)*smoothstep(.068,.085,vRe.z);
     float gri=smoothstep(.58,.82,rui(vRe*vec3(420.,50.,220.)));
     float hue=max(max(exp(-pow((lx-.044)/.016,2.)-pow((vRe.y-1.554)/.011,2.)),exp(-pow((vRe.y-1.595)/.009,2.))*smoothstep(.054,.012,lx)),exp(-pow(lx/.009,2.)-pow((vRe.y-1.558)/.018,2.)))*fr;
     g*=mix(vec3(1.),vec3(.22,.25,.33),clamp(cue*.88+hme*.56+sie*.48,0.,1.));
     g=mix(g,vec3(.055,.060,.072)*(1.-.38*gri),lab*.82);
     g*=1.+.34*hue;
     float salC=sal*smoothstep(.02,.075,vRe.z)*(.35+.65*smoothstep(1.44,1.59,vRe.y));
     g=mix(g,vec3(.34,.36,.37),salC*.30);
     roughnessFactor=mix(roughnessFactor,.94,clamp(cue+lab+salC,0.,1.));
    }
    float salE=sal*max(smoothstep(.45,.75,abs(vRe.x)),smoothstep(1.46,1.38,vRe.y)*smoothstep(1.30,1.39,vRe.y));
    g=mix(g,vec3(.33,.35,.36),salE*.30);
    diffuseColor.rgb=g;roughnessFactor=mix(roughnessFactor,.88,.70);
   }`,
  // el pelo y la barba: apelmazados con polvo de sal seca
  pelo:`float s=rui(vRe*vec3(54.,18.,54.)),s2=rui(vRe*vec3(140.,60.,140.)+3.);diffuseColor.rgb=mix(diffuseColor.rgb*.82,vec3(.29,.31,.32),.36*smoothstep(.46,.80,s*.65+s2*.35));roughnessFactor=mix(roughnessFactor,.92,.6);`,
  // la túnica: bajo muy comido en tiras colgantes, rotos visibles en falda y mangas, cerco de sal y bordes desflecados oscuros; el corte y las rajas dependen solo del lado, para que no quede tela suelta en el aire (sin agujerear las muñequeras)
  tela:`${SANGRE_MUERTA}
   float a=rui(vRe*vec3(11.,9.,11.)),b=rui(vRe*vec3(36.,26.,36.)+7.),f=a*.62+b*.38;
   bool mun=(abs(vRe.x)>.32&&vRe.y>.98&&vRe.y<1.22);
   float o=0.;
   if(!mun){
    float an=atan(vRe.x-.018,vRe.z-.02),ti=rui(vec3(cos(an)*4.8,1.3,sin(an)*4.8))*.60+rui(vec3(cos(an)*13.,2.7,sin(an)*13.))*.40;
    float rj=rui(vec3(cos(an)*9.5,2.1,sin(an)*9.5));
    float corte=.60+.19*smoothstep(.20,.82,ti);
    float falta=step(vRe.y,.95)*step(vRe.y,corte);
    float raja=step(vRe.y,.93)*step(.73,rj)*smoothstep(.93,.76,vRe.y);
    float roto=step(.0,(vRe.y<1.0?.30*smoothstep(corte+.05,corte+.16,vRe.y):.27*smoothstep(.16,.34,abs(vRe.x)))-f);
    if(falta>.5||raja>.5||roto>.5)discard;
    float bor=max(smoothstep(.045,.0,vRe.y-corte)*step(vRe.y,.96),smoothstep(.06,.0,.73-rj)*smoothstep(.94,.76,vRe.y));
    o=max(bor,smoothstep(.08,.0,f-(vRe.y<1.0?.30*smoothstep(corte+.05,corte+.16,vRe.y):.27)));
   }
   float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)),salT=smoothstep(.50,.78,rui(vRe*vec3(26.,16.,26.)+5.)*.6+b*.4)*smoothstep(1.02,.68,vRe.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l)*vec3(.92,.98,1.02),.64)*(1.-.52*o);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.36,.37),salT*.42*(1.-o*.7));
   roughnessFactor=mix(roughnessFactor,.95,.7);`,
  // el bronce: comido por la sal, cardenillo y costra mate
  bronce:`${SANGRE_MUERTA}
   float v=smoothstep(.36,.68,rui(vRe*13.)*.58+rui(vRe*47.)*.42),sa=smoothstep(.66,.86,rui(vRe*65.+2.));
   diffuseColor.rgb=mix(diffuseColor.rgb*.68,vec3(.048,.088,.074),v*.80);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.33,.32),sa*.28);
   roughnessFactor=mix(roughnessFactor,.90,max(v,sa));`,
  // el cuero de la coraza: reseco, agrietado de sal y apagado
  cuero:`${SANGRE_MUERTA}
   float s=smoothstep(.58,.82,rui(vRe*24.+3.)*.6+rui(vRe*78.)*.4);
   diffuseColor.rgb=mix(diffuseColor.rgb*.64,vec3(.24,.25,.24),s*.32);roughnessFactor=mix(roughnessFactor,.90,.55);`},
 // cómo se tiene: se suma a su postura en cada cuadro. W son los números de la postura e ID, su sitio: hy altura de la cadera, hl y cl ladeo de cadera y pecho, ci pecho adelante, ca cabeza abajo, cr cabeza ladeada, ho hombros arriba, my mano de la espada, dz punta de la espada, uy/fy/ny brazo y caída del escudo. v, a qué velocidad va; t, segundos; e, el enemigo de filo.js
 postura(dt,{W,ID,v,t,e}){const vivo=e&&!/ataca|cae|duele/.test(e.est)?1:.32,p=min(1,v/.75),c=sin(t*2.65),coj=max(0,c)**1.6;
  // encorvado, hombros vencidos y cabeza caída hacia un lado
  W[ID.ci]+=(.16+.08*p*coj)*vivo;W[ID.ca]+=.15*vivo;W[ID.cr]+=(.17+.035*sin(t*.65)+.05*p*coj)*vivo;W[ID.ho]-=.42*vivo;
  // le pesa el escudo (cae el brazo izquierdo, el disco se inclina abajo y el pecho cede hacia ese lado) y también la mano de la espada
  W[ID.fy]-=.26*vivo;W[ID.ny]-=.22*vivo;W[ID.uz]-=.14*vivo;W[ID.my]-=.08*vivo;W[ID.dy]-=.10*vivo;
  // cojera asimétrica: arrastra la pierna derecha y hunde la cadera izquierda al cargar el peso
  W[ID.hy]-=(.026+.042*p*coj)*vivo;W[ID.hx]+=.045*p*coj*vivo;W[ID.hl]+=(.05+.14*p*coj)*vivo;W[ID.hg]+=(.05+.13*p*(.5+.5*c))*vivo;W[ID.cl]+=(.09+.15*p*coj)*vivo}};
