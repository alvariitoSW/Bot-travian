// La portada: cada sitio es una foto del juego a pantalla completa. Se entra por su nombre; la foto se mira. Al lado asoma la siguiente, por un ojo; se tira de él y se abre.
// Vive aparte del juego y no importa nada: así sale enseguida y se puede mirar mientras lo demás baja. Son fotos y recortes de la propia página: no usa la tarjeta gráfica.
// Los sitios salen de sus fichas (capitulos.js). empaqueta.mjs los deja escritos en la página (#sitios); sin empaquetar, los trae nosala.js al llegar.
// Con el juego habla por window.PORTADA (al final del archivo). Mientras se juega está quitada: ni un dibujo ni un reloj.
(()=>{'use strict';
const $=n=>document.getElementById(n),{max,min,abs}=Math,P=$('inicio'),HS=$('mo'),CV=$('canto'),O=$('ojos'),L_={antes:$('antes'),luego:$('luego')},graba=/[?&]graba/.test(location.search);
const quieto=matchMedia('(prefers-reduced-motion:reduce)'),NS='http://www.w3.org/2000/svg',crea=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
// ---------- relámpagos suaves: para quien le molesten o le hagan daño. Se elige aquí o en la pausa, y se recuerda ----------
let suave=quieto.matches;try{const v=localStorage.getItem('nosala-suave');if(v)suave=v==='1'}catch{}
const reT=()=>{for(const b of document.querySelectorAll('.re')){b.textContent='Relámpagos suaves: '+(suave?'sí':'no');b.setAttribute('aria-pressed',suave)}};
document.addEventListener('click',e=>{if(!e.target.closest?.('.re'))return;suave=!suave;try{localStorage.setItem('nosala-suave',suave?'1':'0')}catch{}reT()});

// ---------- las hojas: la cubierta y una por sitio. «v», de pie; «a», apaisada: qué punto se guarda al recortar, cuál se ve por el ojo, tinta de abajo, tinta de arriba y tres colores, de arriba abajo, para antes de que llegue la foto ----------
const lee=t=>{const[x,y,ox,oy,c,t_,...k]=t.split(' ');return{f:[+x,+y],d:[+ox,+oy],c,t:t_,k}},TAM={v:[1000,1740],a:[1600,900]};
const CUB={id:'',foto:'cubierta',nombre:'Nosala',v:lee('50 50 42 31 clara oscura #a5805c #a39b86 #3c4133'),a:lee('45 75 41 37 clara clara-oscura #b9a486 #a89f8b #464c3a')};
let H=[],N=0,clave='',W=0,A=0,ori='',T=1,A0=52,eje=0,xs=[];
let deja='',buscada=false,hay=false,movida=false,puesta=!graba,entrando=null,quiere=null;       // dónde dejó la partida · si ya se sabe · si el juego deja entrar · si ha pasado de foto · a la vista · yendo a jugar · lo que pidió antes de tiempo
let base=0,otra=-1,lado=1,p=0,asoma=0,mira=0,sobria=false;                                       // en qué hoja estoy; cuál se abre, por qué lado y cuánto; cuánto asoman las de al lado; el ratón encima; si va justo de dibujo
const mano={al:()=>{},mira:()=>{}};

const monta=S=>{const c=JSON.stringify(S);if(c===clave)return;const antes=H[base]?.id;clave=c;HS.textContent='';
 H=[CUB,...S.map(s=>({...s,foto:s.v?s.foto||s.id:'',v:s.v&&lee(s.v),a:s.a&&lee(s.a)}))];N=H.length;
 const iViaje=H.findIndex((x,k)=>k>0&&!x.aparte),iPruebas=H.findIndex((x,k)=>k>0&&x.aparte);
 const irViaje=()=>{const k=deja?H.findIndex((x,j)=>j>0&&x.id===deja&&!x.aparte):-1;va(k>0?k:iViaje,700)};
 H.forEach((s,i)=>{delete s.u;s.v??=s.a??lee('50 50 50 50 clara clara #616c7d #5d6672 #424856');s.a??=s.v;const e=s.e=crea('section','sitio'+(i?'':' cubierta')+(s.nombre.length>12?' largo':'')),f=s.fo=crea('div','foto');s.im=crea('img');s.im.alt='';s.im.draggable=false;f.append(s.im);
  // la puerta es el nombre con su palabra, y un margen alrededor. Fue la pantalla entera, y se entraba sin querer
  const b=s.b=crea('button','puerta',i?s.nombre:'');b.disabled=!hay;b.onclick=()=>pulsa(i);if(!i)b.id='sg';
  const t=crea('div','texto'),l=crea('div','linea'),nm=crea('p','nombre',s.nombre);l.append(s.pal=crea('p','palabra'));for(const e of[nm,l])e.setAttribute('aria-hidden','true');t.append(b,nm,l);
  s.m=document.createElementNS(NS,'svg');s.m.setAttribute('class','marcas');s.m.setAttribute('aria-hidden','true');s.ms=S.map(()=>s.m.appendChild(document.createElementNS(NS,'path')));
  if(iViaje>0&&iPruebas>1){s.sep=s.m.appendChild(document.createElementNS(NS,'line'));s.sep.setAttribute('class','sep');s.sep.setAttribute('y1','15');s.sep.setAttribute('y2','33')}
  const ca=crea('div','cabeza'),iz=s.iz=crea('div','iz'),de=s.de=crea('div','de');
  if(i){const c=crea('button','casa','Nosala');c.setAttribute('aria-label','Nosala, ir a la primera foto');c.onclick=()=>va(0);iz.append(c)}
  if(iViaje>0&&iPruebas>0){const al=crea('nav','alas');al.setAttribute('aria-label','El viaje y pruebas');const bv=crea('button',i&&!s.aparte?'activo':'','El viaje'),bp=crea('button',i&&s.aparte?'activo':'','Pruebas');if(i&&!s.aparte)bv.setAttribute('aria-current','true');if(i&&s.aparte)bp.setAttribute('aria-current','true');bv.onclick=irViaje;bp.onclick=()=>va(iPruebas,700);al.append(bv,bp);iz.append(al)}
  s.nu=crea('button','','Partida nueva');s.nu.onclick=()=>abre('nueva');s.aj=crea('button','','Ajustes y créditos');s.aj.onclick=()=>abre('ajustes');de.append(s.nu,s.aj);if(s.aparte)de.append(crea('p','sobre','Fuera del viaje'));ca.append(iz,de);e.append(f,t,s.m,ca);
  // sin partida, el aviso va delante de la primera tormenta: después ya se encuentra en los ajustes
  if(!i){s.av=crea('div','avisos');s.av.append(crea('p','','Mejor con cascos'),crea('button','re'));e.append(s.av)}HS.append(e)});
 base=max(0,H.findIndex(s=>s.id===(antes??deja)));O.setAttribute('aria-valuemax',N-1);otra=-1;p=0;ori='';viste();reT();if(puesta){mide();aqui()}};
/** cada foto dice lo que hace: «Seguir» en la tuya, «Entrar» en las demás, «Empezar» si no hay partida */
const viste=()=>{const D=H.find(s=>s.id===deja&&s.id);H.forEach((s,i)=>{const mio=s===D;s.pal.textContent=i?(mio?'Seguir':!D&&i===1?'Empezar':'Entrar')+(s.obra?' · en obra':''):D?'Seguir: '+D.nombre:'Empezar';if(!i){s.b.textContent=s.pal.textContent;}
  s.b.setAttribute('aria-label',i?(mio?'Seguir en ':!D&&i===1?'Empezar en ':'Entrar en ')+s.nombre:'Nosala. '+s.pal.textContent);s.nu.hidden=!(D&&(mio||!i));s.aj.hidden=!!i&&!mio;if(s.av)s.av.hidden=!!D;
  s.ms.forEach((m,j)=>m.classList.toggle('tuyo',H[j+1]===D&&!mio))});if(D){$('nud').textContent=D.nombre}};

// ---------- las fotos, de una en una: la que se ve, la de al lado, la de atrás y las dos siguientes. Las lejanas, solo si se va a ellas ----------
const pon=i=>{const s=H[i];if(!s||!s.foto)return Promise.resolve();const u=`fotos/${s.foto}-${ori}.webp`;if(s.u===u)return s.pr;s.u=u;s.im.classList.remove('lista');const im=new Image();im.fetchPriority=i===base?'high':'low';im.src=u;
 return s.pr=im.decode().then(()=>{if(s.u!==u)return;s.im.src=u;return s.im.decode().then(()=>s.im.classList.add('lista'))}).catch(()=>{if(s.u===u)s.u=''})};
let cola=0;const cerca=async()=>{const yo=++cola;for(const i of[base,base+1,base-1,...base?[]:[H.findIndex(s=>s.id===deja)],base+2,base-2]){if(yo!==cola||!puesta||entrando)return;await pon(i)}};

// ---------- las medidas ----------
const mide=()=>{if(!N)return;W=innerWidth;A=innerHeight;const o=W<A?'v':'a',g=o==='a'&&A>560;eje=parseFloat(getComputedStyle(O).paddingLeft)||24;T=g?1.3:1;A0=g?70:52;
 // la fila va de lado a lado; donde sobra sitio, cada ojo tiene sus 48 puntos. Entre El viaje y Pruebas, un hueco y su raya
 const hueco=1,n=N-1,q=min(50,(W-2*eje-20*T)/max(1,n-1+hueco));xs=H.slice(1).map((s,i)=>eje+10*T+q*(i+(s.aparte?hueco:0)));O.style.width=(xs.at(-1)||0)+10*T+eje+'px';
 const iPruebas=H.findIndex((x,k)=>k>0&&x.aparte),xSep=iPruebas>1?((xs[iPruebas-2]+xs[iPruebas-1])/2).toFixed(1):'';
 for(const s of H){const k=s[o],tinta=k.c==='oscura',al=k.t.split('-');s.e.classList.toggle('oscura',tinta);s.e.style.setProperty('--sombra',halo(k.k.at(-1),tinta));for(const[e,t]of[[s.iz,al[0]],[s.de,al.at(-1)]]){e.classList.toggle('oscura',t==='oscura');e.style.setProperty('--sombra',halo(k.k[0],t==='oscura'))}s.fo.style.background=`linear-gradient(${k.k.join(',')})`;s.im.style.objectPosition=s.fo.style.transformOrigin=k.f[0]+'% '+k.f[1]+'%';if(s.sep&&xSep){s.sep.setAttribute('x1',xSep);s.sep.setAttribute('x2',xSep)}}
 if(o!==ori){ori=o;for(const s of H)s.u='';cerca()}H.forEach((s,i)=>marcas(s,i,-1,0));pinta()};
/** la sombra de las letras: del color de su foto, oscurecido (o aclarado, si la tinta es oscura) */
const halo=(h,claro)=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),m=claro?c.map(v=>v+(255-v)*.72):c.map(v=>v*.3);return m.map(v=>v|0).join(' ')};

