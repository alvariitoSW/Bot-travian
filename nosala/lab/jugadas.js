// Laboratorio del soldado: qué sabe hacer y cómo se le pide. No dibuja nada: corre igual en la página y en Node (mide.mjs).
// Usa el cuerpo del juego tal cual (mov.js, andar.js, gesto.js). Si aquí se ve bien, en el juego es lo mismo.
import {une,banco,cuerpo} from '../mov.js';import {caminante} from '../andar.js';import {J,qmul,qnor,qeje} from '../cuerpo.js';import {usa} from '../terreno.js';import {creaTrepador} from './trepa.js';
/* antes: de dónde salía el gesto antes de rehacerlo desde una persona grabada; solo se ve al comparar */
const js=b=>JSON.parse(new TextDecoder().decode(b)),GES=['coge','tira','tiraanda','cogealto','pasa','cae','levanta','caef','levantaf','rueda','ruedaat','caeantes','levantaantes','sienta','alza'];
export const LIBRE={alto:()=>0,ocupa:()=>false,fuera:()=>false};
/** Los bancos. «juego» es el mismo que arma pasea.js; los demás van aparte porque banco() corrige los hombros con la media de todo lo que lleva dentro */
export const solo=(j,bin,huesos)=>banco({...j,clips:[...j.clips.map(k=>[...k]),['q','q',0,2]]},bin,huesos);
export async function bancos(lee,leeLab,huesos){usa(()=>0);const L=await Promise.all(['mov.json','mov.bin','mov2.json','mov2.bin','ges.json','ges.bin','esp.json','esp.bin'].map(lee)),[a,b,c,d,e,f,g,h]=L,X=await Promise.all(['gestos.json','gestos.bin','sigilo.json','sigilo.bin','reales.json','reales.bin'].map(leeLab)),
  so=(j,bin)=>solo(j,bin,huesos);
 return{juego:banco(...une([[js(a),b],[js(c),d],[js(e),f,(t,n)=>GES.includes(n)?'G':null],[js(g),h]]),huesos),ges:so(js(e),f.slice(0)),gestos:so(js(X[0]),X[1]),sigilo:so(js(X[2]),X[3]),reales:so(js(X[4]),X[5])}}
