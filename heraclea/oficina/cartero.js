// El vigía: al tocar «Mandar», avisa a Claude para que le pase el pedido a quien toca. Sin horario y sin copiar nada. Si no puede salir, el pedido queda guardado con quien él ha elegido. Nunca se abre GitHub.
// Usa el conector de Claude de quien mira; la primera vez Claude le pide permiso. Qué tarea se avisa está en `tablero/vigia` {id}. Solo viaja el nombre del pedido, nunca lo que dice.
const S='Claude Code Remote',POR={consent_required:'Falta tu permiso: toca otra vez y acéptalo.',server_not_connected:'Aquí no está conectado Claude Code.'};
export function cartero({pausada=()=>false,mueve=()=>{},privado=()=>false,reparte=()=>'claude',NOM,avisa=()=>{},cambia=()=>{}}){let id='',mcp=null,roto='';
 (async()=>{try{mcp=await window.claude?.use?.('mcp')||null}catch{}cambia()})();
 /* con Claude en pausa también sale: solo hace de cartero, y la ficha se lo dice antes de tocar */const hay=()=>!!(id&&mcp);
 /** para quién es, si no lo ha dicho en la ficha */
 const para=m=>privado(m)||m.decision?'claude':[m.elegido,...(m.para||[]),reparte()].find(i=>NOM[i]&&!pausada(i))||'claude';
 const espera=m=>m.camino?.paso===1&&!!m.camino.avisado,viejo=m=>espera(m)&&Date.now()-Date.parse(m.camino.avisado)>18e5;
 const manda=async(m,ia=para(m))=>{if(espera(m)&&!viejo(m)&&m.camino.ia===ia)return false;const ya=new Date().toISOString(),de=m.camino||{},guarda=t=>{mueve(m,{...de,relevo:'',mano:true,paso:1,ia,avisado:'',texto:`${t} Queda guardado para ${NOM[ia]}.`,desde:ya});avisa(`Guardado para ${NOM[ia]}. ${t}`);cambia()};if(!hay()){guarda('Ahora no puede salir solo. Escribe «mira mis pedidos» en el chat del proyecto.');return false}const c={...de,relevo:'',mano:true,paso:1,ia,avisado:ya,desde:ya,texto:`Va hacia ${NOM[ia]}. En unos minutos estará en su cola.`,pasos:[...(de.pasos||[]),{cuando:ya,texto:`Lo mandaste a ${NOM[ia]}.`}]};mueve(m,c);
  try{await mcp.callTool(S,'fire_trigger',{trigger_id:id,text:'Pedido '+m.id});roto='';avisa(`Mandado a ${NOM[ia]}.`)}catch(e){roto=POR[e?.code]||'No ha podido salir. Toca otra vez, o escribe «mira mis pedidos» en el chat del proyecto.';guarda(roto)}cambia();return!roto};
 /** que alguien mire en GitHub qué ha hecho cada IA y lo ponga aquí */const mira=async()=>{try{await mcp.callTool(S,'fire_trigger',{trigger_id:id,text:'Estado'});avisa('Voy a mirarlo. En unos minutos sale aquí.');return true}catch(e){avisa(POR[e?.code]||'No ha podido salir. Prueba otra vez.');return false}};
 return{mira,hay,va:()=>hay()&&!roto,roto:()=>roto,manda,para,espera,viejo,llega:d=>{id=/^trig_\w+$/.test(d?.id||'')?d.id:'';cambia()}}}
