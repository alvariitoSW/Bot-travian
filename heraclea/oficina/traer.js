// Trabajar sin Claude: a quién espera cada tarea, desde cuándo y qué puede hacer él, y cómo ve aquí lo que le entregue otra IA sin que nadie lo junte.
// La frase se copia y se pega en la IA. Lo que ella le da (vídeo o foto) se elige del aparato y se guarda en esta misma página, que es privada (`assets`). Lo de cada tarea va en `tablero/entregas`: {id:{dicho, ver, video, cuando, notas:[{cuando,texto}]}}.
import {conectaVoz} from './voz.js';import {botonGrande,deVideo} from './grande.js';
const coma=n=>String(Math.round(n*10)/10).replace('.',',');
const NOM={claude:'Claude',codex:'ChatGPT',antigravity:'Antigravity'},el=(n,t,c)=>{const e=document.createElement(n);if(t)e.textContent=t;if(c)e.className=c;return e},bot=(t,f,c)=>{const b=el('button',t,c);b.onclick=f;return b},TOPE=32*1024*1024;
const car=i=>i==='codex'?'chatgpt':i,num=x=>x.id.split('-').pop();
/** lo entregado puede ser un archivo de la página o uno que ha puesto él */
export const dire=(v,obras)=>/^(\/_blob\/|blob:|https:\/\/)/.test(v||'')?v:obras+v;
const abre='Abre en GitHub alvariitoSW/heraclea-privado, rama main, y lee AGENTS.md y relevos/LEEME.md.',dame='Al acabar, dame aquí mismo el vídeo o las fotos para descargarlos (vídeo de menos de 30 MB) y dime en tres frases, en español llano, qué has hecho y qué falla.';
/** lo que se le pega a cada IA */
export const FRASE={
 haz:x=>`${abre} Haz la tarea relevos/${car(x.ia)}/${num(x)}.md, «${x.titulo}». Solo esa. Si ya la tienes empezada o entregada, dímelo y no la repitas. Entrégala en la rama que dice, con su nota y su entregas/${car(x.ia)}-${num(x)}/VER.md. ${dame}`,
 como:x=>`¿Cómo va la tarea relevos/${car(x.ia)}/${num(x)}.md de alvariitoSW/heraclea-privado, «${x.titulo}»? Si está a medias, termínala. Si algo te frena, dime qué es y qué puedo hacer yo. ${dame}`,
 revisa:x=>`${abre} Revisa la entrega de ${NOM[x.ia]} de la tarea relevos/${car(x.ia)}/${num(x)}.md, «${x.titulo}»${x.rama?`, en la rama ${x.rama} de alvariitoSW/${x.priv?'heraclea-privado':'Bot-travian'}`:''}. No la cambies. Ábrela y míralo de verdad. Dime en español llano: si cumple lo que pedía, qué falla y una nota del 1 al 10. Deja lo mismo en relevos/${car(x.ia)}/${num(x)}-revision.md, en una rama tuya.`,
 vuelta:(x,t)=>`${abre} Sigue con la tarea relevos/${car(x.ia)}/${num(x)}.md, «${x.titulo}», en tu misma rama. He visto lo que me diste y digo: «${t}». Arregla eso y no toques lo demás. ${dame}`,
 pedido:(ia,t,m)=>`¿Cómo va el pedido de HERACLEA «${t}», referencia ${m.id}? Pedía: «${m.texto.slice(0,600)}». Si no lo has empezado, empiézalo; si está a medias, termínalo. Sigue AGENTS.md y relevos/LEEME.md de alvariitoSW/heraclea-privado. ${dame}`};
