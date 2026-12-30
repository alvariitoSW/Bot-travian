// El obrero: otro hilo que abre los trozos de mundo mientras tú andas. Todo lo que sabe está en trozo.js.
import {abreTrozo,horizonte,deUna} from './trozo.js';
onmessage=async e=>{const m=e.data;try{if(m.que==='horizonte'){const[a,b,W,H]=deUna(horizonte(m.A,m.w,m.h,m.res));postMessage({id:m.id,r:[a,b,W,H]},[a.buffer,b.buffer]);return}
 const r=await abreTrozo(m.b,m.ciudad),t=[];for(const k in r)if(r[k])t.push(r[k].buffer);postMessage({id:m.id,r},t)}catch(x){postMessage({id:m.id,mal:String(x)})}};
