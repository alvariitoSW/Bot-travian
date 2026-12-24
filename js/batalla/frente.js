/* Parte del frente. Solo lee el simulador, nunca manda por su cuenta.
   El frente se divide de izquierda a derecha desde el lado del jugador. */
export function leerFrente(S) {
  const vivos=S.man.filter(u=>u.estado==='firme'||u.estado==='duda');
  const mios=vivos.filter(u=>u.lado===0),xs=mios.map(u=>u.x);
  const a=xs.length?Math.min(...xs):0,b=xs.length?Math.max(...xs):0;
  const tercio=Math.max(10,(b-a)/3),centro=(a+b)/2;
  const sector=u=>u.grupo??(u.x<centro-tercio/2?0:u.x>centro+tercio/2?2:1);
  const nombres=['Izquierda','Centro','Derecha'];
  if(mios.some(u=>u.grupo===3))nombres.push('Reserva');
  const sectores=nombres.map(nombre=>({nombre,ids:[],hombres:0,moral:0,peligro:-1,prioridad:null,estado:'Sin tropas'}));
  const filas=[0,0];
  for(const u of vivos)filas[u.lado]+=u.n;
  for(const u of mios){
    const ala=sectores[sector(u)],contactos=S.cont?.[u.id]||[];
    const flanco=contactos.some(c=>c.cara!=='frente');
    const duda=u.estado==='duda'||u.moral<.38;
    const cansado=u.fatiga>.72;
    const peligro=(flanco?6:0)+(duda?4:0)+(cansado?2:0)+(contactos.length?1:0)+(1-u.moral);
    ala.ids.push(u.id);ala.hombres+=u.n;ala.moral+=u.n*u.moral;
    if(peligro>ala.peligro){
      ala.prioridad=u.id;ala.peligro=peligro;
      ala.estado=flanco?'Flanqueados':duda?'Moral baja':cansado?'Agotados':contactos.length?'En lucha':'En orden';
    }
  }
  for(const a of sectores){
    a.moral=Math.round(100*a.moral/Math.max(1,a.hombres));a.hombres=Math.round(a.hombres);
  }
  const riesgo=sectores.reduce((a,b)=>a.peligro>b.peligro?a:b);
  return {sectores,filas:filas.map(Math.round),riesgo:riesgo.peligro>=2?riesgo:null};
}
