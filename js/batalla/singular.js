/* Combate personal. La resolución de cada impacto sigue en motor.js y duelo.js.
   Cada pulsación tiene un coste temporal. Las fintas no revelan su desenlace. */
import {HZ} from './reglas.js';
import {DUELO} from './duelo.js';

export function personal(e){
  const {B,a,b}=e;
  const [yo,rival]=B.hombres;
  let baja=0,otraParada=0,golpes=0,paradas=0,balance='',hasta=0,cierre=null;
  Object.assign(e,{yo,rival,pista:'Acércate',puedeParar:true,puedeAtacar:false});
  const libre=()=>['guardia','espera'].includes(yo.d.fase)&&yo.vivo;
  const porcentaje=h=>h.vivo?Math.max(1,Math.round(h.vida*100)):0;
  function estado(){
    e.salud=porcentaje(yo);e.enemigo=porcentaje(rival);
    const d=rival.d;
    const amenaza=['arma','golpe'].includes(d.fase);
    e.ventana=amenaza&&B.t>=d.fin-DUELO.ventana;
    e.puedeParar=!cierre&&libre()&&e.paso>=otraParada;
    e.puedeAtacar=!cierre&&libre()&&!!yo.rival&&!yo.escudo.alzado;
    e.pista=cierre?balance:d.fase==='abierto'?'¡Contraataca!':yo.d.fase==='abierto'?'Guardia abierta':
      yo.escudo.alzado?'Escudo arriba':e.ventana?'¡Para ahora!':amenaza?'Prepara el escudo':
      e.paso<hasta?balance:!yo.rival?'Acortando distancia':e.puedeAtacar?'Busca un hueco':'Recuperando la guardia';
  }
  estado();
  function fin(motivo){
    const victoria=motivo!=='retirada'&&(!rival.vivo||yo.vivo&&yo.vida>rival.vida);
    e.final={motivo,victoria,objetivo:e.salud,rivales:b.muertos,carros:0,caidos:a.muertos,
      heridos:Number(yo.vivo&&yo.vida<1),segundos:Math.round(e.paso/HZ),salvas:0,paradas,golpes,
      rival:e.enemigo,empate:motivo==='tiempo'&&yo.vida===rival.vida};
  }
  function orden(k){
    if(cierre||e.final)return false;
    if(k==='retirada'){fin(k);return true;}
    if(k==='golpear'&&e.puedeAtacar&&B.tu.golpear()){estado();return true;}
    if(k==='parar'&&e.puedeParar){
      B.tu.escudo(true);baja=e.paso+16;otraParada=e.paso+28;
      estado();return true;
    }
    return false;
  }
  function paso(){
    if(e.final)return [];
    if(e.paso===baja)B.tu.escudo(false);
    // El empuje de las filas no decide un duelo.
    B.orden('a',{avance:yo.rival?0:1});B.orden('b',{avance:rival.rival?0:1});
    const ev=B.paso(1/HZ);
    e.paso++;
    for(const x of ev){
      if(x.tipo!=='golpe')continue;
      if(x.contraTi&&x.res==='parada'){paradas++;B.tu.escudo(false);}
      if(x.tu&&['herida','muerte'].includes(x.res))golpes++;
      balance=x.res==='parada'?(x.tu?'Te han parado':'Parada perfecta'):
        x.res==='bloqueo'?'Bloqueo':x.res==='herida'?(x.tu?'Golpe certero':'Te han herido'):'Al aire';
      hasta=e.paso+17;
    }
    if(!cierre&&(!yo.vivo||!rival.vivo)){
      cierre=e.paso+37;balance=yo.vivo?'Rival abatido':'Has caído';
    }
    estado();
    if(cierre&&e.paso>=cierre)fin('caida');
    else if(e.paso>=e.total*HZ)fin(cierre?'caida':'tiempo');
    return ev;
  }
  return {orden,paso};
}