// anda: hacia delante, corre 0, 1 o 2 · ag: agachado · guion(t): lo que manda el jugador en cada momento, [x, z, corre]
// b: de qué banco sale el gesto · haz: el gesto, o varios seguidos · util: lo que lleva en la mano (escena.js)
const ida=c=>()=>[0,1,c],GIRO=[[0,1],[1,0],[0,-1],[-1,0]];
/** la lista de lo que se puede ver, por el nombre que lleva en lista.json */
export const JUGADAS={
 parado:{n:'Quieto',g:0,guion:()=>[0,0,0]},andar:{n:'Andar',g:0,guion:ida(0)},correr:{n:'Correr',g:0,guion:ida(1)},esprinta:{n:'Esprintar',g:0,guion:ida(2)},
 arranca:{n:'Arrancar y parar',g:0,guion:t=>t%4.6<2.6?[0,1,t%9.2>4.6?1:0]:[0,0,0]},gira:{n:'Girar',g:0,de:'arranca',guion:t=>[...GIRO[Math.floor(t/2.2)%4],0]},
 curva:{n:'Andar en curva',g:0,de:'gira',guion:t=>{const a=1.1*Math.sin(t*.45)*1.6;return[Math.sin(a),Math.cos(a),0]}},agach_quieto:{n:'Agachado',g:0,ag:1,guion:()=>[0,0,0]},agach_anda:{n:'Andar agachado',g:0,ag:1,guion:ida(0)},tumba:{n:'Tumbarse',g:0,b:'sigilo',haz:['agacha','tumba','tumbado','alzase','levanta'],sinCapa:1},arrastra:{n:'Arrastrarse',g:0,de:'tumba',b:'sigilo',haz:['arrastra'],sinCapa:1},gatas:{n:'Ir a gatas',g:0,de:'tumba',b:'reales',haz:['gatas'],sinCapa:1},
 trepa:{n:'Trepar',g:0,b:'gestos',haz:['trepa'],util:'pared'},borde:{n:'Colgarse',g:0,b:'gestos',haz:['cuelga'],util:'borde',y0:2.5},trepa_arbol:{n:'Subir a un palo',g:0,b:'gestos',haz:['palo'],util:'palo'},
 carga_anda:{n:'Andar con la tinaja',g:1,b:'juego',tinaja:'anda',guion:t=>[0,1,false]},carga_trota:{n:'Trotar con la tinaja',g:1,b:'juego',tinaja:'anda',guion:t=>[0,1,true]},carga_sujeta:{n:'Sujetarla con las dos',g:1,b:'juego',tinaja:'sujeta',guion:t=>[0,t%5<3.5?1:0,false]},carga_ladera:{n:'Con la tinaja, de lado en la cuesta',g:1,b:'juego',tinaja:'ladera',cuesta:.2,guion:t=>[0,1,false]},carga_coge:{n:'Coger y dejar la tinaja',g:1,b:'juego',tinaja:'coge',guion:t=>[0,0,false]},carga_tropieza:{n:'Tropezar con la tinaja',g:1,b:'juego',tinaja:'tropieza',guion:t=>[0,1,false]},
 coge:{n:'Coger del suelo',g:1,b:'juego',haz:['coge'],pies:1},coge_peso:{n:'Algo pesado',g:1,b:'reales',haz:['cogepeso'],antes:{b:'gestos',haz:['cogepeso']},util:'tronco'},coge_alto:{n:'Coger lo que cuelga',g:1,de:'coge',b:'juego',haz:['cogealto'],pies:1},pasa:{n:'Pasar un tronco',g:0,de:'andar',b:'juego',haz:['pasa'],pies:1},coge_mesa:{n:'De una mesa',g:1,b:'gestos',haz:['mesa'],util:'mesa'},sentado:{n:'Sentarse',g:1,b:'reales',haz:['sienta','alza'],antes:{b:'juego',haz:['sienta','alza']}},
 tala:{n:'Talar',g:1,b:'gestos',haz:['tala'],util:'hacha'},clava:{n:'Clavar una estaca',g:1,b:'gestos',haz:['martilla'],util:'maza'},planta:{n:'Plantar un poste',g:1,b:'gestos',haz:['planta'],util:'poste'},ata:{n:'Atar',g:1,b:'gestos',haz:['ata'],util:'maderos'},soga:{n:'Tirar de una soga',g:1,b:'gestos',haz:['cuerda'],util:'soga'},labra:{n:'Labrar',g:1,b:'gestos',haz:['labra'],util:'azada'},siembra:{n:'Sembrar',g:1,de:'labra',b:'gestos',haz:['siembra']},
 lanza:{n:'Tirar la jabalina',g:2,b:'gestos',haz:['jabalina'],util:'lanza'},piedra:{n:'Tirar una piedra',g:2,b:'juego',haz:['tira'],pies:1},piedra_anda:{n:'Tirarla andando',g:2,de:'piedra',guion:ida(0),encima:['tiraanda',{zona:'alto',ritmo:1.35,pie:'L'}],cada:4},espada:{n:'Dos tajos',g:2,b:'ges',haz:['tajo1','tajo2'],pies:1,util:'espada'},golpe:{n:'Encajar un golpe',g:2,b:'ges',haz:['daño'],pies:1},cae:{n:'Caer de espaldas y levantarse',g:2,de:'golpe',b:'juego',haz:['cae','levanta'],pies:1,sinCapa:1,antes:{b:'juego',haz:['caeantes','levantaantes']}},ruedaat:{n:'Rodar hacia atrás por un golpe',g:2,de:'golpe',b:'juego',haz:['ruedaat'],pies:1,sinCapa:1},rueda:{n:'Rodar por un golpe en la espalda',g:2,de:'golpe',b:'juego',haz:['rueda'],pies:1,sinCapa:1},caef:{n:'Caer de bruces y levantarse',g:2,de:'golpe',b:'juego',haz:['caef','levantaf'],pies:1,sinCapa:1}};
