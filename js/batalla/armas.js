/* Colisiones de armas en el espacio de la pose que se va a dibujar.
   El segmento une regatón y punta (o pomo y hoja). Las dos distancias al
   puño permanecen constantes al desviar. Las medidas están en metros. */
import {h2f} from '../gfx/testudo.js';
const resta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mas=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unidad=a=>{const d=Math.sqrt(dot(a,a))||1;return [a[0]/d,a[1]/d,a[2]/d];};
const limitar=x=>Math.max(0,Math.min(1,x));

// Distancia al cuadrado entre segmentos finitos, incluidos paralelos y puntuales.
export function distancia2(a,b,c,d){
  // Bucle más frecuente de la búsqueda. No crear vectores por candidato.
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],i=d[0]-c[0],j=d[1]-c[1],k=d[2]-c[2];
  const l=a[0]-c[0],m=a[1]-c[1],n=a[2]-c[2];
  const A=x*x+y*y+z*z,B=x*i+y*j+z*k,C=i*i+j*j+k*k,D=x*l+y*m+z*n,E=i*l+j*m+k*n,den=A*C-B*B;
  let s=den>1e-10?limitar((B*E-C*D)/den):0;
  let t=C>1e-10?(B*s+E)/C:0;
  if(t<0||t>1||C<1e-10){t=limitar(t);s=A>1e-10?limitar((B*t-D)/A):0;}
  return (l+s*x-t*i)**2+(m+s*y-t*j)**2+(n+s*z-t*k)**2;
}

// Ajustar una envolvente al borde, el frente curvo y el dorso del escudo
// en reposo. Se calcula una sola vez por malla. Los planos inclinados evitan
// que el canto del aspis o las esquinas del scutum queden sin protección.
export function medirEscudo(vertices){
  const c=vertices.reduce((v,p)=>mas(v,p,1/vertices.length),[0,0,0]);
  const vs=vertices.map(p=>resta(p,c));
  const primerEje=ex=>{
    let e=[.51,.71,.29];
    for(let i=0;i<32;i++){
      let a=[0,0,0];
      for(const d of vs)a=mas(a,d,dot(e,d));
      if(ex)a=mas(a,ex,-dot(ex,a));
      e=unidad(a);
    }
    return e;
  };
  const x=primerEje(),y=primerEje(x),z=unidad(cruz(x,y));
  const planos=[];
  for(const [a,b,d] of [[0,0,1],[1,0,0],[0,1,0],[1,1,0],[1,-1,0],[1,0,2],[-1,0,2],[0,1,2],[0,-1,2],[1,2,0],[1,-2,0],[2,1,0],[2,-1,0]]){
    const e=mas(mas(mas([0,0,0],x,a),y,b),z,d);
    const p=vs.map(v=>dot(e,v));
    planos.push([a,b,d,Math.min(...p),Math.max(...p)]);
  }
  return {c,ejes:[x,y,z].map(e=>mas(c,e,1)),planos,radio:Math.sqrt(Math.max(...vs.map(v=>dot(v,v))))};
}

export function posarEscudo(E,pose,escala=1){
  const c=pose(E.c),[x,y,z]=E.ejes.map(e=>resta(pose(e),c));
  const X=cruz(y,z),Y=cruz(z,x),Z=cruz(x,y),det=dot(x,X);
  const planos=[];
  // Usar la inversa transpuesta también durante el fundido de dos poses.
  if(det>1e-6)for(const [a,b,d,min,max] of E.planos){
    const n=mas(mas(mas([0,0,0],X,a),Y,b),Z,d),k=1/Math.sqrt(dot(n,n));
    planos.push([n[0]*k,n[1]*k,n[2]*k,min*det*k,max*det*k]);
  }
  return {a:c,b:c,r:E.radio*escala,tipo:'escudo',planos};
}

// Recortar el segmento completo con los planos expandidos por el grosor
// de la hoja. Una punta que ya salió por detrás sigue dando contacto.
function entraEscudo(a,b,r,v){
  let ini=0,fin=1;
  const x=a[0]-v.a[0],y=a[1]-v.a[1],z=a[2]-v.a[2];
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  for(const p of v.planos){
    const d=p[0]*x+p[1]*y+p[2]*z,w=p[0]*dx+p[1]*dy+p[2]*dz;
    const min=p[3]-r-d,max=p[4]+r-d;
    if(Math.abs(w)<1e-8){if(min>0||max<0)return 0;continue;}
    ini=Math.max(ini,(w>0?min:max)/w);fin=Math.min(fin,(w>0?max:min)/w);
    if(ini>=fin)return 0;
  }
  const t=(ini+fin)*.5;
  let margen=Infinity;
  for(const p of v.planos){
    const d=p[0]*(x+t*dx)+p[1]*(y+t*dy)+p[2]*(z+t*dz);
    margen=Math.min(margen,d-p[3]+r,p[4]+r-d);
  }
  return Math.max(0,margen);
}
export function intrusion(a,b,r,v){
  const radio=v.r+r,d2=distancia2(a,b,v.a,v.b);
  if(d2>=radio*radio)return 0;
  return v.planos?.length?entraEscudo(a,b,r,v):radio-Math.sqrt(d2);
}
const tallas=new WeakMap();
function medir(s){
  if(tallas.has(s))return tallas.get(s);
  const {j,geo}=s,idx=s.idx0||geo.index.array;
  const {position:p,aSkinI:si}=geo.attributes,partes={};
  let l=0;
  for(const [k,n] of Object.entries(j.piezas||{})){
    if(/^(escudo_frente|escudo_frenteb|escudo_dorso|escudo_canto|escudo_espina|espada_puno|espada_hoja|lanza_asta|lanza_punta|lanza_regaton|pilum_asta|pilum_hierro|pilum_punta|jabalina_asta|jabalina_punta)$/.test(k)){
      const ids=[...new Set(idx.subarray(l,l+n*3))];
      if(ids.length)partes[k]={h:si.getX(ids[0]),v:ids.map(i=>[p.getX(i),p.getY(i),p.getZ(i)])};
    }
    l+=n*3;
  }
  const centro=vs=>vs.reduce((a,b)=>mas(a,b,1/vs.length),[0,0,0]);
  function arma(a,b,talon){
    if(!a||!b)return null;
    const c=centro(a.v),e=unidad(resta(centro(b.v),c));
    let min=0,max=0;
    for(const v of [...a.v,...b.v,...(talon?.v||[])]){
      const z=dot(resta(v,c),e);min=Math.min(z,min);max=Math.max(z,max);
    }
    // La empuñadura de una lanza se localiza por los vértices de la mano.
    // Desde el 24/12 el arma tiene hueso propio: la mano que la empuña es la muñeca derecha.
    const mano=j.huesos[a.h]==='arma'?j.huesos.indexOf('wrist.R'):a.h;
    let suma=0,peso=0;
    if(a!==partes.espada_puno){
      for(let i=0;i<p.count;i++){
        if(si.getX(i)!==mano||geo.attributes.aSet.getX(i)!==0)continue;
        const q=resta([p.getX(i),p.getY(i),p.getZ(i)],c),z=dot(q,e);
        if(dot(q,q)-z*z<.0144){suma+=z;peso++;}
      }
    }
    let agarre=peso?suma/peso:0;
    if(a!==partes.espada_puno&&!peso)agarre=min+(max-min)*.38;
    return {h:a.h,centro:mas(c,e,agarre),punta:mas(c,e,max),largo:max-agarre,cola:agarre-min};
  }
  const E=partes.escudo_frente;
  const puntos=new Map();
  for(let i=0;i<p.count;i++){
    const h=si.getX(i),k=j.huesos[h];
    if(geo.attributes.aSet.getX(i)!==0||!(/^(head|spine0[25]|upperarm0[12]|lowerarm02|upperleg0[12]|lowerleg02|foot)/.test(k)))continue;
    if(!puntos.has(k))puntos.set(k,{h,s:[0,0,0],n:0});
    const q=puntos.get(k);q.n++;
    q.s[0]+=p.getX(i);q.s[1]+=p.getY(i);q.s[2]+=p.getZ(i);
  }
  for(const q of puntos.values())q.s=q.s.map(x=>x/q.n);
  const datos={1:arma(partes.lanza_asta||partes.pilum_asta||partes.jabalina_asta,
    partes.lanza_punta||partes.pilum_hierro||partes.pilum_punta||partes.jabalina_punta,partes.lanza_regaton),
    2:arma(partes.espada_puno,partes.espada_hoja),
    escudo:E&&{h:E.h,...medirEscudo(Object.entries(partes).filter(([k])=>k.startsWith('escudo')).flatMap(([,v])=>v.v))},
    puntos,filas:new Map()};
  tallas.set(s,datos);return datos;
}
function punto(s,datos,cu,i,h,p){
  function fila(f){
    const j=f*s.j.huesos.length+h;
    let m=datos.filas.get(j);
    if(!m){m=Float32Array.from(s.crudo.subarray(12*j,12*j+12),h2f);datos.filas.set(j,m);}
    return m;
  }
  const a=fila(cu.getX(i)),b=fila(cu.getY(i)),u=cu.getZ(i);
  const mul=(v,j)=>v[j]*p[0]+v[j+1]*p[1]+v[j+2]*p[2]+v[j+3];
  return [0,4,8].map(j=>(1-u)*mul(a,j)+u*mul(b,j));
}

