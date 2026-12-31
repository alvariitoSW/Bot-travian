// La sala del Barco en 3D (HERACLEA): misma arquitectura que oficina.js (sala.js + gente.js + cuaderno.js + mesa.js) más botón de voz de 30 s sobre el vídeo (voz.js).
import * as T from 'three';
import {crea} from '../../nosala/motor.js';
import * as LU from './sala.js';
import {pasos,persona,ang} from '../biblioteca/gente.js';
import {charla} from './mesa.js';
import {cuaderno,EST as EC} from './cuaderno.js';
import {creaMesaBarco,BARCO_IDEAS,BARCO_HITOS} from './barco-datos.js';
import {conectaVoz} from './voz.js';

const {PUESTOS,SALA,en,sala}=LU,$=i=>document.getElementById(i),cv=$('c'),B=new URL('./',document.baseURI).href,NOS=B+'nosala/datos/',movil=matchMedia('(pointer:coarse)').matches,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const lee=async f=>{const r=await fetch(NOS+f);if(!r.ok)throw new Error('Falta '+f);return r.arrayBuffer()};
const BARCO=creaMesaBarco({prefijoVideo:'barco/',prefijoCapturas:'barco/'});
const MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const cuando=f=>{const d=new Date(f),h=new Date(),z=n=>String(n).padStart(2,'0'),dia=a=>a.toDateString();const a=new Date(h);a.setDate(h.getDate()-1);return(dia(d)===dia(h)?'hoy':dia(d)===dia(a)?'ayer':`${d.getDate()} ${MES[d.getMonth()]}`)+`, ${z(d.getHours())}:${z(d.getMinutes())}`};

let CH,CUA,VOZ,M,yo,ME={},AG=[],Q=null,llegado=false,an,sonidoOn=false,vidRespaldo=null;
const C={g:Math.PI,a:.06,p:new T.Vector3(0,1.62,-9.2),m:new T.Vector3(0,1.8,-18.6),ox:0,oy:0,man:0,f:0};
let zA=0;const aviso=(t,s=6)=>{const e=$('pis');e.textContent=t;e.classList.remove('no');clearTimeout(zA);zA=setTimeout(()=>e.classList.add('no'),s*1000)};

// ---------- letreros y pantallas (misma estética que oficina.js) ----------
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=M.aniso;return t},foto=u=>new Promise((s,n)=>{const i=new Image();i.onload=()=>s(i);i.onerror=()=>n(new Error('No se ve '+u));i.src=u});
const SW=2.36,SH=1.328;

function letrero(titulo,sub,color='#3f7f9e'){
 const[c,x]=lienzo(1024,128);x.fillStyle='#12302f';x.fillRect(0,0,1024,128);x.strokeStyle='#e2b76a';x.lineWidth=6;x.strokeRect(6,6,1012,116);x.textBaseline='middle';
 x.font='600 60px Georgia,serif';const a=x.measureText(titulo).width,g=44,b=x.measureText(sub).width;let X=Math.max(30,(1024-a-b-g*2)/2);
 x.fillStyle='#ffdf9a';x.fillText(titulo,X,68);X+=a+g;x.fillStyle=color;x.beginPath();x.arc(X,66,11,0,7);x.fill();X+=g;x.fillStyle='#f8efdc';x.fillText(sub,X,68);return tex(c);
}

function pinta(q,i,banda){
 const W=1280,A=720,[c,x]=lienzo(W,A),k=Math.min(W/i.width,A/i.height),w=i.width*k,h=i.height*k;
 x.fillStyle='#0e2221';x.fillRect(0,0,W,A);
 if(w<W*.98){x.save();x.filter='blur(26px) brightness(.55)';const e=Math.max(W/i.width,A/i.height)*1.1;x.drawImage(i,(W-i.width*e)/2,(A-i.height*e)/2,i.width*e,i.height*e);x.restore()}
 x.imageSmoothingQuality='high';x.drawImage(i,(W-w)/2,(A-h)/2,w,h);
 if(banda){x.fillStyle='#12302ff2';x.fillRect(0,A-132,W,132);x.fillStyle='#ffcf5c';x.beginPath();x.arc(66,A-66,22,0,7);x.fill();x.font='600 62px "Segoe UI",system-ui,Roboto,sans-serif';x.textBaseline='middle';x.fillStyle='#f8efdc';x.fillText('Espera tu nota · 12 s',112,A-62)}
 q.tex?.dispose();q.tex=tex(c);q.mat.map=q.tex;q.mat.color.set('#fff');q.mat.needsUpdate=true;
}

