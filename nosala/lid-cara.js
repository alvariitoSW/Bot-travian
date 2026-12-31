// LAS CARAS DE CERCA: la piel con sus zonas, los ojos, la sombra del casco y cómo se mueve la boca al hablar. Va dentro del material de la piel de cada hombre (lid-rival.js): ni una llamada de dibujo más.
//   const K=await caras(M,lee)            las dos hojas (datos/lid-cara_c y _n, hechas en horno/lid/cara.py), para los cuatro
//   Object.assign(un,K.un(n,cab))         lo de este hombre: hacia qué lado lleva el barro y los cortes, el color de los ojos y qué le da sombra en la frente
//   CARA_D, CARA_F, CARA_LUZ              declaraciones · color, relieve y ojos · lo que se le hace a la luz ya sumada
//   silabas(texto,s) → t → [cuánto se abre, cuánto se estira]
// Cuesta dos lecturas de textura por punto de cara. De lejos (cer_.x a 0) el relieve fino se apaga.
import * as T from 'three';
/** iris: color de fuera; hacia la pupila, más claro y más miel. lado: −1, en espejo (el barro y los cortes, al otro lado: nadie se repite). barro: cuánto le cayó */
const OJOS=[{iris:[.060,.030,.014],lado:-1,barro:.9},{iris:[.080,.068,.038],lado:1,barro:.8},{iris:[.105,.125,.130],lado:1,barro:1.15},{iris:[.050,.026,.013],lado:-1,barro:.7}],
/** lo que da sombra en la cara: a qué altura está el borde (de frente y a los lados), cuánto baja la sombra y cuánto tapan las carrilleras */
BORDES={iso:[1.6065,1.594,.020,.75],pilos:[1.6155,1.598,.017,0],beocio:[1.6180,1.585,.040,.30],cinta:[1.622,1.606,.004,0],pelo:[1.640,1.61,.012,0]};
export async function caras(M,lee){const hoja=async(f,s)=>{const b=new Blob([await lee('lid-cara'+f+'.webp')],{type:'image/webp'}),op={imageOrientation:'none',colorSpaceConversion:'none',premultiplyAlpha:'none'};let im=await createImageBitmap(b,op);if(M.movil){const g=im;im=await createImageBitmap(b,{...op,resizeWidth:g.width*.75,resizeHeight:g.height*.75,resizeQuality:'high'});g.close()}const t=new T.Texture(im);t.flipY=false;t.anisotropy=M.movil?2:8;t.generateMipmaps=true;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t},[c,n]=await Promise.all([hoja('_c',true),hoja('_n',false)]);
 return{un(q,cab){const o=OJOS[q&3],b=BORDES[cab]||BORDES.pelo;return{tCa:{value:c},tCn:{value:n},cer_:{value:new T.Vector4(1,o.lado,o.barro,.04*(q&1))},iris_:{value:new T.Vector3(...o.iris)},cas_:{value:new T.Vector4(...b)}}},tira(){c.dispose();n.dispose()}}}