const angulos=[.08,.16,.28,.44,.63,.85,1.08,1.33,1.58];
const giros=angulos.flatMap(a=>[[0,a],[a,0],[-a,0],[0,-a],[a*.7,a*.7],[-a*.7,a*.7]]);
for(const ang of [.58,.86,1.12,1.39,1.62,1.85,2.1])for(let i=0;i<12;i++)
  giros.push([Math.cos(i*Math.PI/6)*ang,Math.sin(i*Math.PI/6)*ang]);
function obstaculos(a,b,r,vecinos){
  let peor=0;
  for(const v of vecinos){
    peor=Math.max(peor,intrusion(a,b,r,v));
  }
  return peor;
}
// Dos hojas pueden intercambiarse de lado entre fotogramas sin tocarse
// en los extremos. Retroceder desde la pose actual en pasos acotados por
// la distancia entre los segmentos y el movimiento de sus cuatro puntas.
export function cruzaEntre(a,b,anterior,v,radio){
  const u=v.anterior;
  if(!anterior||!u)return false;
  const mov2=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;
  // El movimiento relativo de los cuatro extremos acota también el giro.
  const da=resta(anterior.a,a),db=resta(anterior.b,b),dc=resta(u.a,v.a),dd=resta(u.b,v.b);
  const vel=Math.sqrt(Math.max(mov2(da,dc),mov2(da,dd),mov2(db,dc),mov2(db,dd)));
  if(distancia2(a,b,v.a,v.b)>(vel+radio)**2)return false;
  if(v.planos?.length&&u.planos?.length===v.planos.length){
    // Interpolar en el marco móvil de la tabla. Así también se detecta
    // una parada en la que el defensor gira el escudo durante el tajo.
    const r=radio-v.r;
    const giro=Math.sqrt((v.planos[0][0]-u.planos[0][0])**2+(v.planos[0][1]-u.planos[0][1])**2+(v.planos[0][2]-u.planos[0][2])**2);
    const pasos=Math.min(32,Math.max(vel+v.r*giro>.02?3:1,Math.ceil((vel+v.r*giro)/.045)));
    if(pasos<2)return false;
    const pa=resta(anterior.a,u.a),pb=resta(anterior.b,u.a),qa=resta(a,v.a),qb=resta(b,v.a);
    for(let i=1;i<pasos;i++){
      const t=i/pasos;
      let ini=0,fin=1;
      for(let j=0;j<v.planos.length;j++){
        const P=u.planos[j],Q=v.planos[j];
        const l=dot(P,pa)*(1-t)+dot(Q,qa)*t,w=dot(P,pb)*(1-t)+dot(Q,qb)*t-l;
        const min=P[3]*(1-t)+Q[3]*t-r*.6-l,max=P[4]*(1-t)+Q[4]*t+r*.6-l;
        if(Math.abs(w)<1e-8){if(min>0||max<0){fin=0;break;}continue;}
        ini=Math.max(ini,(w>0?min:max)/w);fin=Math.min(fin,(w>0?max:min)/w);
        if(ini>=fin)break;
      }
      if(ini<fin)return true;
    }
    return false;
  }
  // Holgura del barrido. En un asta es una fracción de su grosor. En un
  // cuerpo, dos centímetros: la proporción dejaba cruzar siete.
  const tope=radio-Math.min(radio*.24,.02);
  if(vel<Math.min(radio*.32,.04))return false;
  for(let i=0,t=0;i<140&&t<1;i++){
    const d=Math.sqrt(distancia2(mas(a,da,t),mas(b,db,t),mas(v.a,dc,t),mas(v.b,dd,t)));
    if(d<tope)return true;
    t+=Math.max(d-tope,Math.min(radio*.08,.01))/vel;
  }
  return false;
}
export function desviar(arma,vecinos,prev){
  const barrer=arma.anterior?Array.from(vecinos).filter(v=>v.anterior):[];
  const {p,dir,r,cola,largo}=arma;
  const previa=arma.anterior&&unidad(resta(arma.anterior.b,arma.anterior.a));
  const eje=unidad(cruz(dir,Math.abs(dir[1])>.94?[0,0,1]:[0,1,0])),alto=cruz(eje,dir);
  const mover=(x,y)=>{
    const a=Math.hypot(x,y),sen=a?Math.sin(a)/a:0;
    const u=mas(mas(mas([0,0,0],dir,Math.cos(a)),eje,x*sen),alto,y*sen);
    const base=mas(p,u,-cola),fin=mas(p,u,largo);
    // El regatón y la punta también deben librar el suelo al desviar.
    const fondo=Math.max(obstaculos(base,fin,r,vecinos),(arma.suelo??-Infinity)-Math.min(base[1],fin[1]));
    const cruza=!fondo&&barrer.some(v=>cruzaEntre(base,fin,arma.anterior,v,r+v.r));
    return {a:base,b:fin,u,x,y,fondo,cruza,
      // Si todas las salidas cruzan algo, la mejor es la que menos se mueve.
      coste:fondo||(cruza?1e-9*(1+(arma.resbala?1-dot(u,previa):0)):0)};
  };
  let mejor=mover(0,0);
  const antes=mejor.fondo,rapido=mejor.cruza;
  // Con el puño dentro de otro cuerpo ningún giro libra el arma. Dejarla
  // donde menos estorbe y esperar a que los cuerpos se separen.
  if(arma.resbala&&mejor.fondo&&obstaculos(p,p,r,vecinos)>.004){
    for(const v of previa?[[0,.6],[0,1.2],[0,-.5]]:[]){const t=mover(...v);if(t.coste<mejor.coste)mejor=t;}
    return {...mejor,antes,rapido};
  }
  // Si el ataque cambia de plano, conservar primero la orientación del
  // último apoyo en coordenadas del mundo. Reutilizar sus ángulos locales
  // tras girar el puño puede barrer la hoja contraria.
  if(mejor.coste&&arma.anterior){
    const u=previa;
    const a=Math.acos(Math.max(-1,Math.min(1,dot(u,dir))));
    if(a>.003&&a<2.6){
      const k=a/Math.sin(a),x=dot(eje,u)*k,y=dot(alto,u)*k;
      for(const f of [.8,.94,1,1.05]){
        const v=mover(x*f,y*f);
        if(!v.coste)return {...v,antes,rapido};
        if(v.coste<mejor.coste)mejor=v;
      }
      // El arma sigue apoyada donde estaba. Resbalar por anillos alrededor
      // de esa dirección, primero hacia la postura que pide el gesto. Así
      // no salta al otro lado del escudo o del compañero que la frena.
      if(arma.resbala){
        let t=resta(dir,mas([0,0,0],u,dot(dir,u)));
        if(dot(t,t)<1e-6)t=cruz(u,eje);
        t=unidad(t);const s=cruz(u,t);
        for(const g of [.035,.075,.13,.21,.32,.46])for(const n of [0,1,-1,2,-2,3,-3,4]){
          const c=n*Math.PI/4,q=mas(mas([0,0,0],t,Math.cos(c)),s,Math.sin(c));
          const w=mas(mas([0,0,0],u,Math.cos(g)),q,Math.sin(g)),b=Math.acos(Math.max(-1,Math.min(1,dot(w,dir))));
          if(b>2.7)continue;
          const m=b>1e-4?b/Math.sin(b):1,v=mover(dot(eje,w)*m,dot(alto,w)*m);
          if(!v.coste)return {...v,antes,rapido};
          if(v.coste<mejor.coste)mejor=v;
        }
      }
    }
  }
  if(prev&&(prev.x||prev.y)){
    const k=arma.retorno??.78,t=mover(prev.x*k,prev.y*k);
    if(!t.coste&&Math.hypot(t.x,t.y)>.018)return {...t,antes,rapido};
    if(mejor.coste){
      const viejo=mover(prev.x,prev.y);
      if(!viejo.coste)return {...viejo,antes,rapido};
    }
  }
  // Entre las salidas libres, la más cercana a donde estaba el arma. La
  // primera de la lista podía darle la vuelta entera en un fotograma.
  if(mejor.coste&&arma.resbala&&previa){
    let cerca=null,giro=-2;
    for(const [x,y] of giros){
      const a=Math.hypot(x,y),k=Math.sin(a)/a,c=Math.cos(a)*dot(dir,previa)+k*(x*dot(eje,previa)+y*dot(alto,previa));
      if(c<=giro)continue;
      const v=mover(x,y);
      if(!v.coste){cerca=v;giro=c;}else if(v.coste<mejor.coste)mejor=v;
    }
    if(cerca)mejor=cerca;
  }
  if(mejor.coste)for(const [x,y] of giros){
    const v=mover(x,y);
    if(v.coste<mejor.coste)mejor=v;
    if(!mejor.coste){
      // Aproximar el primer apoyo. Un paso angular de búsqueda puede
      // separar la punta de una sarisa del escudo cuarenta centímetros.
      let min=0,max=1;
      for(let j=0;j<5;j++){
        const k=(min+max)*.5,t=mover(x*k,y*k);
        if(t.coste)min=k;else{max=k;mejor=t;}
      }
      break;
    }
  }
  // En grupos muy densos buscar también entre las direcciones discretas.
  // Solo llegan aquí los puños que no encontraron salida.
  if(mejor.coste){
    for(let i=1;i<=128;i++){
      const t=i*2.39996323,a=Math.sqrt(i/128)*2.65;
      const v=mover(a*Math.cos(t),a*Math.sin(t));
      if(v.coste<mejor.coste)mejor=v;
      if(!mejor.coste)break;
    }
  }
  // Puede quedar una rendija entre la coraza propia y el escudo. Afinar
  // alrededor de la mejor dirección antes de mover a todo el soldado.
  if(mejor.fondo>0){
    for(let paso=.11;paso>.00008&&mejor.fondo>0;paso*=.5){
      const {x,y}=mejor;
      for(let j=0;j<12;j++){
        const ang=j*Math.PI/6;
        const v=mover(x+paso*Math.cos(ang),y+paso*Math.sin(ang));
        if(v.coste<mejor.coste)mejor=v;
        if(!mejor.coste)break;
      }
    }
  }
  return {...mejor,antes,rapido};
}

