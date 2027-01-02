// EL CUERPO VIVO EN EL DUELO: lo que hace quien pelea mientras no pega, cómo pone el cuerpo entero en el golpe y lo que tarda en rehacerse. El suyo (vivo) y el tuyo (mios).
//   const Vi=vivo('pesado'|'nervioso'|'quieto');  cada cuadro, de pie: Vi.paso(dt,c)  suma sobre la postura c.W, la de los 32 números de lid-rival.js. Vi.suceso(q) con cada suceso suyo
//   No decide nada: ni cuándo pega, ni desde dónde, ni cuándo da. Eso es de filo.js, y la mano del aviso y del golpe son las de siempre. Aquí van la cadera, el pecho, los pies, el escudo y la espera.
//   Un amago nunca se parece a un golpe: la mano de la espada no sube del hombro ni se va atrás, no suena el resoplido, y se corta en cuanto el golpe de verdad empieza.
// El vaivén de la espera no es un seno: son trozos de gente grabada (CMU: 02_07, esgrima con los pies plantados; 13_17 y 14_01, boxeo) entre golpe y golpe, elegidos al azar y fundidos. Los saca horno/lid/vivo.py.
const {sin,cos,PI,min,max,abs,exp,sqrt,floor}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t,az=()=>Math.random(),en=(a,b)=>a+(b-a)*Math.random(),ang=a=>Math.atan2(sin(a),cos(a));
/* VIVO: lo escribe horno/lid/vivo.py. 12 por segundo; tope de cada número y trozos [quién, cuántos, datos] */
const HZ=12,TOPE=[0.16, 0.12, 0.14, 0.5, 0.25, 0.25, 0.6, 0.3, 0.3, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14],TROZOS=[['n',58,'DQoVsRLTwBTE4QTRK+8/DDECnC7bqjDIyRfFFSJTCi36nDLjnTfTriK2+iNUAf3+oyrYnSbpqAWp4/UwAfgFuyjUsiD8t+qr5ekYCAYK0xv71SD3x/DVEPwfD+oS7wcL+g725QINLfwYBOgUKgD/QPvrHBUxL+re7w4AZRMEfAbfRi9FO+633w/zfxECfwXaUjxJQf223eQBf+/of+DMPzI6MQXE5egDf9zpcNHWLCMgHA3L+Bv3Qdv6N93zJiEEHB3bBB3zEtgDBd8EEiDyDRzlDej7+s4Q69Ya+xDo8QLsEr3+2NMp1Nw08Pjh3ez6GdrtyvQcvQE95fDgz/wNKAbcsyEMrCww4fjozBAqKwTfsSr+sDMW5P7y2Qs4Iwra1TH82DYS9AMCAQ0gHCrJGE8JGEv8Cw0eJg74ExnGREgOPEK9IxUqMvLjEeXTWTMNSyaeNQ4oMdTaEPHZPiYIRCO1QAgfOt7dCB3YGTHnMTTWPhElQwf3BRvhFzPiLDLhOBo0PxQJBiPqFjzoLTfqOB06NxYOBEHjKlb4LlPvLxxBMBsaBi/sMEjxIkn9HAs7IBcqCf//KjL7Cy8CA+UUEQIsCR0SEyf79iEU7b/WA/gbDEwc7SIL2xwf3KSi++zr/z0R5yEF0xslzZ2r/c3C9RQG4Bz01RUwxKPdBrnU/AoNywQExwAzzcD4D9wG/h0PxPgIv/Qq0u3rCA4j9Q4axdoMyNcNz/nm8gUa491BzpoH1pXh0vDs3eASy8tr14Hl44Gv4wLn3OQIxL1x3IHS6oGR8hXY6+X616NP5pja+4+V9/3t8MUH9KQX9vnvCvnH/MYM9pwUA9H4AjL7FDb2Cq0QAKEM/w/0BjcBFTwCEM4CBdkE+SXuCjgDEjkDBej9/fT78grwCiv9CygG+tz87N7x8QTzFhn1CxcL99z35+Hp/BT/HPUOE/kUBPcB8gTqBP0RH9EEG9UZGAkU+g3tDOUTEMAJGcQmLx4Z+xz3FP7+BMQWEs9KMVEU7mUEFgbtAswlAt5qGWER1H8IDNnvAsAv/tVgCS0XyT38+LLv+coi9tpLAO4Mxvrs8M/0+NUe9N86/d8DwgTr8A0A7tsi994xAgULxTz18yEM6tsh8NksBCoVv07/9QUc5dAf5c00/ysZsjEF'],['n',40,'CPrlTVK+cD+pN6x/c4GHDevXS0XKUzWkENhuf4i2EA/RPzbWPy+oDxkzcLTaDTHYPCLbMh6xFU4bTuHsCxvmPwTnKwPJE1sdL/v1BQbqLf75HQHgFEAXFAsD/CHcDBoABx31FycI+RsT9RnX+CMK9Cf7Axr/6hsf6+/g7h0N6iAC5gj55Qoc5Pbp7R4I6h4G1wT54wMT6Cn+8w4T8Q4L0ykL6BsQ7TUH+AMS8wYLzT8Q8SUM7xAO+vYK7vwDzCcH8BQR9AAU+ugK5+0F2BX44RAU/SoU7eEI4OIb6SPo1SoPAjIP3d4S2twp8ijd1zUJ/RAM1tkd19oq8w3U2h0C+QsH1uIa3t8n9fvP2hL3/jEB2PAs4ukp9RLX4i35/zb+2fwo3vQr6hre5DIC/iH73QUl2wIm4vnc4xcDAiHt2Rka3Bsp4d3b6RAEAAz30wcd2Qwh5djm8w4Q7c8n0b4F2cIA6Nrn9vcT2KJg34Hd3oHN8+zgAd8JzoFw7oGn8IGWBePgE7v71YFX+oaoA4KJEs8BGqr646cs9c/GBNCnDdkXG8cH9/gB5Rri8R/V+/YSE/EdCCXq0Uvy2E3v6/z//wIzEivpuVj3wVb64/Ls6wU9GC/jrF/0sl3+3u/Z4Ac/FhnorUn+sUr/3uTS3gA8Dw7uyDECxjMD6uHa6QAoDSbz+RUX8RkIAfn1/w8RExcANvoWKvgjKf0YFRv2Iu0Nc+cKcuRHX/UoFSHBLccKf+wZf/BheOwi/xOOLasBf/kzfwF5bMYi+f+bIsT3YAI2VBB+SK8o/P/M'],['n',28,'AyY+bfQUbtMMQafVMxG8AApBf/EYf8cMPcUXOQmo/eBFf+Ief7UGM8s0L/GjAPk7ZM0UY7UPJOsmLwjDCigbD878DtAeBiUPI0X9FiIP18r02tQa7znvBVAUH+0bp7f8ur0i8R/Q8ysPHtkRqsP5u8sp+/vG7wwEEfLz8usL5vop+vLi8AP7A+zpG/4UAQgo++378vL1/PXlBQ8HAhgWAu39+ez37xPl3hzr/Sb9DP0JA/YI5Ajv5hjzBRb1CwQQBgMJ5Q3w8CMQDh3zCgkVBQQD9hL05SEmACH0CAsbBv8TBf/82xYg5Rrp/ggN/PYh/iPt9Tjf5Dzj+AcF9fUg/C/jBFHE9FLuBAYcBPIh/ATzEDe1/zMDFP0rFPQdBvfyAyrKASsPJO8iG/AUDvzm+CQLCC3+LecfH9oJENLw+fUyDP/gK+wOIsv3Db368ttDB+TUF/v6HMzu+dUC8tYj+ebS9Af5ANb38OgL7dH92OLfyBDm0uwM9wn93PHit/z2rB7Hqw4b9ijk2h/juSL2pC/KoyAm5yXf8Dfk0iv7nyvetCgi'],['n',22,'+OwFQRHeWRXhRPU+M+fV6ObmKQrmORHuG/gfD9/M3vDTGA/2IRQB9AQM8eXH3wjVDxEJDhUY1Ar/4ALV4RXj/w8P9hQowwH01BLr4g357gQR5Assx+7wzQr+5QwQ7/oM4f8r1vD50goI8ygaAPgN+Psh7hEK6SUFDz4TE/8dEgIUCysaDTv9JSEIMQAbMQP9KiErMCXpNPD7UAgiUgfjRP81SPPMMeb2WwsQYwrQS/w/T9vAJPb7Twz8UwrEOxQ8Q+bXD/0COAzoLQrCHCMlKvb++fIMFgnnBQTF+xgKCfIe4+sO9AnV4gLT3gXu6ust4PgL1Qjayv730/3Y2vcx8RQMu/v7u/Ea2wLK2BIuBhoIo+8Wruwn7PrD3hwwDvUBnesKqegi/tq+4gIxF9YNot3/sNsfC8XF8+0xHt4cwNP4zNURFtvWDwA2'],['n',17,'xfQmfhQXfwYDQONh4wbc4fcIbQUOYP4IJAU6B/nL+/DkUgAKP/sHFBIXIOe7COnJRAMAKgD9F/3uJeG+D/7ILQEAFAD+GfnWG/fMDSfYE/gG/vkJCRfQDx/cATTkAPcD7voS8R/T/DPv8w7m5gcD3QYX3Prc3B0C6u3ixxUBwxYg0srcv/4S6/PvwRMCvRMx0sPZtwQa8RADwQkDyAgz1erl0CkgACgZw/8A1v4i4hn88T0mFBUt0PIC6fUA+SEXFR0qI+c37vEHCfPaFAswLecnIdQzBfn6HfvGJPs7L8MfE+Yo9/3yDgDCHgQrIMog/gAd2vTg5vzG/xP/AOQq'],['p',198,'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']];
/* fin de VIVO */
const NC=TOPE.length;let DT_=null;const datos=()=>DT_??=TROZOS.map(([q,n,b])=>{const s=atob(b),v=new Float32Array(n*NC);for(let i=0;i<v.length;i++)v[i]=(s.charCodeAt(i)<<24>>24)/127*TOPE[i%NC];return{q,n,v}});
/** el carácter. p: cuánto tira de la esgrima (1) o del boxeo (0) · r: a qué ritmo · c, g, m: cuánto mueve cadera, giros y manos · baja: rodillas dobladas (m) · paso, gesto: cada cuánto (s) · de: qué hace mientras espera, y cuánto de cada cosa */
export const GENIO={
 pesado:{p:.82,r:.92,c:1.4,g:.98,m:1.15,baja:.046,paso:[.95,2.1],gesto:[.25,.95],de:{baja:3,sube:2,tantea:3,hombro:1,toca:2,ladea:.6,recoloca:2,asoma:1.5}},
 nervioso:{p:.22,r:1.06,c:1.35,g:1.05,m:1.3,baja:.040,paso:[.38,.95],gesto:[.12,.50],de:{baja:2,sube:2.5,tantea:3,hombro:3,toca:.8,ladea:2.5,recoloca:1,asoma:1}},
 quieto:{p:1,r:.7,c:.42,g:.30,m:.35,baja:.012,paso:[2.5,5],gesto:[9,20],de:{recoloca:1}}};
