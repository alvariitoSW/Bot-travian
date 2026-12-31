// Los doscientos que reman en la nave, cuatro en cada remo, y los que van en cubierta. Las mallas salen de horno/remeros (la piel, la ropa, el pelo y los puños del soldado, en cuatro tallas).
// Aquí se calcula una vez el gesto entero de cada sitio (32 cuadros de palada × 4 sitios × 3 maneras) con las manos puestas en el remo por las cuentas del remo, y la tarjeta lo lee de una hoja.
//   const G=await remeros(lee);  nave(G)…   ·   prueba(G) dice cuánto se separan las manos del remo y si alguien se mete en alguien
import * as T from 'three';import {esqueleto,J,PA,NJ,qrot,qeje,qmul,qde,qinv,slerp} from './cuerpo.js';
const{sin,cos,abs,PI,min,max,hypot,sqrt,atan2,asin}=Math,cl=(x,a,b)=>min(b,max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)},lp=(a,b,t)=>a+(b-a)*t;
const n3=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)},x3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],m3=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),d3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// las articulaciones del soldado en reposo (las mismas de barco.js)
const JUN=[[.018,.95,0],[.018,.985,-.03],[.018,1.1,-.04],[.018,1.2,-.04],[.018,1.455,-.02],[.018,1.525,-.005],[.018,1.585,.015],[.045,1.405,.01],[.196,1.378,-.012],[.353,1.193,.016],[.478,1.064,.204],[-.009,1.405,.01],[-.168,1.378,-.012],[-.334,1.173,.014],[-.479,1.064,.204],[.118,.9,-.004],[.166,.495,.004],[.211,.085,-.038],[-.082,.9,-.004],[-.106,.495,.004],[-.137,.085,-.038]];
export const FILAS=25,zB=i=>-12.5+i,XH=[.98,1.62,2.26,2.90],TOL=[3.90,.72,-.45],PALA=.42,NF=32,MAN=3;
export const pal=f=>{f-=Math.floor(f);return f<PALA?ss(0,PALA,f):1-ss(PALA,1,f)},hon=f=>{f-=Math.floor(f);return ss(0,.12,f)*(1-ss(.36,.50,f))};
/** los dos ángulos del remo en una fase: en planta (b) y hacia abajo (a) */
export const remo=f=>({b:lp(-.150,.178,pal(f)),a:lp(.159,.262,hon(f))});
const GP=`float pal(float f){f=fract(f);return f<${PALA}?smoothstep(0.,${PALA},f):1.-smoothstep(${PALA},1.,f);}float hon(float f){f=fract(f);return smoothstep(0.,.12,f)*(1.-smoothstep(.36,.50,f));}`;
/** un punto del remo a «l» metros del tolete hacia dentro, en los ejes del hombre c (x hacia fuera cambiada: él mira a popa) */
const enRemo=(f,l,c)=>{const{a,b}=remo(f),x=TOL[0]-l*cos(a)*cos(b),y=TOL[1]+l*sin(a),z=TOL[2]+l*cos(a)*sin(b);return[-(x-XH[c]),y,-z]},ejeRemo=f=>{const{a,b}=remo(f);return[cos(a)*cos(b),sin(a),-cos(a)*sin(b)]};// hacia el pasillo
/** dónde va la piel al aire: la mitad lleva la túnica prendida solo del hombro izquierdo (exomis), uno de cada cinco rema a pecho descubierto */
const PIEL=`float hz(float x){return fract(x*61.7);}float piel_(vec3 p,float q){if(q<.50)return smoothstep(-.006,.006,p.y-1.205-.86*(p.x+.165))*step(1.08,p.y);if(q<.72)return smoothstep(1.072,1.080,p.y);return 0.;}`;
export async function remeros(lee){const ind=JSON.parse(new TextDecoder().decode(await lee('remeros.json'))),bin=await lee('remeros.bin'),E=esqueleto(JUN,ind.huesos),hb=n=>ind.huesos.indexOf(n);
 const bm=await createImageBitmap(new Blob([await lee('piel_c.webp')],{type:'image/webp'}),{imageOrientation:'none',colorSpaceConversion:'none',premultiplyAlpha:'none'}),tP=new T.Texture(bm);tP.flipY=false;tP.colorSpace=T.SRGBColorSpace;tP.generateMipmaps=true;tP.anisotropy=4;tP.needsUpdate=true;
 const cabeza=new Set(['head','neck03','neck02'].map(hb)),fijas=new Set(ind.huesos.map((n,i)=>/^(upperleg|lowerleg|foot|lowerarm|wrist|root)/.test(n)?i:-1)),medias=new Set(ind.huesos.map((n,i)=>/^(upperarm02|pelvis|spine05)/.test(n)?i:-1));
 const tallas=ind.tallas.map((t,k)=>{const g=new T.BufferGeometry(),P=new Float32Array(t.n*3),p0=new Int16Array(bin,t.p,t.n*4),b=new Uint8Array(bin,t.b,t.n*4).slice(),w=new Uint8Array(bin,t.w,t.n*4).slice();for(let i=0;i<t.n;i++){let h=0,s=0;for(let c=0;c<3;c++){const B=b[i*4+c],W=w[i*4+c]/255;P[i*3+c]=p0[i*4+c]/16000;if(cabeza.has(B))h+=W;s+=W*(fijas.has(B)?0:medias.has(B)?.5:1)}b[i*4+3]=round255(h);w[i*4+3]=round255(s)}
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('aN',new T.BufferAttribute(new Int8Array(bin,t.nn,t.n*4),4));g.setAttribute('aU',new T.BufferAttribute(new Uint16Array(bin,t.u,t.n*2),2,true));g.setAttribute('aB',new T.BufferAttribute(b,4));g.setAttribute('aW',new T.BufferAttribute(w,4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(bin,t.i,t.t*3),1));return{g,t:t.t}});
 // ======== los gestos ========
 const NH=ind.huesos.length,POS=[],ancla={L:ind.agarre.L,R:ind.agarre.R},C=E.C,en=j=>[C[j*3],C[j*3+1],C[j*3+2]];
 /** una postura: cadera r, tronco inc, mirada mi (cabeceo de la cabeza en el mundo) y gi (giro), manos {L,R}:{o: punto del palo, d: dirección, w: hacia dónde queda la muñeca}, pies {L,R} */
 const postura=({r,inc,tor=0,mi=0,gi=0,la=0,man,pie,codo=[.75,-.8,-.25],rod=[.42,1,.35]})=>{const G=new Float32Array(NJ*4),X=new Float32Array(NJ*3),de=j=>[X[j*3],X[j*3+1],X[j*3+2]],pon=(j,p,y=0,z=0)=>{const a=qeje(1,0,0,p),b=qeje(0,1,0,y),c=qeje(0,0,1,z),o=[0,0,0,1];qmul(o,0,b,0,a,0);qmul(o,0,c,0,o.slice(),0);G.set(o,j*4)},cu=j=>{const p=PA[j];qrot(X,j*3,G,p*4,C[j*3]-C[p*3],C[j*3+1]-C[p*3+1],C[j*3+2]-C[p*3+2]);for(let c=0;c<3;c++)X[j*3+c]+=X[p*3+c]};
  X.set(r,0);pon(0,-.18+inc*.35,0,la*.4);[[1,.10,.5],[2,.34,.8],[3,.50,1]].forEach(([j,a,b])=>{cu(j);pon(j,a*.45+inc*(.55+.5*b),tor*b,la*b)});
  const pc=.225+inc*1.05;cu(4);pon(4,lp(pc,mi,.45),lp(tor,gi,.4),la*.6);cu(5);pon(5,lp(pc,mi,.8),lp(tor,gi,.75),la*.4);cu(6);pon(6,mi,gi,la*.3);
  let falta=0;const cadena=(a,b,c,meta,polo,br=1)=>{const S=de(a),l1=hypot(...m3(en(b),en(a),-1)),l2=hypot(...m3(en(c),en(b),-1));let v=m3(meta,S,-1),d=hypot(...v);const R=min(d,(l1+l2)*.992);if(br)falta=max(falta,d-R);v=v.map(x=>x/d);const q=n3(m3(polo,v,-d3(polo,v))),k=(l1*l1-l2*l2+R*R)/(2*R),h=sqrt(max(1e-6,l1*l1-k*k)),m=m3(m3(S,v,k),q,h),f=m3(S,v,R);G.set(qde(n3(m3(en(b),en(a),-1)),n3(m3(m,S,-1))),a*4);X.set(m,b*3);G.set(qde(n3(m3(en(c),en(b),-1)),n3(m3(f,m,-1))),b*4);X.set(f,c*3)};
  const mu={};for(const[s,k]of[['L',1],['R',-1]]){const cv=J['clavicle.'+s],ua=J['upperarm01.'+s],la_=J['lowerarm01.'+s],wr=J['wrist.'+s];cu(cv);G.set(G.slice(12,16),cv*4);cu(ua);
   const A=ancla[s],o=man[s].o,ed=n3(A.slice(3)),wv=m3(en(wr),A.slice(0,3),-1),wp=m3(wv,ed,-d3(wv,ed)),e0=n3(wp),e1=x3(ed,e0);
   // la mano: el palo cruza el puño; lo que queda libre, el giro alrededor del palo, se lleva hacia el codo
   const D=n3(man[s].d),t0=m3(man[s].w,D,-d3(man[s].w,D)),f0=n3(t0),f1=x3(D,f0),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...D),new T.Vector3(...f0),new T.Vector3(...f1)).multiply(new T.Matrix4().makeBasis(new T.Vector3(...ed),new T.Vector3(...e0),new T.Vector3(...e1)).transpose())),wq=new T.Vector3(...wv).applyQuaternion(q);
   const M_=m3(o,[wq.x,wq.y,wq.z]);cadena(ua,la_,wr,M_,[k*codo[0],codo[1],codo[2]]);G.set([q.x,q.y,q.z,q.w],wr*4);mu[s]=M_;
   const ul=J['upperleg01.'+s],ll=J['lowerleg01.'+s],fo=J['foot.'+s];cu(ul);cadena(ul,ll,fo,pie[s],[k*rod[0],rod[1],rod[2]],0);G.set(qeje(1,0,0,-.35),fo*4)}
  return{G,X,falta,mu}};
 const hoja=[],mete=({G,X})=>{const M=new Float32Array(NH*12);E.matrices(G,X,M);// el antebrazo gira poco a poco hasta la mano
  for(const s of['L','R']){const A=J['lowerarm01.'+s]*4,W=J['wrist.'+s]*4,r=[0,0,0,1],i=[0,0,0,1];qinv(i,0,G,A);qmul(r,0,i,0,G,W);const e=n3(m3(en(J['wrist.'+s]),en(J['lowerarm01.'+s]),-1));let an=2*atan2(r[0]*e[0]+r[1]*e[1]+r[2]*e[2],r[3]);if(an>PI)an-=2*PI;if(an<-PI)an+=2*PI;an=cl(an,-1.9,1.9);for(const[h,k]of[['lowerarm01.'+s,.22],['lowerarm02.'+s,.66]]){const q=[0,0,0,1];qmul(q,0,G,A,qeje(...e,an*k),0);const m=hb(h)*12,[x,y,z,w]=q;M[m]=1-2*(y*y+z*z);M[m+1]=2*(x*y-z*w);M[m+2]=2*(x*z+y*w);M[m+4]=2*(x*y+z*w);M[m+5]=1-2*(x*x+z*z);M[m+6]=2*(y*z-x*w);M[m+8]=2*(x*z-y*w);M[m+9]=2*(y*z+x*w);M[m+10]=1-2*(x*x+y*y);const c=en(J['lowerarm01.'+s]),j=J['lowerarm01.'+s]*3;for(let r=0;r<3;r++)M[m+r*4+3]=X[j+r]-(M[m+r*4]*c[0]+M[m+r*4+1]*c[1]+M[m+r*4+2]*c[2])}}hoja.push(M);return hoja.length-1};
 const AM=[1,.80,.60,.40],pel=c=>1.16-.262*(XH[c]-.98)+.03,ALT=c=>.62-.262*(XH[c]-.98)+.085;const informe={falta:0,mano:0};
 // dos vueltas: en la primera cada cuadro busca su sitio; en la segunda se alisan entre vecinos, para que nadie dé un respingo
 const suave=L=>{for(let n=0;n<3;n++)L=L.map((x,i)=>(L[(i+NF-1)%NF]+2*x+L[(i+1)%NF])/4);return L};
 for(let c=0;c<4;c++)for(let v=0;v<MAN;v++){const I_=[],Z_=[];for(let vu=0;vu<2;vu++){if(vu){I_.splice(0,NF,...suave(I_));Z_.splice(0,NF,...suave(Z_))}for(let k=0;k<NF;k++){const f=k/NF,l=TOL[0]-XH[c],u=pal(f),ut=pal(f+[.0,.035,-.03][v]),A=AM[c],d=ejeRemo(f),ga=.155,py=pel(c),man={};
  for(const[s,q]of[['L',1],['R',-1]]){const o=enRemo(f,l+q*ga,c);man[s]={o,d:d.map(x=>x*-q),w:[0,.30,-1]}}// la izquierda, del lado del pasillo: los pulgares se miran
  // tronco: alarga hacia popa, tira con la espalda y acaba echado atrás; el del pasillo casi se levanta
  const m=enRemo(f,l,c),w=.5+(ut-.5)*A;let inc=lp([.78,.70,.74][v],[-.30,-.40,-.22][v],w),pz=lp(.10,-.10,w)*A,al=(.10*A)*ss(.45,0,w)*(c<2?1:.3),pa=null;
  if(vu){inc=I_[k];pz=Z_[k]}for(let n=0;n<(vu?1:70);n++){pa=postura({r:[.018,py+al,pz-.10],inc,mi:-.16+[.0,.12,-.10][v]+.10*(1-w),gi:[.05,-.16,.14][v],tor:[.0,.05,-.05][v],man,pie:{L:[.165,ALT(c),.42],R:[-.130,ALT(c),.42]},codo:[[.34,.44,.28][v],-.90,-.40],rod:[.85,1,.15]});const pe=[pa.X[9],pa.X[10],pa.X[11]],dz=m[2]-(pe[2]+(m[1]-pe[1])*-.2);if(pa.falta>.002){inc+=.03;pz+=.004}else if(hypot(m[1]-pa.X[1]-.05,m[2]-pa.X[2])<.205)pz-=.008;else if(dz<.20){inc-=.02;pz-=.006}else break}
  if(!vu){I_.push(inc);Z_.push(pz);continue}informe.falta=max(informe.falta,pa.falta);POS.push(pa);mete(pa)}}}
 // ---- los de cubierta: agarrados a un cabo, de pie y con las rodillas dobladas; y agachados junto a la borda ----
 const base2=hoja.length;for(let v=0;v<4;v++){const ag=v===3,h=ag?.52:.86,y=[1.28,1.42,1.18,.95][v],pa=postura({r:[.018,h,-.05],inc:[.16,.05,.30,.55][v],mi:[-.1,-.2,.1,.0][v],gi:[.5,-.4,.2,-.3][v],la:[.05,-.06,.0,.04][v],man:{L:{o:[.10,y,.42],d:[-.15,-1,.1],w:[.5,0,-1]},R:{o:[.02,y-.16,.40],d:[.15,1,-.1],w:[-.5,0,-1]}},pie:{L:[.24,.085,.10+(ag?.12:0)],R:[-.20,.085,-.14]},rod:[.5,.1,1]});mete(pa)}
 const ancW=NH*3,A=new Float32Array(ancW*hoja.length*4);hoja.forEach((M,i)=>A.set(M,i*NH*12));const tB=new T.DataTexture(A,ancW,hoja.length,T.RGBAFormat,T.FloatType);tB.needsUpdate=true;
 return{tallas,tB,tP,base2,POS,informe,E,postura}}
