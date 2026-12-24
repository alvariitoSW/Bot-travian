/* El precio del pan. Escenario ficticio. Las cifras son reglas de esta partida independiente. */
export const CLAVE = 'aqvila-atenas-pan-v1';
export const FLETE = 45;
import {HZ,configuracion,seleccionValida} from '../batalla/reglas.js';
export {HZ};
export const distritos = {
  agora: { n:'Ágora', i:'grano', titulo:'El pan de mañana', voz:'«Tenemos harina para tres días. Si llega el convoy, cada carro nos dará un día más».', autor:'Melita, panadera', opciones:[
    ['normal','Mantener el reparto','Tres días de pan. Conservas el tesoro.'],
    ['compra','Comprar reservas','Dos días más de pan y un voto a favor.',40],
    ['racion','Reducir las raciones','Dos días más de pan. Pierdes dos votos.']
  ] },
  puerto: { n:'El Pireo', i:'barco', titulo:'El camino del trigo', voz:'«Doce carros esperan en el muelle. Por tierra hay que cruzar el paso. Por mar dependemos de Filón».', autor:'Tímon, capataz del puerto', opciones:[
    ['camino','Usar el camino actual','Los carros tardarán 60 segundos en cruzar.'],
    ['atajo','Despejar el atajo','La escolta solo tendrá que resistir 48 segundos.',35],
    ['jornal','Garantizar los jornales','Dos votos más. Si hay leva, los muelles cobrarán el día.',30]
  ] },
  guardia: { n:'Guardia', i:'escudo', titulo:'¿Quién irá al paso?', voz:'«Con la guardia cubro el frente. Con los hombres del puerto puedo relevar a la primera línea».', autor:'Lisias, estratego', opciones:[
    ['solos','Enviar a la guardia','160 hombres. El puerto sigue abierto.'],
    ['leva','Movilizar a los estibadores','80 en reserva. Cierras los muelles y pierdes dos votos.'],
    ['veteranos','Contratar veteranos','80 en reserva. Los muelles siguen abiertos.',65]
  ] }
};
export const tratos = {
  filon: {n:'Filón',cargo:'Armador',i:'barco', votos:3, promesa:'Cederle las tasas del puerto', detalle:'Tres votos. Al regreso decidirás si cumples la concesión.'},
  demos: {n:'Demócrates',cargo:'Artesano',i:'casa', votos:2, promesa:'Prometer ayuda a las familias', detalle:'Dos votos. Deberás pagar 35 dracmas al regreso.'},
  cleon: {n:'Cleón',cargo:'Mercader',i:'moneda', votos:2, promesa:'Financiar el mercado', detalle:'Dos votos. Inviertes 30 dracmas ahora.', coste:30}
};
export function nueva(semilla=1) {
  return {v:1,semilla,fase:'ciudad',zona:'agora',agora:'normal',puerto:'camino',guardia:'solos',
    pactos:[],via:'tierra',flete:'grano',turno:0,ordenes:[],resultado:null,fallo:null,ayuda:null};
}
export function balance(s) {
  const coste=Object.keys(distritos).reduce((a,k)=>a+(distritos[k].opciones.find(o=>o[0]===s[k])[3]||0),0);
  const reserva=s.guardia!=='solos',leva=s.guardia==='leva';
  const base=15+(s.agora==='compra'?1:s.agora==='racion'?-2:0)+(s.puerto==='jornal'?2:0)-(leva?2:0);
  const votos=base+s.pactos.reduce((a,k)=>a+tratos[k].votos,0);
  const carga=s.via==='mar'&&s.flete==='grano'?9:12;
  const tesoro=120-coste-(s.pactos.includes('cleon')?tratos.cleon.coste:0)-(s.via==='mar'&&s.flete==='plata'?FLETE:0);
  const pan=(s.agora==='normal'?3:5)+(s.resultado?.carros||0);
  return {tesoro,pan,carga,reserva,leva,hombres:reserva?240:160,base,votos,plazo:leva&&s.puerto!=='jornal'?3:1,duracion:s.puerto==='atajo'?48:60,
    aprobado:votos>=16&&(s.via==='tierra'||s.pactos.includes('filon'))&&tesoro>=0};
}
export function validar(s){
  if(!s||s.v!==1||!Number.isSafeInteger(s.semilla)||!['ciudad','asamblea','paso','mar','regreso','final'].includes(s.fase))return false;
  if(!Object.keys(distritos).includes(s.zona)||Object.keys(distritos).some(k=>!distritos[k].opciones.some(o=>o[0]===s[k])))return false;
  if(!['mar','tierra'].includes(s.via)||!['grano','plata'].includes(s.flete)||!Array.isArray(s.pactos)||new Set(s.pactos).size!==s.pactos.length||s.pactos.some(k=>typeof k!=='string'||!Object.hasOwn(tratos,k)))return false;
  if(![null,'cumplir','romper'].includes(s.fallo)||![null,'familias','pan','guardar'].includes(s.ayuda)||s.semilla<0)return false;
  if(!Number.isInteger(s.turno)||s.turno<0||!Array.isArray(s.ordenes)||s.ordenes.length>4000||s.ordenes.some((o,i)=>!Array.isArray(o)||!Number.isInteger(o[0])||o[0]<0||o[0]>s.turno||(i&&o[0]<s.ordenes[i-1][0])||!(s.noche&&s.modo==='duelo'?['parar','golpear','retirada']:['resistir','empujar','escudos','reserva','izq','der','centro','retirada']).includes(o[1])))return false;
  const b=balance(s),r=s.resultado;
  if(b.tesoro<0||s.turno>b.duracion*HZ)return false;
  if(s.noche){
    if(!seleccionValida(s)||s.turno>configuracion(s).duracion*HZ)return false;
    if(s.modo==='duelo'&&s.fase==='regreso'&&(!Number.isSafeInteger(r?.golpes)||!Number.isSafeInteger(r?.rival)||typeof r?.empate!=='boolean'))return false;
    if(!configuracion(s).convoy&&s.fase==='regreso'&&
      (!Number.isFinite(r?.objetivo)||!Number.isSafeInteger(r?.rivales)||typeof r?.victoria!=='boolean'))return false;
    if(!['paso','regreso'].includes(s.fase)||s.via!=='tierra')return false;
    if(s.fase==='regreso'&&!['segundos','salvas','paradas'].every(k=>Number.isSafeInteger(r?.[k])&&r[k]>=0))return false;
  }
  if(!['ciudad','asamblea'].includes(s.fase)&&!b.aprobado)return false;
  if(s.fase==='paso'&&s.via!=='tierra'||s.fase==='mar'&&s.via!=='mar')return false;
  if(!['regreso','final'].includes(s.fase))return r===null;
  if(!r||!['carros','heridos','caidos'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)||r.carros>b.carga)return false;
  if(s.via==='mar'?r.motivo!=='mar'||r.carros!==b.carga||!s.fallo:!(s.noche&&s.modo==='duelo'?['caida','tiempo','retirada']:s.noche&&!configuracion(s).convoy?['meta','tiempo','rota','huida','retirada']:['cruzan','rota','huida','retirada']).includes(r.motivo))return false;
  return s.fase!=='final'||!!s.ayuda&&(!s.pactos.includes('filon')||!!s.fallo)&&desenlace(s,s.fallo,s.ayuda).saldo>=0;
}
export function ratificar(s){
  if(s.fase!=='asamblea'||!balance(s).aprobado)return false;
  s.fase=s.via==='mar'?'mar':'paso';return true;
}
export function volver(s,resultado) {
  if(s.fase==='mar'&&s.fallo)s.resultado={carros:balance(s).carga,heridos:0,caidos:0,motivo:'mar'};
  else if(s.fase==='paso'&&resultado)s.resultado=resultado;
  else return;
  s.fase='regreso';
}
export function desenlace(s,fallo,ayuda){
  const b=balance(s), r=s.resultado, filon=s.pactos.includes('filon'), deuda=s.pactos.includes('demos');
  const gasto=ayuda==='familias'?35:ayuda==='pan'?25:0;
  const tasas=filon&&fallo==='cumplir'?20*b.plazo:0;
  const saldo=b.tesoro-gasto, rompe=filon&&fallo==='romper', abandono=deuda&&ayuda!=='familias';
  const cura=ayuda==='familias'?Math.min(16,r.heridos):0, pan=b.pan+(ayuda==='pan'?2:0);
  const confianza=Math.max(0,Math.min(30,b.votos+(r.carros>=10?2:r.carros<7?-4:-1)
    -(rompe?6:0)-(abandono?4:0)+(ayuda==='familias'?2:0)-(b.leva&&s.puerto!=='jornal'?1:0)-Math.floor(r.caidos/10)));
  const textos=[];
  if(rompe) textos.push('Filón reúne testigos para llevarte a juicio. Recuperas las tasas, pero seis aliados te retiran su apoyo.');
  else if(filon) textos.push('Filón cumple su parte. Te apoyará en la próxima sesión y cobrará '+tasas+' dracmas de los futuros ingresos del puerto.');
  if(abandono) textos.push('Demócrates denuncia la promesa incumplida. Cuatro voces se vuelven en tu contra.');
  else if(ayuda==='familias') textos.push((cura?cura+' heridos reciben cuidados. ':'')+'Los talleres agradecen el auxilio a las familias.');
  if(b.leva&&s.puerto!=='jornal')textos.push('Los estibadores reclaman el jornal perdido.');
  if(!textos.length)textos.push(s.pactos.includes('cleon')?'El mercado tiene nuevos puestos y Cleón gana influencia.':'La ciudad conserva el control del puerto y sus ingresos.');
  return {saldo,tasas,pan,confianza,heridos:r.heridos-cura,textos,rompe,abandono,
    titulo:pan<10?'El invierno será duro':confianza<16?'Pan sin mayoría':r.caidos>=10?'El precio de resistir':rompe?'Filón exige un juicio':pan>=15?'Atenas tiene pan':'Las puertas del mercado',
    futuro:pan<10?'Hay que abrir otra ruta antes del invierno.':confianza<16?'Has perdido la mayoría. La próxima ley exigirá nuevas alianzas.':'La ciudad podrá pasar el invierno y conservas la mayoría.'};
}
