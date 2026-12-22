/* Grandes batallas. Medio segundo por paso. El guardado almacena las órdenes
   y el reloj, nunca las mallas ni un segundo censo de soldados. */
globalThis.Campal=(()=>{
  const escala=12,limite=300,meta=45;
  const acotar=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const tropas=['Ala izquierda','Centro','Ala derecha','Jinetes','Peltastas','Refuerzo'];
  const acciones=['avanzar','mantener','cargar','replegar','ir','atacar'];
  const ordenes={avanzar:'Avanzar',mantener:'Resistir',cargar:'Cargar',replegar:'Replegar',ir:'Marchar',atacar:'Atacar'};
  const numero=u=>Math.max(0,Math.ceil(u.n)),activa=u=>!u.espera&&!u.huida&&u.n>0;
  const puntos=(b,l)=>b.grupos.reduce((n,u)=>n+(u.l===l&&activa(u)?numero(u):0),0);
  function amenazas(s,id){
    const w=s.liga.mundo,p=w.p[id];
    if(!s.liga.socios.includes(id)||s.liga.amenaza?.id===id||!p)return [];
    return Mundo.ataques(s,id).filter(k=>{
      const f=w.f[k];
      return f.e.n&&f.rel<32&&!Mundo.pacto(s,k)&&f.e.fin>p.salvo&&!Mundo.tregua(w,k,p.dueno)&&Mundo.afinidad(w,k,p.dueno)<32;
    });
  }
  function efectivos(s,id,campo,d,refuerzo){
    const w=s.liga.mundo,inter=campo!=='plaza',k=inter?campo:Mundo.opositor(s,id);
    const f=w.f[k],e=f.e,defensa=inter||s.liga.amenaza?.id===id;
    const cerca=e.en===id&&!e.a,acude=e.a===id&&!inter&&e.fin-w.hoy===1;
    const plaza=defensa?0:Math.min(w.p[id].def,18);
    const movil=inter||cerca?e.n:0,aux=acude?Math.min(e.n,16):0;
    const vecina=Object.keys(Mundo.ady[id]).find(a=>s.liga.socios.includes(a)&&!Mundo.aislada(s,a));
    const guardia=defensa&&w.guardia?.id===id?w.guardia:null;
    const apoyo=guardia?Math.min(16,Ejercito.estado(s,guardia.i).sanos):vecina?8:0;
    const llegada=guardia?10:vecina?15+Mundo.ady[id][vecina].t*7:0;
    const fuente=guardia?Ejercito.nombres[guardia.i]:vecina?Liga.ciudades[vecina].nombre:'';
    const propias=d.ids.length+12+(defensa?4:0),extra=(refuerzo?8:0)+apoyo;
    // Los auxiliares locales completan las alas si el ejército regular ha salido.
    const rivales=defensa?Math.max(14,movil):plaza+Math.max(movil,14+Math.floor(w.p[id].def/4));
    return {k,inter,defensa,propias,extra,rivales,aux,plaza,movil,guardia:!!guardia,fuente,llegada:llegada||18,
      pan:e.pan,alimento:movil||aux?e.pan:8,lugar:Relieve.lugar(s,id,inter?k:null)};
  }
  function crear(s,e){
    const d=e.destacamento,c=s.liga.ejercito.cuerpos[d.i],q=efectivos(s,e.id,e.grande,d,e.guardia==='veteranos');
    const f=q.lugar,ancho=f.tipo==='paso'?19:f.tipo==='vado'?22:28;
    const b={q,f,t:0,semilla:e.semilla,grupos:[],ventaja:0,final:null,noticia:'',aviso:0,
      hitos:[-1,0,1].map((a,i)=>{
        const x=ancho*a;
        return {x,z:f.tipo==='vado'?Relieve.rio(f,x):Math.sin(i*2+f.fase)*4,nombre:(['Oeste','Centro','Este'])[i],control:0};
      })};
    for(let l=0;l<=1;l++){
      const n=l?q.rivales:q.propias,extra=l?q.aux:q.extra;
      const flanco=l?Math.max(3,Math.round(n*.12)):6;
      const inf=n-flanco*2,ala=Math.floor(inf*.31);
      const moral=l?Math.min(91,68+q.alimento*2):Math.min(100,50+c.moral*.43+d.veteranos*.36+d.elite*.5);
      const fuerzas=[ala,inf-2*ala,ala,flanco,flanco,extra];
      for(let i=0;i<6;i++){
        const linea=i<3,slot=linea?i:i===3?2:i===4?0:1;
        const x=linea?(i-1)*ancho:i===5?0:(i===3?1:-1)*ancho*.5*(l?-1:1);
        const z=(l?-1:1)*(linea?(q.defensa&&!l?20:25):i===5?41:35);
        const tipo=i===3?'equites':i===4?'peltastas':l?(q.k==='cartago'?'libios':e.rival):e.propios;
        const max=fuerzas[i]*escala;
        b.grupos.push({j:i+l*6,i,l,n:max,max,tipo,x,z,baseX:x,baseZ:z,angulo:l?0:Math.PI,
          espera:i===5?(l?24:q.llegada)*2:0,slot:l&&i===3?0:l&&i===4?2:slot,
          moral,fatiga:l?Math.max(0,10-q.alimento):c.fatiga*.27,huida:!max,orden:'avanzar',carga:0,recarga:0,
          dest:null,ataque:-1,avanza:false});
      }
    }
    return b;
  }
  function instruir(b,[,id,accion,x,z]){
    if(accion==='desplegar'){
      for(const u of b.grupos.slice(0,5)){
        u.x=u.baseX;u.z=u.baseZ;
        if(x===1)u.x=-u.x;
        if(x===2)u.z+=u.i===1?-8:u.i===3?-6:3;
        u.slot=acotar(1+Math.round(u.x/(Math.abs(b.hitos[0].x)*.9)),0,2);
      }
      return;
    }
    for(const u of b.grupos){
      if(u.l||!u.max||u.huida||id!==6&&u.i!==id)continue;
      if(accion==='cargar'){
        if(u.recarga||u.fatiga>75||u.espera||u.tipo==='peltastas')continue;
        u.carga=12;u.recarga=52;
        if(u.orden!=='atacar'&&u.orden!=='ir')u.orden='avanzar';
        continue;
      }
      u.orden=accion;u.dest=accion==='ir'?{x,z}:accion==='atacar'?b.grupos[x]:null;
      if(accion==='mantener'||accion==='replegar')u.carga=0;
      if(accion==='avanzar')u.slot=b.hitos.map(h=>dist(h,u)).reduce((j,v,i,a)=>v<a[j]?i:j,0);
    }
  }
  function emitir(b,e,id,accion,x=0,z=0){
    if(b.final||e.ordenes.length>=2000)return false;
    const o=[b.t,id,accion,x,z];
    if(!valida(o,b.t)||accion==='desplegar'&&b.t)return false;
    instruir(b,o);e.ordenes.push(o);return true;
  }
  function valida(o,t){
    if(!Array.isArray(o)||o.length!==5||!Number.isInteger(o[0])||o[0]<0||o[0]>t)return false;
    const [,i,a,x,z]=o;
    if(!Number.isInteger(i)||i<0||i>6||!Number.isFinite(x)||!Number.isFinite(z))return false;
    if(a==='desplegar')return !o[0]&&[0,1,2].includes(x);
    return acciones.includes(a)&&(a==='atacar'?Number.isInteger(x)&&x>=6&&x<12:Math.abs(x)<=48&&Math.abs(z)<=40);
  }
  function anunciar(b,texto){b.noticia=texto;b.aviso=b.t+9}
  function estrategia(b,u){
    const libre=b.hitos.map((h,i)=>{
      const aliados=b.grupos.filter(v=>v!==u&&v.l===1&&activa(v)&&v.slot===i).length;
      const altura=Relieve.altura(b.f,h.x,h.z);
      return {i,p:h.control*11-dist(h,u)*.34+altura*.55-aliados*6+(u.i===i?6:0)};
    }).sort((a,c)=>c.p-a.p);
    u.slot=libre[0].i;
    const h=b.hitos[u.slot];
    u.orden=dist(h,u)<6&&h.control<1?'mantener':'avanzar';
    if(u.i===3||u.i===5){
      const blando=b.grupos[4];
      if(activa(blando)&&dist(u,blando)<32&&b.ventaja<18){
        u.orden='atacar';u.dest=blando;
      }
    }
    if(u.moral<28&&u.fatiga>65)u.orden='replegar';
  }
  function accion(b,u){
    const f=b.f,jinete=u.i===3,tiro=u.i===4;
    const zona=Relieve.zona(f,u.x,u.z),libre=['Abierto','Altura','Vado'].includes(zona);
    if(u.l&&(b.t+u.i*3)%18===0)estrategia(b,u);
    if(u.orden==='atacar'&&!activa(u.dest))u.orden='avanzar';
    let meta=u.orden==='ir'||u.orden==='atacar'?u.dest:b.hitos[u.slot];
    const descansa=u.orden==='replegar',firme=u.orden==='mantener';
    let cerca=Infinity,rival;
    for(const v of b.grupos){
      if(v.l===u.l||!activa(v))continue;
      const d=dist(u,v);
      if(d<cerca){cerca=d;rival=v}
    }
    if(u.orden==='atacar'&&dist(u,u.dest)<cerca+3){rival=u.dest;cerca=dist(u,rival)}
    const alcance=tiro?(f.est===3?19:f.est===2?23:28):11;
    if(!tiro&&u.orden==='avanzar'&&cerca<16)meta=rival;
    if(descansa)meta={x:u.baseX,z:u.l?-36:36};
    const choque=!descansa&&cerca<=alcance;
    u.ataque=choque?rival.j:-1;
    if(!libre)u.carga=0;
    if(u.l&&libre&&cerca<20&&cerca>11&&u.fatiga<55&&!u.recarga&&!tiro){u.carga=12;u.recarga=52}
    const paso=dist(u,meta);
    u.avanza=!firme&&(!choque||u.orden==='ir'&&cerca>9)&&paso>.7;
    const dx=u.avanza?meta.x-u.x:choque?rival.x-u.x:0,dz=u.avanza?meta.z-u.z:choque?rival.z-u.z:0;
    if(dx||dz)u.angulo=Math.atan2(dx,dz);
    if(u.avanza){
      const vx=dx/paso,vz=dz/paso;
      const cuesta=Relieve.altura(f,u.x+vx,u.z+vz)-Relieve.altura(f,u.x,u.z);
      const coste=zona==='Río'?(f.est===2?.18:.32):zona==='Risco'?.22:!libre?(jinete?.43:.76):1;
      const vel=(jinete?1.64:tiro?1:.84)*(u.carga?1.6:1)*(1-u.fatiga*.004)*coste*acotar(1-cuesta,.43,1.12);
      u.mx=vx*Math.min(paso,vel);u.mz=vz*Math.min(paso,vel);
    }else if(u.orden==='ir'&&paso<=.7)u.orden='mantener';
    u.fatiga=acotar(u.fatiga+(descansa?-1.35:u.carga?1.9:choque?.51:u.avanza?.25:-.96)*(f.est===1?1.25:1),0,100);
    if((descansa||!choque&&!u.avanza)&&u.moral<90)u.moral=Math.min(90,u.moral+.34);
    if(!choque)return;
    const v=rival,h=Relieve.altura(f,u.x,u.z)-Relieve.altura(f,v.x,v.z);
    const flanco=!tiro&&(u.x-v.x)*Math.sin(v.angulo)+(u.z-v.z)*Math.cos(v.angulo)<cerca*.34;
    const cubierta=Relieve.zona(f,v.x,v.z)==='Olivar';
    const fuerza=tiro?(cerca<10?.27:cubierta?.36:.68):jinete?(libre?1:.6):u.tipo==='galo'?1.1:1;
    const defensa=v.orden==='mantener'?(jinete&&v.tipo==='triario'?.4:.76):v.orden==='replegar'?1.3:1;
    const escudo=v.tipo==='hastatus'?.9:tiro&&v.tipo==='hoplita'?.7:1;
    const carga=u.carga?(jinete?2.45:1.55):1;
    const potencia=fuerza*carga*defensa*escudo*acotar(1+h*.091,.64,1.5)*(flanco?1.48:1);
    const golpe=Math.pow(u.n,.74)*.038*(.6+u.moral*.005)*(1-u.fatiga*.0048)*potencia;
    v.dano+=golpe;v.panico+=golpe*(flanco?2.15:1.24)*(u.carga?1.45:1);
  }
  function paso(b){
    if(b.final)return;
    b.t++;
    for(const u of b.grupos){
      u.dano=u.panico=u.mx=u.mz=0;
      if(u.espera&&u.max&&!--u.espera)anunciar(b,u.l?'Llegan refuerzos enemigos':'Nuestros refuerzos entran en batalla');
      if(u.carga)u.carga--;
      if(u.recarga)u.recarga--;
      if(u.huida){u.z+=u.l?-1.4:1.4;u.angulo=u.l?Math.PI:0;u.avanza=true;u.ataque=-1}
    }
    const activos=b.grupos.filter(activa);
    for(const u of activos)accion(b,u);
    for(const u of activos)for(const v of activos){
      if(u.j>=v.j)continue;
      const d=dist(u,v),r=u.l===v.l?12:9;
      if(d<r){
        const m=.38*(r-d)/Math.max(.5,d),x=(u.x-v.x)*m,z=(u.z-v.z)*m;
        u.mx+=x;u.mz+=z;v.mx-=x;v.mz-=z;
      }
    }
    for(const u of activos){
      u.z=acotar(u.z+u.mz,-41,41);u.x=acotar(u.x+u.mx,-48,48);
      if(b.f.tipo==='playa')u.x=b.f.lado*Math.min(b.f.lado*u.x,Relieve.orilla(b.f,u.z)-8);
      if(b.f.tipo==='paso')u.x=acotar(u.x,-28-Math.abs(u.z)*.38,28+Math.abs(u.z)*.38);
      u.n=Math.max(0,u.n-u.dano);
      const apoyo=activos.some(v=>v!==u&&u.l===v.l&&dist(u,v)<18);
      u.moral=Math.max(0,u.moral-u.panico*100/u.max*(apoyo?.78:1));
      if(u.moral<9||u.n<u.max*.23){
        u.huida=true;anunciar(b,(u.l?'Enemigo en fuga · ':'Se retira tu formación · ')+tropas[u.i]);
      }
    }
    let saldo=0;
    for(const h of b.hitos){
      let peso=0;
      for(const u of b.grupos)if(activa(u)&&dist(h,u)<11){
        peso+=(u.l?-1:1)*u.n*(u.orden==='mantener'?1.25:1)*(.5+u.moral*.005);
      }
      h.control=Math.abs(peso)>9?Math.sign(peso):0;saldo+=h.control;
    }
    b.ventaja=acotar(b.ventaja+Math.sign(saldo)*.5,-meta,meta);
    const a=puntos(b,0),r=puntos(b,1);
    if(!a||!r||Math.abs(b.ventaja)>=meta||b.t>=limite){
      const victoria=(!a||!r)?a>r:b.ventaja?b.ventaja>0:a>r;
      b.final={victoria,razon:!a||!r?'Ruptura del frente':Math.abs(b.ventaja)>=meta?'Dominio del terreno':b.ventaja?'Ventaja al ocaso':'Balance de fuerzas'};
    }
  }
  function restaurar(s,e){
    const b=crear(s,e);let i=0;
    do{
      while(i<e.ordenes.length&&e.ordenes[i][0]===b.t)instruir(b,e.ordenes[i++]);
      if(b.t===e.turno||b.final)break;
      paso(b);
    }while(true);
    return b;
  }
  function resultado(s,e,retirada){
    const b=restaurar(s,e),q=b.q;
    if(!b.final&&!retirada)return null;
    const fin=b.final||{victoria:false,razon:'Retirada voluntaria'};
    const perdidas=u=>u.max-u.n;
    // Las tres unidades de línea se reparten las plazas del destacamento.
    // Una plaza puede aparecer una sola vez en el parte de Calípolis.
    const revista=e.destacamento.ids.map(()=>0);
    for(let i=0;i<3;i++){
      const u=b.grupos[i],indices=revista.map((_,j)=>j).filter(j=>j%3===i);
      const bajas=Math.round(indices.length*perdidas(u)/u.max);
      for(let j=0;j<bajas;j++)revista[indices[j]]=(e.semilla+i+j)%4===0?3:(j+i)%2+1;
    }
    const perdidos=l=>Math.round(b.grupos.filter(u=>u.l===l).reduce((a,u)=>a+perdidas(u),0));
    const tasa=b.grupos.slice(6,11).reduce((a,u)=>a+perdidas(u),0)/(q.rivales*escala);
    const bajas=Math.round(tasa*q.movil+perdidas(b.grupos[11])/escala),plaza=Math.round(tasa*q.plaza);
    return {victoria:fin.victoria,motivo:b.final?'campo':'retirada',revista,campal:{
      k:q.k,inter:q.inter,auxilio:q.guardia&&!b.grupos[5].espera,terreno:b.f.nombre,razon:fin.razon,
      ventaja:b.ventaja,segundos:b.t/2,bajas,plaza,propios:perdidos(0),rivales:perdidos(1)}};
  }
  function validar(s,e,ok,nat){
    const inter=e.grande!=='plaza',c=Liga.ciudades[e.id];
    ok(inter?amenazas(s,e.id).includes(e.grande)&&e.rival===Mundo.potencias[e.grande].tropa:
      ['abierta','peligro'].includes(Liga.estado(s,c))&&e.rival===Mundo.rival(s,c));
    ok(nat(e.turno,limite)&&e.ordenes.length<=2000&&e.ordenes.every((o,i)=>valida(o,e.turno)&&(!i||e.ordenes[i-1][0]<=o[0])));
    const d=e.destacamento,real=Ejercito.formar(s,d.i,e.modo,d.orden);
    ok(d.veteranos===real.veteranos&&d.elite===real.elite&&e.revista===undefined);
    ok(restaurar(s,e).t===e.turno);
  }
  function validarParte(p,ok,nat){
    ok(Mundo.ids.includes(p.k)&&[p.inter,p.auxilio].every(x=>typeof x==='boolean'));
    ok([p.terreno,p.razon].every(x=>typeof x==='string'&&x.length<80&&!/[<>]/.test(x)));
    ok(nat(p.segundos*2,limite)&&nat(Math.abs(p.ventaja)*2,meta*2)&&nat(p.bajas,100)&&nat(p.plaza,25)&&nat(p.propios,2000)&&nat(p.rivales,2000));
  }
  return {crear,restaurar,emitir,paso,resultado,validar,validarParte,amenazas,efectivos,numero,activa,puntos,tropas,ordenes,escala,limite,meta};
})();
