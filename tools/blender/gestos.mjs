// Dispone las matrices de los gestos reales del motor para medirlos en Blender.
import {readFileSync as leer,writeFileSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {hazMovimientos} from '../../js/gfx/movimientos.js';
import {TROPAS} from '../../js/batalla/tropas.js';
const destino=resolve(process.argv[2]||'taller');
mkdirSync(destino,{recursive:true});
const ruta=f=>new URL('../../assets/soldados/'+f,import.meta.url);
// La sarisa pertenece al simulador de campaña. Tiene agarre a dos manos
// y su propio juego de poses, distinto de la lanza corta del hoplita.
const falangita={arma:'sarisa',golpes:['estoca_alta','estoca_baja','tajo']};
for(const [nombre,t] of Object.entries({...TROPAS,falangita})){
  const j=JSON.parse(leer(ruta(nombre+'.json'))),b=leer(ruta(nombre+'.bin')),a=leer(ruta(j.anim+'.bin'));
  const idx=new (j.idx32?Uint32Array:Uint16Array)(b.buffer,b.byteOffset+j.off.idx,j.tris*3);
  const piezas={};
  let off=0;
  for(const [k,n] of Object.entries(j.piezas)){
    piezas[k]=Array.from(new Set(idx.subarray(off,off+n*3)));off+=n*3;
  }
  const pos=v=>[0,1,2].map(i=>b.readFloatLE((v*3+i)*4+j.off.pos));
  const peso=v=>[0,1,2,3].map(i=>[b[j.off.si+v*4+i],b[j.off.sw+v*4+i]/255]);
  const m=hazMovimientos({j,n:j.verts,pos,peso,piezas},new Uint16Array(a.buffer,a.byteOffset,a.length/2));
  if(!m)throw Error('Articulaciones sin resolver en '+nombre);
  const clips={};
  for(const k of new Set(t.golpes)){
    const c=m.clips[k];
    clips[k]=Array.from({length:c.n},(_,i)=>j.huesos.map(h=>m.fila(c.ini+i,h)));
  }
  const asta=t.arma==='hasta'||t.arma==='sarisa',hoja=asta?'lanza_punta':'espada_hoja';
  if(!piezas[hoja]||Boolean(m.muestra[t.golpes[0]][0][1]&1)!==asta)throw Error('Revisar el arma de '+nombre);
  console.log(nombre, j.huesos.length,hoja, Object.keys(clips),m.clips.andar);
  writeFileSync(join(destino,nombre+'.json'),JSON.stringify({hoja,clips}));
}
