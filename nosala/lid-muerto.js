// EL MUERTO QUE SIGUE DE GUARDIA. Es la hoja que se rellena para cambiar quién es: cuerpo, cara, piel, ropa rota y cómo se tiene en pie. No toca el motor.
//   Es un hombre de lid-rival.js (RR.uno) con otra pintura: pelea con sus mismos gestos y con las reglas de los muertos de filo.js (CLASE.muerto: anda despacio, avisa más, aguanta cuatro cortes).
//   Quién es: un compañero al que nadie enterró. Se tiene que notar que fue un soldado: no es un monstruo. Nada de sangre fresca ni de huesos de feria.
//   Para verlo: node nosala/horno/lid/ver/foto.cjs http://localhost:8180 salida 1280 720 '7&que=guardia' "limpia();C.salta('acecho');cam(1.6,1.6,-5.2, 0,1.2,-7.5);return foto()"
const {sin,cos,max,min}=Math;
/** las reglas de esta pelea (filo.js): vida, son los cortes que aguanta; arma, 'espada', 'escudo' o 'lanza'; jefe: pelea en dos fases */
export const REGLAS={clase:'muerto',arma:'escudo',vida:8,jefe:true};
// oscuro de sangre muerta sobre el cuerpo (las manchas de MUGRE en piel, tela, bronce y cuero); la rociada en el aire viene de lid-salpica.js
const SANGRE_MUERTA=`float ro_=smoothstep(1.9,2.8,diffuseColor.r/max(max(diffuseColor.g,diffuseColor.b),.004))*step(.01,san_+her_[0].w+her_[1].w+her_[2].w+her_[3].w);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.011,.013)*(.75+.5*rui(vRe*70.)),ro_*.90);roughnessFactor=mix(roughnessFactor,.86,ro_);`;
// los trozos de pintura (GLSL) se meten justo antes de la luz. Tienen vRe (el punto del cuerpo de pie, en metros: y, la altura; x, a los lados; z, hacia delante), rui(vec3) (manchas de 0 a 1), diffuseColor, roughnessFactor y totalEmissiveRadiance.
export const MUERTO={casco:false,coraza:true,escudo:true,arma:'espada',blason:1,genio:'pesado',cabeza:'pelo',talla:1.05,
 // la cara: facciones de −1 a 1 y pico (mira QUIEN en lid-rival.js). Piel pegada al hueso: mejilla muy hundida, pómulo y arco salientes, quijada chupada, nariz afilada, barba seca y canosa
 cara:{piel:'#b2b9ac',pelo:'#373633',brillo:.64,lana:'#575952',quijada:-.16,nariz:.75,ceño:-.85,barba:.24,arco:1.75,pomulo:1.85,menton:.65,mejilla:2.30,caballete:1.5,aletas:-.35,ancho:-.05,largo:.06,canas:.64},
 pinta:{clave:'muerto3',
  // piel sin sangre: cuencas hundidas, ojos velados sin brillo vivo, labios secos y agrietados, piel tirante sobre el hueso y polvo fino de sal solo en pliegues y bordes
  piel:`${SANGRE_MUERTA}
   float a=rui(vRe*vec3(9.,7.,9.)),b=rui(vRe*31.+4.);
   float salF=smoothstep(.60,.86,rui(vRe*145.+2.)*.55+rui(vRe*340.)*.45)*smoothstep(.44,.72,rui(vRe*26.+1.));
   if(ojo>.5){float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));float irM=smoothstep(.17,.075,l);diffuseColor.rgb=mix(vec3(.24,.255,.25)*(.72+.65*l),vec3(.024,.030,.036)*(.45+2.6*l),irM);roughnessFactor=.82;catch_=0.;}
   else{
    float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 g=mix(vec3(l)*vec3(.88,.98,.95),diffuseColor.rgb,.18);
    g*=mix(vec3(1.),vec3(.48,.53,.60),smoothstep(.42,.74,a*.68+b*.32));
    float ex=max(smoothstep(.56,.78,abs(vRe.x)),smoothstep(.42,.10,vRe.y));g*=1.-.44*ex;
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
     float salC=salF*clamp(hme*.85+sie*.7+exp(-pow((vRe.y-1.455)/.022,2.))*.65,0.,1.)*smoothstep(.01,.06,vRe.z);
     g=mix(g,vec3(.30,.33,.34),salC*.24);
     roughnessFactor=mix(roughnessFactor,.94,clamp(cue+lab+salC,0.,1.));
    }
    float salE=salF*max(exp(-pow((vRe.y-1.39)/.024,2.))*smoothstep(.0,.05,vRe.z),smoothstep(.64,.78,abs(vRe.x))*.7);
    g=mix(g,vec3(.29,.32,.33),salE*.20);
    diffuseColor.rgb=g;roughnessFactor=mix(roughnessFactor,.84,.65);
    float rm_=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.8);
    totalEmissiveRadiance+=vec3(.018,.026,.040)*rm_;
   }`,
  // el pelo y la barba: apelmazados con sal fina solo en mechones y puntas, sin manchas pegadas
  pelo:`float s=rui(vRe*vec3(110.,38.,110.)),s2=rui(vRe*vec3(240.,90.,240.)+3.),ra=smoothstep(.45,.75,rui(vRe*22.+1.));diffuseColor.rgb=mix(diffuseColor.rgb*.82,vec3(.27,.29,.31),.28*ra*smoothstep(.54,.84,s*.6+s2*.4));roughnessFactor=mix(roughnessFactor,.92,.6);`,
  // la túnica: jirones pesados y caídos que no acaban en línea recta (todo el borde se recorta por encima del pie de la malla, solo en función del ángulo para no dejar trozos en el aire), con lenguas largas asimétricas, pliegues húmedos y sal fina solo en la línea de marea y pliegues
  tela:`${SANGRE_MUERTA}
   float a=rui(vRe*vec3(11.,9.,11.)),b=rui(vRe*vec3(36.,26.,36.)+7.);
   bool mun=(abs(vRe.x)>.32&&vRe.y>.98&&vRe.y<1.22);
   float an=atan(vRe.x-.018,vRe.z-.02);
   vec2 ca=vec2(cos(an),sin(an));
   float borde=.61;
   float dy=1.,pl=0.,o=0.;
   if(!mun){
    if(vRe.y<.96){
     // lenguas anchas y asimétricas que cuelgan con peso (evita dientes rígidos y evita cortar en horizontal al pie de la malla)
     float wAn=an+(rui(vec3(ca*2.2+vec2(1.7,5.3),2.1))-.5)*.85;
     float lob=.5+.5*(sin(wAn*2.+1.15)*.56+sin(wAn*3.-.75)*.44);
     float mac=rui(vec3(ca*1.9+vec2(2.3,4.1),1.7))*.62+rui(vec3(ca*3.6+vec2(7.1,1.9),3.2))*.38;
     float tr=rui(vec3(ca*4.6+vec2(1.4,6.2),2.4));
     float esc=pow(smoothstep(.54,.90,tr),1.8)*.175;
     float fle=rui(vec3(ca*13.+vec2(3.7,8.4),5.1))*.032+rui(vec3(ca*34.+vec2(9.2,2.8),7.3))*.014;
     borde=.612+.088*smoothstep(.15,.85,lob*.55+mac*.45)+esc+fle;
     if(vRe.y<borde)discard;
     dy=vRe.y-borde;
     float des=smoothstep(.022,.0,dy);
     float hilo=.5+.5*sin(an*190.+vRe.y*80.)*sin(vRe.y*280.+b*5.);
     o=des*(.68+.32*hilo);
     // pliegues blandos que caen hacia abajo y dan volumen y peso a cada lengua de tela
     float wCa=smoothstep(.96,.68,vRe.y);
     pl=sin(wAn*7.5+rui(vec3(ca*3.2,vRe.y*2.2))*1.8)*.64+sin(an*15.+rui(vec3(ca*6.2,vRe.y*3.4))*1.5)*.36;
     vec3 dX_=dFdx(-vViewPosition),dY_=dFdy(-vViewPosition),cA_=cross(dY_,normal),cB_=cross(normal,dX_);
     float de_=dot(dX_,cA_);
     float hPl=pl*.0105*wCa+smoothstep(.13,.0,dy)*.0065*(.5+.5*sin(wAn*9.+mac*5.));
     vec3 gPl=dFdx(hPl)*cA_+dFdy(hPl)*cB_;
     gPl*=min(1.,.80*abs(de_)/(length(gPl)+1e-12));
     normal=normalize(abs(de_)*normal-sign(de_)*gPl);
     // el borde de cada jirón se dobla y pesa hacia abajo: la luz resbala en curva, no como cartón plano
     vec3 abajoV=normalize((viewMatrix*vec4(0.,-1.,0.,0.)).xyz);
     normal=normalize(mix(normal,normalize(normal+abajoV*.58),smoothstep(.11,.0,dy)*.62));
    }else if(abs(vRe.x)>.24){
     // orilla de las mangas gastada y oscura, sin recortar aros flotantes alrededor del codo
     float mg=abs(vRe.x)-.295-.016*rui(vec3(vRe.y*16.,vRe.z*16.,4.2));
     o=smoothstep(-.025,.012,mg)*.55;
    }
   }
   float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));
   vec3 colT=mix(diffuseColor.rgb,vec3(l)*vec3(.92,.98,1.06),.58);
   // peso mojado en el bajo de los jirones + claro/oscuro de pliegues verticales para leer la caída
   float mojB=step(vRe.y,.96)*smoothstep(.10,.0,dy);
   colT*=(1.-.38*o)*mix(1.,.46,mojB)*(.96+.24*pl*step(vRe.y,.96));
   // sal fina y a ratos solo en la línea seca por encima del bajo mojado y en el fondo de los pliegues
   float grS=smoothstep(.60,.86,rui(vRe*160.+4.)*.58+rui(vRe*360.)*.42)*smoothstep(.45,.74,rui(vRe*26.+5.));
   float linS=step(vRe.y,.96)*(exp(-pow((dy-.085)/.022,2.))*.90+smoothstep(.15,-.60,pl)*smoothstep(.94,.72,vRe.y)*.55);
   float salT=grS*clamp(linS,0.,1.);
   diffuseColor.rgb=mix(colT,vec3(.33,.36,.38),salT*.30*(1.-o*.8));
   roughnessFactor=mix(mix(.94,.62,mojB),.95,salT);`,
  // el bronce de grebas y sandalias: oscuro y oxidado, con sal fina e intermitente solo en bordes, correas y cercos del cardenillo (nunca manchas blancas en medio)
  bronce:`${SANGRE_MUERTA}
   float vN=rui(vRe*14.)*.58+rui(vRe*44.+2.)*.42;
   float griB=clamp(exp(-pow((vRe.y-.425)/.011,2.))+exp(-pow((vRe.y-.115)/.013,2.))+smoothstep(.045,.012,vRe.y),0.,1.);
   float v=smoothstep(.42,.76,vN+.18*griB);
   float oxBorde=smoothstep(.30,.46,v)*smoothstep(.64,.48,v);
   float grS=smoothstep(.64,.89,rui(vRe*180.+2.)*.55+rui(vRe*420.)*.45)*smoothstep(.48,.76,rui(vRe*34.+7.));
   float sa=grS*clamp(griB*.95+oxBorde*.55,0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb*.58,vec3(.032,.064,.054),v*.62);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.35,.36),sa*.28);
   roughnessFactor=mix(roughnessFactor,.88,max(v*.8,sa));
   metalnessFactor*=1.-.55*v-.65*sa;`,
  // la coraza de lino y cuero: pálida y curada por la sal para recortarse del barro al caer, con sal fina solo en junturas de la cintura, tiras y escote
  cuero:`${SANGRE_MUERTA}
   float a=rui(vRe*16.+1.)*.6+rui(vRe*52.)*.4;
   float jun=clamp(exp(-pow((vRe.y-.975)/.015,2.))*.95+exp(-pow((vRe.y-.815)/.014,2.))*.75+smoothstep(1.31,1.38,vRe.y)*.65,0.,1.);
   float tir=step(vRe.y,.98)*step(.76,vRe.y)*smoothstep(.68,.92,abs(sin(atan(vRe.x-.018,vRe.z-.02)*14.)));
   float grS=smoothstep(.62,.88,rui(vRe*170.+3.)*.55+rui(vRe*390.)*.45)*smoothstep(.46,.74,rui(vRe*30.+2.));
   float s=grS*clamp(jun+tir*.55,0.,1.);
   float lC=dot(diffuseColor.rgb,vec3(.3,.59,.11));
   vec3 lin=mix(diffuseColor.rgb*.78,vec3(lC)*vec3(.88,.90,.86),.42)*(.88+.22*a);
   diffuseColor.rgb=mix(lin,vec3(.34,.36,.37),s*.28);
   roughnessFactor=mix(roughnessFactor,.91,.62);
   float rmC=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.8);
   totalEmissiveRadiance+=vec3(.018,.024,.038)*rmC;`},
 // cómo se tiene: se suma a su postura en cada cuadro. W son los números de la postura e ID, su sitio: hy altura de la cadera, hl y cl ladeo de cadera y pecho, ci pecho adelante, ca cabeza abajo, cr cabeza ladeada, ho hombros arriba, my mano de la espada, dz punta de la espada, uy/fy/ny brazo y caída del escudo. v, a qué velocidad va; t, segundos; e, el enemigo de filo.js
 postura(dt,{W,ID,v,t,e}){const vivo=e&&!/ataca|cae|duele/.test(e.est)?1:.32,p=min(1,v/.75),c=sin(t*2.65),coj=max(0,c)**1.6,f2=e&&e.fase>=2?1:0;
  // encorvado, hombros vencidos y cabeza caída hacia un lado; en fase 2 se agacha más y sube la punta
  W[ID.ci]+=(.16+.05*f2+.08*p*coj)*vivo;W[ID.ca]+=(.15-.06*f2)*vivo;W[ID.cr]+=(.17+.035*sin(t*.65)+.05*p*coj)*vivo;W[ID.ho]-=(.42-.10*f2)*vivo;
  // le pesa el escudo (cae el brazo izquierdo, el disco se inclina abajo y el pecho cede hacia ese lado) y también la mano de la espada
  W[ID.fy]-=(.26-.06*f2)*vivo;W[ID.ny]-=.22*vivo;W[ID.uz]-=.14*vivo;W[ID.my]-=(.08-.045*f2)*vivo;W[ID.dy]-=(.10-.05*f2)*vivo;
  // cojera asimétrica: arrastra la pierna derecha y hunde la cadera izquierda al cargar el peso
  W[ID.hy]-=(.026+.018*f2+.042*p*coj)*vivo;W[ID.hx]+=.045*p*coj*vivo;W[ID.hl]+=(.05+.14*p*coj)*vivo;W[ID.hg]+=(.05+.13*p*(.5+.5*c))*vivo;W[ID.cl]+=(.09+.15*p*coj)*vivo}};
