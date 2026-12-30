// Quita lo que no se usa y guarda la malla en números pequeños: node aligera.mjs <de> <a>
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,quantize,prune,dedup} from '@gltf-transform/functions';
const[,,a,b]=process.argv,io=new NodeIO().registerExtensions(ALL_EXTENSIONS),d=await io.read(a);for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())if(p.getAttribute('COLOR_0'))for(const n of['NORMAL','TEXCOORD_0','TEXCOORD_1'])p.setAttribute(n,null);
await d.transform(prune({keepAttributes:true}),dedup(),weld(),quantize({quantizePosition:16,quantizeTexcoord:16,quantizeColor:8,quantizationVolume:'scene'}));await io.write(b,d);
