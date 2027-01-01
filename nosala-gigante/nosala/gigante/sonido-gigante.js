// Sonido propio del primer gigante: viento distinto según dónde estás (cala húmeda, tiro hondo dentro de la piedra y aire alto en la calle y el brazo),
// eco corto en pasos cerrados, goteo lejano en el pasadizo y sonido propio de las dos plataformas que responden (tablón que cede y cuerda que se mece).
// Todo propio, calculado con filtros WebAudio (sin grabaciones de terceros); las pisadas y el mar/viento base siguen usando las tomas CC0 ya acreditadas en el juego.
const {sin,cos,exp,PI,min,max,abs,random,round,tanh,sqrt,tan,hypot}=Math,P2=2*PI;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const norma=(B,k=.9)=>{let m=0;for(const v of B)m=max(m,abs(v));if(m>0)for(let i=0;i<B.length;i++)B[i]*=k/m;return B};
const filtro=sr=>{let a=0,b=0,g=.1,k=1,h1=.5,h2=0,h3=0;const o={g:0,m:0,a:0,pon(f,q=.7){g=tan(PI*min(f,sr*.45)/sr);k=1/q;h1=1/(1+g*(g+k));h2=g*h1;h3=g*h2},de(x){const v3=x-b,v1=h1*a+h2*v3,v2=b+h2*a+h3*v3;a=2*v1-a;b=2*v2-b;o.g=v2;o.m=v1;o.a=x-k*v1-v2;return o}};o.pon(1000);return o};
const cose=(B,sr,s)=>{const n=round(sr*s),L=B.length-n,O=new Float32Array(L);for(let i=0;i<L;i++){const u=i<n?i/n:1;O[i]=B[i]*sqrt(u)+(i<n?B[L+i]*sqrt(1-u):0)}return O};
// generador determinista por semilla para muestras limpias y reproducibles
const rng=sem=>{let q=sem|0||1337;return()=>{q=(q*16807)%2147483647;return q/1073741823.5-1}};

/** zona acústica en la que está el jugador (función pura, sin WebGL ni audio) → {zona, encerrado, pasadizo, cala, altura, puente} */
export function zonaSonido(x,y,z,casa=null){
 // pasadizo interior del gigante: boca en z=273.5, centro en [128.86, 29, 279.62], salida al mar en z=285.9
 const enP=ss(26.8,28.1,y)*ss(33.2,31.4,y)*ss(122.4,124.2,x)*ss(134.8,132.4,x)*ss(272.2,275.0,z)*ss(286.6,283.8,z);
 // soportal cubierto al final de la calle (entre 114.5..120.5, z=275..285, y>45)
 const enSo=ss(44.5,46.0,y)*ss(113.8,115.6,x)*ss(120.8,118.8,x)*ss(274.2,277.0,z)*ss(286.0,283.5,z);
 const enCa=casa?0.92:0;
 const encerrado=cl(max(enP,enCa,enSo*.68));
 // cala baja y húmeda al pie del gigante (hasta ~14 m, antes de subir al acantilado este)
 const cala=cl(ss(15,2.5,y)*ss(156,142,x)*(1-encerrado));
 // zonas altas y abiertas (torre, calle, mirador, brazo, pescante): aire expuesto sin estorbo
 const altura=cl(ss(21,46,y)*(1-encerrado*.88));
 const puente=cl(ss(20,29,y)*ss(142,146,x)*ss(258,255,z));
 const zona=enP>.45?'pasadizo':enCa>.45?'casa':enSo>.45?'soportal':cala>.45?'cala':altura>.45?'alto':'andamio';
 return{zona,encerrado,pasadizo:enP,cala,altura,puente};
}

