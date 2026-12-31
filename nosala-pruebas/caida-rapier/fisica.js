// Simulación física de caídas del soldado con Rapier3D (@dimforge/rapier3d-compat 0.21.0, Apache 2.0).
// Solo para la prueba en nosala-pruebas/caida-rapier/: no toca cuerpo.js ni mov.js.
import {PA, J, NJ, qmul, qinv, qnor, qrot, qeje, slerp} from '../../nosala/cuerpo.js';
import {TOPES} from '../../nosala/lab/anatomia.js';

const GR = Math.PI / 180;
const {min, max, abs, sin, cos, atan2, hypot, PI, exp} = Math;
const cl = (x, a, b) => max(a, min(b, x));
const ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const add = (a, b, k = 1) => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const norm = v => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0]/l, v[1]/l, v[2]/l]; };
const qI = q => [-q[0], -q[1], -q[2], q[3]];
const qM = (a, b) => { const o = [0, 0, 0, 1]; qmul(o, 0, a, 0, b, 0); return o; };
const qR = (q, v) => { const o = [0, 0, 0]; qrot(o, 0, q, 0, v[0], v[1], v[2]); return o; };
const qN = q => { const o = q.slice(); qnor(o, 0); return o; };
const qS = (a, b, t) => { const o = [0, 0, 0, 1]; slerp(o, 0, a, 0, b, 0, t); return o; };

