// LAS CARAS DE CERCA: la piel con sus zonas, los ojos, la sombra del casco y cómo se mueve la boca al hablar. Va dentro del material de la piel de cada hombre (lid-rival.js): ni una llamada de dibujo más.
//   const K=await caras(M,lee)            las dos hojas (datos/lid-cara_c y _n, hechas en horno/lid/cara.py), para los cuatro
//   Object.assign(un,K.un(n,cab))         lo de este hombre: hacia qué lado lleva el barro y los cortes, el color de los ojos y qué le da sombra en la frente
//   CARA_D, CARA_F, CARA_LUZ              declaraciones · color, relieve y ojos · lo que se le hace a la luz ya sumada
//   bocado(gP,I,aB)                      la malla de lo que hay dentro de la boca (dientes, encías, lengua, hueco), el grueso de los labios y las pestañas, para coserla a la piel
//   BOCA_V                                después de CARA_V: la mueca de furia, la lengua · BOCA_F, su color
//   silabas(texto,s) → t → [cuánto se abre, cuánto se estira]
// Cuesta dos lecturas de textura por punto de cara. De lejos (cer_.x a 0) el relieve fino se apaga.
import * as T from 'three';
/** iris: color de fuera; hacia la pupila, más claro y más miel. lado: −1, en espejo (el barro y los cortes, al otro lado: nadie se repite). barro: cuánto le cayó */
const OJOS=[{iris:[.060,.030,.014],lado:-1,barro:.9},{iris:[.080,.068,.038],lado:1,barro:.8},{iris:[.105,.125,.130],lado:1,barro:1.15},{iris:[.050,.026,.013],lado:-1,barro:.7}],
/** lo que da sombra en la cara: a qué altura está el borde (de frente y a los lados), cuánto baja la sombra y cuánto tapan las carrilleras */
BORDES={iso:[1.6065,1.594,.020,.75],pilos:[1.6155,1.598,.017,0],beocio:[1.6180,1.585,.040,.30],cinta:[1.622,1.606,.004,0],pelo:[1.640,1.61,.012,0]};
/** los cortes de cada uno, hasta tres: [x, y (mm desde el entrecejo de los ojos; +x, su izquierda), hacia dónde va, media largura mm]. El primero, si z_>9 (z_=10+giro), deja un reguero seco */
const CORTES=[[[25,32,.55,5.2],[-45,-20,-.85,3.0],[0,0,0,0]],[[45,-24,9.62,5.6],[-52,-33,.75,2.4],[13,-90,.3,2.2]],[[-31,23,11.35,5.0],[3,-15,.16,2.7],[50,-30,-.7,3.2]],[[37,-37,10.75,5.4],[-15,-87,1.2,2.8],[-60,-12,.5,2.0]]];
export async function caras(M,lee){const hoja=async(f,s)=>{const b=new Blob([await lee('lid-cara'+f+'.webp')],{type:'image/webp'}),op={imageOrientation:'none',colorSpaceConversion:'none',premultiplyAlpha:'none'};let im=await createImageBitmap(b,op);if(M.movil){const g=im;im=await createImageBitmap(b,{...op,resizeWidth:g.width*.75,resizeHeight:g.height*.75,resizeQuality:'high'});g.close()}const t=new T.Texture(im);t.flipY=false;t.anisotropy=M.movil?2:8;t.generateMipmaps=true;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t},[c,n]=await Promise.all([hoja('_c',true),hoja('_n',false)]);
 return{un(q,cab){const o=OJOS[q&3],b=BORDES[cab]||BORDES.pelo;return{tCa:{value:c},tCn:{value:n},cer_:{value:new T.Vector4(1,o.lado,o.barro,.04*(q&1))},iris_:{value:new T.Vector3(...o.iris)},cor_:{value:CORTES[q&3].map(c=>new T.Vector4(...c))},cas_:{value:new T.Vector4(...b)}}},tira(){c.dispose();n.dispose()}}}
