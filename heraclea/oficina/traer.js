// Trabajar sin Claude: a quién espera cada tarea, desde cuándo y qué puede hacer él, y cómo ve aquí lo que le entregue otra IA sin que nadie lo junte.
// La frase se copia y se pega en la IA. Lo que ella le da (vídeo o foto) se elige del aparato y se guarda en esta misma página, que es privada (`assets`), o se lee en directo de VER.md si el entorno permite abrir GitHub. Lo de cada tarea va en `tablero/entregas`: {id:{dicho, ver, video, cuando, bien, notas:[{cuando,texto}]}}.
import {conectaVoz,fmtSeg} from './voz.js';import {borrador} from './reparto.js';
const NOM={claude:'Claude',codex:'ChatGPT',antigravity:'Antigravity'},el=(n,t,c)=>{const e=document.createElement(n);if(t)e.textContent=t;if(c)e.className=c;return e},bot=(t,f,c)=>{const b=el('button',t,c);b.onclick=f;return b},TOPE=32*1024*1024;
const car=i=>i==='codex'?'chatgpt':i,num=x=>x.id.split('-').pop(),coma=n=>String(Math.round(n*10)/10).replace('.',',');
/** lo entregado puede ser un archivo de la página o uno que ha puesto él */
export const dire=(v,obras)=>/^(\/_blob\/|blob:|https:\/\/|http:\/\/)/.test(v||'')?v:obras+v;
export const enlace=x=>x.enlace||(x.rama?`https://github.com/alvariitoSW/${x.priv?'heraclea-privado':'Bot-travian'}/blob/${x.rama}/entregas/${car(x.ia)}-${num(x)}/VER.md`:'');
/** dirección en bruto de entregas/<ia>-<num>/ en la rama pública, o '' si es privada o no tiene rama */
export const rawBase=(x,raiz=globalThis.__VER_RAW||'https://raw.githubusercontent.com/alvariitoSW/Bot-travian')=>!x?.rama||x.priv?'':`${raiz.replace(/\/$/,'')}/${x.rama}/entregas/${car(x.ia)}-${num(x)}/`;
const aRaw=(u,base,raiz)=>{if(!u)return'';const m=/^https:\/\/github\.com\/alvariitoSW\/Bot-travian\/raw\/(.+)$/i.exec(u.trim());if(m)return `${raiz.replace(/\/$/,'')}/${m[1]}`;if(/^https?:\/\//i.test(u))return u;return base+u.replace(/^\.?\//,'')};
/** saca del VER.md las dos frases (qué cambió y qué falla), las fotos y los vídeos */
export function parseaVer(md,base='',raiz=globalThis.__VER_RAW||'https://raw.githubusercontent.com/alvariitoSW/Bot-travian'){
 const fotos=[],videos=[],par=[];let tit='',act='';
 const cierra=()=>{const t=act.trim();if(t)par.push(t);act=''};
 for(const raw of String(md||'').split(/\r?\n/)){
  const l=raw.trim();
  if(!l){cierra();continue}
  if(l.startsWith('#')){cierra();if(!tit)tit=l.replace(/^#+\s*/,'').trim();continue}
  const im=[...l.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)];
  if(im.length){cierra();for(const m of im)fotos.push({alt:m[1]||'Entrega',url:aRaw(m[2],base,raiz)});continue}
  const vi=[...l.matchAll(/\[([^\]]*)\]\(([^)\s]+\.(?:mp4|webm)(?:\?[^)\s]*)?)\)/gi)];
  if(vi.length){cierra();for(const m of vi)videos.push({alt:m[1]||'Vídeo',url:aRaw(m[2],base,raiz)});continue}
  if(/^[-*]\s+/.test(l)){const u=l.match(/(https?:\/\/\S+\.(?:mp4|webm))/i);if(u){cierra();videos.push({alt:'Vídeo',url:aRaw(u[1],base,raiz)});continue}}
  act=act?act+' '+l:l;
 }
 cierra();
 return{titulo:tit,cambio:par[0]||'',flojo:par[1]||'',fotos,videos};
}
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
const abre='Abre en GitHub alvariitoSW/heraclea-privado, rama main, y lee AGENTS.md y relevos/LEEME.md.',dame='Al acabar, dame aquí mismo el vídeo o las fotos para descargarlos (vídeo de menos de 30 MB) y dime en tres frases, en español llano, qué has hecho y qué falla.';
const notaMarca=mc=>mc?`[${[mc.seg!=null?`segundo ${coma(mc.seg)}`:'',mc.x!=null?`punto ${Math.round(mc.x*100)}%×${Math.round(mc.y*100)}%`:''].filter(Boolean).join(' · ')}] `:'';
/** lo que se le pega a cada IA */
export const FRASE={
 haz:x=>`${abre} Haz la tarea relevos/${car(x.ia)}/${num(x)}.md, «${x.titulo}». Solo esa. Si ya la tienes empezada o entregada, dímelo y no la repitas. Entrégala en la rama que dice, con su nota y su entregas/${car(x.ia)}-${num(x)}/VER.md. ${dame}`,
 como:x=>`¿Cómo va la tarea relevos/${car(x.ia)}/${num(x)}.md de alvariitoSW/heraclea-privado, «${x.titulo}»? Si está a medias, termínala. Si algo te frena, dime qué es y qué puedo hacer yo. ${dame}`,
 revisa:x=>`${abre} Revisa la entrega de ${NOM[x.ia]} de la tarea relevos/${car(x.ia)}/${num(x)}.md, «${x.titulo}»${x.rama?`, en la rama ${x.rama} de alvariitoSW/${x.priv?'heraclea-privado':'Bot-travian'}`:''}. No la cambies. Ábrela y míralo de verdad. Dime en español llano: si cumple lo que pedía, qué falla y una nota del 1 al 10. Deja lo mismo en relevos/${car(x.ia)}/${num(x)}-revision.md, en una rama tuya.`,
 vuelta:(x,t,mc=null)=>`${abre} Sigue con la tarea relevos/${car(x.ia)}/${num(x)}.md, «${x.titulo}», en tu misma rama. He visto lo que me diste y digo: «${notaMarca(mc)}${t}». Arregla eso y no toques lo demás. ${dame}`,
 pedido:(ia,t,m)=>`¿Cómo va el pedido de HERACLEA «${t}», referencia ${m.id}? Pedía: «${m.texto.slice(0,600)}». Si no lo has empezado, empiézalo; si está a medias, termínalo. Sigue AGENTS.md y relevos/LEEME.md de alvariitoSW/heraclea-privado. ${dame}`};