// Si el propio puño está dentro del rival, girar una hoja no basta.
// Resolver primero la separación de cuerpos y el espacio para las manos.
// El pequeño paso de ajuste mueve también casco, capa y sombra; nunca
// cambia el estado estratégico ni la posición guardada del manípulo.
const CEDE=2.4,APURO=12;   // metros por segundo: lo normal, y con la mano metida en otro cuerpo
/* Quien huye o se recoloca corre hacia su puesto, pero con peso: no pasa de
   MARCHA metros por segundo ni cambia de rumbo de golpe. Quien espera parado
   solo se aparta un paso, y es el que corre quien lo rodea. */
const MARCHA=5.2,INERCIA=11,RODEA=1.3;
// Al cruzarse: lo que se desvía el que corre, lo que se aparta el que espera y a qué paso vuelve luego a su sitio.
const ESQUIVA=1.2,APARTA=.9,VUELVE=1.2;
/* Apoyos. Cada pie se queda clavado donde pisó mientras el cuerpo se mueve
   encima. Cuando la cadera se aleja más de la correa, ese pie da un paso
   corto, levantándose, hasta el sitio que le pide la postura. Nunca van los
   dos pies a la vez salvo que uno quede muy atrás. */
const CORREA=.1,TOPE_PIE=.27,DURA_PASO=.19,ALZA_PASO=.065;
export function apoyar(estado,metas,sc,dt,vx=0,vz=0,libre=false){
  const s=estado||{p:metas.map(([x,,z])=>({x,z,t:1,dx:0,dz:0}))};
  const lejos=s.p.map((p,i)=>Math.hypot(p.x-metas[i][0],p.z-metas[i][2])/sc);
  return Object.assign(s,{sale:s.p.map((p,i)=>{
    const [x,y,z]=metas[i],otro=s.p[1-i];
    let alza=0;
    if(libre||lejos[i]>1){
      // El paso de marcha ya apoya bien. Soltar lo que quede del último apoyo.
      const k=lejos[i]>1?0:Math.exp(-dt*16);
      p.x=x+(p.x-x)*k;p.z=z+(p.z-z)*k;p.t=1;
    }else{
      if(p.t>=1&&dt>0&&(lejos[i]>CORREA&&otro.t>=1&&lejos[i]>=lejos[1-i]||lejos[i]>TOPE_PIE*.8)){
        p.t=0;p.dx=p.x;p.dz=p.z;
      }
      if(p.t<1){
        p.t=Math.min(1,p.t+dt/DURA_PASO);
        // Pisar un poco por delante de la marcha evita pasitos continuos.
        const v=Math.hypot(vx,vz),a=v>.12?Math.min(.075*sc,v*.07)/v:0,u=p.t*p.t*(3-2*p.t);
        p.x=p.dx+(x+vx*a-p.dx)*u;p.z=p.dz+(z+vz*a-p.dz)*u;
        alza=Math.sin(Math.PI*p.t)*Math.min(ALZA_PASO,.025+Math.hypot(p.dx-x,p.dz-z)/sc*.2)*sc;
      }
      const l=Math.hypot(p.x-x,p.z-z),t=TOPE_PIE*sc;
      if(l>t){p.x=x+(p.x-x)*t/l;p.z=z+(p.z-z)*t/l;}
    }
    return [p.x-x,alza,p.z-z];
  })});
}
function separar(gente,anterior,dt,inercia,rastro){
  // Al ceder ante un golpe se puede entrar en otra celda. La lista de
  // vecinos debe seguir el movimiento del grupo, incluso en una melé.
  const red=new Map(),pares=[];
  const ret=Math.exp(-Math.max(0,dt)*4);
  for(const h of gente){
    const v=anterior.get(h.id);
    h.dx=inercia?0:(v?.dx||0)*ret;h.dz=inercia?0:(v?.dz||0)*ret;
    h.ix=h.iz=h.ux=h.uz=h.lado=0;h.asta=null;
    if(inercia&&h.arma&&(h.suelto||h.anda)){
      const u=rastro.get(h.id)?.u,l=h.arma.largo+h.arma.cola;
      if(u&&l>1.3&&l<4&&u[0]*u[0]+u[2]*u[2]>.05)h.asta=u;
    }
    // Frenar primero la intención. Partir de donde se le vio, que estaba
    // libre, deja choques pequeños en lugar de un empujón de medio metro.
    const p=inercia&&dt>0&&h.suelto&&!h.nuevo&&rastro.get(h.id);
    if(p){
      const x=h.x-p.x,z=h.z-p.z;
      if(x*x+z*z<4){
        const e=Math.exp(-dt*INERCIA);
        const vx=x*(1-e)+p.vx*dt*e,vz=z*(1-e)+p.vz*dt*e;
        const l=Math.hypot(vx,vz),k=Math.min(1,(h.corre?MARCHA:VUELVE)*dt*h.sc/(l||1)),L=Math.hypot(x,z);
        if(h.corre&&L>.004){h.ux=x/L;h.uz=z/L;}
        h.dx=h.ix=vx*k-x;h.dz=h.iz=vz*k-z;
      }
    }
  }
  anterior.clear();
  function vecinos(){
    red.clear();pares.length=0;
    for(const h of gente){
      const x=h.x+h.dx,z=h.z+h.dz,k=Math.floor(x/2.5)*65536+Math.floor(z/2.5);
      for(let i=k-65536;i<=k+65536;i+=65536)for(let j=i-1;j<=i+1;j++){
        const l=red.get(j);if(!l)continue;
        for(const b of l)if((x-b.x-b.dx)**2+(z-b.z-b.dz)**2<6.25)pares.push(h,b);
      }
      if(!red.has(k))red.set(k,[]);
      red.get(k).push(h);
    }
  }
  // Abrir calle antes del choque. El que corre se desvía hacia el hueco y el
  // que espera se aparta un paso hacia el otro lado.
  if(inercia&&dt>0&&gente.some(h=>h.ux||h.uz)){
    vecinos();
    for(let i=0;i<pares.length;i+=2){
      let a=pares[i],b=pares[i+1];
      if(a.corre===b.corre||!a.suelto||!b.suelto)continue;
      if(b.corre)[a,b]=[b,a];
      const x=b.x+b.dx-a.x-a.dx,z=b.z+b.dz-a.z-a.dz,av=x*a.ux+z*a.uz,la=x*a.uz-z*a.ux,an=1.05*a.sc;
      if(av<-.2||av>2.2||Math.abs(la)>an||!(a.ux||a.uz))continue;
      const w=(1-Math.abs(la)/an)*(1-Math.max(0,av)/2.6),s=la>=0?1:-1;
      a.lado-=s*w;
      b.px=(b.px||0)+a.uz*s*w;b.pz=(b.pz||0)-a.ux*s*w;
    }
    const e=Math.exp(-dt*9);
    for(const h of gente){
      const p=rastro.get(h.id);if(!p||!h.suelto||h.nuevo)continue;
      let x=0,z=0;
      if(h.corre){const v=Math.max(-1,Math.min(1,h.lado*1.6))*ESQUIVA;x=h.uz*v;z=-h.ux*v;}
      else if(h.px||h.pz){const l=Math.hypot(h.px,h.pz),v=Math.min(1,l*1.6)*APARTA/l;x=h.px*v;z=h.pz*v;}
      p.ex=(p.ex||0)*e+x*(1-e);p.ez=(p.ez||0)*e+z*(1-e);
      h.dx+=p.ex*dt;h.ix+=p.ex*dt;h.dz+=p.ez*dt;h.iz+=p.ez*dt;
    }
  }
  function ceder(h,v){
    const k=Math.min(1,(v*Math.max(0,dt)+.004)*h.sc/(Math.hypot(h.qx,h.qz)||1));
    h.dx=h.ix+h.qx*k;h.dz=h.iz+h.qz*k;
  }
  let cambio=0;
  function alejar(a,b,p,q,r,fuerza=.507){
    const x=p[0]+a.dx-q[0]-b.dx,z=p[2]+a.dz-q[2]-b.dz,d2=x*x+z*z;
    if(d2>=r*r)return;
    const d=Math.sqrt(d2);
    const f=fuerza*(r-d)/(d||1);
    cambio=Math.max(cambio,r-d);
    const dx=d?x*f:f,dz=z*f;
    // Quien acaba de entrar en el plano busca sitio entre los que ya estaban.
    const w=a.nuevo!==b.nuevo?(a.nuevo?2:0):a.corre===b.corre?1:a.corre?RODEA:2-RODEA;
    a.dx+=dx*w;a.dz+=dz*w;b.dx-=dx*(2-w);b.dz-=dz*(2-w);
  }
  function apartar(a,b){
    if(!a.arma)return;
    const p=a.arma.p;
    alejar(a,b,p,b.c,.355*b.sc);
    if(b.escudo&&Math.abs(p[1]-b.escudo[1])<.69*b.sc)
      alejar(a,b,p,b.escudo,.48*b.sc);
    // Apartar los cuerpos antes de girar el arma si el puño amenaza el
    // brazo o la cabeza inclinada del contrario.
    for(const v of b.vol){
      if(v.tipo!=='cuerpo')continue;
      const radio=v.r+a.arma.r+.046;
      if(p[1]<Math.min(v.a[1],v.b[1])-radio||p[1]>Math.max(v.a[1],v.b[1])+radio)continue;
      const x=p[0]+a.dx-b.dx-v.a[0],y=p[1]-v.a[1],z=p[2]+a.dz-b.dz-v.a[2];
      if(Math.abs(x)>1.2||Math.abs(z)>1.2)continue;
      const dx=v.b[0]-v.a[0],dy=v.b[1]-v.a[1],dz=v.b[2]-v.a[2];
      const t=limitar((x*dx+y*dy+z*dz)/(dx*dx+dy*dy+dz*dz||1));
      const r2=radio*radio-(y-t*dy)**2;
      if(r2>0&&(x-t*dx)**2+(z-t*dz)**2<r2)
        alejar(a,b,p,[v.a[0]+t*dx,0,v.a[2]+t*dz],Math.sqrt(r2));
    }
  }
  // Nadie se mete en el asta tumbada de un compañero: girarla después no
  // basta cuando otro cierra el paso por el lado contrario.
  function librar(a,b){
    const q=a.asta,p=a.arma.p;
    const x=b.c[0]+b.dx-p[0]-a.dx,z=b.c[2]+b.dz-p[2]-a.dz;
    const t=Math.max(-a.arma.cola,Math.min(a.arma.largo,(x*q[0]+z*q[2])/(q[0]*q[0]+q[2]*q[2])));
    const y=p[1]+q[1]*t;
    if(Math.abs(t)<.3||y>1.72*b.sc)return;
    const o=[p[0]+q[0]*t,0,p[2]+q[2]*t];
    alejar(a,b,o,b.c,.3*b.sc,.3);
    if(b.escudo&&Math.abs(y-b.escudo[1])<.6*b.sc)alejar(a,b,o,b.escudo,.3*b.sc,.3);
  }
  // Un grupo que entra a la vez en el plano necesita más vueltas.
  const vueltas=inercia&&gente.some(h=>h.nuevo)?60:22;
  for(let n=0;n<vueltas;n++){
    if(n%3===0)vecinos();
    cambio=0;
    for(let i=0;i<pares.length;i+=2){
      const a=pares[i],b=pares[i+1],s=(a.sc+b.sc)*.5;
      alejar(a,b,a.c,b.c,.88*s);
      if(a.escudo&&b.escudo)alejar(a,b,a.escudo,b.escudo,.69*s);
      if(a.escudo)alejar(a,b,a.escudo,b.c,.58*s);
      if(b.escudo)alejar(b,a,b.escudo,a.c,.58*s);
      if(n>1){
        apartar(a,b);apartar(b,a);
        if(a.asta)librar(a,b);
        if(b.asta)librar(b,a);
        if(a.arma&&b.arma)alejar(a,b,a.arma.p,b.arma.p,.24*s);
      }
    }
    if(n>=3&&cambio<.003)break;
  }
  // Compañeros a menos de un brazo de distancia.
  if(inercia)for(let i=0;i<pares.length;i+=2){
    const a=pares[i],b=pares[i+1],r=1.7*a.sc;
    if((a.x+a.dx-b.x-b.dx)**2+(a.z+a.dz-b.z-b.dz)**2<r*r){a.cerca++;b.cerca++;}
  }
  for(const h of gente){
    if(inercia&&!h.nuevo){
      // Un hombre cede el sitio con un paso, nunca de un salto.
      h.qx=h.dx-h.ix;h.qz=h.dz-h.iz;ceder(h,h.corre?MARCHA:CEDE);
    }
  }
  // Si aun así la mano queda dentro de otro cuerpo, salir de ahí es lo primero.
  if(inercia&&dt>0){
    const dentro=(a,b)=>{
      if(!a.arma)return false;
      const p=[a.arma.p[0]+a.dx-b.dx,a.arma.p[1],a.arma.p[2]+a.dz-b.dz];
      return b.vol.some(v=>intrusion(p,p,a.arma.r+.004,v)>0);
    };
    const apuro=new Set();
    for(let i=0;i<pares.length;i+=2){
      const a=pares[i],b=pares[i+1];
      if(dentro(a,b)||dentro(b,a))apuro.add(a).add(b);
    }
    for(const h of apuro)if(!h.nuevo)ceder(h,h.suelto?APURO:APURO/2);
  }
  for(const h of gente){
    const dx=h.dx,dz=h.dz;
    if(Math.abs(dx)+Math.abs(dz)<.001)continue;
    anterior.set(h.id,{dx,dz});
    trasladar(h,dx,dz);
  }
}

