// Andar por la playa: obstáculos, agua y cámara detrás. El movimiento lo pone el cuerpo (mov.js). No dibuja; mueve al soldado y a la cámara.
import {alt,ALTA,cl,ss,lp} from './terreno.js';import {cuerpo} from './mov.js';import {gestos} from './gesto.js';import {capa} from './capa.js';import {J} from './cuerpo.js';
const X0=-32,Z0=-52,C=.25,W=256,H=384;
// casillas ocupadas: lo que queda entre la rodilla y la cabeza de alguien que anda por ahí
export function obstaculos(P,I){const g=new Uint8Array(W*H),hh=new Float32Array(W*H);const pon=(x,y,z)=>{const i=Math.floor((x-X0)/C),j=Math.floor((z-Z0)/C);if(i<0||j<0||i>=W||j>=H)return;const h=y-alt(x,z),k=j*W+i;if(h>.30&&h<1.75)g[k]=1;if(h>.3&&h>hh[k])hh[k]=h};
 for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,L=Math.max(Math.hypot(P[b]-P[a],P[b+2]-P[a+2],P[b+1]-P[a+1]),Math.hypot(P[c]-P[a],P[c+2]-P[a+2],P[c+1]-P[a+1]),Math.hypot(P[c]-P[b],P[c+2]-P[b+2],P[c+1]-P[b+1])),n=Math.min(40,Math.ceil(L/.15));for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v;pon(P[a]*w+P[b]*u+P[c]*v,P[a+1]*w+P[b+1]*u+P[c+1]*v,P[a+2]*w+P[b+2]*u+P[c+2]*v)}}
 const ob={g,/** altura de lo que hay en ese punto, para saber si tapa la vista */alto(x,z){const i=Math.floor((x-X0)/C),j=Math.floor((z-Z0)/C);return i<0||j<0||i>=W||j>=H?0:hh[j*W+i]},ocupa(x,z,r=.28){for(let j=Math.floor((z-r-Z0)/C);j<=Math.floor((z+r-Z0)/C);j++)for(let i=Math.floor((x-r-X0)/C);i<=Math.floor((x+r-X0)/C);i++){if(i<0||j<0||i>=W||j>=H)return true;if(!g[j*W+i])continue;const qx=cl(x,X0+i*C,X0+(i+1)*C),qz=cl(z,Z0+j*C,Z0+(j+1)*C);if((x-qx)**2+(z-qz)**2<r*r)return true}return false}};
 // desde cada casilla, por dónde se llega a la arena seca rodeando las cosas: por ahí empuja el agua cuando sube
 const N=W*H,lejos=new Int32Array(N).fill(-1),cola=new Int32Array(N);let a=0,b=0;const cx=i=>X0+(i%W+.5)*C,cz=i=>Z0+((i/W|0)+.5)*C;const pared=new Uint8Array(N);for(let i=0;i<N;i++){pared[i]=ob.ocupa(cx(i),cz(i),.3)?1:0;if(!pared[i]&&alt(cx(i),cz(i))>ALTA-.35){lejos[i]=0;cola[b++]=i}}
 const V8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];const abre=ciego=>{while(a<b){const i=cola[a++],x=i%W,y=i/W|0;for(const[dx,dy]of V8){const u=x+dx,v=y+dy;if(u<0||v<0||u>=W||v>=H)continue;const j=v*W+u;if(lejos[j]>=0||pared[j]&&!ciego)continue;if(!ciego&&dx&&dy&&(pared[y*W+u]||pared[v*W+x]))continue;lejos[j]=lejos[i]+1;cola[b++]=j}}};abre(false);
 // los huecos cerrados (dentro del casco) también tienen salida
 a=0;abre(true);
 ob.sale=(x,z)=>{const i=cl(Math.floor((x-X0)/C),0,W-1),j=cl(Math.floor((z-Z0)/C),0,H-1);let k=lejos[j*W+i],q=[0,1];for(const[dx,dy]of V8){const u=i+dx,v=j+dy;if(u<0||v<0||u>=W||v>=H)continue;const l=lejos[v*W+u];if(l>=0&&l<k){k=l;q=[X0+(u+.5)*C-x,Z0+(v+.5)*C-z]}}const L=Math.hypot(...q)||1;return[q[0]/L,q[1]/L]};
 return ob}
/** cuánto se acelera, como mucho, el paso agachado */
const AGIL=1.6;
// los movimientos de carrera que van siempre a la misma velocidad
const crucero=B=>{const o={};return B.clips.map((k,i)=>{if(k[1]!=='c')return true;let a=9,b=0;for(let f=B.ini[i];f<=B.fin[i];f++){B.av(f,0,o);const v=Math.hypot(o.vx,o.vz);a=Math.min(a,v);b=Math.max(b,v)}return!(b-a<.25&&a>2.9)})};
/** Las marchas del soldado, en metros por segundo, y todo lo que cambia con ellas. Un solo sitio para el juego entero. Una escena puede pedir otras: caminante(B,ob,{marcha:{corre:3.4}}), o cambiar s.marcha sobre la marcha.
 *  De `corro` para arriba cuenta como correr, y de `esprinto` para arriba como esprintar: lo miran los pasos, el oído, el aliento y la cámara */
export const MARCHA={agacha:.92,anda:1.40,/* sin aliento y empeñado en correr */trota:2.4,corre:4.0,/* corriendo derrengado; andando, ni eso: se le nota en el cuerpo, no en que el juego pese */corre_mal:3.7,esprinta:6.0,corro:2.1,esprinto:4.8,
 /* con el pulgar, la velocidad va seguida dentro de cada marcha: de… a… */pulgar:{agacha:[.55,1.7],anda:[.8,1.8],corre:[2.2,4.4]}};