// ---------- el ojo: dos arcos, tres veces más largo que alto. Con el centro en (x,y) y medio largo a ----------
const ojo=(x,y,a,h=a/3)=>{a=max(a,.1);h=max(h,.05);const r=(a*a+h*h)/(2*h);return`M${(x-a).toFixed(1)} ${y.toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(x+a).toFixed(1)} ${y.toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(x-a).toFixed(1)} ${y.toFixed(1)}Z`};
const cubre=()=>{const w=W/2,g=A/2;return 3*(8*g+Math.sqrt(64*g*g+36*(w*w+g*g)))/18*1.02};     // el que ya tapa la pantalla entera
/* asoma medio ojo a cada lado; el de volver, más pequeño (solo su punta parecía el triángulo de «reproducir»). Con el ratón encima, crecen */
const cen=l=>l>0?W:0,a0=l=>A0*asoma*(l>0?1+.3*max(0,mira):.62+.4*max(0,-mira));
const abierto=(l,k,a)=>ojo(cen(l)+(W/2-cen(l))*k,A*.5,a+(cubre()-a)*k**1.7);
const marcas=(s,yo,de,k)=>s.ms.forEach((m,j)=>{const t=j+1===yo?1-k:j+1===de?k:0,mio=H[j+1].id===deja&&deja?.9:0;m.setAttribute('d',ojo(xs[j],24,(6.5+6.5*t)*T,(1.5+mio+(2.8-mio)*t)*T));m.style.setProperty('--r',(1-t).toFixed(3));m.classList.toggle('abierto',t>.5)});
/** dónde cae la foto que asoma: por el ojo se ve lo que cuenta, y al abrirse va a su sitio */
const corre=(s,l,k)=>{const f=s[ori],[iw,ih]=TAM[ori],e=max(W/iw,A/ih),x=(W-iw*e)*f.f[0]/100+iw*e*f.d[0]/100,y=(A-ih*e)*f.f[1]/100+ih*e*f.d[1]/100,z=(1-k)**3,a=A0+(cubre()-A0)*k**1.7,li=max(0,(W-W/2*k)-a-4),lh=max(0,A/2-a/3-4),c=(v,m)=>max(-m,min(m,v));
 s.fo.style.transform=sobria&&k?'':`translate(${c(((l>0?W-A0*.42:A0*.26)-x)*z,li).toFixed(1)}px,${c((A/2-y)*z,lh).toFixed(1)}px)`};