export const CARA_D=`
uniform sampler2D tCa,tCn;uniform vec4 cer_,cas_;uniform vec3 iris_;uniform vec4 cor_[3];uniform vec2 par;float som_=1.,moC_=0.,piC_=0.,catch_=0.;`;
/** Todo va por el sitio de reposo (vRe) en un cilindro: u, el ángulo alrededor del cuello; v, la altura */
export const CARA_F=`diffuseColor.rgb*=1.-.62*smoothstep(.70,.80,vRe.y)*step(vRe.y,1.)*step(abs(vRe.x-.02),.26);
// el cuello: ni tan pálido ni tan liso como venía
if(ojo<.5&&vBo<1.5&&vRe.y>1.25){float l_=abs(vRe.x-.0265),cu_=smoothstep(1.462,1.444,vRe.y)*smoothstep(1.27,1.43,vRe.y)*smoothstep(.13,.07,l_);if(cu_>.0){float a_=rui(vRe*vec3(60.,34.,60.)),b_=rui(vRe*vec3(260.,170.,260.)),c_=smoothstep(.10,.0,abs(fract(vRe.y*52.+.45*a_)-.5));diffuseColor.rgb*=mix(vec3(1.),vec3(.78,.68,.60)*(.80+.34*a_)*(.90+.20*b_)*(1.-.16*c_*smoothstep(1.405,1.425,vRe.y)),cu_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.055,.036),cu_*.5*smoothstep(.50,.85,a_+.25*b_));roughnessFactor=mix(roughnessFactor,.55+.2*b_,cu_);}}
{float an_=atan(vRe.x-.0265,vRe.z+.01);vec2 u_=vec2(.5+((an_-.025)*cer_.y+.025)/2.8,(1.660-vRe.y+.016*vPa_)/.22)/* al cerrarse, el párpado destapa su piel, pintada donde se ve el ojo */,ux_=dFdx(u_),uy_=dFdy(u_);vec3 X_=dFdx(-vViewPosition),Y_=dFdy(-vViewPosition);
if(ojo<.5&&vBo<1.5&&vRe.y>1.41){float l_=abs(vRe.x-.0265);
 // el casco: cuanto más pegado a su borde, menos cielo; y las carrilleras tapan los lados
 float bo_=mix(cas_.x,cas_.y,smoothstep(.25,1.1,abs(an_)));float hb_=max(bo_-vRe.y,0.),sh_=smoothstep(-.025,.015,vRe.z)*(1.-(1.-.50*exp(-hb_/.0032))*(1.-.66*smoothstep(1.45*cas_.z,-.004,hb_)));/* pegada al borde, casi negra; luego se abre hasta las cejas */
 sh_=1.-(1.-sh_)*(1.-cas_.w*smoothstep(.46,.92,abs(an_))*smoothstep(1.455,1.50,vRe.y));som_=1.-.80*sh_;
 float w_=smoothstep(.015,.10,u_.x)*smoothstep(.985,.90,u_.x)*smoothstep(1.442,1.456,vRe.y)*smoothstep(1.659,1.645,vRe.y);
 if(w_>.002){vec4 c_=textureGrad(tCa,u_,ux_,uy_),n_=textureGrad(tCn,u_,ux_,uy_);piC_=w_;
  vec3 k_=c_.rgb*diffuse*1.24*(1.-.34*smoothstep(1.534,1.512,vRe.y-.82*max(0.,l_-.030))*step(-.5,rasg_.w)*smoothstep(.5,1.,length(vec2((vRe.x-.0265)/.029,(vRe.y-1.5005)/.0105))));
  // los pelos: con la cara afeitada, solo la sombra; con canas, unos sí y otros no
  float ce_=smoothstep(1.578,1.583,vRe.y),pe_=mix(clamp(1.02+rasg_.w*.85,.16,1.),.62,ce_);vec3 h_=mix(BARBA_C,cana_.rgb*.62,cana_.a*.7*step(.45,rui(vRe*vec3(900.,300.,900.))));k_=mix(k_,h_*.75,clamp(c_.a*1.25,0.,1.)*pe_*.90);
    moC_=n_.b*w_;roughnessFactor=mix(roughnessFactor,mix(.56,.15,moC_),w_);
  vec2 m_=vec2((an_-.025)*100.,vRe.y*1000.-1570.);float H_=0.,D_=0.,am_=m_.x*m_.x;
  // la frente: tres pliegues que suben con las cejas y dos cortos en el entrecejo al fruncir. Relajada, casi nada
  {float su_=clamp(rasg_.z*.55,0.,1.),fr_=clamp(-rasg_.z*.62,0.,1.),n_1=rui(vec3(m_.x*.055,4.,1.)),y1=m_.y-3.4*cos(m_.x*.047)-1.6*(n_1-.5),k1=.45+.85*rui(vec3(m_.x*.07,9.,3.)),
   a_=exp(-pow((y1-23.)/(1.15+.5*su_),2.))*smoothstep(44.,24.,abs(m_.x+3.))+.85*exp(-pow((y1-30.8)/(1.2+.5*su_),2.))*smoothstep(50.,30.,abs(m_.x-4.))+.6*exp(-pow((y1-38.6)/1.2,2.))*smoothstep(38.,18.,abs(m_.x+7.));a_*=k1*(.34+.66*su_);
   float v_=exp(-pow((abs(m_.x+.6)-5.0-.12*(m_.y-9.))/(1.35+.6*fr_),2.))*smoothstep(5.,9.5,m_.y)*smoothstep(m_.x>0.?21.:25.,m_.x>0.?14.:17.,m_.y)*(.20+.80*fr_);
   // la furia: de la nariz a la boca, hondo; y a los lados del lomo de la nariz
   float fu_=smoothstep(.18,.6,boca_)*smoothstep(-.1,-.9,rasg_.z),ax_=abs(m_.x),q1=(ax_-17.5-.42*(-37.-m_.y)-.004*pow(m_.y+37.,2.))/2.4,s_1=exp(-q1*q1)*smoothstep(-74.,-60.,m_.y)*smoothstep(-31.,-40.,m_.y),s_2=exp(-pow((ax_-9.5-.35*(m_.y+8.))/1.0,2.))*smoothstep(-15.,-11.,m_.y)*smoothstep(-1.,-6.,m_.y);
   H_-=.00030*a_+.00062*v_+fu_*(.0007*s_1+.0003*s_2);D_=.40*clamp(a_,0.,1.)+.80*v_+fu_*(.32*s_1+.25*s_2);}
  k_*=mix(vec3(1.),vec3(.46,.34,.30),clamp(D_,0.,1.));
  // los cortes, cada uno el suyo: el labio hinchado, la costra a trozos y, el primero, un reguero seco
  {float co=0.,ha=0.,se=0.;for(int i=0;i<3;i++){vec4 c=cor_[i];if(c.w<.5)continue;vec2 p=m_-c.xy;if(dot(p,p)>400.)continue;float re_=step(9.,c.z),g_=c.z-10.*re_,cg=cos(g_),sg=sin(g_);vec2 q=vec2(p.x*cg+p.y*sg,p.y*cg-p.x*sg);float t=q.x/c.w,r1=rui(vec3(q.x*1.1,c.x,3.)),r2=rui(vec3(m_*2.3,c.y)),r3=rui(vec3(m_*.9,c.x));q.y+=c.w*.16*t*t+.8*(r1-.5);
    float en=max(0.,1.-t*t),w=(.24+.80*r1*r1+.22*r2)*sqrt(en),d=abs(q.y);co=max(co,smoothstep(w+.14,w*.45,d)*step(.02,en));ha=max(ha,exp(-pow(d/2.6,2.)-pow(max(0.,abs(t)-.6)/.35,2.)));H_+=.00026*exp(-pow((d-w-.55)/.55,2.))*sqrt(en);se=max(se,smoothstep(.50,.72,r3+.35*exp(-d*d/1.6)-.10)*exp(-pow(d/2.2,2.))*step(abs(t),1.25)*.8);
    if(re_>.5){vec2 o=p-vec2(cg,sg)*c.w*.55*sign(-sg*cg);float l=-o.y,x=o.x-.9*sin(l*.23+c.x)-.05*l;se=max(se,smoothstep(.85,.30,abs(x)/(.70+.45*rui(vec3(l*.5,c.x,1.))))*smoothstep(-.3,1.,l)*smoothstep(15.,8.,l)*(.55+.45*r2));}}
   k_*=mix(vec3(1.),vec3(1.02,.66,.60),ha*.62);k_=mix(k_,vec3(.095,.016,.010)*(.7+.6*rui(vec3(m_*3.1,2.))),se*.72);k_=mix(k_,mix(vec3(.030,.005,.004),vec3(.135,.014,.009),rui(vec3(m_*1.7,5.))),co*.94);H_-=.00030*co-.00010*se;moC_*=1.-max(se,co*.4);}
  // los labios: por dentro, rojos y mojados; cerrados, su raya
  {float lx_=l_/.028,yl_=(vRe.y-1.5012+.0035*lx_*lx_*lx_)*1000.,ab_=smoothstep(.03,.16,boca_),ce_1=smoothstep(1.02,.86,lx_);k_*=1.-vec3(.62,.72,.74)*exp(-pow(yl_/.95,2.))*ce_1*(1.-ab_);float me_=exp(-pow(yl_/2.1,2.))*ce_1*ab_*step(.07,vRe.z);k_=mix(k_,vec3(.215,.052,.042),me_*.70);moC_=max(moC_,me_*.80);roughnessFactor=mix(roughnessFactor,.22,me_*w_);}
  // el relieve: de la pendiente dibujada a cuánto sube en un punto de pantalla
  vec2 g_=n_.xy*2.-1.;g_/=sqrt(max(.08,1.-dot(g_,g_)));g_*=(.12+.98*cer_.x)*w_*vec2(.28,-.22);float hx_=dot(g_,ux_)+dFdx(H_)*w_,hy_=dot(g_,uy_)+dFdy(H_)*w_;vec3 A_=cross(Y_,normal),B_=cross(normal,X_);float d_=dot(X_,A_);vec3 q_=hx_*A_+hy_*B_;q_*=min(1.,1.4*abs(d_)/(length(q_)+1e-12));vec3 n0_=normal;normal=normalize(abs(d_)*normal-sign(d_)*q_);nBla+=(n0_-normal)*.45;
  // el barro: donde es fino, la piel sucia que se trasluce; donde se junta, tierra parda, y solo lo gordo se seca y aclara
  diffuseColor.rgb=mix(diffuseColor.rgb,k_,w_);
  float q=n_.a*cer_.z,b_=smoothstep(.03,.62,q)*w_;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.40,.35,.31)+vec3(.020,.0125,.0075),b_*.86);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.150,.098,.060)*(.75+.5*rui(vRe*vec3(700.))),smoothstep(.50,1.05,q)*w_*.72);roughnessFactor=mix(roughnessFactor,.88,b_);moC_*=1.-b_;
 }
  // las orejas venían coloradas de más
 diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.3,.59,.11))*vec3(1.42,.92,.70),.45*(1.-piC_)*smoothstep(1.49,1.53,vRe.y));
 // la raíz de las pestañas, y el pliegue que se alisa al cerrar
 diffuseColor.rgb*=1.-vec3(.72,.78,.80)*smoothstep(.55,.64,vPb_)*.55;
 // la sombra del casco: fría arriba y con algo de la piel dentro
 diffuseColor.rgb*=mix(vec3(1.),vec3(.31,.27,.275),sh_);
}else if(ojo>.5){/* el ojo, en milímetros. No es blanco: crema, con venas; el iris con su aro oscuro, y los dos párpados echando sombra */
 vec2 e=(vMapUv-.5)*40.,p=e-mira;float r=length(p),a=atan(p.y,p.x),iz_=step(.0265,vRe.x),x2_=e.x*e.x,U_=1.5-10.2*mix(par.y,par.x,iz_)-.020*x2_,L_=-6.1+.018*x2_,na_=e.x*(1.-2.*iz_);
 float fi=rui(vec3(cos(a)*9.,sin(a)*9.,r*.45))*.6+rui(vec3(cos(a)*24.,sin(a)*24.,r*.8+4.))*.5;
 vec3 bl=mix(vec3(.43,.35,.275),vec3(.40,.19,.135),smoothstep(5.,12.5,abs(e.x))*.62);
 float ve_=smoothstep(.040,.0,abs(rui(vec3(e*vec2(.42,1.15),2.))-.5))+.7*smoothstep(.030,.0,abs(rui(vec3(e*vec2(.9,2.1),7.))-.5));bl*=1.-vec3(.10,.42,.44)*ve_*smoothstep(5.2,9.5,abs(e.x));bl=mix(bl,vec3(.36,.13,.10),smoothstep(8.6,11.2,na_));
 vec3 ir=mix(iris_*vec3(1.9,1.45,.90),iris_,smoothstep(2.1,4.0,r))*(.50+1.05*fi)*(.72+.95*smoothstep(1.5,-4.5,p.y));ir*=smoothstep(1.75,2.15,r);ir*=1.-.86*smoothstep(4.5,5.7,r);
 vec3 o_=mix(ir,bl,smoothstep(5.55,6.35,r));
 float s_=mix(.30,1.,smoothstep(U_+.3,U_-2.8,e.y))*mix(.62,1.,smoothstep(L_-.1,L_+1.8,e.y))*mix(.45,1.,smoothstep(12.8,8.,abs(e.x)));
 float li_=exp(-pow((e.y-L_-.30)/.30,2.))*smoothstep(L_+.6,L_+3.4,U_);/* la lágrima, sobre el párpado de abajo */
 diffuseColor.rgb=mix(o_*s_,vec3(.21,.105,.085),li_*.6);roughnessFactor=.07;som_=mix(.55,1.,s_);
 normal=normalize(normal+tbn*vec3(p*.045*smoothstep(6.6,5.2,r)+vec2(0.,.30)*li_,0.));
 // lo que se refleja: el cielo, por debajo de las pestañas, y un punto de luz
 vec3 v_=normalize(vViewPosition),R_=reflect(-v_,normal),ar_=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+vec3(0.,.9,0.));float c_=dot(R_,ar_);catch_=(smoothstep(.18,.52,c_)*smoothstep(.97,.80,c_)*(.55+.45*rui(R_*4.+3.))*.12+smoothstep(.982,.994,dot(R_,normalize(vec3(-.36,.50,.78))))*.80)*smoothstep(U_-.1,U_-1.4,e.y)+li_*.045*smoothstep(11.,7.,abs(e.x));catch_*=smoothstep(.10,.55,dot(v_,normal));}}
`;
/** Después de CARA_V, en la piel y en el pelo: la mueca de quien ataca gritando (sube el labio y enseña los colmillos, baja el de abajo, tira de las comisuras, hincha el carrillo y entorna los ojos), y la lengua, que sube con la e y la i y se recoge con la o y la u */
export const BOCA_V=`{float l_=abs(position.x-.0265),s_=sign(position.x-.0265),y_=position.y,de_=smoothstep(.040,.075,position.z),fu_=smoothstep(.18,.6,boca_)*smoothstep(-.1,-.9,rasg_.z);
 if(aB<1.5){fu_*=de_*.74;/* entera parecía una careta */float up_=(1.-qj_)*smoothstep(1.536,1.508,y_)*smoothstep(.040,.022,l_)*step(1.494,y_),ba_=qj_*smoothstep(1.478,1.493,y_)*smoothstep(.034,.018,l_),ml_=exp(-pow((y_-1.5)/.014,2.))*smoothstep(.008,.024,l_)*smoothstep(.050,.030,l_),al_=exp(-pow((y_-1.538)/.010,2.)-pow((l_-.016)/.009,2.)),ca_=exp(-pow((y_-1.546)/.015,2.)-pow((l_-.038)/.014,2.)),pa_=exp(-pow((y_-1.5635)/.0034,2.))*smoothstep(.020,.012,abs(l_-.035));
  transformed+=fu_*(up_*vec3(0.,.0042+.0032*exp(-pow((l_-.015)/.008,2.)),.0014)+ba_*vec3(0.,-.0062,.0008)+ml_*vec3(s_*.0060,-.0004,-.0004)+al_*vec3(s_*.0015,.0021,.0006)+ca_*vec3(s_*.0008,.0036,.0026)+pa_*vec3(0.,.0019,.0004));
  {float f2=smoothstep(-1.,-1.7,rasg_.z)*de_*exp(-pow((y_-1.592)/.012,2.));transformed+=f2*vec3(-s_*.0018*smoothstep(.030,.012,l_),mix(.0006,-.0046,smoothstep(.040,.016,l_)),.0016*smoothstep(.030,.012,l_));}/* la ceja entera se echa encima del ojo */
 }else if(aB>3.5&&aB<5.5)transformed.x+=s_*l_*(.30*fu_+.10*boca_);else if(aB>5.5&&aB<7.5){float t_=smoothstep(.052,.080,position.z);transformed.y+=t_*(.0042*max(lab_,0.)-.0016*max(-lab_,0.)+.0012*boca_);transformed.z+=t_*.0034*lab_;}}
`;
/** aB: 2 los dientes de arriba, 3 los de abajo, 4 a 5 el hueco, 6 a 7 la lengua, 8 la raya de las pestañas y 8,6 cada pestaña. Lo hondo se pierde en rojo oscuro, no en negro */
export const BOCA_F=`if(vBo>7.5){if(vBo>8.3&&cer_.x<.30)discard;diffuseColor.rgb=vRe.y<1.5682&&vPb_<.01?vec3(.085,.045,.034):vec3(.036,.022,.015);roughnessFactor=.62;}
else if(vBo>5.5){float h_=smoothstep(.048,.082,vRe.z),x_=vRe.x-.0265;vec3 c_=mix(vec3(.36,.105,.082),vec3(.46,.190,.155),smoothstep(.45,.75,rui(vRe*vec3(900.,900.,700.)))*.55+.3*h_)*(1.-.30*exp(-pow(x_/.0011,2.)));diffuseColor.rgb=c_*(.22+1.05*h_*h_)*mix(.45,1.,smoothstep(.05,.45,boca_));roughnessFactor=.5;}
else if(vBo>3.5){float h_=smoothstep(.046,.088,vRe.z);diffuseColor.rgb=mix(vec3(.075,.011,.008),mix(vec3(.34,.066,.050),vec3(.36,.115,.090),smoothstep(1.502,1.509,vRe.y)),h_*h_)*mix(.55,1.,smoothstep(.05,.45,boca_))*mix(1.,.40,smoothstep(.012,.024,abs(vRe.x-.0265)));roughnessFactor=.7;}
else if(vBo>1.5){bool ab_=vBo>2.5;float x_=vRe.x-.0265,la_=1.5010+.0024*boca_,n_=aR(vec3(floor((x_+.05)*(ab_?205.:142.)),ab_?5.:2.,7.)),ao_=vTe.w,y_=vRe.y;
 vec3 t_=vec3(.45,.355,.235)*(.86+.22*n_)*mix(vec3(1.),vec3(.80,.66,.46),smoothstep(ab_?1.4925:1.5015,ab_?1.4895:1.5055,y_)/* hacia la encía, más amarillo */)*(.90+.2*rui(vRe*vec3(700.,130.,700.)));
 if(vTe.x>1.)t_=vec3(.30,.080,.064)*(.85+.3*rui(vRe*500.));
 diffuseColor.rgb=t_*mix(vec3(.16,.07,.05),vec3(1.),ao_)*mix(.22,1.,smoothstep(.066,.089,vRe.z))*(ab_?mix(.35,.85,smoothstep(.12,.55,boca_)):mix(.42,1.,smoothstep(-.0004,.0032,la_-y_))/* la sombra del labio */*mix(.45,1.,smoothstep(.04,.35,boca_)));roughnessFactor=mix(.5,.30,ao_);}
else if(!gl_FrontFacing&&vRe.y>1.44&&vRe.y<1.54){diffuseColor.rgb=vec3(.15,.030,.022)*smoothstep(.02,.095,vRe.z);roughnessFactor=.6;}
`;
/** Lo de dentro de la boca y las pestañas, en una malla que se cose a la piel (ni una llamada más). gP: la piel; I: los triángulos de la cara; aB: cuánto baja cada punto con la mandíbula */
export function bocado(gP,I,aB){const{PI,sin,cos,abs,hypot,sign,min,max}=Math,P=gP.attributes.position,Q=gP.attributes.aP,az=(i=>()=>(i=(i*16807)%2147483647)/2147483647)(1931),g=new T.BufferGeometry(),p=[],n=[],b=[],q=[],a=[],X=[];
 const pon=(x,y,z,nx,ny,nz,c,ao=1,en=0,ap=null)=>{p.push(x,y,z);const l=hypot(nx,ny,nz)||1;n.push(nx/l,ny/l,nz/l);b.push(c);q.push(ao,en);a.push(...(ap||[0,0,0]));return p.length/3-1},cose=(o,nu,nv)=>{for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=o+j*(nu+1)+i,m=k+nu+1;X.push(k,k+1,m,k+1,m+1,m)}};
 // ---- los dientes, uno a uno: cinco por lado, del centro atrás. [ancho, cuánto baja de más, punta] en milímetros. Algo torcidos y desiguales
 const AR=[[[8.4,.1,0],[6.5,-.45,0],[7.4,.15,.55],[6.8,-.45,.2],[6.8,-.8,.1]],[[5.3,0,0],[5.8,0,0],[6.7,.1,.4],[6.8,-.4,.2],[7,-.8,.1]]];
 for(const ab of[0,1]){const K=ab?60:52,z0=ab?.0886:.0908,arco=x=>[.0265+x,z0-K*x*x],enc=ab?1.4895:1.5075,filo=ab?1.4958:1.4957,cd=ab?3:2,se=ab?-1:1;
  for(const l of[-1,1]){let s=.0001;AR[ab].forEach(([w,ba,pu])=>{w/=1000;const co=1/hypot(1,2*K*(s+w*.4)),xc=(s+w*.5*co)*l;s+=w*co*1.0;const gi=(az()-.5)*.26,de=(az()-.5)*.0009,lo=(ba+(az()-.5)*.42)/1000,la=(az()-.5)*.07,o=p.length/3,[cx,cz]=arco(xc),t=Math.atan(-2*K*xc)+gi;
    for(let j=0;j<=4;j++)for(let i=0;i<=4;i++){const u=i/2-1,v=j/4/* 0 encía, 1 filo */,an=w*.515*(.80+.20*sin(min(1,v*1.25)*PI/2)-.05*v**6),e=v**5*(u*u*.45+u**6*.75)*(.0011+pu*.0009)-pu*.0006*v**5*(1-u*u),yy=enc+(filo-se*lo-enc)*v+se*e+la*u*w*.5*v,sa=.0013*(1-u*u)+.0007*sin(v*PI*.8)-.0010*v**6-(abs(u)>.9?.0008:0),du=u*an;
     pon(cx+du*cos(t)-sa*sin(t),yy,cz+du*sin(t)+sa*cos(t)+de,u*.85*cos(t)-sin(t),-se*.35*v**3,cos(t)+u*.85*sin(t),cd,(abs(u)>.9?.55:1)*(v<.2?.62:1))}cose(o,4,4)})}
  // la encía, por delante de las raíces y con sus ondas
  const o=p.length/3,N=22;for(let j=0;j<=2;j++)for(let i=0;i<=N;i++){const x=(i/N*2-1)*.0245,[cx,cz]=arco(x),t=Math.atan(-2*K*x),y=ab?[1.4918,1.4888,1.4850][j]:[1.5046,1.5080,1.5125][j],f=[.0010,.0021,.0016][j];pon(cx-f*sin(t),y+(j?0:se*.0007*cos(x*2*PI/(ab?.0060:.0071))),cz+f,-sin(t),j?0:-se*.6,cos(t),cd,j?1:.7,.45)}cose(o,N,2)}
 // ---- la lengua: ancha, con la punta redonda y un surco
 {const o=p.length/3,nu=8,nv=7;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*2-1,v=j/nv,r=.0168*Math.sqrt(max(0,1-max(0,(v-.55)/.45)**2.4))+.0001,z=.048+.0345*v,x=u*r,al=.0052*(1-u*u)*sin(min(1,(1-v)*2.6+.05)*PI/2)-.0009*Math.exp(-((u/.14)**2)),y=1.4898+al+.0015*sin(v*PI);pon(.0265+x,y,z,u*.55,.9,.15+.8*max(0,v-.75)*3,6.92)}cose(o,nu,nv)}
 // ---- el hueco: una bolsa cosida por detrás de los labios
 {const o=p.length/3,m=18;for(let i=0;i<=6;i++)for(let j=0;j<=m;j++){const f=i/6*PI/2,t=j/m*2*PI,r=i===6?0:cos(f)**.7,x=cos(t)*r,y=sin(t)*r;pon(.0265+.0275*x,1.5005+.0145*y,.0875-.044*sin(f)-.010*cos(t)**2*r,-x*.6,-y*.6,.7,4.5-.5*y);if(i&&j){const c=o+(i-1)*(m+1)+j-1,d=c+m+1;X.push(c,c+1,d,c+1,d+1,d)}}}
 // ---- orillas de la cara: la de la boca y las de los ojos, y los anillos que las rodean
 const re=new Map(),r=new Map(),K=v=>{const k=Math.round(P.getX(v)*2e4)+','+Math.round(P.getY(v)*2e4)+','+Math.round(P.getZ(v)*2e4);if(!re.has(k))re.set(k,v);return re.get(k)},ar=new Map(),V=new Map(),ve=(x,y)=>(V.get(x)||V.set(x,new Set).get(x)).add(y);for(const v of I)if(!r.has(v))r.set(v,K(v));
 for(let i=0;i<I.length;i+=3)for(let j=0;j<3;j++){const x=r.get(I[i+j]),y=r.get(I[i+(j+1)%3]);if(x===y)continue;const k=min(x,y)*1e6+max(x,y);ar.set(k,(ar.get(k)||0)+1);ve(x,y);ve(y,x)}
 const W=new Map();for(const[k,c]of ar)if(c===1){const x=Math.floor(k/1e6),y=k%1e6;for(const[u,w]of[[x,y],[y,x]])(W.get(u)||W.set(u,[]).get(u)).push(w)}
 const vis=new Set(),orillas=[];for(const v0 of W.keys()){if(vis.has(v0))continue;const o=[];let c=v0;while(c!==undefined){vis.add(c);o.push(c);c=W.get(c).find(w=>!vis.has(w))}orillas.push(o)}
 const me=(o,k)=>o.reduce((s,v)=>s+P.getComponent(v,k),0)/o.length;
 for(const o of orillas){const y=me(o,1),z=me(o,2),x=me(o,0);
  if(o.length>8&&z>.08&&abs(y-1.5)<.006&&abs(x-.0265)<.01){/* el grueso del labio: la orilla se vuelve hacia dentro */const h=o.length,k0=p.length/3;for(let j=0;j<4;j++)for(let i=0;i<h;i++){const v=o[i],B=aB[v],s=1-2*B,X_=P.getX(v)-.0265,d=[0,.0010,.0026,.0052][j],su=[0,-.0005,-.0002,.0024][j];pon(.0265+X_*(1-d*36),P.getY(v)+s*su,P.getZ(v)-d,0,[-.35,-.8,-1,-.7][j]*s,[.9,.6,.15,.1][j],B,[.95,.6,.35,.12][j])}
   for(let j=0;j<3;j++)for(let i=0;i<h;i++){const c=k0+j*h+i,d=k0+j*h+(i+1)%h;X.push(c,d,c+h,d,d+h,c+h)}}
  else if(o.length>20&&z>.075&&abs(y-1.5705)<.004){/* las pestañas: del tercer anillo, que es el canto de fuera de cada párpado */let an=new Set(o);const ya=new Set(o);for(let k=0;k<3;k++){const s=new Set();for(const v of an)for(const w of V.get(v))if(!ya.has(w)){s.add(w);ya.add(w)}an=s}
   const xo=.0265+sign(x-.0265)*.0348,L=[...an].sort((u,w)=>abs(P.getX(u)-.0265)-abs(P.getX(w)-.0265)),ap=v=>[Q.getX(v),Q.getY(v),Q.getZ(v)],ba=v=>Q.getY(v)<-.015;
   for(const ar_ of[1,0]){const S=L.filter(v=>ar_?ba(v):!ba(v)&&P.getY(v)<1.5682).map(v=>[P.getX(v),P.getY(v),P.getZ(v),...ap(v)]);if(S.length<5)continue;const en=u=>{const t=u*(S.length-1),i=min(S.length-2,Math.floor(t)),f=t-i;return S[i].map((c,k)=>c+(S[i+1][k]-c)*f)};
    const o1=p.length/3,N=16;/* la raya, seguida */for(let j=0;j<2;j++)for(let i=0;i<=N;i++){const u=i/N,c=en(u),ta=min(1,min(u,1-u)*6+.12)*(ar_?1:.45);pon(c[0],c[1]+(ar_?(j?-.00016:.00040*ta):(j?-.00006*ta:.00014)),c[2]+.00035,0,ar_?-.2:.3,1,8,1,0,c.slice(3))}for(let i=0;i<N;i++){const c=o1+i;X.push(c,c+N+1,c+1,c+1,c+N+1,c+N+2)}
    const M_=ar_?36:12;for(let i=0;i<M_;i++){const u=.05+.92*(i+az()*.7)/M_,c=en(u),fx=c[0]-xo,fz=.022,fl=hypot(fx,fz),lo=(ar_?.0036+.0022*u*sin(min(1,(1.12-u)*4)*PI/2):.0017)*(.7+.6*az()),dx=fx/fl*(.55+.5*u)+(az()-.5)*.22,dz=fz/fl,w=ar_?.00019:.00014,s=ar_?1:-.8,z=c[2]+.0003,at=c.slice(3),am=[...at],af=[...at];if(ar_){am[1]=max(-1,am[1]-.0012/.016*-at[1]/.64);af[1]=max(-1,af[1]-.0052/.016*-at[1]/.64)}
      const c0=pon(c[0]-w,c[1],z,0,.3,1,8.6,1,0,at),c1=pon(c[0]+w,c[1],z,0,.3,1,8.6,1,0,at),c2=pon(c[0]+dx*lo*.55-w*.8,c[1]+s*lo*.10,z+dz*lo*.55,0,.3,1,8.6,1,0,am),c3=pon(c[0]+dx*lo*.55+w*.8,c[1]+s*lo*.10,z+dz*lo*.55,0,.3,1,8.6,1,0,am),c4=pon(c[0]+dx*lo,c[1]+s*lo*.50,z+dz*lo*.86,0,.3,1,8.6,1,0,af);X.push(c0,c1,c2,c1,c3,c2,c2,c3,c4)}}}}
 for(const[k,v,m]of[['position',p,3],['normal',n,3],['aB',b,1]])g.setAttribute(k,new T.Float32BufferAttribute(v,m));
 /* del hueso de la cabeza. El dibujo, uno cualquiera, pero que cambie: sin él no hay relieve que calcular */
 return{g,I:X,f:(A,w,_,v)=>{A.aI[0][w*4]=35;A.aW[0][w*4]=255;const Z=A.aQ[0];Z[w*4]=q[v*2+1]*255;Z[w*4+1]=1;Z[w*4+3]=q[v*2]*255;const U=A.uv[0],k=U instanceof Float32Array?1:65535;U[w*2]=(.3+p[v*3]*2)*k;U[w*2+1]=(.3+(p[v*3+1]-1.45)*2+p[v*3+2]*1.3)*k;for(let i=0;i<3;i++){A.normal[0][w*4+i]=Math.round(n[v*3+i]*127);A.aP[0][w*4+i]=Math.round(a[v*3+i]*127)}}}}
