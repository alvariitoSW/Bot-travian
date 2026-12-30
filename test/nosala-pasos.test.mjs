// Los pasos y el aliento: cada suelo suena a lo suyo, agachado se oye menos, los sonidos que se piden existen y ningún capítulo deja al soldado con el cuerpo viejo. En Node, sin sonido.
import fs from 'node:fs';import * as T from '../nosala/terreno.js';import * as I from '../nosala/isla.js';import * as C from '../nosala/cala.js';import {suelo,fuerza} from '../nosala/pasos.js';import {RUIDO} from '../nosala/ciego.js';
let mal=0;const vale=(si,t)=>{console.log((si?'bien ':'MAL  ')+t);if(!si)mal++},lee=p=>fs.readFileSync(new URL('../nosala/'+p,import.meta.url),'utf8');
const S=JSON.parse(lee('datos/pasos.json')).s,peso=fs.statSync(new URL('../nosala/datos/pasos.bin',import.meta.url)).size;
// todo suelo que puede salir tiene sonido, en la loma y en la cala
const usa=new Set();for(const cala of[false,true]){T.pon?.(cala?C.crudo:I.crudo);const L=cala?C:I,v=new Set();for(let x=-60;x<80;x+=1.7)for(let z=-60;z<60;z+=1.7){if(L.borde&&L.borde(x,z)<2)continue;const[a,b]=suelo(cala,x,z,{});v.add(a);if(b)v.add(b)}for(const s of v)usa.add(s);vale(v.size>=4,`${cala?'la cala':'la loma'} tiene ${v.size} suelos: ${[...v].join(', ')}`)}
for(const s of['agua','barro','madera','arena-mojada'])usa.add(s);
const falta=[...usa].filter(s=>!S['p_'+s]);vale(!falta.length,`todos los suelos tienen grabación${falta.length?' (faltan '+falta+')':''}`);
const pocas=Object.entries(S).filter(([,g])=>g.m.length<6).map(([k])=>k);vale(!pocas.length,`y al menos seis pisadas distintas cada uno${pocas.length?' (pocas en '+pocas+')':''}`);vale(peso<400e3,`caben en ${(peso/1000)|0} KB`);
const f=[fuerza(0,true,true),fuerza(.9,true),fuerza(1.4),fuerza(3.1),fuerza(5.2)];vale(f.every((q,i)=>!i||q>f[i-1]),`tumbado, agachado, andando, corriendo y esprintando suenan cada vez más (${f.map(q=>q.toFixed(2)).join(' · ')})`);
vale(RUIDO.agach<RUIDO.anda&&RUIDO.anda<RUIDO.corre&&RUIDO.corre<RUIDO.esprinta,'y el Ciego lo oye en ese mismo orden');
// el soldado, vestido en todos los sitios donde nace. juego.js y rincon.js son la prueba vieja de la etapa 1: van con el cuerpo de entonces
for(const a of fs.readdirSync(new URL('../nosala/',import.meta.url)).filter(a=>a.endsWith('.js')&&!/^(juego|rincon|objetos|ropa|motor|despierta)\.js$/.test(a)&&/\.soldado\(\)/.test(lee(a))))vale(/\.viste\(/.test(lee(a)),`${a}: el soldado sale vestido`);
process.exit(mal?1:0);