const round255=x=>Math.round(cl(x,0,1)*255);
/** distancia de cada muñeca al sitio que le toca, y holguras entre cuerpos (cápsulas), en todo el recorrido */
export function prueba(G){let hu=9,don='';const P=G.POS,seg=(a,b,c,d)=>{let m=9;for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){const p=m3(a,m3(b,a,-1),i/6),q=m3(c,m3(d,c,-1),j/6);m=min(m,hypot(...m3(p,q,-1)))}return m};const S={},apunta=(n,x,w)=>{if(!(S[n]?.[0]<x))S[n]=[+x.toFixed(3),w]};
 for(let c=0;c<4;c++)for(let v=0;v<3;v++)for(let k=0;k<NF;k++){const X=P[(c*3+v)*NF+k].X,j=(n,dx=0,dz=0)=>{const i=J[n]*3;return[X[i]+dx,X[i+1],X[i+2]+dz]};
  for(let v2=0;v2<3;v2++){const Y=P[(c*3+v2)*NF+k].X,o=(n,dz)=>{const i=J[n]*3;return[Y[i],Y[i+1],Y[i+2]+dz]};// el de la fila siguiente a popa está 1 m más allá en z
   for(const s of['L','R'])apunta('manos con la espalda de delante (radio .13+.05)',seg(j('wrist.'+s),j('lowerarm01.'+s),o('root',1),o('neck01',1))-.18,`sitio ${c} cuadro ${k}`);apunta('cabeza con la espalda de delante (.13+.11)',seg(j('head'),j('head'),o('root',1),o('neck01',1))-.24,`sitio ${c} cuadro ${k}`);apunta('rodilla con la cadera de delante (.09+.15)',seg(j('lowerleg01.L'),j('foot.L'),o('root',1),o('spine03',1))-.24,`sitio ${c}`);
   if(c<3){const Z=P[((c+1)*3+v2)*NF+k].X,q=n=>{const i=J[n]*3;return[Z[i]-(XH[c+1]-XH[c]),Z[i+1],Z[i+2]]};apunta('hombro con hombro (.10+.10)',seg(j('upperarm01.R'),j('lowerarm01.R'),q('upperarm01.L'),q('lowerarm01.L'))-.20,`sitios ${c}-${c+1} cuadro ${k}`)}}
  // muslos por debajo del remo
  const f=k/NF,l=TOL[0]-XH[c];for(const s of['L','R'])apunta('remo con el muslo (.075+.035)',seg(j('upperleg01.'+s),j('lowerleg01.'+s),enRemo(f,l-.25,c),enRemo(f,l+.25,c))-.11,`sitio ${c} cuadro ${k}`);apunta('remo con el tronco (.12+.035)',seg(j('root'),j('spine02'),enRemo(f,l-.2,c),enRemo(f,l+.2,c))-.155,`sitio ${c} cuadro ${k}`)}
 return{...S,'lo que le falta al brazo para llegar':G.informe.falta}}