/** lo que dice, sílaba a sílaba: cada vocal con su boca, y los labios se tocan de verdad en la m, la b y la p. → t → [abierta, ancha] */
const VO={a:[1,.15],e:[.62,.6],i:[.34,.9],o:[.68,-.8],u:[.32,-1]};
export function silabas(texto,s){const K=[[0,.02,0]];let t=.05,w=0;for(const c of texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')){const v=VO[c];if(v){t+=.075;K.push([t,v[0],w=v[1]]);t+=.075}else if(/[mbp]/.test(c)){t+=.045;K.push([t,-.05,w*.3]);t+=.035}else if(/[.,!?]/.test(c)){t+=.07;K.push([t,.03,0]);t+=.16}else if(c>='a'&&c<='z'){t+=.02;K.push([t,.20,w*.7]);t+=.03}}K.push([t+=.05,.03,0]);const k=s/t;let i=0;
 return u=>{u=Math.max(0,u/k);if(K[i][0]>u)i=0;while(i<K.length-2&&K[i+1][0]<u)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],f=Math.min(1,Math.max(0,(u-a[0])/(b[0]-a[0]||1))),q=f*f*(3-2*f);return[Math.max(0,a[1]+(b[1]-a[1])*q),a[2]+(b[2]-a[2])*q]}}
/** lo que dice el compañero, por orden (cap-lid.js) */
export const FRASES=['Eh. Mírame.','Respira. Estás vivo.','Arriba. Quedan más.','Coge tu espada.'];
/** después de sumar las luces: bajo el casco falta cielo, y lo que queda en sombra tira al azul del cielo, no al naranja */
export const CARA_LUZ=`if(ojo>.5){reflectedLight.indirectSpecular*=.4;reflectedLight.indirectDiffuse*=som_;reflectedLight.directDiffuse*=som_;reflectedLight.indirectSpecular+=vec3(.92,.98,1.08)*catch_;}
else if(vBo<1.5&&vRe.y>1.41){reflectedLight.indirectDiffuse*=mix(vec3(.32,.345,.385),vec3(1.),som_);reflectedLight.indirectSpecular*=som_*(1.+2.0*moC_);reflectedLight.directDiffuse*=mix(.45,1.,som_);
 float l_=dot(reflectedLight.indirectDiffuse,vec3(.3,.59,.11));reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,l_*vec3(.94,.98,1.10),.05+.10*(1.-som_));l_=dot(reflectedLight.directDiffuse,vec3(.3,.59,.11));reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,l_*vec3(1.16,.97,.78),.38);}
`;