export const CARA_D=`
uniform sampler2D tCa,tCn;uniform vec4 cer_,cas_;uniform vec3 iris_;uniform vec2 par;float som_=1.,moC_=0.,piC_=0.,catch_=0.;`;
/** Todo va por el sitio de reposo (vRe) en un cilindro: u, el ángulo alrededor del cuello; v, la altura */
export const CARA_F=`diffuseColor.rgb*=1.-.62*smoothstep(.70,.80,vRe.y)*step(vRe.y,1.)*step(abs(vRe.x-.02),.26);
{float an_=atan(vRe.x-.0265,vRe.z+.01);vec2 u_=vec2(.5+((an_-.025)*cer_.y+.025)/2.8,(1.660-vRe.y)/.22),ux_=dFdx(u_),uy_=dFdy(u_);vec3 X_=dFdx(-vViewPosition),Y_=dFdy(-vViewPosition);
if(ojo<.5&&vBo<1.5&&vRe.y>1.41){float l_=abs(vRe.x-.0265);
 // el casco: cuanto más pegado a su borde, menos cielo; y las carrilleras tapan los lados
 float bo_=mix(cas_.x,cas_.y,smoothstep(.25,1.1,abs(an_)));som_=1.-.62*exp(-max(bo_-vRe.y,0.)/cas_.z)*step(.03,vRe.z);som_*=1.-cas_.w*smoothstep(.72,1.15,abs(an_))*smoothstep(1.455,1.50,vRe.y);
 float w_=smoothstep(.015,.10,u_.x)*smoothstep(.985,.90,u_.x)*smoothstep(1.442,1.456,vRe.y)*smoothstep(1.659,1.645,vRe.y);
 if(w_>.002){vec4 c_=textureGrad(tCa,u_,ux_,uy_),n_=textureGrad(tCn,u_,ux_,uy_);piC_=w_;
  vec3 k_=c_.rgb*diffuse*1.24*(1.-.34*smoothstep(1.534,1.512,vRe.y-.82*max(0.,l_-.030))*step(-.5,rasg_.w)*smoothstep(.5,1.,length(vec2((vRe.x-.0265)/.029,(vRe.y-1.5005)/.0105))));
  // los pelos: con la cara afeitada, solo la sombra; con canas, unos sí y otros no
  float ce_=smoothstep(1.578,1.583,vRe.y),pe_=mix(clamp(1.02+rasg_.w*.85,.16,1.),.62,ce_);vec3 h_=mix(BARBA_C,cana_.rgb*.62,cana_.a*.7*step(.45,rui(vRe*vec3(900.,300.,900.))));k_=mix(k_,h_*.75,clamp(c_.a*1.25,0.,1.)*pe_*.90);
  diffuseColor.rgb=mix(diffuseColor.rgb,k_,w_);
  moC_=n_.b*w_;roughnessFactor=mix(roughnessFactor,mix(.56,.15,moC_),w_);
  // el relieve: de la pendiente dibujada a cuánto sube en un punto de pantalla
  vec2 g_=n_.xy*2.-1.;g_/=sqrt(max(.08,1.-dot(g_,g_)));g_*=(.12+.98*cer_.x)*w_*vec2(.28,-.22);float hx_=dot(g_,ux_),hy_=dot(g_,uy_);vec3 A_=cross(Y_,normal),B_=cross(normal,X_);float d_=dot(X_,A_);vec3 q_=hx_*A_+hy_*B_;q_*=min(1.,1.4*abs(d_)/(length(q_)+1e-12));vec3 n0_=normal;normal=normalize(abs(d_)*normal-sign(d_)*q_);nBla+=(n0_-normal)*.45;
  // barro seco: una mancha parda donde es fino y una costra clara donde es gordo
  float q=n_.a*cer_.z,b_=smoothstep(.10,.42,q)*w_;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.120,.066,.036),vec3(.205,.132,.076),smoothstep(.35,.95,q)),b_*.72);roughnessFactor=mix(roughnessFactor,.92,b_);moC_*=1.-b_;
 }
  // las orejas venían coloradas de más
 diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.3,.59,.11))*vec3(1.42,.92,.70),.45*(1.-piC_)*smoothstep(1.49,1.53,vRe.y));
 // el entrecejo al enfadarse y la frente al asustarse: hondos y anchos, no rayas
 {float d_=step(.055,vRe.z),e_=exp(-pow((l_-.0066-.10*max(0.,vRe.y-1.592))/.0026,2.))*smoothstep(1.578,1.588,vRe.y)*smoothstep(1.618,1.602,vRe.y)*clamp(.10-rasg_.z*.36,0.,.55),f_=pow(.5+.5*sin((vRe.y-.010*cos(l_*70.))*1150.),5.)*smoothstep(1.603,1.609,vRe.y)*smoothstep(1.650,1.635,vRe.y)*smoothstep(.050,.030,l_)*clamp(rasg_.z*.24,0.,.45);diffuseColor.rgb*=1.-d_*vec3(.52,.62,.66)*clamp(e_+f_,0.,1.);}
 // el canto del párpado de arriba: la raíz de las pestañas
 diffuseColor.rgb*=1.-vec3(.70,.76,.78)*smoothstep(.47,.60,vPb_)*(1.-smoothstep(.02,.30,vPa_));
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
/** dentro de la boca, a oscuras; los dientes, uno a uno y redondos por abajo, con su encía. aB 2 y 3, los de arriba y los de abajo; de 4 en adelante, el hueco y la lengua */
export const BOCA_F=`if(vBo>3.5){float h_=smoothstep(.052,.088,vRe.z),l_=smoothstep(4.62,4.8,vBo)*smoothstep(.016,.010,abs(vRe.x-.0265))*smoothstep(.5,.75,h_);diffuseColor.rgb=mix(vec3(.16,.035,.027),vec3(.36,.125,.10),l_)*(.12+.60*h_*h_);roughnessFactor=mix(.75,.35,l_);}
else if(vBo>1.5){bool ab_=vBo>2.5;float x_=vRe.x-.0265,q_=x_*(ab_?172.:(118.+320.*abs(x_))),i_=floor(q_+.5),d_=abs(q_-i_)*2.,n_=aR(vec3(i_*3.1,ab_?5.:2.,7.)),y_=ab_?vRe.y:-vRe.y,c_=(ab_?1.4972:-1.4962)-.0003*n_-.0008*d_*d_*d_/* el canto, redondo */;if(y_>c_)discard;
 float g_=smoothstep(.0052,.0066,c_-y_-.0014*d_*d_);vec3 t_=vec3(.36,.270,.180)*(.80+.30*n_)*(1.-.62*smoothstep(.62,1.,d_))*(.86+.2*rui(vRe*vec3(500.,120.,500.)));t_=mix(t_,vec3(.26,.075,.062),g_);diffuseColor.rgb=t_*mix(.25,1.,smoothstep(.070,.091,vRe.z))*mix(.30,.92,smoothstep(.06,.50,boca_))/* con la boca casi cerrada, a la sombra del labio */;roughnessFactor=.22;}