// lo que se ve de un hombre según su número (lo mismo que calcula la tarjeta): tocado, pelo, barba, tela, ropa, piel
const hz=x=>x*61.7-Math.floor(x*61.7),aire_=se=>{const h1=hz(se*5.3),h2=hz(se*9.7+.1),h3=hz(se*3.1+.7),h4=hz(se*7.9+.3),q=hz(se*11.3+.5),e=(x,...c)=>c.findIndex(y=>x<y)+1||c.length+1;return{to:h1<.15?'gorro'+(h2<.5?1:h2<.75?2:3):h1>.93?'calvo':h4<.42?'cinta'+(h2<.5?1:2):'pelo',pe:e(h3,.5,.8,.92),ba:h2>.68?0:1,te:e(h1,.22,.42,.60,.78,.90),ro:e(q,.5,.72),pi:e(h4,.3,.6,.85)}};
/** elige número y manera de remar para que nadie se parezca a los que tiene cerca: se prueban sesenta y se queda el más distinto */
const distinto=(az,YA,i,s,c)=>{let me=null,mp=-1e9;for(let n=0;n<60;n++){const se=az(),v=Math.floor(az()*3)%3,a=aire_(se);let p=az()*.5-(a.to[0]==='g'&&YA.some(o=>o.to[0]==='g'&&hypot(i-o.i,XH[c]*s-XH[o.c]*o.s)<3.1)?6:0);for(const o of YA){const di=i-o.i,dc=o.s===s?abs(c-o.c):(c+o.c+1.4);if(di>4||dc>3)continue;const d=di+dc*.8,k=1/(.6+d);let ig=(a.to===o.to?(a.to==='pelo'?1:a.to[0]==='p'?1:3.2):a.to.slice(0,4)===o.to.slice(0,4)?2.2:0)+(a.pe===o.pe?.9:0)+(a.ba===o.ba?.5:0)+(a.te===o.te?1:0)+(a.ro===o.ro?1:0)+(a.pi===o.pi?1.1:0)+(v===o.v&&o.c===c?.9:0);p-=k*ig*(ig>3?1.6:1)}if(p>mp){mp=p;me=[se,v,a]}}YA.push({i,s,c,v:me[1],...me[2]});return me};
/** monta la gente en la nave: remeros en cuatro tallas, los de cubierta, los remos y el agua de las palas */
export function gente(G,u){const Y={mallas:[]};Y.monta=({malla,pinta,pon,FAN,mE,REM,calidad},NA)=>{const todo=new T.Group();NA.add(todo);REM.mallas=Y.mallas;
  const inst=(g,L,mt,n)=>{const G_=g.clone?new T.BufferGeometry():g;for(const k in g.attributes)G_.setAttribute(k,g.attributes[k]);G_.setIndex(g.index);const D=[...L[0].keys()].length/4;for(let a=0;a<D;a++)G_.setAttribute(['aR','aT'][a],new T.InstancedBufferAttribute(new Float32Array(L.flatMap(x=>x.slice(a*4,a*4+4))),4));const o=new T.InstancedMesh(G_,mt,1);o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(16),16);o.count=L.length;o.frustumCulled=false;o.name=n;todo.add(o);Y.mallas.push(o);return o};
  const mat=(NB,cerca)=>pinta({tB:{value:G.tB},tP:{value:G.tP},fase:u.fase,inc:u.inc,par:u.par,sus:u.sus},`attribute vec4 aN,aB,aW,aR,aT;attribute vec2 aU;uniform highp sampler2D tB;uniform float fase;uniform vec4 par;uniform vec2 inc,sus;varying vec3 w,nn,lo,re;varying vec2 U_;flat varying float kl,se;
mat4 hueso(float h,float r){int x=int(h+.5)*3,y=int(r+.5);return mat4(texelFetch(tB,ivec2(x,y),0),texelFetch(tB,ivec2(x+1,y),0),texelFetch(tB,ivec2(x+2,y),0),vec4(0.,0.,0.,1.));}
${PIEL}
void main(){se=aR.w;kl=aN.w;U_=aU;vec3 p=position.xyz,n=aN.xyz/127.;float hc=aB.w/255.,h1=hz(se*5.3),h2=hz(se*9.7+.1),h3=hz(se*3.1+.7),h4=hz(se*7.9+.3);
 // cada uno, su cara: ancho, mandíbula, nariz, frente; y su cuerpo
 if(hc>.4){vec3 c=vec3(.0275,1.565,.01),d=p-c;float jaw=smoothstep(.0,-.075,d.y),na=exp(-d.x*d.x*3200.)*smoothstep(.085,.105,d.z)*smoothstep(.035,.01,d.y)*smoothstep(-.055,-.035,d.y);d.x*=1.+.16*(h1-.5)+.14*(h2-.5)*jaw;d.y*=1.+.17*(h3-.5)*jaw+.06*(h2-.5);d.z*=1.+.07*(h4-.5);d.z+=na*.016*(h4-.35)+jaw*.010*(h1-.5);if(kl>3.5&&kl<4.5){float q=smoothstep(.045,.15,d.y);d.xz*=mix(1.,.58,q*q);d.y=mix(d.y,.05+(d.y-.05)*mix(1.05,1.45,h4),step(.05,d.y));}if(kl>2.5&&kl<3.5)d=mix(d,d*vec3(1.05,1.22,1.09),step(.55,h4));p=c+d;}else p+=n*(.016*(h2-.45))*step(.02,aW.w);
 if(kl>.5&&kl<1.5)p-=n*mix(.008,.020,smoothstep(.17,.21,abs(p.x)))*piel_(p,hz(se*11.3+.5));
 ${cerca?'':'if(kl>1.5&&kl<2.5)p+=n*.004;'}
 bool fu=(kl>3.5&&kl<4.5&&h1>.15)||(kl>2.5&&kl<3.5&&h2>.68)||(kl>1.5&&kl<2.5&&(h1>.93||h1<.15));if(fu){gl_Position=vec4(0.,0.,2.,0.);return;}
 // el susto: dos de cada tres vuelven la cabeza a estribor, cada uno a su tiempo, y se encogen hacia el otro lado
 float mira_=smoothstep(h3*.7,h3*.7+.22,sus.x)*step(h1,.86);/* sus.y: les cae la ola encima; los de estribor se encogen, los otros levantan la cabeza */float cae_=sus.y*smoothstep(.0,.35,sus.y+h2*.3)*step(aR.z,0.);
 // la cabeza va a su aire
 {float a=.24*sin(t*.37+se*50.)*sin(t*.23+se*31.)+aT.z*.5;if(abs(aR.y-par.y)<.3&&aR.z*par.x>.5&&abs(aR.x)<1.2)a+=par.w;else a+=mira_*(aT.x<${G.base2}.?aR.z*(1.0+.40*h2):0.);float b=.10*sin(t*.61+se*77.);vec3 c=vec3(.018,1.455,-.02),d=p-c;float ca=cos(a*hc),sa=sin(a*hc),cb=cos(b*hc),sb=sin(b*hc);d.yz=mat2(cb,sb,-sb,cb)*d.yz;d.xz=mat2(ca,-sa,sa,ca)*d.xz;n.yz=mat2(cb,sb,-sb,cb)*n.yz;n.xz=mat2(ca,-sa,sa,ca)*n.xz;p=c+d;}
 float r0=aT.x,r1=r0,m=0.;if(aT.x<${G.base2}.){float f=fract((abs(aR.y-par.y)<.3&&aR.z*par.x>.5?par.z:fase)+aT.y*(1.+1.5*sus.x))*${NF}.;float k=floor(f);m=f-k;r1=r0+mod(k+1.,${NF}.);r0+=k;}
 mat4 B=mat4(0.);${Array.from({length:NB},(_,i)=>{const c='xyz'[i];return`if(aW.${c}>.01)B+=aW.${c}*(m>0.?hueso(aB.${c},r0)*(1.-m)+hueso(aB.${c},r1)*m:hueso(aB.${c},r0));`}).join('')}
 vec3 q=(vec4(p,1.)*B).xyz/max(.01,B[3][3]);n=normalize((vec4(n,0.)*B).xyz);
 q=q*aT.w+vec3(0.,(1.-aT.w)*.6,0.);// el barco pesa: el cuerpo se vence con él y la respiración lo hincha
 float cad=aT.x<${G.base2}.?1.16-.262*(abs(aR.x)-.98):.6+aR.y*0.;float al=max(0.,q.y-cad);q.xz+=aW.w*al*vec2(-inc.y*aR.z,inc.x)*vec2(1.,1.)*.9;q.xy-=aW.w*al*mira_*vec2(.14*aR.z,.08);q-=aW.w*al*cae_*vec3(.10*aR.z,.05+.07*h3,-.20-.10*h2);q+=n*aW.w*.004*sin(t*2.4+se*20.);
 // mira a popa: se le da la vuelta; a estribor, en espejo
 vec3 o;if(aT.x<${G.base2}.){o=vec3(-q.x*aR.z+aR.x,q.y,-q.z+aR.y);n=vec3(-n.x*aR.z,n.y,-n.z);}else{float c=cos(aT.y),s=sin(aT.y);o=vec3(c*q.x+s*q.z+aR.x,q.y+aR.z,-s*q.x+c*q.z+aR.y);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);}
 lo=o;re=position.xyz;nn=mat3(modelMatrix)*n;w=(modelMatrix*vec4(o,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `uniform sampler2D tP;varying vec3 w,nn,lo,re;varying vec2 U_;flat varying float kl,se;${PIEL}
void main(){vec3 N=normalize(nn),Vv=normalize(cameraPosition-w);if(dot(N,Vv)<-.05)N=-N;float X_=abs(re.x-.018),sk=0.,kk=kl;/* el escote de la malla de piel sigue lo que lleve puesto: sin corte a dientes entre cuello y pecho */bool esc=kl<.5&&X_<.215&&re.y>1.08&&re.y<1.52;if(esc&&re.y<1.432+.13*X_)kk=1.;float h1=hz(se*5.3),h2=hz(se*9.7+.1),h3=hz(se*3.1+.7),h4=hz(se*7.9+.3),p=30.,mo=.5,ao=1.;vec3 c;
 vec3 pe=h3<.5?vec3(.035,.022,.014):h3<.8?vec3(.018,.014,.012):h3<.92?vec3(.115,.105,.095):vec3(.09,.045,.018);
 if(kk<.5){sk=1.;vec3 s=texture2D(tP,U_).rgb;vec3 to=h4<.3?vec3(1.02,.98,.95):h4<.6?vec3(.86,.77,.68):h4<.85?vec3(.70,.58,.48):vec3(.48,.37,.29);c=s*to*.92;if(esc)c=mix(vec3(.225,.118,.074)*to,c,smoothstep(1.435,1.50,re.y-.13*X_));p=24.;mo=.42;
  // agua que baja por la piel
  float g=texture2D(tL,vec2(re.x*5.+re.z*3.,re.y*1.6+t*.05)+se).r;mo*=.7+.6*smoothstep(.45,.65,g);}
 else if(kk<1.5){c=h1<.22?vec3(.150,.135,.105):h1<.42?vec3(.095,.070,.040):h1<.60?vec3(.040,.055,.070):h1<.78?vec3(.125,.085,.045):h1<.90?vec3(.060,.062,.050):vec3(.190,.170,.135);
  vec4 pl=texture2D(tL,vec2(re.x*2.1+re.z*1.7+se*5.,re.y*.55)),fi=texture2D(tL,re.xy*vec2(9.,7.)+se);c*=(.66+.60*pl.r)*(.92+.14*fi.g);float mj=smoothstep(.35,.65,texture2D(tL,re.xy*vec2(1.1,.8)+se*3.).g);c*=mix(1.,.62,mj);N=normalize(N+vec3(pl.z*.42+fi.z*.05,pl.w*.16,-pl.z*.42));p=mix(12.,30.,mj);mo=mix(.18,.5,mj);
  // orla y ceñidor
  c*=mix(1.,.45,smoothstep(.028,.018,abs(re.y-1.065)));ao*=.75+.25*smoothstep(1.02,1.12,re.y);
  float q5=hz(se*11.3+.5),de=piel_(re,q5);if(de>.01){sk=de;vec3 to=h4<.3?vec3(1.02,.98,.95):h4<.6?vec3(.86,.77,.68):h4<.85?vec3(.70,.58,.48):vec3(.48,.37,.29);float X=abs(re.x-.018),pec=smoothstep(.034,.0,abs(re.y-1.245-.10*X))*smoothstep(.15,.10,X)*step(.0,re.z),es=smoothstep(.022,.0,X)*step(1.10,re.y)*step(re.y,1.40)*step(0.,re.z),cla=smoothstep(.014,.0,abs(re.y-1.415-.10*X))*step(X,.16)*step(0.,re.z);vec3 pi=vec3(.225,.118,.074)*to*(.86+.28*fi.r)*(1.-.17*pec-.09*es-.12*cla);
   float bo=de*(1.-de)*4.;c=mix(c,pi,de)*(1.-.55*bo);{/* un pecho, no una túnica: se alisan los pliegues que trae la tela */float m_=lo.x<0.?-1.:1.;vec3 pe_=normalize(vec3((re.x-.018)/.034,.12+.35*pec,re.z/.013));N=normalize(mix(N,normalize(mix(normalize(nn),normalize(mat3(transpose(mN))*vec3(-m_*pe_.x,pe_.y,-pe_.z)),.68)),de));}p=mix(p,24.,de);mo=mix(mo,.44,de);}}
 else if(kl<3.5){vec4 a=texture2D(tL,vec2(re.x*11.+re.z*7.,re.y*2.6)+se);float bo=texture2D(tL,re.xz*vec2(7.,3.)+se).r-.5;float fr=smoothstep(.020,.085,re.z),or=smoothstep(-.045,-.015,re.z);if(kl<2.5?re.y<mix(1.560,mix(1.592,1.650,fr),or)+.034*bo:re.y<1.462+.03*bo)discard;c=pe*(.55+.9*a.r);if(kl<2.5&&h4<.42)c=mix(c,h2<.5?vec3(.20,.175,.13):vec3(.10,.115,.11),smoothstep(.010,.007,abs(re.y-1.628+.10*(re.z-.03))));N=normalize(N+vec3(a.z,a.w*.4,-a.z)*.7);p=26.;mo=.55;}
 else if(kl<4.5){vec4 a=texture2D(tL,vec2(re.x*5.+re.z*4.,re.y*5.)+se);c=(h2<.5?vec3(.115,.085,.055):h2<.75?vec3(.050,.055,.058):vec3(.16,.14,.11))*(.65+.6*a.r);c*=mix(.5,1.,smoothstep(1.565,1.600,re.y));N=normalize(N+vec3(a.z,a.w,a.w)*.22);p=12.;mo=.2;}
 else{float ir=smoothstep(.0072,.0052,length(vec2(abs(re.x-.030)-.033,re.y-1.573)));c=mix(vec3(.105,.092,.080),vec3(.012,.008,.006),ir);p=90.;mo=.9;}
 // los de delante, el banco y el propio cuerpo quitan luz
 ao*=.34+.66*smoothstep(-.35,.45,lo.y-(1.16-.262*(abs(lo.x)-.98)));float cu_=kk<1.5?smoothstep(.15,.05,X_)*smoothstep(1.33,1.44,re.y)*smoothstep(1.53,1.48,re.y):0.;bool cue=cu_>.5;/* bajo la barbilla hay sombra, y se va sin borde */ao*=mix(1.,mix(.74,.55,min(1.,fl*2.6)),cu_);float so=tapaF(lo);vec3 L_=luzN(w,N,ao,so);
 ${cerca?'if(sk>.01){float q=length(fg[0].xyz-w);L_+=sk*vec3(.20,.055,.022)*fg[0].w*max(0.,.35-abs(dot(N,normalize(fg[0].xyz-w))))*so*2.2/(1.6+q*q);}':''}
 vec3 o=c*L_+brillo(w,N,Vv,p)*mo*.36*mix(.3,1.,so)*ao;/* el borde de luz, menos en el escote: ahí parecía un cuello blanco */o+=pow(1.-abs(dot(N,Vv)),3.)*(vec3(.045,.082,.095)+fl*vec3(.28,.34,.44))*ao*(cue?.04:.42);gl_FragColor=vec4(aire(o,w),1.);`,{side:2});
  // ---- quién va dónde ----
  let sd=7;const az=()=>(sd=sd*16807%2147483647)/2147483647;const jit=Array.from({length:FILAS*2},()=>(az()-.5)*.085);for(let i=2;i<jit.length;i++){const d=jit[i]-jit[i-2];if(abs(d)<.022)jit[i]=jit[i-2]+(jit[i-2]>0?-1:1)*.034;else if(abs(d)>.062)jit[i]=jit[i-2]+.062*Math.sign(d)}/* cada remo a destiempo de su vecino, sin que se crucen */const S=[[],[],[],[]],YA=[];
  for(let i=0;i<FILAS;i++)for(const s of[1,-1])for(let c=0;c<4;c++){const[se,v]=distinto(az,YA,i,s,c),k=i<2?0:i<4?1:i<12?2:3;S[k].push([s*XH[c],zB(i),s,se,(c*3+v)*NF,jit[i*2+(s<0?1:0)],(az()-.5)*.9,.96+.08*az()])}
  const CU=[[1.1,13.6,2.6,0],[-1.15,13.9,-2.7,1],[1.55,15.6,2.4,2],[-1.6,15.9,-2.2,0],[-.95,17.3,2.9,1],[.95,17.6,-2.8,3],[1.9,14.6,2.0,3],[-2.0,14.9,-1.9,3]].map(([x,z,g,v])=>[x,z,PROA_,az(),G.base2+v,g,(az()-.5),1]).concat([[-.42,3.6,-2.9,0],[-.40,8.2,3.0,2],[-.42,11.2,2.8,1],[.44,10.2,-2.9,0]].map(([x,z,g,v])=>[x,z,.60,az(),G.base2+v,g,(az()-.5),1]));
  const M3=mat(3,true),M2=mat(2,false),M1=mat(1,false);inst(G.tallas[0].g,S[0],M3,'cerca');inst(G.tallas[1].g,S[1],M2,'media');inst(G.tallas[2].g,[...S[2],...CU],M1,'lejos');inst(G.tallas[3].g,S[3],M1,'bulto');
  // ---- los remos: el mismo ángulo que las manos ----
  const RE=`float f=(abs(aR.y+.45-par.y)<.3&&aR.z*par.x>.5?par.z:fase)+aR.w*(1.+1.5*sus.x),b=mix(-.150,.178,pal(f)),a=mix(.159,.262,hon(f));vec3 q=position,n=normal;q.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xy;n.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*n.xy;q.xz=mat2(cos(b),-sin(b),sin(b),cos(b))*q.xz;n.xz=mat2(cos(b),-sin(b),sin(b),cos(b))*n.xz;q.x*=aR.z;n.x*=aR.z;`,PR=[];for(let i=0;i<FILAS;i++)for(const s of[1,-1])PR.push([s*TOL[0],zB(i)+TOL[2],s,jit[i*2+(s<0?1:0)]]);
  {const m=malla();m.tubo([[-3.15,0,0,.020],[-3.10,0,0,.026],[-2.2,0,0,.029],[-.35,0,0,.040],[0,0,0,.043],[1.2,0,0,.040],[5.6,0,0,.030]],7,1);m.tubo([[-.22,0,0,.047],[-.05,0,0,.050],[.18,0,0,.047]],7,4);m.caja([6.40,0,0],[1.5,.035,.24],1);
   inst(m.geo(),PR,pinta({fase:u.fase,par:u.par,aq:u.aq,sus:u.sus},`attribute vec2 aG,aM;attribute vec4 aR;uniform vec4 par;uniform vec2 sus;uniform float fase;varying vec3 w,nn,lo;varying vec2 G,M_;${GP}void main(){G=aG;M_=aM;${RE}lo=q+vec3(aR.x,${TOL[1]},aR.y);w=(modelMatrix*vec4(lo,1.)).xyz;nn=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,Y.FS,{side:2}),'remos');
   // el agua de cada pala: estela de espuma pegada a la ola real (marEn) + gotas al entrar y salir, en una sola llamada de dibujo
   const NREM=PR.length,NP=12,NT=NREM*NP;
   const gA=new T.BufferGeometry();gA.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));gA.setIndex([0,1,2,1,3,2]);
   const aO=new Float32Array(NT*4),aV=new Float32Array(NT*4),aS=new Float32Array(NT*4);
   for(let i=0;i<NT;i++){aO[i*4+1]=-99;aO[i*4+3]=-99}
   const bO=new T.InstancedBufferAttribute(aO,4).setUsage(T.DynamicDrawUsage),bV=new T.InstancedBufferAttribute(aV,4).setUsage(T.DynamicDrawUsage),bS=new T.InstancedBufferAttribute(aS,4).setUsage(T.DynamicDrawUsage);
   gA.setAttribute('aO',bO);gA.setAttribute('aV',bV);gA.setAttribute('aS',bS);
   const mA=pinta({},`attribute vec4 aO,aV,aS;varying vec2 u;varying float k,ti,ed,sd;varying vec3 w;void main(){float T_=t-aO.w,D=aS.z;u=position.xy;ti=aS.w;sd=aV.w;if(T_<0.||T_>D||aS.y<.01){gl_Position=vec4(0.,0.,2.,0.);return;}float e=T_/D;ed=e;k=aS.y;
    if(ti<.5){
     // salpicón individual por pala: tamaño, giro y forma irregulares que se abren y desaparecen antes de la siguiente palada
     vec3 q=aO.xyz+vec3(aV.x*T_,aV.y*T_,aV.z*T_);float s=aS.x*(.55+.58*smoothstep(0.,.65,e));
     float ang=sd*6.28318,ca=cos(ang),sa=sin(ang),ax=.85+.38*fract(sd*7.3),az=.82+.44*fract(sd*13.1);
     vec2 lp=vec2(position.x*ax,position.y*az)*s;
     vec3 p=q+vec3(lp.x*ca-lp.y*sa,.045,lp.x*sa+lp.y*ca);w=p;k*=smoothstep(0.,.07,e)*smoothstep(1.,.14,e);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }else{
     // gotas finas y traslúcidas al entrar y salir la pala
     vec3 ve=aV.xyz+vec3(0.,-9.8*T_,0.),q=aO.xyz+aV.xyz*T_+vec3(VI.x*.45,-4.9,VI.y*.45)*T_*T_;w=q;
     float l=distance(q,cameraPosition),s=max(aS.x*(1.-.38*e),l*.0010);k*=smoothstep(0.,.05,e)*smoothstep(1.,.55,e)*smoothstep(.6,2.0,l);
     vec4 c=viewMatrix*vec4(q,1.);vec2 vp=(viewMatrix*vec4(ve,0.)).xy;float vl=length(vp);vp=vl>.01?vp/vl:vec2(0.,1.);
     c.xy+=vp*position.y*s*(1.12+.24*vl)+vec2(vp.y,-vp.x)*position.x*s*.52;gl_Position=projectionMatrix*c;}}`,
    `varying vec2 u;varying float k,ti,ed,sd;varying vec3 w;void main(){float r=length(u);if(r>1.)discard;float a;
     if(ti<.5){vec2 off=vec2(sd*3.7,fract(sd*11.3)*3.7);vec4 n1=texture2D(tL,w.xz*1.05+u*.62+off-vec2(0.,t*.15)),n2=texture2D(tL,w.xz*3.1+u*1.45+n1.zw*.22-off);float n=n1.r*.40+n2.g*.60,hi=smoothstep(.10,.012,abs(n-.54)),an=smoothstep(.98,.18,r+(n-.44)*1.38);float hueco=smoothstep(.26,.68,n2.r+smoothstep(.55,.15,r)*.25);a=an*hueco*(.22+.74*hi+.38*n2.r)*smoothstep(.32+ed*.44,.64+ed*.26,n+.18*(1.-r))*k;if(a<.035)discard;vec3 Vv=normalize(cameraPosition-w),L_=luz(w,vec3(0.,1.,0.),1.)*1.16+vec3(.046,.082,.094);gl_FragColor=vec4(aire(mix(vec3(.48,.58,.62),vec3(.68,.76,.79),hi)*L_,w),min(.70,a));}
     else{float b=smoothstep(1.,.20,r);a=b*k;if(a<.025)discard;vec3 Vv=normalize(cameraPosition-w),L_=luz(w,vec3(0.,1.,0.),1.)*1.20+vec3(.052,.094,.108)+brillo(w,normalize(vec3(0.,1.,0.)+Vv*.35),Vv,46.)*.44;gl_FragColor=vec4(aire(vec3(.56,.66,.71)*L_,w),min(.66,a));}`,{transparent:true,depthWrite:false,side:2});
   const oA=new T.InstancedMesh(gA,mA,1);oA.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(16),16);oA.count=NT;oA.frustumCulled=false;oA.renderOrder=5;oA.name='agua';Y.agua=oA;Y.mallas.push(oA);
   // se cuelga del mundo, no de la nave, para que cada marca siga en la ola mientras el barco avanza
   const st=PR.map((_,i)=>({sub:-1,wc:0,dc:0,sp:0,seed:((i*73+19)%97)/97})),bp=new T.Vector3();
   Y.limpia=()=>{for(let i=0;i<NT;i++){aO[i*4+1]=-99;aO[i*4+3]=-99;aS[i*4+1]=0}for(const s of st){s.sub=-1;s.wc=0;s.dc=0;s.sp=0}bO.needsUpdate=bV.needsUpdate=bS.needsUpdate=true};
   Y.actualiza=(dt,M,marEn)=>{if(!oA.parent&&M.e)M.e.add(oA);const tv=M.W.t.value,fa=u.fase.value,su=u.sus.value.x,pa=u.par.value;
    let ch=false;
    for(let idx=0;idx<NREM;idx++){
     const r=PR[idx],s=st[idx],side=r[2];
     const fBase=(abs(r[1]+.45-pa.y)<.3&&side*pa.x>.5)?pa.z:fa;
     const f=fBase+r[3]*(1+1.5*su),rm=remo(f),ca=cos(rm.a),sa=sin(rm.a),cb=cos(rm.b),sb=sin(rm.b);
     // centro de la pala en ejes de la nave (misma rotación que RE)
     const qx=6.4*ca*cb*side,qy=-6.4*sa,qz=6.4*ca*sb;
     bp.set(qx+r[0],qy+TOL[1],qz+r[1]).applyMatrix4(NA.matrixWorld);
     const wy=marEn(bp.x,bp.z),sub=wy-bp.y,enAgua=sub>-.14;
     // 1) Salpicón discreto por pala (1 marca separada por palada, distinta en tamaño/giro/fuerza, desaparece antes de la siguiente)
     if(s.sp>0&&dt>0)s.sp-=dt;
     const entra=enAgua&&s.sub<=-.14,sale=!enAgua&&s.sub>-.14;
     if(enAgua&&dt>0&&s.sp<=0&&(entra||sub>.06)){
      const h1=fract_(s.seed*17.3+s.wc*.43+idx*.11),h2=fract_(h1*9.7+.27),h3=fract_(h2*13.1+.53);
      s.sp=.95+.30*h1;
      const k=idx*NP+(s.wc++%4),j=k*4;
      aO[j]=bp.x+(h1-.5)*.86+side*(h2-.35)*.45;aO[j+1]=wy+.03;aO[j+2]=bp.z+(h2-.5)*.58;aO[j+3]=tv;
      aV[j]=side*(.28+.54*h3)+(h1-.5)*.28;aV[j+1]=0;aV[j+2]=-1.45-.85*h2;aV[j+3]=h3;
      aS[j]=.22+.23*h2+.10*min(1,max(0,sub+.15));aS[j+1]=.46+.44*h1;aS[j+2]=.68+.40*h3;aS[j+3]=0;ch=true}
     // 2) Salpicadura fina de gotas traslúcidas al ENTRAR en el agua o al SALIR de ella
     if((entra||sale)&&dt>0&&s.sub>-0.99){
      const nG=entra?5:3,vy0=entra?2.2:1.8;
      for(let g=0;g<nG;g++){const k=idx*NP+4+(s.dc++%8),j=k*4,h1=fract_(s.seed*13.7+s.dc*.41+g*.29),h2=fract_(h1*7.3+.19),ang=(h1-.5)*2.6;
       aO[j]=bp.x+(h1-.5)*.52;aO[j+1]=wy+.08;aO[j+2]=bp.z+(h2-.5)*.52;aO[j+3]=tv;
       aV[j]=side*(.85+1.45*h2)+cos(ang)*.95;aV[j+1]=vy0*(.58+.74*h1);aV[j+2]=-1.5+sin(ang)*1.05;aV[j+3]=h2;
       aS[j]=.013+.024*h2*h2;aS[j+1]=entra?.58:.46;aS[j+2]=.38+.30*h1;aS[j+3]=1;ch=true}}
     s.sub=sub;
    }
    // ajusta la altura Y de las marcas activas a la ola actual para que nunca queden enterradas ni flotando
    for(let idx=0;idx<NREM;idx++)for(let w=0;w<4;w++){const j=(idx*NP+w)*4,T_=tv-aO[j+3];if(T_>=0&&T_<aS[j+2]){const mx=aO[j]+aV[j]*T_,mz=aO[j+2]+aV[j+2]*T_;aO[j+1]=marEn(mx,mz)+.03-aV[j+1]*T_;ch=true}}
    if(ch){bO.needsUpdate=bV.needsUpdate=bS.needsUpdate=true}};
   }
  return todo};return Y}
const fract_=x=>x-Math.floor(x);
const PROA_=1.25;
