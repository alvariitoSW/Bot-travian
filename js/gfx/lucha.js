/* UNA-1 · Combate de verdad en la primera fila (usuario, 10/12: «parece que se empujan, no que luchen»).
   Antes, cada hombre de la primera fila repetía un ciclo fijo de golpear, cubrirse y guardia, sin rival. Ahora cada uno
   tiene un rival delante y un duelo con fases: arma el brazo, golpea (alto o bajo) dando un paso, y el rival para con el
   escudo, encaja el golpe o se tambalea si le empujan con el escudo. Cuando el simulador mata a uno, su rival le acaba
   de dar el golpe. Solo es aspecto: las bajas las sigue dando el simulador (js/simulador.js); aquí nada cambia el
   resultado. Por figura deja f.lx (paso adelante o atrás, en metros de figura), f.cab (inclinación adelante, rad) y
   f.lad (balanceo de lado, rad), que ui-mando.js aplica a la matriz. */

const PARADA_N = 0.55;   /* el punto del clip «cubrirse» con el escudo arriba (igual que en ui-mando.js) */
const RADIO = 6;         /* metros de figura: más lejos no hay rival */
const CERCA = 1.5;       /* metros de figura entre los dos del duelo: se acercan hasta aquí (las filas del simulador quedan a 3–5 m) */

/* duración (s de batalla) de cada fase */
const DUR = { arma: 0.34, armaB: 0.26, golpe: 0.24, recupera: 0.5, para: 0.42, encaja: 0.5, carga: 0.22, empuje: 0.26, tambalea: 0.8, rehace: 0.35 };

const suave = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const campana = u => Math.sin(Math.PI * Math.max(0, Math.min(1, u)));