import {tinaja,porte} from '../carga.js';const {sin}=Math;
export const GRUPOS=['Moverse','Manos y faena','Lucha'];
/** una propuesta, revisada: {gesto, titulo, porque, ritmo, giros:[{hueso, eje, grados}], haz, banco}. Lanza un error que se entiende */
export function revisa(p){if(!p||typeof p!=='object'||Array.isArray(p))throw new Error('No es una propuesta.');if(!Object.hasOwn(JUGADAS,p.gesto))throw new Error('Falta «gesto» o no existe. Valen: '+Object.keys(JUGADAS).join(', '));const o={gesto:p.gesto,titulo:String(p.titulo||'Sin título').slice(0,80),porque:String(p.porque||'').slice(0,500),ritmo:1,giros:[]};
 if(p.ritmo!==undefined){const r=+p.ritmo;if(!(r>=.5&&r<=2))throw new Error('«ritmo» va de 0.5 a 2.');o.ritmo=r}
 for(const g of p.giros||[]){if(!Object.hasOwn(J,g?.hueso))throw new Error('No hay ningún hueso «'+g?.hueso+'». Valen: '+Object.keys(J).join(', '));if(!['x','y','z'].includes(g.eje))throw new Error('«eje» es x, y o z.');const d=+g.grados;if(!(Math.abs(d)<=60))throw new Error('«grados» va de -60 a 60.');o.giros.push({hueso:g.hueso,eje:g.eje,grados:d})}
 if(p.haz!==undefined){if(!Array.isArray(p.haz)||!p.haz.length||!['ges','gestos','sigilo','reales'].includes(p.banco))throw new Error('«haz» es una lista de gestos y «banco» dice de dónde salen: ges, gestos, sigilo o reales.');o.haz=p.haz.map(String);o.banco=p.banco;if(p.pies)o.pies=1;if(p.util)o.util=String(p.util)}
 if(!o.haz&&!o.giros.length&&o.ritmo===1)throw new Error('La propuesta no cambia nada: faltan «giros», «ritmo» o «haz».');return o}