/** muestras propias del gigante para so.suma(sonidosGigante(24000), 24000). Nunca pisa nombres de son.bin ni pasos.bin. */
export function sonidosGigante(sr=24000){
 const R={},pon=(n,cfg,...m)=>{R[n]={m,n:cfg}},lazo=(n,db,B)=>{R[n]={m:[B],n:[db,1,0,0,0,0],lazo:true}};

 // 1 · gig_tiro (lazo): tiro hondo de aire encerrado en piedra (pasadizo interior y casas cerradas). Grave y ancho, sin pitido.
 {const r=rng(101),a=filtro(sr),b=filtro(sr),n=round(sr*10),B=new Float32Array(n);let y=0;
  for(let i=0;i<n;i++){
   const t=i/sr,x=r();y+=(x-y)*.016;
   if(!(i&31)){a.pon(108+28*sin(P2*t/9)+12*sin(P2*t/3.7),1.35);b.pon(235+45*sin(P2*t/4.5+1.1),1.8)}
   const resp=.66+.34*sin(P2*t/9+.4);
   B[i]=tanh((a.de(y*13).g*1.25+b.de(y*10).m*.46)*resp)
  }
  lazo('gig_tiro',-10,norma(cose(B,sr,1.2),.85))}

 // 2 · gig_silba (lazo): brisa de altura alrededor de esquinas de piedra y cuerdas (banda ancha suave, Q bajo para no fatigar)
 {const r=rng(202),a=filtro(sr),b=filtro(sr),n=round(sr*10),B=new Float32Array(n);
  for(let i=0;i<n;i++){
   const t=i/sr,x=r();
   if(!(i&31)){a.pon(440+150*sin(P2*t/9)+65*sin(P2*t/3.1),1.9);b.pon(820+210*sin(P2*t/4.5+1.6),2.4)}
   const raf=.50+.34*sin(P2*t/9+.8)+.16*sin(P2*t/3+.2);
   B[i]=tanh((a.de(x).m*1.05+b.de(x).m*.42)*raf*1.2)
  }
  lazo('gig_silba',-14,norma(cose(B,sr,1.2),.82))}

 // 3 · gig_cala (lazo): aire húmedo y resonancia baja de la cala entre los acantilados y los pies del gigante
 {const r=rng(303),a=filtro(sr),b=filtro(sr),n=round(sr*9),B=new Float32Array(n);let y=0;
  for(let i=0;i<n;i++){
   const t=i/sr,x=r();y+=(x-y)*.025;
   if(!(i&31)){a.pon(165+35*sin(P2*t/8),1.1);b.pon(340+70*sin(P2*t/4+1.2),1.2)}
   const o=.62+.38*sin(P2*t/8+.5);
   B[i]=tanh((a.de(y*11).g*1.1+b.de(x).m*.26)*o)
  }
  lazo('gig_cala',-15,norma(cose(B,sr,1.1),.80))}

 // 4 · gig_tablon (3 tomas): tablón viejo que cede bajo el peso — flexión grave de viga + crujido seco de fibra + asiento sordo
 {const m=[];for(let k=0;k<3;k++){
  const r=rng(401+k*37),a=filtro(sr),b=filtro(sr),c=filtro(sr),dur=.72+.12*k,n=round(sr*dur),B=new Float32Array(n);
  let p=0,ph=0;const f0=122+k*18,f1=84+k*10;
  for(let i=0;i<n;i++){
   const t=i/sr,u=t/dur,x=r();
   if(!(i&31)){a.pon(lp(f0,f1,u),5.5);b.pon(lp(310+k*35,215,u),7.2);c.pon(920+160*sin(t*19+k),3.2)}
   // pulsos de stick-slip de la madera al doblarse y asentarse
   const ritmo=lp(42,16,u)*(1+.45*sin(t*17+k));
   ph+=ritmo/sr;if(ph>1){ph-=1+.25*(r()*.5+.5);p=.55+.45*(r()*.5+.5)}p*=.962;
   const env=ss(0,.025,u)*ss(1,.58,u);
   const golpe=sin(P2*(72*t-18*t*t))*exp(-t*16)*(1-exp(-t*320))*.55; // asiento inicial del pie sobre el tablón
   const cruje=(a.de(x*p*2.6).m*1.35+b.de(x*p*2.2).m*.92+c.de(x*p).m*.36)*env;
   B[i]=tanh((golpe+cruje)*1.8)
  }
  m.push(norma(B,.92))}
  pon('gig_tablon',[-1.5,5,.8,0,.07,6],...m)}

 // 5 · gig_cuerda (3 tomas): soga de cáñamo tensa que se mece y roza contra madera/piedra
 {const m=[];for(let k=0;k<3;k++){
  const r=rng(501+k*41),a=filtro(sr),b=filtro(sr),c=filtro(sr),dur=.62+.10*k,n=round(sr*dur),B=new Float32Array(n);
  let p=0,ph=0;
  for(let i=0;i<n;i++){
   const t=i/sr,u=t/dur,x=r();
   if(!(i&31)){a.pon(lp(430+k*45,620+k*35,sin(u*PI)),6.5);b.pon(lp(1080,1480,u),5.2);c.pon(2150,3.5)}
   const ritmo=lp(24,78,sin(u*PI))*(.75+.35*sin(t*23+k));
   ph+=ritmo/sr;if(ph>1){ph-=1+.3*(r()*.5+.5);p=.5+.5*(r()*.5+.5)}p*=.972;
   const env=ss(0,.08,u)*ss(1,.62,u);
   B[i]=tanh((a.de(x*p*2.1).m*1.15+b.de(x*p*1.9).m*.78+c.de(x*p).m*.30)*env*1.7)
  }
  m.push(norma(B,.88))}
  pon('gig_cuerda',[-3.5,4.5,.85,0,.08,5],...m)}

 // 6 · gig_eco_paso (3 tomas): respuesta corta y oscura de cámara de piedra tras cada paso en interior cerrado
 {const m=[];for(let k=0;k<3;k++){
  const r=rng(601+k*29),a=filtro(sr),b=filtro(sr),dur=.38,n=round(sr*dur),B=new Float32Array(n);
  a.pon(145+k*18,2.6);b.pon(390+k*32,2.2);
  for(let i=0;i<n;i++){
   const t=i/sr,x=r();
   // llega 28 ms después del paso, como rebote de bóveda estrecha
   const d1=t>.028?exp(-(t-.028)*14)*ss(.028,.045,t):0;
   const d2=t>.085?exp(-(t-.085)*11)*ss(.085,.105,t)*.55:0;
   B[i]=tanh((a.de(x).m*1.4+b.de(x).m*.65)*(d1+d2)*1.6)
  }
  m.push(norma(B,.82))}
  pon('gig_eco_paso',[-8.5,4,1,0,.05,2],...m)}

 // 7 · gig_gota (3 tomas): gota lejana en la piedra húmeda del pasadizo interior
 {const m=[];for(let k=0;k<3;k++){
  const r=rng(701+k*19),a=filtro(sr),dur=.30,n=round(sr*dur),B=new Float32Array(n);
  const f0=860+k*140;a.pon(f0*1.4,4);
  for(let i=0;i<n;i++){
   const t=i/sr,f=f0*(1+3.2*t);
   const ping=sin(P2*f*t)*exp(-t*38)*(1-exp(-t*600));
   const cola=t>.035?a.de(r()).m*exp(-(t-.035)*16)*.22:0;
   B[i]=tanh((ping+cola)*1.2)
  }
  m.push(norma(B,.78))}
  pon('gig_gota',[-11,8,.7,0,.10,2],...m)}

 return R;
}

