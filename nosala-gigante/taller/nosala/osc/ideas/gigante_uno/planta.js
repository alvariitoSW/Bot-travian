// EL PUEBLO A HOMBROS, puesto en la isla. Las piezas ya vienen en coordenadas del mundo (cocer.mjs)
import {C,F,CL,FL,X} from './obra.js';const M=[...C,...F],L=[...CL,...FL];
import {GIG,ap,MIR} from './sitio.js';
const de=typeof location!=='undefined'&&false?'_n':'';
const pone=L=>L.filter(([n,t,co])=>de||!(co&&co[0]>1.5&&co[2]<.45)).map(([n,tipo,co])=>({n:n+de,x:0,z:0,y:0,g:0,tipo,...(co?{co}:{}),sinSombra:tipo===1||tipo===2}));
export const CERCA=pone(M);
/** la obra ligera, para verla desde lejos: menos de 25.000 triángulos; un trozo por material (roca, cal, madera, hojas, tela y ventanas de noche) */
export const LEJOS=pone(L);
/** en el taller, ?malla=lejos la enseña en vez de la buena */
export const PLANTA=typeof location!=='undefined'&&/malla=lejos/.test(location.search)?LEJOS:CERCA;
export const HIEDRAS=X.H.map(v=>({K:v.slice(0,-1),R:v.at(-1),det:.34}));export const RAICES=X.R.map(v=>({K:v.slice(0,-1),R:v.at(-1),det:.45}));
export const ARBOLES=X.A.map(([t,x,y,z,h])=>({t,x,y,z,h,det:z>330||y<30?.4:.6}));
/** el sitio: círculo que lo abarca todo, lo más alto y por dónde se entra andando (la mano sobre el acantilado, el andamio del pie del primero, la casa abierta de la playa) */
export const SITIO={x:101,z:303,r:96,alto:65,entradas:[[159,256],[132.5,267],[80.5,254]]};
/** el mirador del hombro del primero: ojos a 45,8 m; desde el pretil se ve todo el suelo alrededor de (10,226) */
export const MIRADOR={p:MIR.t,mira:[10,226]};
// las huellas de uno que sí llegó: salen del agua, cruzan la arena y siguen en lo alto, tierra adentro
const HU=[[168,254,-.5,1],[181,240,-.62,1],[190,221,-.55,1],[99,251,2.2,1.25],[111,267,2.2,1.25]],ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const huella=(x,z)=>{let d=9;HU.forEach(([a,b,g,e],i)=>{const s=i%2?1:-1,X=(x-a)/e,Z=(z-b)/e,c=Math.cos(g),n=Math.sin(g),u=X*c-Z*n,v=(X*n+Z*c)*1;d=Math.min(d,(Math.hypot((u-1.4)/3.3,(v-.3*s)/2.0)-1)*2.0*e,(Math.hypot((u+2.6)/2.3,v/1.6)-1)*1.6*e);for(let k=0;k<5;k++)d=Math.min(d,(Math.hypot(u-5.3+.42*Math.abs(k-1.2)**1.3,v-s*(-1.5+k*.78))-(.62-.05*k))*e)});return d};
// arena que se amontona contra cada pie: ahí rompe la espuma
const PIES=GIG.flatMap(o=>(o.i===2?[[1,0,9.5]]:[[-7,3.7,2.6],[-10.5,3.8,2.8],[9.4,-3.7,2.8]]).map(([x,z,r])=>{const p=ap(o.A,[x,0,z]);return[p[0],p[2],r]}));
export const suelo=(x,z,y)=>{if(x>80&&x<205&&z>205&&z<280){const h=huella(x,z);if(x<140&&h<2.2){const f=y-1.15*ss(1.6,-.3,h)+.32*ss(.2,1,h)*ss(2.2,1.1,h);return y>.1?Math.max(f,Math.min(y,.16)):y}if(h<.8)return y-1.5*ss(.8,-.5,h)}
 if(y<-.35)for(const[a,b,r]of PIES){const d=Math.hypot(x-a,z-b);if(d<r+4)y=Math.max(y,y+(-.35-y)*ss(r+4,r+.4,d))}return y};
export const hierba=(x,z,g)=>x>150&&x<205&&z>205&&z<268&&huella(x,z)<.3?-1:g;

// LA ARENA, más cálida y clara. El color lo pone loma7.js; aquí va el cambio que hay que hacerle: [lo que dice, lo que debe decir]
export const ARENA=[
 ["c=mix(c,vec3(.60,.45,.29),smoothstep(6.,1.5,w.y)*smoothstep(.5,.8,Ny));","float aR=smoothstep(5.,2.4,w.y)*smoothstep(.74,.93,Ny);c=mix(c,vec3(.60,.45,.29),smoothstep(6.,1.5,w.y)*smoothstep(.5,.8,Ny)*(1.-aR));c=mix(c,vec3(.88,.66,.43),aR);"],
 ["o=c*(cCie*(.45+.55*N.y)+cReb*(1.-N.y)*1.3+cSol*so*max(dot(N,L)*.92+.08,0.)*mix(.86,1.25,smoothstep(.55,.85,Ny))","o=c*(cCie*(.45+.55*N.y)*mix(vec3(1.),vec3(1.50,1.12,.84),aR)+cReb*(1.-N.y)*1.3+cReb*aR*.55+cSol*so*max(dot(N,L)*.92+.08,0.)*mix(.86,1.25,smoothstep(.55,.85,Ny))"]];
export const arena=e=>{let n=0;e.traverse(o=>{for(const m of[].concat(o.material||[])){let f=m.fragmentShader;if(!f||!f.includes(ARENA[0][0]))continue;for(const[a,b]of ARENA){if(!f.includes(a))console.log('ERROR arena: no encaja',a.slice(0,40));f=f.replace(a,b)}m.fragmentShader=f;m.needsUpdate=true;n++}});return n};
// solo en el taller de fotos: se aplica sola al terminar de montar la escena
if(typeof window!=='undefined'&&/idea=gigante_uno/.test(location.search)){let v;Object.defineProperty(window,'listo',{configurable:true,get:()=>v,set(x){if(x&&!v)console.log('arena',arena(window.M.e));v=x}})}