const env=(u,a,b)=>ss(0,a,u)*(1-ss(b,1,u));
/** lo que hace mientras espera: [segundos, f(W, u de 0 a 1, k, s, I)]. s: azar de esta vez, de −1 a 1 */
const GESTOS={
 // el escudo cede y se abre un palmo: descansa el brazo, o te llama
 baja:[1.05,(W,u,k,s)=>{const w=env(u,.34,.62)*k;W[19]-=.16*w;W[18]+=.20*w;W[20]-=.10*w;W[22]-=.62*w;W[21]+=.20*w;W[24]+=.30*w;W[25]+=.16*w;W[7]-=.03*w;W[8]-=.05*w;W[27]-=.05*w;W[4]+=.02*w}],
 // sube hasta los ojos y la cabeza se esconde detrás
 sube:[.82,(W,u,k,s)=>{const w=env(u,.22,.55)*k;W[19]+=.42*w;W[20]+=.36*w;W[22]+=.42*w;W[25]+=.10*w;W[24]-=.16*w;W[27]+=.15*w;W[1]-=.045*w;W[7]+=.07*w;W[29]+=.25*w}],
 // la punta baja, sale despacio y dibuja un círculo pequeño buscando el hueco
 tantea:[1.25,(W,u,k,s)=>{const w=env(u,.30,.66)*k,f=u*2*PI*1.45*(s<0?-1:1);W[9]-=.04*w;W[10]-=(.04+.02*s)*w;W[11]+=.17*w;W[12]+=(-.20+.16*sin(f))*w;W[13]+=(-.55+.16*cos(f))*w;W[14]+=.38*w;W[2]+=.028*w;W[6]+=.10*w;W[7]+=.03*w}],
 // amago: el hombro y la rodilla hacen que van, y no van. La espada no se mueve de su sitio
 hombro:[.50,(W,u,k,s)=>{const w=ss(0,.22,u)*(1-ss(.30,.60,u))*k,b=ss(.42,.66,u)*(1-ss(.70,1,u))*k;W[2]+=.095*w-.035*b;W[1]-=.048*w;W[3]+=.14*w-.05*b;W[6]+=.32*w-.10*b;W[7]+=.11*w-.03*b;W[11]+=.06*w;W[20]+=.14*w;W[19]+=.06*w;W[27]+=.05*w}],
 // dos golpes de plano en el canto de su escudo
 toca:[1.10,(W,u,k,s)=>{const w=env(u,.24,.66)*k,g=max(0,1-abs(u-.36)/.075)+max(0,1-abs(u-.56)/.075);W[9]+=(.05+.045*g)*w;W[10]+=.05*w;W[11]+=(.20+.02*g)*w;W[12]+=(.38+.34*g)*w;W[13]-=(.22+.10*g)*w;W[14]+=.10*w;W[6]+=(.10+.05*g)*w;W[20]-=.05*w;W[7]+=.02*w}],
 // saca la cabeza de la línea: rodilla, cadera y hombro
 ladea:[.74,(W,u,k,s)=>{const w=env(u,.28,.52)*k,l=s<0?-1:1;W[0]+=.085*l*w;W[1]-=.055*w;W[8]-=.22*l*w;W[5]-=.05*l*w;W[7]+=.07*w;W[28]-=.10*l*w}],
 // se recoloca: el hombro da la vuelta, la empuñadura gira en el puño
 recoloca:[.95,(W,u,k,s)=>{const w=env(u,.30,.60)*k,f=sin(u*2*PI);W[29]+=.55*w;W[8]+=.06*f*w;W[10]+=-.035*w+.02*f*w;W[9]-=.03*w;W[12]+=.24*f*w;W[14]-=.22*w;W[28]+=.10*f*w;W[27]-=.05*w}],
 // te mira por encima del borde
 asoma:[.90,(W,u,k,s)=>{const w=env(u,.26,.64)*k;W[1]+=.030*w;W[27]-=.12*w;W[19]-=.10*w;W[28]+=.09*s*w;W[6]+=.10*s*w;W[22]-=.34*w}]};