const pinta=()=>{const c=CV.children,r=['',''];H.forEach((s,i)=>{let z=0,clip='';
  if(i===base)z=2;else if(s.va)z=1;
  else if(i===otra){z=4;const d=abierto(lado,p,a0(lado));clip=`path("${d}")`;r[lado>0?1:0]=p<.995?d:''}
  else if(i===base+1||i===base-1){const l=i>base?1:-1,k=max(0,asoma-(otra>=0?p*4:0));if(k>.02&&!(otra>=0&&l===lado)){z=3;corre(s,l,0);const d=abierto(l,0,a0(l)*k);clip=`path("${d}")`;r[l>0?1:0]=d}}
  s.e.classList.toggle('ve',!!z);s.e.style.zIndex=z;s.e.style.clipPath=clip});
 c[0].setAttribute('d',r[0]);c[1].setAttribute('d',r[1]);if(otra>=0){marcas(H[base],base,otra,p);corre(H[otra],lado,p)}};

// ---------- quedarse quieta: mientras hay un dedo puesto o un ojo abriéndose, el juego no prepara nada por detrás ----------
let tQ=performance.now(),tM=0,dedos=0;const QU=[],toca=()=>{tQ=performance.now();clearTimeout(tM);if(puesta&&!entrando)tM=setTimeout(calma,1000)},calma=()=>{tM=0;if(!puesta||entrando)return suelta_();if(mov||dedos||otra>=0)return toca();suelta_();mano.mira(H[base]?.id||'')},suelta_=()=>{for(const f of QU.splice(0))f()};
const quieta=()=>!puesta||entrando||performance.now()-tQ>=990&&!mov&&!dedos?null:new Promise(r=>{QU.push(r);if(!tM)toca()});

