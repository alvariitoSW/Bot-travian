import * as T from 'three';
import {abre} from '../datos.js';

// lee recibe rutas relativas a nosala/. El índice y ambos niveles viajan juntos.
export async function pieza(lee,nombre,movil){
 const b=await lee('lab/datos/nuevo-'+nombre+'.bin');
 const n=new DataView(b).getUint32(0,true);
 const niveles=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
 const ind=niveles[movil?1:0];
 const datos=await abre(async f=>f.endsWith('.json')?
  new TextEncoder().encode(JSON.stringify(ind)).buffer:b.slice(4+n),nombre);
 const g=datos.geo('ropa');
 for(const [,i,c] of ind.grupos)g.addGroup(i,c,0);
 return g;
}

export async function peloNuevo(M,so,lee,movil=M.movil){
 const {tx}=so.nuevo, g=await pieza(lee,'pelo',movil);
 const mat=M.piel.conPiel(new T.MeshStandardMaterial({
  vertexColors:true,roughness:.83,side:T.DoubleSide
 }),'rizos',tx,{});
 const m=new T.Mesh(g,mat);
 m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
 m.customDepthMaterial=M.piel.fondo(tx);
 so.o.add(m);
 return {m,quita(){
  m.removeFromParent();g.dispose();mat.dispose();m.customDepthMaterial.dispose();
 }};
}