else if(!gl_FrontFacing&&vRe.y>1.44&&vRe.y<1.54){diffuseColor.rgb=vec3(.11,.022,.017)*smoothstep(.02,.095,vRe.z);roughnessFactor=.6;}
`;
/** lo que dice, sílaba a sílaba: cada vocal con su boca, y los labios se tocan de verdad en la m, la b y la p. → t → [abierta, ancha] */
const VO={a:[1,.15],e:[.62,.6],i:[.34,.9],o:[.68,-.8],u:[.32,-1]};
export function silabas(texto,s){const K=[[0,.02,0]];let t=.05,w=0;for(const c of texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')){const v=VO[c];if(v){t+=.075;K.push([t,v[0],w=v[1]]);t+=.075}else if(/[mbp]/.test(c)){t+=.045;K.push([t,-.05,w*.3]);t+=.035}else if(/[.,!?]/.test(c)){t+=.07;K.push([t,.03,0]);t+=.16}else if(c>='a'&&c<='z'){t+=.02;K.push([t,.20,w*.7]);t+=.03}}K.push([t+=.05,.03,0]);const k=s/t;let i=0;
 return u=>{u=Math.max(0,u/k);if(K[i][0]>u)i=0;while(i<K.length-2&&K[i+1][0]<u)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],f=Math.min(1,Math.max(0,(u-a[0])/(b[0]-a[0]||1))),q=f*f*(3-2*f);return[Math.max(0,a[1]+(b[1]-a[1])*q),a[2]+(b[2]-a[2])*q]}}
/** lo que dice el compañero, por orden (cap-lid.js) */
export const FRASES=['Eh. Mírame.','Respira. Estás vivo.','Arriba. Quedan más.','Coge tu espada.'];
/** después de sumar las luces: bajo el casco falta cielo, y lo que queda en sombra tira al azul del cielo, no al naranja */
export const CARA_LUZ=`if(ojo>.5){reflectedLight.indirectSpecular*=.4;reflectedLight.indirectDiffuse*=som_;reflectedLight.directDiffuse*=som_;reflectedLight.indirectSpecular+=vec3(.92,.98,1.08)*catch_;}
else if(vBo<1.5&&vRe.y>1.41){reflectedLight.indirectDiffuse*=mix(vec3(.32,.345,.385),vec3(1.),som_);reflectedLight.indirectSpecular*=som_*(1.+2.6*moC_);reflectedLight.directDiffuse*=mix(.45,1.,som_);
 float l_=dot(reflectedLight.indirectDiffuse,vec3(.3,.59,.11));reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,l_*vec3(.94,.98,1.10),.05+.10*(1.-som_));l_=dot(reflectedLight.directDiffuse,vec3(.3,.59,.11));reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,l_*vec3(1.16,.97,.78),.38);}
`;