/* Asta de quien no está golpeando. Entre compañeros se lleva empinada, todo
   lo que permite el suelo, y gira con peso: nunca salta de un gesto a otro.
   La pica queda fuera: se maneja con las dos manos y en formación cerrada. */
const GIRO=9,ALZADA=.94;   // radianes por segundo, y seno de la inclinación máxima
function llevar(a,p,dt){
  const h=a.dueno,total=a.largo+a.cola;
  if(!p||dt<=0||total<1.3||total>4)return;
  const libre=h.suelto||h.anda;
  p.k=(p.k||0)+((libre&&h.cerca>(p.k>.5?0:1)?1:0)-(p.k||0))*(1-Math.exp(-dt*(libre?6:14)));
  let u=a.dir;
  if(p.k>.01){
    const y=Math.min(ALZADA,(a.p[1]-a.suelo-.01)/a.cola);
    if(y>u[1]){
      const l=Math.hypot(u[0],u[2])||1,m=Math.sqrt(1-y*y)/l;
      u=unidad(mas(mas([0,0,0],u,1-p.k),[u[0]*m,y,u[2]*m],p.k));
    }
  }
  if(p.u&&libre){
    const c=Math.max(-1,Math.min(1,dot(p.u,u))),g=Math.acos(c),max=GIRO*dt;
    if(g>max&&g<3){
      const t=unidad(mas(u,p.u,-c));
      u=mas(mas([0,0,0],p.u,Math.cos(max)),t,Math.sin(max));
    }
  }
  a.dir=u;
}

