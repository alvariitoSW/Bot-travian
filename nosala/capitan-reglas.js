// Posición en metros. La proa mira a (sen g, cos g) y, con rumbo cero, estribor apunta a −x.
const {sin, cos, abs, exp, PI, min, max, atan2} = Math;
const rad = PI / 180;
const limita = (a, lo=0, hi=1) => max(lo, min(a, hi));
const acerca = (a, b, d) => a + limita(b-a, -d, d);
const angulo = a => atan2(sin(a), cos(a));
const flota = [
  ['izq1',-3.4,250], ['izq2',-5,165], ['izq3',-16.2,150], ['delante',2.5,300],
  ['dcha1',12.5,82], ['dcha2',22.5,84], ['dcha3',8,240]
];
function desde(p, g, largo, derecha=0) {
  return {x:p.x + largo*sin(g) - derecha*cos(g), z:p.z + largo*cos(g) + derecha*sin(g)};
}

export function capitan({azar=()=>.5}={}) {
  const luces = flota.map(([n,a,d]) => ({n, ...desde({x:0,z:0}, -a*rad, d), est:'encendida'}));
  const [izq1, izq2, izq3, delante, vecina, otra, dcha3] = luces;
  const sitio = {x:0,z:0}, rocas = {x:0,z:0,on:false}, remos = {izq:25,dcha:25};
  const S = {t:0, fase:'calma', fin:false, x:0, rumbo:0, w:0, v:2.5, sitio,
    fuerza:0, palada:0, aliento:1, tapa:false, farol:1, luces, rocas, ola:null,
    ardiendo:null, remos, filas:25, ayuda:'', paso};

  const desvio = (azar()-.5)*24*rad, rotos = min(5, 3+Math.floor(azar()*3));
  let eventos, respondio=false, avisarOla=8, avisarCruce=34, de, origen, destino;
  let pide='', desdeCuando=0, avance=S.v;
  const da = (t, datos) => eventos.push({t,...datos});
  function apaga(luz, est='apagada') {
    luz.est=est;
    da('apaga',{luz:luz.n});
  }
  function parte(lado, n) {
    const cuantos = min(remos[lado], n);
    remos[lado]-=cuantos;
    da('parte',{lado,cuantos});
  }
  function rayo(p) {
    Object.assign(rocas,{x:p.x,z:p.z,on:true});
    da('rayo',{x:p.x,z:p.z});
  }
  // Cuántos metros se ha apartado realmente, a la derecha del rumbo que llevaba.
  const margen = () => (sitio.z-origen.z)*sin(origen.g) - (sitio.x-origen.x)*cos(origen.g);
  const marca = () => ({...sitio,g:S.rumbo});

  function navega(h, timon, rema) {
    S.x=acerca(S.x,timon,h);
    S.aliento=limita(S.aliento+h*((1-rema)/8-rema/14));
    const empuje=rema*(.6+.4*min(1,S.aliento*4))*min(S.filas/25,(remos.izq+remos.dcha)/50);
    S.fuerza+=(empuje-S.fuerza)*(1-exp(-h/(rema ? .45 : .8)));
    S.palada+=h*(.44+.30*S.fuerza);
    avance+=(2.5+2.2*S.fuerza-avance)*(1-exp(-h/1.9));
    let giro=-.17*S.x*(.25+.75*S.fuerza);
    if (destino) {
      // La corriente va ganando al timón. El punto de choque queda fijo en el mundo.
      const error=angulo(destino.g-S.rumbo);
      giro=giro*limita((68-S.t)/6)+.85*error;
    }
    S.w+=(giro-S.w)*(1-exp(-h/(destino ? .55 : 1.9)));
    S.rumbo+=h*S.w;
    const dist=avance*h;
    let dx=sin(S.rumbo)*dist, dz=cos(S.rumbo)*dist;
    if (destino) {
      // Mezclar velocidades, sin adelantar el choque ni retroceder al final.
      const quedan=70-S.t, libre=((quedan-h)/10)**2;
      dx=libre*dx+(1-libre)*(destino.x-sitio.x)*h/quedan;
      dz=libre*dz+(1-libre)*(destino.z-sitio.z)*h/quedan;
    }
    S.v=destino ? Math.hypot(dx,dz)/h : avance;
    sitio.x+=dx;
    sitio.z+=dz;
    for (const l of luces) if (l.est==='encendida' || l.est==='tapada') l.z+=dist;
  }

  function escena(t) {
    if (S.ola) {
      if (S.fase==='viene') {
        S.ola.d=max(0,(59-t)*9);
        S.ola.alto=1+(t-54)*.8;
      } else S.ola.d=max(0,(13-t)*12);
    }
    if (S.fase==='aprende' && t<=32.75) {
      // Pasa junto a la primera y alcanza a la segunda. Ambas siguen navegando.
      const k=limita((t-28.75)/4);
      rocas.x=vecina.x+(otra.x-vecina.x)*k+max(0,28.75-t)*3;
      rocas.z=vecina.z+(otra.z-vecina.z)*k-max(0,28.75-t)*8;
    }
    if (S.ardiendo) {
      const a=S.ardiendo;
      const lado=limita((39-t)*6,-18,42);
      // Avanza con la flotilla sin seguir nuestros cambios de dirección.
      Object.assign(a,desde(sitio,origen.g,(39-t)*3,lado-margen()));
    }
  }

  // Los avisos se deciden al entrar en la fase. Una vez dados no se pueden repetir.
  // La proa queda a 12,5 m del centro del casco. El último rayo solo lo revela.
  const guion = [
    [2, saludo], [2.75, destapa], [5.75, saludo], [6.5, destapa],
    [8, () => {
      S.fase='ola'; de=S.rumbo+desvio;
      if (S.tapa) avisarOla=10.5;
      else avisa();
    }],
    [10.5, () => {if (avisarOla===10.5) avisa()}],
    [13, () => {
      const grados=abs(angulo(de-S.rumbo))/rad;
      const bien=grados<=25 && S.fuerza>=.35;
      da('ola',{bien,grados});
      if (!bien) parte(angulo(de-S.rumbo)>0 ? 'dcha':'izq', grados>35 ? 8:5);
    }],
    [16, () => {S.ola=null; apaga(delante,'hundida')}],
    [18, () => {
      S.fase='rocas'; origen=marca();
      rayo(desde(sitio,S.rumbo,17,-3));
    }],
    [19.5, () => apaga(izq3)],
    [22.5, () => {rocas.on=false; if (margen()<1.6) parte('izq',6)}],
    [24, () => {
      S.fase='aprende'; escena(24); rayo(rocas);
    }],
    [28, () => {vecina.est='tapada'; da('tapa_luz',{luz:vecina.n})}],
    [32.75, () => {apaga(otra,'hundida'); rocas.on=false}],
    [34, () => {
      S.fase='cruce'; origen=marca();
      if (S.tapa) avisarCruce=36.5;
      else cruza();
    }],
    [36.5, () => {if (avisarCruce===36.5) cruza()}],
    [39, () => {
      const m=margen(), libre=abs(m);
      S.ardiendo.est='roza';
      parte(m>0 ? 'izq':'dcha', libre>=2.6 ? rotos : libre>=1.2 ? 8:12);
    }],
    [43, () => {S.ardiendo.est='baja'; da('traga')}],
    [45, () => apaga(dcha3)],
    [46, () => {S.fase='solas'; S.ardiendo=null}],
    [46.5, () => apaga(izq1)],
    [49, () => apaga(izq2)],
    [50, () => {S.fase='viene'; da('mira')}],
    [54, () => {
      S.ola={de:S.rumbo,d:45,alto:1};
      da('viene');
    }],
    [59, () => {
      S.ola=null;
      if (S.farol===0) da('pasa_debajo');
      else {S.filas-=4; da('golpe',{filas:4})}
    }],
    [60, () => {
      S.fase='silencio';
      const g=S.rumbo+.55*S.w;
      destino={...desde(sitio,g,35),g};
      Object.assign(rocas,desde(destino,g,12.5));
    }],
    [63.25, () => da('luz_quieta',{x:rocas.x,z:rocas.z})],
    [68, () => {S.fase='luz'; rayo(rocas)}],
    [70, () => {S.fase='negro'; S.v=S.w=0; da('choca')}],
    [71, () => {S.fin=true; da('fin')}]
  ];
  function saludo() {vecina.est='tapada'; da('saluda',{luz:vecina.n})}
  function destapa() {vecina.est='encendida'}
  function avisa() {S.ola={de,d:(13-S.t)*12,alto:6.6}; da('aviso_ola')}
  function cruza() {
    S.ardiendo={g:origen.g+PI/2,est:'viene'};
    escena(S.t); da('cruza');
  }

  function ayuda(t, timon, rema) {
    let falta='';
    if (S.ola && t<13) {
      if (abs(angulo(de-S.rumbo))>25*rad && !timon) falta='anda';
      else if (!rema) falta='rema';
    }
    if (t>=18 && t<22.5 && margen()<1.6 && timon<=0) falta='anda';
    if (t>=avisarCruce && t<39) {
      if (!timon && abs(margen())<2.6) falta='anda';
      else if (!rema) falta='rema';
    }
    if (t>=50 && t<59 && !S.tapa) falta='tapa';
    if (t>=63.25 && t<68 && !rema) falta='rema';
    if (falta!==pide) {pide=falta; desdeCuando=t}
    S.ayuda=t-desdeCuando>=3 ? pide:'';
  }

  let siguiente=0;
  function paso(dt,{timon=0,rema=0,farol=false}={}) {
    if (S.fin) return [];
    eventos=[];
    timon=limita(timon,-1,1); rema=limita(rema);
    if (farol && S.t<70) {
      S.tapa=!S.tapa;
      if (S.t>=2 && S.t<8 && S.tapa && !respondio) {da('contesta'); respondio=true}
    }
    ayuda(S.t,timon,rema);
    // Partir por los instantes del reloj evita saltarse sucesos en un móvil lento.
    const fin=min(71,S.t+dt), tic=Math.round(fin*120)/120;
    const hasta=abs(tic-fin)<1e-10 ? tic:fin;
    while (S.t<hasta) {
      const borde=(Math.floor(S.t*120+1e-8)+1)/120;
      const t=min(borde,hasta);
      const h=t-S.t;
      S.farol=acerca(S.farol,S.tapa ? 0:1,h/.35+1e-14);
      if (S.t<70) navega(h,timon,rema);
      S.t=t;
      escena(t);
      while (siguiente<guion.length && guion[siguiente][0]<=t) guion[siguiente++][1]();
      ayuda(t,timon,rema);
    }
    return eventos;
  }
  return S;
}
