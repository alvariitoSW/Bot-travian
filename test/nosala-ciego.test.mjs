// La noche del Ciego: que las reglas que se le cuentan al jugador son verdad, y que ganar depende de jugar bien. Corre en Node, sin dibujar.
import {ciego,AGUANTE} from '../nosala/ciego.js';import {mundo,juega,BOTS} from './util/nosala-bots.mjs';
let mal=0;const vale=(si,t)=>{console.log((si?'bien ':'MAL  ')+t);if(!si)mal++},{hypot,sin,cos}=Math,HOG=[6.8,9.4],dt=1/30;
// una escena corta: el soldado en (x,z), él a d metros, y se mira si se entera
const escena=({d=12,v=0,agach=false,seg=6,cam=false,racha=false,op={}})=>{let oye=0;const n=40;for(let k=0;k<n;k++){const N=ciego({mundo,semilla:k*31+5,ini:[-6,-14],...op}),e={x:-6,z:-14,g:0,v,agach};Object.assign(N.c,{x:-6,z:-14-d,g:0});N.viento.sig=racha?0:99;let tp=0;for(let i=0;i<seg*30;i++){if(racha){N.viento.f=1;N.viento.s=e.x*mundo.VIE[0]+e.z*mundo.VIE[1]+20;N.viento.vel=0}if(v&&(tp-=dt)<=0){tp=.45;N.pisa(e.x,e.z,v,agach)}N.c.x=-6;N.c.z=-14-d;N.paso(dt,e);if(N.c.alarma>.35||N.c.hum!=='ronda')break}if(N.c.alarma>.35||N.c.hum!=='ronda')oye++}return oye/n};
const corre=escena({v:3.2}),anda=escena({v:1.4}),aga=escena({v:.8,agach:true}),quieto=escena({agach:true}),viento=escena({v:1.4,racha:true});
vale(corre>.9,`a doce metros, corriendo te oye (${(corre*100)|0} %)`);vale(quieto<.05,`quieto y agachado no te oye (${(quieto*100)|0} %)`);vale(aga<anda,`agachado te oye menos que andando (${(aga*100)|0} % y ${(anda*100)|0} %)`);vale(viento<=anda*.6||anda<.2,`con el viento encima te oye menos que sin él (${(viento*100)|0} % y ${(anda*100)|0} %)`);
{const N=ciego({mundo,semilla:3,ini:[6.8,10.8],hoguera:HOG});N.coge();vale(N.j.tea>60,'junto a la hoguera se coge fuego y dura más de un minuto');}
{const N=ciego({mundo,semilla:9,ini:[-6,-14]});N.nadie();N.paso(dt,null);const a=N.cuentas.nadie;N.nadie();N.paso(dt,null);vale(a>=0&&N.j.nadie>=1,'«Nadie» se puede contestar')}
{const c=ciego({mundo,semilla:1}),p=ciego({mundo,semilla:1,aguante:5,aire:5}),f=N=>{const e={x:4,z:14,g:0,v:3.2};let t=0;while(N.puede.correr()&&t<30){N.paso(dt,e);t+=dt}return t},a=f(c),b=f(p);vale(a>b+.8,`el que bebió corre más rato (${a.toFixed(1)} s y ${b.toFixed(1)} s)`)}
const vivo=(b,n=60)=>{let k=0,t=0;for(let s=1;s<=n;s++){const{N}=juega(BOTS[b],s*7919);if(N.fin&&N.fin!=='muere')k++;t+=N.t}return[k/n,t/n]};
const[lo]=vivo('corre a lo loco'),[an]=vivo('anda sin mirar'),[es,te]=vivo('escondite inglés'),[fu]=vivo('con antorcha');
vale(lo<.6,`correr a lo loco sale mal más veces que bien (sale vivo ${(lo*100)|0} %, tope 60)`);vale(an<.5,`andar sin mirar, también (${(an*100)|0} %, tope 50)`);vale(es>.8,`quien se para cuando él escucha, sale (${(es*100)|0} %, mínimo 80)`);vale(fu>lo&&fu>an,`la antorcha ayuda (${(fu*100)|0} %)`);vale(te>90&&te<420,`una noche buena dura ${te|0} s (entre 90 y 420)`);
process.exit(mal?1:0);