/** un muelle crítico hacia x: o=[sitio, velocidad] */
const va=(o,x,w,dt)=>{const e=exp(-w*dt),a=o[0]-x,b=(o[1]+w*a)*dt;o[0]=x+(a+b)*e;o[1]=(o[1]-w*b)*e;return o[0]};
/** El pie que vuela descarga un lado. La cadera se adelanta y el otro
 * hombro la compensa. Cada eslabón recibe el movimiento del anterior.
 * La segunda señal suma la respiración y el peso al bajar el pie. */
// En doble apoyo la pierna que va a dar el paso se descarga antes del
// despegue. Al andar, el error de colocación del pie adelanta la señal
// aunque no haya un pasito pedido. No adelantamos el reloj de los pies.
function traslado(D,previsto,v){
 const {L,R}=D.PIE
 // Cuando los dos pies están en el aire manda el último en despegar.
 const saleL=L.s&&(!R.s||L.s.t<R.s.t)
 const s=saleL?L.s:R.s
 if(s){
  const u=cl(s.t/s.T)
  const entrega=ss(.29,.83,u)
  return (saleL?-1:1)*(1-entrega*(v>.25?1.82:.96))
 }
 if(previsto)return previsto==='L'?-1:1
 if(v<.12)return 0
 const error=p=>Math.hypot((p.qx??p.x)-p.x,(p.qz??p.z)-p.z)
 const iz=error(L), de=error(R)
 const siguiente=abs(iz-de)<.027?(D.ult==='L'?1:-1):(iz>de?-1:1)
 return siguiente*ss(.015,.083,max(iz,de)+.055*v)
}

// El vector p orienta el plano de flexión del codo, no es la mano.
// Separamos el puño del hombro antes de pedirle al antebrazo que gire.
// El solucionador de lid-rival sigue siendo el único que coloca los huesos.
function encuadra(W,I,k,aviso){
 const brazo=max(k,aviso)
 if(!brazo)return
 const alto=ss(1.21,1.52,W[I.my])
 W[I.px]=lp(W[I.px],-.62-.12*alto,.76*brazo)
 W[I.py]=lp(W[I.py],-.85+.15*alto,.79*brazo)
 W[I.pz]=lp(W[I.pz],-.72,.84*brazo)
 // Con el codo hacia abajo y atrás se lee el antebrazo desde la espalda.
 // Al tantear conservamos la extensión y el recorrido de la punta.
 W[I.mz]+=(.12+.46*max(0,.17-W[I.mz]))*(1-ss(.23,.44,W[I.mz]))*k
 W[I.my]-=(.038+.072*alto)*k
 W[I.mx]-=.022*k
 W[I.dx]+=.14*k
 W[I.dy]-=.056*k
 W[I.dz]+=.075*k
 // Al armar, dejar un hueco entre la guarda y el canto del escudo.
 // Se desvanece antes del ajuste de la hoja al blanco.
 if(aviso>0){
  W[I.mx]-=.075*aviso
  W[I.mz]+=.087*aviso
  W[I.my]-=.07*alto*aviso
  W[I.ux]+=.11*aviso
  W[I.fx]+=.085*aviso
 }
}

