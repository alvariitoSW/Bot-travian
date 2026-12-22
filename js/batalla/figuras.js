/* Adaptador de las formaciones al esqueleto de AQVILA. La animación lee el
   reloj y los contactos del motor. No tira dados ni modifica la simulación. */
import {cargarSoldado,soltarSoldado,tropa,gama,PUEBLOS} from '../gfx/soldado.js';
import {T_ARMA} from '../gfx/movimientos.js';
import {DUELO} from './duelo.js';
import {contacto,ataque} from './contacto.js';
import {lado} from './reglas.js';

const sat=x=>Math.max(0,Math.min(1,x));

import {crearContactos} from './armas.js';
export async function crearFiguras(escena,e){
  const contactos=crearContactos();
  const grupos=await Promise.all([e.a,e.b].map(async b=>{
    const modelo=b.tropa.modelo,color=b===e.a?'#2d73bf':'#be3920';
    const s=await cargarSoldado(modelo,gama(color,PUEBLOS[modelo]),{equipo:true});
    if(!s)return null;
    const niveles=s.niveles.map(n=>tropa(n,b.total,true));
    for(const tr of niveles)escena.add(tr.malla);
    return {s,niveles};
  }));
  function cerrar(){
    for(const g of grupos)if(g){
      for(const tr of g.niveles){escena.remove(tr.malla);tr.dispose();}
      soltarSoldado(g.s);
    }
  }
  if(grupos.some(g=>!g)){cerrar();throw Error('Falta el modelo de una formación');}
  const fichas=new Map(e.B.hombres.map(h=>[h.id,{pasos:h.semilla,fin:-2,choque:-2,inicio:-2}]));
  function llegada(h,r,k,escudo){
    const d=r?Math.hypot(r.x-h.x,r.z-h.z):h.tropa.alcance;
    return contacto(h.tropa.modelo,k,d-(escudo?.41:.13));
  }
  function registrar(ev){
    for(const a of ev){
      if(a.tipo!=='golpe')continue;
      const h=e.B.porId(a.de),r=e.B.porId(a.a),p=fichas.get(h.id);
      const para=a.res==='parada'||a.res==='bloqueo';
      p.fin=a.t;p.gesto=ataque(h,h.golpes-1);p.corte=llegada(h,r,p.gesto,para);
      p.parado=para;
      if(r&&(para||a.res==='herida')){
        const f=fichas.get(r.id);
        f.choque=a.t;f.respuesta=para?(p.gesto==='estoca_baja'?'para_baja':'para_alta'):'encaja';
      }
    }
  }
  function pose(h,p,t,s){
    const d=h.d,v=Math.hypot(h.vx,h.vz);
    if(!h.vivo)return ['caer'+(1+Math.floor(h.semilla*5)),t-h.muerto.t];
    if(h.huye)return ['huir',p.pasos*.7];
    if(p.respuesta==='encaja'&&t-p.choque<.38)return ['encaja',t-p.choque];
    if(d.fase==='arma'||d.fase==='golpe'){
      const k=ataque(h),r=e.B.porId(d.rival);
      if(t<d.fin)return [k,T_ARMA*sat((t-d.t0)/(d.fin-d.t0))];
      const llega=llegada(h,r,k,r?.escudo.alzado);
      return [k,T_ARMA+(llega-T_ARMA)*sat((t-d.fin)/DUELO.golpe)];
    }
    if(t-p.choque<.31)return [p.respuesta,t-p.choque+.1];
    if(t-p.fin<.48){
      // Si el escudo frena el filo, invertir la trayectoria al contacto.
      const k=sat((t-p.fin)/.48);
      return [p.gesto,p.parado?p.corte*(1-k):p.corte+(1-p.corte)*k];
    }
    const cubre=e.flechas&&e.tramo>=3.9&&h.bloque===e.a&&e.ala===lado(h.col)&&e.ala===e.sector&&
      (e.accion==='resistir'||(e.a.postura!=='normal'&&e.a.habilidad.cubre));
    if(cubre||h.bloque.postura==='muro'){
      if(s.clips.testudo_muro)return [cubre&&h.fila&&s.clips.testudo_techo?'testudo_techo':'testudo_muro',t];
      return ['para_alta',.105];
    }
    if(h.escudo.alzado)return ['para_alta',Math.min(.11,t-h.escudo.desde)];
    if(d.fase==='tantea')return ['estoca_baja',.24*Math.max(0,1-Math.abs(d.hasta-t-.18)*5)];
    if(h.fila>0&&s.clips.apoyo_lanza)return v>.35?['andar',p.pasos*s.dw]:['apoyo_lanza',t+3*h.semilla];
    if(h.bloque.postura==='ancla')return ['estoca_baja',.22+.023*Math.sin(t*4+h.semilla*8)];
    if(v>.35){
      const k=v>2||h.bloque.postura==='furia'?'carga':'paso_armado';
      return [k,p.pasos*(s.clips[k].n-1)/s.clips[k].fps];
    }
    if(h.bloque.cols[h.col].comp>.5&&h.fila>0)return ['empuja',t*.87+h.semilla];
    return [h.semilla<.36&&s.clips.guardia2?'guardia2':'guardia',t+h.semilla*3];
  }
  let anterior=e.B.t;
  function pinta(hombres,cam,t,{ev}){
    registrar(ev);
    const dt=t-anterior;anterior=t;
    for(const g of grupos)for(const tr of g.niveles)tr.limpiar();
    for(const h of hombres){
      if(h.fuera)continue;
      const {s,niveles}=grupos[h.bloque===e.a?0:1],p=fichas.get(h.id);
      const dist=Math.hypot(cam.position.x-h.x,cam.position.y-1,cam.position.z-h.z);
      const tr=niveles[dist<8?0:dist<17?1:dist<27?2:3],i=tr.sig();
      const sen=Math.sin(h.yaw),cos=Math.cos(h.yaw);
      const f=h.vx*sen-h.vz*cos,l=h.vx*cos+h.vz*sen;
      const paso=Math.abs(f)>.52*Math.abs(l)?f:Math.abs(l);
      const largo=h.huye?2:h.fila>0&&s.clips.apoyo_lanza?1.5:
        Math.abs(paso)>2||h.bloque.postura==='furia'?2.15:1.06;
      p.pasos+=dt*paso/largo;
      let [k,u]=pose(h,p,t,s);
      if(!s.clips[k])k=h.vivo?'guardia':'morir';
      if(p.tr!==tr){p.tr=tr;p.inicio=-2;}
      else if(k!==p.k){p.de=p.ultimo;p.inicio=t;}
      p.k=k;
      tr.pon(i,h.x,h.z,Math.PI-h.yaw,h.semilla,.977+.046*h.semilla);
      tr.mov(i,l,f);
      tr.pose(i,k,u,tr.muestra(k,u));
      const mezcla=sat((t-p.inicio)/(k.startsWith('para')||k==='encaja'?.064:.126));
      if(mezcla<1)tr.funde(i,p.de,mezcla*mezcla*(3-2*mezcla));
      p.ultimo=tr.cuadro(i);
      if(h.vivo)contactos.agregar(h.id,tr,i);
    }
    contactos.resolver();
    for(const g of grupos)for(const tr of g.niveles)tr.sube();
  }
  return {pinta,cerrar};
}
