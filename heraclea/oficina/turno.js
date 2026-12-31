// Quién reparte hoy y qué IA está en pausa. Se guarda en `tablero/turno`: {reparte, pausa:{ia:'sin'|fecha en que vuelve}, cuando}. Con Claude en pausa, la página no le pregunta nada: lo que se manda va derecho a quien reparte.
const NOM={claude:'Claude',codex:'ChatGPT',antigravity:'Antigravity'},IAS=['claude','codex','antigravity'],el=(n,t,c)=>{const e=document.createElement(n);if(t)e.textContent=t;if(c)e.className=c;return e},bot=(t,f,c)=>{const b=el('button',t,c);b.onclick=f;return b};
export function turno({cambia=()=>{},renueva=()=>({}),avisa=()=>{}}){let T={reparte:'claude',pausa:{}},bd=null,abierto=false,para='';
 const pausada=i=>{const p=T.pausa?.[i];return p==='sin'||!!p&&Date.parse(p)>Date.now()},despiertas=()=>IAS.filter(i=>!pausada(i)),reparte=()=>!pausada(T.reparte)?T.reparte:['codex','antigravity','claude'].find(i=>!pausada(i))||'';
 const dia=f=>new Date(f).toLocaleString('es-ES',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),hasta=i=>T.pausa?.[i]==='sin'?'hasta que tú digas':'hasta el '+dia(T.pausa[i]);
 const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' y '+a.at(-1),frase=()=>{const q=reparte(),p=IAS.filter(pausada);return(q?`Reparte ${NOM[q]}.`:'Las tres están en pausa: lo que mandes espera.')+(p.length&&q?' '+p.map(i=>`${NOM[i]}, en pausa ${hasta(i)}.`).join(' '):'')};
 const pon=async x=>{const antes=T;T={...T,...x,cuando:new Date().toISOString()};para='';cambia();if(!bd)return avisa('No se ha podido guardar: aquí no hay memoria.');try{await bd.doc('tablero/turno').set(T)}catch{T=antes;cambia();avisa('No se ha podido guardar el cambio. Prueba otra vez.')}};
 const duerme=(i,f)=>pon({pausa:{...T.pausa,[i]:f}}),despierta=i=>{const p={...T.pausa};delete p[i];pon({pausa:p})};
 /** el cuadro de arriba de «Tus pedidos» */
 const cuadro=(extra,elige)=>{const s=el('section','','tur'),c=el('div','','tuc');if(elige){/* tú dices quién lo hace en cada pedido: aquí solo se ve cómo trabaja cada una y cuál descansa */c.append(el('p','En cada pedido eliges tú quién lo hace. Esa IA lo hace entero.'),bot(abierto?'Listo':'Las tres IA',()=>{abierto=!abierto;para='';cambia()}));s.append(c);if(!abierto)return s;return tres(s)}c.append(el('p',frase()),bot(abierto?'Listo':'Cambiar',()=>{abierto=!abierto;para='';cambia()}));s.append(c);if(!abierto){if(extra)s.append(extra);return s}
  s.append(el('h3','¿Quién reparte?'),el('p','Recoge lo que mandas y se lo da a las demás.','tun'));const f=el('div','','tub');for(const i of IAS){const b=bot(NOM[i],()=>pon({reparte:i}));b.disabled=pausada(i);b.setAttribute('aria-pressed',reparte()===i);f.append(b)}s.append(f,el('h3','¿Cuál descansa?'));
  return tres(s)};const tres=s=>{for(const i of IAS){const l=el('div','','tul'),z=pausada(i),t=el('div');t.append(el('b',NOM[i]),el('small',coge(i)));l.append(t,z?bot('Despertar',()=>despierta(i)):bot('Pausar',()=>{para=para===i?'':i;cambia()}));s.append(l);if(para!==i||z)continue;
   const g=el('div','','tub'),r=renueva()?.[i],h=n=>new Date(Date.now()+n*36e5).toISOString();if(r&&Date.parse(r)>Date.now())g.append(bot('Hasta el '+dia(r),()=>duerme(i,r)));g.append(bot('5 horas',()=>duerme(i,h(5))),bot('Un día',()=>duerme(i,h(24))),bot('Una semana',()=>duerme(i,h(168))),bot('Hasta que yo la despierte',()=>duerme(i,'sin')));s.append(el('p',`¿Hasta cuándo descansa ${NOM[i]}?`,'tun'),g)}
  {const p=el('p','Antigravity mira su cola sola solo si pusiste su automatización. Pausarla aquí no la para allí: ','tun'),k=el('a','cambia «ENCENDIDA» por «PAUSA» en su papel');{const b=bot(T.solas?.antigravity?'Antigravity ya no mira sola':'Antigravity ya mira su cola sola',()=>pon({solas:{...T.solas,antigravity:!T.solas?.antigravity}}));s.append(b)}k.href='https://github.com/alvariitoSW/heraclea-privado/edit/main/relevos/ANTIGRAVITY-SOLA.md';k.target='_blank';k.rel='noopener';p.append(k,'.');s.append(p)}s.append(el('p','Lo que tenía la que descansa se queda quieto hasta que digas quién lo sigue. Lo que toca el final de la historia espera siempre a Claude.','tun'));return s};
 setInterval(cambia,3e5);
 /** cómo coge las tareas cada una. Se dice antes de mandar */
 const sola=i=>i!=='antigravity'||!!T.solas?.antigravity,coge=i=>pausada(i)?`En pausa ${hasta(i)}.`:i==='claude'?'Lo coge en cuanto lo mandas. Gasta tu uso de Claude.':sola(i)?'Mira su cola sola, cada hora.':'No empieza sola: ábrela y dile «Sigue tu cola».';
 return{sola,coge,cuadro,frase,reparte,pausada,hasta,despiertas,NOM,lista,estado:()=>T,enchufa:b=>{bd=b},llega:d=>{if(d){T={...d,reparte:IAS.includes(d.reparte)?d.reparte:'claude',pausa:d.pausa||{}};cambia()}}}}