/** La cámara que lo sigue: altura del punto de mira de pie y agachado, y cuánto se abre la imagen (grados) al correr y al esprintar.
 *  Se pone detrás sola: `espera` segundos desde que se suelta la vista (`raton`, con ratón), y hasta `gira` rad/s andando y `giraC` corriendo. `acerca` y `aleja`: con qué prisa salva lo que estorba */
export const VISTA={alto:1.42,agach:1.10,baja:3,corre:3,esprinta:8,suelo:.16,espera:.6,raton:2,gira:.91,giraC:1.29,acerca:6,aleja:3,/* agachado y echado, por cuánto se acerca */cercaA:.80,cercaT:.68,/* metros que se adelanta al correr hacia la derecha y hacia la izquierda (él va siempre a la izquierda de la imagen) */adelD:.45,adelI:.80};
/** El soldado: B = banco de movimientos (mov.js). Decide a qué velocidad y hacia dónde puede ir; el cuerpo hace el resto. */
export function caminante(B,ob,{x=0,z=0,g=0,huella=()=>{},tela=true,armado=true,retoca=null,borde=ob.borde,marcha=null}={}){
 const MA={...MARCHA,...marcha},FUELLE=9,c=cuerpo(B,{x,z,g,alt}),ge=gestos(B),cp=tela?capa(B.E.C,alt):null,TIP=B.clips.map(k=>k[1]),/* qué movimientos valen para cada cosa: los demás, vetados */solo=q=>{const l=TIP.map(k=>!q.includes(k));return l.some(k=>k)?l:null},veto=solo('qag'),vetoR=solo('qagc'),/* esprintando, ni andar ni estar quieto */vetoE=(l=>l&&l.map((q,i)=>q||B.clips[i][1]==='e'&&B.clips[i][5]>.5))(solo('ce'))/* ni los de otro actor, que a esta velocidad patinan */,/* ya lanzado, a paso igual: solo carreras de paso igual (las de arrancar y parar meten un tirón) */vetoU=crucero(B),vetoA=solo('sk'),vetoD=TIP.includes('d')?solo('qd'):veto,ME=['upperarm01.L','lowerarm01.L','upperarm01.R','lowerarm01.R'].map(k=>J[k]*4),an=new Float32Array(16),RUEDA=[0,.26,-.26,.52,-.52,.79,-.79,1.05,-1.05,1.31,-1.31];let niv=-9,lado=1,pri=1,vuelo=0;const pm=[0,0].map(()=>({x:0,h:0,z:0,t:0}));
 const hon=(x,z,h)=>niv-alt(x,z)>1.05&&niv-alt(x,z)>h,fuera=ob.fuera||((x,z)=>Math.abs(x)>30||z>40||z<-50),no=(x,z,dentro,h)=>!dentro&&ob.ocupa(x,z)||hon(x,z,h)||fuera(x,z);
 // avance permitido desde un sitio: entero, o resbalando por el eje que quede libre
 const choca=(x,z,ax,az)=>{const d=ob.ocupa(x,z),h=niv-alt(x,z)+1e-4;if(!no(x+ax,z+az,d,h))return[ax,az];if(Math.abs(ax)>=Math.abs(az)){if(!no(x+ax,z,d,h))return[ax,0];if(!no(x,z+az,d,h))return[0,az]}else{if(!no(x,z+az,d,h))return[0,az];if(!no(x+ax,z,d,h))return[ax,0]}return[0,0]};
 // hacia dónde cae el mar desde donde está, para mirarlo (borde = metros tierra adentro)
 const mar=()=>{if(!borde)return Math.PI;const e=3,x=borde(c.x+e,c.z)-borde(c.x-e,c.z),z=borde(c.x,c.z+e)-borde(c.x,c.z-e);return Math.atan2(-x,-z)};
 // hacia dónde empuja lo que hay cerca (normal de la pared), o null si no toca nada
 const pared=(x,z,q)=>{let nx=0,nz=0,n=0;for(let i=0;i<12;i++){const X=Math.sin(i*Math.PI/6),Z=Math.cos(i*Math.PI/6);if(ob.ocupa(x+X*q,z+Z*q)){nx-=X;nz-=Z;n++}}const l=Math.hypot(nx,nz);return n&&l>.3?[nx/l,nz/l]:null},giro=a=>Math.atan2(Math.sin(a),Math.cos(a)),/* ¿hay ahí algo donde poner las manos, a la altura del pecho? */mano=(x,z,a)=>{const X=Math.sin(a),Z=Math.cos(a);for(const d of[.32,.45,.58])if(ob.ocupa(x+X*d,z+Z*d,.02)&&(!ob.alto||ob.alto(x+X*d,z+Z*d)>1.05))return true;return false};
 // ¿se acaba pronto eso que tiene delante? Un poste o una peña se rodean; una pared, no. Dice por qué lado: 1, -1, o 0 si no se acaba
 const acaba=(x,z,a,h)=>{const X=Math.sin(a),Z=Math.cos(a),li=[1,1];for(let l=.15;l<1.25;l+=.15)for(const i of[lado>0?0:1,lado>0?1:0]){if(!li[i])continue;const e=i?-1:1,px=x+Z*l*e,pz=z-X*l*e;if(no(px,pz,false,h)){li[i]=0;continue}if(!no(px+X*.35,pz+Z*.35,false,h)&&!no(px+X*.75,pz+Z*.75,false,h))return e}return 0};
 let oc=0;const ag=c.agarra={L:0,R:0},ap=c.apoya={L:0,R:0};c.mano=ge.mano;
 const s={agach:false,/** 0…1: recién salido del mar, anda derrengado */cansado:0,/** 0…1: tirita si se queda quieto */frio:0,/** segundos que puede esprintar sin parar; sin aliento, corre pero no esprinta. Infinity: lo lleva otro */fuelle:FUELLE,FUELLE,sinA:false,esp:false,/** manos: {L:{puno,abre},R:{puno,abre}}, de 0 a 1 */mano:ge.mano,x,z,g,y:c.ys,v:0,agua:0,lib:1,saca:false,frena:false,/** está dando la media vuelta a la carrera */vira:false,pide:false,paso1:0,dir:[0,0,false,null],/** lo que empuja el pulgar dentro de la marcha, de 0 a 1 (null: teclado, o va solo). Lo pone la página en cada cuadro */pulgar:null,pedido:null,real:0,trab:0,muro:null,ax:x,az:z,mira:null,alto:0,c,ge,tela:cp,marcha:MA,get VA(){return MA.anda},get VR(){return MA.corre},get VE(){return MA.esprinta},/** 0…1: lo que le falta de aliento. Si el aliento lo lleva otro (fuelle: Infinity), que lo ponga él */falto:0,/** pide correr y no puede: trota */ahogo:0,/** quien lleva el aliento (de noche, la noche) dice aquí que se ha acabado; y en quiere, lo que piden las manos, llegue o no */corta:false,quiere:undefined,/** guarda una orden hasta que el cuerpo quede libre: haz() dice si ha podido. Vale la última; se olvida a los t segundos */orden(haz,t=.6){s.cola=null;if(!haz())s.cola={haz,t}},cola:null,/** está cogiendo algo (coger.js) */toma:null,/** lo que ha tocado: lo mira un momento {x,y,z,t} · y la mano que tiene puesta en algo (toca.js) */ojo:null,posa:null,/** (x,z,a) → si lo que hay hacia a se pasa por encima (toca.js, bajo), o null · cuántos segundos hay que empujar · hacia dónde va a pasar · y pasando */salva:null,salvaT:.2,fr:null,pasa:null,pon(x,z,g){s.toma=s.ojo=s.posa=s.fr=s.pasa=null;c.coloca(x,z,g);cp&&cp.olvida();s.v=0;s.lib=1;s.vira=s.saca=s.frena=s.pide=false;s.paso1=s.real=s.trab=0;s.muro=null;s.ax=x;s.az=z;copia()},
  paso(dt,ox,oz,corre,nivel){s.toma?.paso(dt);niv=nivel;let L=Math.hypot(ox,oz);s.posa?.paso(dt,L>.05);const oj=s.ojo;if(oj&&(oj.t-=dt)<0)s.ojo=null;const dt0=s.dt0||dt,h=s.agua=niv-alt(c.x,c.z);
   // el agua frena, y con ella por la rodilla ya no se corre: se vadea
   let v=0,rum=null,qr=null;if(typeof s.encara==='number')qr=rum=s.encara;if(c.ges){s.frena=s.pide=false;s.paso1=0;L=0}/* agacharse a la carrera frena y agacha; se vuelve a correr al soltar y pedirlo otra vez */if(!(s.quiere??corre)||!s.agach)s.refrena=false;else if(!s.agA)s.refrena=true;if(s.refrena)corre=false;
   // sin aliento (quiere correr y no le dejan) no se pone a andar: trota. Y no vuelve a correr a trompicones, cada vez que coge una pizca de aire: tiene que aflojar, o recobrarse un rato
   if(!s.quiere||s.agach||s.refrena)s.ahogo=0;else if(!corre){if(s.corta)s.ahogo=2}else s.ahogo=Math.max(0,s.ahogo-dt);const tro=s.ahogo>0&&!s.agach&&L>.05;if(tro)corre=true;
   if(corre&&L>.05)s.agach=false;s.agA=s.agach;
   if(s.cola){const q=s.cola;if((q.t-=dt)<0||q.haz())s.cola===q&&(s.cola=null)}
   // esprintar (corre===2) gasta el aliento; se recobra andando, y más quieto
   {const e=s.esp=corre===2&&!tro&&L>.05&&h<.25&&!s.sinA&&!c.ges;if(s.fuelle<1e6){s.fuelle=cl(s.fuelle+dt*(e?-1:s.v<.3?1.9:s.v<2?1.3:.55),0,FUELLE);if(s.fuelle<=0)s.sinA=true;else if(s.fuelle>FUELLE*.4)s.sinA=false;s.falto=1-s.fuelle/FUELLE}}
   // un toque corto también da un paso entero
   if(L>.05){if(!s.pide)s.paso1=.32;s.pide=true;s.dir=[ox,oz,corre,typeof s.pulgar==='number'?cl(s.pulgar,0,1):null]}else{s.pide=false;if(s.paso1>0)[ox,oz,corre]=s.dir}s.paso1-=dt;L=Math.hypot(ox,oz);if(L>.05){/* pu: cuánto empuja el pulgar dentro de la marcha (0…1); null, con el teclado o cuando va él solo *//* el primer paso es siempre un paso entero, por poco que se empuje: un empujoncito sirve para colocarse */const pu=tro||s.esp||s.dir[3]===null?null:s.paso1>0&&!corre&&!s.agach?Math.max(s.dir[3],.6):s.dir[3],de=(k,n)=>pu===null?n:lp(...MARCHA.pulgar[k],pu)*n/MARCHA[k];v=corre?lp(tro?MA.trota:s.esp?MA.esprinta:de('corre',lp(MA.corre,MA.corre_mal,s.cansado)),1.30,ss(.12,.55,h)):s.agach?de('agacha',MA.agacha):de('anda',MA.anda);/* para el oído del Ciego: el paso que pide el pulgar */s.pedido=pu===null?null:v;v*=(s.brio??1)*(s.tiento??1)*(1-.55*ss(.13,.85,h));/* [obra] brio = el paso, más corto si está mal o arrastra algo; tiento = se arrima a algo que quema */ox/=L;oz/=L;/* adonde quiere ir, aunque aún no pueda: la cabeza va por delante */qr=Math.atan2(ox,oz)}
   if(h>1.12)s.saca=true;else if(h<.95)s.saca=false;if(s.saca&&ob.sale){[ox,oz]=ob.sale(c.x,c.z);v=cl(.9+(h-1.05)*4,.9,1.7)}
   // cuesta: hacia dónde va, cuánto sube el suelo. Subir cuesta; bajar, se frena un poco
   const di=v>0?[ox,oz]:[Math.sin(c.g),Math.cos(c.g)],cu=(alt(c.x+di[0]*.5,c.z+di[1]*.5)-alt(c.x-di[0]*.3,c.z-di[1]*.3))/.8;v*=1-cl(cu>0?cu*.75:-cu*.30,0,.4);
   // lanzado y con la orden contraria: primero clava el pie y frena, luego sale
   const vs=Math.hypot(c.svx,c.svz);if(v>0&&vs>1.9&&(c.svx*ox+c.svz*oz)/vs<-.45)s.frena=true;else if(vs<1.0||!v||(c.svx*ox+c.svz*oz)/vs>.2)s.frena=false;
   // algo bajo, de frente y con suelo al otro lado: le pasa por encima él solo, sin botón. Andando, al quinto de segundo de ir hacia ello; corriendo, sin parar y a más ritmo. Quién dice qué es bajo: s.salva (palpa.js)
   if(s.pasa&&c.ges!==s.pasa.g){const q=s.pasa;s.pasa=null;/* cae andando, no se queda plantado */if(!c.ges&&v>0){const k=Math.min(v,Math.hypot(c.vx,c.vz));c.svx=Math.sin(q.a)*k;c.svz=Math.cos(q.a)*k}}
   if(!s.salva||c.ges||s.agach||s.saca||s.vira||s.frena||h>.2||s.cansado>.5||!(v>0))s.fr=null;else{const a=Math.atan2(ox,oz),va=Math.hypot(c.svx,c.svz);let q=s.fr;if(q&&(Math.abs(giro(a-q.a0))>.5||q.t>2.5))q=s.fr=null;
    if(!q){const K=.55+.26*va,X=Math.sin(a),Z=Math.cos(a);for(let l=.3;l<K;l+=.12)if(ob.ocupa(c.sx+X*l,c.sz+Z*l)){const b=s.salva(c.x,c.z,a);if(b&&b.d<K+.45)q=s.fr={...b,a0:a,t:0};break}}
    if(q){q.t+=dt;const X=Math.sin(q.a),Z=Math.cos(q.a),dx=q.x-c.x,dz=q.z-c.z,d=dx*X+dz*Z,l=dx*Z-dz*X,/* cuanto más lanzado llega, más se come del primer paso */D=.87+(va>1.4?.21:.16)*(va-1.4);if(d<.42||d<D-.30)s.fr=null;else if(d<D&&q.t>(va>2&&s.salvaT<.5?.05:s.salvaT)&&Math.abs(giro(q.a-c.g))<.45){/* empieza por el trozo que toca según lo cerca que esté: así la zancada cae siempre igual */const r=lp(1.12,1.9,cl((va-1.4)/3.4));c.haz('pasa',{ritmo:r,desde:cl((D-.03-d)/1.5,0,.24),rumbo:q.a});s.pasa={g:c.ges,a:q.a,l,t:0};s.fr=null;s.muro=null;v=0;L=0}
     else{/* y se va arrimando al hueco */const e=cl(l*2.2,-.7,.7),k=Math.hypot(1,e);ox=(X+Z*e)/k;oz=(Z-X*e)/k}}}
   if(s.pasa){const q=s.pasa,k=ss(0,.42,q.t),j=ss(0,.42,q.t+=dt*(c.ges?.ritmo||1));const m=q.l*(j-k);c.x+=Math.cos(q.a)*m;c.z-=Math.sin(q.a)*m;c.sx=c.x;c.sz=c.z}
   // rodea lo que tiene delante; si no hay por dónde, se para
   // s.muro = contra qué se ha parado: mientras siga empujando hacia ahí está parado de verdad, no lo intenta otra vez en cada cuadro. Se va si pide otro lado o si se abre paso
   s.lib=1;if(v>0&&!s.fr){const d0=ob.ocupa(c.sx,c.sz),q=v>2?.42:.32,a0=Math.atan2(ox,oz);let k=0,mu=s.muro;if(mu&&(s.saca||Math.abs(giro(a0-mu.a))>.5||Math.hypot(c.x-mu.x,c.z-mu.z)>.45))mu=s.muro=null;
    if(!s.saca||!d0){k=-1;const q_=mu?.55:q;for(const r of RUEDA){if(mu&&Math.abs(r)>.8)break;const a=a0+r*lado,X=Math.sin(a),Z=Math.cos(a);if(!no(c.sx+X*q_,c.sz+Z*q_,d0,h)&&!no(c.sx+X*q_*.5,c.sz+Z*q_*.5,d0,h)){k=Math.cos(r);
      // de frente contra una pared no se escurre de lado: se para
      if(!mu&&Math.abs(r)>1){const n=pared(c.sx,c.sz,q);if(n&&-(n[0]*ox+n[1]*oz)>.95&&!acaba(c.sx,c.sz,a0,h)){k=-1;break}}
      if(Math.abs(r)>.1)lado=Math.sign(r*lado);ox=X;oz=Z;break}}
     if(k<0&&!mu&&!d0){const e=acaba(c.sx,c.sz,a0,h);if(e){lado=e;k=.3;const X=oz*e,Z=-ox*e;ox=X;oz=Z}}}else k=1;
    if(mu){mu.t+=dt;mu.sin=0;mu.paso=k>0?mu.paso+dt:0;if(mu.paso>.25&&mu.t>(mu.trab?2:.4))mu=s.muro=null}else if(k<0)mu=s.muro={a:a0,x:c.x,z:c.z,t:0,sin:0,paso:0,cosa:mano(c.sx,c.sz,a0)};
    if(mu){s.lib=0;v=0;rum=a0}else{s.lib=k;v*=k**.6;rum=Math.atan2(ox,oz);
    // y si va lanzado hacia algo, afloja antes de llegar
    if(v>1.6&&!s.saca){let l=.5;const T=v>MA.esprinto?2.9:1.5;while(l<T&&!no(c.sx+ox*l,c.sz+oz*l,false,h))l+=.2;if(l<T)v=Math.min(v,Math.max(1.0,(l-.35)*2.6))}}}
   // la media vuelta a la carrera: clava, se vuelve casi en el sitio y sale cuando ya mira hacia allí. Mientras, nada de zancadas de correr: las piernas correrían sin ir a ningún lado
   if(s.frena){s.vira=true;if(vs>2.5){v=0;rum=Math.atan2(c.svx,c.svz)}else v=v>0?.4:0}else if(!v)s.vira=false;else if(s.vira&&rum!==null){const a=Math.abs(giro(rum-c.g));if(a<.6)s.vira=false;else v=Math.min(v,lp(v,1.3,ss(.6,1.3,a)))}
   // si las piernas andan y él no avanza, se para: algo lo sujeta
   {const r=Math.hypot(c.x-s.ax,c.z-s.az)/Math.max(dt0,1e-3);s.ax=c.x;s.az=c.z;s.real+=(r-s.real)*(1-Math.exp(-dt0*9));s.dt0=dt}
   if(v>0&&s.v>.7&&s.real<.3*s.v)s.trab+=dt;else s.trab=Math.max(0,s.trab-dt*2);if(s.trab>.25){s.trab=0;if(!s.saca){const a=Math.atan2(ox,oz);s.muro={a:Math.atan2(s.dir[0],s.dir[1]),x:c.x,z:c.z,t:0,sin:0,paso:0,trab:1,cosa:mano(c.x,c.z,a)};v=0;s.lib=0}}
   // al dejar de empujar se le olvida al rato
   if(s.muro&&L<.05){s.muro.t=99;if((s.muro.sin+=dt)>1.5)s.muro=null}
   const tp=s.muro&&s.muro.cosa&&s.muro.t<4&&L>.05?1:0;
   c.bajo=s.agach;const va=Math.hypot(c.vx,c.vz),re=v>0&&h>.15?cl(v/MA.anda,.5,1):1;
   const bx=c.x,bz=c.z;
   c.paso(dt*re,ox*v/re,oz*v/re,rum,{pronto:!s.vira&&!s.frena,hv:s.frena?.15:!v?(/* suelta la carrera: clava y se planta; el que esprinta necesita un paso más */(va>MA.esprinto?.13:va>1.9?.105:.14)*(s.vira?1:.4)):v>MA.esprinto||va>MA.esprinto?.26:v>2||va>2?.14:.20,hg:va>MA.esprinto?.24:v>2?.15:s.agach?.30:.18,choca:s.pasa?(x,z,ax,az)=>[ax,az]:choca,vetado:s.agach?(/* agacharse a la carrera: primero frena con las piernas de quien frena, y luego se agacha */va>1.9?vetoR:vetoA):s.vira&&vs<2.5?veto:v>MA.esprinto&&va>2.6||va>MA.esprinto-.1?vetoE:corre&&!s.esp&&va>MA.corre*.86&&v>MA.corre*.9?vetoU:Math.max(v,va)>=(v?1.9:2.4)||!v&&va>.3&&TIP[B.clip[c.f]]==='c'?vetoR:/* parando a la carrera, el que ya frena acaba de frenar *//* los pasos del derrengado son de un metro por segundo: solo quieto o arrancando, que más deprisa patinan */s.cansado>.3&&va<.6?vetoD:veto});
   // lanzado, las piernas van a la velocidad a la que va él: el actor corría algo más despacio, y si no se da la misma prisa hay que arrastrarlo y el pie resbala
   if(v>1.9&&!c.ges&&!s.frena){const r=c.ritmo||1,v0=Math.hypot(c.vx,c.vz)/r,q=Math.hypot(c.svx,c.svz);if(v0>2.4&&q>2.4)c.ritmo=pri+=(cl((q/v0)**.75,.9,1.24)-pri)*(1-Math.exp(-dt*9));else pri=r}/* agachado y deprisa, lo mismo: los pasos grabados son de un metro por segundo */else if(s.agach&&v>1.05&&!c.ges&&!s.frena&&!s.vira){const r=c.ritmo||1,v0=Math.hypot(c.vx,c.vz)/r,q=Math.hypot(c.svx,c.svz);if(v0>.45&&q>.7)c.ritmo=pri+=(cl(q/v0,1,AGIL)-pri)*(1-Math.exp(-dt*9));else pri=r}else pri=c.ritmo||1;
   // último recurso: si con el agua al cuello no avanza hacia la arena (algo lo encierra), el agua pone lo que falta
   if(h>1.2&&ob.sale){const[ux,uz]=ob.sale(bx,bz),e=1.8*cl((h-1.2)/.12,0,1)*dt-(c.x-bx)*ux-(c.z-bz)*uz;if(e>0){c.x+=ux*e;c.z+=uz*e;c.sx=c.x;c.sz=c.z}}
   // corriendo, el pie que llega pisa en cuanto roza la arena (el actor aún lo llevaba un palmo a ras de suelo, y parecía que patinaba), y por el aire va algo más alto (a fondo ya lo lleva alto). Cuesta abajo de verdad, no: la rodilla daría tirones. pm: por dónde iba cada pie; t: lo que le queda de pisar por su cuenta
   c.pies.forEach((p,l)=>{const m=p.m,o=pm[l],h=m[1]-alt(m[0],m[2]),q=Math.hypot(m[0]-o.x,m[2]-o.z)/dt;if(c.con>>(l*2)&3||c.ges||!s.vira&&(va<2.6||c.firme<.5||cu<-.15))o.t=0;else{if(!o.t&&p.on<0&&p.suelta<=0&&h<.035&&h<o.h&&q<3.5)o.t=.1;if(o.t>0){o.t-=dt;c.con|=2<<l*2;if(o.t<=0)o.t=-1}else if(h>.08)o.t=0}o.x=m[0];o.h=h;o.z=m[2]});
   vuelo+=((c.ges?0:s.vira?1:/* girando de lado a la carrera, el pie que cruza pasa bien por alto: si no, barre la arena */v>1.9&&va>2.6&&rum!==null&&Math.abs(giro(rum-c.g))>.4?1:.5*ss(1.9,3.2,va)*(1-ss(4.4,5.2,va)*cl(c.firme*2-1)))-vuelo)*(1-Math.exp(-dt*9));
   c.asienta(dt,{aparta:c.ges||oc>0?0:1,retoca:P=>{ge.haz(P,c,dt,{mirada:c.ges&&!c.ges.g.sost?null:oj?Math.atan2(oj.x-c.x,oj.z-c.z):s.mira,ojo:!!oj,alto:oj?Math.atan2(c.ys+(s.agach?1.05:1.55)-oj.y,Math.hypot(oj.x-c.x,oj.z-c.z)+.05):s.alto,cuesta:cu,agua:h,porte:armado?1:0,suelto:c.ges?1:0,rumbo:qr,agach:s.agach,tope:tp,pared:tp?(()=>{let d=.2;const X=Math.sin(c.g),Z=Math.cos(c.g);while(d<.6&&!ob.ocupa(c.x+X*d,c.z+Z*d,.01))d+=.02;return d})():.5,ocupa:oc>0||!!s.posa||Math.max(ag.L,ag.R)>.3,dos:Math.max(ag.L,ap.L)>.3&&Math.max(ag.R,ap.R)>.3,cansado:s.cansado,falto:s.falto,frio:s.frio,mar});s.toma?.brazo(P,c,dt);if(vuelo>c.alza)c.alza=vuelo;
     // lo que otros le hagan con los brazos (apuntar, coger, soplar al fuego) manda sobre los gestos de reposo
     if(retoca){for(let i=0;i<4;i++)for(let k=0;k<4;k++)an[i*4+k]=P[ME[i]+k];ag.L=ag.R=ap.L=ap.R=0;retoca(P,c,dt);let d=0;for(let i=0;i<4;i++){let q=0;for(let k=0;k<4;k++)q+=an[i*4+k]*P[ME[i]+k];d=Math.max(d,1-Math.abs(q))}oc=d>3e-4?1.5:oc-dt}s.posa?.brazo(P)},pisada:(x,z,r,izq)=>huella(x,z,r,izq,niv)});c.niv=niv;cp&&cp.paso(dt,c);copia()}};
 const copia=()=>{s.x=c.x;s.z=c.z;s.g=c.g;s.y=c.ys;s.v=Math.hypot(c.vx,c.vz)};return s}