export function crearLucha(talla = 1, enContacto = () => true, guardia = () => CERCA*talla) {
  let tPar = -1;
  const azar = f => { f.az = (f.az == null ? (f.idx * 9301 + 49297) % 233280 : (f.az * 9301 + 49297) % 233280); return f.az / 233280; };

  function pon(f, st, Tv, extra) {
    const d=f.du;
    d.st=st;d.t0=Tv;
    // Cada hombre conserva un tempo propio. El peso de la pica se nota
    // al armar y al recoger, y la parada conserva su sincronía con el golpe.
    const ritmo=(f.ritmo||1),pica=f.key==='falange';
    const lento=st==='arma'||st==='armaB'||st==='recupera';
    d.dur=(DUR[st]||.3)*(lento?(pica?1.26:1)/ritmo:1);
    if (extra) Object.assign(d,extra);
  }

  /* Una pareja recíproca por hombre. Conservarla evita que los atacantes
     cambien de blanco a mitad de una estocada por unos centímetros. */
  function emparejar(figs) {
    const L=[[],[]], posibles=[], anteriores=new Map();
    for(const f of figs){
      if(f.du){anteriores.set(f,f.du.rival);f.du.rival=null;}
      if(f.est!==0||!f.lucha)continue;
      f.du ||= {st:'guardia',t0:0,dur:0,espera:0};
      L[f.lado].push(f);
    }
    for(const f of L[0])for(const g of L[1]){
      const d=(g.x-f.x)**2+(g.z-f.z)**2;
      if(d<((f.key==='falange'||g.key==='falange'?RADIO+3:RADIO)*talla)**2 && enContacto(f,g))
        posibles.push({f,g,p:d*(anteriores.get(f)===g?.62:1)});
    }
    posibles.sort((a,b)=>a.p-b.p||a.f.idx-b.f.idx||a.g.idx-b.g.idx);
    for(const {f,g} of posibles){
      if(f.du.rival||g.du.rival)continue;
      f.du.rival=g;g.du.rival=f;
      if(anteriores.get(f)!==g){
        for(const h of [f,g]){
          const d=h.du;
          d.st='guardia';d.acer=0;d.preve=null;d.replica=false;d.contra=false;d.espera=tAnt+.14+azar(h)*.39;
        }
      }
    }
  }

  /* el golpe de f llega a su rival g */
  function impacto(f, g, Tv) {
    if (!g || g.est !== 0 || !g.du) return;
    const s = g.du.st, d = f.du;
    if(g.du.preve===f&&s==='para'){
      g.du.preve=null;g.du.replica=f.key!=='falange'&&azar(g)<.64;
      return;
    }
    if (d.empuja) { pon(g, 'tambalea', Tv, { lado: azar(g) < 0.5 ? -1 : 1 }); return; }
    const libre = s === 'guardia' || s === 'recupera' || s === 'rehace';
    const lee = d.alt === 'bajo' ? 0.4 : 0.55;           /* el golpe bajo se ve venir menos */
    if (libre && azar(g) < lee) pon(g, 'para', Tv);
    else pon(g, 'encaja', Tv, { lado: azar(g) < 0.5 ? -1 : 1 });
  }

  let tAnt = 0;
  function paso(figs, Tv) {
    const dt = Math.max(0, Math.min(0.1, Tv - tAnt)); tAnt = Tv;
    if (tPar < 0 || Tv - tPar > 0.4 || Tv < tPar) { emparejar(figs); tPar = Tv; }
    for (const f of figs) {
      const d = f.du; if (!d) continue;
      const k = 1 - Math.exp(-dt * 3);
      if (!f.lucha || f.est !== 0 || !d.rival || d.rival.est!==0 || !d.rival.lucha) { d.rival=null; d.st = 'guardia'; d.t0 = Tv; d.espera = Tv + 0.3; d.acer = (d.acer || 0) * (1 - k); continue; }
      { const g = d.rival, dx = g.x+(g.fx||0)-f.x-(f.fx||0), dz = g.z+(g.fz||0)-f.z-(f.fz||0), D = Math.hypot(dx, dz) || 1;
        const distancia=guardia(f,g);
        const paso=Math.max(-1.6*talla,Math.min(2.5*talla,(D-distancia)/2));
        d.acer=(d.acer||0)+(paso-(d.acer||0))*(1-Math.exp(-dt*7));
        // Mirar al rival donde se le ve, no donde le tocaría estar.
        const yaw=f.px!=null&&g.px!=null?Math.atan2(g.px-f.px,g.pz-f.pz):Math.atan2(dx,dz),anterior=d.yaw??yaw;
        const giro=Math.atan2(Math.sin(yaw-anterior),Math.cos(yaw-anterior));
        d.yaw=anterior+Math.max(-dt*5,Math.min(dt*5,giro));
        d.ux=Math.sin(d.yaw);d.uz=Math.cos(d.yaw); }
      const u = (Tv - d.t0) / d.dur;
      switch (d.st) {
        case 'guardia':
          if (Tv >= (d.espera || 0)) {
            const g = d.rival.du, ocupado = g && (g.st === 'arma' || g.st === 'armaB' || g.st === 'golpe' || g.st === 'carga' || g.st === 'empuje');
            const r = azar(f);
            // Una espada no alcanza al piquero. El defensor se protege
            // tras el escudo mientras la sarisa mantenga la distancia.
            // Quien aún va de camino a su puesto no lanza el golpe al aire.
            const lejos=f.px!=null&&d.rival.px!=null&&Math.hypot(f.px-d.rival.px,f.pz-d.rival.pz)>guardia(f,d.rival)*1.3;
            if (lejos || ocupado || (d.rival.key==='falange'&&f.key!=='falange')) { d.espera = Tv + 0.12; break; }
            if (r < 0.14 && f.key!=='falange') pon(f, 'carga', Tv, { empuja: true });
            else if (r < 0.86) { const alt = azar(f) < 0.55 ? 'alto' : 'bajo'; pon(f, alt === 'bajo' ? 'armaB' : 'arma', Tv, { alt, empuja: false }); }
            else d.espera = Tv + 0.5 + azar(f) * 0.8;
          }
          break;
        case 'arma': case 'armaB':
          if(u>=1){
            pon(f,'golpe',Tv,{pegado:false});
            const g=d.rival;
            if(['guardia','rehace'].includes(g.du.st)&&azar(g)<(f.key==='falange'?.87:.65)){
              // La defensa llega al punto alto 0,15 s después de levantar el brazo.
              pon(g,'para',Tv,{preve:f});
            }
          }
          break;
        case 'carga': if (u >= 1) pon(f, 'empuje', Tv, { pegado: false }); break;
        case 'golpe': case 'empuje':
          if (!d.pegado && u >= 0.72) { d.pegado = true; impacto(f, d.rival, Tv); }
          if (u >= 1) pon(f, 'recupera', Tv); break;
        case 'para': case 'encaja': case 'tambalea':
          if(u>=1){
            // Tras un desvío, aprovechar el hueco opuesto mientras el
            // adversario recoge su arma. Una réplica nunca salta la guardia.
            if(d.st==='para'&&d.replica&&d.rival.du.st==='recupera'){
              const bajo=d.rival.du.alt!=='bajo';
              pon(f,bajo?'armaB':'arma',Tv,{alt:bajo?'bajo':'alto',replica:false,empuja:false,contra:true});
            }else pon(f,'rehace',Tv,{preve:null,replica:false});
          }
          break;
        case 'recupera': case 'rehace':
          if (u >= 1) { pon(f, 'guardia', Tv); d.espera = Tv + (0.5 + azar(f) * 1.6) / (f.ritmo || 1); } break;
      }
    }
  }

  /* el simulador acaba de matar a f: su rival le ha dado el golpe */
  function muere(f, Tv) {
    const g = f.du && f.du.rival; if (!g || g.est !== 0 || !g.du) return;
    const s = g.du.st; if (s === 'golpe' || s === 'empuje') return;
    pon(g, 'golpe', Tv - DUR.golpe * 0.5, { alt: azar(g) < 0.5 ? 'alto' : 'bajo', empuja: false, pegado: true });
  }

  /* qué clip lleva f y la postura del cuerpo. Devuelve [clip, valor, modo] o null (sin duelo: lo de siempre) */
  function mov(f, Tv) {
    const d = f.du; f.lx = 0; f.cab = 0; f.lad = 0; f.ox = 0; f.oz = 0; f.yawD = null;
    if (d && Math.abs(d.acer) > 0.01 && d.ux != null) { f.ox = d.ux * d.acer; f.oz = d.uz * d.acer; }
    if (!d || !d.rival || !f.lucha || f.est !== 0) return null;
    f.yawD = Math.atan2(d.ux, d.uz);
    const u = Math.max(0, Math.min(1, (Tv - d.t0) / d.dur)), T = talla, bajo = d.alt === 'bajo';
    switch (d.st) {
      case 'arma': case 'armaB':
        f.lx = -0.12 * T * suave(u); f.cab = (bajo ? 0.06 : -0.07) * suave(u);
        return ['golpear', 0.42 * suave(u), 'p'];
      case 'golpe': {
        const k=suave(u/.75);
        // El pie delantero se planta. Solo el torso cede tras el contacto.
        f.lx=T*(-.12+(bajo?.42:.37)*k+.07*campana(Math.min(1,u/.95)));
        f.cab = (bajo ? 0.06 + 0.2 * k : -0.07 + 0.17 * k);
        return ['golpear', 0.42 + 0.2 * u, 'p'];
      }
      case 'recupera':
        if(d.empuja){
          // Volver con el mismo escudo que ha cargado contra el rival.
          f.lx=.27*T*(1-suave(u));f.cab=.11*(1-suave(u));
          return ['cubrirse',PARADA_N*(1-suave(u)),'p'];
        }
        f.lx = (bajo ? 0.3 : 0.25) * T * (1 - suave(u)); f.cab = (bajo ? 0.26 : 0.10) * (1 - suave(u));
        return ['golpear', 0.62 + 0.38 * u, 'p'];
      case 'carga':
        f.lx = -0.18 * T * suave(u); f.cab = -0.05 * suave(u);
        return ['cubrirse', PARADA_N * suave(u), 'p'];
      case 'empuje': {
        const k=suave(u/.72),cede=suave((u-.72)/.28);
        f.lx=T*(-.18+.59*k-.14*cede);f.cab=-.05+.24*k-.08*cede;
        return ['cubrirse', PARADA_N, 'p'];
      }
      case 'para':
        f.lx = -0.16 * T * campana(u); f.cab = -0.08 * campana(u);
        return ['cubrirse',PARADA_N*suave(u/.34)*(1-suave((u-.7)/.3)),'p'];
      case 'encaja':
        f.lx = -0.32 * T * campana(u); f.cab = -0.22 * campana(u); f.lad = 0.1 * (d.lado || 1) * campana(u);
        return ['encajar', u, 'p'];
      case 'tambalea': {
        const k = campana(u), w = Math.sin(u * Math.PI * 3) * (1 - u);
        f.lx = -0.7 * T * k; f.cab = -0.28 * k; f.lad = 0.16 * (d.lado || 1) * w;
        return ['encajar', Math.min(1, u * 1.6), 'p'];
      }
      case 'rehace':
        return ['guardia', Tv + (f.ph || 0), 's'];
      default:
        return ['guardia', Tv + (f.ph || 0), 's'];
    }
  }

  return { paso, muere, mov, estado: f => f.du && f.du.st };
}
