/* Simulación mediterránea de Hegemonía. El reloj solo avanza al cerrar
   la estación. Las expediciones tácticas reciben su ficha habitual. */
globalThis.Mundo=(()=>{
  'use strict';
  const potencias={
    roma:{color:'#c14a3f',sigla:'R',fuerza:'Legión del Lacio',tropa:'hastatus',bando:'montana',base:48,belica:14,prioridad:'piedra',meta:'Extender las calzadas y asegurar los puertos de Italia.'},
    cartago:{color:'#9380cf',sigla:'C',fuerza:'Guardia de Birsa',tropa:'galo',bando:'costa',base:44,belica:9,prioridad:'plata',meta:'Dominar el paso de Sicilia y mantener abiertas las rutas occidentales.'},
    atenas:{color:'#4299d7',sigla:'A',fuerza:'Flota del Pireo',tropa:'hoplita',bando:'costa',base:36,belica:6,prioridad:'plata',meta:'Proteger el Egeo y las tasas de tránsito del istmo.'},
    siracusa:{color:'#4caa84',sigla:'S',fuerza:'Guardia de Ortigia',tropa:'hoplita',bando:'llanura',base:35,belica:5,prioridad:'grano',meta:'Controlar el grano siciliano y defender el estrecho.'},
    tarento:{color:'#db803c',sigla:'T',fuerza:'Falange del golfo',tropa:'hoplita',bando:'montana',base:33,belica:3,prioridad:'piedra',meta:'Contener a Roma desde los pasos del sur de Italia.'},
    rodas:{color:'#cc598a',sigla:'Ρ',fuerza:'Escuadra del Sol',tropa:'hoplita',bando:'costa',base:32,belica:3,prioridad:'plata',meta:'Conservar los mercados de Asia y escoltar a sus mercantes.'},
    alejandria:{color:'#d2a039',sigla:'E',fuerza:'Lanzas del Nilo',tropa:'triario',bando:'llanura',base:39,belica:7,prioridad:'grano',meta:'Llevar las cosechas del Nilo hasta Creta y Cirene.'},
    masalia:{color:'#869e40',sigla:'M',fuerza:'Hijos del Ródano',tropa:'hoplita',bando:'montana',base:33,belica:4,prioridad:'piedra',meta:'Unir los enclaves de Iberia con el comercio galo.'}
  };
  const ids=Object.keys(potencias),capital=id=>ids.includes(id);
  const origen={neap:'roma',caralis:'cartago',gadir:'cartago',panormo:'cartago',ebuso:'cartago',mesina:'siracusa',corinto:'atenas',esparta:'tarento',cnosos:'rodas',mileto:'rodas',cirene:'alejandria',emporion:'masalia'};
  const enclaves=Object.keys(origen).concat(ids);
  const bandas=['montana','costa','llanura'];
  const red=[],ady={},clave=(a,b)=>a<b?a+'-'+b:b+'-'+a;
  function enlace(a,b,t=2,tierra=false,via=[]){
    const arista={a,b,t,tierra,via,id:clave(a,b)};
    red.push(arista);
    for(const id of [a,b]){ady[id]??={};ady[id][id===a?b:a]=arista}
  }
  // Arcos de la liga y pasos estratégicos adicionales. t se mide en estaciones.
  for(const a of ['atenas','tarento','siracusa'])enlace('cali',a);
  enlace('roma','neap',1,true,[[13.2,41.5]]);
  enlace('neap','tarento',2,true,[[15.3,40.86],[16.4,40.8]]);
  enlace('roma','tarento',2,true,[[14.8,41.44],[16.3,41]]);
  enlace('neap','mesina',2,false,[[14.5,40],[15.25,38.65]]);
  enlace('roma','masalia',3,false,[[11.45,42],[10,43.32],[8.65,43.36],[6.68,42.85]]);
  enlace('roma','caralis',2,false,[[10.64,40],[9.85,38.8]]);
  enlace('caralis','masalia',3,false,[[8.2,38.7],[7.24,40.5],[7.1,42.46]]);
  enlace('caralis','cartago');enlace('ebuso','caralis',3,false,[[5.4,38.7],[7.7,38.55]]);
  enlace('masalia','emporion',1,true,[[4.5,43.6],[3.1,43.4],[2.79,42.51]]);
  enlace('emporion','ebuso');enlace('ebuso','gadir',3,false,[[.4,38],[-1.78,36.58],[-4.8,35.9],[-5.7,35.92]]);
  enlace('gadir','cartago',3,false,[[-5.65,35.9],[-4.5,35.76],[-.65,36.99],[3.25,37.96],[7.35,37.38],[10.45,37.42]]);
  enlace('cartago','panormo');enlace('cartago','siracusa',2,false,[[11.3,36.7],[13.2,35.85],[15.4,36.4]]);
  enlace('panormo','mesina',1,true);enlace('panormo','siracusa',2,true);
  enlace('mesina','siracusa',1,true);enlace('mesina','tarento',2,false,[[15.75,37.78],[16.67,37.92],[17.7,39]]);
  enlace('siracusa','tarento',2,false,[[16.95,37.8],[17.6,39.6]]);
  enlace('siracusa','cirene',3);enlace('siracusa','esparta',3,false,[[19.84,36.2],[21.5,36.25],[22.75,36.21]]);
  enlace('atenas','corinto',1,true);enlace('corinto','esparta',1,true);
  enlace('atenas','rodas',2,false,[[24.66,37.42],[26.5,36.6]]);
  enlace('atenas','cnosos');enlace('esparta','cnosos',2,false,[[22.7,36.16],[23.36,35.7]]);
  enlace('rodas','cnosos');enlace('rodas','mileto',1,false,[[27.28,36.55],[26.86,37.3]]);
  enlace('atenas','mileto',2,false,[[24.37,37.57],[25.9,37.7]]);
  enlace('cnosos','alejandria');enlace('rodas','alejandria');enlace('cirene','cnosos');
  enlace('cirene','alejandria',2,true,[[23,31.8],[26.9,31.2]]);
  const nombre=id=>Liga.ciudades[id].nombre;
  const recorta=(n,min=0,max=100)=>Math.min(max,Math.max(min,n));
  const vecino=id=>Object.keys(ady[id]).filter(k=>k!=='cali');
  const azar=(s,t,k)=>{
    let n=(s.semilla^Math.imul(t,912337))>>>0;
    for(const l of k)n=Math.imul(n^l.charCodeAt(0),16777619)>>>0;
    n=Math.imul(n^(n>>>16),0x45d9f3b);
    return ((n^(n>>>16))>>>0)%100;
  };
  const cronica=(s,texto)=>{s.cronica.push({turno:s.turno,texto});if(s.cronica.length>180)s.cronica.shift()};
  const mundo=s=>s.liga.mundo;
  const socio=(s,id)=>s.liga.socios.includes(id);
  const poder=(s,id)=>mundo(s).f[id];
  const plaza=(s,id)=>mundo(s).p[id];
  const afinidad=(w,a,b)=>a===b?100:w.lazos[clave(a,b)];
  function relacion(w,a,b,n){if(a!==b)w.lazos[clave(a,b)]=recorta(afinidad(w,a,b)+n,-80,80)}
  const exterior=(s,k,n)=>{const a=poder(s,k);a.rel=recorta(a.rel+n,-90,90)};
  const pacto=(s,k)=>poder(s,k).paz>=mundo(s).hoy;
  const aliados=(w,a,b)=>afinidad(w,a,b)>=32;
  const protegida=(s,id)=>plaza(s,id).salvo>=mundo(s).hoy;
  function noticia(s,tipo,actor,id,texto){
    const w=mundo(s);
    w.historial.unshift({t:w.hoy,tipo,actor,id,texto});
    if(w.historial.length>120)w.historial.pop();
  }
  function inicial(s){
    const w={v:1,hoy:s.turno+Number(!!s.fin),p:{},f:{},lazos:{},treguas:{},ultima:0,guardia:null,oferta:null,historial:[]};
    s.liga.mundo=w;
    for(const id of enclaves){
      const dueno=origen[id]||id;
      w.p[id]={dueno,def:capital(id)?21:9+azar(s,1,id)%8,corte:0,salvo:0,autor:null};
    }
    for(const [i,id] of ids.entries()){
      const cfg=potencias[id];
      w.f[id]={grano:15+azar(s,0,id)%10,plata:18+azar(s,2,id)%10,rel:id==='roma'?-14:id==='cartago'?-10:8,
        paz:0,vetado:0,caidos:0,triunfos:0,convoy:null,ultimo:null,
        e:{n:cfg.base,pan:10,en:id,a:null,ini:0,fin:0,tipo:'reunir',razon:'Preparando las filas.'}};
      for(const b of ids.slice(0,i))w.lazos[clave(id,b)]=azar(s,0,clave(id,b))%41-20;
    }
    for(const [a,b,v] of [['roma','tarento',-42],['cartago','siracusa',-45],['roma','cartago',-32],['atenas','rodas',-24],['tarento','siracusa',44],['alejandria','rodas',37],['atenas','masalia',36]])w.lazos[clave(a,b)]=v;
    for(const id of s.liga.socios){w.p[id].salvo=w.hoy+1;exterior(s,w.p[id].dueno,10)}
    for(const id of ids){decidir(s,id);comerciar(s,id)}
    oferta(s);
    return w;
  }
  function conectadas(s,ignorar=false,omitir=null){
    const vistos=new Set(['cali']);
    for(const id of vistos)for(const d of Object.keys(ady[id])){
      if(d!==omitir&&socio(s,d)&&(ignorar||!cortada(s,d)))vistos.add(d);
    }
    return vistos;
  }
  function cortada(s,id){return s.liga.amenaza?.id===id||plaza(s,id).corte>=mundo(s).hoy}
  function enlaceLiga(s,id){
    const red=conectadas(s);
    return Object.keys(ady[id]).filter(k=>red.has(k)).sort((a,b)=>ady[id][a].t-ady[id][b].t)[0]||null;
  }
  function aislada(s,id){return socio(s,id)&&!conectadas(s).has(id)}
  function cercana(w,k,desde){
    // Primer paso de la ruta de coste mínimo a un puerto de suministro.
    const abiertos=[{id:desde,paso:null,d:0}],vistos=new Set();
    while(abiertos.length){
      abiertos.sort((a,b)=>a.d-b.d);const v=abiertos.shift();
      if(vistos.has(v.id))continue;
      vistos.add(v.id);
      if(w.p[v.id].dueno===k)return v.paso;
      for(const a of vecino(v.id))if(!vistos.has(a))abiertos.push({id:a,paso:v.paso||a,d:v.d+ady[v.id][a].t});
    }
    return null;
  }
  const defensores=(w,id)=>ids.filter(k=>w.f[k].e.en===id&&!w.f[k].e.a);
  const ataques=(s,id)=>ids.filter(k=>{const e=poder(s,k).e;return e.a===id&&['tomar','saquear'].includes(e.tipo)});
  const tregua=(w,a,b)=>w.treguas[clave(a,b)]>=w.hoy;
  // Los estados debilitados compran tiempo. Los vecinos de una potencia
  // dominante pueden coordinarse frente a la misma amenaza.
  function negociar(s){
    const w=mundo(s),fronteras={},dominios={};
    for(const k of ids){fronteras[k]=new Set();dominios[k]=0}
    for(const id of enclaves){
      const k=w.p[id].dueno;dominios[k]++;
      for(const d of vecino(id)){
        const otro=w.p[d].dueno;
        if(otro!==k)fronteras[k].add(otro);
      }
    }
    for(const par of Object.keys(w.treguas))if(w.treguas[par]<w.hoy)delete w.treguas[par];
    for(const k of ids){
      const f=w.f[k],debil=f.e.n<potencias[k].base*.65||f.grano<5;
      const rivales=[...fronteras[k]].filter(b=>afinidad(w,k,b)<=-25).sort((a,b)=>afinidad(w,k,a)-afinidad(w,k,b));
      const o=rivales.find(b=>!tregua(w,k,b)&&w.f[b].e.tipo!=='asedio');
      if(o&&debil&&f.plata>=5&&w.f[o].plata<75&&f.e.tipo!=='asedio'){
        f.plata-=5;w.f[o].plata+=5;w.treguas[clave(k,o)]=w.hoy+2;
        relacion(w,k,o,20);
        for(const [a,b] of [[k,o],[o,k]]){
          const e=w.f[a].e;
          if(e.a&&w.p[e.a].dueno===b)retener(s,a);
        }
        noticia(s,'pacto',k,o,nombre(k)+' paga 5 de plata a '+nombre(o)+' por tres estaciones de tregua para reponer sus fuerzas.');
      }
      const amenaza=rivales.find(b=>dominios[b]>=4&&!tregua(w,k,b));
      if(!amenaza)continue;
      const amigos=[...fronteras[amenaza]].filter(b=>b!==k&&afinidad(w,b,amenaza)<0&&afinidad(w,k,b)>-10&&!aliados(w,k,b));
      if(amigos.length){
        const b=amigos.sort((a,b)=>afinidad(w,k,b)-afinidad(w,k,a))[0];
        relacion(w,k,b,10);
        if(aliados(w,k,b))noticia(s,'pacto',k,b,nombre(k)+' y '+nombre(b)+' sellan una alianza para contener a '+nombre(amenaza)+'.');
      }
    }
  }
  function salir(s,k,a,tipo,razon){
    const w=mundo(s),f=w.f[k],e=f.e,d=ady[e.en][a];
    Object.assign(e,{a,ini:w.hoy,fin:w.hoy+d.t,tipo,razon});
    if(tipo!=='volver')f.plata=Math.max(0,f.plata-2);
    noticia(s,'marcha',k,a,nombre(k)+' marcha de '+nombre(e.en)+' a '+nombre(a)+'. '+razon);
  }
  function decidir(s,k){
    const w=mundo(s),f=w.f[k],e=f.e,p=w.p[e.en],cfg=potencias[k];
    if(e.a)return;
    const propia=p.dueno===k;
    const volver=motivo=>{
      const a=cercana(w,k,e.en);
      if(a)salir(s,k,a,'volver',motivo);
      else{e.tipo='reunir';e.razon=motivo}
    };
    if(s.liga.amenaza?.autor===k){
      e.tipo='asedio';e.razon='Mantiene cerrado el paso de '+nombre(s.liga.amenaza.id)+'.';return;
    }
    if(!propia&&(e.pan<7||e.n<cfg.base*.72||!aliados(w,k,p.dueno))){
      volver('Repliegue al depósito aliado más próximo.');return;
    }
    const peligro=ataques(s,e.en).filter(a=>!aliados(w,k,a));
    if(peligro.length&&e.n>=14&&e.pan>=2){
      e.tipo='cubrir';e.razon='Espera a '+nombre(peligro[0])+' tras las murallas de '+nombre(e.en)+'.';return;
    }
    if(e.n<cfg.base*.64||e.pan<6||f.plata<3){
      e.tipo='reunir';e.razon=e.pan<6?'Espera trigo para la próxima marcha.':e.n<cfg.base*.64?'Recluta reemplazos tras las bajas.':'La tesorería no puede costear la salida.';return;
    }
    const candidatos=[];
    for(const a of vecino(e.en)){
      const q=w.p[a],otro=q.dueno,d=ady[e.en][a],c=Liga.ciudades[a];
      if(tregua(w,k,otro)||f.vetado>=w.hoy&&!d.tierra)continue;
      const amigos=aliados(w,k,otro),ayuda=ataques(s,a).some(r=>r!==k&&!aliados(w,k,r));
      let v=azar(s,w.hoy,k+a)%10-3*d.t,tipo,razon;
      if(amigos){
        if(ayuda){v+=49;razon='Acude a defender a '+nombre(otro)+' de una invasión.'}
        else if(otro===k){
          const frente=vecino(a).some(b=>!aliados(w,k,w.p[b].dueno));
          v+=frente?12:4;razon='Refuerza la frontera de '+nombre(a)+'.';
        }else continue;
        tipo='cubrir';
      }else{
        const aliado=socio(s,a);
        if(aliado&&(pacto(s,k)||f.rel>=32||protegida(s,a)))continue;
        const guarnicion=defensores(w,a).filter(z=>z!==k&&aliados(w,otro,z)).reduce((n,z)=>n+w.f[z].e.n,0);
        const guardia=w.guardia?.id===a?Ejercito.estado(s,w.guardia.i).sanos:0;
        const hambre=f.grano<13&&c.bien==='grano',interes=c.bien===cfg.prioridad;
        const prioridad=hambre?23:interes?12:0;
        const guerra=afinidad(w,k,otro);
        const disuasion=aliado&&s.liga.mercado?.flete?.id===a?Mercado.guardia(s).patrulla*4:0;
        const presion=aliado?(f.rel<0?9:-5)-Math.round(f.rel/5)-disuasion:0;
        v+=cfg.belica+prioridad+presion+Math.round((e.n-q.def-guarnicion*.68-guardia*.75)*.68-guerra*.41);
        if(otro===a)v-=4;
        if(f.ultimo===a)v-=16;
        tipo=capital(a)?'saquear':'tomar';
        razon=hambre?'Busca grano para evitar una crisis de abastecimiento.':
          aliado?'Intenta romper el comercio con Calípolis.':guerra<-20?'Disputa a '+nombre(otro)+' el control de '+nombre(a)+'.':
          interes?'Quiere controlar la producción de '+({piedra:'piedra',plata:'plata',grano:'grano'})[c.bien]+'.':'Aprovecha la debilidad de la guarnición.';
      }
      candidatos.push({a,v,tipo,razon});
    }
    const mejor=candidatos.sort((a,b)=>b.v-a.v)[0];
    if(mejor&&mejor.v>=5)salir(s,k,mejor.a,mejor.tipo,mejor.razon);
    else{e.tipo='cubrir';e.razon=f.vetado>=w.hoy?'El embargo de Calípolis impide sus salidas por mar.':'Mantiene la posición. Las defensas vecinas desaconsejan el ataque.'}
  }
  function comerciar(s,k){
    const w=mundo(s),f=w.f[k];
    if(f.vetado>=w.hoy||f.convoy||f.grano<9||f.plata<2)return;
    const salidas=[];
    for(const b of enclaves.filter(id=>w.p[id].dueno===k)){
      for(const a of vecino(b)){
        const otro=w.p[a].dueno;
        if(otro===k||afinidad(w,k,otro)<-10||w.p[a].corte>=w.hoy||w.p[b].corte>=w.hoy)continue;
        const valor=afinidad(w,k,otro)+azar(s,w.hoy,k+b+a)%16+(w.f[otro].grano<12?25:0);
        salidas.push({b,a,valor});
      }
    }
    const ruta=salidas.sort((a,b)=>b.valor-a.valor)[0];if(!ruta)return;
    const {b,a}=ruta;
    f.grano-=4;f.plata--;
    f.convoy={en:b,a,ini:w.hoy,fin:w.hoy+ady[b][a].t};
  }
  function entregar(s,k){
    const w=mundo(s),f=w.f[k],v=f.convoy;
    if(!v||v.fin>w.hoy)return;
    f.convoy=null;
    const receptor=w.p[v.a].dueno,g=w.f[receptor];
    const corte=f.vetado>=w.hoy||w.p[v.a].corte>=w.hoy||w.p[v.en].corte>=w.hoy;
    if(corte||afinidad(w,k,receptor)<-10||w.p[v.en].dueno!==k){
      noticia(s,'comercio',k,v.a,'El convoy de '+nombre(k)+' pierde cuatro de grano en la ruta de '+nombre(v.a)+'.');
      return;
    }
    const pago=Math.min(3,g.plata);
    g.grano=recorta(g.grano+4);g.plata-=pago;f.plata=recorta(f.plata+pago+3);
    const antes=aliados(w,k,receptor);
    relacion(w,k,receptor,3);
    noticia(s,'comercio',k,v.a,nombre(k)+' entrega trigo en '+nombre(v.a)+' y recibe '+(pago+3)+' de plata.');
    if(!antes&&aliados(w,k,receptor))noticia(s,'pacto',k,v.a,nombre(k)+' y '+nombre(receptor)+' firman una alianza defensiva.');
  }
  function desgastar(f,cuantos){
    const bajas=Math.min(f.e.n,Math.max(0,cuantos));
    f.e.n-=bajas;f.caidos+=bajas;
  }
  function abastecer(s,k){
    const w=mundo(s),f=w.f[k],e=f.e,base=potencias[k].base;
    let grano=2,plata=3;
    for(const id of enclaves)if(w.p[id].dueno===k&&w.p[id].corte<w.hoy){
      const p=w.p[id],tipo=Liga.ciudades[id].bien;
      grano+=tipo==='grano'?5:1;plata+=tipo==='plata'?4:1;
      p.def=Math.min(capital(id)?23:17,p.def+(tipo==='piedra'?3:1));
    }
    const invierno=(w.hoy-1)%4===0;
    f.grano=recorta(f.grano+grano-(invierno?3:1));
    f.plata=recorta(f.plata+plata-Math.ceil(e.n/18));
    if(!e.a&&w.p[e.en].dueno===k){
      const reemplazos=Math.max(0,Math.min(base-e.n,8,f.plata*2,f.grano));
      f.plata-=Math.ceil(reemplazos/2);e.n+=reemplazos;
      const cantidad=Math.min(12-e.pan,f.grano);
      f.grano-=cantidad;e.pan+=cantidad;
    }
    e.pan=Math.max(0,e.pan-(e.a?3:1)-(invierno?1:0));
    if(e.pan===0||!f.plata){
      desgastar(f,3);
      if(e.a&&e.tipo!=='volver'){
        const antes=e.a;
        e.a=null;e.tipo='reunir';e.razon='Ha agotado el último saco de trigo.';
        noticia(s,'marcha',k,antes,nombre(k)+' abandona su marcha a '+nombre(antes)+' por falta de suministros.');
      }
    }
  }
  function retirada(s,k,razon){
    const w=mundo(s),e=w.f[k].e,via=cercana(w,k,e.en);
    if(via)salir(s,k,via,'volver',razon);
    else{e.a=null;e.tipo='reunir';e.razon=razon}
  }
  function resolverLlegada(s,k){
    const w=mundo(s),f=w.f[k],e=f.e,id=e.a;
    if(!id||w.hoy<e.fin)return;
    const p=w.p[id],otro=p.dueno,antes=e.en,orden=e.tipo;
    e.a=null;e.en=id;f.ultimo=id;
    if(orden==='volver'||aliados(w,k,otro)){
      e.tipo='cubrir';e.razon='Guarnece '+nombre(id)+' y vigila los accesos.';
      noticia(s,'marcha',k,id,nombre(k)+' llega a '+nombre(id)+'.');return;
    }
    if(orden==='cubrir'||!e.n||tregua(w,k,otro)||socio(s,id)&&(pacto(s,k)||f.rel>=32||protegida(s,id))){
      salir(s,k,antes,'volver','Las condiciones han cambiado. Regresa sin atacar.');return;
    }
    const ayuda=defensores(w,id).filter(z=>z!==k&&aliados(w,otro,z));
    const guardia=w.guardia?.id===id?Ejercito.estado(s,w.guardia.i):null;
    const escudo=guardia?guardia.sanos+Math.floor(guardia.veteranos/2)+(s.leyes.includes('escoltas')?8:0):0;
    const ataque=e.n+Math.floor(e.pan/2)+azar(s,w.hoy,'ataque'+k+id)%9;
    const terreno=Relieve.defensa(s,id,antes);
    const defensa=p.def+Math.round(.7*ayuda.reduce((n,z)=>n+w.f[z].e.n,0))+escudo+azar(s,w.hoy,'defensa'+id)%7+terreno.valor;
    const gana=ataque>defensa;
    const n0=e.n;
    desgastar(f,gana?Math.ceil(defensa*.22):Math.ceil(e.n*.31));
    for(const z of ayuda)desgastar(w.f[z],Math.ceil(n0*(gana?.21:.09)/ayuda.length));
    p.def=Math.max(2,p.def-Math.ceil(n0*(gana?.24:.12)));
    relacion(w,k,otro,-16);
    if(guardia){
      const c=guardia.c;c.fatiga=recorta(c.fatiga+25);c.moral=recorta(c.moral+(gana?-4:5));
      cronica(s,guardia.nombre+(gana?' no pudo contener a ':' disuadió a ')+nombre(k)+' en '+nombre(id)+'.');
    }
    if(!gana){
      noticia(s,'choque',k,id,terreno.texto+nombre(id)+' resiste a '+nombre(k)+(guardia?' con la ayuda de '+guardia.nombre:'')+'. El atacante pierde '+(n0-e.n)+' efectivos.');
      salir(s,k,antes,'volver','Se repliega tras la derrota en '+nombre(id)+'.');return;
    }
    f.triunfos++;
    if(socio(s,id)){
      exterior(s,k,-9);
      const puedePerder=conectadas(s,true,id).size===s.liga.socios.length;
      if(!s.liga.amenaza&&puedePerder){
        s.liga.amenaza={id,autor:k,vence:w.hoy+1};
        e.tipo='asedio';e.razon='Interrumpe el abastecimiento de Calípolis en '+nombre(id)+'.';
        const texto=terreno.texto+nombre(k)+' bloquea '+nombre(id)+'. Dos estaciones para salvar la alianza.';
        noticia(s,'alerta',k,id,texto);cronica(s,texto);
      }else{
        p.corte=w.hoy;p.autor=k;
        const texto=terreno.texto+nombre(k)+' saquea '+nombre(id)+'. El puerto queda cerrado una estación.';
        noticia(s,'alerta',k,id,texto);cronica(s,texto);
        salir(s,k,antes,'volver','Regresa con el botín.');
      }
      return;
    }
    if(!capital(id)){
      p.dueno=k;p.def=Math.max(5,Math.min(12,Math.floor(e.n/3)));
      e.tipo='cubrir';e.razon='Asegura las puertas del puerto conquistado.';
      noticia(s,'conquista',k,id,terreno.texto+nombre(k)+' arrebata '+nombre(id)+' a '+nombre(otro)+'. Pierde '+(n0-e.n)+' efectivos.');
    }else{
      const o=w.f[otro],oro=Math.min(7,o.plata),pan=Math.min(6,o.grano);
      o.plata-=oro;o.grano-=pan;f.plata=recorta(f.plata+oro);f.grano=recorta(f.grano+pan);
      p.corte=w.hoy;p.autor=k;
      noticia(s,'choque',k,id,terreno.texto+nombre(k)+' saquea '+nombre(id)+' y se lleva '+oro+' de plata y '+pan+' de grano.');
      salir(s,k,antes,'volver','Lleva el botín de vuelta a casa.');
    }
  }
  function oferta(s){
    const w=mundo(s);
    if(w.oferta&&w.oferta.vence>=w.hoy){
      const f=w.f[w.oferta.k],r=contratos[w.oferta.tipo].premio;
      if(f.plata>=(r.plata||0)&&f.grano>=(r.grano||0)&&f.vetado<w.hoy)return;
    }
    w.oferta=null;
    const lista=ids.filter(k=>w.f[k].rel>-36&&w.f[k].vetado<w.hoy).map(k=>{
      const f=w.f[k],falta=f.grano<15||f.e.pan<5;
      const tipo=falta?'trigo':f.grano>=18?'venta':'madera';
      const valor=(falta?10:0)+azar(s,w.hoy,'oferta'+k)%15+(socio(s,k)?6:0);
      return {k,tipo,valor};
    }).filter(o=>w.f[o.k].plata>=(contratos[o.tipo].premio.plata||0)).sort((a,b)=>b.valor-a.valor);
    const q=lista[0];
    if(q){
      w.oferta={k:q.k,tipo:q.tipo,vence:w.hoy+1};
      noticia(s,'pacto',q.k,q.k,nombre(q.k)+' propone '+contratos[q.tipo].motivo.toLowerCase()+'.');
    }
  }
  function cierre(s){
    const w=mundo(s),l=s.liga;
    if(l.amenaza&&l.amenaza.vence<=s.turno){
      const {id,autor}=l.amenaza;
      l.socios=l.socios.filter(k=>k!==id);l.amenaza=null;
      if(autor){
        if(!capital(id))w.p[id].dueno=autor;
        if(w.f[autor].e.tipo==='asedio')retirada(s,autor,'Se levanta el asedio tras romper el pacto.');
      }
      if(w.guardia?.id===id)w.guardia=null;
      cronica(s,'La liga pierde '+nombre(id)+' tras el bloqueo'+(autor?' de '+nombre(autor):'')+'.');
    }
    // El orden de resolución depende de la semilla. Una recarga no permite
    // repetir las tiradas. No se avanza dentro de una consulta de balance.
    w.hoy=s.turno+1;
    const orden=ids.slice().sort((a,b)=>azar(s,w.hoy,a)-azar(s,w.hoy,b));
    for(const k of orden)entregar(s,k);
    for(const k of orden)abastecer(s,k);
    negociar(s);
    const llegados=new Set();
    for(const k of orden){
      const e=w.f[k].e;
      if(e.a&&e.fin<=w.hoy){resolverLlegada(s,k);llegados.add(k)}
    }
    for(const k of orden){
      const f=w.f[k];
      if(!llegados.has(k))decidir(s,k);
      comerciar(s,k);
      if(f.rel&&w.hoy%4===1)f.rel-=Math.sign(f.rel);
    }
    if(w.guardia&&w.guardia.fin<w.hoy){
      const g=w.guardia;w.guardia=null;
      cronica(s,Ejercito.nombres[g.i]+' regresa de la guarnición de '+nombre(g.id)+'.');
    }
    oferta(s);
  }
  const contratos={
    trigo:{motivo:'Una compra de trigo',texto:'Envía 6 de grano y recibe 8 de plata.',coste:{grano:6},premio:{plata:8},bando:'llanura'},
    venta:{motivo:'Una venta de excedentes',texto:'Paga 6 de plata y recibe 10 de grano.',coste:{plata:6},premio:{grano:10},bando:'llanura'},
    madera:{motivo:'Un contrato de cantería',texto:'Entrega 3 de piedra y recibe 7 de plata.',coste:{piedra:3},premio:{plata:7},bando:'montana'}
  };
  function opositor(s,id){
    const a=s.liga.amenaza;
    return a?.id===id&&a.autor?a.autor:plaza(s,id).dueno;
  }
  function rival(s,c){
    const k=opositor(s,c.id);
    return k!==c.id||s.liga.amenaza?.autor===k?potencias[k].tropa:c.rival;
  }
  function precio(s,id){
    const f=poder(s,opositor(s,id));
    return (pacto(s,opositor(s,id))?-3:f.rel>=25?-2:f.rel<=-35?4:0)+(plaza(s,id).corte>=mundo(s).hoy?2:0);
  }
  function respuesta(s,id,via,gana,defensa,campo=null){
    const w=mundo(s),k=campo?.k||opositor(s,id),p=w.p[id],armas=via==='armas',f=w.f[k];
    exterior(s,k,armas?(gana?-17:-9):12);
    if(armas){
      f.paz=0;
      if(campo){
        desgastar(f,campo.bajas);
        p.def=Math.max(0,p.def-campo.plaza);
        if(campo.bajas)f.e.pan=Math.max(0,f.e.pan-2);
        if(campo.auxilio&&w.guardia?.id===id){
          const c=s.liga.ejercito.cuerpos[w.guardia.i];
          c.fatiga=recorta(c.fatiga+25);c.moral=recorta(c.moral+(gana?5:-4));
        }
        noticia(s,'choque',k,id,campo.terreno+' de '+nombre(id)+'. '+nombre(k)+' pierde '+campo.bajas+' efectivos. '+campo.razon+'.');
        if(campo.inter){
          if(gana||!f.e.n)retener(s,k);
          return;
        }
      }else if(gana){
        p.def=Math.max(2,p.def-6);
        if(f.e.en===id&&!f.e.a)desgastar(f,8);
      }
    }
    if(!gana)return;
    p.corte=0;p.autor=null;p.salvo=w.hoy+1;
    if(defensa&&f.e.tipo==='asedio')retirada(s,k,armas?'Ha perdido el bloqueo ante Calípolis.':'Se retira por el salvoconducto.');
    if(!armas)f.plata=recorta(f.plata+4);
    for(const j of ids){
      if(j===k||afinidad(w,j,k)>-30)continue;
      exterior(s,j,armas?4:-3);
    }
    noticia(s,'pacto',k,id,'Calípolis '+(defensa?'reabre el paso de ':'se asegura ')+nombre(id)+(armas?' por las armas.':' por tratado.'));
  }
  function balance(s,agregar,avisos,completo,respaldar){
    const w=mundo(s);
    if(w.guardia)agregar('Guarnición de '+nombre(w.guardia.id),{grano:-2,plata:-1});
    if(s.leyes.includes('escoltas'))agregar('Escoltas estatales',{plata:-2});
    const conectada=conectadas(s);
    for(const id of s.liga.socios){
      const c=Liga.ciudades[id],p=plaza(s,id);
      if(!conectada.has(id)){
        if(s.liga.amenaza?.id!==id&&completo)avisos.push(nombre(id)+' no puede entregar su carga. La ruta está cortada.');
        respaldar({[c.bando]:-2});
      }else if(pacto(s,p.dueno)&&s.mapa.some(t=>t.tipo==='puerto'))agregar('Libre tránsito · '+nombre(id),{plata:1});
      if(completo)for(const k of ataques(s,id)){
        const e=poder(s,k).e;
        if(!pacto(s,k)&&poder(s,k).rel<32&&e.fin>p.salvo)avisos.push(nombre(k)+' se aproxima a '+nombre(id)+' con '+e.n+' efectivos. Llegada en '+(e.fin-w.hoy)+(e.fin-w.hoy===1?' estación.':' estaciones.'));
      }
    }
    if(completo&&w.oferta?.vence===s.turno)avisos.push('Última ocasión para responder a la oferta de '+nombre(w.oferta.k)+' en Exterior.');
  }
  function retener(s,k){
    const e=poder(s,k).e;
    if(e.a&&['tomar','saquear'].includes(e.tipo)){
      const lugar=e.a;
      e.a=null;e.ini=0;e.fin=0;e.tipo='reunir';e.razon='Interrumpe la marcha a '+nombre(lugar)+' para reagruparse.';
      noticia(s,'marcha',k,lugar,nombre(k)+' cancela su marcha a '+nombre(lugar)+'.');
    }
  }
  function orden(s,tipo,k,id=null,i=0,aplicar=false){
    const w=mundo(s),cfg=potencias[k],f=w.f[k];
    const r={ok:false,motivo:'',texto:'',efecto:'',coste:{},apoyo:{}};
    const no=t=>{r.motivo=t;return r};
    if(!capital(k))return no('Potencia desconocida.');
    let ejecutar,bloqueo='',bando=cfg.bando,extra=3;
    const militar=s.leyes.includes('escoltas'),civil=s.leyes.includes('consules');
    switch(tipo){
      case 'paz':{
        r.texto='Firmar libre tránsito';r.coste={plata:civil?5:8,acciones:1};
        r.efecto='Durante tres estaciones no atacará tus rutas. +1 de plata por cada uno de sus puertos conectados. Relación +15.';
        r.apoyo={costa:3,montana:-2};bando='costa';extra+=civil?8:0;
        if(pacto(s,k))bloqueo='Acuerdo vigente hasta el final de la estación '+f.paz+'.';
        else if(s.liga.amenaza?.autor===k)bloqueo='Antes hay que resolver el bloqueo en el puerto.';
        else if(f.rel< -35)bloqueo='Exige una entrega de trigo para abrir negociaciones.';
        ejecutar=()=>{f.paz=w.hoy+2;exterior(s,k,15);f.plata=recorta(f.plata+4);if(socio(s,f.e.a))retener(s,k)};
        break;
      }
      case 'ayuda':{
        r.texto='Enviar trigo';r.efecto='Entrega 5 de grano al tesoro rival y mejora la relación en 22. Con 32 de relación respetará los puertos aliados.';
        r.coste={grano:5,acciones:1};r.apoyo={llanura:-2,costa:2};
        ejecutar=()=>{f.grano=recorta(f.grano+5);exterior(s,k,22);if(f.rel>=32&&socio(s,f.e.a))retener(s,k)};break;
      }
      case 'embargo':{
        r.texto='Interceptar suministros';r.coste={acciones:1,plata:militar?3:6};
        r.efecto='Retiene el convoy y resta 7 de víveres. Con menos de 4 cancela el ataque. Impide nuevas salidas por mar en los próximos dos cierres. Relación −24.';
        r.apoyo={montana:4,costa:-3};bando='montana';extra+=militar?9:-2;
        if(k==='cartago'&&s.liga.gobierno.compromiso?.tipo==='cartago')bloqueo='Prometiste respetar los convoyes de Cartago por el trigo de Siracusa.';
        else if(f.vetado>=w.hoy)bloqueo='El embargo sigue vigente.';
        else if(!f.e.a&&!f.convoy)bloqueo='No hay tropas ni mercantes en tránsito.';
        else if(pacto(s,k))bloqueo='El acuerdo de libre tránsito prohíbe interceptarlos.';
        else if(!w.guardia&&Ejercito.revista(s).sanos<8)bloqueo='Necesitas ocho efectivos aptos.';
        ejecutar=()=>{
          f.e.pan=Math.max(0,f.e.pan-7);f.vetado=w.hoy+2;exterior(s,k,-24);
          if(w.oferta?.k===k)w.oferta=null;
          if(f.convoy){noticia(s,'comercio',k,f.convoy.a,'La patrulla de Calípolis retiene el cargamento de '+nombre(k)+'.');f.convoy=null}
          if(f.e.pan<4)retener(s,k);
        };break;
      }
      case 'proteger':{
        if(!socio(s,id)||!Number.isInteger(i)||i<0||i>2)return no('Elige un puerto aliado y una compañía.');
        if(w.p[id].dueno!==k)return no('Ha cambiado el gobierno del puerto.');
        const a=Ejercito.estado(s,i);
        r.texto='Destacar guarnición';r.coste={acciones:1,plata:3,grano:2};
        r.apoyo={[Liga.ciudades[id].bando]:3};
        r.efecto=a.nombre+' protege '+nombre(id)+' en los dos próximos cierres. Cada cierre consume 2 de grano y 1 de plata. No podrá embarcar mientras dure la guardia.';
        bando=Liga.ciudades[id].bando;extra+=militar?10:3;
        if(w.guardia)bloqueo='Ya tienes una guarnición fuera.';
        else if(a.sanos<8||a.c.ultima===s.turno)bloqueo='Necesitas ocho soldados disponibles que no hayan combatido esta estación.';
        else if(aislada(s,id))bloqueo='Primero debes reabrir el paso.';
        ejecutar=()=>{w.guardia={id,i,fin:w.hoy+1};exterior(s,k,6)};break;
      }
      case 'volver':{
        if(!w.guardia)return no('No hay guarnición que retirar.');
        r.texto='Retirar la guarnición';r.efecto='La compañía vuelve de inmediato con 25 de fatiga.';
        ejecutar=()=>{const c=s.liga.ejercito.cuerpos[w.guardia.i];c.fatiga=recorta(c.fatiga+25);w.guardia=null};break;
      }
      case 'aceptar':{
        const o=w.oferta;
        if(!o||o.k!==k||o.vence<s.turno)return no('Esta oferta ya no está disponible.');
        const t=contratos[o.tipo];
        if(f.plata<(t.premio.plata||0)||f.grano<(t.premio.grano||0))bloqueo='Han cambiado las reservas del proveedor.';
        r.texto='Aceptar la oferta';r.coste={...t.coste,acciones:1};
        r.efecto=t.texto+' Relación +12.';bando=t.bando;r.apoyo={[bando]:3};extra+=civil?10:4;
        ejecutar=()=>{
          for(const [bien,n] of Object.entries(t.premio))s[bien]+=n;
          f.grano=recorta(f.grano+(t.coste.grano||0)-(t.premio.grano||0));
          f.plata=recorta(f.plata+(t.coste.plata||0)-(t.premio.plata||0));
          exterior(s,k,12);w.oferta=null;
        };break;
      }
      default:return no('Acuerdo desconocido.');
    }
    const libre=tipo==='volver';
    r.bancadas=Senado.votacion(s,r.apoyo,bando,extra,14);
    r.votos=r.bancadas.reduce((n,g)=>n+g.votos,0);
    const falta=Object.keys(r.coste).filter(b=>s[b]<r.coste[b]);
    const motivo=s.fin?'El mandato ha terminado.':s.liga.expedicion?'Termina la expedición en curso.':bloqueo||
      (!libre&&!s.mapa.some(p=>p.tipo==='puerto')?'Necesitas un puerto.':'')||
      (!libre&&w.ultima===s.turno?'Ya hubo una decisión exterior esta estación.':'')||
      (!libre&&r.votos<16?'Faltan '+(16-r.votos)+' votos. Negocia en la Asamblea.':'')||
      (falta.length?'Falta '+falta.join(' y ')+'.':'');
    if(motivo)return no(motivo);
    r.ok=true;
    if(aplicar){
      for(const [b,n] of Object.entries(r.coste))s[b]-=n;
      for(const [b,n] of Object.entries(r.apoyo))s.apoyo[b]=recorta(s.apoyo[b]+n);
      ejecutar();if(!libre)w.ultima=s.turno;
      Senado.diplomacia(s,k,tipo,r.apoyo);
      const texto=nombre(id||k)+' · '+r.texto+'. '+r.efecto;
      cronica(s,texto);noticia(s,'pacto',k,id||k,texto);
    }
    return r;
  }
  function validar(s,ok,nat,antigua){
    const l=s.liga;
    if(antigua){inicial(s);l.v=3}
    const w=l.mundo;
    const esPuerto=id=>enclaves.includes(id);
    const fecha=t=>nat(t,w.hoy+4),texto=t=>typeof t==='string'&&t.length<=480&&!/[<>]/.test(t);
    const viaje=v=>esPuerto(v.en)&&esPuerto(v.a)&&!!ady[v.en][v.a]&&fecha(v.ini)&&v.ini<=w.hoy&&v.fin>w.hoy&&v.fin-v.ini===ady[v.en][v.a].t;
    const rango=(n,d)=>Number.isInteger(n)&&Math.abs(n)<=d;
    ok(w&&w.v===1&&w.hoy===s.turno+Number(!!s.fin)&&nat(w.ultima,s.turno)&&w.p&&w.f&&w.lazos);
    ok(Object.keys(w.f).length===ids.length&&Object.keys(w.p).length===enclaves.length);
    w.treguas??={};
    ok(w.treguas&&Object.entries(w.treguas).every(([k,t])=>Object.hasOwn(w.lazos,k)&&fecha(t)));
    for(const id of enclaves){
      const p=w.p[id];
      ok(p&&capital(p.dueno)&&(!capital(id)||id===p.dueno)&&nat(p.def,25)&&fecha(p.corte)&&fecha(p.salvo)&&(!p.autor||capital(p.autor)));
    }
    for(const k of ids){
      const f=w.f[k],e=f?.e;
      ok(e&&nat(f.grano,100)&&nat(f.plata,100)&&rango(f.rel,90)&&fecha(f.paz)&&fecha(f.vetado)&&nat(f.caidos,1e10)&&nat(f.triunfos,w.hoy));
      ok((!f.ultimo||esPuerto(f.ultimo))&&esPuerto(e.en)&&nat(e.n,potencias[k].base)&&nat(e.pan,12)&&texto(e.razon));
      ok(['tomar','saquear','cubrir','volver','reunir','asedio'].includes(e.tipo)&&(!e.a||viaje(e))&&(!f.convoy||viaje(f.convoy)));
      for(const b of ids)if(b!==k)ok(rango(afinidad(w,k,b),80));
    }
    ok(!l.amenaza?.autor||capital(l.amenaza.autor));
    const g=w.guardia,o=w.oferta;
    ok(!g||socio(s,g.id)&&nat(g.i,2)&&fecha(g.fin)&&g.fin>=w.hoy&&g.fin<=w.hoy+1&&l.expedicion?.destacamento.i!==g.i);
    ok(!o||capital(o.k)&&Object.hasOwn(contratos,o.tipo)&&fecha(o.vence)&&o.vence>=w.hoy&&o.vence<=w.hoy+1);
    ok(Array.isArray(w.historial)&&w.historial.length<=120&&w.historial.every(n=>n&&capital(n.actor)&&esPuerto(n.id)&&nat(n.t,w.hoy)&&texto(n.texto)&&['alerta','pacto','choque','conquista','marcha','comercio'].includes(n.tipo)));
  }
  return {potencias,ids,enclaves,red,ady,contratos,inicial,cierre,validar,conectadas,enlaceLiga,cortada,aislada,ataques,pacto,afinidad,tregua,opositor,rival,precio,respuesta,balance,orden};
})();