// a quien le molesta el movimiento, la imagen no se le abre
const QUIETA=!!globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
// ---------- la cámara ----------
// Una buena no se nota: se pone detrás sola, pasa por encima de lo bajo y nunca da un tirón. Todo lo que gira aquí tiene arranque y frenada.
const an=a=>Math.atan2(Math.sin(a),Math.cos(a)),RATON=!!globalThis.matchMedia&&!globalThis.matchMedia('(pointer:coarse)').matches,SUBE=[0,.1,.2,.3,.4,.5,.6];
// el dedo que está puesto en la vista, aunque no se mueva: mientras esté, la vista es suya (la mitad de la izquierda es del andar, como en manos.js)
const DEDO=new Set();if(globalThis.addEventListener&&globalThis.document){addEventListener('pointerdown',e=>{if(e.isPrimary)DEDO.clear();/* el primer dedo: si otro se quedó apuntado, ya no está */if(e.pointerType==='touch'&&e.clientX>=innerWidth*.44)DEDO.add(e.pointerId)},true);for(const n of['pointerup','pointercancel'])addEventListener(n,e=>DEDO.delete(e.pointerId),true)}
// velocidad de giro para llegar a d sin pasarse: acelera, corre y frena
const rampa=(w,d,top,ac,dt)=>{const v=Math.sign(d)*Math.min(top,Math.sqrt(1.6*ac*Math.abs(d)),Math.abs(d)/Math.max(dt,1e-3)),q=ac*dt*(Math.abs(v)<Math.abs(w)?1.6:1);return w+cl(v-w,-q,q)};
/** Quien lleva la vista cuando la quiere llevar el juego: como un operador de cine, con arranque y frenada. c = {yaw,pit}.
 *  c.lleva(yaw,pit|null,dt,{top,ac}), en cada cuadro → 1 al llegar, -1 si el jugador ha tocado la vista (y entonces manda él), 0 mientras va. c.toca = segundos desde que la tocó. c.mira(dt) lo cuenta; si la vista no está como se dejó, la ha movido él */
