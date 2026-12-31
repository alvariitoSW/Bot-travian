// EL RINCÓN INDIO en su sitio de la isla (el de la Hoja de Agua). ?muestra=1: el muestrario de piezas en un llano
import * as F from './forma.js';import {crudo} from '../../../nosala-isla.js';import * as LL from '../../../lleno.js';
const q=typeof location!=='undefined'?new URLSearchParams(location.search):new Map(),MU=q.get('muestra');
export const PLANTA=[];const {ss,lp,cl}=F;
import * as C from './campo.js';
export const suelo=MU?(x,z,y)=>x>430&&x<700&&z>40&&z<260?20:y:(x,z,y)=>C.suelo(x,z,F.suelo(x,z,y));
export const hierba=MU?(x,z,g)=>.12:C.hierba;export const senda=MU?()=>99:C.senda;export const ARBOLES=[],HIEDRAS=[],RAICES=[];
if(typeof window!=='undefined'){for(let i=LL.ARBOLES.length;i--;){const a=LL.ARBOLES[i];if(MU||C.quitaArbol(a.x,a.z))LL.ARBOLES.splice(i,1)}
 const a=(q.get('an')||'572,140').split(',').map(Number);import('../../../sitio7.js').then(m=>{m.ISLA5.anillos=()=>[a[0],a[1],q.get('fino')?.35:1.0,1024,300,q.get('fino')?R=>R<40?.35:R<240?.35+(R-40)*.011:R<330?2.6:R*.026:R=>R<165?1.0:R<235?1+(R-165)*.05:R<268?4.5:R<330?2:R*.026]})}
