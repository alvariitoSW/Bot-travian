// El sonido de El taller: un fondo por sitio, pasos y gaviotas. Empieza con el primer toque y se calla con un botón que se recuerda. Los archivos los dice son/son.json; si falta uno, ese sitio suena a plaza lejana. Y la voz del propio aparato, solo si es de España.
const $=i=>document.getElementById(i),L='taller-sonido';
const guarda=v=>{try{localStorage.setItem(L,v)}catch{}},lee=()=>{try{return localStorage.getItem(L)}catch{return null}};
/** cierra un sonido sobre sí mismo: el final se funde con el principio, para que al repetirse no se note */
export function cierra(A,b,s=1){const n=Math.min(Math.floor(b.sampleRate*s),b.length>>2),t=b.length-n,o=A.createBuffer(b.numberOfChannels,t,b.sampleRate);for(let c=0;c<b.numberOfChannels;c++){const e=b.getChannelData(c),d=o.getChannelData(c);d.set(e.subarray(0,t));for(let i=0;i<n;i++){const k=i/n*Math.PI/2;d[i]=e[i]*Math.sin(k)+e[t+i]*Math.cos(k)}}return o}
export async function suena({url}){const D=await fetch(url+'son.json').then(r=>r.ok?r.json():null).catch(()=>null),bo=$('son');if(!D?.plaza)return{pon(){},paso(){},calla(){}};
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return{pon(){},paso(){},calla(){}};let A=null,G=null,on=lee()!=='no',sitio='',bajo=1,xa=0,za=0,ha=0,gav=0,ult=-1;const B=new Map(),F={};
 const rot=()=>{bo.hidden=false;bo.setAttribute('aria-pressed',on);bo.setAttribute('aria-label',on?'Quitar el sonido':'Poner el sonido')};
 const trae=f=>{if(!B.has(f))B.set(f,fetch(url+f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>A.decodeAudioData(b)).catch(()=>null));return B.get(f)};
 const nivel=()=>{if(G)G.gain.setTargetAtTime(on?bajo:0,A.currentTime,.25)};
 /** qué se oye en cada sitio: su fondo y, si estás dentro, la plaza de lejos y sin agudos */
 const mezcla=()=>{const s=sitio==='vista'||sitio==='fuera'?'plaza':sitio==='entrada'?'vestibulo':sitio,m={};if(s!=='plaza'){if(D[s])m[s]=1;m.lejos=s==='vestibulo'?.34:D[s]?.10:.3}else m.plaza=1;return m};
 const pista=async k=>{if(F[k])return F[k];const de=D[k==='lejos'?'plaza':k],g=A.createGain();g.gain.value=0;F[k]={g,v:de.volumen??.5};let sal=g;if(k==='lejos'){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=650;f.connect(g);sal=f}g.connect(G);const b=await trae(de.archivo);if(b){const n=A.createBufferSource();n.buffer=de.cerrado?b:cierra(A,b);n.loop=true;n.connect(sal);n.start(0,Math.random()*n.buffer.duration)}return F[k]};
 const aplica=()=>{if(!A||!sitio)return;const m=mezcla();for(const k in m)pista(k).then(()=>{const y=mezcla();F[k].g.gain.setTargetAtTime((y[k]||0)*F[k].v,A.currentTime,.6)});for(const k in F)if(!m[k])F[k].g.gain.setTargetAtTime(0,A.currentTime,.6)};
 const suelto=async(l,v,pan,tono=1)=>{if(!A||!on||A.state!=='running'||!l?.length)return;let i=Math.floor(Math.random()*l.length);if(i===ult)i=(i+1)%l.length;ult=i;const b=await trae(l[i]);if(!b)return;const n=A.createBufferSource(),g=A.createGain(),p=A.createStereoPanner?.();n.buffer=b;n.playbackRate.value=tono;g.gain.value=v;n.connect(g);if(p){p.pan.value=pan;g.connect(p);p.connect(G)}else g.connect(G);n.start()};
 const arranca=()=>{if(!on||document.hidden)return;if(!A){A=new AC();G=A.createGain();G.gain.value=0;G.connect(A.destination);aplica()}A.resume?.().then(nivel).catch(()=>{});nivel()};
 for(const e of['pointerup','keydown'])addEventListener(e,arranca,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)A?.suspend?.();else arranca()});
 bo.onclick=()=>{on=!on;guarda(on?'si':'no');rot();if(on)arranca();else{nivel();setTimeout(()=>{if(!on)A?.suspend?.()},900)}};rot();
 return{get estado(){return{on,sitio,anda:A?.state||'sin empezar',pistas:Object.fromEntries(Object.entries(F).map(([k,f])=>[k,f.g.gain.value]))}},
  /** cada cuadro: dónde estás y por dónde vas */pon(s,x,z,dt){if(s!==sitio){sitio=s;xa=x;za=z;aplica()}if(!A)return;const d=Math.hypot(x-xa,z-za);xa=x;za=z;if(s!=='vista'&&d<.6){ha+=d;if(ha>.74){ha=0;suelto(D.pasos,D.volumen_pasos??.22,(Math.random()-.5)*.2,.94+Math.random()*.12)}}
   if((gav-=dt)<0){gav=11+Math.random()*17;if(s==='vista'||s==='fuera')suelto(D.gaviotas,(D.volumen_gaviotas??.2)*(.5+Math.random()*.5),Math.random()*1.6-.8,.95+Math.random()*.1)}},
  /** baja mientras escribes, dictas o alguien habla */calla(v){if(bajo!==v){bajo=v;nivel()}}}}

// ---------- oír a quien contesta: la voz del aparato, solo española de España ----------
let vo=null,dice=null,avisa=()=>{};const S=window.speechSynthesis;const busca=()=>{const v=(S?.getVoices?.()||[]).filter(v=>/^es[-_]ES/i.test(v.lang));vo=v.find(v=>/natural|neural|google|network/i.test(v.name))||v[0]||null;if(vo)avisa()};
if(S){busca();S.addEventListener?.('voiceschanged',busca)}
/** cambia(): al encontrar voz · habla(si): al empezar y al acabar */
export const oido={al(f){avisa=f},habla:()=>{},get hay(){return!!vo},para(){if(!S||!dice)return;dice=null;S.cancel();oido.habla(false)},
 /** el botón «Escuchar», o nada si el aparato no tiene voz de España */boton(texto){if(!vo||!texto)return null;const b=document.createElement('button');b.className='oir';const pinta=()=>{b.textContent=dice===texto?'Parar':'Escuchar'};pinta();b.onclick=()=>{if(dice===texto){oido.para();return pinta()}S.cancel();dice=texto;const u=new SpeechSynthesisUtterance(texto);u.voice=vo;u.lang='es-ES';u.rate=1;u.onend=u.onerror=()=>{if(dice===texto){dice=null;oido.habla(false)}pinta()};S.speak(u);oido.habla(true);pinta()};return b}};
