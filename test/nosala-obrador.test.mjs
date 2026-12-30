// Nosala, el obrador: de lo que hace el dedo a lo que hacen las manos. Círculos torcidos, lentos, al revés y con mal pulso; tirones, toques; y dónde se asienta una cabeza en el palo
//   node test/nosala-obrador.test.mjs
import {trazo,doble,asiento,borde,brazo,tiron,alLargo,CRUZ,LARGO} from '../nosala/trazo.js';
let mal=0;const di=(ok,t)=>{console.log((ok?'bien ':'MAL ')+t);if(!ok)mal++};
const az=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(325),{abs,sin,cos,PI,hypot,max,min,round}=Math,R2=v=>round(v*100)/100;
/** un dedo que da n vueltas: rx, ry de grande, v vueltas por segundo, hz puntos por segundo, te = temblor (puntos), u = píxeles por punto, s = sentido */
const gira=(n,{rx=60,ry=rx,v=1.4,hz=60,te=0,u=1,s=1,g=trazo(()=>u),a0=0,X=200,Y=500,deja=true,sube=true,t0=0}={})=>{const N=round(n/v*hz),P=i=>{const a=a0+s*2*PI*n*i/N;return[(X+rx*cos(a)+te*(az()-.5)*2)*u,(Y+ry*sin(a)+te*(az()-.5)*2)*u]};g.baja(...P(0),t0);for(let i=1;i<=N;i++)g.va(...P(i),t0+i/hz*1000);return{g,vu:g.vu,modo:g.modo,r:sube?g.sube(t0+n/v*1000):null}};
/** un trazo recto de (dx,dy) puntos */
const raya=(dx,dy,{T=.5,hz=60,te=0,u=1,g=trazo(()=>u),X=200,Y=300}={})=>{const N=max(1,round(T*hz));g.baja(X*u,Y*u,0);for(let i=1;i<=N;i++){const k=i/N;g.va((X+dx*k+te*(az()-.5)*2)*u,(Y+dy*k+te*(az()-.5)*2)*u,k*T*1000)}const modo=g.modo,f=g.f;return{g,modo,f,r:g.sube(T*1000)}};