// ---------- moverse ----------
let mov=0,asm=0,abre_=0;const suav=t=>t<.5?4*t*t*t:1-(2-2*t)**3/2,sale=t=>1-(1-t)**3;
const anima=(ms,f,fin)=>{let t0=0,n=0,id;const g=t=>{t0||=t;n++;const k=min(1,(t-t0)/ms);f(k);if(k<1)id=requestAnimationFrame(g);else fin?.((t-t0)/max(1,n-1))};id=requestAnimationFrame(g);return()=>cancelAnimationFrame(id)};
const para=()=>{if(mov){mov();mov=0}};
/** llegar a una hoja: los ojos de al lado asoman, y lo que se lee con los ojos cerrados se dice */
const aqui=()=>{H.forEach((s,i)=>{s.e.classList.toggle('aqui',i===base);s.e.inert=i!==base});const s=H[base];O.setAttribute('aria-valuenow',base);O.setAttribute('aria-valuetext',s.nombre);O.classList.toggle('oscura',s[ori].c==='oscura');
 for(const[l,d,t]of[['antes',-1,'Anterior: '],['luego',1,'Siguiente: ']]){const h=H[base+d];L_[l].hidden=!h;if(h)L_[l].setAttribute('aria-label',t+h.nombre)}
 asm&&asm();asm=0;if(entrando)return;if(quieto.matches){asoma=1;pinta()}else asm=anima(600,k=>{asoma=suav(k);if(otra<0)pinta()},()=>asm=0);toca();cuadra()};
const asienta=()=>{calla();const v=base,s=H[base=otra];otra=-1;p=0;asoma=0;movida=true;H[v].fo.style.transform=s.fo.style.transform='';marcas(H[v],v,-1,0);marcas(s,base,-1,0);foco(v);aqui();pinta();cerca()};
/** el foco pasa con la foto; quien va con teclas ve siempre dónde está */
let tecla=false;const foco=v=>{if(tecla||H[v].e.contains(document.activeElement)){H[base].e.inert=false;H[base].b.focus({preventScroll:true})}};
const abreOjo=(ms,e=suav)=>{const p0=p;abre_=1;mov=anima(ms,k=>{p=p0+(1-p0)*e(k);pinta()},q=>{mov=0;/* si no llega a cuarenta imágenes por segundo, el ojo se abre sin mover la foto de dentro */if(q>25){sobria=true;P.classList.remove('viva')}asienta()})};
const cierraOjo=()=>{const p0=p;abre_=0;mov=anima(260,k=>{p=p0*(1-sale(k));pinta()},()=>{mov=0;otra=-1;p=0;marcas(H[base],base,-1,0);pinta();toca()})};
const va=(i,ms=900)=>{if(entrando)return;i=max(0,min(N-1,i));toca();if(mov){para();if(otra===i&&p>0)return abreOjo(ms*(1-p),sale);asienta()}if(i===base)return;if(quieto.matches)return salta(i,220);otra=i;lado=i>base?1:-1;p=0;pon(i);abreOjo(ms)};
const paso=d=>va((mov?otra:base)+d,mov?420:900);
/** de una foto a otra sin ojo, con un fundido: para el dedo que corre por la fila, y para quien pide menos movimiento. Los dos nombres nunca se ven a la vez */
let tP=0;const salta=(i,ms=200)=>{para();if(otra>=0){otra=-1;p=0}for(const s of H)if(s.va){const a=s.va;s.va=a.onfinish=a.oncancel=null;a.cancel();s.e.classList.remove('muda')}if(i===base)return pinta();calla();const v=base,s=H[v];base=i;movida=true;s.fo.style.transform=H[i].fo.style.transform='';marcas(H[i],i,-1,0);
 if(ms){s.e.classList.add('muda');/* la vieja se queda debajo, callada; la nueva llega encima con su nombre ya puesto */const an=s.va=H[i].fo.animate([{opacity:0},{opacity:1}],{duration:ms,easing:'ease-in-out'});an.onfinish=an.oncancel=()=>{s.e.classList.remove('muda');if(s.va===an)s.va=null;pinta()};
  if(quieto.matches&&!raya)H[i].e.querySelector('.texto').animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:ms})}
 if(raya){asoma=0;clearTimeout(tP);tP=setTimeout(()=>pon(base),60);H.forEach((q,j)=>{q.e.classList.toggle('aqui',j===i);q.e.inert=j!==i});O.classList.toggle('oscura',H[i][ori].c==='oscura');pinta();toca()}else{foco(v);aqui();pinta();cerca()}};