async function pon(q,k,cerca){
 q.k=k;const s=++q.vez,o=q.m.medios[k],i=await foto(B+'obras/'+o.foto);if(q.vez!==s)return;
 quita(q);q.i=i;pinta(q,i,!cerca);
 if(cerca&&o.video)echa(q,o,s);
 actualizaBarraVideo(!!o.video);
}
const quita=q=>{if(q?.v)q.v.pause()};
function echa(q,o,s){
 const v=q.v??=Object.assign(document.createElement('video'),{playsInline:true,loop:true,muted:!sonidoOn,preload:'auto'}),u=B+'obras/'+o.video;
 if(v.de!==u){v.de=u;v.src=u}
 v.muted=!sonidoOn;
 const ya=()=>{if(q.vez!==s||Q!==q)return;q.vt??=Object.assign(new T.VideoTexture(v),{colorSpace:T.SRGBColorSpace});q.mat.map=q.vt;q.mat.needsUpdate=true};
 v.play().then(ya).catch(()=>{});
 if(v.readyState>1)ya();else v.onloadeddata=ya;
}

function marca(q,uv){
 const o=q.m.medios[q.k],v=o.video&&q.v?.readyState>1?q.v:null,i=v||q.i;if(!i)return;
 const w=v?v.videoWidth:i.width,h=v?v.videoHeight:i.height;if(v)v.pause();
 const k=Math.min(1280/w,720/h),x=v?uv.x:(uv.x*1280-(1280-w*k)/2)/(w*k),y=v?1-uv.y:((1-uv.y)*720-(720-h*k)/2)/(h*k);
 if(x<0||y<0||x>1||y>1)return;
 const[c,g]=lienzo(w,h);g.drawImage(i,0,0,w,h);
 const r=Math.max(w,h)*.032;for(const[a,b]of[[r*.34,'#12302f'],[r*.2,'#ffd36b']]){g.lineWidth=a;g.strokeStyle=b;g.beginPath();g.arc(x*w,y*h,r,0,7);g.stroke()}
 if(v){const t=tex(c);q.tex?.dispose();q.tex=t;q.mat.map=t;q.mat.needsUpdate=true}else pinta(q,c,false);
 const s={obra:o.foto,x:Math.round(x*1000)/1000,y:Math.round(y*1000)/1000,titulo:o.cambio?.titulo||o.pie||'',foto:c.toDataURL('image/jpeg',.8)};
 if(o.cambio)s.cambio=o.cambio.id;if(v){s.video=o.video;s.segundo=Math.round(v.currentTime*100)/100}
 CH.senala(s);
}
function reanuda(){
 const q=Q;if(!q)return;
 if(q.m?.medios?.[q.k]?.video&&q.vt){q.mat.map=q.vt;q.mat.needsUpdate=true;q.v.play().catch(()=>{})}
 else if(q.i)pinta(q,q.i,false);
}

// ---------- controles específicos del vídeo del barco + voz 30 s ----------
const videoActivo=()=>ME.barco?.v?.readyState>=2?ME.barco.v:vidRespaldo;

function actualizaBarraVideo(esVideo){
 const b=$('bv-bar');if(!b)return;
 b.hidden=!esVideo;
}

function saltaSegundo(seg){
 const v=videoActivo();if(!v)return;
 v.currentTime=seg;v.play?.().catch(()=>{});
 aviso(`Vídeo del barco en el segundo ${seg}.`,2.5);
}

function alternaSonido(){
 sonidoOn=!sonidoOn;
 const v=videoActivo();
 if(v){v.muted=!sonidoOn;if(sonidoOn)v.play?.().catch(()=>{})}
 const bs=$('bv-son');if(bs){bs.textContent=sonidoOn?'Sonido: sí':'Sonido: no';bs.setAttribute('aria-pressed',String(sonidoOn))}
}