export async function copia(t,avisa,bien){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=el('textarea');a.value=t;a.style.cssText='position:fixed;top:0;opacity:0';document.body.append(a);a.focus();a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}avisa(ok?bien:'No se ha copiado solo. Mantén pulsado el texto y cópialo.');return ok}
export function traer({avisa,obras,turno:TU,hace,pinta}){let AS=null,DO=null,db=null,E={};const borr=new Map(),vistas=new Map(),falla=new Map(),vivos=new Map(),marcas=new Map(),cortOn=new Set();
 for(const[n,f]of[['assets',v=>AS=v],['downloads',v=>DO=v]])window.claude?.use?.(n).then(v=>{f(v);if(v)pinta()}).catch(()=>{});
 const pon=async(id,x)=>{const antes=E;E={...E,[id]:{...E[id],...x}};pinta();if(!db)return;try{await db.doc('tablero/entregas').set(E)}catch{E=antes;pinta();avisa('No se ha podido guardar. Prueba otra vez.')}};
 /** lee VER.md en directo desde la rama pública; si el sandbox bloquea GitHub, avisa limpio y queda el enlace */
 const cargaVivo=async x=>{const base=rawBase(x);if(!base)return;vivos.set(x.id,{est:'cargando'});pinta();
  try{const r=await fetch(base+'VER.md',{cache:'no-store'});if(r.status===404){vivos.set(x.id,{est:'404',msg:'Todavía no ha subido VER.md a esa rama.'});pinta();return}if(!r.ok)throw new Error('HTTP '+r.status);const d=parseaVer(await r.text(),base);vivos.set(x.id,{est:'ok',d});pinta()}
  catch{vivos.set(x.id,{est:'bloqueo',msg:'Este visor no deja leer GitHub directo; ábrelo en el enlace de abajo o súbelo aquí.'});pinta()}};
 /** elegir un vídeo o una foto del aparato: cb({ver,video}) */
 const elige=(texto,cb)=>{if(!AS)return null;const l=el('label',texto,'bot'),i=el('input');i.type='file';i.accept='video/mp4,video/webm,video/quicktime,image/*';i.onchange=async()=>{const f=i.files?.[0];i.value='';if(!f)return;if(!/^(video|image)\//.test(f.type))return avisa('Aquí solo entran vídeos y fotos. Si te ha dado un ZIP, pídele el vídeo suelto.');if(f.size>TOPE)return avisa(`Ese archivo pesa ${Math.round(f.size/1048576)} MB y caben 32. Pídele uno más pequeño.`);l.firstChild.textContent='Subiendo…';l.classList.add('sub');try{const r=await AS.upload(f);await cb({ver:r.url,video:f.type.startsWith('video/')})}catch(e){avisa(e?.message?'No se ha podido subir: '+e.message:'No se ha podido subir. Prueba otra vez.')}finally{l.firstChild.textContent=texto;l.classList.remove('sub')}};l.append(i);return l};
 /** el texto que se copia queda a la vista si el aparato no deja copiar */
 const pasa=(k,ia,texto,tras,c='si')=>[bot(`Copiar para ${NOM[ia]}`,async()=>{const ok=await copia(texto,avisa,`Copiado. Pégalo en ${NOM[ia]}.`);falla[ok?'delete':'set'](k,texto);if(ok)tras?.();pinta()},c),falla.has(k)&&(()=>{const t=el('textarea','','cop');t.readOnly=true;t.value=falla.get(k);t.setAttribute('aria-label','Texto para '+NOM[ia]);return t})()];
 const medio=(k,v,video)=>{const id=k+v;if(!vistas.has(id)){let m;if(video){m=el('video');m.controls=m.playsInline=m.muted=true;m.preload='metadata'}else{m=new Image();m.alt='Lo que ha entregado'}m.src=dire(v,obras);m.className='tra';vistas.set(id,m)}return vistas.get(id)};
 /** envuelve una foto o vídeo para poder tocar un punto o marcar un segundo */
 const tocable=(id,m,video,fi=0)=>{const box=el('div','','trm'),mc=marcas.get(id);box.append(m);
  if(!video){m.style.cursor='crosshair';m.onclick=ev=>{const r=m.getBoundingClientRect();if(!r.width||!r.height)return;marcas.set(id,{...(marcas.get(id)||{}),fi,x:Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(ev.clientY-r.top)/r.height))});pinta()}}
  if(!video&&mc?.x!=null&&(mc.fi??0)===fi){const p=el('span','','pin');p.style.left=(mc.x*100).toFixed(1)+'%';p.style.top=(mc.y*100).toFixed(1)+'%';box.append(p)}
  return box};
 const voces=new Map();
 /** caja de retoque con voz, marca de segundo/punto y envío al buzón */
 const retoque=(x,e,vidEl)=>{const N=NOM[x.ia],out=el('div','','retb'),mc=marcas.get(x.id);
  voces.get(x.id)?.destruye?.();
  const bar=el('div','','cmpv');
  const bVoz=el('button','Hablar','bot voz-btn'),ind=el('small','','voz-ind');bVoz.hidden=true;ind.hidden=true;
  if(vidEl){bar.append(bot('Marcar segundo',()=>{vidEl.pause();marcas.set(x.id,{...(marcas.get(x.id)||{}),seg:Math.round((vidEl.currentTime||0)*10)/10});avisa(`Marcado el segundo ${coma(vidEl.currentTime||0)}.`);pinta()}))}
  bar.append(bVoz,ind);
  if(mc&&(mc.seg!=null||mc.x!=null)){const ch=el('span',notaMarca(mc).trim(),'mchip');bar.append(ch,bot('Quitar marca',()=>{marcas.delete(x.id);pinta()}))}
  bar.hidden=!vidEl&&!(mc&&(mc.seg!=null||mc.x!=null));
  const w=el('div','','cmpc'),a=el('textarea');a.rows=2;a.value=borr.get(x.id)||'';a.placeholder='¿Qué le falta?';a.setAttribute('aria-label','Qué le falta');a.onkeydown=z=>z.stopPropagation();
  const armaTxt=()=>{const t=a.value.trim();return t?`${notaMarca(marcas.get(x.id))}${t}`:''};
  const g=bot(`Copiar para ${N}`,async()=>{const t=a.value.trim();if(!t)return;const f=FRASE.vuelta(x,t,marcas.get(x.id));if(!await copia(f,avisa,`Copiado. Pégalo en ${N}.`)){falla.set('v'+x.id,f)}borr.delete(x.id);marcas.delete(x.id);pon(x.id,{notas:[...(e.notas||[]),{cuando:new Date().toISOString(),texto:armaTxt()}],ver:'',dicho:new Date().toISOString(),a:x.ia})},'si');
  g.disabled=!a.value.trim();
  const bz=el('a','Al buzón','bot');bz.target='_blank';bz.rel='noopener noreferrer';bz.referrerPolicy='no-referrer';
  const ponBz=()=>{const t=armaTxt(),u=t?borrador({v:1,ref:'ret-'+x.id.replace(/[^a-z0-9_-]/gi,''),mesa:'retoque',texto:`Retoque de ${x.id} (${x.titulo}): ${t}`,antigravity:!TU.pausada('antigravity'),...(marcas.get(x.id)?.seg!=null?{segundo:marcas.get(x.id).seg}:{})},'alvariitoSW/heraclea-privado'):null;bz.hidden=!u;if(u)bz.href=u};
  a.oninput=()=>{borr.set(x.id,a.value);g.disabled=!a.value.trim();ponBz()};
  ponBz();
  const vz=conectaVoz({boton:null,campo:a,indicador:ind,getVideo:()=>vidEl||null,maxSeg:30,alCambio:()=>{borr.set(x.id,a.value);g.disabled=!a.value.trim();ponBz()},alAviso:avisa,alEstado:(o,t)=>{bVoz.textContent=o?t:'Hablar';bVoz.setAttribute('aria-pressed',o);bVoz.classList.toggle('voz-on',o)}});
  voces.set(x.id,vz);
  vz.prepara().then(m=>{if(m!=='claude'&&(window.claude||m!=='speech'))return;bVoz.hidden=false;bar.hidden=false;bVoz.onclick=()=>vz.activo?vz.para():vz.empieza()});
  w.append(a,g);
  const acc=el('div','','bp');
  acc.append(bot('Así está bien',()=>{marcas.delete(x.id);pon(x.id,{bien:new Date().toISOString(),ver:'',antes:e.ver||'',notas:[...(e.notas||[]),{cuando:new Date().toISOString(),texto:'Así está bien.'}]})},'si'),bz);
  out.append(bar,w,acc);
  return out};
 const revisor=x=>TU.despiertas().find(i=>i!==x.ia&&i!=='claude')||'';
 /** de una tarea: a quién espera, desde cuándo y qué puede hacer él. ant: la que va delante */
 function espera(x,ant){const s=el('div','','esp'),e=E[x.id]||{},N=NOM[x.ia],t=x.cuando?', '+hace(x.cuando):'',dor=TU.pausada(x.ia),B=el('div','','bp'),P=el('p','','quie');let k='',nota='';
  if(x.estado==='puesto'&&!x.falta)return null;
  const pide=!e.ver&&(x.estado==='nota'||x.estado==='puesto');if(pide&&e.nota){P.textContent=`Le pusiste un ${e.nota.n}${e.nota.texto?`: «${e.nota.texto}»`:''}.`;s.append(P,bot('Cambiar la nota',()=>pon(x.id,{nota:null})));return s}
  if(e.bien&&!e.ver){P.textContent=`Aprobado por ti ${hace(e.bien)}.`;s.append(P,bot('Volver a revisarlo',()=>pon(x.id,{bien:''})));return s}
  if(e.ver)P.textContent=`Te espera a ti: es lo que pusiste ${hace(e.cuando)}.`;
  else if(x.estado==='nota'||x.estado==='frase'||x.estado==='puesto')P.textContent=`Te espera a ti: ponle nota.`;
  else if(x.estado==='entregado'){const r=revisor(x);if(TU.pausada('claude')){P.textContent=`Espera a Claude, que está en pausa ${TU.hasta('claude')}.`+(r?` Mientras, puede mirarlo ${NOM[r]}.`:'');if(r)B.append(...pasa(x.id,r,FRASE.revisa(x),()=>pon(x.id,{dicho:new Date().toISOString(),a:r})).filter(Boolean))}else P.textContent=`Espera a que Claude lo compruebe${t}. Tú no tienes que hacer nada.`}
  else if(dor)P.textContent=`Espera a ${N}, en pausa ${TU.hasta(x.ia)}. Si no quieres esperar, pasa su cola a quien reparte.`;
  else if(x.estado==='cola'){P.textContent=ant?`Espera su turno. Delante va «${ant.titulo}».`:`Espera a que ${N} la empiece${t}.`;nota=ant?'':`Si no arranca sola, copia esto y pégaselo a ${N}.`;k='haz'}
  else{P.textContent=`La tiene ${N}${t}.`;nota='Si tarda, pregúntale.';k='como'}
  if(x.rama&&x.estado!=='entregado'&&!e.ver)nota+=(nota?' ':'')+'Al mirar en GitHub, si sale «404» es que aún no ha entregado.';
  if(e.dicho&&!e.ver)P.textContent+=` Se lo pasaste a ${NOM[e.a||x.ia]} ${hace(e.dicho)}.`;s.append(P);if(pide){const g=el('div','','not'),z=borr.get('n'+x.id)||{},t=el('textarea'),en=bot('Guardar la nota',()=>{const w=borr.get('n'+x.id);borr.delete('n'+x.id);pon(x.id,{nota:{n:w.n,texto:(w.t||'').trim().slice(0,1500),cuando:new Date().toISOString()}});avisa(`Guardado: un ${w.n}.`)},'si');for(let i=1;i<=10;i++){const b=bot(String(i),()=>{borr.set('n'+x.id,{...borr.get('n'+x.id),n:i});g.querySelectorAll('button').forEach((k,j)=>k.setAttribute('aria-pressed',j===i-1));en.disabled=false});b.setAttribute('aria-pressed',z.n===i);b.setAttribute('aria-label',`Un ${i}`);g.append(b)}g.setAttribute('role','group');g.setAttribute('aria-label','Tu nota');t.rows=2;t.value=z.t||'';t.placeholder='¿Qué le falta? Si quieres';t.setAttribute('aria-label','Qué le falta');t.oninput=()=>borr.set('n'+x.id,{...borr.get('n'+x.id),t:t.value});t.onkeydown=k=>k.stopPropagation();en.disabled=!z.n;const w=el('div','','cmpc');w.append(t,en);s.append(g,w)}if(nota)s.append(el('p',nota,'pis2'));
  let vidEl=null;
  if(e.ver){const m=medio(x.id,e.ver,e.video);if(e.video)vidEl=m;s.append(tocable(x.id,m,e.video))}
  else{const v=vivos.get(x.id);if(v?.est==='cargando')s.append(el('p','Cargando entrega desde GitHub…','pis2'));else if(v?.est==='404'||v?.est==='bloqueo')s.append(el('p',v.msg,'pis2'));else if(v?.est==='ok'){const d=v.d,bv=el('div','','verv');if(d.cambio)bv.append(el('p',d.cambio,'vok'));if(d.flojo)bv.append(el('p','Queda flojo: '+d.flojo,'vfl'));if(d.videos.length){const m=medio('vv-'+x.id,d.videos[0].url,true);vidEl=m;bv.append(tocable(x.id,m,true))}if(d.fotos.length>=2){const on=cortOn.has(x.id);bv.append(bot(on?'Ver fotos sueltas':'Cortinilla antes / ahora',()=>{cortOn[on?'delete':'add'](x.id);pinta()}));if(on)bv.append(cortinilla(d.fotos[0].url,d.fotos[1].url,d.fotos[0].alt||'Antes',d.fotos[1].alt||'Ahora'));else d.fotos.slice(0,3).forEach((f,fi)=>{const im=new Image();im.src=f.url;im.alt=f.alt;im.className='tra';bv.append(tocable(x.id,im,false,fi))})}else if(d.fotos.length===1){const im=new Image();im.src=d.fotos[0].url;im.alt=d.fotos[0].alt;im.className='tra';bv.append(tocable(x.id,im,false,0))}s.append(bv)}}
  if(k&&!e.ver&&x.ia!=='claude')B.append(...pasa(x.id,x.ia,FRASE[k](x),()=>pon(x.id,{dicho:new Date().toISOString(),a:x.ia}),ant?'':'si').filter(Boolean));
  const u=enlace(x);if(u&&x.ia!=='claude'){const a=el('a',x.estado==='entregado'?'Ver lo entregado':'Mirar si ya está','bot');a.href=u;a.target='_blank';a.rel='noopener';B.append(a)}
  if(!e.ver&&rawBase(x)&&x.ia!=='claude'){const v=vivos.get(x.id);B.append(bot(v?.est==='ok'?'Actualizar':'Ver aquí',()=>cargaVivo(x),x.estado==='entregado'&&!v?'si':''))}
  if(x.ia!=='claude'&&x.estado!=='nota'){const l=elige(e.ver?'Poner otro':'Poner aquí lo que me ha dado',r=>pon(x.id,{...r,cuando:new Date().toISOString()}));if(l)B.append(l)}s.append(B);
  if(e.ver||vivos.get(x.id)?.est==='ok')s.append(retoque(x,e,vidEl));
  if(falla.has('v'+x.id)){const t=el('textarea','','cop');t.readOnly=true;t.value=falla.get('v'+x.id);s.append(t)}
  if(e.notas?.length)s.append(el('p',`Dijiste: «${e.notas.at(-1).texto}»`,'pis2'));return s}
 /** de un pedido suyo que ya tiene otra IA */
 function pedido(m,s,titulo,camina,lamina){const B=[],N=NOM[s.ia];if(s.n<1||s.n>4)return B;
  if(!s.sinfrase&&s.n>1&&s.n<4&&s.ia&&s.ia!=='claude'&&!TU.pausada(s.ia))B.push(...pasa('p'+m.id,s.ia,FRASE.pedido(s.ia,titulo,m),null,'').filter(Boolean));
  if(DO&&(m.foto||m.fallos?.length||m.ejemplo))B.push(bot('Guardar la foto señalada',async()=>{try{const u=await lamina(m);if(!u)return;await DO.save({filename:'lo-que-senale.jpg',data:await(await fetch(u)).blob()});avisa('Guardada. Adjúntala al pegar el pedido.')}catch(e){if(e?.code!=='declined')avisa('No se ha podido guardar la foto.')}}));
  if(s.n>1){const l=elige('Poner aquí lo que me ha dado',r=>{const ya=new Date().toISOString();camina(m,{...(m.camino||{}),mano:true,paso:5,ia:s.ia,ver:r.ver,video:r.video,segs:null,texto:`Es lo que te ha dado ${N||'la IA'}. Compáralo y di.`,desde:ya,pasos:[...(m.camino?.pasos||[]),{cuando:ya,texto:'Pusiste aquí lo que te había dado.'}]})});if(l)B.push(l)}return B}
 return{espera,pedido,cargaVivo,enchufa:b=>{db=b},llega:d=>{E=d||{};pinta()},de:id=>E[id],cuantas:L=>L.filter(x=>E[x.id]?.ver).length}}