// ---------- el dedo o el ratón: el ojo se abre lo que arrastras ----------
let d=null,arr=0,tT=0,malo=false,tPi=0;const largo=()=>min(W*.92,620),pisa=v=>{clearTimeout(tPi);P.classList.toggle('pisa',!!v)},LARGO=600;/* ms: un dedo que se queda puesto más tiempo está mirando, no llamando */
P.addEventListener('pointerdown',e=>{tecla=false;if(e.button||d||entrando||capa()||e.target.closest('#ojos'))return;dedos=1;toca();arr=0;malo=false;tT=e.timeStamp;d={id:e.pointerId,x:e.clientX,y:e.clientY,p0:0,v:0,ux:e.clientX,ut:e.timeStamp};if(mov){para();d.p0=p||1e-3;arr=1}
 /* se nota nada más posar el dedo: el ojo de la fila se llena y la foto empieza a acercarse */else if(!e.target.closest('button:not(.puerta)'))pisa(1)});
addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x;if(!arr){if(abs(dx)<9&&abs(e.clientY-d.y)<14)return;malo=true;pisa(0);if(abs(dx)<9||abs(dx)<abs(e.clientY-d.y))return;arr=1;d.x=e.clientX-Math.sign(dx)*2;try{P.setPointerCapture(d.id)}catch{}}
 const r=e.clientX-d.x,dt=e.timeStamp-d.ut;if(dt>0){d.v=.6*d.v+.4*(e.clientX-d.ux)/dt;d.ux=e.clientX;d.ut=e.timeStamp}
 // si coges un ojo que se estaba abriendo, lo llevas tú; si vuelves a deslizar hacia el mismo lado, es que quieres el siguiente
 if(d.p0&&!d.ya){if(abs(r)<9)return;d.ya=1;if(abre_&&r*lado<0){asienta();d.p0=0;d.x=e.clientX;return}}
 if(d.p0){p=max(0,min(1,d.p0-r*lado/largo()));return pinta()}
 const l=r<0?1:-1,i=base+l;if(quieto.matches){d.q=abs(r)>60&&H[i]?i:-1;return}if(!H[i]){if(otra>=0){marcas(H[base],base,-1,0);otra=-1;p=0;pinta()}return}
 if(i!==otra){otra=i;lado=l;pon(i);marcas(H[base],base,-1,0)}p=min(1,abs(r)/largo());pinta()});