function montaBarraBarco(){
 const bar=$('bv-bar'),hit=$('bv-hit');
 if(hit){
  hit.replaceChildren(...BARCO_HITOS.map(h=>{
   const b=document.createElement('button');b.type='button';b.textContent=h.etiqueta;b.onclick=()=>saltaSegundo(h.seg);return b;
  }));
 }
 const bs=$('bv-son');if(bs)bs.onclick=alternaSonido;
 // atajo de 1 toque desde la hoja principal: abre «Cambiar» y arranca voz 30 s directamente
 const bv=$('bv-voz');
 if(bv)bv.onclick=()=>{
  if(CH&&CH.modo!=='cam')$('cb').click();
  if(VOZ&&!VOZ.activo)VOZ.empieza();
 };
 // inyecta sugerencias específicas del barco cuando no hay sugerencias de clase en mesa.js
 const obs=new MutationObserver(()=>{
  const sug=$('sug');if(!sug||sug.hidden)return;
  if(sug.dataset.barco==='1')return;
  const hayBarco=[...sug.querySelectorAll('button')].some(b=>b.textContent===BARCO_IDEAS[0]);
  if(hayBarco)return;
  sug.dataset.barco='1';
  const frag=document.createDocumentFragment();
  for(const t of BARCO_IDEAS.slice(0,4)){
   const b=document.createElement('button');b.type='button';b.textContent=t;
   b.onclick=()=>{$('tx').value=t;$('en').click()};
   frag.append(b);
  }
  sug.prepend(frag);
 });
 obs.observe($('sug'),{childList:true,attributes:true,attributeFilter:['hidden']});
 if(bar)bar.hidden=true;
}

// ---------- guardar notas en localStorage como respaldo fuera de Claude ----------
const LLAVE_LOCAL='heraclea-barco-notas-v1';
function guardaNotaLocal(nota){
 try{
  const prev=JSON.parse(localStorage.getItem(LLAVE_LOCAL)||'[]');
  prev.unshift({...nota,cuando:new Date().toISOString()});
  localStorage.setItem(LLAVE_LOCAL,JSON.stringify(prev.slice(0,30)));
 }catch{}
}

// ---------- navegación en primera persona dentro de la sala del Barco ----------
const tu=p=>p.tabla?en(p,-.25,2.35):en(p,0,2.4);
function ve(q,ya=false){
 if(!q)return;
 if(Q===q){if(llegado)return;ya=true}else suelta();
 Q=q;llegado=false;
 const s=tu(q.p),g=Math.atan2(q.p.x-s[0],q.p.z-s[1]),l=()=>{if(Q===q)abre(q)};
 $('pis').classList.add('no');
 if(ya){yo.salta(...s,g);l()}else yo.ve(...s,{al:g,llega:l,corre:Math.hypot(s[0]-yo.x,s[1]-yo.z)>3});
}
function abre(q){
 llegado=true;
 if(q.a){
  const l=gente();CUA.de='gente';
  CUA.abre(l,l.findIndex(x=>x.id===q.a.id),true,c=>{
   const n=AG.find(x=>x.a.id===c.id);
   if(n&&n!==Q&&Q?.a){Q=n;yo.salta(...tu(n.p),n.p.g+Math.PI)}
  });
  $('ir').hidden=true;return;
 }
 const m=q.m,F=$('fi');F.style.setProperty('--k',m.color);
 $('fa').hidden=$('fs').hidden=m.medios.length<2;
 CH.abre(m);q.k=0;F.hidden=false;$('ir').hidden=true;pasa(0);
}
function pasa(d){
 const m=Q.m,n=m.medios.length,k=((d?Q.k:0)+d+n)%n;
 pon(Q,k,true).catch(e=>console.warn(e.message));
 $('qui').textContent=`${m.trabajo} · ${k+1} de ${n}`;
 CH.obra(m.medios[k]);
}
const cua=g=>{
 const a=CH?CH.cuaderno(g):g;
 if(a.mia){
  const n=(CH?.pendiente(BARCO).length||0);
  a.estado='tuya';a.hace=n?`Has pedido ${n} ${n>1?'cosas':'cosa'} sobre el barco.`:'Aquí saldrá todo lo que dictes o pidas en la sala del barco.';
 }
 return{...a,nombre:a.quien,medios:a.prueba?[a.prueba]:[]};
};
const gente=()=>BARCO.gente.map(cua);
function pide(c,p){
 $('fi').style.setProperty('--k','#3f7f9e');$('fa').hidden=$('fs').hidden=true;$('qui').textContent='';
 CH.habla(BARCO,c,p);$('fi').hidden=false;
}
function suelta(){
 if(!Q)return;const q=Q;Q=null;llegado=false;
 if(VOZ?.activo)VOZ.para();
 if(q.a){$('ir').hidden=false;C.g=Math.PI;C.a=.08;return}
 quita(q);CH.cierra();pon(q,0,false).catch(()=>{});
 $('fi').hidden=true;$('ir').hidden=false;C.man=0;C.g=yo.g;
}
function rotula(){
 $('dia').textContent='La sala del Barco';
 const b_=(t,s,k,f)=>{const b=document.createElement('button'),e=document.createElement('small');b.style.setProperty('--k',k);b.append(t,e);e.textContent=s;b.onclick=f;return b};
 $('ir').replaceChildren(
  b_('El barco','Vídeo 12 s · Dictar','#3f7f9e',()=>ve(ME.barco)),
  ...AG.map(q=>{const a=cua(q.a);return b_(a.quien,EC[a.estado]?.[0]||'',EC[a.estado]?.[1],()=>ve(q))})
 );
 for(const q of AG)tablon(q);
 CUA?.refresca(gente());
}

