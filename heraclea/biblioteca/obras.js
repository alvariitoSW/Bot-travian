// Lo colgado: imágenes, vídeos y páginas de Claude, cada cosa en su marco, con su placa y sus marcas.
import * as T from 'three';import {HUECOS,ATRILES} from './sala.js';
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
export const fecha=f=>{const m=/^(\d+)-(\d+)-(\d+)T?(\d\d:\d\d)?/.exec(f||'');return m?`${+m[3]} ${MES[m[2]-1]}${m[4]?', '+m[4]:''}`:''};
export const DEP={personaje:'El soldado',isla:'La isla',lucha:'La lucha',criaturas:'Criaturas',sonido:'Sonido',historia:'Historia',trailer:'Tráiler',supervivencia:'Supervivencia',heraclea:'HERACLEA',mecanicas:'Mecánicas'};
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},tex=(c,M)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=M.aniso;return t};
export const foto=u=>new Promise((s,n)=>{const i=new Image();i.onload=()=>s(i);i.onerror=()=>n(new Error('No se ve '+u));i.src=u});
/** la imagen entera sobre un fondo oscuro, sin recortar: x, y, ancho y alto que ocupa, de 0 a 1 */
export const cabe=(iw,ih,w,h)=>{const k=Math.min(w/iw,h/ih);return{x:(1-iw*k/w)/2,y:(1-ih*k/h)/2,w:iw*k/w,h:ih*k/h}};
function placa(M,o,nueva){const[c,x]=lienzo(768,96);x.fillStyle='#16312f';x.fillRect(0,0,768,96);x.strokeStyle='#e0b465';x.lineWidth=4;x.strokeRect(5,5,758,86);x.fillStyle=nueva?'#ffdf9a':'#f4ead6';x.textAlign='center';x.textBaseline='middle';let s=40;do x.font=`600 ${s}px Georgia,serif`;while(x.measureText(o.titulo).width>724&&--s>20);x.fillText(o.titulo,384,49,730);return tex(c,M)}
/** la tapa de una página o de un libro que no trae imagen */
function tapa(o,W,A){const[c,x]=lienzo(W,A);x.fillStyle=o.libro?'#7a2a17':'#f3e6c8';x.fillRect(0,0,W,A);x.strokeStyle='#d9a94f';x.lineWidth=W*.008;x.strokeRect(W*.03,W*.03,W*.94,A-W*.06);x.lineWidth=W*.003;x.strokeRect(W*.045,W*.045,W*.91,A-W*.09);x.fillStyle=o.libro?'#ffdf9a':'#12302f';x.textAlign='center';x.textBaseline='middle';const f=Math.round(W*.078);x.font=`600 ${f}px Georgia,serif`;const L=[];let l='';for(const w of o.titulo.split(' ')){if(l&&x.measureText(l+' '+w).width>W*.8){L.push(l);l=w}else l=l?l+' '+w:w}L.push(l);L.forEach((t,i)=>x.fillText(t,W/2,A/2+(i-(L.length-1)/2)*f*1.15-W*.02));x.font=`${Math.round(W*.034)}px Georgia,serif`;x.fillText(o.libro?'Libro de consulta':'Página de Claude',W/2,A-W*.10);return c}
export function cuelga(M,obras,url,nuevas){const g=new T.Group();M.e.add(g);const L=[],pared=obras.filter(o=>o.tipo!=='pagina'),hojas=obras.filter(o=>o.tipo==='pagina'),V=new T.Vector3();
 const pon=(o,H)=>{const at=H.tipo==='atril',mat=new T.MeshBasicMaterial({color:'#2a2a28',toneMapped:false}),geo=new T.PlaneGeometry(H.w,H.h),m=new T.Mesh(geo,mat);
  if(at)m.rotation.set(-Math.atan2(.56,.44),H.g,0,'YXZ');else m.rotation.y=H.g;m.position.set(H.x,H.y,H.z);g.add(m);
  const q={o,H,m,v:null,tex:null,k:-1,cab:{x:0,y:0,w:1,h:1}};m.userData.obra=q;L.push(q);
  // pinta en el marco la foto k (-1, la portada) o el vídeo que esté puesto
  q.pinta=async k=>{const f=k>=0?o.fotos[k]:o.portada;if(!f){const t=tapa(o,1024,Math.round(1024*H.h/H.w));q.tex?.dispose();q.tex=tex(t,M);mat.map=q.tex;mat.color.set('#fff');mat.needsUpdate=true;return}const i=await foto(url(o,f));if(q.v&&!q.v.quieto)return;q.k=k;const W=H.tipo==='pantalla'?1920:at?1024:1280,A=Math.round(W*H.h/H.w),[c,x]=lienzo(W,A),b=at?{x:0,y:0,w:1,h:1}:cabe(i.width,i.height,W,A);x.fillStyle='#14201f';x.fillRect(0,0,W,A);x.imageSmoothingQuality='high';if(at){const s=Math.min(i.height,i.width*A/W);x.drawImage(i,0,0,i.width,s,0,0,W,A)}else x.drawImage(i,b.x*W,b.y*A,b.w*W,b.h*A);q.cab=b;q.tex?.dispose();q.tex=tex(c,M);mat.map=q.tex;mat.color.set('#fff');mat.needsUpdate=true};
  q.vid=v=>{q.v=v;const t=q.vt??=new T.VideoTexture(v);t.colorSpace=T.SRGBColorSpace;const b=q.cab=cabe(v.videoWidth||16,v.videoHeight||9,H.w,H.h);t.repeat.set(1/b.w,1/b.h);t.offset.set(-b.x/b.w,-b.y/b.h);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;mat.map=t;mat.color.set('#fff');mat.needsUpdate=true};
  if(!at){const an=H.tipo==='pantalla'?2.2:1.62,p=new T.Mesh(new T.PlaneGeometry(an,an/8),new T.MeshBasicMaterial({map:placa(M,o,nuevas.has(o.id)),toneMapped:false}));p.rotation.y=H.g;p.position.set(H.x+H.n[0]*.12,H.tipo==='pantalla'?H.y-H.h/2-.42:1.10,H.z+H.n[1]*.12+(H.tipo==='pantalla'?.1:0));g.add(p);p.userData.obra=q}
  if(nuevas.has(o.id)&&!at){const l=new T.Mesh(new T.OctahedronGeometry(.07),new T.MeshBasicMaterial({color:'#ffd36b',toneMapped:false}));l.position.set(H.x+H.n[0]*.16,H.y+H.h/2+.24,H.z+H.n[1]*.16);g.add(l);q.nueva=l}
  /** dónde está en el mundo el punto u,v (de 0 a 1, desde arriba a la izquierda) de lo que se ve */
  q.mundo=(u,v)=>V.set((q.cab.x+u*q.cab.w-.5)*H.w,(.5-q.cab.y-v*q.cab.h)*H.h,.03).applyMatrix4(m.matrixWorld);
  q.punto=uv=>{const u=(uv.x-q.cab.x)/q.cab.w,v=(1-uv.y-q.cab.y)/q.cab.h;return u>=0&&u<=1&&v>=0&&v<=1?{u,v}:null};m.updateMatrixWorld();return q};
 pared.slice(0,HUECOS.length).forEach((o,i)=>pon(o,HUECOS[i]));hojas.slice(0,ATRILES.length).forEach((o,i)=>pon(o,ATRILES[i]));
 // primero lo que se ve al entrar; de una en una, para que el móvil no se ahogue
 (async()=>{for(const q of L)await q.pinta(-1).catch(e=>console.warn(e.message))})();
 return{L,quita(){g.removeFromParent();g.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})}}}