const suelta=e=>{if(!d||e.pointerId!==d.id)return;const v=-d.v*lado,q=d.q,fuera=e.timeStamp-d.ut>90;d=null;dedos=0;toca();if(malo||arr||e.type==='pointercancel'||!P.classList.contains('pisa'))pisa(0);else tPi=setTimeout(()=>pisa(0),650);/* un toque en la foto subraya la palabra: es por ahí */if(arr)setTimeout(()=>arr=0,160);/* el clic que sigue a un arrastre no cuenta; los demás, sí */if(q>=0&&e.type!=='pointercancel')return salta(q,220);if(otra<0||mov)return;const abre=e.type!=='pointercancel'&&((!fuera&&v>.3&&p>.05)||(p>.24&&!(!fuera&&v<-.3)));abre?abreOjo(300+480*(1-p),sale):cierraOjo()};
addEventListener('pointerup',suelta);addEventListener('pointercancel',suelta);
// un toque dado nada más pasar de foto: el navegador a veces se come el «click»; si no llega, lo damos nosotros
let tq=0;P.addEventListener('pointerup',e=>{const b=e.target.closest?.('button');if(e.pointerType==='touch'&&!arr&&!malo&&e.timeStamp-tT<LARGO&&b&&!capa())tq=setTimeout(()=>b.click(),120)});
P.addEventListener('click',e=>{clearTimeout(tq);if(arr||e.detail&&!capa()&&!e.target.closest('#ojos')&&(malo||e.timeStamp-tT>LARGO)){arr=0;e.stopPropagation();e.preventDefault()}},true);
// mientras se busca la partida, las puertas están cerradas de verdad; el toque se apunta y se cumple en cuanto se sabe
P.addEventListener('click',e=>{if(hay||entrando||e.target.closest('button:not(.puerta),a,.capa,#ojos'))return;const r=H[base]?.b.getBoundingClientRect();if(r&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)pulsa(base)});

// la fila de ojos es un mando: se toca uno y se abre; con el dedo puesto, las fotos corren debajo
let raya=null;const cual=x=>{let m=0;xs.forEach((v,i)=>{if(abs(v-x)<abs(xs[m]-x))m=i});return m+1},echa=()=>{if(!raya||raya.va)return;raya.va=1;P.classList.add('raya');asm&&asm();asm=0;asoma=0;salta(cual(raya.x))};
O.addEventListener('pointerdown',e=>{if(e.button||entrando||d)return;tecla=false;if(mov){para();if(p>.5)asienta();else{otra=-1;p=0;marcas(H[base],base,-1,0);pinta()}}dedos=1;toca();raya={x:e.clientX,x0:e.clientX,id:e.pointerId,t:setTimeout(echa,170)};try{O.setPointerCapture(e.pointerId)}catch{}const m=H[base].ms[cual(e.clientX)-1];raya.m=m;m?.classList.add('toca')});
O.addEventListener('pointermove',e=>{if(!raya||e.pointerId!==raya.id)return;raya.x=e.clientX;if(!raya.va){if(abs(raya.x-raya.x0)>7)echa();return}const i=cual(raya.x);if(i!==base)salta(i)});
for(const n of['pointerup','pointercancel'])O.addEventListener(n,e=>{if(!raya||e.pointerId!==raya.id)return;const r=raya;raya=null;dedos=0;clearTimeout(r.t);r.m?.classList.remove('toca');P.classList.remove('raya');if(r.va){clearTimeout(tP);aqui();pinta();cerca()}else if(n==='pointerup')va(cual(r.x),700);else toca()});
for(const[n,k]of[['antes',-1],['luego',1]]){const b=L_[n];b.onclick=()=>paso(k);b.onpointerenter=e=>{if(e.pointerType==='mouse'){mira=k;if(otra<0)pinta()}};b.onpointerleave=()=>{mira=0;if(otra<0)pinta()}}
// la rueda: un golpe, un sitio
let ru=0,rt=0;addEventListener('wheel',e=>{if(!puesta||entrando||capa())return;tecla=false;const n=abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY,t=e.timeStamp;if(t-rt>180)ru=0;rt=t;if(ru||abs(n)<4)return;ru=1;paso(n>0?1:-1)},{passive:true});
// el teclado
addEventListener('keydown',e=>{if(!puesta||entrando)return;const c=capa();if(e.key==='Escape'){if(c)cierra();else va(0);return}if(c||e.altKey||e.ctrlKey||e.metaKey)return;tecla=true;
 const m={ArrowRight:1,ArrowDown:1,PageDown:1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];if(m){e.preventDefault();paso(m)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();va(e.key==='Home'?0:N-1)}
 else if((e.key==='Enter'||e.key===' ')&&!e.repeat&&!document.activeElement?.closest?.('button,a')){e.preventDefault();pulsa(mov?otra:base)}});
addEventListener('resize',()=>{if(puesta)mide()});
// ha vuelto la conexión: la foto que no llegó se pide otra vez
addEventListener('online',()=>{if(puesta&&!entrando)cerca()});