export const operador=c=>{let vy=c.yaw,vp=c.pit;c.w=c.wp=0;c.toca??=9;c.deja=()=>{vy=c.yaw;vp=c.pit};
 c.mira=(dt=0)=>{if(c.li!==false&&(Math.abs(c.yaw-vy)>1e-5||Math.abs(c.pit-vp)>1e-5)||DEDO.size){c.toca=0;c.w=c.wp=0}c.toca+=dt;c.deja()};
 c.lleva=(yw,pt,dt,{top=1.8,ac=4}={})=>{c.mira();if(c.toca<=dt*1.01)return-1;const d=an(yw-c.yaw),e=pt==null?0:pt-c.pit;c.w=rampa(c.w,d,top,ac,dt);c.wp=rampa(c.wp,e,Math.min(top*.5,.9),ac*.5,dt);c.yaw+=c.w*dt;c.pit+=c.wp*dt;c.deja();c.va=true;return Math.abs(d)<.02&&Math.abs(c.w)<.08&&Math.abs(e)<.02?1:0};return c};
/** Para ir a otra vista y volver: cuánto se ha ido ya, de 0 a 1. Quien llama le da arranque y frenada con ss(0,1,k). giro = lo que hay que girar, en radianes: cuanto más, más despacio, y nunca pasa de 120°/s */
export const trasla=(k,si,giro,dt,min=.8)=>cl(k+(si?dt:-dt)/Math.max(min,1.5*giro/2.05));
/** cam.cir = () => lo que estorba, [x,z,radio,alto] (sin alto, no se pasa por encima; un quinto número: es fino y la vista lo deja pasar) · cam.gig = () => [x,z,radio] del gigante, o null · cam.apunta = que no se mueva sola */
export function camara(cam){const c={yaw:Math.PI,pit:.16,dist:3.7,d:3.7,x:0,y:0,z:0,li:false,/** grados que se abre ahora la imagen por la carrera; quien lleva el ángulo se los suma */ab:0,
  /** ladeo de la vista que no tuerce el andar (dia.js) */lad:0,/** lo que sube para pasar por encima de algo */sube:0,alza:0,/** lo que se acerca agachado o echado */ce:1,/** de 0 a 1: hay algo entre la cámara y él, y se abre (M.mando.hoyo) */hueco:0};
 operador(c);let rx=0,rz=0,fi=0,vs=0,vd=0,Dl=3.7,fr=1,ad=0,va=0,hu=0,vh=0,v0=0,vq=0,de_=0,go=0,gf=0,cho=false,tS=9,ga=null,L=[],qu=0;
 // hasta dónde llega la vista, de él a la cámara, sin tropezar: 1 si llega del todo. qu = con qué: 1 algo bajo, 2 algo alto, 3 el suelo
 const largo=(x,z,yw,pt,DI,la,r,todo)=>{const cp=Math.cos(pt)*DI,X=-Math.sin(yw)*cp-Math.cos(yw)*la,Z=-Math.cos(yw)*cp+Math.sin(yw)*la,Y=Math.sin(pt)*DI,a=X*X+Z*Z;let m=1;qu=0;
  for(const o of L){const p=x-o[0],q=z-o[1],R=o[2]+r,b=p*X+q*Z,e=p*p+q*q-R*R,D=b*b-a*e;if(D<=0||b>=0)continue;const k=Math.sqrt(D),t1=(-b+k)/a;let t=Math.max(0,(-b-k)/a);if(t>=m||!todo&&(o[4]&&t1<1||!o[3]&&o[2]<.22)/* un palo no mueve la cámara: se abre */)continue;const bajo=o[3]&&o[3]<3;if(bajo){const to=o.y+o[3]+.14-c.y;if(Y*t>to){if(Y*Math.min(1,t1)>=to)continue;t=Math.max(t,to/Y)}}if(t<m){m=t;qu=bajo?1:2}}if(todo)return m;
  const n=Math.ceil(DI/.4);let y0=1;for(let i=1;i<=n;i++){const t=i/n;if(t-1/n>=m)break;const y=c.y+Y*t-alt(x+X*t,z+Z*t)-.28;if(y<0){const u=(i-1+y0/(y0-y))/n;if(u<m){m=u;qu=3}break}y0=Math.max(y,1e-3)}return m};
 // cuánto hay que subir para que llegue
 const sube=(x,z,DI,la)=>{let e=0,mj=-9;for(const q of SUBE){if(c.pit+q>1.25||1-q*.6<=mj)break;const m=Math.min(1,largo(x,z,c.yaw+c.lad,c.pit+q,DI,la,.34)+.03)-q*.6;if(m>mj){mj=m;e=q}}return e};
 c.pon=(dt,s,niv,al=1.62)=>{const v=s.v||0,M=s.marcha||MARCHA,nuevo=!c.li;
  {/* correr se nota: la imagen se abre y la cámara baja, así que el suelo pasa más deprisa. Entra rápido y se va despacio */let a=VISTA.corre*ss(M.corro,M.corre*.9,v)+(VISTA.esprinta-VISTA.corre)*ss(M.corre*1.05,M.esprinta*.93,v);if(QUIETA)a=0;c.ab=lp(c.ab,a,1-Math.exp(-dt*(a>c.ab?7:3.5)))}
  const de=c.ab/VISTA.esprinta,sx=s.x,sy=s.y+al-VISTA.suelo*de,sz=s.z,k=1-Math.exp(-dt*14),ky=1-Math.exp(-dt*7);if(nuevo){c.x=sx;c.y=sy;c.z=sz;c.w=c.wp=vs=vd=0;tS=9}c.x=lp(c.x,sx,k);c.z=lp(c.z,sz,k);c.y=lp(c.y,sy,ky);
  c.mira(dt);c.li=true;
  // ---- se pone detrás sola, y la inclinación vuelve a la de andar ----
  {const g=s.g||0,kr=1-Math.exp(-dt/.45),anda=(s.pide??v>.5)&&v>.35;if(v<.35||nuevo){rx=Math.sin(g);rz=Math.cos(g)}else{/* el rumbo, por su media: en zigzag la vista no va y viene */rx+=(Math.sin(g)-rx)*kr;rz+=(Math.cos(g)-rz)*kr}
   const dg=ga===null?0:an(g-ga);ga=g;
   if(!c.va){const si=anda&&s.encara==null&&!c.apunta&&c.toca>(RATON?VISTA.raton:VISTA.espera),d=an(Math.atan2(rx,rz)-c.yaw),D=Math.abs(d);let q=0,e=0;
    if(si){q=lp(VISTA.gira,VISTA.giraC,ss(1.8,4.2,v))*Math.min(1,D/.6)*ss(.02,.22,D)*lp(1,.55,ss(2.2,2.8,D))*ss(.5,.9,Math.hypot(rx,rz))*(RATON?.5:1);/* si el rumbo gira con la vista es que el pulgar está quieto: se abre el corro */fi+=((Math.abs(c.w)>.1&&dg*c.w>0?Math.min(1,dg/(c.w*dt)):0)-fi)*(1-Math.exp(-dt/.8));q*=1-.5*fi;/* de frente, sigue por donde iba */q*=D>2.4&&Math.abs(c.w)>.05?Math.sign(c.w):Math.sign(d);
     if(c.toca>1.2){const p=c.pit>.26?.26-c.pit:c.pit<.04?.04-c.pit:0;e=cl(p*.9,-.17,.17)*(RATON?.5:1)}}else fi=0;
    c.w+=cl(q-c.w,-dt*3,dt*2.2);c.wp+=cl(e-c.wp,-dt*.6,dt*.6);if(!si&&Math.abs(c.w)<.002)c.w=0;c.yaw+=c.w*dt;c.pit+=c.wp*dt}c.va=false;c.deja()}
  // ---- lo que hay detrás ----
  // agachado y echado, más cerca; y en vertical se adelanta hacia donde corre, que por delante se vea más sitio que por detrás. Nada de esto al apuntar
  {const e=c.apunta?1:s.tumba?VISTA.cercaT:s.agach?VISTA.cercaA:1;c.ce=nuevo?e:lp(c.ce,e,1-Math.exp(-dt*VISTA.baja));const l=Math.sin(c.yaw-(s.g||0)),A=cam.aspect<1&&!c.apunta&&!nuevo?l*(l>0?VISTA.adelD:VISTA.adelI)*ss(2,3.6,v):0,w=5;va+=(w*w*(A-ad)-2*w*va)*dt;ad+=va*dt;if(nuevo)ad=va=0}
  const DQ=c.dist*c.ce*(1+.04*de),la=(c.hom??.42)*c.ce+ad,DI=Dl=nuevo?DQ:lp(Dl,DQ,1-Math.exp(-dt*(DQ<Dl?6:3)));/* lo que estorba, aparte: va por su muelle */L.length=0;for(const o of c.cir?.()||[]){const q=DI+o[2]+1.6;if((o[0]-c.x)**2+(o[1]-c.z)**2<q*q){if(o[3])o.y??=alt(o[0],o[1]);L.push(o)}}
  // pasa por encima de lo bajo, y empieza a subir antes de llegar
  {const u=v*.35/(Math.hypot(rx,rz)||1),e=Math.max(sube(c.x,c.z,DI,la),v>.4?sube(c.x+rx*u,c.z+rz*u,DI,la):0);if(nuevo)c.sube=c.sb=e;else{if(e>=c.sb-.01){c.sb=e;tS=0}else if((tS+=dt)>.4)c.sb=e;const w=c.sb>c.sube?5.5:2.4;vs+=(w*w*(c.sb-c.sube)-2*w*vs)*dt;c.sube+=vs*dt}}
  const yw=c.yaw+c.lad,pt=c.pit+.16*c.lad+c.sube,cp=Math.cos(pt),dx=-Math.sin(yw)*cp,dy=Math.sin(pt),dz=-Math.cos(yw)*cp;let D=DI*largo(c.x,c.z,yw,pt,DI,la,.2),gi=0;if(D<DI)D=Math.max(1.6,D-.04);/* encerrado de verdad: más cerca no se ve nada; lo que quede en medio se abre a su alrededor */
  // el gigante: la cámara no se mete en la nuca, sube por encima del hombro
  {const G=c.gig?.();if(G){const l=L;L=[G];const m=DI*largo(c.x,c.z,yw,pt,DI,la,0);L=l;if(qu===2&&m<D){D=Math.max(1.6,m-.1);gi=1}}}c.alza=lp(c.alza,gi*.6,1-Math.exp(-dt*5));
  // se acerca sin tirón y se aleja con calma
  {const f=Math.min(1,D/DI);if(nuevo){fr=f;vd=0}else{const w=f<fr?VISTA.acerca:VISTA.aleja;vd+=(w*w*(f-fr)-2*w*vd)*dt;fr+=vd*dt}c.d=fr*DI}
  {const h=largo(c.x,c.z,yw,pt,c.d,la*Math.min(1.2,c.d/DI),.28,true)<.995?1:0;c.hueco=nuevo?h:lp(c.hueco,h,1-Math.exp(-dt*9))}
  // el peso, de día (c.peso): al frenar la carrera la cámara se hunde un dedo; al chocar, un golpe seco. Muy poco, y nada con «menos movimiento»
  {const q=c.peso&&!QUIETA&&!nuevo&&!c.apunta,li=s.muro?0:s.lib??1;de_=nuevo?0:lp(de_,(v0-v)/Math.max(dt,1e-3),1-Math.exp(-dt*12));v0=v;vq=Math.max(v,vq-dt*6);const o=q&&vq>2.4?.036*ss(6,16,de_):0;vh+=(150*(o-hu)-18*vh)*dt;hu+=vh*dt;if(nuevo)hu=vh=0;
   if(li<.6){if(q&&!cho&&v>2.4){go=.2;gf=Math.min(1,(v-1.4)/3.6)}cho=true}else if(li>.9)cho=false;go=Math.max(0,go-dt)}
  const kg=go>0?gf*Math.sin(Math.PI*(1-go/.2)):0,ba=hu+.012*kg,D_=c.d-.034*kg;
  // él queda siempre en el mismo lado de la imagen: el hombro se encoge con la distancia
  const lh=la*Math.min(1.2,c.d/DI),lx=lh*Math.cos(yw),lz=-lh*Math.sin(yw),px=c.x+dx*D_-lx,pz=c.z+dz*D_-lz,py=Math.max(c.y+dy*D_+c.alza-ba,alt(px,pz)+.3,niv+.3);cam.position.set(px,py,pz);cam.lookAt(c.x-lx-dx*6,c.y-dy*6-c.alza*1.2-ba*3.2-.05*kg,c.z-lz-dz*6)};return c}