// ---------- los círculos ----------
{const L=[1,3,6].map(n=>gira(n).vu);di(L.every((v,i)=>abs(v-[1,3,6][i])<.22),`un círculo es una vuelta: 1, 3 y 6 dan ${L.map(R2)}`)}
{const T=[20,35,60,120,170].map(r=>gira(4,{rx:r}).vu);di(T.every(v=>abs(v-4)<.35),`da igual el tamaño: de 20 a 170 puntos de radio, 4 vueltas dan ${T.map(R2)}`)}
{const L=[.25,.6,1.4,3,4.5].map(v=>gira(4,{v}).vu);di(L.every(v=>abs(v-4)<.35),`ni la prisa: de un cuarto de vuelta a cuatro y media por segundo, ${L.map(R2)}`)}
{const h=[12,20,30,60,240].map(hz=>gira(4,{hz,v:1.6}).vu);di(h.every(v=>abs(v-4)<.5),`un aparato lento cuenta igual (12, 20, 30, 60 y 240 puntos por segundo): ${h.map(R2)}`)}
{const h=[1,2,3,3.5].map(u=>gira(4,{u}).vu);di(h.every(v=>abs(v-h[0])<.05),`y la pantalla, también: ${h.map(R2)}`)}
{const e=[[70,30],[25,80],[60,40]].map(([rx,ry])=>gira(5,{rx,ry}).vu);di(e.every(v=>abs(v-5)<.45),`torcidos (huevos tumbados y de pie): 5 dan ${e.map(R2)}`)}
{let peor=0;for(let k=0;k<60;k++)peor=max(peor,abs(gira(4,{te:2+4*az(),rx:40+60*az(),v:.4+1.6*az(),a0:az()*6}).vu-4));di(peor<.7,`con mal pulso (hasta 6 puntos de temblor), en 60 intentos el peor yerra ${R2(peor)} vueltas de 4`)}
{// un cuadrado: lo que sale a quien no sabe hacer círculos
 const g=trazo();g.baja(150,450,0);let t=0;for(let k=0;k<4;k++)for(const[x,y]of[[250,450],[250,550],[150,550],[150,450]]){const x0=g.x,y0=g.y;for(let i=1;i<=10;i++)g.va(x0+(x-x0)*i/10,y0+(y-y0)*i/10,t+=16)}di(abs(g.vu-4)<.5&&g.modo==='gira',`en cuadrado también: 4 dan ${R2(g.vu)}`)}
{const a=gira(3),b=gira(3,{s:-1});di(a.vu>2.7&&b.vu>2.7,`el primer sentido ata, sea cual sea: ${R2(a.vu)} y ${R2(b.vu)}`);const g=trazo();gira(3,{g});const c=gira(2,{g,s:-1});di(c.vu<-1.7,`y el contrario, después, desata: ${R2(c.vu)}`);const d=gira(2,{g});di(d.vu>1.7,`y se puede volver a atar: ${R2(d.vu)}`)}
{const g=trazo();const N=200;g.baja(260,500,0);for(let i=1;i<=N;i++){const k=i/N,a=k<.6?k/.6*3*2*PI:3*2*PI-(k-.6)/.4*2*2*PI;g.va(200+60*cos(a),500+60*sin(a),i*16)}di(abs(g.vu-1)<.4,`tres para allá y dos para acá, sin levantar el dedo: queda ${R2(g.vu)}`)}
{let n=0;for(let k=0;k<200;k++){const g=trazo();g.baja(200,500,0);for(let i=1;i<60;i++)g.va(200+(az()-.5)*10,500+(az()-.5)*10,i*16);if(g.modo||abs(g.vu)>0)n++}di(!n,`un dedo quieto que tiembla no ata ni tira (${n} de 200)`)}
{const g=trazo();g.puede.gira=false;const a=gira(3,{g});di(a.modo===null&&!a.vu,'si no hay nada que atar, los círculos no son nada')}

// ---------- el tirón ----------
{const L=[60,100,150,200].map(d=>raya(0,d));di(L.every(r=>r.modo==='tira'),'hacia abajo y derecho, tira');di(L.every((r,i)=>!i||r.f>L[i-1].f)&&L[0].f<.35&&L[3].f>.8,`y cuanto más, más fuerza: ${L.map(r=>R2(r.f))}`)}
{const a=raya(30,130),b=raya(-40,130),c=raya(0,140,{te:5});di([a,b,c].every(r=>r.modo==='tira'),'torcido o con temblor sigue siendo un tirón')}
{const a=raya(140,0),b=raya(0,-140),c=raya(130,60);di([a,b,c].every(r=>r.modo===null),'de lado o hacia arriba no lo es')}
{let n=0;for(let k=0;k<40;k++){const g=trazo(),R=45+40*az();gira(2.5+az(),{g,rx:R,te:2,sube:false,a0:az()*6});const v0=g.vu,x=g.x,y=g.y;for(let i=1;i<=30;i++)g.va(x+(az()-.5)*4,y+i*7,2000+i*16);if(g.modo==='tira'&&g.f>.25&&abs(g.vu-v0)<.45)n++}di(n>=37,`del círculo al tirón sin levantar el dedo: ${n} de 40, y las vueltas no se pierden`)}
{let F=0,E=0,n=0;for(let k=0;k<80;k++){const g=trazo(),va=g.va;let f=0;g.va=(...a)=>{va(...a);if(g.vu>1)f=max(f,g.f)};const r=gira(6,{g,rx:40+80*az(),ry:40+80*az(),v:.4+2*az(),te:3,a0:az()*6});F=max(F,f);E=max(E,abs(abs(r.vu)-6));if(r.vu<0)n++}di(F<.40&&E<.6&&!n,`y al revés: en 80 madejas de círculos de hasta 120 de radio, después de la primera vuelta el costado aprieta como mucho ${R2(F)} de fuerza y se pierden ${R2(E)} vueltas de 6`)}
{let F=0;for(let k=0;k<80;k++){const g=trazo(),va=g.va,R=35+55*az();g.va=(...a)=>{va(...a);F=max(F,g.f)};gira(3,{g,rx:R*(.8+.4*az()),ry:R*(.8+.4*az()),v:.4+2*az(),te:3,a0:az()*6})}di(F<.40,`ni en la primera, con círculos de hasta 90 de radio: como mucho ${R2(F)} (la cuerda no revienta hasta 0,62)`)}
{const g=trazo();g.puede.tira=false;di(raya(0,180,{g}).modo===null,'sin nada atado no hay de qué tirar')}