/** Un soldado que repite una jugada. prop = propuesta revisada o null. Tras cada paso, c es su cuerpo y tela su capa */
export function actor(BS,{x=0,capa=null}={}){let j=null,p=null,s=null,c=null,i=0,des=0,t=0,y=0,H=null,gx=0;const A={x0:x,t:0,get c(){return c},get tela(){return A.capa},capa:null,get Q(){return H&&c.ges?H.B.g[c.ges.nom]:null},get u(){return c?.ges?.t??-1},jug:null,puno:null,/** tras(c,dt,pies): lo último que se le hace al cuerpo antes de la capa (anatomia.js) */tras:null};let andador=null;
 const giros=(L)=>{A.toque?.(L,c);/* mandos.js: lo que se cambia al momento */for(const g of p?.giros||[]){const a=g.grados*Math.PI/180,k=qeje(+(g.eje==='x'),+(g.eje==='y'),+(g.eje==='z'),a),n=J[g.hueso]*4;qmul(L,n,k,0,L,n);qnor(L,n)}};
 /* capa.js lleva siempre un escudo en el antebrazo izquierdo y una hoja en la mano derecha, aunque no se vean: con los brazos corregidos barrían la capa. Para ella, esos dos miran a donde miraban */
 const PA_=[J['lowerarm01.L'],J['wrist.R']],fin=(dt,pies)=>{if(!A.tras){A.capa?.paso(dt,c);return}const v=PA_.map(j=>[...c.G.slice(j*4,j*4+4)]);A.tras(c,dt,pies);if(!A.capa)return;const s=Object.create(c),G=c.G.slice();PA_.forEach((j,i)=>G.set(v[i],j*4));Object.defineProperty(s,'G',{value:G});A.capa.paso(dt,s)};
 A.pon=(id,prop=null)=>{const q=prop?.antes&&JUGADAS[id]?.antes?{...JUGADAS[id],...JUGADAS[id].antes}:JUGADAS[id];if(!q)return false;j=q;p=prop;A.jug={...q,util:prop?.haz?prop.util:q.util};t=A.t=0;i=0;des=0;y=0;A.sos=0;A.fin=false;const hz=p?.haz||q.haz;if(hz&&!hz.every(n=>BS[p?.banco||q.b].g[n]))return false;
  if(hz){H={B:BS[p?.banco||q.b],haz:hz,pies:p?.haz?p.pies:q.pies};c=cuerpo(H.B,{x,z:0,g:0});c.haz(hz[0],{alto:!!H.B.g[hz[0]].sost||/^cae/.test(hz[0])})}else{H=null;andador??=caminante(BS.juego,LIBRE,{x,z:0,g:0,armado:false,tela:false,retoca:(L,c,dt)=>{giros(L);if(j.tinaja)lleva(L,c,dt)}});if(q.tinaja){TJ=tinaja({az:()=>.37});PT=porte(c?.E||andador.c.E);if(q.tinaja!=='coge'){TJ.est='hombro';TJ.lleva=true}hecho=0}s=andador;s.pon(x,0,0);s.fuelle=1e9;s.agach=!!q.ag;c=s.c}
  A.capa??=capa&&capa(c.E.C,()=>0);A.capa?.olvida();c.vie=[.5,.3];return true};
 /* la tinaja al hombro (carga.js) */let TJ=null,PT=null,hecho=0;const lleva=(L,c,dt)=>{const k=j.tinaja;let trop=false;if(k==='coge'){if(t>1&&TJ.est==='suelo'&&hecho<t-1){c.haz('coge',{ritmo:1.25});TJ.coge();hecho=99}if(TJ.est==='hombro'&&t>5.2&&hecho===99){hecho=100;TJ.deja()}if(hecho===100&&TJ.te>.75){hecho=101;c.haz('coge',{ritmo:1.25})}}TJ.sujeta=k==='sujeta';TJ.paso(dt,{v:s.v,g:s.g,ladera:k==='ladera'?.42*sin(t*.8):0});if(k==='tropieza'&&t>hecho+3){hecho=t;trop=true;TJ.lado=hecho*7%2>1?1:-1;TJ.e=TJ.lado*.5;c.encima('daño',{zona:'alto',ritmo:1.1,hasta:.34,entra:.10,sale:.45})}PT.haz(L,c,dt,TJ,{trop,cuesta:j.cuesta||0})};
 A.paso=dt=>{dt*=(p?.ritmo||1)*(A.prisa&&c?.ges?A.prisa(c.ges.t):1);t+=dt;A.t=t;if(!H){const[ox,oz,co]=j.guion(t);s.agach=!!j.ag;if(j.encima&&t>1.5&&Math.floor((t-1.5)/j.cada)!==Math.floor((t-dt-1.5)/j.cada))c.encima(...j.encima);s.paso(dt,ox,oz,co,-99);A.puno=null;fin(dt,true);return}
  /* tumbado se queda en el suelo hasta que se levanta, como en el juego */if(/^cae/.test(c.ges?.nom)&&c.ges.t>=H.B.g[c.ges.nom].fin&&i+1<H.haz.length)c.haz(H.haz[++i],{});
  const q=c.ges,Q=q&&H.B.g[q.nom];if(!q){des+=dt;if(i+1===H.haz.length&&des>.8&&A.junto){A.fin=true;c.paso(dt,0,0,null)}else if(des>(i+1<H.haz.length?.02:.8)){des=0;i=(i+1)%H.haz.length;if(!i){y=0;c.x=x;c.z=0}c.haz(H.haz[i],{alto:!!H.B.g[H.haz[i]].sost||/^cae/.test(H.haz[i])});q_=null}}
  // lo que se repite para siempre, si hay algo detrás, se deja a los cinco segundos
  if(q&&Q.sost&&H.haz.length>1&&(A.sos=(A.sos||0)+dt)>5){A.sos=0;c.suelta()}
  const z0=c.z,x0=c.x;c.paso(dt,0,0,null);const G=c.ges&&H.B.g[c.ges.nom];
  if(H.pies){c.asienta(dt,{retoca:giros});A.puno=null}
  else{c.x=x0;c.z=z0;if(G){const D=G.sost?G.sost[1]:G.fin,u=c.ges.t;if(G.avanza){const d=G.av&&u>=0?((G.av[Math.min(G.av.length-1,Math.floor(u*30)+1)]??0)-(G.av[Math.min(G.av.length-1,Math.floor(u*30))]??0))*30:G.avanza/D;c.z+=Math.max(0,d)*dt}
    const k=Math.max(0,Math.min(G.n-1,u*30)),a=k|0;if(q_!==c.ges){q_=c.ges;ua=0;vu=0}if(u<ua-.5)vu++;ua=u;y=(j.y0||0)+(G.y?(G.y[a]??0)+((G.y[a+1]??G.y[a]??0)-(G.y[a]??0))*(k-a):0)+vu*(G.sube||0);A.puno=puño(G,a)}else{y=0;A.puno=null}suelto(c,y,giros);if(c.ges?.nom==='trepa'){(tr_??=creaTrepador(c.E.C))(c)}}
  fin(dt,!!H.pies)};let q_=null,ua=0,vu=0,tr_=null;return A}
