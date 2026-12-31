// Lo que suena al fabricar y al sobrevivir: piedra, cuerda, cuero, tela, madera, la antorcha y el cuerpo. Grabaciones CC0 (créditos en LEEME.md) en datos/obra.bin + obra.json.
// Mismas tablas que ruidosTaller: {nombre:{m:[Float32Array…],n:[dB, metros, cuánto pierde, fina, variación de tono, importancia],lazo?}}. Los dos juegos de nombres no se pisan y se suman los dos:
//   so.suma(ruidosObra(24000),24000);                       // al momento: solo lo calculado (resbala)
//   const v=so.suma(await muestrasObra(lee),48000);         // todo lo demás, a 48000 Hz (antes 24000: apagado). v.tea(volumen,segundos) sube y baja la antorcha (el bucle empieza callado)
// No se guarda nada aquí: tras so.suma, las tablas se pueden soltar.
const {exp,sin,cos,PI,min,max,abs,round}=Math,P2=2*PI;
const N={talla:[-6,1.5,1,0,.05,5],lasca_salta:[-12,1.5,1,0,.08,4],lia:[-13,1.5,1,0,.08,3],lia_tela:[-14,1.5,1,0,.07,3],cruje_cuero:[-12,1.5,1,0,.07,4],nudo:[-11,1.5,1,0,.05,4],asienta:[-9,1.5,1,0,.05,4],resbala:[-14,1.5,1,0,.06,3],traquetea:[-11,1.5,1,0,.05,4],
  hacha:[-3,4,.9,0,.04,8],hacha_floja:[-4,4,.9,0,.05,8],madera_cede:[-5,4,.9,0,.04,7],cae_tronco:[0,6,.8,0,.03,9],astillas:[-8,3,1,0,.06,5],tabla_arranca:[-6,3,1,0,.04,7],clavo_cae:[-12,1.5,1,0,.06,4],
  rasga:[-10,1.5,1,0,.05,5],unta:[-14,1.5,1,0,.06,3],prende_tea:[-8,2.5,1,0,.04,6],tea:[-17,2,1,0,0,5],clava_poste:[-5,4,.9,0,.06,7],vela_echa:[-9,3,1,0,.05,5],tirita:[-16,1.5,1,0,.04,3],tripas:[-15,1.5,1,0,.05,3],roce_cuerda:[-15,1.5,1,0,0,4],roce_piedra:[-16,1.5,1,0,0,4]};
const BUCLE=new Set(['tea','roce_cuerda','roce_piedra']);
// la cabeza que resbala y vuelve a la mano: un roce corto a tirones y un toque de madera, flojo. No hay grabación que lo diga mejor
export const ruidosObra=(sr=24000)=>{const m=[];for(let k=0;k<2;k++){const B=new Float32Array(round(sr*.34));let s=7+k*5;const az=()=>(s=(s*16807)%2147483647)/1073741823.5-1;
  let a=0,b=0,g=0,p=0;for(let i=0;i<B.length;i++){const t=i/sr,u=min(1,t/.2),f=1100-520*u+90*k,r=exp(-PI*700/sr),c=2*r*cos(P2*f/sr);if(abs(az())<(110+60*k)/sr*2)g=.55+.45*abs(az());g*=exp(-1/(sr*.012));
   const y=(1-r)*az()*(.25+g)+c*a-r*r*b;b=a;a=y;p+=(y-p)*.45;const v=min(1,t/.03)*max(0,1-u*u),q=t-.21;B[i]=p*v*3+(q>0?(sin(P2*(340+40*k)*q)*exp(-q*60)+.35*sin(P2*870*q)*exp(-q*95))*min(1,q/.003)*.5:0)}
  let M=0;for(const v of B)M=max(M,abs(v));const fin=round(sr*.02);for(let i=0;i<B.length;i++)B[i]*=.5/M*min(1,(B.length-1-i)/fin);m.push(B)}
 return{resbala:{m,n:N.resbala}}};
export async function muestrasObra(lee,ac=new OfflineAudioContext(1,1,48000)){const[j,bin]=await Promise.all([lee('obra.json'),lee('obra.bin')]),ind=JSON.parse(new TextDecoder().decode(j)),R={},e_=ac.sampleRate/ind.r;
 // cada trozo: [dónde empieza, cuánto ocupa, muestras, colchón por delante]. El colchón es del bucle: así Opus no deja costura
 await Promise.all(Object.entries(ind.s).map(async([n,s])=>{const m=await Promise.all(s.m.map(async([p,l,len,pad,hz])=>Object.assign((await ac.decodeAudioData(bin.slice(p,p+l))).getChannelData(0).slice(pad*e_,(pad+len)*e_),{hz})));
  R[n]=BUCLE.has(n)?{m,n:N[n],lazo:1}:{m,n:N[n]}}));return R}

// El roce de la mano que trabaja, continuo: const roce=roces(v); y en cada cuadro roce('cuerda',m/s) o roce('piedra',m/s). Con 0 calla.
// Cuanto más corre la mano, más fuerte y un poco más agudo. Mientras suena, `lia` va solo al cerrar cada vuelta.
export const roces=v=>(n,vel)=>{const k=min(1,max(0,vel)/.7);v['roce_'+n]?.(k<.03?0:.25+.75*k**.7,.05,.86+.28*k)};
