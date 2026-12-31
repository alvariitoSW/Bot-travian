// El mundo contesta: el fuego encendido no se pisa y al arrimarse se afloja. Corre en Node, sin dibujar.
import fs from 'fs';import {bancoDe} from '../nosala/mov.js';import {caminante} from '../nosala/andar.js';import {usa} from '../nosala/terreno.js';import {HOGAR,tiento} from '../nosala/toca.js';
const D=new URL('../nosala/datos/',import.meta.url),lee=async f=>{const b=fs.readFileSync(new URL(f,D));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},{hypot,sin,cos,max,min,PI}=Math,DT=1/60;
let mal=0;const vale=(si,t)=>{console.log((si?'bien ':'MAL  ')+t);if(!si)mal++};usa(()=>0);const B=await bancoDe(lee,JSON.parse(fs.readFileSync(new URL('indice.json',D))).huesos,['coge','cogealto','pasa']);
const R2=v=>v.toFixed(2),mundo=L=>({ocupa:(x,z,q=.28)=>L.some(([a,b,r])=>(x-a)**2+(z-b)**2<(r+q)**2),fuera:()=>false}),nuevo=(ob,o={})=>caminante(B,ob,{x:0,z:0,g:0,armado:false,tela:false,...o});
{// contra la hoguera, desde muchos lados, andando y corriendo: nunca dentro, y nunca atascado
 let cer=9,peor=0,ve=9,lib=0;for(const corre of[false,1,2])for(let k=-4;k<=4;k++){const F=HOGAR(k*.12,4),ob=mundo([F]),s=nuevo(ob);let pasa=0;for(let i=0;i<60*9;i++){s.tiento=corre?1:tiento(s,F[0],F[1],0,1);s.paso(DT,0,1,corre,-99);const d=hypot(s.x-F[0],s.z-F[1]);cer=min(cer,d);if(!corre&&!k&&d>.9&&d<1.25)ve=min(ve,s.v);if(!corre&&s.z<1.2&&s.z>.8)lib=max(lib,s.v);if(s.z>6){pasa=i*DT;break}}peor=max(peor,pasa||99)}
 vale(cer>.74,`la hoguera encendida no se pisa: lo más cerca, el cuerpo a ${R2(cer)} m del centro (la llama llega a 0,50)`);vale(peor<8,`   y no se queda atascado contra ella: la rodea (lo que más tarda, ${R2(peor)} s en siete metros)`);
 vale(ve<lib*.85,`   andando, al arrimarse afloja: de ${R2(lib)} a ${R2(ve)} m/s`)}
{const s={x:0,z:0};vale(tiento(s,0,1,0,1)<.65&&tiento(s,0,1,0,-1)===1&&tiento(s,0,3,0,1)===1&&tiento(s,0,1,1,0)===1,'alejarse, pasar de largo o estar lejos no frena nada')}
{// de rodillas, donde se arrodilla para encenderla y para calentarse (a 1,02 m), cabe
 const ob=mundo([HOGAR(0,0)]);let n=0;for(let i=0;i<24;i++)if(ob.ocupa(sin(i/12*PI)*1.02,cos(i/12*PI)*1.02))n++;vale(!n,'arrodillado junto al fuego (a 1,02 m) cabe por todos los lados')}
if(mal){console.log(mal+' cosas mal');process.exit(1)}console.log('todo bien');