/** cuánto cierra cada mano en ese cuadro, de 0 a 1 */
const puño=(G,k)=>{if(!G.puno)return null;G.pu_??=Uint8Array.from(atob(G.puno),c=>c.charCodeAt(0));return[G.pu_[k*2]/255,G.pu_[k*2+1]/255]};
/** el cuerpo donde diga el gesto, sin buscar suelo: trepar, colgarse, tumbarse (de gestos/taller/suelto.js) */
export function suelto(c,y,retoca){c.ys=c.y=y;retoca?.(c.L,c);const L=c.L,g=L.slice(0,4),s=Math.sin(c.g),k=Math.cos(c.g);qmul(L,0,[0,Math.sin(c.g/2),0,Math.cos(c.g/2)],0,L,0);c.E.fk(L,c.ox*k+c.oz*s,c.oy,-c.ox*s+c.oz*k,c.G,c.X);for(let i=0;i<4;i++)L[i]=g[i];for(const p of c.pies){p.on=-1;p.ult=null}return c}
// ---------- medir ----------
const V=(X,a,b)=>[0,1,2].map(i=>X[b*3+i]-X[a*3+i]),ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/(Math.hypot(...a)*Math.hypot(...b)||1))))*180/Math.PI;
/** Medidas de una jugada, en grados, centímetros y metros por segundo: [mínimo, media, máximo] */
export function mide(BS,id,prop=null,seg=6){const A=actor(BS),R={},ap=(k,v)=>(R[k]??=[]).push(v);if(!A.pon(id,prop))throw new Error('No se puede hacer '+id);const N=60,e=JUGADAS[id].haz?0:1.5;let z=0;
 for(let f=0;f<(seg+e)*N;f++){const a=A.c.z,b=A.c.x;A.paso(1/N);if(f<e*N)continue;const X=A.c.X,g=A.c.g,j=n=>J[n],del=n=>{const v=V(X,j('spine03'),j(n));return(v[0]*Math.sin(g)+v[2]*Math.cos(g))*100};
  for(const[l,L]of[['L','izquierdo'],['R','derecho']]){ap('codo '+L+' (0 = recto)',ang(V(X,j('upperarm01.'+l),j('lowerarm01.'+l)),V(X,j('lowerarm01.'+l),j('wrist.'+l))));ap('rodilla '+(l==='L'?'izquierda':'derecha')+' (0 = recta)',ang(V(X,j('upperleg01.'+l),j('lowerleg01.'+l)),V(X,j('lowerleg01.'+l),j('foot.'+l))));ap('muñeca '+(l==='L'?'izquierda':'derecha')+' por delante del pecho, cm',del('wrist.'+l));{const v=V(X,j('spine03'),j('wrist.'+l));ap('muñeca '+(l==='L'?'izquierda':'derecha')+' separada hacia su lado, cm',(v[0]*Math.cos(g)-v[2]*Math.sin(g))*(l==='L'?100:-100))}ap('altura de la muñeca '+(l==='L'?'izquierda':'derecha')+', cm',(X[j('wrist.'+l)*3+1]+A.c.ys)*100)}
  const t=V(X,0,j('neck01'));ap('tronco echado adelante, grados',Math.atan2(t[0]*Math.sin(g)+t[2]*Math.cos(g),t[1])*180/Math.PI);const G=A.c.G,h=J.head*4,fy=2*(G[h+1]*G[h+2]-G[h+3]*G[h]);ap('cara hacia arriba, grados',Math.asin(Math.max(-1,Math.min(1,fy)))*180/Math.PI);ap('altura de la cadera, cm',(X[1]+A.c.ys)*100);{const v=Math.hypot(A.c.x-b,A.c.z-a)*N;if(v<9)ap('velocidad, m/s',v)}}
 const o={};for(const k in R){const v=R[k];o[k]=[Math.min(...v),v.reduce((a,b)=>a+b)/v.length,Math.max(...v)].map(x=>Math.round(x*10)/10)}return o}