/** cortinilla deslizable antes / después para dos imágenes */
export function cortinilla(urlA,urlB,altA='Antes',altB='Ahora'){
 const w=el('div','','cort'),ca=el('div','','cortb'),iB=new Image(),iA=new Image(),r=el('input');
 iB.src=urlB;iB.alt=altB;iB.className='cort-b';iA.src=urlA;iA.alt=altA;iA.className='cort-a';
 const lin=el('i','','cort-l'),etA=el('span',altA,'cort-ea'),etB=el('span',altB,'cort-eb');
 r.type='range';r.min='0';r.max='100';r.value='50';r.className='cort-r';r.setAttribute('aria-label',`Comparar ${altA} y ${altB}`);
 const pon=v=>{w.style.setProperty('--p',v+'%')};pon(50);
 r.oninput=()=>pon(r.value);
 ca.append(iB,iA,lin,etA,etB,r);w.append(ca);return w;
}
const notaMarca=mc=>mc&&(mc.seg!=null||mc.x!=null)?`[${[mc.seg!=null?`segundo ${coma(mc.seg)}`:'',mc.x!=null?`punto ${Math.round(mc.x*100)}%×${Math.round(mc.y*100)}%`:''].filter(Boolean).join(' · ')}] `:'';
export async function copia(t,avisa,bien){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=el('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';document.body.append(a);a.focus();a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}avisa(ok?bien:'No se ha copiado solo. Mantén pulsado el texto y cópialo.');return ok}
export function traer({avisa,obras,turno:TU,hace,pinta}){let AS=null,DO=null,db=null,E={};const abiertos=new Set(),borr=new Map(),vistas=new Map(),falla=new Map();
 for(const[n,f]of[['assets',v=>AS=v],['downloads',v=>DO=v]])window.claude?.use?.(n).then(v=>{f(v);if(v)pinta()}).catch(()=>{});
 const pon=async(id,x)=>{const antes=E;E={...E,[id]:{...E[id],...x}};pinta();if(!db)return;try{await db.doc('tablero/entregas').set(E)}catch{E=antes;pinta();avisa('No se ha podido guardar. Prueba otra vez.')}};
 /** elegir un vídeo o una foto del aparato: cb({ver,video}) */
 const elige=(texto,cb)=>{if(!AS)return null;const l=el('label',texto,'bot'),i=el('input');i.type='file';i.accept='video/mp4,video/webm,video/quicktime,image/*';i.onchange=async()=>{const f=i.files?.[0];i.value='';if(!f)return;if(!/^(video|image)\//.test(f.type))return avisa('Aquí solo entran vídeos y fotos. Si te ha dado un ZIP, pídele el vídeo suelto.');if(f.size>TOPE)return avisa(`Ese archivo pesa ${Math.round(f.size/1048576)} MB y caben 32. Pídele uno más pequeño.`);l.firstChild.textContent='Subiendo…';l.classList.add('sub');try{const r=await AS.upload(f);await cb({ver:r.url,video:f.type.startsWith('video/')})}catch(e){avisa(e?.message?'No se ha podido subir: '+e.message:'No se ha podido subir. Prueba otra vez.')}finally{l.firstChild.textContent=texto;l.classList.remove('sub')}};l.append(i);return l};
 /** el texto que se copia queda a la vista si el aparato no deja copiar */
 const pasa=(k,ia,texto,tras,c='si')=>[bot(`Copiar para ${NOM[ia]}`,async()=>{const ok=await copia(texto,avisa,`Copiado. Pégalo en ${NOM[ia]}.`);falla[ok?'delete':'set'](k,texto);if(ok)tras?.();pinta()},c),falla.has(k)&&(()=>{const t=el('textarea','','cop');t.readOnly=true;t.value=falla.get(k);t.setAttribute('aria-label','Texto para '+NOM[ia]);return t})()];
 const medio=(k,v,video)=>{const id=k+v;if(!vistas.has(id)){let m;if(video){m=el('video');m.controls=m.playsInline=m.muted=true;m.preload='metadata'}else{m=new Image();m.alt='Lo que ha entregado'}m.src=dire(v,obras);m.className='tra';vistas.set(id,m)}return vistas.get(id)};
 const revisor=x=>TU.despiertas().find(i=>i!==x.ia&&i!=='claude')||'';
 /** de una tarea: a quién espera, desde cuándo y qué puede hacer él. ant: la que va delante */
 function espera(x,ant){const s=el('div','','esp'),e=E[x.id]||{},N=NOM[x.ia],t=x.cuando?', '+hace(x.cuando):'',dor=TU.pausada(x.ia),B=el('div','','bp'),P=el('p','','quie');let k='',nota='';
  if(x.estado==='puesto'&&!x.falta)return null;
  const pide=!e.ver&&(x.estado==='nota'||x.estado==='puesto');if(pide&&e.nota){P.textContent=`Le pusiste un ${e.nota.n}${e.nota.texto?`: «${e.nota.texto}»`:''}.`;s.append(P,bot('Cambiar la nota',()=>pon(x.id,{nota:null})));return s}
  if(e.ver)P.textContent=`Te espera a ti: es lo que pusiste ${hace(e.cuando)}.`;
  else if(x.estado==='nota'||x.estado==='frase'||x.estado==='puesto')P.textContent=`Te espera a ti: ponle nota.`;
  else if(x.estado==='entregado'){const r=revisor(x);if(TU.pausada('claude')){P.textContent=`Espera a Claude, que está en pausa ${TU.hasta('claude')}.`+(r?` Mientras, puede mirarlo ${NOM[r]}.`:'');if(r)B.append(...pasa(x.id,r,FRASE.revisa(x),()=>pon(x.id,{dicho:new Date().toISOString(),a:r})).filter(Boolean))}else P.textContent=`Espera a que Claude lo compruebe${t}. Tú no tienes que hacer nada.`}
  else if(dor)P.textContent=`Espera a ${N}, en pausa ${TU.hasta(x.ia)}. Si no quieres esperar, pasa su cola a quien reparte.`;
  else if(x.estado==='cola'){P.textContent=ant?`Espera su turno. Delante va «${ant.titulo}».`:`Espera a que ${N} la empiece${t}.`;nota=ant?'':`Si no arranca sola, copia esto y pégaselo a ${N}.`;k='haz'}
  else{P.textContent=`La tiene ${N}${t}.`;nota='Si tarda, pregúntale.';k='como'}
  if(e.dicho&&!e.ver)P.textContent+=` Se lo pasaste a ${NOM[e.a||x.ia]} ${hace(e.dicho)}.`;s.append(P);if(pide){const g=el('div','','not'),z=borr.get('n'+x.id)||{},t=el('textarea'),en=bot('Guardar la nota',()=>{const w=borr.get('n'+x.id);borr.delete('n'+x.id);pon(x.id,{nota:{n:w.n,texto:(w.t||'').trim().slice(0,1500),cuando:new Date().toISOString()}});avisa(`Guardado: un ${w.n}.`)},'si');for(let i=1;i<=10;i++){const b=bot(String(i),()=>{borr.set('n'+x.id,{...borr.get('n'+x.id),n:i});g.querySelectorAll('button').forEach((k,j)=>k.setAttribute('aria-pressed',j===i-1));en.disabled=false});b.setAttribute('aria-pressed',z.n===i);b.setAttribute('aria-label',`Un ${i}`);g.append(b)}g.setAttribute('role','group');g.setAttribute('aria-label','Tu nota');t.rows=2;t.value=z.t||'';t.placeholder='¿Qué le falta? Si quieres';t.setAttribute('aria-label','Qué le falta');t.oninput=()=>borr.set('n'+x.id,{...borr.get('n'+x.id),t:t.value});t.onkeydown=k=>k.stopPropagation();en.disabled=!z.n;const w=el('div','','cmpc');w.append(t,en);s.append(g,w)}if(nota)s.append(el('p',nota,'pis2'));
  if(e.ver){const m=medio(x.id,e.ver,e.video);s.append(m,botonGrande(()=>e.video?deVideo(m):{fuentes:[{u:m.src}]}))}
  if(k&&!e.ver&&x.ia!=='claude')B.append(...pasa(x.id,x.ia,FRASE[k](x),()=>pon(x.id,{dicho:new Date().toISOString(),a:x.ia}),ant?'':'si').filter(Boolean));
  if(x.ia!=='claude'&&x.estado!=='nota'){const l=elige(e.ver?'Poner otro':'Poner aquí lo que me ha dado',r=>pon(x.id,{...r,cuando:new Date().toISOString()}));if(l)B.append(l)}s.append(B);
  if(e.ver){const w=el('div','','cmpc'),a=el('textarea');a.rows=2;a.value=borr.get(x.id)||'';a.placeholder='¿Qué le falta?';a.setAttribute('aria-label','Qué le falta');a.onkeydown=z=>z.stopPropagation();const g=bot(`Copiar para ${N}`,async()=>{const t=a.value.trim();if(!t)return;const f=FRASE.vuelta(x,t);if(!await copia(f,avisa,`Copiado. Pégalo en ${N}.`)){falla.set('v'+x.id,f)}borr.delete(x.id);pon(x.id,{notas:[...(e.notas||[]),{cuando:new Date().toISOString(),texto:t}],ver:'',dicho:new Date().toISOString(),a:x.ia})},'si');g.disabled=!a.value.trim();a.oninput=()=>{borr.set(x.id,a.value);g.disabled=!a.value.trim()};w.append(a,g);s.append(w,bot('Así está bien',()=>pon(x.id,{bien:new Date().toISOString(),ver:'',antes:e.ver,notas:[...(e.notas||[]),{cuando:new Date().toISOString(),texto:'Así está bien.'}]})))}
  if(falla.has('v'+x.id)){const t=el('textarea','','cop');t.readOnly=true;t.value=falla.get('v'+x.id);s.append(t)}
  if(e.notas?.length)s.append(el('p',`Dijiste: «${e.notas.at(-1).texto}»`,'pis2'));return s}
 /** ¿ya ha dicho algo de esta entrega? Si entregan otra después, vuelve a esperarle */
 const visto=x=>{const e=E[x.id];return!!e&&[e.bien,e.vuelta,e.nota?.cuando].some(f=>f&&f>(x.cuando||''))};
 /** qué tal está lo entregado, al pie de su informe: bien, o qué cambiar (escrito o hablado, con un punto de la foto o un segundo del vídeo). La chincheta, el segundo y la voz son de Antigravity */
 let oye=null;const calla=()=>{oye?.destruye?.();oye=null};
 function juicio(x,{marca,video,cierra,bien,cambia}){calla();const s=el('section','','jui'),e=E[x.id]||{},N=NOM[x.ia],b=(t,f,c)=>{const k=bot(t,f,c);k.type='button';return k};
  if(visto(x)&&!e.otra){s.append(el('p',e.vuelta&&!(e.bien>e.vuelta)?`Le pediste un cambio: «${e.notas?.at(-1)?.texto||''}»`:e.bien?'Dijiste que está bien.':`Le pusiste un ${e.nota.n}.`),b('Decir otra cosa',()=>{e.otra=true;s.replaceWith(juicio(x,{marca,video,cierra,bien,cambia}))}));return s}
  const bar=el('div','','cmpv'),voz=b('Hablar',()=>oye?.activo?oye.para():oye?.empieza()),ind=el('small','','voz-ind'),chip=el('span','','mchip'),qu=b('Quitar la marca',()=>{marca.seg=marca.x=null;marca.pinta?.();pon_()}),a=el('textarea'),pide=b(`Pedir este cambio a ${N}`,async()=>{const t=a.value.trim();if(!t)return;pide.disabled=true;calla();borr.delete('j'+x.id);const ya=new Date().toISOString();await cambia(notaMarca(marca)+t,{...marca});pon(x.id,{vuelta:ya,bien:'',notas:[...(e.notas||[]),{cuando:ya,texto:t.slice(0,1500)}]});cierra()});
  voz.hidden=ind.hidden=true;const pon_=()=>{const t=notaMarca(marca).trim();chip.textContent=t.slice(1,-1);chip.hidden=qu.hidden=!t};marca.avisa=pon_;
  if(video)bar.append(b('Marcar este segundo',()=>{const v=video();if(!v)return;v.pause();marca.seg=Math.round((v.currentTime||0)*10)/10;pon_()}));bar.append(voz,ind,chip,qu);
  a.rows=2;a.value=borr.get('j'+x.id)||'';a.placeholder='¿Qué le falta? Puedes tocar la foto de ahora para señalarlo';a.setAttribute('aria-label','Qué le falta');a.oninput=()=>{borr.set('j'+x.id,a.value);pide.disabled=!a.value.trim()};a.oninput();pon_();
  const f=el('div','','bp');f.append(b('Así está bien',()=>{calla();const ya=new Date().toISOString();pon(x.id,{bien:ya,notas:[...(e.notas||[]),{cuando:ya,texto:'Así está bien.'}]});bien();avisa('Guardado: está bien.');cierra()},'si'),pide);
  oye=conectaVoz({boton:null,campo:a,indicador:ind,getVideo:()=>video?.()||null,maxSeg:30,alCambio:()=>a.oninput(),alAviso:avisa,alEstado:(o,t)=>{voz.textContent=o?t:'Hablar';voz.setAttribute('aria-pressed',o)}});const v=oye;v.prepara().then(m=>{if(v===oye&&(m==='claude'||!window.claude&&m==='speech'))voz.hidden=false});
  s.append(el('h3','¿Está bien así?'),a,bar,f);return s}
 /** de un pedido suyo que ya tiene otra IA */
 function pedido(m,s,titulo,camina,lamina){const B=[],N=NOM[s.ia];if(s.n<2||s.n>4)return B;
  if(!s.sinfrase&&s.n>1&&s.n<4&&s.ia&&s.ia!=='claude'&&!TU.pausada(s.ia))B.push(...pasa('p'+m.id,s.ia,FRASE.pedido(s.ia,titulo,m),null,'').filter(Boolean));
  if(DO&&(m.foto||m.fallos?.length||m.ejemplo))B.push(bot('Guardar la foto señalada',async()=>{try{const u=await lamina(m);if(!u)return;await DO.save({filename:'lo-que-senale.jpg',data:await(await fetch(u)).blob()});avisa('Guardada. Adjúntala al pegar el pedido.')}catch(e){if(e?.code!=='declined')avisa('No se ha podido guardar la foto.')}}));
  if(s.n>1){const l=elige('Poner aquí lo que me ha dado',r=>{const ya=new Date().toISOString();camina(m,{...(m.camino||{}),mano:true,paso:5,ia:s.ia,ver:r.ver,video:r.video,segs:null,texto:`Es lo que te ha dado ${N||'la IA'}. Compáralo y di.`,desde:ya,pasos:[...(m.camino?.pasos||[]),{cuando:ya,texto:'Pusiste aquí lo que te había dado.'}]})});if(l)B.push(l)}return B}
 return{espera,pedido,juicio,visto,calla,marcaBien:x=>{const ya=new Date().toISOString(),e=E[x.id]||{};return pon(x.id,{bien:ya,notas:[...(e.notas||[]),{cuando:ya,texto:'Así está bien.'}]})},enchufa:b=>{db=b},llega:d=>{E=d||{};pinta()},de:id=>E[id],cuantas:L=>L.filter(x=>E[x.id]?.ver).length}}