function trasladar(h,dx,dz){
  const {M,o}=h;
  M[o+12]+=dx;M[o+14]+=dz;
  if(h.sombra){h.sombra[h.id*16+12]+=dx;h.sombra[h.id*16+14]+=dz;}
  for(const p of h.puntos){p[0]+=dx;p[2]+=dz;}
  if(h.apoyo)for(const p of h.apoyo.p){p.x+=dx;p.z+=dz;p.dx+=dx;p.dz+=dz;}
}

// La cuadrícula se rellena una vez por fotograma. Cada arma encuentra también
// las que ya se han resuelto, en un orden estable independiente de la cámara.
// Con inercia, cada fotograma parte del sitio donde se dibujó a cada hombre.
// La corrección devuelta por desplazamiento() es solo la de este fotograma y
// quien llama la guarda en la posición del soldado.
export function crearContactos({inercia=false}={}){
  const rastro=new Map(),apoyos=new Map(),gente=[],pasos=new Map(),cuadros=[],celdas=new Map();
  let memoria=new Map(),poses=new Map();
  const clave=(x,z)=>Math.floor(x/4)*65536+Math.floor(z/4);
  const poner=(id,a,b,r,tipo,anterior,planos)=>{
    const item={id,a,b,r,tipo,anterior,planos};
    // Indexar el barrido completo, también si la punta cruza de celda.
    const c=anterior?.a||a,d=anterior?.b||b;
    for(let i=Math.floor((Math.min(a[0],b[0],c[0],d[0])-r)/4);i<=Math.floor((Math.max(a[0],b[0],c[0],d[0])+r)/4);i++)
      for(let j=Math.floor((Math.min(a[2],b[2],c[2],d[2])-r)/4);j<=Math.floor((Math.max(a[2],b[2],c[2],d[2])+r)/4);j++){
        const key=i*65536+j;
        if(!celdas.has(key))celdas.set(key,[]);
        celdas.get(key).push(item);
      }
    return item;
  };
  let informe={};
  function agregar(id,tr,i,combatiente=true,sombra=null,detalle=true,nuevo=false,anda=false,suelto=false){
    const {s,malla}=tr,M=malla.instanceMatrix.array,o=i*16;
    const mundo=q=>[0,1,2].map(j=>M[o+12+j]+M[o+j]*q[0]+M[o+4+j]*q[1]+M[o+8+j]*q[2]);
    const sc=Math.hypot(M[o+4],M[o+5],M[o+6]),datos=medir(s);
    const {aCuadro:cu,aMuestra:mu}=malla.geometry.attributes;
    const mano=(h,v)=>punto(s,datos,cu,i,h,v);
    const E=datos.escudo,vol=[],puntos=new Set();
    const tabla=E&&posarEscudo(E,q=>mundo(mano(E.h,q)),sc);
    if(tabla)vol.push(tabla);
    const h={id,nuevo:!!nuevo,suelto,anda,cerca:0,corre:suelto&&anda,M,o,x:M[o+12],z:M[o+14],sc,sombra,c:mundo([0,1,0]),escudo:tabla?.a,vol,puntos};
    const hueso=k=>{
      const q=datos.puntos.get(k);
      return q&&mundo(mano(q.h,q.s));
    };
    const capsula=(a,b,r)=>{if(a&&b)vol.push({a,b,r:r*sc,tipo:'cuerpo'});};
    const pecho=hueso('spine02')||mundo([0,1.42,0]);
    const cadera=hueso('spine05')||mundo([0,.93,0]);
    const cabeza=hueso('head')||mundo([0,1.68,0]);
    capsula(cadera,pecho,.247);
    capsula(pecho,cabeza,.176);
    if(detalle){
      const pies=[];
      for(const lado of ['.L','.R']){
        const hombro=hueso('upperarm01'+lado),codo=hueso('upperarm02'+lado);
        const mano=hueso('lowerarm02'+lado),rodilla=hueso('upperleg02'+lado);
        capsula(pecho,hombro,.147);
        capsula(hombro,codo,.114);capsula(codo,mano,.097);
        capsula(hueso('upperleg01'+lado)||cadera,rodilla,.139);
        const pie=hueso('foot'+lado)||hueso('lowerleg02'+lado);
        capsula(rodilla,pie,.108);
        if(rodilla&&pie)pies.push([pie,rodilla]);
      }
      if(inercia&&pies.length===2&&tr.pies)Object.assign(h,{pies,anda,tr,i});
    }else capsula(cadera,mundo([0,.23,0]),.225);
    puntos.add(h.c);
    for(const v of vol){puntos.add(v.a);puntos.add(v.b);}
    gente.push(h);
    const a=datos[mu.getX(i)&3];if(!combatiente||!a)return;
    const puno=mano(a.h,a.centro),p=mundo(puno),eje=resta(mundo(mano(a.h,a.punta)),p),dir=unidad(eje);
    const local=v=>unidad([0,4,8].map(j=>v[0]*M[o+j]+v[1]*M[o+j+1]+v[2]*M[o+j+2]));
    const largo=Math.sqrt(dot(eje,eje));
    puntos.add(p);
    h.arma={id,tr,i,p,puno,dir,gesto:dir,local,r:(a.largo>1?.031:.042)*sc,largo,cola:largo*a.cola/a.largo,suelo:.026*sc,dueno:h,resbala:inercia};
    cuadros.push(h.arma);
  }
  // Quien queda fuera del encuadre no se dibuja, pero sigue ocupando su sitio.
  // Si no, los demás lo invaden y al volver aparece dentro de un compañero.
  function presencia(id,x,z,sc,nuevo=false){
    const M=new Float32Array(16),c=[x,sc,z];M[12]=x;M[14]=z;
    gente.push({id,nuevo:!!nuevo,M,o:0,x,z,sc,sombra:null,c,vol:[],puntos:new Set([c])});
  }
  // Clavar los pies después de separar los cuerpos y antes de orientar las
  // armas, para que las piernas que se comprueban sean las que se dibujan.
  function plantar(dt){
    const vistos=new Set();
    for(const h of gente){
      if(!h.pies)continue;
      const v=apoyos.get(h.id),x=h.M[h.o+12],z=h.M[h.o+14];
      const vx=v&&dt>0?(x-v.rx)/dt:0,vz=v&&dt>0?(z-v.rz)/dt:0;
      const s=h.apoyo=apoyar(v,h.pies.map(p=>p[0]),h.sc,dt,vx,vz,h.anda);
      s.rx=x;s.rz=z;apoyos.set(h.id,s);vistos.add(h.id);
      h.pies.forEach(([pie,rodilla],i)=>{
        const d=s.sale[i];
        for(let k=0;k<3;k++){pie[k]+=d[k];rodilla[k]+=d[k]*.48;}
      });
      const local=d=>[0,4,8].map(j=>(d[0]*h.M[h.o+j]+d[1]*h.M[h.o+j+1]+d[2]*h.M[h.o+j+2])/(h.sc*h.sc));
      h.tr.pies(h.i,local(s.sale[0]),local(s.sale[1]));
    }
    for(const id of apoyos.keys())if(!vistos.has(id))apoyos.delete(id);
  }
  // Dónde se ha dibujado a cada hombre y a qué velocidad iba.
  function seguir(dt,actual){
    const vistos=new Set();
    for(const h of gente){
      const x=h.M[h.o+12],z=h.M[h.o+14],p=rastro.get(h.id);
      vistos.add(h.id);
      if(!p){rastro.set(h.id,{x,z,vx:0,vz:0});continue;}
      if(dt>0){const l=Math.hypot(x-p.x,z-p.z),k=l<1?1/dt:0;p.vx=(x-p.x)*k;p.vz=(z-p.z)*k;}
      p.x=x;p.z=z;
      const v=h.arma&&actual.get(h.id);
      p.u=v?unidad(resta(v.b,v.a)):null;
    }
    for(const id of rastro.keys())if(!vistos.has(id))rastro.delete(id);
  }
  function pasada(orden){
    celdas.clear();
    const atrapadas=new Set(),giros=[];
    for(const {id,vol,arma} of gente){
      // La sarisa se lleva con las dos manos y la izquierda sale por el
      // borde de la pelta: su propio escudo va pegado al asta.
      const dosManos=arma&&arma.largo+arma.cola>4;
      const viejo=poses.get(id);
      for(let j=0;j<vol.length;j++){
        const v=vol[j],p=viejo?.[j];
        const continua=p&&p.tipo===v.tipo&&distancia2(p.a,p.a,v.a,v.a)<.81;
        const objeto=poner(id,v.a,v.b,v.r,v.tipo,continua?p:null,v.planos);
        // El brazo de la empuñadura acompaña a su arma. El escudo, el
        // tronco y la cabeza propios sí deben frenar un desvío hacia atrás.
        objeto.propio=j<(vol[0].tipo==='escudo'?3:2)&&!(dosManos&&v.tipo==='escudo');
      }
    }
    // Los puños son fijos durante esta pasada. Reservarles espacio antes
    // de orientar la primera hoja, aunque el otro ataque se resuelva después.
    for(const a of cuadros)poner(a.id,a.p,a.p,a.r+.047,'mano');
    const actual=new Map(),fallos=new Map(),impactos=[];
    let escudos=0,cuerpos=0,manos=0,suelo=0,paradas=0;
    let desvios=0,antes=0,despues=0,mayor=0,cruces=0,crucesAntes=0,rapidos=0,pendientes=0;
    for(const a of orden){
      const prev=memoria.get(a.id);
      // Al saltar el reloj o cambiar de arma no hay trayectoria continua.
      if(prev&&Math.abs(prev.largo-a.largo)<.28&&distancia2(a.p,a.p,prev.p,prev.p)<1)a.anterior=prev;
      const rango=Math.max(a.largo,a.cola)+a.r,vecinos=new Set();
      const desde=a.anterior?.p||a.p,propios=new Set();
      for(let i=Math.floor((Math.min(a.p[0],desde[0])-rango)/4);i<=Math.floor((Math.max(a.p[0],desde[0])+rango)/4);i++)
        for(let j=Math.floor((Math.min(a.p[2],desde[2])-rango)/4);j<=Math.floor((Math.max(a.p[2],desde[2])+rango)/4);j++)
          for(const v of celdas.get(clave(i*4,j*4))||[]){
            if(vecinos.has(v))continue;
            if(v.id===a.id){
              if(!v.propio||propios.has(v))continue;
              propios.add(v);
              // El brazo apoya el mango junto a la coraza. Quitar el
              // margen de ropa de la cápsula propia deja espacio al puño.
              const t=v.tipo==='cuerpo'?{...v,r:v.r-.028*a.dueno.sc}:v;
              if(intrusion(a.p,a.p,a.r,t)){
                if(!a.resbala||v.tipo!=='cuerpo')continue;
                // Con el puño pegado a la coraza, el tronco sigue frenando el
                // arma hasta donde está el puño. Sin este tope una pica
                // atravesaba el pecho y al despegar la mano salía por el otro lado.
                t.r=Math.sqrt(distancia2(a.p,a.p,v.a,v.b))-a.r-.02;
                if(t.r<.05)continue;
              }
              vecinos.add(t);
              continue;
            }
            const r=rango+v.r;
            if(distancia2(a.p,a.p,v.a,v.b)<=r*r||
              (v.anterior&&a.anterior&&(v.tipo==='arma'||distancia2(desde,a.p,v.anterior.a,v.a)<(r+1)**2)))vecinos.add(v);
          }
      const v=desviar(a,vecinos,a.anterior);
      if(v.rapido)rapidos++;
      const otras=Array.from(vecinos).filter(t=>t.tipo==='arma');
      if(obstaculos(mas(a.p,a.dir,-a.cola),mas(a.p,a.dir,a.largo),a.r,otras)>.002)crucesAntes++;
      // Comprobar el resultado contra todas las protecciones. Si no hay
      // salida, cede el combatiente entero en la siguiente pasada.
      a.clavada=v.fondo>.001;   // se vería dentro de alguien: puede apartarse algo más
      if(v.coste){
        atrapadas.add(a);fallos.set(a,vecinos);
        if(v.cruza||Array.from(vecinos).some(b=>b.anterior&&cruzaEntre(v.a,v.b,a.anterior,b,a.r+b.r)))pendientes++;
        if(Math.min(v.a[1],v.b[1])<a.suelo-.00001)suelo++;
        const tipos=new Set();
        for(const b of vecinos)if(intrusion(v.a,v.b,a.r,b)>.00001)tipos.add(b.tipo);
        if(tipos.has('arma'))cruces++;
        if(tipos.has('escudo'))escudos++;
        if(tipos.has('cuerpo'))cuerpos++;
        if(tipos.has('mano'))manos++;
      }
      let apoyo=null;
      if(v.antes||v.rapido){
        for(const b of vecinos)if((b.tipo==='escudo'||b.tipo==='arma')&&intrusion(v.a,v.b,a.r+.014,b)>0){
          apoyo=b.tipo;
          if(apoyo==='escudo')break;
        }
        if(apoyo&&prev?.apoyo!==apoyo){
          impactos.push({id:a.id,tipo:apoyo});
          if(apoyo==='escudo')paradas++;
        }
      }
      if(v.antes>.002)antes++;
      if(v.fondo>.00001){despues++;mayor=Math.max(mayor,v.fondo);}
      if(v.x||v.y||a.dir!==a.gesto){
        let d=a.local(a.gesto);const u=a.local(v.u);
        // Media vuelta exacta: el eje no está definido. Basta con ladearlo un poco.
        if(dot(d,u)<-.99999)d=unidad(mas(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0],.01));
        const w=Math.sqrt(2+2*dot(d,u));
        giros.push([a,[...cruz(d,u).map(x=>x/w),w/2]]);
        desvios++;
      }
      actual.set(a.id,{x:v.x,y:v.y,a:v.a,b:v.b,p:a.p,largo:a.largo,apoyo});
      poner(a.id,v.a,v.b,a.r,'arma',a.anterior);
    }
    return {actual,giros,atrapadas,fallos,impactos,datos:{armas:cuadros.length,desvios,antes,despues,mayor,cruces,crucesAntes,rapidos,pendientes,escudos,cuerpos,manos,suelo,paradas}};
  }
  const coste=r=>r.datos.despues*100+r.datos.pendientes*5+r.datos.mayor;
  function resolver(dt=1/30){
    for(const a of cuadros)a.retorno=Math.exp(-Math.max(0,dt)*9);
    separar(gente,pasos,dt,inercia,rastro);
    if(inercia){
      plantar(Math.max(0,dt));
      for(const a of cuadros)llevar(a,rastro.get(a.id),dt);
    }
    let r=pasada(cuadros);
    if(r.atrapadas.size){
      // Si el primer atacante bloqueó todas las salidas del segundo,
      // permitir que ceda él. Ambas pasadas parten de la misma pose.
      const otra=pasada([...r.atrapadas,...cuadros.filter(a=>!r.atrapadas.has(a))]);
      if(coste(otra)<coste(r))r=otra;
    }
    // Cuando girar el puño no basta, probar un paso corto, primero hacia
    // atrás y después de lado. Revalidar también a los vecinos afectados.
    for(let intento=0;intento<3&&r.fallos.size;intento++){
      const cambios=[];
      for(const [a,vecinos] of r.fallos){
        const h=a.dueno,x=h.M[h.o+8]/h.sc,z=h.M[h.o+10]/h.sc;
        const otros=[...vecinos].filter(v=>v.id!==a.id);
        // Deshacer primero parte del último paso, antes de tantear a
        // ciegas. El propio escudo se desplaza junto al puño en la pasada.
        if(a.anterior){
          const v=resta(a.anterior.p,a.p),d=Math.hypot(v[0],v[2]);
          if(d>.015){
            for(const f of [.5,1,1.35]){
              const k=Math.min(f,(inercia?.2:.39)/d),dx=v[0]*k,dz=v[2]*k,p=mas(a.p,[dx,0,dz],1);
              if(obstaculos(p,p,a.r+.007,otros))continue;
              if(!desviar({...a,p},otros,a.anterior).coste){cambios.push({h,dx,dz});break;}
            }
            if(cambios.at(-1)?.h===h)continue;
          }
        }
        const k=intento===1?-1:1;
        buscar: for(const d of inercia?(a.clavada?[.03,.06,.11,.2,.32,.45]:[.03,.06,.11,.2]):[.055,.13,.24,.39])for(const lado of [0,k,-k,2,-2,3,-3,4]){
          const ang=lado*Math.PI/4+intento*.31,c=Math.cos(ang),s=Math.sin(ang);
          const dx=d*(-x*c+z*s),dz=d*(-z*c-x*s);
          const p=mas(a.p,[dx,0,dz],1);
          if(obstaculos(p,p,a.r+.007,otros))continue;
          const v=desviar({...a,p},otros,a.anterior);
          if(!v.coste){cambios.push({h,dx,dz});break buscar;}
        }
      }
      if(!cambios.length)break;
      for(const c of cambios)trasladar(c.h,c.dx,c.dz);
      const prueba=pasada(cuadros);
      if(coste(prueba)<coste(r)){
        for(const {h,dx,dz} of cambios){
          const p=pasos.get(h.id);
          pasos.set(h.id,{dx:(p?.dx||0)+dx,dz:(p?.dz||0)+dz});
        }
        r=prueba;
      }else for(const c of cambios)trasladar(c.h,-c.dx,-c.dz);
    }
    // Si hay un puño atrapado, ceder los dos. Probar solo la separación
    // relativa primero. El escudo propio se mueve con la mano. Verificar de
    // nuevo el grupo completo antes de aceptar el paso de los dos soldados.
    if(inercia&&r.datos.despues){
      const porId=new Map(gente.map(h=>[h.id,h]));
      for(const a of [...r.fallos.keys()]){
        const cerca=r.fallos.get(a),actual=r.actual.get(a.id);
        if(!cerca||!actual)continue;
        let tope=0,contra=null;
        for(const b of cerca){
          if(b.id===a.id)continue;
          const d=intrusion(actual.a,actual.b,a.r,b);
          if(d>tope){tope=d;contra=porId.get(b.id);}
        }
        if(!contra||tope<.00001)continue;
        const h=a.dueno,ang=Math.atan2(a.p[2]-contra.c[2],a.p[0]-contra.c[0]);
        const libres=[],mios=[],suyos=[];
        for(const b of cerca)(b.id===a.id?mios:b.id===contra.id?suyos:libres).push(b);
        const orden=[a,...cuadros.filter(q=>q!==a)];
        let ensayos=0;
        buscar: for(const d of [.04,.09,.15,.21])for(const lado of [0,1,-1,2,-2,3,-3,4]){
          const x=d*Math.cos(ang+lado*Math.PI/4),z=d*Math.sin(ang+lado*Math.PI/4);
          const desplaza=(p,k)=>[p[0]+x*k,p[1],p[2]+z*k];
          const p=desplaza(a.p,1);
          if(obstaculos(p,p,a.r,libres))continue;
          const prueba=[...libres];
          for(const b of mios)prueba.push({...b,a:desplaza(b.a,1),b:desplaza(b.b,1)});
          for(const b of suyos)prueba.push({...b,a:desplaza(b.a,-1),b:desplaza(b.b,-1)});
          if(obstaculos(p,p,a.r,prueba))continue;
          if(desviar({...a,p,anterior:null},prueba,null).fondo>.00001)continue;
          trasladar(h,x,z);trasladar(contra,-x,-z);
          const otro=pasada(orden);
          if(coste(otro)<coste(r)){
            for(const [s,k] of [[h,1],[contra,-1]]){
              const off=pasos.get(s.id);
              pasos.set(s.id,{dx:(off?.dx||0)+k*x,dz:(off?.dz||0)+k*z});
            }
            r=otro;
            break buscar;
          }
          trasladar(h,-x,-z);trasladar(contra,x,z);
          if(++ensayos>=4)break buscar;
        }
      }
    }
    for(const [a,q] of r.giros)a.tr.desvia(a.i,a.puno,q);
    if(inercia)seguir(dt,r.actual);
    memoria=r.actual;
    poses=new Map(gente.map(h=>[h.id,h.vol]));
    informe={...r.datos,impactos:r.impactos,conflictos:Array.from(r.fallos,([a,vecinos])=>{
      const v=r.actual.get(a.id);
      return {id:a.id,arma:a.largo,distancia:Math.hypot(a.dueno.dx,a.dueno.dz),
        tipos:[...vecinos].filter(b=>intrusion(v.a,v.b,a.r,b)||cruzaEntre(v.a,v.b,a.anterior,b,a.r+b.r)).map(b=>[b.id,b.tipo,intrusion(v.a,v.b,a.r,b)])};
    })};
    gente.length=0;
    cuadros.length=0;celdas.clear();
    return informe;
  }
  return {agregar,presencia,resolver,medir:()=>informe,desplazamiento:id=>pasos.get(id)};
}