// ---------- los toques ----------
{const g=trazo();g.baja(100,100,0);g.va(103,102,60);di(g.sube(120).k==='toque','corto y quieto, un toque');g.baja(100,100,0);g.va(103,102,60);di(g.sube(900).k==='raya','si se queda, no');di(raya(60,0,{T:.15}).r.k==='raya','y si se va, tampoco')}
{const d=doble();di(!d(100,100,0)&&d(110,104,260)&&!d(110,104,420),'dos toques seguidos, uno doble; el tercero empieza de nuevo');di(!d(300,300,1000)&&!d(100,100,1200),'lejos uno de otro, no');const e=doble();e(9,9,0);di(!e(9,9,800),'ni tarde')}

// ---------- dónde se asienta ----------
{const p=asiento(LARGO,0),c=asiento(CRUZ,0);di(p.pos==='punta'&&p.iman>.9&&p.gira<.1,`por la boca entra a lo largo: ${p.pos}, tira de ella ${R2(p.iman)}`);di(c.pos==='cruz'&&c.iman>.9&&c.gira>.9,`encima, cerca del extremo, cruzada: ${c.pos}, ${R2(c.iman)}`)}
{const l=asiento(.12,-.06),m=asiento(-.03,.10);di(l.iman===0&&m.iman<.15,'lejos no se pega a nada');di(asiento(-.18,0).pos===null&&asiento(-.18,0).costado,'sobre el costado no se asienta: ahí el filo saca virutas')}
{let s=0,g0=null;for(let u=.12;u>-.12;u-=.002){const A=asiento(u,.02);if(g0!==null)s=max(s,abs(A.gira-g0));g0=A.gira}di(s<.08,`la mano gira poco a poco, sin saltos (${R2(s)} de una vez, como mucho)`)}
{let n=0,N=0;for(let u=-.12;u<=.08;u+=.004)for(let w=-.06;w<=.06;w+=.006){const A=asiento(u,w);if(A.costado)continue;N++;if(A.pos==='punta'&&u<-.05||A.pos==='cruz'&&u>.045)n++}di(!n,`nunca manda a la punta lo que está encima, ni al revés (${N} sitios)`)}

// ---------- el golpe, el pulso y lo largo ----------
{const L=[-.2,.1,.4,.7,.95].map(borde);di(L.every(v=>v>=0&&v<=1)&&L.some((v,i)=>i&&v!==L[i-1]),`lo lejos del filo va de 0 a 1: ${L.map(R2)}`)}
{const L=[0,.15,.35,.6,1.2].map(brazo);di(L.every((v,i)=>!i||v>=L[i-1])&&L[0]>.05&&L[4]<=1.001,`mantener levanta, y llega un punto en que ya no más: ${L.map(R2)}`)}
{let a=0,b=0;for(let t=0;t<6;t+=.016){a=max(a,abs(tiron(.6,0,t)-.6));b=max(b,abs(tiron(.6,1,t)-.6))}di(a<.02&&b>.02&&b<.3,`el frío empeora el tirón: sin él se mueve ${R2(a)}; helado, ${R2(b)}`)}
{di(alLargo(60,0,1,0)>.95&&alLargo(-60,0,1,0)<0&&abs(alLargo(0,60,1,0))<.2,'desmontar es tirar hacia fuera, a lo largo del palo; hacia dentro o de lado, no')}
console.log(mal?`\n${mal} mal`:'\nTodo bien');process.exit(mal?1:0);
