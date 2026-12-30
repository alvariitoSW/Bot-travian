// Mide un movimiento del soldado sin navegador:  node nosala/lab/mide.mjs correr [propuesta.json]
// Sin nada detrás, enseña los nombres que valen. Con una propuesta, pone lo de ahora y lo propuesto en dos columnas.
import {readFile} from 'node:fs/promises';import {JUGADAS,bancos,mide,revisa} from './jugadas.js';
const[,,id,arch]=process.argv,A=new URL('.',import.meta.url),lee=d=>async f=>{const b=await readFile(new URL(d+f,A));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
if(!JUGADAS[id]){console.log('Movimientos: '+Object.keys(JUGADAS).join(', '));process.exit(id?1:0)}
const L=lee('../datos/'),hu=JSON.parse(await readFile(new URL('../datos/indice.json',A),'utf8')).huesos,B=await bancos(L,lee('datos/'),hu);let p=null;
if(arch){try{p=revisa(JSON.parse(await readFile(arch,'utf8')));if(p.gesto!==id)throw new Error('La propuesta es de «'+p.gesto+'», no de «'+id+'».')}catch(e){console.error('Propuesta no válida: '+e.message);process.exit(1)}}
const a=mide(B,id),b=p&&mide(B,id,p);console.log(JUGADAS[id].n+(p?' · ahora | '+p.titulo:'')+'   (mínimo · media · máximo)');for(const k in a)console.log(k.padEnd(46)+a[k].join(' · ').padEnd(24)+(b?'| '+b[k].join(' · '):''));
