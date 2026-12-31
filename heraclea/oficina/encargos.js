// El tablón «Encargos»: qué tiene cada IA, cómo va y qué viene después. Lee encargos.json y, si la página tiene base de datos, manda lo que haya en la colección `tablero` (documento `encargos`).
const $=i=>document.getElementById(i),el=(n,t,c)=>{const e=document.createElement(n);if(t)e.textContent=t;if(c)e.className=c;return e};
const EST={cola:['En cola','#b9b3a6'],hace:['Lo está haciendo','#7fd08a'],entregado:['Entregado. Lo comprueba Claude','#9fc4ff'],puesto:['Terminado','#7fd08a'],vuelta:['Otra vuelta','#ff8d74'],nota:['Espera tu nota','#ffcf5c'],frase:['Falta que se lo digas','#ffcf5c']};
const QUIEN=[['antigravity','Antigravity'],['codex','ChatGPT'],['claude','Claude']];
/** cuando(fecha) */
export function encargos({url,obras,cuando}){let D=null;const abiertos=new Set();
 const fila=x=>{const[t,c]=EST[x.estado]||EST.cola,d=el('details'),s=el('summary'),e=el('small',x.estado==='cola'&&x.turno?(x.turno===1?'El siguiente':`En cola, el ${x.turno}.º`):t);e.style.setProperty('--e',c);s.append(el('b',x.titulo),e);d.append(s);d.open=abiertos.has(x.id);d.ontoggle=()=>abiertos[d.open?'add':'delete'](x.id);
  if(x.foto){const i=new Image();i.loading='lazy';i.alt='';i.src=obras+x.foto;d.append(i)}if(x.dijiste)d.append(el('p',`Pediste: «${x.dijiste}»`,'di'));d.append(el('p',x.va));if(x.falta)d.append(el('p',x.falta));if(x.cuando)d.append(el('p',cuando(x.cuando),'fe'));return d};
 const pinta=()=>{if(!D)return;const n=D.lista.filter(x=>x.estado==='nota'||x.estado==='frase').length;$('enb').textContent=n?`Encargos · ${n}`:'Encargos';$('enf').textContent=`Puesto al día ${cuando(D.puesto_al_dia)}. Toca uno para ver más.`;
  const G=[];if(D.cambios?.length){const s=el('section');s.append(el('h3','Lo último que ha cambiado aquí'),...D.cambios.slice(0,4).map(c=>{const p=el('p','','ult');p.append(el('b',c.quien),` · ${cuando(c.cuando)}`,el('span',c.texto));return p}));G.push(s)}for(const[i,nom]of QUIEN){const v=D.lista.filter(x=>x.ia===i);if(!v.length)continue;const s=el('section'),q=v.filter(x=>x.estado!=='puesto'),h=v.filter(x=>x.estado==='puesto');s.append(el('h3',nom),el('p',D.ias?.[i]||'','es'),...q.map(fila));if(h.length){const d=el('details','','he');d.append(el('summary',`Terminado: ${h.length}`),...h.map(fila));d.open=abiertos.has('he-'+i);d.addEventListener('toggle',e=>{if(e.target===d)abiertos[d.open?'add':'delete']('he-'+i)});s.append(d)}G.push(s)}$('eng').replaceChildren(...G)};
 const pon=d=>{if(d?.lista&&(!D||d.puesto_al_dia>=D.puesto_al_dia)){D=d;$('enb').hidden=false;pinta()}};
 fetch(url,{cache:'no-store'}).then(r=>r.json()).then(pon).catch(()=>{});
 window.claude?.use?.('db').then(b=>b?.collection('tablero').onSnapshot(s=>{for(const d of s.docs)if(d.id==='encargos')pon(d.data())},()=>{})).catch(()=>{});
 $('enb').onclick=()=>{pinta();$('enc').hidden=false};$('enx').onclick=()=>{$('enc').hidden=true};
 return{cierra(){if($('enc').hidden)return false;$('enc').hidden=true;return true}}}