// ---------- el botón «atrás» del teléfono: da un paso atrás, y solo desde la cubierta sale del juego ----------
// Escalones: la cubierta, 0; la foto de un sitio, 1; lo que se abre encima, uno más; en pausa, 2; jugando, 3. Al subir se apunta uno en el historial; al bajar con los botones, se quita.
// Solo se apunta después de un toque: el navegador se salta lo que se apunta sin que nadie haya tocado nada
let prof=history.state?.n||0,gesto=false,voy=-1,tVo=0;for(const n of['pointerup','keydown','click'])addEventListener(n,()=>gesto=true,true);
const nivel=()=>mano.nivel?.()||(base?1:0)+(capa()?1:0),cuadra=()=>{if(graba||voy>=0)return;const w=nivel();try{if(w>prof){if(gesto)while(prof<w)history.pushState({n:++prof},'')}else if(w<prof){const k=prof-w;prof=voy=w;clearTimeout(tVo);tVo=setTimeout(()=>{if(voy>=0){voy=-1;prof=history.state?.n||0}},1500);history.go(-k)}}catch{voy=-1}};
addEventListener('popstate',e=>{if(graba)return;prof=e.state?.n||0;if(voy>=0){voy=-1;clearTimeout(tVo);return cuadra()}gesto=false;if(prof<nivel()&&!mano.atras?.()){if(capa())cierra();else if(entrando){limpia();aqui()}else if(base)va(0)}cuadra()});
let avisa=0;const calla=()=>{if(!avisa)$('fr').textContent=''};       // el aviso es de la foto donde salió: al pasar a otra, se quita

// ---------- lo que se abre encima: ajustes y créditos, y la pregunta antes de empezar de nuevo ----------
let antes_=null;const capa=()=>puesta?[...P.querySelectorAll('.capa')].find(e=>!e.hidden):null,resto=v=>{for(const e of[HS,O,L_.antes,L_.luego])e.inert=v};
const abre=n=>{antes_=document.activeElement;const c=$(n),s=n==='nueva'?H.find(s=>s.id===deja):H[base];if(!s)return;for(const d of c.querySelectorAll('details'))d.open=false;{c.style.backgroundImage=`linear-gradient(rgb(24 27 35/.66),rgb(24 27 35/.86)),url(fotos/${s.foto}-${ori}.webp)`;c.style.backgroundPosition=`0 0,${s[ori].f.join('% ')}%`}c.hidden=false;c.scrollTop=0;resto(true);(c.querySelector('.op')||c).focus({preventScroll:true});toca();cuadra()},cierra=()=>{const c=capa();if(!c)return;c.hidden=true;resto(false);antes_?.focus?.({preventScroll:true});toca();cuadra()};
for(const c of P.querySelectorAll('.capa'))c.addEventListener('click',e=>{if(e.target===c||e.target.closest('.cierra'))cierra()});
$('mia').onclick=()=>{cierra();ve_(deja);entra(deja,'sigue')};$('en').onclick=()=>{cierra();ve_(H[1]?.id);entra(H[1]?.id,'nueva')};

// ---------- entrar: la foto se queda, acercándose muy despacio, hasta que el juego tiene su primera imagen ----------
const ve_=id=>{const i=H.findIndex(s=>s.id===id);if(i>=0&&i!==base)salta(i,quieto.matches||entrando?0:200)};
const pulsa=i=>{if(entrando||!H[i])return;const s=H[i],como=!deja&&i<2?'nueva':!i||s.id===deja?'sigue':'entra';para();if(otra>=0&&otra===i&&p>0)asienta();else if(i!==base)salta(i,0);entra(i?s.id:deja||H[1]?.id,como);
 /* desde la cubierta, mientras carga se ve el sitio al que vas, en cuanto está su foto */if(!i&&deja){const k=H.findIndex(s=>s.id===deja);if(k>0)pon(k).then(()=>{if(entrando&&puesta&&!base&&!P.classList.contains('fuera'))salta(k,quieto.matches?0:400)})}};
let tF=0,dicha=0;const frasea=()=>{if(!entrando)return;const s=H.find(s=>s.id===entrando.id)||H[base],f=$('frase');dicha=performance.now();f.className=s[ori].c;f.style.setProperty('--sombra',s.e.style.getPropertyValue('--sombra'));f.textContent=s.frase||'';P.classList.add('tarda')};
const entra=(id,como)=>{if(entrando||!puesta)return;const s=H.find(s=>s.id===id)||H[base];entrando={id,como};pisa(0);toca();suelta_();asm&&asm();asm=0;asoma=0;pinta();P.classList.add('entra');dicha=0;
 // si tarda más de dos segundos, una línea pequeña: la de ese sitio
 clearTimeout(tF);tF=setTimeout(frasea,2000);
 if(!hay){quiere=entrando;return}manda(id,como)},manda=(id,como)=>mano.al(id,como);