function qFromTo(a, b) {
  const c = cross(a, b), d = dot(a, b);
  if (d < -0.9999) {
    const ortho = abs(a[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
    const ax = norm(cross(a, ortho));
    return [ax[0], ax[1], ax[2], 0];
  }
  return qN([c[0], c[1], c[2], 1 + d]);
}

function rotVecBetween(qCur, qTgt) {
  let dq = qM(qTgt, qI(qCur));
  if (dq[3] < 0) dq = [-dq[0], -dq[1], -dq[2], -dq[3]];
  const s = hypot(dq[0], dq[1], dq[2]);
  if (s < 1e-6) return [0, 0, 0];
  const ang = 2 * atan2(s, dq[3]);
  const k = ang / s;
  return [dq[0]*k, dq[1]*k, dq[2]*k];
}

function angVelFromQuats(qPrev, qCurr, dt) {
  const rv = rotVecBetween(qPrev, qCurr);
  return [rv[0]/dt, rv[1]/dt, rv[2]/dt];
}

function clampVec(v, m) {
  const l = hypot(v[0], v[1], v[2]);
  return l > m ? [v[0]*m/l, v[1]*m/l, v[2]*m/l] : v;
}

function twistAngle(qRel, axis) {
  let q = qRel;
  if (q[3] < 0) q = [-q[0], -q[1], -q[2], -q[3]];
  const p = q[0]*axis[0] + q[1]*axis[1] + q[2]*axis[2];
  return 2 * atan2(p, q[3]);
}

function capsuleFromTo(RAPIER, a, b, radius, density, friction, restitution) {
  const d = sub(b, a);
  const len = hypot(d[0], d[1], d[2]);
  const hh = max(0.005, len * 0.5 - radius * 0.45);
  const mid = add(a, d, 0.5);
  const q = qFromTo([0, 1, 0], norm(d));
  return RAPIER.ColliderDesc.capsule(hh, radius)
    .setTranslation(mid[0], mid[1], mid[2])
    .setRotation({x: q[0], y: q[1], z: q[2], w: q[3]})
    .setDensity(density)
    .setFriction(friction)
    .setRestitution(restitution);
}

/**
 * Definición de las cuatro caídas de la prueba.
 */
export const CAIDAS = {
  'rodar-atras': {
    titulo: 'Golpe de frente (rodar-atras)',
    haz: 'ruedaat',
    calienta: 0,
    suelta: 0.30,
    dura: 2.07,
    tipo: 'atras',
    empuje: null
  },
  andando: {
    titulo: 'Andando hacia delante',
    haz: 'andar',
    calienta: 90,
    suelta: 0.45,
    dura: 1.95,
    tipo: 'delante',
    empuje: { torsoZ: 0.45, torsoY: -0.20, pitchX: 2.0, pieZ: -1.3 }
  },
  corriendo: {
    titulo: 'Corriendo hacia delante',
    haz: 'correr',
    calienta: 90,
    suelta: 0.40,
    dura: 1.95,
    tipo: 'delante',
    empuje: { torsoZ: 0.30, torsoY: -0.25, pitchX: 2.3, pieZ: -2.2 }
  },
  parado: {
    titulo: 'Desde parado hacia delante',
    haz: 'parado',
    calienta: 30,
    suelta: 0.30,
    dura: 1.95,
    tipo: 'delante',
    empuje: { torsoZ: 1.45, torsoY: -0.10, pitchX: 1.95, pieZ: -0.15 }
  }
};

/**
 * Simula una caída con Rapier3D:
 * - Hasta `cfg.suelta` manda el movimiento de siempre.
 * - Desde ahí manda Rapier heredando velocidad lineal y angular de cada parte.
 * - Todos los anclajes coinciden al milímetro en el instante de entrega (cero tirones).
 * - Codos y rodillas son bisagras físicas (JointData.revolute) con topes de anatomia.js.
 * - Cuello, hombros, espalda, cadera, muñecas y tobillos llevan pares pasivos en los topes de TOPES.
 */
export function simulaCaida(RAPIER, E, AN, baseFrames, cfg, opts = {}) {
  const FPS = 60;
  const SUB = opts.substeps || 2;
  const subDt = 1 / (FPS * SUB);
  const C = E.C;
  const pt = j => [C[j*3], C[j*3+1], C[j*3+2]];
  const LA = AN.LA;

  const sueltaF = min(baseFrames.length - 2, max(2, Math.round(cfg.suelta * FPS)));
  const totalF = Math.round(cfg.dura * FPS);

  const out = [];
  for (let i = 0; i <= sueltaF; i++) {
    const q = baseFrames[i];
    out.push({
      x: q.x, z: q.z, ys: q.ys, g: q.g,
      G: q.G.slice(), X: q.X.slice(), u: q.u, fis: false
    });
  }

  // ---- Mundo Rapier ----
  const world = new RAPIER.World({x: 0, y: -9.81, z: 0});
  world.integrationParameters.dt = subDt;
  world.integrationParameters.numSolverIterations = 14;
  world.integrationParameters.numAdditionalFrictionIterations = 6;
  world.integrationParameters.numInternalPgsIterations = 2;

  // Suelo plano y = 0; el cuerpo solo choca con el suelo para evitar explosiones de autocolisión
  const G_SUELO = (0x0001 << 16) | 0xFFFF;
  const G_CUERPO = (0x0002 << 16) | 0x0001;

  const sueloBody = world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(0, -0.5, 0));
  world.createCollider(
    RAPIER.ColliderDesc.cuboid(80, 0.5, 80)
      .setFriction(0.88)
      .setRestitution(0.01)
      .setCollisionGroups(G_SUELO),
    sueloBody
  );

  const frameJPos = (fr, j) => [fr.x + fr.X[j*3], fr.ys + fr.X[j*3+1], fr.z + fr.X[j*3+2]];
  const frameJQuat = (fr, j) => [fr.G[j*4], fr.G[j*4+1], fr.G[j*4+2], fr.G[j*4+3]];

  const fNow = baseFrames[sueltaF];
  const fPrev = baseFrames[sueltaF - 1];
  const dt0 = 1 / FPS;

  // Desfase de clavículas respecto al pecho en el momento de soltar
  const qChest0 = frameJQuat(fNow, 3);
  const clavOff = {
    L: qM(qI(qChest0), frameJQuat(fNow, J['clavicle.L'])),
    R: qM(qI(qChest0), frameJQuat(fNow, J['clavicle.R']))
  };

  // Posiciones iniciales exactas de cada cuerpo en el instante de entrega:
  // Los cuerpos de tronco/cuello se anclan en su junta proximal (spine05=1, spine02=3, neck01=4)
  // para que las distancias entre anclajes sean EXACTAMENTE 0 en la entrega.
  const bodies = {};
  const bodyMeta = {};

  function addSeg(key, jPos, jQuat, mass, makeColliders, extraDamp = {}) {
    const p0 = frameJPos(fNow, jPos);
    const pPrev = frameJPos(fPrev, jPos);
    const q0 = frameJQuat(fNow, jQuat);
    const qPrev = frameJQuat(fPrev, jQuat);

    const v0 = clampVec([(p0[0]-pPrev[0])/dt0, (p0[1]-pPrev[1])/dt0, (p0[2]-pPrev[2])/dt0], 8);
    const w0 = clampVec(angVelFromQuats(qPrev, q0, dt0), 10);

    const rbDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(p0[0], p0[1], p0[2])
      .setRotation({x: q0[0], y: q0[1], z: q0[2], w: q0[3]})
      .setLinvel(v0[0], v0[1], v0[2])
      .setAngvel({x: w0[0], y: w0[1], z: w0[2]})
      .setLinearDamping(extraDamp.lin ?? 0.35)
      .setAngularDamping(extraDamp.ang ?? 1.8)
      .setCanSleep(false);

    const rb = world.createRigidBody(rbDesc);
    for (const c of makeColliders()) {
      c.setCollisionGroups(G_CUERPO);
      world.createCollider(c, rb);
    }
    const curM = rb.mass();
    if (curM > 1e-4 && mass > curM) rb.setAdditionalMass(mass - curM, true);
    bodies[key] = rb;
    bodyMeta[key] = {jPos, jQuat, mass};
    return rb;
  }

  const FR = 0.85, RE = 0.01;

  // 1. Pelvis (origen en root = 0)
  addSeg('pelvis', 0, 0, 13.0, () => [
    RAPIER.ColliderDesc.cuboid(0.135, 0.085, 0.095)
      .setTranslation(0, 0.00, -0.01)
      .setDensity(1000).setFriction(FR).setRestitution(RE)
  ]);

  // 2. Abdomen (origen en spine05 = 1, orientación spine03 = 2)
  const d13 = sub(pt(3), pt(1));
  addSeg('abdomen', 1, 2, 11.0, () => [
    RAPIER.ColliderDesc.cuboid(0.135, 0.095, 0.095)
      .setTranslation(d13[0]*0.5, d13[1]*0.5, d13[2]*0.5 + 0.01)
      .setDensity(1000).setFriction(FR).setRestitution(RE)
  ]);

  // 3. Pecho (origen en spine02 = 3)
  addSeg('chest', 3, 3, 17.0, () => [
    RAPIER.ColliderDesc.cuboid(0.158, 0.148, 0.118)
      .setTranslation(-0.01, 0.105, 0.042)
      .setDensity(1000).setFriction(FR).setRestitution(RE)
  ]);

  // 4. Cabeza (origen en neck01 = 4, orientación head = 6) -> el cráneo va desplazado d46 = pt(6)-pt(4)
  // Medidas reales AN.MO[6]: y[-0.124..0.073], z[-0.101..0.099], x[-0.074..0.095] respecto a C[6]
  const d46 = sub(pt(6), pt(4));
  addSeg('head', 4, 6, 4.8, () => [
    RAPIER.ColliderDesc.ball(0.112)
      .setTranslation(d46[0] + 0.010, d46[1] - 0.022, d46[2] + 0.002)
      .setDensity(1000).setFriction(0.70).setRestitution(0.01),
    RAPIER.ColliderDesc.ball(0.088)
      .setTranslation(d46[0] + 0.008, d46[1] - 0.052, d46[2] + 0.025)
      .setDensity(300).setFriction(0.70).setRestitution(0.01)
  ], {ang: 2.5});

  // 5-15. Brazos y piernas
  for (const b of LA) {
    const s = b.l, sgn = b.s;

    const dUE = sub(pt(b.e), pt(b.h));
    addSeg('uarm.' + s, b.h, b.h, 2.2, () => [
      capsuleFromTo(RAPIER, [0, 0, 0], dUE, 0.050, 1000, FR, RE)
    ], {ang: 2.0});

    const dEW = sub(pt(b.w), pt(b.e));
    addSeg('farm.' + s, b.e, b.e, 1.4, () => [
      capsuleFromTo(RAPIER, [0, 0, 0], dEW, 0.044, 1000, FR, RE)
    ], {ang: 2.0});

    // Mano: cubre desde la muñeca hasta las puntas de los dedos (AN.MO[wrist]: z hasta 0.171, y hasta -0.132)
    const dHand = [0.082 * sgn, -0.118, 0.158];
    addSeg('hand.' + s, b.w, b.w, 0.55, () => [
      capsuleFromTo(RAPIER, [0, 0, 0], dHand, 0.038, 800, 0.96, 0.01),
      RAPIER.ColliderDesc.ball(0.042)
        .setTranslation(0.038 * sgn, -0.052, 0.078)
        .setDensity(500).setFriction(0.96).setRestitution(0.01)
    ], {ang: 2.8});

    const dUK = sub(pt(b.r), pt(b.u));
    addSeg('thigh.' + s, b.u, b.u, 8.0, () => [
      capsuleFromTo(RAPIER, [0, 0, 0], dUK, 0.076, 1000, FR, RE)
    ], {ang: 1.8});

    const dKF = sub(pt(b.f), pt(b.r));
    addSeg('shin.' + s, b.r, b.r, 3.8, () => [
      capsuleFromTo(RAPIER, [0, 0, 0], dKF, 0.056, 1000, FR, RE)
    ], {ang: 1.8});

    addSeg('foot.' + s, b.f, b.f, 1.1, () => [
      RAPIER.ColliderDesc.cuboid(0.058, 0.044, 0.112)
        .setTranslation(0.025 * sgn, -0.042, 0.087)
        .setDensity(1000).setFriction(0.95).setRestitution(0.01)
    ], {ang: 2.2});
  }

  // ---- Empuje / tropiezo inicial (solo andando, corriendo y parado) ----
  if (cfg.empuje) {
    const e = cfg.empuje;
    const sinG = sin(fNow.g || 0), cosG = cos(fNow.g || 0);
    const fwd = [sinG, 0, cosG];
    const right = [cosG, 0, -sinG];

    for (const k of ['chest', 'abdomen', 'head', 'uarm.L', 'uarm.R', 'farm.L', 'farm.R']) {
      const rb = bodies[k];
      const lv = rb.linvel();
      const mult = k === 'head' ? 1.10 : k === 'chest' ? 1.0 : 0.75;
      rb.setLinvel({
        x: lv.x + fwd[0] * e.torsoZ * mult,
        y: lv.y + e.torsoY * mult,
        z: lv.z + fwd[2] * e.torsoZ * mult
      }, true);
      const av = rb.angvel();
      rb.setAngvel({
        x: av.x + right[0] * e.pitchX,
        y: av.y,
        z: av.z + right[2] * e.pitchX
      }, true);
    }
    if (e.pieZ) {
      const zL = bodies['foot.L'].translation().z, zR = bodies['foot.R'].translation().z;
      const front = zL >= zR ? 'foot.L' : 'foot.R';
      const shin = zL >= zR ? 'shin.L' : 'shin.R';
      for (const k of [front, shin]) {
        const rb = bodies[k];
        const lv = rb.linvel();
        const mult = k === front ? 1.0 : 0.55;
        rb.setLinvel({
          x: lv.x + fwd[0] * e.pieZ * mult,
          y: lv.y,
          z: lv.z + fwd[2] * e.pieZ * mult
        }, true);
      }
    }
  }

  // ---- Articulaciones Rapier con anclajes EXACTOS en el cuadro de entrega ----
  // Calcula el punto de la junta del hijo en el marco local del padre en t = suelta -> error inicial = 0 mm
  const exactAnch1 = (parentKey, childKey) => {
    const bp = bodies[parentKey], bc = bodies[childKey];
    const pp = bp.translation(), pc = bc.translation();
    const qp = bp.rotation();
    const d = qR(qI([qp.x, qp.y, qp.z, qp.w]), [pc.x - pp.x, pc.y - pp.y, pc.z - pp.z]);
    return {x: d[0], y: d[1], z: d[2]};
  };
  const ZERO = {x: 0, y: 0, z: 0};

  function addSpherical(parentKey, childKey) {
    const jd = RAPIER.JointData.spherical(exactAnch1(parentKey, childKey), ZERO);
    const jnt = world.createImpulseJoint(jd, bodies[parentKey], bodies[childKey], true);
    jnt.setContactsEnabled(false);
    return jnt;
  }

  function addRevolute(parentKey, childKey, axis, minRad, maxRad) {
    const jd = RAPIER.JointData.revolute(exactAnch1(parentKey, childKey), ZERO, {x: axis[0], y: axis[1], z: axis[2]});
    const jnt = world.createImpulseJoint(jd, bodies[parentKey], bodies[childKey], true);
    jnt.setContactsEnabled(false);
    jnt.setLimits(minRad, maxRad);
    jnt.configureMotorModel(RAPIER.MotorModel.AccelerationBased);
    return jnt;
  }

  addSpherical('pelvis', 'abdomen');
  addSpherical('abdomen', 'chest');
  addSpherical('chest', 'head');

  // Ángulos en reposo (G = identidad) para calibrar las bisagras de muñeca y tobillo respecto a TOPES
  const Gid = new Float32Array(NJ * 4);
  for (let i = 0; i < NJ; i++) Gid[i*4+3] = 1;
  const ang0 = AN.angulos(Gid);

  const hinges = {};
  for (const b of LA) {
    const s = b.l;
    addSpherical('chest', 'uarm.' + s);

    // Codo: bisagra física estricta con TOPES.codo.dobla = [-5°, 150°]
    const eMin = (-2 * GR) - b.e0;
    const eMax = (145 * GR) - b.e0;
    hinges['codo.' + s] = {
      jnt: addRevolute('uarm.' + s, 'farm.' + s, b.H, eMin, eMax),
      e0: b.e0, axis: b.H, min: eMin, max: eMax
    };

    // Muñeca: bisagra física de flexión/extensión con TOPES.muneca.dobla = [-70°, 80°]
    const wAxis = norm(cross(b.F, b.P_));
    const w0 = ang0['muneca.' + s].dobla * GR;
    const wMin = (-64 * GR) - w0;
    const wMax = (74 * GR) - w0;
    hinges['muneca.' + s] = {
      jnt: addRevolute('farm.' + s, 'hand.' + s, wAxis, wMin, wMax),
      w0, axis: wAxis, min: wMin, max: wMax
    };

    addSpherical('pelvis', 'thigh.' + s);

    // Rodilla: bisagra física estricta con TOPES.rodilla.dobla = [-5°, 150°]
    const kMin = (-2 * GR) - b.k0;
    const kMax = (145 * GR) - b.k0;
    hinges['rodilla.' + s] = {
      jnt: addRevolute('thigh.' + s, 'shin.' + s, b.K, kMin, kMax),
      k0: b.k0, axis: b.K, min: kMin, max: kMax
    };

    // Tobillo: bisagra física de flexión dorsal/plantar con TOPES.tobillo.dobla = [-60°, 40°]
    const aAxis = norm(cross(b.S, b.Z));
    const a0 = ang0['tobillo.' + s].dobla * GR;
    const aMin = (-54 * GR) - a0;
    const aMax = (35 * GR) - a0;
    hinges['tobillo.' + s] = {
      jnt: addRevolute('shin.' + s, 'foot.' + s, aAxis, aMin, aMax),
      a0, axis: aAxis, min: aMin, max: aMax
    };
  }

  const getQ = k => { const r = bodies[k].rotation(); return [r.x, r.y, r.z, r.w]; };
  const getP = k => { const p = bodies[k].translation(); return [p.x, p.y, p.z]; };
  const getW = k => { const w = bodies[k].angvel(); return [w.x, w.y, w.z]; };

  // Par PD acción-reacción entre padre e hijo
  function applyJointPD(parentKey, childKey, qTargetRel, kp, kd, maxT) {
    const bp = bodies[parentKey], bc = bodies[childKey];
    const qp = getQ(parentKey), qc = getQ(childKey);
    const qWantWorld = qM(qp, qTargetRel);
    const err = rotVecBetween(qc, qWantWorld);
    const wp = getW(parentKey), wc = getW(childKey);
    const dw = [wc[0] - wp[0], wc[1] - wp[1], wc[2] - wp[2]];
    const tau = clampVec([
      err[0] * kp - dw[0] * kd,
      err[1] * kp - dw[1] * kd,
      err[2] * kp - dw[2] * kd
    ], maxT);
    bc.addTorque({x: tau[0], y: tau[1], z: tau[2]}, true);
    bp.addTorque({x: -tau[0], y: -tau[1], z: -tau[2]}, true);
  }

  // Extrae G (21×4) desde los 15 cuerpos Rapier
  const Gtmp = new Float32Array(NJ * 4);
  function readG(G, clavFade) {
    const qp = getQ('pelvis'), qa = getQ('abdomen'), qc = getQ('chest'), qh = getQ('head');
    const set4 = (j, q) => { G[j*4]=q[0]; G[j*4+1]=q[1]; G[j*4+2]=q[2]; G[j*4+3]=q[3]; };
    set4(0, qp);
    set4(1, qS(qp, qa, 0.5));
    set4(2, qa);
    set4(3, qc);
    set4(4, qS(qc, qh, 0.33));
    set4(5, qS(qc, qh, 0.67));
    set4(6, qh);
    const clL = qS([0,0,0,1], clavOff.L, clavFade);
    const clR = qS([0,0,0,1], clavOff.R, clavFade);
    set4(J['clavicle.L'], qM(qc, clL));
    set4(J['clavicle.R'], qM(qc, clR));
    for (const s of ['L', 'R']) {
      set4(J['upperarm01.' + s], getQ('uarm.' + s));
      set4(J['lowerarm01.' + s], getQ('farm.' + s));
      set4(J['wrist.' + s], getQ('hand.' + s));
      set4(J['upperleg01.' + s], getQ('thigh.' + s));
      set4(J['lowerleg01.' + s], getQ('shin.' + s));
      set4(J['foot.' + s], getQ('foot.' + s));
    }
  }

  // Topes anatómicos PASIVOS (puro par resorte-amortiguador acción-reacción: NUNCA teletransporta ni explota).
  // Cada signo se comprueba contra el ángulo medido por AN.angulos(G) con una perturbación mínima si hace falta,
  // aquí verificados algebraicamente contra anatomia.js líneas 28-38.
  function applyLimitTorques(clavFade) {
    readG(Gtmp, clavFade);
    const ang = AN.angulos(Gtmp);

    // localAxisPos = eje en el marco del PADRE cuya rotación POSITIVA AUMENTA valDeg
    const springLimit = (parentKey, childKey, valDeg, lo, hi, localAxisPos, kSpring, kDamp, maxT) => {
      const margin = 3.0;
      const loM = lo + margin, hiM = hi - margin;
      let errRad = 0;
      if (valDeg < loM) errRad = (loM - valDeg) * GR;      // >0: girar en +localAxisPos
      else if (valDeg > hiM) errRad = (hiM - valDeg) * GR; // <0: girar en -localAxisPos
      else return;

      const bp = bodies[parentKey], bc = bodies[childKey];
      const qp = getQ(parentKey);
      const axW = norm(qR(qp, localAxisPos));
      const wp = getW(parentKey), wc = getW(childKey);
      const relW = dot(sub(wc, wp), axW);

      // Freno pasivo solo en velocidad angular si intenta salirse más del tope (nunca teletransporta rotación)
      if ((errRad > 0 && relW < 0) || (errRad < 0 && relW > 0)) {
        const cut = -relW * 0.85;
        bc.setAngvel({x: wc[0] + axW[0]*cut, y: wc[1] + axW[1]*cut, z: wc[2] + axW[2]*cut}, true);
      }

      // Par restaurador amortiguado (solo hacia dentro del tope)
      let mag = errRad * kSpring - relW * kDamp;
      if (errRad > 0 && mag < 0) mag = 0;
      if (errRad < 0 && mag > 0) mag = 0;
      mag = cl(mag, -maxT, maxT);

      bc.addTorque({x: axW[0]*mag, y: axW[1]*mag, z: axW[2]*mag}, true);
      bp.addTorque({x: -axW[0]*mag, y: -axW[1]*mag, z: -axW[2]*mag}, true);
    };

    // Espalda (tronco: +X aumenta dobla, -Z aumenta lado, +Y aumenta giro)
    const esp = ang.espalda;
    springLimit('pelvis', 'abdomen', esp.dobla, TOPES.espalda.dobla[0], TOPES.espalda.dobla[1], [1, 0, 0], 180, 26, 110);
    springLimit('abdomen', 'chest',  esp.dobla, TOPES.espalda.dobla[0], TOPES.espalda.dobla[1], [1, 0, 0], 180, 26, 110);
    springLimit('pelvis', 'abdomen', esp.lado,  TOPES.espalda.lado[0],  TOPES.espalda.lado[1],  [0, 0, -1], 160, 24, 95);
    springLimit('abdomen', 'chest',  esp.lado,  TOPES.espalda.lado[0],  TOPES.espalda.lado[1],  [0, 0, -1], 160, 24, 95);
    springLimit('abdomen', 'chest',  esp.giro,  TOPES.espalda.giro[0],  TOPES.espalda.giro[1],  [0, 1, 0], 150, 22, 90);

    // Cuello (chest -> head)
    const cue = ang.cuello;
    springLimit('chest', 'head', cue.dobla, TOPES.cuello.dobla[0], TOPES.cuello.dobla[1], [1, 0, 0], 75, 12, 36);
    springLimit('chest', 'head', cue.lado,  TOPES.cuello.lado[0],  TOPES.cuello.lado[1],  [0, 0, -1], 75, 12, 36);
    springLimit('chest', 'head', cue.giro,  TOPES.cuello.giro[0],  TOPES.cuello.giro[1],  [0, 1, 0], 68, 11, 32);

    for (const b of LA) {
      const s = b.l, sgn = b.s;

      // Hombro: verificado con probe -> +X aumenta atras, [0,0,-sgn] aumenta cruza, -dCur*sgn aumenta giro
      const ho = ang['hombro.' + s];
      springLimit('chest', 'uarm.' + s, ho.atras, TOPES.hombro.atras[0], TOPES.hombro.atras[1], [1, 0, 0], 95, 15, 50);
      springLimit('chest', 'uarm.' + s, ho.cruza, TOPES.hombro.cruza[0], TOPES.hombro.cruza[1], [0, 0, -sgn], 95, 15, 50);
      if (ho.sube <= 80) {
        const dCur = qR(qM(qI(getQ('chest')), getQ('uarm.' + s)), b.U);
        springLimit('chest', 'uarm.' + s, ho.giro, TOPES.hombro.giro[0], TOPES.hombro.giro[1], dCur.map(x => -x * sgn), 65, 11, 34);
      }

      // Muñeca (farm -> hand): cuerpo ligero (0.55 kg), ganancias críticamente amortiguadas sin rebote numérico
      const mu = ang['muneca.' + s];
      const co = ang['codo.' + s];
      springLimit('farm.' + s, 'hand.' + s, mu.dobla, TOPES.muneca.dobla[0], TOPES.muneca.dobla[1], norm(cross(b.F, b.P_)), 14, 2.8, 8);
      springLimit('farm.' + s, 'hand.' + s, mu.lado,  TOPES.muneca.lado[0],  TOPES.muneca.lado[1],  norm(cross(b.F, b.T)),  14, 2.8, 8);
      springLimit('farm.' + s, 'hand.' + s, co.giro,  TOPES.codo.giro[0],    TOPES.codo.giro[1],    b.F.map(x => x * b.gs), 14, 2.8, 8);

      // Cadera: -X aumenta dobla, [0,0,+sgn] aumenta abre, -dTh*sgn aumenta giro
      const ca = ang['cadera.' + s];
      const abreMax = 45 + 30 * cl(ca.dobla / 60, 0, 1);
      springLimit('pelvis', 'thigh.' + s, ca.dobla, TOPES.cadera.dobla[0], TOPES.cadera.dobla[1], [-1, 0, 0], 190, 28, 110);
      springLimit('pelvis', 'thigh.' + s, ca.abre,  TOPES.cadera.abre[0],  abreMax,                [0, 0, sgn], 180, 26, 100);
      const dTh = qR(qM(qI(getQ('pelvis')), getQ('thigh.' + s)), b.Tm);
      springLimit('pelvis', 'thigh.' + s, ca.giro,  TOPES.cadera.giro[0],  TOPES.cadera.giro[1],   dTh.map(x => -x * sgn), 110, 18, 65);

      // Tobillo: ganancias amortiguadas acordes a la inercia del pie (1.1 kg)
      const to = ang['tobillo.' + s];
      springLimit('shin.' + s, 'foot.' + s, to.dobla, TOPES.tobillo.dobla[0], TOPES.tobillo.dobla[1], norm(cross(b.S, b.Z)),       32, 6.0, 18);
      springLimit('shin.' + s, 'foot.' + s, to.lado,  TOPES.tobillo.lado[0],  TOPES.tobillo.lado[1],  norm(cross(b.S, [1, 0, 0])), 30, 5.5, 16);
    }
  }

  // ---- Músculos activos: decaen poco a poco y las manos buscan el suelo ----
  const sinG0 = sin(fNow.g || 0), cosG0 = cos(fNow.g || 0);
  const worldFwd = [sinG0, 0, cosG0];
  const worldLeft = [cosG0, 0, -sinG0];

  function applyActiveMuscles(tFall) {
    // Tono corporal decae de forma progresiva; el reflejo de apoyo dura ~0.85 s y luego cede
    const mTone = 0.14 + 0.86 * exp(-tFall * 1.45);
    const mBrace = 0.12 + 0.88 * (1 - ss(0.25, 1.15, tFall));

    const qChest = getQ('chest');
    const pChest = getP('chest');
    const vChest = bodies.chest.linvel();

    // 1. Tronco y cabeza: reflejo de protección
    if (cfg.tipo === 'atras') {
      // Barbilla al pecho y espalda recogida para proteger la nuca
      applyJointPD('pelvis', 'abdomen', qeje(1, 0, 0, 20 * GR), 54 * mTone, 14 * mTone, 58);
      applyJointPD('abdomen', 'chest',  qeje(1, 0, 0, 22 * GR), 60 * mTone, 16 * mTone, 68);
      applyJointPD('chest', 'head',     qeje(1, 0, 0, 34 * GR), 42 * mBrace, 10 * mBrace, 34);
    } else {
      // Tronco firme sin doblarse como un muñeco; cabeza algo levantada y ladeada
      applyJointPD('pelvis', 'abdomen', qeje(1, 0, 0, 5 * GR),  64 * mTone, 16 * mTone, 70);
      applyJointPD('abdomen', 'chest',  qeje(1, 0, 0, 4 * GR),  70 * mTone, 17 * mTone, 78);
      const qHeadProtect = qM(qeje(1, 0, 0, -28 * GR), qeje(0, 1, 0, 24 * GR));
      applyJointPD('chest', 'head', qHeadProtect, 40 * mBrace, 10 * mBrace, 32);
    }

    // 2. Brazos: las manos buscan activamente el suelo por delante (en mundo, no rotando con el pecho)
    const onBack = cfg.tipo === 'atras' && pChest[1] < 0.34;
    for (const b of LA) {
      const s = b.l, sgn = b.s;
      const pSh = getP('uarm.' + s);
      const pHand = getP('hand.' + s);
      const handTouch = pHand[1] < 0.16;

      let aim;
      if (cfg.tipo === 'atras') {
        if (onBack) {
          // Ya en el suelo: los brazos descansan algo recogidos junto a las costillas, no en cruz
          aim = [
            pSh[0] + worldFwd[0] * 0.22 + worldLeft[0] * (0.28 * sgn),
            0.08,
            pSh[2] + worldFwd[2] * 0.22 + worldLeft[2] * (0.28 * sgn)
          ];
        } else {
          // Cayendo hacia atrás: busca el suelo detrás y a los lados para frenar la cadera
          aim = [
            pSh[0] - worldFwd[0] * 0.28 + worldLeft[0] * (0.34 * sgn),
            0.03,
            pSh[2] - worldFwd[2] * 0.28 + worldLeft[2] * (0.34 * sgn)
          ];
        }
      } else {
        // Caída hacia delante: lanza ambas manos bien adelante de los hombros hacia el suelo
        const reach = cfg.haz === 'correr' ? 0.68 : cfg.haz === 'andar' ? 0.58 : 0.54;
        const speedLead = cl(dot([vChest.x, 0, vChest.z], worldFwd), 0, 4.5) * 0.08;
        aim = [
          pSh[0] + worldFwd[0] * (reach + speedLead) + worldLeft[0] * (0.20 * sgn),
          0.03,
          pSh[2] + worldFwd[2] * (reach + speedLead) + worldLeft[2] * (0.20 * sgn)
        ];
      }

      const targetDirChest = qR(qI(qChest), norm(sub(aim, pSh)));
      const clampedDir = norm([
        cl(targetDirChest[0], sgn > 0 ? -0.20 : -0.95, sgn > 0 ? 0.95 : 0.20),
        cl(targetDirChest[1], -0.98, 0.72),
        cl(targetDirChest[2], -0.35, 0.99)
      ]);
      const qArmRel = qN(qM(qFromTo(b.U, clampedDir), qeje(b.U[0], b.U[1], b.U[2], (cfg.tipo === 'atras' ? 12 : -14) * sgn * GR)));

      // Más energía en el reflejo inicial para sacar los brazos adelante a tiempo incluso corriendo
      const armKp = (onBack ? 24 : handTouch ? 58 : 88) * mBrace;
      const armKd = (onBack ? 7 : handTouch ? 15 : 13) * mBrace;
      const armMax = (onBack ? 22 : 76) * mBrace;
      applyJointPD('chest', 'uarm.' + s, qArmRel, armKp, armKd, armMax);

      // Motor del codo: se extiende (~24°) para alcanzar el suelo, y al tocar aguanta peso cediendo hacia ~92°
      const h = hinges['codo.' + s];
      const yieldK = ss(0.35, 0.95, tFall);
      const targetDoblaDeg = onBack
        ? 48
        : handTouch
          ? (cfg.tipo === 'atras' ? 84 : 52 + 46 * yieldK)
          : (cfg.tipo === 'atras' ? 46 : 24);
      const targetTheta = cl(targetDoblaDeg * GR - h.e0, h.min + 0.04, h.max - 0.04);
      const cStiff = (onBack ? 30 : handTouch ? 115 : 105) * mBrace;
      const cDamp = (onBack ? 10 : handTouch ? 24 : 15) * mBrace;
      h.jnt.configureMotorPosition(targetTheta, cStiff, cDamp);
      h.jnt.setMotorMaxForce((onBack ? 20 : handTouch ? 68 : 54) * mBrace);

      // Muñeca (bisagra Rapier): extendida para apoyar la palma al tocar el suelo
      const hw = hinges['muneca.' + s];
      const wTarget = cl(((onBack ? -10 : handTouch ? -58 : -40) * GR) - hw.w0, hw.min + 0.04, hw.max - 0.04);
      hw.jnt.configureMotorPosition(wTarget, 42 * mBrace, 9 * mBrace);
      hw.jnt.setMotorMaxForce(16 * mBrace);
    }

    // 3. Piernas: tono natural, rodillas ligeramente flexionadas al caer
    for (const b of LA) {
      const s = b.l, sgn = b.s;
      const hipPitch = cfg.tipo === 'atras' ? -52 * GR : -16 * GR;
      const qHip = qM(qeje(1, 0, 0, hipPitch), qeje(0, 0, 1, 6 * sgn * GR));
      applyJointPD('pelvis', 'thigh.' + s, qHip, 44 * mTone, 14 * mTone, 60 * mTone);

      const hk = hinges['rodilla.' + s];
      const kneeTargetDeg = cfg.tipo === 'atras' ? 78 : (tFall < 0.35 ? 26 : 56);
      const kTheta = cl(kneeTargetDeg * GR - hk.k0, hk.min + 0.04, hk.max - 0.04);
      hk.jnt.configureMotorPosition(kTheta, 48 * mTone, 13 * mTone);
      hk.jnt.setMotorMaxForce(48 * mTone);

      const ha = hinges['tobillo.' + s];
      const aTarget = cl(-ha.a0, ha.min + 0.04, ha.max - 0.04);
      ha.jnt.configureMotorPosition(aTarget, 28 * mTone, 7 * mTone);
      ha.jnt.setMotorMaxForce(18 * mTone);
    }
  }

  // ---- Bucle principal de simulación ----
  let physMsTotal = 0;
  let physFrames = 0;

  for (let f = sueltaF + 1; f < totalF; f++) {
    const tFall = (f - sueltaF) / FPS;
    const clavFade = max(0, 1 - tFall * 3.0);

    const t0 = performance.now();
    for (let s = 0; s < SUB; s++) {
      for (const k in bodies) bodies[k].resetTorques(false);
      applyActiveMuscles(tFall + s * subDt);
      applyLimitTorques(clavFade);
      world.step();
    }
    physMsTotal += performance.now() - t0;
    physFrames++;

    const G = new Float32Array(NJ * 4);
    const X = new Float32Array(NJ * 3);
    readG(G, clavFade);
    const pRoot = getP('pelvis');
    E.fk(GToL(G), 0, pRoot[1], 0, G, X);

    out.push({
      x: pRoot[0],
      z: pRoot[2],
      ys: 0,
      g: fNow.g,
      G, X, u: f / FPS, fis: true
    });
  }

  world.free();

  return {
    frames: out,
    sueltaF,
    msPorCuadro: physFrames ? physMsTotal / physFrames : 0
  };
}

function GToL(G) {
  const L = new Float32Array(NJ * 4);
  for (let c = 0; c < 4; c++) L[c] = G[c];
  const invP = [0, 0, 0, 1];
  for (let j = 1; j < NJ; j++) {
    const p = PA[j];
    qinv(invP, 0, G, p * 4);
    qmul(L, j * 4, invP, 0, G, j * 4);
    qnor(L, j * 4);
  }
  return L;
}

/**
 * Mide todas las métricas pedidas en la tarea 006:
 * - hundimiento máximo de manos y cabeza bajo el suelo (cm), medido sobre los puntos reales de piel (AN.MO)
 * - ángulo mayor y menor de codo y rodilla (grados, desde AN.angulos)
 * - excesos respecto a TOPES de anatomia.js (AN.excesos(G))
 * - velocidad máxima de la cabeza (m/s)
 */
export function mideCaida(frames, AN, desdeF = 0) {
  let hundeMano = 0, hundeCabeza = 0;
  let maxCodo = 0, minCodo = 180;
  let maxRodilla = 0, minRodilla = 180;
  let maxVelCab = 0, maxVelCabT = 0;
  let maxExceso = 0, maxExcesoInfo = '', cuadrosConExceso = 0;
  const excesosPorJunta = {};

  const wPos = (fr, j) => [fr.x + fr.X[j*3], fr.ys + fr.X[j*3+1], fr.z + fr.X[j*3+2]];
  const jManos = [J['wrist.L'], J['wrist.R']];
  const jCab = J.head;

  let prevCab = null;
  for (let i = 0; i < frames.length; i++) {
    const fr = frames[i];
    const cab = wPos(fr, jCab);
    if (prevCab && i >= desdeF) {
      const v = hypot(cab[0]-prevCab[0], cab[1]-prevCab[1], cab[2]-prevCab[2]) * 60;
      if (v > maxVelCab) { maxVelCab = v; maxVelCabT = i / 60; }
    }
    prevCab = cab;
    if (i < desdeF) continue;

    for (const jm of jManos) {
      const B = AN.MO[jm];
      if (!B) continue;
      for (let k = 0; k < B.pu.length; k++) {
        const y = AN.pun(fr.G, fr.X, B, k)[1] + fr.ys;
        if (y < 0) hundeMano = max(hundeMano, -y * 100);
      }
    }
    {
      const B = AN.MO[jCab];
      if (B) {
        for (let k = 0; k < B.pu.length; k++) {
          const y = AN.pun(fr.G, fr.X, B, k)[1] + fr.ys;
          if (y < 0) hundeCabeza = max(hundeCabeza, -y * 100);
        }
      }
    }

    const ang = AN.angulos(fr.G);
    for (const l of ['L', 'R']) {
      const c = ang['codo.' + l].dobla;
      const r = ang['rodilla.' + l].dobla;
      maxCodo = max(maxCodo, c); minCodo = min(minCodo, c);
      maxRodilla = max(maxRodilla, r); minRodilla = min(minRodilla, r);
    }

    const ex = AN.excesos(fr.G);
    if (ex.length) {
      cuadrosConExceso++;
      for (const e of ex) {
        const ax = abs(e.x);
        const key = e.q + (e.l ? '.' + e.l : '') + '.' + e.e;
        excesosPorJunta[key] = max(excesosPorJunta[key] || 0, ax);
        if (ax > maxExceso) {
          maxExceso = ax;
          maxExcesoInfo = `${key} (${e.x > 0 ? '+' : ''}${e.x.toFixed(1)}° en ${(i/60).toFixed(2)}s)`;
        }
      }
    }
  }

  return {
    hundeManoCm: hundeMano,
    hundeCabezaCm: hundeCabeza,
    maxCodoDeg: maxCodo,
    minCodoDeg: minCodo,
    maxRodillaDeg: maxRodilla,
    minRodillaDeg: minRodilla,
    maxVelCabMs: maxVelCab,
    maxVelCabT,
    maxExcesoDeg: maxExceso,
    maxExcesoInfo,
    cuadrosConExceso,
    totalCuadros: frames.length - desdeF,
    excesosPorJunta
  };
}