/** controla las capas continuas y los eventos acústicos propios del gigante; se engancha a cap-gigante.js */
export function oidoGigante(so,reg){
 const lazos=so?.suma?.(sonidosGigante(24000),24000)||{};
 let tGota=4.5,encS=0,calS=0,altS=0;
 return{
  lazos,
  /** actualiza el ambiente según posición, viento base y si está en una casa; devuelve el perfil calculado */
  paso(dt,{x,y,z,casa,sol,vientoBase,marBase,racha=0}){
   const Z=zonaSonido(x,y,z,casa);
   const k=1-exp(-dt*2.4);
   encS+=(Z.encerrado-encS)*k;
   calS+=(Z.cala-calS)*k;
   altS+=(Z.altura-altS)*k;
   // dentro del gigante y en casas: baja el viento de fuera y el mar, sube la calma tensa (callan pájaros/gaviotas) y entra el tiro hondo de piedra
   const viento=cl(vientoBase*(1-.78*encS)+.14*altS*(.4+.6*racha));
   const mar=cl(marBase*(1-.72*encS));
   const tension=cl(encS*.52+Z.puente*.20);
   const dia=max(0,1-ss(.2,.6,sol))*(1-.65*encS);
   if(lazos.gig_tiro)lazos.gig_tiro(encS*(.62+.28*racha),.35,.92+.10*racha);
   if(lazos.gig_silba)lazos.gig_silba(altS*(.26+.62*racha)*(1-encS*.9),.35,.90+.18*racha);
   if(lazos.gig_cala)lazos.gig_cala(calS*(.42+.28*(1-racha)),.45,.96+.06*racha);
   // gota esporádica solo dentro del pasadizo húmedo
   if(Z.pasadizo>.55){
    if((tGota-=dt)<=0){
     tGota=3.6+random()*5.4;
     const gx=127.8+(random()-.5)*2.6,gz=276.5+random()*7.5;
     so?.pon('gig_gota',{x:gx,y:29.2,z:gz,vol:.38+.25*random(),tono:.88+.26*random()});
     reg?.('gig_gota',{x:gx,y:29.2,z:gz,vol:.45});
    }
   }else tGota=min(tGota,2.2);
   return{...Z,viento,mar,tension,dia,encS,calS,altS};
  },
  /** eco corto detrás de cada pisada cuando pisa piedra dentro del pasadizo o de una casa */
  ecoPaso(x,y,z,suelo,v,casa){
   const Z=zonaSonido(x,y,z,casa);
   if(Z.encerrado>.35&&(suelo==='roca'||suelo==='madera')){
    const vol=cl((.24+.28*cl(v/2.4))*Z.encerrado,0,.55);
    so?.pon('gig_eco_paso',{x,y:y+.25,z,vol,tono:.88+.22*random()});
    reg?.('gig_eco_paso',{x,y:y+.25,z,vol});
   }
  },
  tira(){
   lazos.gig_tiro?.(0,.08);
   lazos.gig_silba?.(0,.08);
   lazos.gig_cala?.(0,.08);
  }
 };
}