async function tablon(q){
 const a=cua(q.a),s=JSON.stringify([a.estado,a.desde,a.hace,a.prueba?.foto]);if(q.s===s)return;q.s=s;
 const i=a.prueba?await foto(B+'obras/'+a.prueba.foto).catch(()=>null):null;if(q.s!==s)return;
 const[c,x]=lienzo(1024,576),[t,co]=EC[a.estado]||EC.parado,S='"Segoe UI",system-ui,Roboto,sans-serif';
 x.fillStyle='#12302f';x.fillRect(0,0,1024,576);
 if(i){const w=610,h=372,k=Math.max(w/i.width,h/i.height);x.save();x.beginPath();x.rect(0,0,w,h);x.clip();x.drawImage(i,(w-i.width*k)/2,(h-i.height*k)/2,i.width*k,i.height*k);x.restore()}
 const parte=(t_,f,X,Y,W,al,n)=>{x.font=f;let l='',r=0;for(const p of t_.split(' ')){if(l&&x.measureText(l+' '+p).width>W){if(++r===n){x.fillText(l+'…',X,Y);return}x.fillText(l,X,Y);Y+=al;l=p}else l=l?l+' '+p:p}x.fillText(l,X,Y)};
 x.textBaseline='top';x.fillStyle=co;x.fillRect(610,0,414,66);x.fillStyle='#12302f';x.font='700 36px '+S;x.fillText(t,634,14);
 x.fillStyle='#ffdf9a';x.font='600 52px Georgia,serif';x.fillText(a.quien,634,96);
 x.fillStyle='#f8efdc';parte(a.oficio,'500 34px '+S,634,164,370,42,2);
 x.fillStyle='#cfd9cf';x.font='500 30px '+S;if(a.desde)x.fillText(cuando(a.desde),634,300);
 x.fillStyle='#f3e6c8';x.fillRect(0,372,1024,204);x.fillStyle='#2b2118';parte(a.hace,'500 40px '+S,34,398,956,52,3);
 if(!i){x.fillStyle='#1c4744';x.fillRect(0,0,610,372);x.fillStyle='#ffdf9a';x.font='600 110px Georgia,serif';x.textAlign='center';x.fillText('Tú',305,120);x.textAlign='left'}
 {const[k,y]=lienzo(640,220);y.fillStyle='#12302f';y.fillRect(0,0,640,220);y.strokeStyle='#c9a24b';y.lineWidth=5;y.strokeRect(9,9,622,202);y.fillStyle=co;y.beginPath();y.arc(56,78,22,0,7);y.fill();y.fillStyle='#ffdf9a';y.textBaseline='middle';let z=84;do y.font=`600 ${z}px Georgia,serif`;while(y.measureText(a.quien).width>510&&(z-=3));y.fillText(a.quien,98,82);y.fillStyle='#f8efdc';const of=a.oficio.split(',')[0];z=50;do y.font=`500 ${z}px `+S;while(y.measureText(of).width>570&&(z-=2));y.fillText(of,34,164);q.col.map?.dispose();q.col.map=tex(k);q.col.color.set('#fff');q.col.needsUpdate=true}
 q.tex?.dispose();q.tex=tex(c);q.mat.map=q.tex;q.mat.color.set('#fff');q.mat.needsUpdate=true;
}