const limpia=()=>{clearTimeout(tF);clearTimeout(tV);P.classList.remove('entra','tarda','fuera','pisa','raya');entrando=quiere=null;dicha=0};
let tV=0;
const PO=window.PORTADA={
 /** quien juega: al(sitio,'sigue'|'entra'|'nueva') · mira(sitio), cuando lleva un segundo quieto en una foto */
 enlaza(o){Object.assign(mano,o)},
 sitios:monta,
 /** lo que se sabe de la partida guardada: en qué sitio la dejó, o nada */
 partida(id){const n=id||'';buscada=true;const cambia=n!==deja;deja=n;viste();if(!N||!puesta)return;H.forEach((s,i)=>marcas(s,i,otra,i===base?p:0));pinta();if(cambia&&!movida&&!mov&&!dedos&&!entrando){ve_(n);movida=false}},
 /** abre o cierra las puertas. Lo pedido mientras estaban cerradas se cumple ahora, salvo que la cuenta traiga una partida que aquí no se veía */
 lista(v){hay=!!v;for(const s of H)s.b.disabled=!v;$('en').disabled=$('mia').disabled=!v;if(!v||!quiere)return;const q=quiere;quiere=null;if(q.como==='nueva'&&deja&&!q.fijo){limpia();ve_(deja);aqui();return}if(q.como==='sigue'){if(!deja){limpia();aqui();return}ve_(deja);q.id=entrando.id=deja;if(dicha)frasea()/* la partida de la cuenta era otra: la frase, también */}manda(q.id,q.como)},
 /** otra vez a la vista: en el sitio donde estabas o, si no, en la cubierta */
 vuelve(id){const fue=puesta&&!entrando,estaba=puesta;limpia();for(const c of P.querySelectorAll('.capa'))c.hidden=true;resto(false);if(fue)return;puesta=true;P.hidden=false;$('fr').textContent='';para();otra=-1;p=0;asoma=0;const i=H.findIndex(s=>s.id===(id??''));if(i>=0)base=i;movida=true;H.forEach(s=>s.fo.style.transform='');ori=ori&&(W===innerWidth&&A===innerHeight)?ori:'';mide();aqui();cerca();if(!estaba&&!quieto.matches)P.animate([{opacity:0},{opacity:1}],{duration:350,easing:'ease-out'})},
 /** el juego ya tiene imagen: la foto se deshace sobre ella y la portada se quita del todo. Devuelve cuánto llevaba dicha su frase */
 fuera(ya){if(!puesta)return 0;const v=dicha?performance.now()-dicha:0;puesta=false;clearTimeout(tM);tM=0;para();asm&&asm();asm=0;suelta_();const fin=()=>{if(puesta)return;P.hidden=true;limpia()};if(ya)fin();else{clearTimeout(tF);P.classList.add('fuera');tV=setTimeout(fin,quieto.matches?250:620)}return v},
 dice(t,fijo){avisa=fijo;$('fr').textContent=t||''},cuadra:()=>cuadra(),quieta,get puesta(){return puesta},get en(){return H[base]?.id||''},get suave(){return suave},
 /** la foto respira siempre, menos en el aparato que ya va justo solo con la portada */ocupada(v){P.classList.toggle('viva',!sobria)},
 get estado(){return{base,p,mov:!!mov,otra,asoma,sobria,entrando,hay,deja,n:N,xs}}};

// ---------- se abre el ojo ----------
reT();if(graba){P.hidden=true;return}P.classList.add('viva');
try{const m=JSON.parse(localStorage.getItem('nosala-partida-1'));if(m?.v===1&&m.cap)deja=m.cap}catch{}
let S=[];try{S=JSON.parse($('sitios')?.textContent||'[]')}catch{}monta(S);
// lo primero, el nombre y la palabra sobre los colores de la foto; la foto entra cuando llega. El ojo se abre una vez, al llegar
if(!quieto.matches){const m0=cubre();P.style.clipPath=`path("${ojo(W/2,A*.5,60,8)}")`;anima(800,k=>{const e=suav(k);P.style.clipPath=`path("${ojo(W/2,A*.5,60+(m0-60)*e**1.4,8+(m0/3-8)*e**1.4)}")`},()=>{P.style.clipPath=''})}
// si el juego no llega a bajar, se dice
addEventListener('error',e=>{if(e.target?.tagName==='SCRIPT'&&/nosala\.js/.test(e.target.src)){limpia();aqui();PO.dice('No ha llegado el juego. Mira la conexión y vuelve a abrir esta página.',1)}},true);
})();