function enGuardia(){
 const giro=new Float32Array(4),alto=new Float32Array(4);
 let carga=0,bronce=0,lado=0;
 const apoyo=[0,0];
 function sigue(a,x,dt){
  // Cuatro retardos en segundos, independientes del ritmo de dibujo.
  for(let i=0;i<4;i++){
   a[i]+=(x-a[i])*(1-exp(-dt/(.044+.012*i)));
   x=a[i];
  }
 }
 return {
  limpia(){giro.fill(0);alto.fill(0);carga=bronce=lado=0;apoyo.fill(0)},
  paso(dt,W,I,P,aire,giroActor,activo,ataque,D,previsto,v,abierto){
   carga=cl(carga+dt*(activo?5:-9));
   // Al armar el golpe cede enseguida. Nada añadido al contacto.
   const esP=ataque?.que==='punta';
   const k=ss(0,1,carga)*(ataque?(esP?ss(.26,.46,ataque.golpe-ataque.t):ss(.10,.28,ataque.golpe-ataque.t)):1);
   const iz=cl(P.L.y/.085),de=cl(P.R.y/.085),paso=iz-de;
   sigue(giro,paso-1.2*giroActor,dt);
   sigue(alto,.72*aire+.76*(iz+de),dt);
   const peso=1-exp(-dt/.145);
   bronce+=(alto[1]-bronce)*peso;
   lado+=(giro[1]-lado)*peso;
   const aviso=ataque&&!esP?ss(.025,.16,ataque.t)*ss(.17,.34,ataque.golpe-ataque.t):0
   const balance=va(apoyo,traslado(D,previsto,v),29,dt)*(1-ss(1.25,2.7,v))
   encuadra(W,I,max(k,abierto),aviso)
   if(!k)return;
   // Rodilla de apoyo flexionada y pelvis hacia el pie que carga.
   const a=balance*k
   W[I.hx]+=.045*a
   W[I.hz]+=.026*a
   W[I.hy]-=.021*abs(a)
   W[I.hl]+=.064*a
   W[I.cl]-=.049*a
   W[I.hg]-=.075*a
   W[I.cg]+=.069*a
   W[I.uz]+=.047*k
   W[I.fy]+=.044*a
   W[I.hg]-=.065*paso*k;
   W[I.cg]+=.14*giro[0]*k;
   W[I.cl]+=.036*giro[0]*k;
   W[I.ho]+=.14*alto[0]*k;
   // El codo guía el plano del brazo. El puño sigue después, sin
   // cambiar la distancia de combate ni marcar una falsa estocada.
   W[I.px]-=.13*giro[1]*k;
   W[I.py]+=.12*alto[1]*k;
   W[I.pz]+=.14*giro[1]*k;
   W[I.mx]+=.034*giro[2]*k;
   W[I.my]+=.043*alto[2]*k;
   W[I.mz]+=.071*giro[2]*k;
   W[I.dx]+=.175*giro[3]*k;
   W[I.dy]+=.12*alto[3]*k;
   W[I.dz]-=.10*alto[3]*k;
   // La correa tira hacia abajo cuando sube el hombro. El borde lo
   // alcanza después y tarda más en volver que la punta de la espada.
   W[I.uz]-=.115*lado*k;
   W[I.fy]+=(.12*bronce-.055*alto[0]-.065)*k;
   W[I.ny]+=(.105*bronce-.05)*k;
   W[I.nx]-=.075*lado*k;
  }
 }
}
function muertoGuardia(){
 // Tres ritmos independientes sin bucle perceptible para la guardia del muerto:
 // 1) respiración a tirones con pausas desiguales, 2) cabeza pesada con retardo, 3) espada que vaga, cae y se recoge despacio.
 let sem=13579;
 const rnd=()=>{sem=(sem*16807)%2147483647;return(sem-1)/2147483646};
 const rng=(a,b)=>a+(b-a)*rnd();
 let kM=0,tM=0;
 // Respiración: pausa abajo -> tirón 1 -> traba -> tirón 2 -> arriba -> caída
 let rFa='inh1',rT=0,rD=.30,rA=.95,rVal=0,rVal0=0,rPrev=0,rLag=0,rLag2=0,rVel=0,rAsym=1;
 // Cabeza pesada: deriva lenta + inercia frente al tirón del pecho
 let cT=2.4,caObj=.24,crObj=.11,ca=[.22,0],cr=[.10,0];
 // Espada: vaga y cae despacio -> recoge -> breve asentado sin quedar jamás quieta
 let eFa='vaga',eT=0,eD=3.6,ePos=[0,0,0,0,0,0],eIni=[0,0,0,0,0,0],eObj=[-.03,-.075,.025,-.16,-.34,.26],eLag=[0,0,0,0,0,0];
 const nuevoE=(fa)=>{
  eFa=fa;eT=0;for(let i=0;i<6;i++)eIni[i]=ePos[i];
  if(fa==='vaga'){
   eD=rng(2.8,4.6);
   const sag=rng(.72,1.18),lad=rng(-1,1);
   eObj=[rng(-.065,-.012)+.010*lad,-.082*sag,rng(.012,.052),lad*rng(.14,.26)-.05,-.44*sag,.34*sag];
  }else if(fa==='recoge'){
   eD=rng(1.25,2.05);
   const lad=rng(-1,1);
   eObj=[rng(-.022,.002),rng(-.014,.008),rng(-.004,.020),lad*rng(.05,.12),rng(-.04,.05),rng(.02,.10)];
  }else{
   eD=rng(.30,.75);
   eObj=[eIni[0]+rng(-.014,.006),eIni[1]-rng(.014,.028),eIni[2]+rng(-.006,.014),eIni[3]+rng(-.07,.07),eIni[4]-rng(.05,.10),eIni[5]+rng(.03,.07)];
  }
 };
 const pasaR=()=>{
  rVal0=rVal;rT=0;
  if(rFa==='pausa0'){rFa='inh1';rD=rng(.22,.36);rA=rng(.74,1.18);rAsym=rnd()<.5?1:-.75}
  else if(rFa==='inh1'){rFa='traba';rD=rng(.10,.23)}
  else if(rFa==='traba'){rFa='inh2';rD=rng(.20,.34)}
  else if(rFa==='inh2'){rFa='arriba';rD=rng(.10,.36)}
  else if(rFa==='arriba'){rFa='esp';rD=rng(.48,.92)}
  else{rFa='pausa0';rD=rnd()<.48?rng(.35,.82):rng(1.15,2.15)}
 };
 return{
  cero(){sem=13579;kM=0;tM=0;rFa='inh1';rT=0;rD=.28;rA=1.0;rVal=0;rVal0=0;rPrev=0;rLag=0;rLag2=0;rVel=0;rAsym=1;
   cT=2.2;caObj=.25;crObj=.12;ca[0]=.23;ca[1]=0;cr[0]=.10;cr[1]=0;
   eFa='vaga';eT=0;eD=3.4;ePos.fill(0);eIni.fill(0);eLag.fill(0);eObj=[-.042,-.086,.032,-.20,-.45,.34]},
  limpia(){kM=0;rLag=rLag2=rVel=0;ca[1]=cr[1]=0},
  peso(){return kM},
  paso(dt,W,I,activo,v){
   const obj=activo?(1-ss(.15,.55,v)):0;
   kM+=(obj-kM)*(1-exp(-dt*(obj<kM?12:2.6)));
   if(kM<.002)return null;
   tM+=dt;
   // 1) Respiración mala: tirones desiguales con pausa arriba y pausas largas/cortas abajo
   rT+=dt;if(rT>=rD)pasaR();
   const u=cl(rT/max(.05,rD));
   if(rFa==='pausa0')rVal=rVal0*(1-ss(0,.35,u))+.015*sin(tM*2.1);
   else if(rFa==='inh1')rVal=lp(rVal0,.58*rA,1-(1-u)**2.2);
   else if(rFa==='traba')rVal=.58*rA-.065*rA*sin(PI*u);
   else if(rFa==='inh2')rVal=lp(rVal0,rA,ss(0,1,u)**.75);
   else if(rFa==='arriba')rVal=rA*(.98+.025*sin(u*PI*3)-.04*u);
   else rVal=rVal0*((1-u)**1.65);
   rVal=cl(rVal,0,1.22);
   const dr=(rVal-rPrev)/max(1e-3,dt);rPrev=rVal;
   rVel+=(cl(dr,-4,4)-rVel)*(1-exp(-dt*12));
   rLag+=(rVal-rLag)*(1-exp(-dt*5.5));
   rLag2+=(rLag-rLag2)*(1-exp(-dt*3.2));
   // Pecho y hombros suben y caen a tirones; el escudo y el puño acusan el tirón algo después
   W[I.ho]+=(.60*rVal-.15)*kM;
   W[I.ci]+=(.07-.155*rVal)*kM;
   W[I.hy]+=(.014*rVal-.005)*kM;
   W[I.cl]+=(.048*rVal*rAsym+.018*sin(tM*.41))*kM;
   W[I.cg]+=(.032*rLag*rAsym+.025*sin(tM*.31+1.1))*kM;
   W[I.uy]+=(.072*rLag-.018)*kM;
   W[I.fy]+=(.055*rLag-.014)*kM;
   W[I.ny]+=(.042*rLag-.010)*kM;
   // 2) Cabeza pesada: caída hacia delante y de lado, con deriva propia y retardo tras el pecho
   if((cT-=dt)<=0){
    cT=rng(2.7,5.8);
    caObj=rng(.18,.34);
    crObj=rng(-.03,.21);
   }
   // Cuando el pecho pega el tirón hacia arriba (rVel>0), la cabeza pesada se queda atrás (baja un instante) y luego cede
   const caMeta=caObj+.042*sin(tM*.53+.7)+.055*cl(rVel,-1.6,1.6)-.075*rLag2;
   const crMeta=crObj+.048*sin(tM*.37+2.1)+.038*rLag2*rAsym;
   va(ca,caMeta,2.1,dt);
   va(cr,crMeta,1.8,dt);
   W[I.ca]+=ca[0]*kM;
   W[I.cr]+=cr[0]*kM;
   // 3) Espada: nunca quieta, vaga y cae por peso y cansancio, luego la recoge despacio (jamás sube como aviso)
   eT+=dt;
   if(eT>=eD)nuevoE(eFa==='vaga'?'recoge':eFa==='recoge'?'asienta':'vaga');
   const ue=cl(eT/max(.1,eD)),se=eFa==='vaga'?ue*ue*(3-2*ue)*(0.82+0.18*ue):ss(0,1,ue);
   const microX=.007*sin(tM*.73+.4),microY=.008*sin(tM*.59+1.7),microDx=.035*sin(tM*.67+2.3),microDy=.028*sin(tM*.47+.9);
   for(let i=0;i<6;i++)ePos[i]=lp(eIni[i],eObj[i],se);
   const kl=1-exp(-dt*(eFa==='recoge'?4.2:2.6));
   for(let i=0;i<6;i++)eLag[i]+=(ePos[i]-eLag[i])*kl;
   W[I.mx]+=(eLag[0]+microX)*kM;
   W[I.my]+=(eLag[1]+microY+.022*rLag)*kM;
   W[I.mz]+=(eLag[2])*kM;
   W[I.dx]+=(eLag[3]+microDx)*kM;
   W[I.dy]+=(eLag[4]+microDy-.045*rLag)*kM;
   W[I.dz]+=(eLag[5])*kM;
   W[I.py]-=(.11*max(0,-eLag[1]/.08))*kM;
   return rVal*2-1;
  }
 };
}
export function vivo(genio='pesado'){const g=GENIO[genio]||GENIO.pesado,o=new Float32Array(NC),A={d:null,t:0},B={d:null,t:0},peso=[0,0],atr=[0,0],pie={L:[0,0,0],R:[0,0,0]},cola=[],F_=NC;let vel=0,hay=false,uP=0,w=0,M0=[0,0,0,0,0,0],su=[0,0],lleva=new Float32Array(32),resto=new Float32Array(32),mz=1,dur=0,al=az()*6,esf=0,pel=0,toc=0,tocL=1,ges=null,gT=en(.2,.9),pT=en(.2,.6),pL=null,pE=0,ult='',juT=0,guA=0,acA=null,kP=.45,tuv=9,pas=false,rec=false,d0=null,rev=0;
 const guardia=enGuardia(),mG=muertoGuardia();
 const saca=(X,i)=>{const{d}=X,x=cl(X.t*HZ,0,d.n-1.001),j=floor(x),u=x-j,v=d.v,p=(max(0,j-1))*NC+i,a=j*NC+i,b=a+NC,q=min(d.n-1,j+2)*NC+i,m0=(v[b]-v[p])*.5,m1=(v[q]-v[a])*.5,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*v[a]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*v[b]+(u3-u2)*m1};
 const otro=()=>{B.d=A.d;B.t=A.t;mz=B.d?0:1;const L=datos(),q=az()<g.p?'p':'n',C=L.filter(x=>x.q===q&&x!==(q==='n'?A.d:null)),d=C[az()*C.length|0]||L[0],T=d.n/HZ;dur=min(T-.15,en(1.5,3.4));A.d=d;A.t=az()*max(0,T-dur-.1);dur*=.98};
 const luego=(t,i)=>cola.push({t,i});
 const V={/** cuánto le falta el aire, de 0 a 1 */cansa:.2,/** dónde va de su respiración: −1 vacío, 1 lleno */aire:0,/** suelta el aire en este cuadro */sopla:false,/** acaba de dar en su propio escudo */son:false,genio,/** lo que cada pie se aparta de su sitio: [x, z, giro] */pie,vuelo:new Float32Array(6),get gesto(){return ges?.n||''},
  /** además de limpia(): olvida también sus manías y sus relojes. Con el azar fijado, dos grabaciones salen iguales */
  cero(){V.limpia();mG.cero();A.d=B.d=null;A.t=B.t=0;mz=1;dur=0;al=1;uP=vel=0;tocL=1;gT=.5;pT=.4;pE=juT=guA=0;ult='';acA=null;kP=.45;pas=rec=false;rev=0;o.fill(0);V.pr=null;V.cansa=.2;V.aire=0},
  limpia(){guardia.limpia();mG.limpia();w=esf=toc=0;hay=false;resto.fill(0);lleva.fill(0);su[0]=su[1]=0;cola.length=0;ges=null;pL=null;for(const l of['L','R'])pie[l].fill(0);peso[0]=peso[1]=atr[0]=atr[1]=0;V.vuelo.fill(0);d0=null;pel=0;tuv=9},
  /** lo que le pasa. El tronco se lo lleva primero; la cabeza llega después y los brazos los últimos */
  suceso(q,zona){if(q.t==='avisa'){mG.limpia();ges=null;kP=.45;tuv=9;pas=rec=false}
   else if(q.t==='hiere'){mG.limpia();toc=1;tocL=/reves|punta|piernar/.test(q.va||'')?1:-1;esf=min(1,esf+.35);ges=null;gT=en(.5,.9);const l=tocL;luego(.055,{cr:-1.6*l,ca:1.7});luego(.10,{my:-1.5,mz:-1.2,dx:-2.2*l,dy:-2.6,uy:1.0,fy:-2.2,fz:-1.2});luego(.17,{cl:.9*l,ca:-1.1,ho:2.2});if(zona==='pierna'){luego(.03,{hy:-1.1,hl:1.0});luego(.22,{hx:-.5,cl:1.0})}pL={l:'R',t:.03,x:-.02,z:-.10,g:0};pT=.42}
   else if(q.t==='para_tu'){/* el bronce le devuelve el golpe: muñeca, codo, hombro y, al final, la cabeza */kP=0;esf=min(1,esf+.18);luego(.03,{mz:-1.0,my:.9,dy:1.6});luego(.065,{cg:-1.5,cl:1.3,ho:3.0,hg:-.7});luego(.11,{ca:-1.5,cr:.9,hz:-.35})}
   else if(q.t==='falla'||q.t==='quitado'||q.t==='justo'){kP=1;esf=min(1,esf+.28)}else if(q.t==='herida'){kP=.62;esf=min(1,esf+.12)}
   else if(q.t==='para_el'){luego(.05,{cl:-.8,ho:1.8,ca:.8});luego(.09,{cr:.7});esf=min(1,esf+.08)}else if(q.t==='escudazo'){luego(.05,{ca:-1.8,cr:.9});luego(.09,{my:-1.2,dz:-2});if(q.abre)toc=max(toc,.7)}},
  paso(dt,c){const{W,KV,ID,e,J,TR,D,v}=c,est=e?.est||'',I=ID,maza=c.maza;vel=v;V.sopla=V.son=false;for(let i=0;i<6;i++)M0[i]=W[9+i];
   for(let i=cola.length;i--;){const q=cola[i];if((q.t-=dt)<=0){for(const k in q.i)KV[I[k]]+=q.i[k];cola.splice(i,1)}}
   const pega=TR&&TR.golpe!==null&&(est==='ataca'||c.da),libre=!TR&&/mide|entra/.test(est)&&!c.calma,/* ya ha pegado y se está rehaciendo: tampoco se queda tieso */post=est==='ataca'&&!!e.hecho&&(!TR||(TR.golpe===null?TR.t>.4:TR.t>TR.golpe+.5)),k_=libre?1:post?.9:pega?(TR.t<TR.golpe-.3?.55:.30):TR?.36:e&&!c.calma?.6:.5;w+=(k_-w)*(1-exp(-dt*(k_<w?11:3.2)));
   const mEnG=!!c.muerto&&libre&&est==='mide'&&c.enT>.85&&toc<.2;
   const aiM=c.muerto?mG.paso(dt,W,I,mEnG,v):null,kM=c.muerto?mG.peso():0;
   // ---- el aire: se cansa peleando, y más si está herido ----
   if(e&&!c.calma&&est!=='ajeno')pel+=dt;esf*=exp(-dt*.22);const can=cl((c.am?.10:.16)+.011*pel+.42*(1-cl((e?.vida??3)/(e?.VIDA||3)))*(e?1:0)+.5*esf);V.cansa+=(can-V.cansa)*(1-exp(-dt*1.2));
   const a0=V.aire;al+=dt*2*PI*(.29+.40*V.cansa);const re=aiM!==null?aiM:sin(al+.5*sin(al));V.aire=re;const am_=.40+1.15*V.cansa,vivoR=1-kM;if(a0>.80&&re<=.80&&(aiM!==null||sin(al+.12)<sin(al)))V.sopla=true;
   W[29]+=(.15*re+.04)*am_*vivoR;W[7]-=.032*re*am_*vivoR;W[10]+=.011*re*am_*vivoR;W[19]+=.022*re*am_*vivoR;W[1]+=.005*re*am_*vivoR;W[27]+=.022*re*am_*vivoR;W[8]+=.008*am_*sin(al*.5)*vivoR;
   // ---- la espera, copiada de gente de verdad ----
   if(!A.d||A.t*HZ>=A.d.n-1.2||(dur-=dt*g.r)<=0)otro();A.t+=dt*g.r;B.t+=dt*g.r;mz=min(1,mz+dt/.55);const m=ss(0,1,mz);for(let i=0;i<NC;i++)o[i]=B.d&&m<1?lp(saca(B,i),saca(A,i),m):saca(A,i);
   const an=ss(.5,1.6,v),q=w*(1-.25*an),mB=1-.76*kM,gc=g.c*w*(1-.45*an)*mB,gg=g.g*q*mB,gm=g.m*q*(1-.86*kM);
   W[1]-=g.baja*w*(1-.5*an)+.010;W[0]+=o[0]*gc;W[1]+=min(.03,o[1]*.8*gc);W[2]+=o[2]*.92*gc;W[3]+=o[3]*gg;W[4]+=o[4]*.45*gg;W[5]+=o[5]*.9*gg;W[6]+=o[6]*gg;W[7]+=o[7]*.62*gg;W[8]+=o[8]*.8*gg;
   W[9]+=o[9]*gm;W[10]+=o[10]*.8*gm;W[11]+=(o[11]*.8+o[2]*.5)*gm;/* la hoja llega tarde: la punta la arrastra el puño */W[12]-=o[9]*2.6*gm;W[13]+=(o[10]*1.6-o[11]*.9)*gm;W[14]+=o[11]*2.4*gm;
   /* y el escudo, colgado del otro brazo, con su propio aire */W[18]+=o[12]*1.3*gm;W[19]+=o[13]*2.1*gm;W[20]+=o[14]*1.4*gm;W[22]+=o[13]*1.7*gm;W[24]+=o[12]*1.1*gm;W[25]-=o[14]*.8*gm;W[28]-=(o[5]+o[8])*.35*gg;
   // ---- te lee: se echa atrás si te le vienes encima, y se encoge cuando arrancas ----
   if(J&&e&&!c.am){const l=sqrt((J.x-D.x)**2+(J.z-D.z)**2),vl=d0===null||dt<=0?0:(l-d0)/dt;d0=l;rev+=(cl(-vl-.45,0,1.4)*(libre?1:0)-rev)*(1-exp(-dt*7));W[2]-=.050*rev;W[7]-=.03*rev;W[20]+=.10*rev;
    const Ac=J.ac?.n==='golpe'?J.ac:null;if(Ac&&Ac!==acA&&/mide|entra/.test(est)){ges=null;gT=en(.35,.8);luego(.10,{hz:-.55,hy:-.45,ci:.9,ca:1.2,ho:2.4})}acA=Ac;const gu=J.guar>0?1:0;if(gu&&!guA&&libre&&!ges&&!c.muerto&&az()<.6){gT=0;V.pr=az()<.6?'tantea':'baja'}guA=gu}
   // ---- lo que hace mientras espera ----
   if(ges&&(!(libre||post)||c.cub>.45||kM>.3)){ges.fin=(ges.fin??1)-dt*8;if(ges.fin<=0)ges=null}
   if(!ges&&!c.muerto&&(post||libre&&est==='mide'&&(e.esp??1)>.30)&&c.cub<.3&&(gT-=dt)<=0&&toc<.35){let n=V.pr;V.pr=null;if(!n){let s=0;for(const k in g.de)if(k!==ult)s+=g.de[k];let r=az()*s;for(const k in g.de)if(k!==ult&&(r-=g.de[k])<=0){n=k;break}}/* con la espada en alto no llega a su escudo: lo sube */if(n==='toca'&&W[10]>1.30)n=ult==='sube'?'asoma':'sube';if(post&&!/baja|asoma|recoloca/.test(n))n=ult==='asoma'?'baja':'asoma';/* de lejos no se tantea ni se amaga */if(n&&!(v>1.7&&/hombro|toca|ladea/.test(n))){ges={n,t:0,T:GESTOS[n][0]*en(.86,1.16)*(genio==='nervioso'?.82:1.06),s:en(-1,1),k:en(.75,1.1)};ult=n;if(n==='hombro'&&v<.4&&!pL)pL={l:'L',t:.02,x:en(-.02,.03),z:.09,g:0,gol:1}}gT=en(...g.gesto)}
   if(ges){const u0=ges.t/ges.T;ges.t+=dt;const u=ges.t/ges.T;if(ges.n==='toca'&&(ges.fin??1)>.6&&(u0<.36&&u>=.36||u0<.56&&u>=.56)){V.son=true;KV[I.fy]+=.5;KV[I.uz]-=.5}GESTOS[ges.n][1](W,u,ges.k*(ges.fin??1),ges.s);if(u>=1)ges=null}
   // ---- le han dado: se le queda dentro un rato ----
   if(toc>0){toc=max(0,toc-dt*(e?.est==='ataca'?2.6:.62));const k=ss(0,.7,toc)*(pega?.4:1)*(c.enT>.3?1:c.enT/.3),s=sin(c.t*7.3)*.4+sin(c.t*4.1);W[7]+=.17*k;W[8]-=.09*tocL*k;W[1]-=.05*k;W[10]-=.055*k;W[13]-=.22*k;W[22]-=.16*k;W[19]-=.03*k;W[27]+=.06*k;W[0]+=.012*s*k;W[29]+=.35*k}
   // ---- el golpe, con el cuerpo entero: carga atrás, empuja el suelo, cadera, pecho, hombro; y se pasa ----
   /* si el golpe se corta a medias (tu escudo, otro golpe detrás), lo que el cuerpo llevaba puesto se deshace solo: no desaparece en un cuadro */const da=pega&&!maza,uA=da?TR.t-TR.golpe:0;if(hay&&(!da||uA<uP-.04))for(let i=0;i<32;i++){resto[i]+=lleva[i];lleva[i]=0}hay=da;uP=uA;for(let i=0;i<32;i++){resto[i]*=exp(-dt*9);lleva[i]=W[i]}
   if(da){const u=uA,pre=TR.golpe,ca=(.72*ss(-pre,-max(.30,pre*.58),u)+.28*ss(-max(.32,pre*.62),-.25,u))*(1-ss(-.27,-.07,u)),cg=c.carga?.35:1/* el que carga ya lleva todo el cuerpo detrás del escudo */,em=cg*ss(-.27,-.04,u)*(1-ss(.10,.44,u)),pe=cg*ss(-.17,.02,u)*(1-ss(.12,.50,u)),esPunta=TR.que==='punta'?1:0;if(u>=0)tuv=u;
    W[2]-=(.095+.035*esPunta)*ca;W[0]-=.060*ca;W[1]-=(.065+.025*esPunta)*ca;W[3]-=(.20+.10*esPunta)*ca;W[6]-=(.15+.08*esPunta)*ca;W[7]-=.02*ca;W[8]+=.08*ca;W[27]+=.05*ca;W[20]+=.12*ca;
    W[2]+=(.050+.075*esPunta)*em;W[0]+=.038*em;W[3]+=(.20+.14*esPunta)*em;W[1]-=(.040+.028*esPunta)*ss(-.24,-.10,u)*(1-ss(-.06,.10,u));W[6]+=(.14+.14*esPunta)*pe;W[7]+=(.07+.05*esPunta)*pe;W[8]-=.05*pe;
    /* y la mano, en el golpe, donde siempre: todo esto se lo ponen debajo */{const k=ss(-.30,-.09,u)*(1-ss(.10,.40,u));for(let i=0;i<6;i++)W[9+i]=lp(W[9+i],M0[i],k)}
    /* no encuentra nada delante: el peso se le va, y el pie de atrás tiene que ir a buscarlo */const p=kP*ss(.03,.20,u)*(1-ss(.30,.82,u));W[2]+=.070*p;W[7]+=.20*p;W[6]+=.24*p;W[3]+=.16*p;W[8]-=.10*p;W[1]-=.055*p;W[0]+=.030*p;W[27]-=.10*p;W[22]-=.18*p;W[18]+=.12*p;
    if(kP>.5&&u>.10&&!pas){pas=true;pL={l:'R',t:0,x:.04,z:.19*kP,g:.25}}if(pas&&u>.52&&!rec){rec=true;pL={l:'R',t:0,x:0,z:0,g:0}}}
   for(let i=0;i<32;i++){lleva[i]=W[i]-lleva[i];W[i]+=resto[i]}
   // ---- los pies: pasitos de ajuste. Antes de levantar uno, el peso se va al otro ----
   const P=D.PIE;if(pL){if((pL.t-=dt)<=0&&!P.L.s&&!P.R.s){const z=pie[pL.l];z[0]=pL.x;z[1]=pL.z;z[2]=pL.g;D.pide=pL.l;if(++pE>4){pL=null;pE=0}}if(pL&&P[pL.l].s){if(pL.gol)V.pisa=true;pL=null;pE=0;D.pide=null}}
   else if((libre||c.calma)&&v<.45&&(pT-=dt)<=0){const l=az()<.12?(D.ult==='L'?'L':'R'):D.ult==='L'?'R':'L';pL={l,t:.13,x:en(-.045,.05),z:en(-.075,.085),g:en(-.12,.12)};pT=en(...g.paso)}
   if(v>.6)for(const l of['L','R'])for(let i=0;i<3;i++)pie[l][i]*=exp(-dt*3);
   const px=va(peso,P.L.s||pL?.l==='L'?-.050:P.R.s||pL?.l==='R'?.050:0,13,dt)*(1-.7*an),pz=va(atr,P.L.s?-.020:P.R.s?.022:0,11,dt)*(1-.7*an);W[0]+=px;W[2]+=pz;W[5]+=px*.55;W[8]-=px*.7;
   if(!c.am&&!maza)guardia.paso(dt,W,I,P,re*am_*vivoR,o[3]*gg,libre,pega?TR:null,D,pL?.l,v,
    est==='abierto' ? .68*ss(0,.11,e.t)*(1-ss(.60,.84,e.t)) : 0);},
  /** la pierna da lo que da: si la cadera se aleja de un pie clavado más de seis palmos, frena la cadera, no resbala el pie. Y si ni así, ese pie es el siguiente en moverse */
  sujeta(W,D,Kt,dt){const c=cos(D.g),e=sin(D.g),P=D.PIE,k=exp(-dt*11),x0=W[0],z0=W[2];/* al soltarse el pie, la cadera va a su sitio: no salta */W[0]+=su[0]*k;W[2]+=su[1]*k;for(let i=0;i<3;i++)for(const l of['L','R']){const q=P[l];if(q.s)continue;const X=q.x-D.x,Z=q.z-D.z,x=(X*c-Z*e)/Kt-W[0],z=(X*e+Z*c)/Kt-W[2],n=sqrt(x*x+z*z),m=n-.54;if(m<=0)continue;const f=min(.13,m-.055*(1-exp(-m/.055)))/n;W[0]+=x*f;W[2]+=z*f;if(m>.10&&!i&&!P.L.s&&!P.R.s)D.pide=l}
   /* echándose encima a la carrera no se queda atrás por un pie: ese pie ya está saliendo */const tope=lp(.18,.09,ss(2.2,3.2,vel)),h=sqrt((W[0]-x0)**2+(W[2]-z0)**2);if(h>tope){W[0]=x0+(W[0]-x0)*tope/h;W[2]=z0+(W[2]-z0)*tope/h}su[0]=W[0]-x0;su[1]=W[2]-z0;
   /* y si ni con eso llega (un empellón), da el paso ya, aunque el otro pie esté en el aire: trastabilla, no patina */for(const l of['L','R']){const q=P[l];if(q.s)continue;const X=q.x-D.x,Z=q.z-D.z,n=sqrt(((X*c-Z*e)/Kt-W[0])**2+((X*e+Z*c)/Kt-W[2])**2);if(n>.595){q.s={t:0,T:(q.T||.28)*.85,x0:q.x,z0:q.z,g0:q.g,x1:q.qx??q.x,z1:q.qz??q.z,h:.055,ca:0,k:.4,i0:q.i||0};D.ult=l;D.pide=null}}},
  /** la falda y las tiras de cuero: cuelgan de la cadera y llegan tarde, con peso de lana mojada. h: cadera en el mundo; y: hacia dónde mira la cadera. Deja en f (x, z del vuelo en su cuerpo; giro) */
  tela(dt,x,z,y,f){const s=V.vuelo;if(dt<=0)return;if(s[5]===0){V.h=[x,z,y,0,0,0];s[5]=1}const h=V.h,n=max(1,Math.ceil(dt/.012)),d=dt/n,vx=(x-h[0])/dt,vz=(z-h[1])/dt,vy=cl(ang(y-h[2])/dt,-9,9),k=1-exp(-dt*30),ax=(vx-h[3])*k,az_=(vz-h[4])*k;h[0]=x;h[1]=z;h[2]=y;h[3]+=ax;h[4]+=az_;const c=cos(y),e=sin(y);s[2]-=(ax*c-az_*e)*.44;s[3]-=(ax*e+az_*c)*.44;h[5]+=(vy-h[5])*k;for(let i=0;i<n;i++){s[2]+=(-88*s[0]-8.2*s[2])*d;s[3]+=(-88*s[1]-8.2*s[3])*d;s[0]+=s[2]*d;s[1]+=s[3]*d}s[0]=cl(s[0],-.036,.036);s[1]=cl(s[1],-.036,.036);s[4]+=(cl(-h[5]*.050,-.14,.14)-s[4])*(1-exp(-dt*10));f.set(s[0],s[1],s[4])}};
 return V}