// ---------- respaldo 2D limpio si el navegador no dibuja WebGL ----------
function abreRespaldo2D(){
 $('ll').hidden=true;
 const r=$('respaldo');if(!r)return;r.hidden=false;
 const v=$('rv-vid');vidRespaldo=v;
 v.src=B+'obras/'+BARCO.medios[0].video;v.poster=B+'obras/'+BARCO.medios[0].foto;v.muted=!sonidoOn;
 $('fi').style.setProperty('--k',BARCO.color);
 $('fa').hidden=$('fs').hidden=true;$('qui').textContent='El barco · vista directa sin 3D';
 CH.abre(BARCO);CH.obra(BARCO.medios[0]);$('fi').hidden=false;actualizaBarraVideo(true);
 const gal=$('rv-gal');
 gal.replaceChildren(...BARCO.medios.slice(1).map((m,idx)=>{
  const b=document.createElement('button');b.type='button';
  const im=new Image();im.src=B+'obras/'+m.foto;im.alt=m.pie;im.loading='lazy';
  const sp=document.createElement('span');sp.textContent=m.cambio?.titulo||`Foto ${idx+1}`;
  b.append(im,sp);
  b.onclick=()=>{CH.obra(m);aviso(m.pie,4)};
  return b;
 }));
}

// ---------- cámara y mandos (misma base que oficina.js) ----------
const D_=new T.Vector3(),N_=new T.Vector3();
function camara(dt){
 const w=innerWidth,h=innerHeight,asp=w/h,cam=M.cam,su=v=>1-Math.exp(-dt*v);let ox=0,oy=0;
 cam.fov=Q&&llegado?(asp<.8?62:asp<1.2?54:46):asp<.8?80:asp<1.2?62:54;C.f+=(cam.fov-C.f)*(C.f?su(4):1);cam.fov=C.f;
 const tg=Math.tan(cam.fov*Math.PI/360);
 if(Q&&(llegado||yo.resta<1)){
  const p=Q.p,alto=asp<1,ta=p.tabla,F=ta?0:$('fi').hidden?h*.36:$('fi').offsetHeight,an_=alto?w:w-(ta?0:($('fi').offsetWidth||380)+12),li=alto?h-F-(ta?0:62):h-20,ppm=Math.min(an_*.98/(ta?2.15:3.7),li/(ta?2.3:2.9)),d=h/(2*tg*ppm)+(ta?.1:-1.33),[x,z]=en(p,ta?.3:0,d),y=ta?1.86:2.1;
  D_.set(x,y,z);N_.set(...(ta?[en(p,.04,0)[0],1.80,en(p,.04,0)[1]]:[p.x,y,p.z]));
  C.p.lerp(D_,su(3.4));C.m.lerp(N_,su(4));if(!ta){if(alto)oy=h/2-(58+li/2);else ox=(w-an_)/2}
 }else{
  const v=yo.s.v;C.man=Math.max(0,C.man-dt);
  if(v>.3&&C.man<=0){C.g+=ang(yo.g-C.g)*su(2.6);C.a+=(.1-C.a)*su(1.5)}
  const b=v>.3?Math.sin(performance.now()*.011)*.012:0,c=Math.cos(C.a);
  D_.set(yo.x,1.62+b,yo.z);N_.set(yo.x+Math.sin(C.g)*c*3,1.62-Math.sin(C.a)*3,yo.z+Math.cos(C.g)*c*3);
  const k=C.p.distanceTo(D_)>.6?su(5):su(16);C.p.lerp(D_,k);C.m.lerp(N_,k);
 }
 C.ox+=(ox-C.ox)*su(4);C.oy+=(oy-C.oy)*su(4);cam.near=.1;cam.aspect=asp;cam.position.copy(C.p);cam.lookAt(C.m);cam.setViewOffset(w,h,C.ox,C.oy,w,h);
}