/** el papel que se le da a quien reparte: todo lo que hace falta, en un solo texto */
export function papel({turno:t,pedidos,cola,cuando}){const q=t.reparte(),p=['claude','codex','antigravity'].filter(t.pausada),N=t.NOM,otras=t.despiertas().filter(i=>i!==q),car=i=>i==='codex'?'chatgpt':i;
 return`Hoy repartes tú, ${N[q]}, los encargos de HERACLEA (el taller del juego Nosala).
${p.length?p.map(i=>`${N[i]} está en pausa ${t.hasta(i)}: no le mandes nada.`).join('\n'):'No hay ninguna IA en pausa.'}
Puedes repartir entre: ${t.lista([q,...otras].map(i=>N[i]))}.

CÓMO SE REPARTE
1. Abre alvariitoSW/heraclea-privado, rama main, y lee AGENTS.md y relevos/LEEME.md, apartado «Cuando reparte otra IA».
2. Por cada pedido de abajo, escribe un archivo en ${[q,...otras].map(i=>`relevos/${car(i)}/`).join(' o ')}, con el siguiente número libre: qué se pide, con sus palabras, qué archivos toca, cómo se comprueba y en qué rama se entrega. Antes mira que no esté ya encargado.
3. Lo tuyo lo haces tú, de una cosa en una. Lo que hace una lo revisa otra.
4. No juntes nada con main en Bot-travian, no publiques, no pagues y no instales nada sin su sí.
5. Al acabar, dile en tres líneas y en español llano a quién le has dado cada cosa.

PEDIDOS (${pedidos.length})
${pedidos.map(({m,titulo},i)=>`
${i+1}. ${titulo} · ${cuando(m.cuando)} · ref. ${m.id}
   Dice: «${m.texto}»${m.senal?.segundo!=null&&!(m.fallos?.length>1)?`\n   En el segundo ${m.senal.segundo}${m.senal.movimiento?` del movimiento ${m.senal.movimiento}`:''}${m.senal.x!=null?`, señala el punto ${Math.round(m.senal.x*(m.senal.x>1?1:100))} % a lo ancho y ${Math.round(m.senal.y*(m.senal.y>1?1:100))} % a lo alto`:''}.`:''}${m.fallos?.length>1?m.fallos.map((f,k)=>f.senal?.x!=null?`\n   Fallo ${k+1}: archivo ${f.senal.obra||''}, segundo ${f.senal.segundo??'-'}, punto ${Math.round(f.senal.x*100)} % a lo ancho y ${Math.round(f.senal.y*100)} % a lo alto.`:'').join(''):''}${m.ejemplo?'\n   Adjuntó una imagen de ejemplo. Está en su tablilla de HERACLEA: pídesela.':''}${m.camino?.vueltas?.length?`\n   YA SE HIZO UNA VEZ (${/^\/_blob/.test(m.camino.vueltas.at(-1).ver)?'el vídeo que él puso en El taller':m.camino.vueltas.at(-1).ver}). ${m.camino.texto}`:''}${m.senal?.obra&&!(m.fallos?.length>1)?`\n   Archivo que miraba: ${m.senal.obra}`:''}${m.plan?.pasos?.length?'\n   Plan: '+m.plan.pasos.map(x=>x.texto).join(' / '):''}`).join('\n')||'\nNinguno nuevo.'}
${cola.length?`
EN LA COLA DE QUIEN DESCANSA (${cola.length}). Pasa solo lo que pueda hacer otra; el resto, déjalo.
${cola.map(x=>`- ${N[x.ia]}, ${x.id}: ${x.titulo}. ${x.va}`).join('\n')}`:''}`}
