/* El reloj, las órdenes y los objetivos no dependen de la ciudad ni del dibujo. */
import {personal} from './singular.js';
import {crearBatalla} from './motor.js';
import {HZ,LIMITE,lado} from './reglas.js';

export function crearEncuentro(cfg,partida,repetir=false){
  const fin=cfg.duracion*HZ;
  const asalto=cfg.modo==='ruptura',dominio=cfg.modo==='estandarte';
  const frente=cfg.duelo?1:8;
  const B=crearBatalla({semilla:partida.semilla, larga:true, vivo:true,tu:cfg.duelo?{bloque:'a',col:0}:null, bloques:[
    {id:'a',bando:'a',frente,filas:cfg.filas,tropa:cfg.propios,x:0,z:0,yaw:0},
    {id:'b',bando:'b',frente,filas:cfg.rivales,tropa:cfg.rival,x:0,z:cfg.duelo?-3.8:-6.4,yaw:Math.PI}
  ]});
  const a=B.bloque('a'),b=B.bloque('b');
  const e={B,a,b,paso:0,carros:0,energia:100,accion:'resistir',ala:'centro',reserva:cfg.reserva,
    frescos:0,total:cfg.duracion,final:null,embate:false,sector:'centro',aviso:'',segundos:0,
    cfg,dominio:0,objetivo:0,metaZ:dominio?-3.2:asalto?-cfg.meta:null,noche:!!cfg.noche,descargas:[],flechas:false,replica:0,bajasFlechas:0,oleada:0,tramo:0,ultimaOrden:-10};
  const sectores=['izq','der','centro'];
  function orden(k){
    if(e.final)return false;
    if(k==='reserva'){
      if(!e.reserva)return false;
      e.reserva=false;e.frescos=15;e.energia=100;
      // El relevo ocupa los puestos del frente sin resucitar a los caídos.
      for(const col of a.cols){
        const h=col.ids[0];
        if(!h)continue;
        if(col.ids.length>1) col.ids.push(col.ids.shift());
        col.ids.forEach((v,i)=>{v.fila=i;v.cansancio*=.22;});
      }
    }else if(k==='escudos'){
      if(a.postura!=='normal'||!B.habilidad('a'))return false;
    }else if(k==='empujar'||k==='resistir'){
      if(k===e.accion||k==='empujar'&&e.energia<16)return false;
      e.accion=k;
    }else if(sectores.includes(k)){
      if(e.ala===k)return false;
      e.ala=k;
    }else if(k==='retirada')acabar('retirada');
    else return false;
    if(['reserva','empujar','escudos','resistir'].includes(k))e.ultimaOrden=e.paso;
    return true;
  }
  function acabar(motivo){
    const graves=B.hombres.filter(h=>h.bando==='a'&&h.vivo&&h.vida<.99).length;
    const heridos=cfg.convoy?graves*3+a.muertos*2+e.bajasFlechas:graves;
    e.final={motivo,carros:e.carros,heridos,caidos:a.muertos*(cfg.convoy?2:1),segundos:Math.round(e.paso/HZ),
      ...(!cfg.convoy?{victoria:motivo==='huida'||motivo==='meta',objetivo:e.objetivo,rivales:b.muertos}:{}),
      paradas:e.descargas.filter(x=>x.cubierta).length,salvas:e.descargas.length};
  }
  function paso(){
    if(e.final)return [];
    const oleada=Math.floor(e.paso/(14*HZ)),fase=(e.paso%(14*HZ))/HZ;
    // En la oscuridad los arqueros cambian su línea de tiro después de cada descarga.
    const salto=e.noche?1+((partida.semilla>>>3)&1):2;
    const flanco=sectores[(partida.semilla+oleada*salto)%3];
    e.oleada=oleada;e.tramo=fase;
    e.sector=flanco;e.embate=fase>=6&&fase<12;
    e.segundos=Math.ceil(6-fase);
    e.aviso=e.embate?'¡Embate!':fase>=3&&fase<6?'Carga en '+e.segundos+' s':'';
    e.flechas=e.noche&&fase>=1.8&&fase<5;
    if(e.flechas)e.aviso='Flechas en '+Math.ceil(5-fase)+' s';
    e.frescos=Math.max(0,e.frescos-1/HZ);
    const emp=e.accion==='empujar';
    const acierto=e.ala===flanco;
    e.replica=Math.max(0,e.replica-1);
    let impacto=null;
    if(e.noche&&fase===5){
      const cubierta=acierto&&(!emp||(a.postura!=='normal'&&a.habilidad.cubre));
      impacto={tipo:'salva',cubierta,sector:flanco,t:e.paso/HZ};
      e.descargas.push(impacto);
      if(cubierta){e.replica=5*HZ;e.energia=Math.min(100,e.energia+20);}
      else {e.bajasFlechas+=6;e.energia=Math.max(0,e.energia-22);}
    }
    e.energia=Math.max(0,Math.min(100,e.energia+(emp?-10:5.7)/HZ));
    if(e.energia<=0)e.accion='resistir';
    a.cols.forEach((col,i)=>{
      const aqui=lado(i);
      col.kViva=(emp?1.7:1.04)*(e.frescos>0?1.6:1)*(e.energia<15?.7:1)
        *(aqui===e.ala?1.39:.93)*(acierto&&e.embate?1.24:1)*(emp&&e.replica&&aqui===flanco?1.42:1);
      const enemigo=b.cols[7-i];
      enemigo.kViva=e.embate?(aqui===flanco?3.7:1.62)*(e.noche?1.13:1):cfg.convoy?.77:.97;
    });
    // El rival guarda su habilidad para el embate. La escolta original conserva su dificultad.
    if(!cfg.convoy&&fase===5&&B.recarga('b')===0&&b.postura==='normal')B.habilidad('b');
    B.orden('a',{avance:emp&&(!cfg.convoy||a.z>-3)?1:0});
    B.orden('b',{avance:1});
    const ev=B.paso(1/HZ);
    if(impacto)ev.push(impacto);
    e.paso++;
    if(cfg.convoy)e.carros=Math.min(12,Math.floor(12*e.paso/fin));
    if(dominio&&a.z<=e.metaZ)e.dominio++;
    e.objetivo=asalto?Math.max(0,-a.z):dominio?e.dominio/HZ:e.carros;
    if(a.roto||a.z>=LIMITE)acabar('rota');
    else if(b.roto){if(cfg.convoy)e.carros=12;acabar('huida');}
    else if(!cfg.convoy&&e.objetivo>=cfg.meta)acabar('meta');
    else if(e.paso>=fin)acabar(cfg.convoy?'cruzan':'tiempo');
    return ev;
  }
  return registrar(e,partida,repetir,cfg.duelo?personal(e):{orden,paso});
}

function registrar(e,partida,repetir,{orden,paso}){
  function mandar(k){
    if(repetir||!orden(k))return false;
    partida.ordenes.push([e.paso,k]);return true;
  }
  // Restaurar al mismo instante, incluidas las órdenes entre dos fotogramas.
  let idx=0;
  function leerOrdenes(){
    while(partida.ordenes[idx]?.[0]===e.paso)orden(partida.ordenes[idx++][1]);
  }
  while(!repetir&&e.paso<=partida.turno&&!e.final){
    leerOrdenes();
    if(e.paso===partida.turno)break;
    paso();
  }
  return Object.assign(e,{mandar,avanza(){
    if(repetir)leerOrdenes();
    const ev=paso();
    if(!repetir)partida.turno=e.paso;
    return ev;
  }});
}