/** el encargo de un gesto, para pegarlo en otra IA. Se entiende solo */
export function encargo(BS,id,ficha){const m=mide(BS,id),q=JUGADAS[id];return`ENCARGO: mejorar un movimiento de un personaje de videojuego
Personaje: hombre joven, 1,75 m, túnica corta y capa. Juego en tercera persona: se le ve casi siempre de espaldas.
Movimiento: ${q.n} (gesto «${id}»).${ficha?.estropea?'\nLo que lo estropea: '+ficha.estropea+'.':''}

MEDIDAS DE AHORA (mínimo · media · máximo, medidas por el programa)
${Object.entries(m).map(([k,v])=>'- '+k+': '+v.join(' · ')).join('\n')}

QUÉ SE PUEDE CAMBIAR
- «ritmo»: de 0.5 a 2 (1 = como está).
- «giros»: grados que se suman a un hueso durante todo el gesto, de -60 a 60.
  Huesos: ${Object.keys(J).join(', ')}. «.L» es su izquierda.
  Ejes con el soldado de pie mirando al frente: x va hacia su izquierda, y hacia arriba, z hacia delante.
  Girar en x con grados positivos echa adelante lo que está por encima del hueso (espalda, cabeza) y lleva atrás lo que cuelga (brazo, pierna); en el antebrazo, estira el codo.
  Girar en y con positivos gira hacia su izquierda. Girar en z con positivos separa del cuerpo el brazo izquierdo y pega el derecho; en la espalda, la inclina hacia su derecha.
  Un giro es fijo: vale para corregir una postura, no para dar variedad ni mover los dedos. Si el fallo es ese, dilo y no mandes giros.
QUÉ NO SE TOCA: el resto del juego, la velocidad, los pies (el programa los clava solo en el suelo).

CÓMO CONTESTAR
1. Qué se ve mal, en una frase.
2. Tabla: medida, valor de ahora, valor que buscas, cómo comprobarlo.
3. Un solo bloque de código con la propuesta, así:
{"gesto":"${id}","titulo":"…","porque":"…","ritmo":1,"giros":[{"hueso":"spine03","eje":"x","grados":3}]}
Escribe COMPROBADO solo en lo que hayas ejecutado tú; lo demás, SUPUESTO. Nada sacado de juegos comerciales. Si citas algo de fuera, pon su licencia.`}