/** LO TUYO: suma sobre `b`, el sitio de tus manos en la cámara (0-2 puño, 3-5 hoja, 6 pecho, 8-10 escudo, 11-13 su giro). La espada pesa poco y se pasa de largo; el escudo pesa mucho y llega tarde. Todo cabe en tres dedos: que se note sin marear, y que la hoja no se te cruce por delante de su cara */
export function mios(){const A={d:null,t:0},B={d:null,t:0},o=new Float32Array(NC),es=[0,0],ex=[0,0],yes=[0,0],yex=[0,0],cola=[];let mz=1,dur=0,al=az()*6,can=0,acA=null,gol=0,cae=[0,0],w=1;
 /* un muelle con peso: w rad/s, z lo que amortigua */const mu=(o,x,om,z,dt)=>{const n=max(1,Math.ceil(dt/.012)),d=dt/n;for(let i=0;i<n;i++){o[1]+=(om*om*(x-o[0])-2*z*om*o[1])*d;o[0]+=o[1]*d}return o[0]};
 const saca=(X,i)=>{const x=cl(X.t*HZ,0,X.d.n-1.001),j=floor(x),u=x-j,e=u*u*(3-2*u),v=X.d.v;return lp(v[j*NC+i],v[(j+1)*NC+i],e)};
 return{get cansa(){return can},
  /** sX, eX: las velocidades de los muelles de tu espada y de tu escudo */
  suceso(q){if(q.t==='para_tu'){can=min(1,can+.10);/* el golpe entra por el escudo, pasa por los hombros y llega a la otra mano */cola.push([.05,'s',1,-.55],[.06,'s',4,1.7],[.16,'e',1,-.45],[.20,'e',4,-1.1])}else if(q.t==='herida'){can=min(1,can+.18);cola.push([.10,'s',1,-.5],[.14,'e',1,-.6])}else if(q.t==='hiere'||q.t==='para_el'||q.t==='al_aire'){can=min(1,can+.05);if(q.t==='al_aire')cola.push([.06,'s',3,-2.2],[.10,'s',2,-.5])}},
  paso(dt,b,c){const{g,an,fase,yv,pv,re,sV,eV,acto,quieto}=c;w+=((quieto?0:1)-w)*(1-exp(-dt*5));can*=exp(-dt*.055);
   for(let i=cola.length;i--;){const q=cola[i];if((q[0]-=dt)<=0){(q[1]==='s'?sV:eV)[q[2]]+=q[3]*w;cola.splice(i,1)}}
   if(acto!==acA){if(acA&&!acto&&gol){/* se acaba el tajo: el hierro tira del puño un palmo más, y luego se asienta */can=min(1,can+.035);sV[1]-=.42;sV[4]-=1.5;sV[3]+=1.1;eV[1]-=.16}gol=acto?.n==='golpe'?1:0;acA=acto}
   // el giro de la vista: la espada sale tarde y se pasa; el escudo sale más tarde aún y no se pasa. Mirando arriba y abajo, igual
   const y=cl(yv,-5,5),p=cl(pv,-4,4),q=w*(acto?.35:1),sx=mu(ex,y,8.5,.46,dt)-y*.35,sy=mu(yex,p,9,.5,dt)-p*.35,ey=mu(es,y,5.2,.85,dt)-y*.2,ep=mu(yes,p,5.6,.85,dt)-p*.2;
   b[0]+=cl(.013*sx,-.035,.035)*q;b[3]+=cl(.050*sx,-.13,.13)*q;b[1]-=cl(.010*sy,-.025,.025)*q;b[4]-=cl(.040*sy,-.10,.10)*q;b[8]+=cl(.016*ey,-.035,.035)*q;b[11]+=cl(.040*ey,-.10,.10)*q;b[13]-=cl(.030*ey,-.08,.08)*q;b[9]-=cl(.011*ep,-.025,.025)*q;
   // cada mano anda a lo suyo: el escudo cae con cada pie y vuelve despacio; la punta de la espada cabecea y hace un ocho, no un vaivén
   const k=an*w;mu(cae,-k*(.5+.5*sin(fase*2+.9)),17,.38,dt);b[9]+=.013*cae[0];b[12]+=.035*cae[0];b[8]-=.009*sin(fase-.75)*k;b[13]+=.030*sin(fase-1.0)*k;b[1]+=.007*sin(fase*2-1.1)*k;b[0]+=.008*sin(fase+.5)*k;b[3]+=.035*sin(fase-.35)*k;b[4]+=.040*sin(fase*2-.6)*k;
   // parado, el sitio de las manos es el de alguien que espera con una espada en la mano (CMU 02_07), no un seno
   if(!A.d||(dur-=dt)<=0||A.t*HZ>=A.d.n-1.2){B.d=A.d;B.t=A.t;mz=B.d?0:1;const L=datos().filter(x=>x.q==='p'),d=L[az()*L.length|0]||datos()[0],T=d.n/HZ;dur=min(T-.2,en(2.5,4.5));A.d=d;A.t=az()*max(0,T-dur-.1)}A.t+=dt*.85;B.t+=dt*.85;mz=min(1,mz+dt/.7);const m=ss(0,1,mz);for(let i=0;i<NC;i++)o[i]=B.d&&m<1?lp(saca(B,i),saca(A,i),m):saca(A,i);
   const v=w*(1-.5*an)*(1-.45*cl(g))*(acto?.3:1)*(1.3+.6*can);b[0]+=cl(o[9]*.20-o[0]*.06,-.022,.022)*v;b[1]+=cl(o[10]*.22+o[1]*.10,-.022,.022)*v;b[2]-=cl(o[11]*.16,-.02,.02)*v;b[3]+=cl(o[9]*.8,-.09,.09)*v;b[4]+=cl(o[10]*.75-o[11]*.35,-.08,.08)*v;b[8]+=cl(o[12]*.14+o[0]*.05,-.018,.018)*v;b[9]+=cl(o[13]*.18+o[1]*.10,-.018,.018)*v;b[11]+=cl(o[12]*.40,-.05,.05)*v;b[12]+=cl(o[14]*.35,-.05,.05)*v;b[13]+=cl(o[8]*.12,-.035,.035)*v;b[6]+=cl(o[6]*.06,-.03,.03)*v;
   // el cansancio: respira con los brazos, la punta se vence y el escudo baja un dedo hasta que lo vuelves a colocar
   al+=dt*2*PI*(.30+.32*can);const r=sin(al+.45*sin(al)),h=can*w*(1-.4*cl(g)),t=ss(-.2,.9,sin(al*.27+1));b[1]+=.010*r*h-.012*h*t;b[9]+=.011*(r-.2)*h-.016*h*t;b[4]-=(.045*t-.02*r)*h;b[12]-=.05*t*h;b[7]+=.012*r*h}}}
/** la falda, en la malla en reposo: lo de abajo pesa hacia el suelo y llega tarde. vu_ = (hacia su izquierda, hacia delante, giro) */
export const VUELO_V=`{float k_=smoothstep(.985,.60,position.y);k_*=k_*(.80+.20*sin(position.x*31.+position.z*23.));float a_=vu_.z*k_,c_=cos(a_),s_=sin(a_);vec2 q_=transformed.xz-vec2(.018,.02);transformed.xz=vec2(.018,.02)+vec2(q_.x*c_+q_.y*s_,-q_.x*s_+q_.y*c_)+vu_.xy*k_;transformed.y+=dot(vu_.xy,vu_.xy)*.9*k_-.010*k_;}
`;