const RC=new T.Raycaster(),R2=new T.Vector2(),V=new T.Vector3();
function toca(x,y){
 R2.set(x/innerWidth*2-1,1-y/innerHeight*2);M.cam.updateMatrixWorld();RC.setFromCamera(R2,M.cam);
 const L=[ME.barco,...AG].filter(Boolean),h=RC.intersectObjects(L.map(q=>q.caja),false)[0],s=RC.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),V);
 if(h){
  const q=h.object.userData.q;
  if(q===Q&&llegado){if(q.a)return;const p=RC.intersectObject(q.pa,false)[0];if(p)marca(q,p.uv);else CH.quien();return}
  if(!s||h.distance<s.distanceTo(RC.ray.origin))return ve(q);
 }
 if(Q&&llegado||!s||Math.abs(s.x)>5||s.z<SALA.fin-.5||s.z>SALA.puerta)return;
 if(Q){yo.para();suelta()}
 yo.ve(s.x,s.z,{corre:Math.hypot(s.x-yo.x,s.z-yo.z)>4});C.man=0;an.position.set(s.x,.03,s.z);an.t=1;
}

{const D=new Map();let I=null,mov=0;
 cv.onpointerdown=e=>{D.set(e.pointerId,[e.clientX,e.clientY]);I=[e.clientX,e.clientY];mov=D.size>1?99:0;cv.focus({preventScroll:true});try{cv.setPointerCapture(e.pointerId)}catch{}};
 cv.onpointermove=e=>{const a=D.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];mov+=Math.abs(dx)+Math.abs(dy);if(D.size===1&&mov>9&&!(Q&&llegado)){C.g+=dx*.0052;C.a=cl(C.a+dy*-.003,-.7,.7);C.man=4}D.set(e.pointerId,[e.clientX,e.clientY])};
 cv.onpointerup=cv.onpointercancel=e=>{const t=e.type==='pointerup'&&D.size===1&&mov<=9;D.delete(e.pointerId);if(t&&I)toca(e.clientX,e.clientY)};
}

const TE=new Set(),DI={ArrowUp:[0,1],w:[0,1],ArrowDown:[0,-1],s:[0,-1],ArrowLeft:[1,0],a:[1,0],ArrowRight:[-1,0],d:[-1,0]},tec=e=>e.key.length===1?e.key.toLowerCase():e.key;
addEventListener('keydown',e=>{
 if(/^(TEXTAREA|INPUT|IFRAME)$/.test(e.target.tagName)){if(e.key==='Escape')e.target.blur();return}
 const k=tec(e);if(k!=='Escape'&&Q&&llegado)return;
 if(k==='Escape'){if(CUA.abierto&&$('fi').hidden)CUA.cierra();else $('vu').click();return}
 if(CUA.abierto)return;if(!DI[k]||e.ctrlKey||e.metaKey||e.altKey)return;
 e.preventDefault();if(Q){yo.para();suelta()}TE.add(k);
});
addEventListener('keyup',e=>TE.delete(tec(e)));addEventListener('blur',()=>TE.clear());

function mandos(dt){
 if(!TE.size){yo.manda=null;return}
 let x=0,z=0;for(const k of TE){x+=DI[k][0];z+=DI[k][1]}
 C.man=.6;C.g+=Math.sign(x)*(z?1.5:2.1)*dt;if(!z){yo.manda=[0,0,0];return}
 const g=C.g+(z<0?Math.PI:0);
 for(const r of[0,.3,-.3,.6,-.6,.9,-.9,1.2,-1.2]){const a=Math.sin(g+r),b=Math.cos(g+r);if(!LU.ocupa(yo.x+a*.28,yo.z+b*.28,.16)){yo.manda=[a,b,1];return}}
 yo.manda=[0,0,0];
}

$('vu').onclick=()=>{if(CUA.abierto){CH.cierra();$('fi').hidden=true;CUA.vuelve();return}yo.para();suelta()};
$('fa').onclick=()=>pasa(-1);$('fs').onclick=()=>pasa(1);
new ResizeObserver(()=>document.body.style.setProperty('--fh',$('fi').offsetHeight+'px')).observe($('fi'));

// ---------- montar ----------
let ni=1,su_=0,nu=0;
const mide=dt=>{su_+=dt;if(++nu<50)return;const m=su_/nu;su_=nu=0;if(m>.03&&ni>.5){ni*=.8;tam()}};
const tam=()=>{if(!M)return;const w=innerWidth,h=innerHeight,k=ni*Math.min(devicePixelRatio||1,2,Math.sqrt((movil?1.3e6:2.4e6)/(w*h)));M.mide(Math.round(w*k),Math.round(h*k))};

(async()=>{
 document.body.classList.add('sala');
 CUA=cuaderno({obras:B+'obras/',cuando,pide,pedido:c=>CH.pedido(c),encarga:Object.assign((...a)=>CH.encarga(...a),{ya:(...a)=>CH.encarga.ya(...a)}),nombre:i=>gente().find(a=>a.id===i)?.quien||i,cierra:()=>{if(Q?.a)suelta()}});
 CH=charla({datos:()=>[BARCO],alVolver:()=>{$('fi').hidden=true;CUA.vuelve()},cuando,avisa:t=>aviso(t,7),cambia:()=>rotula(),visor:'',reanuda,ir:k=>pasa(k-Q.k),sigue:()=>pasa(1)});
 montaBarraBarco();
 // botón de voz universal de 30 s (separado de #mi para no chocar con mesa.js)
 VOZ=conectaVoz({
  boton:$('voz-btn'),campo:$('tx'),indicador:$('voz-est'),
  getVideo:videoActivo,getCanvas:()=>cv,maxSeg:30,
  alCambio:()=>{$('tx').dispatchEvent(new Event('input'))},
  alAviso:t=>aviso(t,6),
  alTerminar:res=>{
   const aud=$('voz-aud');
   if(aud){
    if(res.audioUrl){
     const a=document.createElement('audio');a.controls=true;a.src=res.audioUrl;
     const l=document.createElement('a');l.download='nota-barco.webm';l.href=res.audioUrl;l.textContent='Guardar audio';
     aud.replaceChildren(a,l);aud.hidden=false;
    }else{aud.replaceChildren();aud.hidden=true}
   }
   if(res.texto){
    guardaNotaLocal({texto:res.texto,marcas:res.marcas,duracion:res.duracion,segundoInicio:res.segundoInicio,segundoFin:res.segundoFin});
    aviso(`Dictado listo (${res.duracion} s). Pulsa «Enviar» o corrige lo que quieras.`,5);
   }
  }
 });

 const barra=p=>$('ll').querySelector('i').style.width=p*100+'%';
 try{
  M=await crea({canvas:cv,lee,ancho:innerWidth,alto:innerHeight,sitio:sala(B+'piedra/',B+'datos/'),avisa:p=>barra(p*.8)});
  M.movil=movil;tam();addEventListener('resize',tam);barra(.85);
  const BA=await pasos(M,lee);
  yo=await persona(M,BA,lee,{x:0,z:-9.2,g:Math.PI,lugar:LU});yo.ver(false);

  // Pantalla grande del fondo: El barco del capitán (12 s)
  {const p=PUESTOS.claude,g=new T.Group();g.position.set(p.x,0,p.z);g.rotation.y=p.g;M.e.add(g);
   const E=1.373,mat=new T.MeshBasicMaterial({color:'#0e2221',toneMapped:false}),pa=new T.Mesh(new T.PlaneGeometry(SW,SH),mat);
   pa.position.set(0,1.98,-1.36);pa.scale.setScalar(E);
   const le=new T.Mesh(new T.PlaneGeometry(3.2,.4),new T.MeshBasicMaterial({map:letrero('El barco','ojos del capitán','#3f7f9e'),toneMapped:false}));
   le.position.set(0,3.31,-1.345);le.scale.setScalar(.88);
   const ca=new T.Mesh(new T.BoxGeometry(3.6,4.2,1.0),new T.MeshBasicMaterial({visible:false}));
   ca.position.set(0,2.1,-1.2);g.add(pa,le,ca);
   const q=ME.barco={m:BARCO,pa,p,mat,caja:ca,k:0,vez:0};ca.userData.q=q;
   pon(q,0,false).catch(e=>console.warn(e.message));
  }
  barra(.9);

  // Cartel sobre la entrada de la sala
  {const t=new T.Mesh(new T.PlaneGeometry(4.4,.44),new T.MeshBasicMaterial({map:letrero('Astillero','El barco del capitán','#3f7f9e'),toneMapped:false}));t.position.set(0,3.53,-7.7+.612);M.e.add(t)}

  // Las 6 mesas laterales con el equipo del barco
  const TI=['#2e5b73','#38517c','#8a4630','#5b6a3a','#27594c','#8a6a2c'],PE=[[1,1,1],[3.2,2.9,2.6],[1.7,1.2,.8],[.35,.35,.4],[2.4,2.3,2.2],[.6,.4,.3]];
  for(const[i,a]of BARCO.gente.entries()){
   const p={...SALA.mesas[i],tabla:true},g=new T.Group();g.position.set(p.x,0,p.z);g.rotation.y=p.g;M.e.add(g);
   const mat=new T.MeshBasicMaterial({color:'#0e2221',toneMapped:false}),pa=new T.Mesh(new T.PlaneGeometry(1.72,.968),mat);pa.position.set(0,1.86,.075);
   const le=new T.Mesh(new T.PlaneGeometry(1.86,.2325),new T.MeshBasicMaterial({map:letrero(a.quien,a.oficio,a.ia==='antigravity'?'#4f7fd6':a.ia==='codex'?'#1f9d86':'#3f7f9e'),toneMapped:false}));le.position.set(0,2.65,.127);
   const ca=new T.Mesh(new T.BoxGeometry(2.1,2.8,1.7),new T.MeshBasicMaterial({visible:false}));ca.position.set(0,1.4,.85);g.add(pa,le,ca);
   const col_=new T.MeshBasicMaterial({color:'#0e2221',toneMapped:false}),pl=new T.PlaneGeometry(1.4,.48),cg=new T.Group();
   for(const r of[0,Math.PI]){const c=new T.Mesh(pl,col_);c.rotation.y=r;c.position.z=r?-.031:.031;cg.add(c)}
   const ta=new T.Mesh(new T.BoxGeometry(1.48,.56,.05),new T.MeshBasicMaterial({color:'#4a2a17'}));cg.add(ta);
   for(const u of[-.45,.45]){const s=new T.Mesh(new T.BoxGeometry(.02,.62,.02),ta.material);s.position.set(u,.56,0);cg.add(s)}
   {const c=en(p,0,1.0);cg.position.set(c[0],3.1,c[1]);cg.rotation.y=p.x<0?.5:-.5}M.e.add(cg);
   const s=en(p,0,1.38),q={a,m:null,pa,p,mat,col:col_,caja:ca};ca.userData.q=q;
   if(!a.mia)q.o=await persona(M,BA,lee,{x:s[0],z:s[1],g:p.g+Math.PI,tinte:TI[i],pelo:PE[i],lugar:LU,silla:.46});
   AG.push(q);
  }
  barra(.95);
  an=new T.Mesh(new T.RingGeometry(.20,.27,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffd36b',transparent:true,depthWrite:false}));an.t=0;an.renderOrder=2;M.e.add(an);
  rotula();
  let t0=performance.now(),n=0;
  const cuadro=dt=>{
   mandos(dt);yo.paso(dt);n++;let j=0;
   for(const q of AG){
    const o=q.o;if(!o)continue;
    const act=cua(q.a).estado==='marcha',d=Math.hypot(yo.x-q.p.x,yo.z-q.p.z),mira=Q===q&&llegado||!Q&&d<1.9;
    o.mira(mira?(llegado&&Q===q?{x:M.cam.position.x,z:M.cam.position.z}:yo):null);
    o.ocupado=!mira&&act;o.dt=(o.dt||0)+dt;if(!movil||Q===q||(n+j++)%2){o.paso(o.dt);o.dt=0}
   }
   an.t=Math.max(0,an.t-dt*1.4);an.visible=an.t>0;an.material.opacity=an.t;an.scale.setScalar(1.3-an.t*.3);
   camara(dt);M.dibuja(dt,{x:yo.x,y:0,z:yo.z});
  };
  const B_=window.BARCO_SALA={M,yo,ME,AG,CH,CUA,VOZ,BARCO,ve,pasa,cuadro,listo:true,para:false};
  barra(1);$('ll').hidden=true;
  aviso('Toca «El barco» al fondo para ver los 12 segundos y dictar tus mejoras en 30 s.',7);
  requestAnimationFrame(function f(t){const dt=Math.min(.05,Math.max(.001,(t-t0)/1000));t0=t;if(!B_.para){cuadro(dt);mide(dt)}requestAnimationFrame(f)});
 }catch(e){
  console.warn('Sin 3D, abriendo vista directa del barco:',e);
  abreRespaldo2D();
 }
})();
