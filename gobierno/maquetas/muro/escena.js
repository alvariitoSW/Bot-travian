/* AQVILA · OB-P1 · «El muro de hoplitas, de cerca»: la escena. Solo pinta, suena y recoge los dedos: las reglas son de js/batalla/
   (motor.js, duelo.js, tropas.js), que corren también en Node (test/ob-p1-muro.test.mjs).
   Vista principal: el hombro del oficial (casi primera persona), tu hombre en la primera fila. «Arriba» sube a la vista general sin cambiar
   de escena (los mismos hombres, el mismo campo). Mando de la maqueta 5 aprobada («3 A»): pulgar izquierdo mueve el muro; Golpear,
   Escudo (mantén) y Falange (la propia, en dorado). El rival que tienes delante arma el golpe (rojo); si lo paras a tiempo queda abierto (verde).
   Campo, luz y cielo: los de la escena a pie de BT1 (../falange/campo.js y js/gfx/campo-mando.js), con el templo de 0 A.D. en la loma.
   Momentos para las capturas: ?momento=quieto|rojo|verde|choque|caidos|cede|huida (y &vista=arriba|oficial). ?semilla=N. */
import { THREE } from '../../../js/gfx/models.js';
import { MUNDO, prepararLuz, crearCielo, brumaPara, ajustaBruma } from '../../../js/gfx/campo-mando.js';
import { crearCampo } from '../falange/campo.js';
import { loadStaticIndex, loadStatic, staticMesh } from '../../../js/gfx/statics.js';
import { crearBatalla, MURO } from '../../../js/batalla/motor.js';
import { DUELO } from '../../../js/batalla/duelo.js';
import { crearHoplitas } from './soldados.js';
import { crearPolvo } from './polvo.js';
import { crearChispas } from './chispas.js';
import { crearPiloto } from './piloto.js';
import * as Son from '../a-pie/sonido.js';
import { crearBatallaViva, VIVA } from '../../../js/batalla/viva.js';
import { crearVida } from './vida.js';

const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
const BATALLA = Q.has('batalla') && !Q.has('choque30') && !Q.has('momento') && !Q.has('tira');   /* VIVA-2: la batalla entera, sin guion (js/batalla/viva.js) */
/* VIVA-3 · LA VIDA (vida.js): respiran, miran, se vencen con la oleada y se nota a quién han dado. No en los momentos congelados (las pruebas del muro) */
const VIDA = Q.has('momento') || Q.has('tira') || Q.has('sinvida') ? null : crearVida();
const TIRA = Q.get('tira');   /* ?tira=clip: ocho hombres con el mismo movimiento en ocho instantes seguidos (hoja de contactos; &vivo=1 lo anima) */
const PLANO = Q.get('plano') || '', PLANO_D = (Q.get('pd') || '0.75,0.45,0.05,-0.25,0.5,-0.05').split(',').map(Number);   /* v10d: &plano=manos|yelmo; &pd= ajusta el plano de las manos (lado, delante, alto; y adónde mira) */
const CAM = Q.get('cam') ? Q.get('cam').split(',').map(Number) : null, MOMENTO = Q.get('momento') || '', SEMILLA = +(Q.get('semilla') || 7);
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* el suelo: llano donde se lucha (los hombres pisan y = H), la loma detrás de Argos y ondas suaves lejos */
const H = (x, z) => 3.4 * suave(-70, -103, z) * (1 + 0.06 * Math.sin(x * 0.07)) + suave(28, 50, Math.max(Math.abs(x), Math.abs(z))) * (0.22 * Math.sin(x * 0.11 + z * 0.07) * Math.sin(z * 0.045 + 1.3) + 0.6 * suave(30, 90, Math.abs(x)) * Math.sin(z * 0.03));

/* ---------- luz de cine (la de bloque/escena.js): borde de contraluz en el Lambert ---------- */
const LAMBERT_CINE = THREE.ShaderChunk.lights_lambert_pars_fragment
  .replace('varying vec3 vViewPosition;', 'varying vec3 vViewPosition;\nuniform float uBorde;\nuniform float uAmb;\nuniform float uTrasluz;')
  .replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n}', `reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	float fr = pow( 1.0 - saturate( dot( geometryNormal, geometryViewDir ) ), 2.2 ), tras = pow( saturate( dot( - geometryViewDir, directLight.direction ) ), 1.5 ) * smoothstep( -0.3, 0.25, dot( geometryNormal, directLight.direction ) );
	reflectedLight.directDiffuse += directLight.color * fr * tras * uBorde * ( material.diffuseColor * 0.6 + vec3( 0.16, 0.12, 0.08 ) );
}`)
  .replace('reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );', 'reflectedLight.indirectDiffuse += irradiance * uAmb * BRDF_Lambert( material.diffuseColor );');
function cine(sh, borde) { sh.uniforms.uBorde = { value: borde }; sh.uniforms.uAmb = { value: 1 }; sh.uniforms.uTrasluz = { value: 0 }; sh.fragmentShader = sh.fragmentShader.replace('#include <lights_lambert_pars_fragment>', LAMBERT_CINE); }
const sueloCine = sh => cine(sh, 0);

/* ---------- motor de dibujo ---------- */
const lienzo = $('lienzo'), renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); prepararLuz(THREE, renderer);
const escena = new THREE.Scene(); escena.background = new THREE.Color(MUNDO.horiz); escena.fog = new THREE.FogExp2(MUNDO.bruma, brumaPara(40));
const camara = new THREE.PerspectiveCamera(60, 1, 0.08, 12000);
/* OB-P1 v6 · LA TARDE BAJA (imágenes 1 y 2 del usuario): el sol a unos 11 grados, delante y a la derecha; cielo de oro junto al horizonte y azul hondo
   arriba; sombras largas. Se hace AQUÍ, en la escena de la maqueta: js/gfx/campo-mando.js no se toca (pase a Gráficos en el parte) */
/* OB-P1v10b · CONTRALUZ (imagen 1 del usuario): el sol bajo, a ~9 grados, DETRÁS de Argos y a la izquierda de su muro (hacia −x, −z): la cámara de
   cine lo mira de frente, Argos queda a contraluz con un filo de luz en cascos y escudos, y las sombras largas vienen hacia ti */
const SOL = new THREE.Vector3(-0.70, 0.16, -0.70).normalize();
function cieloTarde(tCielo) {
  return new THREE.Mesh(new THREE.SphereGeometry(9000, 40, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uCielo: { value: tCielo }, uSol: { value: SOL }, uH: { value: new THREE.Color('#e9b06c') } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD; uniform sampler2D uCielo; uniform vec3 uSol, uH;
    void main(){ vec3 d = normalize(vD); float e = asin(clamp(d.y, -1.0, 1.0)), s = max(dot(d, uSol), 0.0), az = max(dot(normalize(d.xz + 1e-5), normalize(uSol.xz)), 0.0);
      vec3 c = texture2D(uCielo, vec2(fract((atan(d.z, d.x) - atan(uSol.z, uSol.x)) / 6.2831853 + 0.1), clamp((e + 0.0733) / 1.6441, 0.002, 0.998))).rgb; c = pow(c, vec3(1.3));
      float lum = dot(c, vec3(0.3, 0.59, 0.11)), nube = smoothstep(0.50, 0.85, lum);
      /* CERCA-2 · CA24 · LA MISMA TARDE: lejos del sol ya no hay azul de mediodía: arriba, azul gris y apagado; junto al horizonte, ámbar polvoriento
         (la misma luz que el lado del sol, más flojo). Hacia el sol, el oro de siempre. Misma luminancia que antes: el contraluz (CA7) no cambia */
      vec3 alto = vec3(0.07, 0.09, 0.15), medio = vec3(0.17, 0.17, 0.21), bajo = mix(vec3(0.40, 0.25, 0.14), mix(vec3(0.98, 0.74, 0.46), vec3(1.0, 0.66, 0.30), az), az * az);
      vec3 fondo = mix(bajo, mix(medio, alto, smoothstep(0.04, 0.42, e)), smoothstep(0.01, 0.09 + 0.16 * az * az, e));
      /* las nubes: blancas con sombra azulada lejos del sol; doradas y encendidas cerca de él */
      vec3 nub = mix(vec3(0.54, 0.45, 0.38), vec3(1.0, 0.80, 0.55), az * az) * (0.55 + 0.6 * lum);
      c = mix(fondo, nub, nube * 0.85);
      c = mix(mix(vec3(0.47, 0.30, 0.18), uH, az * az) * mix(0.9, 1.15, az), c, smoothstep(-0.01, 0.06, e));
      /* el halo: un brillo ancho que dora medio cielo, otro medio y el núcleo blanco */
      c += vec3(1.0, 0.58, 0.24) * (pow(s, 5.0) * 0.20 + pow(s, 14.0) * 0.50 + pow(s, 90.0) * 0.20) + vec3(1.0, 0.80, 0.50) * pow(s, 1500.0) * 0.8 + vec3(1.0, 0.94, 0.80) * smoothstep(0.99955, 0.9998, s) * 6.0;   /* disco pequeño blanco-dorado */
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
}
const hemi = new THREE.HemisphereLight(0xb4ada6, 0x6a4c2e, MUNDO.cielo[2] * 0.56); escena.add(hemi);   /* OB-P1 v5: tarde baja: menos luz del cielo, más sol y más cálido, sombras largas. CERCA-2: el cielo de la hemisférica, gris cálido (no azul) */
const luz = new THREE.DirectionalLight(MUNDO.colSol, MUNDO.fuerzaSol * 1.22); luz.color.lerp(new THREE.Color('#ff8a3a'), 0.55); luz.intensity *= 1.12; escena.background.set('#e9b06c'); escena.fog.color.set('#cf9e6a'); luz.position.copy(SOL).multiplyScalar(40); escena.add(luz);
const relleno = new THREE.DirectionalLight(MUNDO.relleno[0], MUNDO.relleno[1]); relleno.position.set(MUNDO.relleno[2], MUNDO.relleno[3], MUNDO.relleno[4]); escena.add(relleno);
relleno.intensity *= 0.6; relleno.color.lerp(new THREE.Color('#ffc890'), 0.4);   /* v10b-2: a contraluz tu muro queda en penumbra cálida (el rebote, más flojo y más cálido) */
const texCielo = new THREE.TextureLoader().load('gobierno/maquetas/testudo-luz-campo/arte/cielo.jpg'); texCielo.colorSpace = THREE.SRGBColorSpace; texCielo.wrapS = THREE.RepeatWrapping; texCielo.generateMipmaps = false; texCielo.minFilter = THREE.LinearFilter;
const cielo = cieloTarde(texCielo); escena.add(cielo);
/* v10b · el resplandor del sol: un brillo aditivo grande a ~95 m hacia el sol. Lo tapan los hombres y el suelo cercano (prueba de hondura):
   dora el aire y la loma lejana, sin velo sobre nadie */
const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,190,110,.7)'); r.addColorStop(0.08, 'rgba(255,160,80,.45)'); r.addColorStop(0.3, 'rgba(255,135,60,.25)'); r.addColorStop(0.6, 'rgba(230,120,50,.1)'); r.addColorStop(1, 'rgba(240,130,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: true, fog: false, opacity: 0.4, toneMapped: false }));
  s.scale.setScalar(110); s.renderOrder = 6; s.frustumCulled = false; escena.add(s); return s; })();
const BRUMA_SOL = new THREE.Color('#f4cf98'), BRUMA_ESP = new THREE.Color('#bcae96'), V_ADEL = new THREE.Vector3();
/* cada cuadro: el halo sigue a la cámara y la bruma se dora cuando miras hacia el sol (dispersión hacia delante) */
function luzDelSol() { ajustaBruma(escena, camara); halo.position.copy(camara.position).addScaledVector(SOL, 95); camara.getWorldDirection(V_ADEL); const f = Math.max(0, V_ADEL.x * SOL.x + V_ADEL.z * SOL.z) / Math.hypot(SOL.x, SOL.z); escena.fog.color.copy(BRUMA_ESP).lerp(BRUMA_SOL, 0.35 + 0.65 * f * f); escena.fog.density = Math.max(escena.fog.density, 0.0022 + 0.0016 * f * f); }   /* perspectiva aérea: lo lejano se funde en bruma clara y cálida, más hacia el sol */
let vertical = false;
const DUELO_CERCA = ['rojo', 'mano', 'duelo'].includes(new URLSearchParams(location.search).get('momento') || '');   /* v10f: el plano cerrado del duelo */
function medir() { const w = innerWidth, h = innerHeight; vertical = h > w; renderer.setSize(w, h, false); camara.aspect = w / h; camara.fov = vertical ? 74 : DUELO_CERCA ? 40 : 58; camara.updateProjectionMatrix(); }
addEventListener('resize', medir); medir();

/* sombras de contacto: una mancha bajo cada hombre de pie (sin mapas de sombra, como en la batalla) */
const sombras = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(0,0,0,.8)'); r.addColorStop(0.55, 'rgba(0,0,0,.4)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const geo = new THREE.PlaneGeometry(1.1, 1.1); geo.rotateX(-Math.PI / 2);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, color: 0x1a1208, opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }), 260);
  m.frustumCulled = false; m.count = 0; m.renderOrder = 1; escena.add(m); return m;
})();
/* la raya del primer choque: tierra pisada y oscura donde se encontraron los dos muros. No es un rótulo: es el suelo. Quien la deja atrás, gana;
   quien se queda detrás de ella, cede; y la comba se lee contra ella */
/* v10b: la raya ya no es tierra oscura: es la LUZ del contacto. Polvo dorado a contraluz a ras de suelo entre los dos muros (aditivo, bajo,
   fino): marca dónde acaba uno y empieza el otro sin mover a nadie */
/* VIVA-7: vuelve a ser TIERRA PISADA (no luz) y sin el velo de pie: desde arriba la luz y el velo se leían como un haz vertical. Queda fija donde chocaron:
   la referencia que tu fila deja atrás (ganas) o recupera (cedes) */
const raya = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, 'rgba(58,44,30,0)'); gr.addColorStop(0.3, 'rgba(62,47,32,.85)'); gr.addColorStop(0.5, 'rgba(50,38,26,1)'); gr.addColorStop(0.7, 'rgba(62,47,32,.85)'); gr.addColorStop(1, 'rgba(58,44,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 64);
  const lado = g.createLinearGradient(0, 0, 256, 0); lado.addColorStop(0, 'rgba(0,0,0,1)'); lado.addColorStop(0.1, 'rgba(0,0,0,0)'); lado.addColorStop(0.9, 'rgba(0,0,0,0)'); lado.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = lado; g.fillRect(0, 0, 256, 64);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { const v = Math.sin(i * 12.9898) * 43758.5453, u = v - Math.floor(v), w = Math.sin(i * 78.233) * 9631.7, q = w - Math.floor(w); g.fillStyle = 'rgba(0,0,0,' + (0.25 + 0.5 * q).toFixed(2) + ')'; g.fillRect(u * 256, q * 64, 3 + 5 * q, 2); }   /* terrones y pisadas: no una banda lisa */
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.6, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  /* el velo de polvo que sube del contacto, de pie: bajo (1,3 m), tenue, y lo tapan los de delante */
  const c2 = document.createElement('canvas'); c2.width = 256; c2.height = 64; const g2 = c2.getContext('2d'), v = g2.createLinearGradient(0, 64, 0, 0);
  v.addColorStop(0, 'rgba(255,200,120,1)'); v.addColorStop(0.35, 'rgba(255,190,110,.45)'); v.addColorStop(1, 'rgba(255,180,100,0)'); g2.fillStyle = v; g2.fillRect(0, 0, 256, 64);
  g2.globalCompositeOperation = 'destination-out'; g2.fillStyle = lado; g2.fillRect(0, 0, 256, 64);
  const t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace;
  const velo = new THREE.Mesh(new THREE.PlaneGeometry(13, 1.3).translate(0, 0.65, 0), new THREE.MeshBasicMaterial({ map: t2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.10, fog: false, toneMapped: false, side: THREE.DoubleSide }));
  velo.visible = false; m.add(velo); m.userData.velo = velo;
  m.renderOrder = 4; m.visible = false; escena.add(m); return m; })();
/* VIVA-7 · EL SUELO GANADO: en cada oleada la línea de contacto deja su huella de tierra pisada (como la raya, más fina) y se queda. Son las referencias
   fijas que tu fila deja atrás o vuelve a pisar: al ceder aparecen delante, entre los escudos; al ganar, pasan bajo tus pies. Hasta 12 */
const HUELLA = (() => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(12, 0.55).rotateX(-Math.PI / 2), raya.material.clone(), 12); m.material.opacity = 0.42; m.count = 0; m.frustumCulled = false; m.renderOrder = 4; m.userData.n = 0; escena.add(m); return m; })();
function huella() { let ax = 0, az = 0, na = 0, bx = 0, bz = 0, nb = 0; for (const h of B.hombres) if (h.vivo && !h.huye && h.fila === 0) { if (h.bando === 'a') { ax += h.x; az += h.z; na++; } else { bx += h.x; bz += h.z; nb++; } }
  if (!na || !nb) return; const x = (ax / na + bx / nb) / 2, z = (az / na + bz / nb) / 2, i = HUELLA.userData.n++ % 12, M = new THREE.Matrix4().compose(new THREE.Vector3(x, H(x, z) + 0.02, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -B.bloque('a').yaw), new THREE.Vector3(1, 1, 1));
  HUELLA.setMatrixAt(i, M); HUELLA.count = Math.min(HUELLA.userData.n, 12); HUELLA.instanceMatrix.needsUpdate = true; (window.__muro.huellas = window.__muro.huellas || []).push([x, z]); }
/* el aro del rival que tienes delante: rojo mientras arma el golpe, verde apagado mientras está abierto. En el suelo, fino y discreto, no encima de nadie */
const aro = new THREE.Mesh(new THREE.RingGeometry(0.54, 0.6, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe0533c, transparent: true, opacity: 0.5, depthWrite: false, fog: false }));
aro.renderOrder = 3; aro.visible = false; escena.add(aro);

/* ---------- la batalla (las reglas) ---------- */
/* OB-P1v10f · EL BORDE DEL ASPIS donde toca la punta rival: el aspis va agarrado por el centro con la mano izquierda (P5 = B), así que su centro es la
   muñeca izquierda algo adelantada hacia el golpe; su plano mira al que ataca. Se prueba el borde cada 15° (radio ≈ 0,44 m) y el chispazo salta en el
   punto del borde más cercano a la punta de su lanza (como se pinta), sin pasar de las «dos» del reloj, entre los que en pantalla quedan lejos (≥ 15 % del alto) del yelmo y de su cuerpo de quien para (la cámara va a
   su espalda: el borde que tapa su cuerpo daría la bola sobre la cabeza). → [x, y, z] o null si no hay cuerpo pintado */
const R_ASPIS = 0.44, _v = new THREE.Vector3();
function bordeAspis(par, atk, ux, uz) {
  const c = HO && HO.cuerpo(par), L = HO && HO.lanzaDe(atk); if (!c || !c.manoL) return null;
  const C = [c.manoL[0] + ux * 0.12, c.manoL[1] + 0.02, c.manoL[2] + uz * 0.12], rx = -uz, rz = ux, P = L ? L.punta : [C[0], C[1] + 1, C[2]];
  const scr = q => { _v.set(q[0], q[1], q[2]).project(camara); return [_v.x * innerWidth / 2, _v.y * innerHeight / 2, _v.z]; }, hd = c.cabeza ? scr(c.cabeza) : null, lejos = 0.15 * innerHeight;
  let mejor = null, sobra = null;
  /* CERCA-2 · si el cuerpo pintado trae el CANTO del aspis (16 vértices del borde de su cara), se usa ese: el chispazo nace en el canto de verdad, no en un círculo supuesto */
  const cantos = []; for (let g = 0; g < 16; g++) if (c['canto' + g]) cantos.push(c['canto' + g]);
  const Cc = cantos.length >= 8 && c.aspisC ? c.aspisC : null;
  if (Cc) { C[0] = Cc[0]; C[1] = Cc[1]; C[2] = Cc[2]; }
  const prueba = Cc ? cantos.map(q => { const o = [q[0] - Cc[0], q[1] - Cc[1], q[2] - Cc[2]], l = Math.hypot(...o) || 1; return [q[0] + o[0] / l * 0.03, q[1] + o[1] / l * 0.03, q[2] + o[2] / l * 0.03, o[1] / l]; })   /* 3 cm por fuera del canto: el chispazo no tapa la cara */
    : Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180, k = Math.cos(a), w = Math.sin(a); return [C[0] + rx * k * R_ASPIS + ux * 0.04, C[1] + w * R_ASPIS, C[2] + rz * k * R_ASPIS + uz * 0.04, w]; });
  for (const p4 of prueba) { const q = p4.slice(0, 3), w = p4[3];
    const d = Math.hypot(q[0] - P[0], q[1] - P[1], q[2] - P[2]), sp = hd ? scr(q) : null, dp = sp ? (sp[1] < hd[1] ? Math.abs(sp[0] - hd[0]) : Math.hypot(sp[0] - hd[0], sp[1] - hd[1])) : 1e9;   /* lejos del yelmo y del cuerpo que cuelga de él (lo que tapa su espalda) */
    if (w > 0.5 || q[1] > c.cabeza[1] - 0.3) continue;   /* del canto de arriba, como mucho a las «dos» o las «diez» del reloj: nunca a la altura del yelmo */
    if (dp >= lejos && (!mejor || d < mejor[0])) mejor = [d, q]; if (!sobra || dp > sobra[0]) sobra = [dp, q]; }
  const q = (mejor || sobra || [0, null])[1], r2 = v => v && v.slice(0, 2).map(n => Math.round(n)); bordeAspis.pant = q && { borde: r2(scr(q)), yelmo: r2(hd), centro: r2(scr(C)), punta: r2(scr(P)) }; bordeAspis.fuera = q && [q[0] - C[0], q[1] - C[1], q[2] - C[2]];   /* CERCA-1: hacia fuera del canto */   /* en px desde el centro de la pantalla (para medir) */
  return q;
}
const CH = crearChispas(escena);   /* v9: las chispas de bronce de tus paradas */
/* CERCA-2 · EL AVISO ES UNA LANZA: la lanza del rival que arma se pinta otra vez encima como una lanza roja que se lee desde el hombro (8–12 m): asta fina
   (2,4 cm) y una punta de hoja (un rombo de 34 × 11 cm, más grande que la de verdad: licencia de juego) en el extremo que va a tu hombre. Con luz propia para
   que se vea redonda, no una cinta plana. Mallas sueltas (no InstancedMesh): la medida de choques no la cuenta. window.__muro.sinAviso la apaga. */
const AVISO = (() => {
  const mat = new THREE.MeshLambertMaterial({ color: '#ff4a2e', emissive: '#b02008', fog: false }), g = new THREE.Group();
  const asta = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8, 1).translate(0, 0.5, 0), mat);   /* de 0 a 1 en Y: se escala al largo */
  const hoja = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0).scale(0.055, 0.17, 0.022).translate(0, 0.1, 0), mat);   /* rombo: la hoja; su base en la punta del asta */
  for (const m of [asta, hoja]) { m.frustumCulled = false; m.renderOrder = 5; g.add(m); }
  g.visible = false; escena.add(g);
  const A = new THREE.Vector3(), Bp = new THREE.Vector3(), U = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  return { g, mat, pon(lz, latido) {
    if (!lz) { g.visible = false; return; }
    A.fromArray(lz.regaton); Bp.fromArray(lz.punta); U.subVectors(Bp, A); const L = U.length(); if (L < 0.1) { g.visible = false; return; } U.divideScalar(L);
    const largo = L - 0.12;   /* el asta acaba donde nace la hoja */
    asta.position.copy(A); asta.quaternion.setFromUnitVectors(Y, U); asta.scale.set(1, largo, 1);
    hoja.position.copy(A).addScaledVector(U, largo); hoja.quaternion.copy(asta.quaternion);
    /* la hoja de canto a la cámara no se ve: se gira sobre el asta para enseñar su cara ancha */
    const ve = camara.position.clone().sub(hoja.position), pr = ve.sub(U.clone().multiplyScalar(ve.dot(U))); if (pr.lengthSq() > 1e-6) { const z = new THREE.Vector3(0, 0, 1).applyQuaternion(hoja.quaternion), a = Math.atan2(z.clone().cross(pr).dot(U), z.dot(pr)); hoja.rotateY(a); }
    mat.emissive.setRGB(0.69 * latido, 0.13 * latido, 0.03 * latido); g.visible = true; } };
})();
let escParon = 1, PILOTO = null, B = null, HO = null, PO = null, pausa = false, vista = Q.get('vista') || null, sacude = 0, paron = 0, fin = null, acum = 0;
/* v10a · lo medible: todo lo que pasa en el duelo queda apuntado en window.__muro (lo lee mide-duelo.mjs y lo mezcla graba-mur.mjs) */
let reloj = 0, tCuadro = 0, nEv = 0, oculta = false, pintar = true, sinAviso = false, modoCH = 0, parDe = null;
const REG = { resp: [], caen: [], relevos: [], sonidos: [], motivos: [], eventos: [], parones: [], tirones: [], fases: [], chispas: [], cam: { min: 99, n: 0, abierto: 0, visto: 0 } };
window.__muro = Object.assign({ listo: false, errores: [] }, REG);
const VARIANTES = { hierro: 4, madera: 4, clava: 2, herido: 5, esfuerzo: 3, escudo: 4 };
/* sue: apunta un sonido (para el vídeo) y lo toca de verdad (en la página). rol: 'clang' (la parada), 'sordo' (la herida), 'apoyo' */
function sue(rol, grupo, v, pan, ev, vivo) { const i = rol === 'clang' ? 2 + (ev || 0) % 2 : 1 + (REG.sonidos.length * 7 + (ev || 0)) % VARIANTES[grupo];   /* el «clang»: solo las dos variantes de hierro que empiezan de golpe */ REG.sonidos.push({ t: tCuadro, grupo, muestra: grupo + i, rol, v, pan: +pan.toFixed(2), ev: ev || 0 }); if (PT.az) PT.ultimo = Math.max(PT.ultimo, tCuadro); if (vivo) try { vivo(); } catch (e) { /* sin sonido */ } }
/* ---------- VIVA-1 · LA PARTITURA DEL CHOQUE DE 30 s (solo con ?choque30=1) ----------
   Los seis momentos de gobierno/specs/BATALLA-VIVA.md («Contenido escrito»): (1) calma: viento y algún bronce suelto; (2) marcha: peán y pasos al
   ritmo del avance de tu muro; (3) «¡Eleleú!» poco antes del contacto; (4) el estruendo del choque, lo más fuerte de la pieza; (5) el fragor: los golpes
   del motor (eventos), golpes y voces sueltas en olas y cada caído con su caída y su quejido; (6) desde la huida: aclamación, pánico lejano y pasos
   que se alejan. Sin bucle de fondo: si pasan más de 0,55 s sin nada desde el choque, se siembra un golpe o una voz.
   Cada nota se apunta en REG.sonidos (instante del reloj, muestra, rol) para el vídeo y suena igual en la página (banco de js/gfx/sonido.js).
   Determinista: la misma semilla da la misma partitura. */
const PASO_M = 0.73;   /* m entre dos pisadas: media zancada de la marcha (soldados.js, zancadas de 'marcha' ≈ 1,46 m) */
const PT = { az: null, hecho: {} };
const azarDe = s => { let a = (s >>> 0) || 1; return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; };
function partituraInicia(sem = SEMILLA) { Object.assign(PT, { marcha: null, rompe: null, olaB: 0, ultOrden: null, az: azarDe(sem * 7919 + 13), hecho: {}, ultimo: -9, dAnt: null, vC: 0, carga: null, choque: null, recorrido: 0, pie: 0, xA: null, zA: null, sigHuye: 23.5, vs: null }); }
/* una nota de la partitura: se apunta y, si hay sonido en la página, suena (r: retraso en s; i: variante fija, desde 1) */
function nota(rol, grupo, v, pan = 0, r = 0, i = 0) {
  const n = (window.Sonido && window.Sonido.BANCO && window.Sonido.BANCO[grupo]) || VARIANTES[grupo] || 1; i = i || 1 + Math.floor(PT.az() * n);
  REG.sonidos.push({ t: +(tCuadro + r).toFixed(4), grupo, muestra: grupo + i, rol, v: +v.toFixed(3), pan: +Math.max(-1, Math.min(1, pan)).toFixed(2), ev: 0 });
  PT.ultimo = Math.max(PT.ultimo, tCuadro + r);
  try { const S = window.Sonido; if (S && Son.listo()) S.muestra(grupo, { v: Math.min(1, v * 1.3), pan, retraso: r, i }); } catch (e) { /* sin sonido */ }
}
/* (4) el choque: todos los escudos a la vez, el empujón, el hierro, la madera, y el clamor de los dos muros */
function chocan() {
  const az = PT.az, al = (x, y) => x + az() * (y - x);
  for (let i = 0; i < 4; i++) nota('choque', 'escudo', al(0.85, 1), al(-0.9, 0.9), i * 0.035 + al(0, 0.03), i + 1);
  nota('choque', 'empuje', 0.95, -0.3, 0.05, 1); nota('choque', 'empuje', 0.9, 0.35, 0.13, 2);
  nota('choque', 'hierro', 0.75, -0.6, 0.02); nota('choque', 'hierro', 0.65, 0.6, 0.1); nota('choque', 'madera', 0.75, 0.2, 0.01); nota('choque', 'madera', 0.65, -0.2, 0.18);
  for (let i = 0; i < 8; i++) nota('choque', i % 2 ? 'escudo' : 'madera', al(0.35, 0.6), al(-1, 1), al(0.2, 0.9));
  nota('choque', 'clamor', 0.8, 0, 0.04); nota('choque', 'masa', 0.45, 0, 0.35);
}
/* (5) un caído del motor (evento 'cae' o B.forzar.mata): su golpe contra el suelo y, encima, su quejido; más fuerte cuanto más cerca de la cámara */
function caeSuena(e) {
  if (!(GUION || BATALLA) || !PT.az) return; const d = Math.hypot(e.x - camara.position.x, e.z - camara.position.z), v = Math.max(0.3, Math.min(0.9, 1.1 - d / 25)), p = pan(e.x, e.z);
  nota('caida', 'caida', v, p); nota('caida', PT.az() < 0.5 ? 'quejido' : 'herido', v * 0.75, p, 0.05);
}
/* cada paso del motor (1/30 s): lo que toca según el segundo y lo que pasa */
function partitura() {
  if (!(GUION || BATALLA) || !B || !PT.az) return;
  const t = B.t, az = PT.az, al = (x, y) => x + az() * (y - x), una = (k, s, fn) => { if (t >= s && !PT.hecho[k]) { PT.hecho[k] = 1; fn(); } };
  /* VIVA-2: en la batalla sin guion, el peán cuenta desde que echa a andar tu muro y la huida desde la rotura (el guion los tiene en su segundo) */
  const tM = BATALLA ? (PT.marcha != null ? t - PT.marcha + 1.0 : -9) : t, tH = BATALLA ? (PT.rompe != null ? t - PT.rompe + 23.3 : -9) : t;
  const unaM = (k, s, fn) => { if (tM >= s && !PT.hecho[k]) { PT.hecho[k] = 1; fn(); } }, unaH = (k, s, fn) => { if (tH >= s && !PT.hecho[k]) { PT.hecho[k] = 1; fn(); } };
  const a = B.bloque('a'), o = B.bloque('b'), d = Math.hypot(a.x - o.x, a.z - o.z);
  if (PT.dAnt != null) PT.vC += ((PT.dAnt - d) * 30 - PT.vC) * 0.2; PT.dAnt = d;
  /* (1) calma */
  if (!BATALLA) una('viento', 0, () => nota('calma', 'viento', 0.5, 0)); una('bronce1', 0.4, () => nota('calma', 'escudo', 0.1, -0.6)); una('bronce2', 1.2, () => nota('calma', 'escudo', 0.08, 0.5));
  /* (2) marcha: una pisada cada PASO_M de lo que avanza de verdad tu muro (la tuya y las de al lado); algún escudo que roza; el peán */
  if (PT.choque == null) {
    if (PT.xA != null) PT.recorrido += Math.hypot(a.x - PT.xA, a.z - PT.zA); PT.xA = a.x; PT.zA = a.z;
    if (PT.recorrido >= PASO_M) { PT.recorrido -= PASO_M; PT.pie ^= 1; const p = PT.pie ? -0.25 : 0.25;
      const kp = BATALLA ? 1.2 : 1; nota('marcha', 'paso', 0.3 * kp, p); nota('marcha', 'paso', 0.12 * kp, -p * 3, al(0.03, 0.09)); nota('marcha', 'paso', 0.09 * kp, p * 3, al(0.06, 0.14));   /* VIVA-7: en la batalla viva los pasos van más presentes */
      if (az() < 0.2) nota('marcha', 'escudo', 0.07, al(-0.8, 0.8), al(0, 0.2)); }
  }
  unaM('pean1', 1.8, () => nota('marcha', 'canto', 0.3, -0.15, 0, 1)); unaM('pean2', 4.1, () => nota('marcha', 'canto', 0.3, 0.15, 0, 2));
  /* (3) el grito de carga: cuando a la velocidad a la que se cierran faltan ≈ 1,3 s para el contacto (los centros quedan a ≈ 1,1 m al trabarse) */
  if (PT.carga == null && PT.choque == null && PT.vC > 0.4 && (d - 1.1) / PT.vC <= 1.25) { PT.carga = t;
    nota('carga', 'coro', 0.85, 0); nota('carga', 'grito', 0.55, -0.4, 0.08); nota('carga', 'grito', 0.5, 0.45, 0.16); nota('carga', 'grito', 0.45, 0, 0.27); nota('carga', 'clamor', 0.4, 0, 0.3); }
  /* (4) el choque: el primer contacto de los dos muros (el motor marca dónde se traban) */
  if (PT.choque == null && a.xC != null) { PT.choque = t; chocan(); }
  /* (5) el fragor: mientras están trabados, golpes y voces sueltas en olas (la ola sube y baja cada ≈ 4 s) y nunca más de 0,55 s callado */
  if (PT.choque != null && t > PT.choque + 0.9 && (BATALLA ? PT.rompe == null : t < 26)) {
    const k = a.cols.filter(c => c.nEmp).length / Math.max(1, a.cols.length), ola = BATALLA ? Math.min(1, 0.35 + PT.olaB + 0.12 * Math.sin((t - PT.choque) * 1.6)) : 0.55 + 0.45 * Math.sin((t - PT.choque) * 1.6), ritmo = (1.2 + 4.5 * k) * ola;
    const hueco = tCuadro - PT.ultimo > 0.55;
    if (hueco || az() < ritmo / 30) {
      const q = az(), g = q < 0.3 ? 'escudo' : q < 0.48 ? 'hierro' : q < 0.62 ? 'madera' : q < 0.74 ? 'empuje' : q < 0.88 ? 'esfuerzo' : 'grito';
      nota('fragor', g, al(0.12, 0.3) * (0.5 + 0.7 * ola) * (g === 'grito' ? 0.7 : 1), al(-0.9, 0.9));
    }
  }
  /* (6) la huida: tu muro aclama, Argos grita de pánico a lo lejos y sus pasos se alejan */
  unaH('panico1', 23.3, () => nota('huida', 'panico', 0.3, 0.55, 0, 1)); unaH('aclama1', 23.6, () => { if (VIDA) VIDA.aclama(B.t, 'a'); nota('aclamacion', 'aclamacion', 0.65, -0.1); nota('aclamacion', 'grito', 0.35, 0.3, 0.4); });
  unaH('panico2', 25.2, () => nota('huida', 'panico', 0.22, -0.5, 0, 2)); unaH('aclama2', 26.3, () => { nota('aclamacion', 'aclamacion', 0.55, 0.15); nota('aclamacion', 'coro', 0.4, 0, 0.6); });
  unaH('panico3', 27.4, () => nota('huida', 'panico', 0.14, 0.3, 0, 3)); unaH('aclama3', 28.6, () => nota('aclamacion', 'aclamacion', 0.45, -0.2));
  if (tH >= PT.sigHuye && tH < 30) { const v = 0.32 * Math.exp(-(tH - 23.5) / 3.2); PT.sigHuye = tH + al(0.22, 0.34); nota('huida', 'paso', Math.max(0.03, v), al(-0.6, 0.6)); }
  if (tH > 23 && (!BATALLA || tH < 34) && tCuadro - PT.ultimo > 0.55) nota('huida', az() < 0.5 ? 'grito' : 'paso', 0.12, al(-0.7, 0.7));
  if (BATALLA) vivaSuena(a, o, d);
}
/* ---------- VIVA-7 · EL SONIDO DE LA BATALLA VIVA (solo con ?batalla=1) ----------
   Nunca silencio muerto: una cama (viento y el murmullo lejano de los dos ejércitos) que no se corta; la marcha con peán encadenado, aulós, roce de
   armas, respiración de los de al lado y pasos; Argos que canta y golpea los escudos al acercarse (también si tu muro está quieto); la crisis, con
   cuerno, gritos de alarma y el fragor doblado por el ala que cede; y el jadeo tras «¡Empujad!». Todo apuntado con nota()/dice() (lo mezclan los grabadores). */
function vivaSuena(a, o, d) {
  const S = PT.vs || (PT.vs = { r: azarDe(SEMILLA * 31 + 5), cv: -9, cm: -9, pean: -9, nPean: 0, aul: -9, nAul: 0, roce: -9, resp: -9, enSig: -9, enPean: -9, jad: -9, cri: null, crT: -9, xa: null, za: null, xo: null, zo: null, tB: null, vA: 0, vO: 0 });
  const r = S.r, al = (x, y) => x + r() * (y - x), ahora = tCuadro, t = B.t, dt = S.tB == null ? 0 : t - S.tB; S.tB = t;
  if (dt > 0) { if (S.xa != null) { S.vA += (Math.hypot(a.x - S.xa, a.z - S.za) / dt - S.vA) * 0.1; S.vO += (Math.hypot(o.x - S.xo, o.z - S.zo) / dt - S.vO) * 0.1; } S.xa = a.x; S.za = a.z; S.xo = o.x; S.zo = o.z; }
  /* 1 · la cama: viento y murmullo lejano, sin cortes (las muestras duran 9 s; se pisan un poco) */
  if (ahora >= S.cv) { nota('cama', 'viento', 0.14, al(-0.3, 0.3), 0, 1); S.cv = ahora + 8.2; }
  if (ahora >= S.cm) { nota('cama', 'masa', PT.choque == null ? 0.1 : 0.08, al(-0.2, 0.2), 0, 1); S.cm = ahora + 8.8; }
  const antes = PT.choque == null && PT.rompe == null;
  /* 2 · la marcha: mientras tu muro anda */
  if (antes && PT.marcha != null && S.vA > 0.3) {
    if (ahora >= S.pean) { nota('marcha', 'canto', 0.14, al(-0.2, 0.2), 0, 1 + S.nPean % 2); S.nPean++; S.pean = ahora + (S.nPean % 3 ? 2.25 : 3.6); }   /* dos frases seguidas y un respiro corto */
    if (ahora >= S.aul) { nota('marcha', 'aulos', 0.12, 0.25 * (S.nAul % 2 ? 1 : -1), 0, 1 + S.nAul % 2); S.aul = ahora + (S.nAul % 2 ? 6.9 : 7.3); S.nAul++; }
    if (ahora >= S.roce) { S.roce = ahora + al(0.35, 0.7); const q = r(); nota('marcha', q < 0.45 ? 'escudo' : q < 0.8 ? 'madera' : 'hierro', al(0.05, 0.1), al(-0.9, 0.9), 0, 1 + Math.floor(r() * 4)); }
    if (ahora >= S.resp) { S.resp = ahora + al(2.2, 3.2); nota('marcha', 'esfuerzo', al(0.1, 0.16), al(-0.8, 0.8), 0, 1 + Math.floor(r() * 3)); }
  }
  /* 3 · Argos al acercarse: golpea los escudos a compás y canta a lo lejos, esté tu muro quieto o no */
  if (antes && S.vO > 0.3 && d < 70) {
    const k = Math.max(0.25, 1 - d / 70);
    if (ahora >= S.enSig) { S.enSig = ahora + al(0.8, 0.95); nota('enemigo', 'escudo', 0.1 + 0.2 * k, 0.55, 0, 1 + Math.floor(r() * 4)); if (r() < 0.5) nota('enemigo', 'madera', 0.08 + 0.12 * k, 0.4, 0.12, 1 + Math.floor(r() * 4)); }
    if (ahora >= S.enPean) { S.enPean = ahora + 2.7; nota('enemigo', 'canto', 0.1 + 0.2 * k, -0.55, 0, 1 + S.nPean % 2); }
  }
  /* 4 · la crisis: el fragor se dobla por el ala que cede mientras dura (misma regla que la imagen: hasta el crisisFin de viva.js o que el bloque rompa) */
  if (S.cri) {
    const c = S.cri, h0 = B.hombres.find(h => h.bando === c.bando), bl = h0 && h0.bloque;
    if (!bl || bl.roto || !CRI[c.bando]) { nota('crisis', 'esfuerzo', 0.35, c.p * 0.5, 0, 1 + Math.floor(r() * 3)); nota('crisis', 'esfuerzo', 0.28, c.p * 0.4, 0.5, 1 + Math.floor(r() * 3)); S.cri = null; }
    else if (ahora >= S.crT) { const k = Math.min(1, (t - c.t) / 1.5); S.crT = ahora + al(0.12, 0.22); const q = r(), g = q < 0.3 ? 'escudo' : q < 0.5 ? 'hierro' : q < 0.65 ? 'empuje' : q < 0.8 ? 'madera' : 'grito';
      nota('crisis', g, al(0.2, 0.32) * k * (g === 'grito' ? 0.7 : 1), c.p * al(0.55, 1), 0, 1 + Math.floor(r() * 2)); }
  }
  /* 5 · el jadeo: mientras empujas se les oye respirar, y cuando se cansan, más */
  const m = V && V.fase !== 'fin' ? V.estado().a.modo : null;
  if ((m === 'empuja' || m === 'jadea') && ahora >= S.jad) { S.jad = ahora + (m === 'jadea' ? 1.4 : 2.1); nota('jadeo', 'esfuerzo', m === 'jadea' ? 0.5 : 0.34, al(-0.7, 0.7), 0, 1 + Math.floor(r() * 3)); }
}
/* ING1 · un motivo de la moral (evento 'motivo' de viva.js) se oye: el quejido de los vecinos del que cae, el grito del ala que cede, el pánico de
   los que huyen. Los de Argos, más bajos (están enfrente). Queda en REG.motivos (con el instante del reloj) para medirlo contra REG.sonidos.
   ING1b (examen: «el grito de flanco va a compás, cada 4,0 s»): el del flanco sale a destiempo (0–1,6 s tarde), con una, dos o tres voces y su volumen. */
function motivoSuena(e) {
  if (!e.sonido || !PT.az) return;
  const lejos = e.x != null ? Math.hypot(e.x - camara.position.x, e.z - camara.position.z) : 8, k = (e.bando === 'a' ? 1 : 0.7) * Math.max(0.45, Math.min(1, 1.15 - lejos / 30));
  const p = e.x != null ? pan(e.x, e.z) : ((e.bando === 'a') === (e.lado === 'der') ? 0.6 : -0.6);
  const az = PT.az(), tras = (e.sonido.tras || 0) + (e.motivo === 'flanco' ? az * 1.6 : e.motivo === 'vecino' ? az * 0.3 : 0);
  nota('motivo', e.sonido.grupo, e.sonido.v * k * (e.motivo === 'flanco' ? 0.75 + 0.4 * PT.az() : 1), p, tras);
  if (e.motivo === 'flanco') { const n = PT.az() < 0.35 ? 0 : PT.az() < 0.7 ? 1 : 2;
    for (let j = 1; j <= n; j++) nota('motivo', PT.az() < 0.5 ? e.sonido.grupo : 'herido', e.sonido.v * k * (0.75 - 0.15 * j), p * (0.8 - 0.25 * j), tras + 0.2 + 0.35 * j * (0.6 + PT.az())); }
  REG.motivos.push({ t: tCuadro, tB: B.t, motivo: e.motivo, bando: e.bando, grupo: e.sonido.grupo });
}
/* VIVA-7: empieza una crisis (evento 'crisis' del diario): cuerno, gritos de alarma y, desde ya, el fragor doblado por ese lado */
function crisisSuena(e) {
  const p = (e.bando === 'a') === (e.lado === 'der') ? 0.7 : -0.7, S = PT.vs;
  if (S) { S.cri = { t: B.t, bando: e.bando, lado: e.lado, p }; S.crT = 0; }
  if (e.bando === 'a') {   /* tu ala cede: cuerno grave, «¡Cubrid el flanco!» / «¡Aguantad!» y el coro que se cierra */
    nota('crisis', 'cuerno', 0.6, p * 0.4, 0, 2); nota('crisis', 'coro', 0.7, p, 0.35, 1); nota('crisis', 'grito', 0.6, p, 0.6, 2); nota('crisis', 'masa', 0.4, p, 0.2, 1);
    dice(PT.az() < 0.5 ? 'gr-flanco-20' : 'gr-flanco-21', 0.95, 0.5); dice(PT.az() < 0.5 ? 'gr-aguantar-13' : 'gr-aguantar-14', 0.95, 2.1);
  } else {   /* el ala de Argos cede: cuerno agudo nuestro, gritos de ánimo y aclamación */
    nota('crisis', 'cuerno', 0.5, -p * 0.4, 0, 1); nota('crisis', 'aclamacion', 0.55, -p, 0.6, 1); nota('crisis', 'coro', 0.6, -p, 0.2, 1);
    dice(PT.az() < 0.5 ? 'gr-enemigo-cede-29' : 'gr-enemigo-cede-30', 0.9, 0.8);
  }
}
const CAM_MIN = 1.25;   /* m mínimos entre la cámara del hombro y el yelmo de tu hombre */
const TU = { col: 7 };   /* tu hombre: la primera fila, la punta derecha (el sitio del jefe en la falange griega: Tucídides 5.71; Heródoto 6.111) */
function nueva({ za = 9, zb = -9, filasB = 8, semilla = SEMILLA } = {}) {
  B = crearBatalla({ semilla, vivo: (MOMENTO === 'mano' && Q.has('vivo')) || (!MOMENTO && !Q.has('choque30')), bloques: [   /* CERCA-1: lo vivo, en el duelo jugable y en «Jugar» */
    { id: 'a', bando: 'a', tropa: 'hoplita', frente: 8, filas: 8, x: 0, z: za, yaw: 0 },
    { id: 'b', bando: 'b', tropa: 'hoplita', frente: 8, filas: filasB, x: 0, z: zb, yaw: Math.PI }], tu: { bloque: 'a', col: TU.col } });
  B.orden('b', { avance: 1 }); fin = null; raya.visible = false; if (PO) { PO.limpia(); PO.tPrimer = null; } $('bRepite').hidden = true; window.__muro.B = B;
  PILOTO = Q.has('piloto') ? crearPiloto(B, Q.has('psem') ? { semilla: +Q.get('psem') } : {}) : null;   /* CERCA-2: &psem=n, otra semilla del piloto */
}
const quietos = () => { for (const h of B.hombres) h.d = { fase: 'guardia', sig: 1e9 }; };
const correr = (s, fn) => { for (let i = 0; i < Math.round(s * 30); i++) { const e = B.paso(1 / 30); guion(); eventos(e, true); if (fn) fn(e); if (PO) { polvoChoque(1 / 30); PO.paso(1 / 30, camara); } } };
/* polvo donde se tocan las columnas (también al simular un momento) */
function polvoChoque(dt) { if (PO) PO.calma = GUION ? suave(16, 18.5, B.t) : 0; if (fin || !PO) return; for (const b of B.bloques) for (const c of b.cols) if (c.nEmp && c.ids[0] && Math.random() < dt * 1.2) { const h = c.ids[0]; PO.sopla(h.x + Math.sin(b.yaw) * 0.85, H(h.x, h.z), h.z - Math.cos(b.yaw) * 0.85, 0.45); } 
  /* VIVA-5 · CA23 · el golpe de polvo: la primera vez que una columna toca al rival, una bocanada baja a lo largo de su frente */
  for (const b of B.bloques) b.cols.forEach((c, i) => { const k = b.id + ':' + i, h = c.ids[0]; if (!c.nEmp || !h || PO.tocadas.has(k)) return; PO.tocadas.add(k); if (PO.tPrimer == null) PO.tPrimer = B.t;
    const fx = Math.sin(b.yaw), fz = -Math.cos(b.yaw), x = h.x + fx * 0.75, z = h.z + fz * 0.75; PO.linea(x, H(x, z), z, -fz, fx, 1.6, 1, fx, fz); });
  /* VIVA-5 · CA23 · polvo en los pies: los que andan (> 0,3 m/s) levantan una bocanada pequeña; más en la 1.ª y la última fila (las que se ven) */
  for (const h of B.hombres) { if (!h.vivo || Math.hypot(h.vx || 0, h.vz || 0) < 0.3) continue; const cola = h.bloque && h.fila === h.bloque.filas - 1;
    if (Math.random() < dt * (h.fila === 0 ? 2.2 : cola ? 1.1 : 0.15)) PO.pisa(h.x, H(h.x, h.z), h.z, Math.min(1, Math.hypot(h.vx, h.vz) / 1.5), h.vx, h.vz); }
}
/* los momentos de las capturas: se simulan al cargar y se congelan */
function momento(m) {
  const C = MURO.contacto / 2;
  if (m === 'quieto' || m === 'rojo' || m === 'verde') {
    nueva({ za: C, zb: -C }); B.orden('b', { avance: 0 }); quietos(); correr(1.2);
    const yo = B.tu.hombre(), r = B.rivalDe(yo);
    if (r && m === 'rojo') { r.d = { fase: 'arma', t0: B.t - DUELO.arma * 0.75, fin: B.t + DUELO.arma * 0.25, rival: yo.id }; }
    if (r && m === 'verde') { r.d = { fase: 'abierto', hasta: B.t + 0.75 }; B.tu.escudo(true); yo.d = { fase: 'guardia', sig: 1e9 }; }
    if (r && (m === 'rojo' || m === 'verde')) { const w = B.paso(1 / 30); if (m === 'verde') r.d = { fase: 'abierto', hasta: B.t + 0.6 }; else r.d.fin = B.t + DUELO.arma * 0.2; yo.rival = r; }
  } else if (m === 'mano') {       /* v10a · el duelo a mano: tu hombre sin auto, Argos ataca cuando le toca (lo juega el jugador, o el piloto con &piloto=1) */
    nueva({ za: C, zb: -C, semilla: window.__muro.semilla || SEMILLA }); B.orden('b', { avance: 0 }); correr(1.0);
  } else if (m === 'duelo') {      /* trabados y luchando solos (para el vídeo del duelo de cerca) */
    nueva({ za: C, zb: -C }); B.orden('b', { avance: 0 }); B.tu.auto = true; correr(1.0);
  } else if (m === 'marcha') {     /* los dos muros andan uno contra otro (para el vídeo del choque) */
    nueva({ za: 5.6, zb: -5.6 }); B.orden('a', { avance: 1 }); B.tu.auto = true; correr(0.4);
  } else if (m === 'choque') {
    nueva({ za: 4.2, zb: -4.2 }); B.orden('a', { avance: 1 }); let k = 0;
    while (!B.bloque('a').cols.some(c => c.tChoque != null) && k++ < 300) correr(1 / 30);
    correr(1.3);
  } else if (m === 'caidos') {
    nueva({ za: C, zb: -C, semilla: 5 }); B.orden('b', { avance: 0.6 }); B.orden('a', { avance: 0.6 }); B.tu.auto = true; correr(1);
    const yo = B.tu.hombre(), mata = (b, cols) => { for (const c of cols) { const h = B.bloque(b).cols[c].ids[0]; if (h && h !== yo) { const r = B.rivalDe(h) || { x: h.x, z: h.z + (b === 'a' ? -1 : 1), id: '?' }; B.forzar.mata(h, r); } } };
    mata('b', [0, 1, 3, 4]); correr(0.4); mata('a', [5]); B.orden('a', { avance: 0 }); B.orden('b', { avance: 0 }); B.forzar.cansa('b', [1, 2, 3, 4, 5, 6], 0.8); correr(0.6); mata('b', [2, 6]); correr(2); B.orden('b', { avance: -0.7 }); B.orden('a', { avance: 0 }); correr(3.5); B.orden('b', { avance: 0 }); correr(0.6); B.tu.auto = false;
  } else if (m === 'cede') {
    nueva({ za: C + 0.5, zb: -C - 0.5, semilla: 9 }); B.orden('a', { avance: 1 }); B.orden('b', { avance: 0.7 }); B.tu.auto = true; correr(1.5);
    B.forzar.vacia('b', [5, 6, 7], 3); B.forzar.cansa('b', [5, 6, 7], 0.9); correr(13); B.tu.auto = false; vista = vista || 'arriba';
  } else if (m === 'huida') {
    nueva({ za: C + 0.5, zb: -C - 0.5, semilla: 9 }); B.orden('a', { avance: 1 }); B.tu.auto = true; correr(4); B.forzar.moral('b', 1, 'bajas'); correr(3.6); B.tu.auto = false; vista = vista || 'arriba';
  }
  pausa = !Q.has('vivo');   /* &vivo=1: el momento sigue andando (para los vídeos) */
}

/* ---------- OB-P1v7 · EL CHOQUE DE 30 s, SEGUIDO (?choque30=1; &t=N lo congela en el segundo N) ----------
   Guion de gobierno/estudios/OB-P1v7-plan.md: acercarse al paso (Tucídides 5.70) · bajar lanzas · choque · empuje y golpes (Jenofonte,
   Helénicas 4.3.19: «chocaron los escudos, empujaban, luchaban, mataban, morían») · caídos · el ala derecha de Argos cede · huida.
   Las reglas son las del motor; el guion solo da las órdenes y empuja la moral en su segundo, y lleva la cámara de cine. */
const LEJOS = () => vista === 'arriba' || vista === 'cine';   /* sin tu hombre oculto ni aro: las vistas de fuera */
const GUION = Q.has('choque30'), T_GUION = Q.has('t') ? +Q.get('t') : null;
const FASES = [[0, 'Avanzan'], [8, 'Escudo contra escudo'], [16, 'Caen los primeros'], [24, 'Se rompe y huye']];   /* v10b: cuatro rótulos cortos (CA6) */
let hecho = {};
function guionInicia() {
  hecho = {}; muere = {}; partituraInicia(); nueva({ za: 9.6, zb: -9.6, semilla: SEMILLA }); B.orden('a', { avance: 1 }); B.orden('b', { avance: 1 }); B.tu.auto = true;
}
/* las órdenes en su segundo (por el reloj de la batalla: lo mismo a tiempo real que simulado) */
function guion() {
  if (!GUION || !B) return; const t = B.t, una = (k, s, fn) => { if (t >= s && !hecho[k]) { hecho[k] = 1; fn(); } };
  /* OB-P1v8 · que cada rótulo sea verdad en la imagen (examen 3): caen hombres en el choque y en el empuje (el rival arma la lanzada y mata: se
     ve venir), Argos se comba por su derecha a los 21 s, y la huida empieza por sus últimas filas antes de que el muro se rompa */
  const cab = (b, c) => { const h = B.bloque(b).cols[c].ids[0]; return h && h.vivo && h !== B.tu.hombre() ? h : null; };
  const cae = (k, s, b, c) => { una(k, s, () => { const h = cab(b, c); if (h) { muere[h.id] = s + 1.4; B.forzar.lanzada(h); } }); };
  /* el que no cayó a la lanzada (se la paró el de al lado o se movió) cae igual poco después: el guion manda. Cada muerto, en otra columna o
     cuando la línea ya se ha movido (si no, los cuerpos caen unos sobre otros) */
  for (const id in muere) if (t >= muere[id]) { const h = B.porId(id); delete muere[id]; if (h && h.vivo) B.forzar.mata(h, B.rivalDe(h)); }
  cae('m1', 9.2, 'b', 3); cae('m3', 11.5, 'b', 6); cae('m4', 13.2, 'b', 1); cae('m6', 15.6, 'b', 5);
  una('cansa', 15, () => B.forzar.cansa('b', [4, 5, 6, 7], 0.85));
  /* a los 16 tu muro se para y ya no avanza: nadie pisa a los caídos, y no se persigue lejos (Tucídides 5.73: los espartanos no persiguen mucho) */
  una('alto', 16, () => B.orden('a', { avance: 0 }));
  /* 17–21: caen los primeros de su ala derecha, uno tras otro */
  cae('m7', 17.0, 'b', 7); cae('m8', 17.7, 'b', 4); cae('m10', 18.6, 'b', 2); cae('m11', 19.4, 'a', 6); cae('m12', 20.2, 'b', 6);
  /* 21: cede por su derecha (columnas 4–7 de Argos, la más abierta la que más) y tu ala izquierda le sigue: la línea se comba */
  una('cede', 20.6, () => { B.forzar.moral('b', 0.22, 'cede terreno'); B.orden('b', { avance: -0.4 }); B.forzar.cede('b', { 3: 0.1, 4: 0.3, 5: 0.55, 6: 0.75, 7: 0.9 }); B.orden('a', { avance: 0.7 }); });
  cae('m13', 22.0, 'b', 7); cae('m14', 23.0, 'b', 5);
  /* 23–25: se ve venir: los de la última fila de su derecha miran atrás y echan a correr, uno y luego otro */
  for (const [k, s, c, q] of [['h1', 23.2, 7, 0], ['h2', 23.7, 6, 0], ['h3', 24.2, 7, 1], ['h4', 24.6, 5, 0]]) una(k, s, () => { const ids = B.bloque('b').cols[c].ids; B.forzar.huye(ids[ids.length - 1 - q] || null); });
  una('rompe', 25, () => B.forzar.moral('b', 1, 'bajas'));   /* forzada RESTA de la moral (motor.js): 1 la hunde */
}
let muere = {};
const faseDe = t => { let f = FASES[0]; for (const x of FASES) if (t >= x[0]) f = x; return f; };
/* la cámara de cine: claves [segundo, posición (a la derecha, alto, adelante), mira (lo mismo)] respecto al punto de choque */
/* v10b: de 0 a 15 s la cámara va a tu derecha y algo detrás de tu muro, mirando en diagonal hacia Argos y el sol (contraluz) */
const CINE = [[0, [12, 3.0, -6], [0, 2.1, 1.5]], [6, [9, 2.6, -5.5], [-0.5, 2.0, 1.2]], [9, [7.5, 2.4, -4.5], [-1.2, 1.9, 1.0]],
  /* v10b-3 (imagen 2): de 11 a 15 s, a la altura de un hombre, por tu flanco derecho y casi a lo largo del contacto: los dos muros de lado,
     fugando en diagonal, las lanzas de la 1.ª fila recortadas contra el halo y el sol en el borde, detrás de Argos */
  [11.5, [5.4, 1.75, -1.4], [-7, 1.3, 0.4]], [15, [5.2, 1.85, -1.3], [-7, 1.25, 0.4]], [18.5, [-6, 5.0, -7], [-3.2, 0.4, 0.4]], [21.5, [-10, 6.5, -5], [-4.2, 0.2, -0.8]], [25, [-2.5, 4.6, -10], [-1.5, 0.8, 8]], [30, [-1.5, 4.2, -9], [-1, 0.6, 10]]];   /* OB-P1v10e · CA17: de 25 s en adelante, baja y por detrás de tu muro: tus hombres de espaldas en primer término y Argos huyendo al fondo (nada de cenital) */
/* OB-P1v8: de los 15 s en adelante la cámara se pasa a TU IZQUIERDA (la derecha de Argos), por detrás de tu muro: ahí caen sus hombres y ahí se comba */
/* en vertical, de 3/4 por detrás de tu muro y alto: las filas de los dos muros se apilan a lo alto de la pantalla (se ve lo hondo) */
/* OB-P1v9: entre 9 y 15 s, más alta y corrida a tu derecha: la línea del choque se ve como una raya entre los dos muros */
const CINE_V = [[0, [3.5, 6.5, -15], [0, 0.6, 0]], [6, [3, 5, -11], [0, 0.8, 0]], [9, [4.2, 5.6, -7], [0.2, 0.7, 0.8]],
  [15, [3.4, 5.8, -8], [-0.6, 0.7, 0.5]], [19, [-2.5, 5.5, -9], [-2.2, 0.4, 0]], [21.5, [-4, 9, -10.5], [-2.2, 0, -0.8]], [25, [-3, 14, -12], [-0.5, 0, -3]], [30, [-2, 16, -13], [0, 0, -6]]];
/* OB-P1v10f · LA MISMA TARDE TODO EL CHOQUE (examen OB-P1x: a los 19 s la cámara miraba al suelo, lejos del sol: «otro juego»). En horizontal,
   de 15 s en adelante la cámara se pone casi de espaldas al sol respecto a lo que mira (a 0,5 rad, como de 11 a 15 s) y algo alta; siempre el sol
   dentro del plano (giro ≤ 0,75 rad) y la mirada nunca tan baja que se pierda el cielo. En vertical, lo mismo entre 8 y 17 s (el contacto) */
function contraluz(p, m, t) {
  const sl = Math.hypot(SOL.x, SOL.z), ux = SOL.x / sl, uz = SOL.z / sl, as = Math.atan2(uz, ux);
  const w = vertical ? 0 : suave(15.2, 17.5, t) * (1 - suave(23, 25, t));   /* de 25 s en adelante, la de CA17 (detrás de tu muro), solo girada hacia el sol */
  if (w > 0) { const dh = Math.min(12, Math.max(9, Math.hypot(p.x - m.x, p.z - m.z))), ac = as - 0.5, qx = m.x - Math.cos(ac) * dh, qz = m.z - Math.sin(ac) * dh;
    p.lerp(new THREE.Vector3(qx, Math.max(H(qx, qz) + 2.2, m.y + dh * Math.tan(0.2)), qz), w); }
  const wv = vertical ? suave(7, 9, t) * (1 - suave(16, 18, t)) : 1; if (wv <= 0) return;
  const [maxB, maxG] = vertical ? [0.36, 0.16] : [0.21, 0.75], dhz = Math.hypot(m.x - p.x, m.z - p.z) || 1;
  let az = Math.atan2(m.z - p.z, m.x - p.x); const da = Math.atan2(Math.sin(az - as), Math.cos(az - as));
  if (vertical) { az = as - 0.29; const qx = m.x - Math.cos(az) * dhz, qz = m.z - Math.sin(az) * dhz; p.x += (qx - p.x) * wv; p.z += (qz - p.z) * wv; }   /* en vertical el plano es estrecho (±19°): la cámara, de espaldas al sol respecto al contacto, y el sol justo a la derecha del centro, del lado de Argos */
  else if (Math.abs(da) > maxG) az = as + Math.sign(da) * maxG;
  if (!vertical && Math.abs(da) > maxG) { m.x += (p.x + Math.cos(az) * dhz - m.x) * wv; m.z += (p.z + Math.sin(az) * dhz - m.z) * wv; }
  const bajo = Math.atan2(p.y - m.y, dhz); if (bajo > maxB) m.y += (p.y - dhz * Math.tan(maxB) - m.y) * wv;
}
function camCine(p, m) {
  const a = B.bloque('a'), o = B.bloque('b'), F = [Math.sin(a.yaw), -Math.cos(a.yaw)], R = [Math.cos(a.yaw), Math.sin(a.yaw)];
  let dz = o.z - a.z, dx = o.x - a.x; const l = Math.hypot(dx, dz), k0 = l > 12 ? 12 / l : 1; const cx = a.x + dx * k0 / 2, cz = a.z + dz * k0 / 2;
  const K = vertical ? CINE_V : CINE, t = Math.min(30, B.t); let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const [t0, p0, m0] = K[i], [t1, p1, m1] = K[i + 1], w = suave(t0, t1, t), L = (u, v) => u.map((x, j) => x + (v[j] - x) * w);
  const P = L(p0, p1), M = L(m0, m1);
  p.set(cx + R[0] * P[0] + F[0] * P[2], P[1], cz + R[1] * P[0] + F[1] * P[2]);
  m.set(cx + R[0] * M[0] + F[0] * M[2], M[1], cz + R[1] * M[0] + F[1] * M[2]);
  /* OB-P1v9 (examen OB-P1d): la mira sigue lo que dice el rótulo en vez de un punto fijo. Se mezcla con la clave poco a poco (sin saltos;
     apunta() además hace lerp). Solo depende del estado de la batalla en ese segundo: congelada (&t=N) da el mismo encuadre que andando */
  if (PO) PO.despeja = null;
  if (!GUION) return;
  /* 16,5–23 s · «Caen los primeros»: cámara baja y cerca, por el flanco donde están los caídos de Argos y algo por detrás de tu muro; mira al
     centro de los caídos, con sus compañeros vivos detrás */
  const wC = suave(16.3, 18.3, t) * (1 - suave(21, 23.5, t));
  if (wC > 0) {
    /* pesan más los caídos que se ven: los que quedaron en el hueco entre los muros (lejos de los vivos de Argos), no los pisados por su fila */
    const vb = B.hombres.filter(h => h.vivo && h.bloque.id === 'b');
    let n = 0, x = 0, z = 0; for (const h of B.hombres) if (!h.vivo && h.muerto && h.bloque.id === 'b') { let d = 9; for (const o of vb) d = Math.min(d, Math.hypot(o.x - h.muerto.x, o.z - h.muerto.z)); const q = 0.15 + suave(0.4, 0.9, d); n += q; x += h.muerto.x * q; z += h.muerto.z * q; }
    if (n) {
      x /= n; z /= n; const lado = Math.sign((x - cx) * R[0] + (z - cz) * R[1]) || -1;
      const [ol, oa, oy] = vertical ? [3.6, -3.4, 6.0] : [6.0, -1.0, 3.3];   /* al lado (por fuera del flanco), atrás (de tu lado), alto */
      const px = x + R[0] * lado * ol + F[0] * oa, pz = z + R[1] * lado * ol + F[1] * oa, av = vertical ? 0.3 : 0.9, mx = x + F[0] * av, mz = z + F[1] * av;
      p.lerp(new THREE.Vector3(px, H(px, pz) + oy, pz), wC); m.lerp(new THREE.Vector3(mx, H(mx, mz) + 0.45, mz), wC);
      if (PO) PO.despeja = { x, z, k: wC };   /* el polvo se aparta de la línea entre la cámara y los caídos */
    }
  }
  /* 24,5 s en adelante · «Argos se rompe y huye»: la mira se corre a medias hacia los de Argos que quedan (v10e: la cámara no; los que huyen
     pesan el doble): la huida en el centro, tu muro abajo */
  const wH = suave(24.3, 26.5, t);
  if (wH > 0) {
    let n = 0, x = 0, z = 0; for (const h of B.hombres) if (h.vivo && !h.fuera && h.bloque.id === 'b') { const q = h.huye ? 2 : 1; n += q; x += h.x * q; z += h.z * q; }
    if (n) { const dx = (x / n - m.x) * wH * 0.5, dz = (z / n - m.z) * wH * 0.5; m.x += dx; m.z += dz; }   /* OB-P1v10e: solo la mira, a medias; la cámara se queda detrás de tu muro */
  }
  contraluz(p, m, t);
}

/* ---------- lo que pasa: sonido, polvo, parón y sacudida ---------- */
const pan = (x, z) => { const dx = x - camara.position.x, dz = z - camara.position.z, R = new THREE.Vector3(1, 0, 0).applyQuaternion(camara.quaternion); return Math.max(-1, Math.min(1, (dx * R.x + dz * R.z) / 6)); };
function eventos(L, callado = false) {
  const yo = B.tu.hombre();
  for (const e of L) {
    if (VIDA) VIDA.evento(e, B.t);   /* VIVA-3: el herido se dobla y sus vecinos se encogen */
    if (e.tipo === 'tu') REG.relevos.push({ t: B.t, reloj, antes: e.antes, ahora: e.ahora, porque: e.porque, tCam: null });   /* CA15: el relevo de tu hombre */
    if (e.tipo === 'golpe') {
      const a = B.porId(e.de), b = e.a && B.porId(e.a); if (!a || !b) continue;
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, cerca = a === yo || b === yo, pn = pan(mx, mz);
      if (PO && e.res !== 'aire' && e.res !== 'falla') PO.sopla(mx, H(mx, mz), mz, e.res === 'muerte' ? 1 : 0.5);
      if (callado) continue;
      const id = ++nEv, mia = b === yo, mio = a === yo;
      if (cerca && e.res !== 'falla' && e.res !== 'aire') REG.eventos.push({ id, t: tCuadro, tB: B.t, res: e.res, mia, mio, de: e.de, a: e.a });
      const cu = e.contraTi && mia ? e.cuando : null; if (cerca || a.fila === 0) REG.resp.push({ t: tCuadro, tipo: e.resp || e.res, cuando: cu, mia, mio });
      if (cu === 'pronto' && (e.res === 'parada' || e.res === 'bloqueo')) {
        /* CERCA-1 · alzaste PRONTO: bloqueo sordo (el aspis lo aguanta sin chispa) y el escudo tiembla (sacudida corta) */
        sue('pronto', 'escudo', 0.8, pn, id, () => { try { window.Sonido.muestra('escudo', { v: 0.8, pan: pn }); } catch (er) { Son.madera(0.5, pn); } });
        sue('apoyo', 'madera', 0.4, pn, id, () => Son.madera(0.4, pn)); sacude = Math.max(sacude, 0.5);
      } else if (e.res === 'parada' || e.res === 'bloqueo') {
        /* v10a · bronce contra bronce: UN «clang» por parada (el rol 'clang' es el que se cuenta); la madera del aspis va debajo, más suave */
        sue(cerca && e.res === 'parada' ? 'clang' : 'apoyo', 'hierro', cerca ? 0.95 : 0.16, pn, id, () => Son.hierro(pn, 0, cerca ? 1.55 : 0.55));
        sue('apoyo', 'madera', cerca ? 0.36 : 0.12, pn, id, () => Son.madera(cerca ? 0.42 : 0.35, pn));
      } else if (e.res === 'herida' || e.res === 'muerte') {
        /* UN golpe sordo por herida (la punta en la carne y el escudo: 'clava'), y debajo el quejido */
        sue(cerca ? 'sordo' : 'apoyo', 'clava', cerca ? 1 : 0.2, pn, id, () => Son.madera(cerca ? 0.6 : 0.3, pn));
        sue('apoyo', 'herido', cerca ? 0.45 : 0.15, pn, id, () => Son.herido(pn, 0.08));
      }
      /* v10a · el chispazo de bronce: en el borde del aspis del que para (tu parada a tiempo; el bloqueo, menos) */
      if (cerca && cu !== 'pronto' && (e.res === 'parada' || e.res === 'bloqueo')) { const par = b, atk = a, dx = atk.x - par.x, dz = atk.z - par.z, l = Math.hypot(dx, dz) || 1, yw = par.bloque.yaw, lx = -Math.cos(yw), lz = -Math.sin(yw), ex = par.x + dx / l * 0.5 + lx * 0.3, ez = par.z + dz / l * 0.5 + lz * 0.3, bo = bordeAspis(par, atk, dx / l, dz / l);   /* el borde del aspis: donde la punta rival toca el bronce (v10f); si no hay cuerpo pintado, delante y a la izquierda del que para */ REG.chispas.push({ id, t: tCuadro, parada: e.res === 'parada', mia, pant: bo && bordeAspis.pant }); if (bo) CH.salta(bo[0], bo[1], bo[2], dx, dz, e.res === 'parada' ? 1 : 0.5, bordeAspis.fuera); else CH.salta(ex, H(ex, ez) + 1.12, ez, dx, dz, e.res === 'parada' ? 1 : 0.5); }
      if (a === yo && (e.res === 'herida' || e.res === 'muerte')) { HO.tiron(b, b.x - a.x, b.z - a.z, B.t); REG.tirones.push({ id, t0: tCuadro, quien: b.id, res: e.res, m: [] }); }
      if (cerca && e.res !== 'falla' && e.res !== 'aire') {
        /* v10a · el parón: tu golpe que hiere para la imagen 60–120 ms (antes, la muerte la paraba 140). La parada y lo que recibes, algo menos */
        const heri = e.res === 'herida' || e.res === 'muerte', dur = heri ? (mio ? 0.09 : 0.08) : 0.07;
        const pe = { id, t0: tCuadro, dur, res: e.res, mio, mia, real: 0, cede: false }; REG.parones.push(pe); if (dur > paron) { paron = dur; parDe = pe; } else pe.cede = true;   /* si ya hay un parón más largo en marcha, este cede */
        sacude = Math.max(sacude, heri ? 0.55 : 0.35);
      }
    } else if (e.tipo === 'arma' && !callado && e.a === (yo && yo.id)) { const q = B.porId(e.de); sue('apoyo', 'esfuerzo', 0.3, pan(q.x, q.z), 0, () => Son.esfuerzo(pan(q.x, q.z), 0.6)); }
    else if ((e.tipo === 'amago' || e.tipo === 'tantea') && !callado && yo && (e.a === yo.id || e.de === yo.id || (B.porId(e.de) || {}).fila === 0)) REG.resp.push({ t: tCuadro, tipo: e.tipo, mia: e.a === yo.id });
    else if (e.tipo === 'tarde' && !callado) { REG.resp.push({ t: tCuadro, tipo: 'tarde', mia: true }); const q = yo ? pan(yo.x, yo.z) : 0; sue('fallo', 'esfuerzo', 0.55, q, 0, () => Son.esfuerzo(q, 0.7)); }   /* CERCA-1 · alzaste TARDE: el golpe ya entró; un resoplido de fallo */
    else if (e.tipo === 'cae') { if (PO) PO.sopla(e.x, H(e.x, e.z), e.z, 1); if (!callado) { REG.caen.push({ t: tCuadro, tB: B.t, id: e.id, bando: e.bando }); caeSuena(e); } }
    else if (e.tipo === 'rompe') fin = e.bloque === 'b' ? '¡Argos huye! Has roto su muro' : 'Tu muro se rompe';
  }
}

/* ---------- la cámara: el hombro del oficial, o arriba ---------- */
const camP = new THREE.Vector3(), camM = new THREE.Vector3(); let camLista = false; const RELEVO = { id: null, x: 0, z: 0, t0: -9, de: [0, 0], hecho: true }, REL_T = 1.0, REL_COLA = 0.3, camAnt = new THREE.Vector3();
const ANDA = { B: null }, CRV = { k: 0, s: 1, v: 0 };   /* VIVA-7: la cámara en la crisis y la inercia del frente */
const RECO = { B: null }, RECO_C = 1.4, RECO_H = [0.7, 1.5, 2.3], TRV = { t0: -9, de: new THREE.Vector3(), mde: new THREE.Vector3(), T: 1.4 }, MFIN = new THREE.Vector3();   /* VIVA-5 · CA25 */
function camDesde() { if (!camLista) return; TRV.t0 = reloj; TRV.de.copy(camara.position); TRV.mde.copy(MFIN); }   /* VIVA-1: el paso y el choque de la cámara del hombro */
/* CERCA-1 · a quién mira la cámara: al cambiar de rival, la mira pasa de uno a otro en MIRA_T s (suave), sin salto de un cuadro */
const MIRA = { B: null, id: null, x: 0, z: 0, de: [0, 0], t0: -9 }, MIRA_T = 0.35, ABRE = { k: 0, d: +(Q.get('abre') || 0.6) };
function mira(r, fx, fz) { const id = r ? r.id : null, tx = r ? r.x : fx, tz = r ? r.z : fz;
  if (MIRA.B !== B) Object.assign(MIRA, { B, id, x: tx, z: tz, t0: -9 }); else if (id !== MIRA.id) { MIRA.de = [MIRA.x, MIRA.z]; MIRA.id = id; MIRA.t0 = reloj; }
  let x = tx, z = tz; const u = (reloj - MIRA.t0) / MIRA_T; if (u < 1) { const w = suave(0, 1, u); x = MIRA.de[0] + (tx - MIRA.de[0]) * w; z = MIRA.de[1] + (tz - MIRA.de[1]) * w; }
  MIRA.x = x; MIRA.z = z; return [x, z]; }
function apunta(dt) {
  const yo = B.tu.hombre() || B.hombres.find(h => h.bloque.id === 'a' && h.vivo), b = B.bloque('a'), F = [Math.sin(b.yaw), -Math.cos(b.yaw)], R = [Math.cos(b.yaw), Math.sin(b.yaw)];
  let p, m;
  if (vista === 'cine') { p = new THREE.Vector3(); m = new THREE.Vector3(); camCine(p, m); }
  else if (vista === 'arriba') {
    /* VIVA-7: el centro de los hombres de cada bando (no el ancla del bloque) y, si están lejos, más alta y más atrás: desde el primer segundo se ven los dos */
    const cen = s => { let x = 0, z = 0, n = 0; for (const h of B.hombres) if (h.bando === s && h.vivo && !h.huye && !h.fuera) { x += h.x; z += h.z; n++; } const q = B.bloque(s); return n ? [x / n, z / n] : [q.x, q.z]; };
    const ca = cen('a'), cb = cen('b'), cx = (ca[0] + cb[0]) / 2, cz = (ca[1] + cb[1]) / 2, sep = Math.hypot(ca[0] - cb[0], ca[1] - cb[1]), ab = Math.max(1, sep / 15);
    p = new THREE.Vector3(cx + (-F[0] * 0.4 + R[0] * 4.0) * ab, 13.5 * ab, cz + (-F[1] * 0.4 + R[1] * 4.0) * ab); m = new THREE.Vector3(cx - R[0] * 0.3, 0.3, cz - R[1] * 0.3);   /* v5: desde el flanco y alto, mirando A LO LARGO de la línea del choque: se ve la comba y quién cede respecto a la raya pisada */
    if (vertical) { p.set(cx - F[0] * 6.5 * ab, 18.5 * ab, cz - F[1] * 6.5 * ab); m.set(cx - F[0] * 0.5, 0, cz - F[1] * 0.5); }
  } else {
    /* sobre el hombro derecho de tu hombre (solo él: es la punta derecha), algo por encima del yelmo; mira a tu rival y al muro de Argos */
    const x = yo.vivo ? yo.x : yo.muerto.x, z = yo.vivo ? yo.z : yo.muerto.z, yy = H(x, z), atr = vertical ? 1.15 : 1.3, lad = vertical ? 0.5 : 1.0;
    p = new THREE.Vector3(x - F[0] * atr + R[0] * lad, yy + (vertical ? 2.3 : 2.3), z - F[1] * atr + R[1] * lad);   /* algo más atrás y a la derecha: el duelo se ve entero (su lanza, su brazo) y entra el cielo */
    const r = yo.vivo && (yo.rival || B.rivalDe(yo)), [rx, rz] = mira(r, x + F[0] * 1.6, z + F[1] * 1.6);
    const iz = vertical ? 1.0 : 1.9; m = new THREE.Vector3(rx * 0.6 + (x + F[0] * 5 - R[0] * iz) * 0.4, yy + (vertical ? 0.95 : 1.2), rz * 0.6 + (z + F[1] * 5 - R[1] * iz) * 0.4);
    /* OB-P1v10f · EL DUELO DE CERCA (momentos rojo, mano y duelo, en horizontal): la cámara mira al pecho del rival y cierra el plano (58° → 40°) para que
       ocupe bastante más; algo más a la derecha de tu hombre, para que su yelmo no lo tape. Los botones van a los lados: el rival queda en el tercio central */
    /* CERCA-1 · el rival ABIERTO a la vista: la cámara se aparta (con muelle, sin salto) hacia la derecha y algo arriba, para que tu hombre no lo tape */
    ABRE.k += ((r && r.d && r.d.fase === 'abierto' ? 1 : 0) - ABRE.k) * Math.min(1, dt * 7); const ak = ABRE.k * ABRE.k * (3 - 2 * ABRE.k);
    if (DUELO_CERCA && !vertical && r) { p.set(x - F[0] * 1.15 + R[0] * 1.15, yy + 2.15, z - F[1] * 1.15 + R[1] * 1.15); m.set(rx * 0.88 + (x + F[0] * 5 - R[0] * 0.6) * 0.12, yy + 1.12, rz * 0.88 + (z + F[1] * 5 - R[1] * 0.6) * 0.12); }
    p.x += R[0] * ABRE.d * ak; p.z += R[1] * ABRE.d * ak; p.y += 0.2 * ak;
    /* VIVA-7 · LA CRISIS SE VE: si tu ala cede, la cámara se aparta un poco hacia ese lado (con muelle lento: ni mareo ni salto) y mira a la fila que se dobla;
       al superarla vuelve sola a tu rival. Ganar o ceder suelo: la cámara va con algo de inercia (se queda atrás al avanzar, se adelanta al ceder) */
    if (BATALLA && V && !DUELO_CERCA) { const es = V.estado(), ce = es.crisis, obj = ce && ce.activa ? 0.55 + 0.45 * ce.fuerza : 0; if (ce && ce.activa) CRV.s = ce.lado === 'der' ? 1 : -1;
      CRV.k += (obj - CRV.k) * Math.min(1, dt * 1.1); CRV.v += ((es.vFrente || 0) - CRV.v) * Math.min(1, dt * 1.5); const ck = CRV.k * CRV.k * (3 - 2 * CRV.k), s = CRV.s, lg = Math.max(-0.6, Math.min(0.6, CRV.v * 0.9));
      if (ck > 0.002) { const bA = B.bloque('a'), N = bA.frente; let wx = 0, wz = 0, n = 0; for (const h of B.hombres) if (h.bando === 'a' && h.vivo && !h.huye && h.fila <= 2 && (h.col >= N / 2 ? 1 : -1) === s) { wx += h.x; wz += h.z; n++; }
        if (n) { wx /= n; wz /= n; const w = 0.55 * ck; m.x += (wx - F[0] * 0.8 - m.x) * w; m.z += (wz - F[1] * 0.8 - m.z) * w; m.y += (yy + 1.0 - m.y) * w; } }   /* mira a las primeras filas de ESA ala (tu hombre es la punta derecha: la derecha queda a su izquierda) */
      p.x += R[0] * 0.5 * ck - F[0] * (0.7 * ck + lg); p.z += R[1] * 0.5 * ck - F[1] * (0.7 * ck + lg); p.y += 0.6 * ck; window.__muro.camCrisis = { k: +ck.toFixed(3), lado: s, lag: +lg.toFixed(3) }; }
  }
  if (CAM) { p = new THREE.Vector3(CAM[0], CAM[1], CAM[2]); m = new THREE.Vector3(CAM[3], CAM[4], CAM[5]); }
  /* OB-P1v10d · E14 · PLANOS CORTOS (&plano=manos | yelmo): la cámara pegada a lo que se mide, con los puntos del cuerpo como se pintan (soldados.js cuerpo).
     manos: de lado y algo por delante de tu hombre, a la altura de su mano derecha en el asta, con su aspis y el rival detrás; yelmo: el rival de cerca, de tres cuartos */
  let plano = false;
  if (PLANO && yo.vivo && HO) { const r = yo.rival || B.rivalDe(yo), cy = HO.cuerpo(yo), cr = r && HO.cuerpo(r);
    if (PLANO === 'yelmo' && cr) { const c = cr.cabeza; p = new THREE.Vector3(c[0] - F[0] * 0.95 + R[0] * 0.45, c[1] - 0.16, c[2] - F[1] * 0.95 + R[1] * 0.45); m = new THREE.Vector3(c[0], c[1] - 0.26, c[2]); plano = true; }   /* a más de 0,85 m: más cerca no se pinta (nadie se ve desde dentro de otro) */
    else if ((PLANO === 'manos' || PLANO === 'escudo') && cy) { const mm = HO.mideMano(yo), c = PLANO === 'escudo' ? cy.cadera : mm && mm.palma ? mm.palma : cy.mano, d = PLANO_D;   /* escudo: lo mismo, desde la cadera de tu hombre */ p = new THREE.Vector3(c[0] + R[0] * d[0] + F[0] * d[1], c[1] + d[2], c[2] + R[1] * d[0] + F[1] * d[1]); m = new THREE.Vector3(c[0] + R[0] * d[3] + F[0] * d[4], c[1] + d[5], c[2] + R[1] * d[3] + F[1] * d[4]); plano = true; }
    if (plano) { const fv = +(Q.get('fov') || (PLANO === 'yelmo' ? 26 : 34)); if (camara.fov !== fv) { camara.fov = fv; camara.updateProjectionMatrix(); } } }   /* ?cam=x,y,z,mx,my,mz: una cámara fija para mirar de cerca (pruebas) */
  /* v10a · la cámara del hombro SIGUE a tu hombre con un desvío suavizado (si él retrocede herido o empujado, la cámara va con él) y NUNCA entra en su cabeza:
     distancia mínima CAM_MIN a su yelmo (se aparta a un lado y hacia arriba, sin bandazos: es un empuje, no un salto) */
  let hx = yo.vivo ? yo.x : yo.muerto.x, hz = yo.vivo ? yo.z : yo.muerto.z; const k = camLista && !plano ? Math.min(1, dt * 5) : 1, rel = !plano && (vista === 'oficial' || vista == null);
  /* OB-P1v10c · CA15 · RELEVO: si tu hombre cae y pasas al siguiente de la fila, la cámara del hombro DESLIZA del sitio del caído al hombro del nuevo
     en REL_T s (suave al salir y al llegar), sin corte ni negro. El ancla es el sitio del hombre que sigue; al cambiar de hombre, se funde */
  if (!camLista || !RELEVO.id) { RELEVO.id = yo.id; RELEVO.x = hx; RELEVO.z = hz; RELEVO.t0 = -9; }
  else if (RELEVO.id !== yo.id) { RELEVO.de = [RELEVO.x, RELEVO.z]; RELEVO.id = yo.id; RELEVO.t0 = reloj; }
  if (reloj - RELEVO.t0 < REL_T) { const u = suave(0, 1, (reloj - RELEVO.t0) / REL_T); hx = RELEVO.de[0] + (hx - RELEVO.de[0]) * u; hz = RELEVO.de[1] + (hz - RELEVO.de[1]) * u; }
  else if (RELEVO.t0 > 0 && !RELEVO.hecho && reloj - RELEVO.t0 >= REL_T + REL_COLA) { RELEVO.hecho = true; REG.relevos.length && (REG.relevos[REG.relevos.length - 1].tCam = reloj - RELEVO.t0); }
  RELEVO.x = hx; RELEVO.z = hz; if (reloj - RELEVO.t0 < REL_T + REL_COLA) RELEVO.hecho = false;
  if (rel && !CAM) { p.x -= hx; p.z -= hz; }
  camP.lerp(p, k); camM.lerp(m, k); if (!camLista) { camP.copy(p); camM.copy(m); camLista = true; }
  camara.position.copy(camP); if (rel && !CAM) { camara.position.x += hx; camara.position.z += hz; }
  if (rel && !CAM && yo.vivo) { const cy = H(hx, hz) + 1.72, dx = camara.position.x - hx, dy = camara.position.y - cy, dz = camara.position.z - hz, dd = Math.hypot(dx, dy, dz);
    if (dd < CAM_MIN) { const q = CAM_MIN / Math.max(dd, 1e-3), ux = dd < 1e-3 ? R[0] : dx, uz = dd < 1e-3 ? R[1] : dz, uy = dd < 1e-3 ? 0.3 : dy, ul = Math.hypot(ux, uy, uz) || 1; camara.position.set(hx + ux / ul * CAM_MIN, cy + uy / ul * CAM_MIN, hz + uz / ul * CAM_MIN); } }
  /* durante el relevo (y REL_COLA s después) la cámara no salta aunque el nuevo hombre la aparte al pasar (CAM_MIN): se acerca a su sitio poco a poco */
  if (rel && !CAM && reloj - RELEVO.t0 < REL_T + REL_COLA) camara.position.lerpVectors(camAnt, camara.position, Math.min(1, dt * 7)); camAnt.copy(camara.position);
  /* VIVA-5 · CA25 · la cámara se recoloca sola (solo ?batalla=1, en el hombro, nunca en el duelo de cerca): (1) en el choque de tu columna sube 0,6 m y
     retrocede 0,8 m y vuelve, todo en RECO_C s; (2) si Argos rompe, sube y se abre (RECO_H) y vuelve a tu hombro a los RECO_H[2] s. Los botones siguen */
  const RC = window.__muro.camReco = { c: 0, h: 0 }; if (RECO.B !== B) Object.assign(RECO, { B, tC: null, tH: null, hOk: false });
  if (BATALLA && PT.rompe != null && RECO.tH == null) { RECO.tH = reloj; RECO.hOk = B.t - PT.rompe < 0.3 && V && V.resumen().rompeQuien === 'b'; }
  if (BATALLA && rel && !CAM && !DUELO_CERCA) {
    if (ANDA.t0 != null) { const u = (reloj - ANDA.t0) / RECO_C; if (u >= 0 && u < 1) RC.c = Math.sin(Math.PI * u) ** 2; }
    if (RECO.hOk) { const d = reloj - RECO.tH; if (d >= 0 && d < RECO_H[2]) RC.h = suave(0, RECO_H[0], d) * (1 - suave(RECO_H[1], RECO_H[2], d)); }
    const up = 0.6 * RC.c + 1.6 * RC.h, at = 0.8 * RC.c + 1.5 * RC.h; camara.position.y += up; camara.position.x -= F[0] * at; camara.position.z -= F[1] * at; }
  /* VIVA-1 · CA4: en el hombro la cámara anda con el paso de tu hombre (vaivén vertical y algo de lado, por lo que avanza de verdad; quieto, nada) y da una
     sacudida en el choque (el contacto del guion o el primer contacto de tu columna) que se apaga en ≈ 0,3 s. Arriba: nada; el cine no cambia */
  const VV = window.__muro.camVaiven = { y: 0, x: 0, sac: 0, amp: 0 };
  if (ANDA.B !== B) Object.assign(ANDA, { B, x: null, z: null, fase: 0, amp: 0, t0: null, hecho: false, id: null });
  if (rel && !CAM && yo.vivo) {
    const dd = ANDA.x == null || ANDA.id !== yo.id ? 0 : Math.hypot(yo.x - ANDA.x, yo.z - ANDA.z); ANDA.x = yo.x; ANDA.z = yo.z; ANDA.id = yo.id;
    const vel = dt > 0 ? dd / dt : 0; ANDA.amp += ((vel > 0.3 && vel < 4 ? 1 : 0) - ANDA.amp) * Math.min(1, dt * 6); ANDA.fase += Math.min(dd, 0.2) / PASO_M * Math.PI;   /* una pisada cada PASO_M */
    VV.y = ANDA.amp * 0.036 * (Math.abs(Math.sin(ANDA.fase)) - 0.5); VV.x = ANDA.amp * 0.012 * Math.sin(ANDA.fase); VV.amp = ANDA.amp;
    const col = B.bloque('a').cols[yo.col], choca = GUION ? PT.choque != null : !!(col && col.nEmp);
    if (choca && !ANDA.hecho) { ANDA.hecho = true; ANDA.t0 = reloj; }
  }
  if (rel && !CAM && ANDA.t0 != null && reloj - ANDA.t0 < 0.6) { const u = reloj - ANDA.t0, e = 0.1 * Math.exp(-u / 0.1); VV.y += e * Math.cos(u * 88); VV.x += e * 0.6 * Math.sin(u * 69); VV.sac = Math.hypot(e * Math.cos(u * 88), e * 0.6 * Math.sin(u * 69)); }
  camara.position.y += VV.y; camara.position.x += R[0] * VV.x; camara.position.z += R[1] * VV.x;
  if (sacude > 0 && vista !== 'arriba') { const s = sacude * sacude * 0.06, az = k => { const v = Math.sin(reloj * 91.7 + k * 17.3) * 43758.5453; return v - Math.floor(v); }; camara.position.x += (az(1) - 0.5) * s; camara.position.y += (az(2) - 0.5) * s; }   /* determinista: la misma sacudida cada vez que se pinta el mismo cuadro */
  /* VIVA-5 · CA25 · hombro ↔ arriba sin corte: al pulsar el botón la cámara va de donde estaba (en el mundo) a la vista nueva en TRV.T s, con curva suave */
  MFIN.copy(camM); if (RC.h) { MFIN.x += F[0] * 3 * RC.h; MFIN.z += F[1] * 3 * RC.h; }
  const uT = (reloj - TRV.t0) / TRV.T; if (uT >= 0 && uT < 1) { const w = suave(0, 1, uT); camara.position.lerpVectors(TRV.de, camara.position, w); MFIN.lerpVectors(TRV.mde, MFIN, w); }
  window.__muro.camTrans = uT >= 0 && uT < 1 ? uT : 0;
  camara.lookAt(MFIN); ajustaBruma(escena, camara);
  if (SILUETA && escena.fog) { if ('density' in escena.fog) escena.fog.density = 0; else { escena.fog.near = 1e4; escena.fog.far = 1e5; } }
}
/* ?silueta=1 (OB-P1v7): solo los soldados (capa 1 de la cámara: sin campo, cielo, polvo ni luces), sobre blanco. La captura lo pasa a negro puro */
const SILUETA = Q.has('silueta');
if (SILUETA) { document.body.classList.add('tira'); camara.layers.set(1); escena.background = new THREE.Color('#ffffff'); }

/* ---------- el dibujo de cada cuadro ---------- */
const SOMBRA = (() => { const l = Math.hypot(SOL.x, SOL.z) || 1; return { dx: SOL.x / l, dz: SOL.z / l, giro: Math.atan2(SOL.x, SOL.z) }; })();
const QD = new THREE.Quaternion(), PD = new THREE.Vector3(), ED = new THREE.Vector3(), EJE_Y = new THREE.Vector3(0, 1, 0);
const M4 = new THREE.Matrix4(), V3 = new THREE.Vector3(), frustum = new THREE.Frustum(), PM = new THREE.Matrix4();
function pinta() {
  PM.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); frustum.setFromProjectionMatrix(PM);
  const ESF = new THREE.Sphere(new THREE.Vector3(), 1.25);
  const ver = (x, z) => (PLANO && frustum.intersectsSphere(ESF.set(V3.set(x, H(x, z) + 1.1, z), 1.25))) || frustum.containsPoint(V3.set(x, H(x, z) + 0.9, z)) || frustum.containsPoint(V3.set(x, H(x, z) + 2.2, z)) || frustum.containsPoint(V3.set(x, H(x, z), z));
  const yo = B.tu.hombre();
  const r0 = yo && yo.vivo && !LEJOS() ? (yo.rival || B.rivalDe(yo)) : null, f0 = r0 && r0.d.fase;
  HO.resalta(null, '#ff4a2e');   /* CERCA-2: el brillo sobre su malla ya no avisa (se leía como cinta): avisa la lanza de AVISO, después de pintar */   /* v9: solo su lanza avisa, y solo mientras arma; abierto se lee por su postura */
  HO.masa(vista === 'arriba' ? 0 : 1);
  /* VIVA-3 · VIVA-7: el ala que cede en la crisis, mientras viva.js la da por activa (del 'crisis' al 'crisisFin') y el bloque no rompe */
  const vidaCtx = { crisis: { a: null, b: null } };
  if (BATALLA && V && V.crisis) for (const s of ['a', 'b']) { const c = CRI[s], h0 = B.hombres.find(h => h.bando === s), bl = h0 && h0.bloque; if (c && bl && !bl.roto) vidaCtx.crisis[s] = c.lado; }
  if (BATALLA && V) { const ce = V.estado().crisis, el = BORDE(); const ob = ce && ce.activa && !fin ? 0.45 + 0.55 * ce.fuerza : 0; BORDE.k = (BORDE.k || 0) + (ob - (BORDE.k || 0)) * 0.06;
    if (ce && ce.activa) el.dataset.lado = ce.lado; el.style.opacity = (BORDE.k * (0.88 + 0.12 * Math.sin(reloj * 5))).toFixed(3); }   /* VIVA-7: sin texto: el borde de ese lado se oscurece y enrojece con la fuerza */
  HO.pinta(B.hombres, camara, B.t, { oculta: LEJOS() ? null : yo, lejosCam: LEJOS() ? 0 : 0.85, ver, H, adel: pausa ? 0 : Math.min(acum, 1 / 30), vida: VIDA, vidaCtx });
  AVISO.pon(!sinAviso && r0 && (f0 === 'arma' || f0 === 'golpe') ? HO.lanzaDe(r0) : null, 0.8 + 0.2 * Math.sin(reloj * 11));   /* CERCA-2: solo su lanza avisa, y solo mientras arma o golpea */
  let n = 0; for (const h of B.hombres) { if (h.fuera || n >= 260) continue;
    if (h.vivo) { const sx = h.x - SOMBRA.dx * 2.35, sz = h.z - SOMBRA.dz * 2.35; QD.setFromAxisAngle(EJE_Y, SOMBRA.giro); PD.set(sx, H(sx, sz) + 0.03, sz); ED.set(0.72, 1, 5.4); M4.compose(PD, QD, ED); sombras.setMatrixAt(n++, M4); continue; }   /* sol bajo: la sombra, larga y hacia el otro lado */
    /* el caído: tierra pisada y oscura bajo su cuerpo, a lo largo (que se lea entre la hierba) */
    const m = h.muerto, k = Math.min(1, (B.t - m.t) / 1.2), mdx = m.pdx ?? m.dx, mdz = m.pdz ?? m.dz, ap = m.ap || { x: 0, z: 0 }, cx = m.x + ap.x + mdx * 0.65 * k, cz = m.z + ap.z + mdz * 0.65 * k;
    QD.setFromAxisAngle(EJE_Y, Math.atan2(mdx, mdz)); PD.set(cx, H(cx, cz) + 0.035, cz); ED.set(1.0, 1, 1 + 1.1 * k); M4.compose(PD, QD, ED); sombras.setMatrixAt(n++, M4); }
  sombras.count = n; sombras.instanceMatrix.needsUpdate = true;
  if (!raya.visible) { const a = B.bloque('a'), o = B.bloque('b'); if (a.xC != null && o.xC != null) { const x = (a.xC + o.xC) / 2, z = (a.zC + o.zC) / 2; raya.position.set(x, H(x, z) + 0.025, z); raya.rotation.y = -a.yaw; raya.visible = true; } }
  /* v10b: la raya de luz marca el contacto mientras los muros están pegados; cuando caen los primeros y la línea se mueve, se apaga */
  { const k = GUION ? 1 - suave(15, 17.5, B.t) : 1; raya.material.opacity = 0.6 * (BATALLA ? 1 : k); }
  /* el aro del rival */
  const r = yo && yo.vivo && !LEJOS() ? (yo.rival || B.rivalDe(yo)) : null, f = r && r.d.fase;
  aro.visible = !!r && (f === 'arma' || f === 'golpe' || f === 'abierto');
  if (aro.visible) { aro.position.set(r.x, H(r.x, r.z) + 0.04, r.z); aro.material.color.set(f === 'abierto' ? 0x5f8a4c : 0xe0533c); }
  $('bEscudo').classList.toggle('lee', !!r && (f === 'arma' || f === 'golpe')); $('bGolpe').classList.toggle('ok', !!r && f === 'abierto');
}

/* ---------- la banda superior ---------- */
const CAUSA = { firme: 'firme', bajas: 'pierde hombres', 'cede terreno': 'cede terreno', cansancio: 'agotado' };
let tBanda = 0;
function banda() {
  const a = B.bloque('a'), b = B.bloque('b'), yo = B.tu.hombre();
  $('mTu').firstChild.style.width = Math.round(a.moral * 100) + '%'; $('mSu').firstChild.style.width = Math.round(b.moral * 100) + '%';
  /* v10b (CA6): arriba solo el objetivo y, en el choque, el rótulo del guion con su reloj. Sin texto de estado (lo dicen los hombres) */
  $('obj').textContent = (BATALLA ? null : fin) || 'Haz huir a los hoplitas de Argos';
  if (GUION) { const t = Math.min(30, B.t + 0.01), s = Math.floor(t); $('rot').textContent = '0:' + String(s).padStart(2, '0') + ' · ' + faseDe(t)[1]; }
  $('bRepite').hidden = BATALLA ? true : GUION ? B.t < 30 : !fin;
  if (BATALLA) { marcaMando(); pintaDiario(); }
  const p = B.recarga('a'), bf = $('bFalange'); bf.classList.toggle('on', a.postura === 'falange'); $('bFalange2').classList.toggle('on', a.postura === 'falange');
  $('espF').style.setProperty('--p', (p < 0 ? Math.round(-p * 100) : 0) + '%');
}
function ponVista(v) { vista = v; document.body.classList.toggle('arriba', v === 'arriba'); $('bVista').textContent = v === 'arriba' ? 'Cerca' : 'Arriba'; $('of').hidden = v === 'arriba'; $('ordenes').hidden = v !== 'arriba'; B.tu.auto = v === 'arriba' || GUION || Q.has('auto'); if (GUION) { $('of').hidden = true; $('ordenes').hidden = true; $('bVista').textContent = v === 'arriba' ? 'Cerca' : 'Arriba'; }
  if (BATALLA) { $('ordenes').hidden = true; $('mando').hidden = false; B.tu.auto = !!BOT || Q.has('auto'); }   /* VIVA-7: mirar desde arriba NO manda por ti: tu hombre se porta igual mires desde donde mires (solo el bot o ?auto lo ponen en automático) */
  camLista = false; }

/* ---------- los dedos ---------- */
const pal = $('palanca'), pomo = $('pomo'); let palId = null; const D = { gx: 0, gy: 0 };
function palMueve(e) { const r = pal.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), m = Math.min(1, Math.hypot(dx, dy) / 44), a = Math.atan2(dy, dx);
  D.gx = Math.cos(a) * m; D.gy = Math.sin(a) * m; if (Math.abs(D.gx) < 0.2) D.gx = 0; if (Math.abs(D.gy) < 0.2) D.gy = 0; pomo.style.transform = 'translate(' + (Math.cos(a) * m * 34) + 'px,' + (Math.sin(a) * m * 34) + 'px)';
  B.orden('a', { avance: -D.gy, giro: D.gx }); }
pal.addEventListener('pointerdown', e => { palId = e.pointerId; pal.setPointerCapture(e.pointerId); palMueve(e); });
pal.addEventListener('pointermove', e => { if (e.pointerId === palId) palMueve(e); });
for (const t of ['pointerup', 'pointercancel']) pal.addEventListener(t, () => { palId = null; D.gx = D.gy = 0; pomo.style.transform = ''; B.orden('a', { avance: 0, giro: 0 }); });
$('bGolpe').addEventListener('pointerdown', e => { e.preventDefault(); if (!pausa) B.tu.golpear(); });
const bE = $('bEscudo');
bE.addEventListener('pointerdown', e => { e.preventDefault(); bE.setPointerCapture(e.pointerId); B.tu.escudo(true); bE.classList.add('on'); });
for (const t of ['pointerup', 'pointercancel']) bE.addEventListener(t, () => { B.tu.escudo(false); bE.classList.remove('on'); });
for (const id of ['bFalange', 'bFalange2']) $(id).addEventListener('click', () => { B.habilidad('a'); });
$('ordenes').addEventListener('click', e => { const o = e.target.closest('[data-o]'); if (!o) return; B.orden('a', { avance: +o.dataset.o, giro: 0 }); for (const x of $('ordenes').querySelectorAll('[data-o]')) x.classList.toggle('on', x === o); });
$('bVista').addEventListener('click', () => (camDesde(), ponVista(vista === 'arriba' ? (GUION ? 'cine' : 'oficial') : 'arriba')));
$('bRepite').addEventListener('click', () => { if (BATALLA) return otraVez(); if (GUION) { guionInicia(); pausa = false; } else nueva(); ponVista(vista); });
addEventListener('pointerdown', () => { try { Son.inicia(); if (GUION) Son.carga().then(() => { const S = window.Sonido; if (S) S.fondo('viento', 0); }); } catch (e) { /* sin sonido */ } }, { once: true });   /* VIVA-1: en el choque de 30 s el viento lo pone la partitura (sin bucle de fondo) */
/* VIVA-1 · el botón de silencio: uno solo; alterna el interruptor del juego (Sonido.on / Sonido.off, que se recuerda) */
const bSon = $('bSon'), pintaSon = () => { const on = !!(window.Sonido && window.Sonido.activo); bSon.textContent = on ? '🔊' : '🔇'; bSon.setAttribute('aria-label', on ? 'Quitar el sonido' : 'Poner el sonido'); bSon.title = bSon.getAttribute('aria-label'); bSon.classList.toggle('mudo', !on); };
bSon.addEventListener('click', () => { const S = window.Sonido; if (!S) return; if (S.activo) S.off(); else S.on(); pintaSon(); });
pintaSon();

/* ---------- VIVA-2 · LA BATALLA DE VERDAD (?batalla=1&semilla=N; &bot=sensato|pasivo; &diario=1; &t=N) ----------
   Una batalla entera de la arenga al veredicto, sin guion: la gobierna js/batalla/viva.js (V.paso, V.orden, V.diario, V.veredicto) y la escena la
   pinta y la suena como el modo libre. Sin rótulos de acto: los actos se leen en los cuerpos y en el sonido. Mando: tres órdenes de bloque con la voz
   del capitán escrita abajo y la respuesta «¡Hou!». Las órdenes del bot se ven igual que las tuyas. Al final, el veredicto y «Otra vez» (semilla siguiente). */
let V = null, SEM_V = +(Q.get('semilla') || 1);
/* VIVA-4 · LAS VOCES GRABADAS (assets/voces/<id>.mp3, Piper; ver su LICENSE.txt): la orden del capitán, la arenga y el jadeo. Se apuntan en
   window.__muro.sonidos como muestra '../voces/<id>' (graba-*.mjs las mezcla desde assets/sonido/../voces/) y suenan con un <audio> precargado */
const URL_VOCES = new URL('../../../assets/voces/', import.meta.url).href, VOCES_A = new Map(), JADEO = ['cansancio-56', 'cansancio-57', 'cansancio-58', 'cansancio-59'];
const audioVoz = id => { let a = VOCES_A.get(id); if (!a) { a = new Audio(URL_VOCES + id + '.mp3'); a.preload = 'auto'; VOCES_A.set(id, a); } return a; };
function dice(id, v = 0.9, r = 0) {
  REG.sonidos.push({ t: +(tCuadro + r).toFixed(4), grupo: 'voz', muestra: '../voces/' + id, rol: 'voz', v: +v.toFixed(3), pan: 0, ev: 0 });
  try { const S = window.Sonido; if (!S || !S.activo || !Son.listo()) return null; const x = audioVoz(id).cloneNode(); x.volume = Math.min(1, v);
    if (r > 0) setTimeout(() => x.play().catch(() => {}), r * 1000); else x.play().catch(() => {}); return x; } catch (e) { return null; }   /* sin sonido */
}
/* CA20 · la arenga: UNA frase del capitán (VIVA.arengaFrase), el grito seco del muro y los escudos arriba; un toque la salta */
let ARG = null;
function arengaPaso() {
  if (!ARG || !V) return; const A = VIVA.arengaFrase, u = reloj - ARG.t0;
  if (ARG.f === 0 && u >= 0) { ARG.f = 1; const v = $('voz'), b = document.createElement('b'), sp = document.createElement('span'); b.textContent = A.texto; sp.textContent = '¡Hou!';
    v.replaceChildren(b, sp); v.classList.add('ve', 'larga'); VZ.hasta = ARG.t0 + A.grito + 0.9; VZ.hou = ARG.t0 + A.grito; ARG.audio = dice(A.voz, 0.95); }
  if (ARG.f === 1 && u >= A.grito) { ARG.f = 2; if (ARG.audio) try { ARG.audio.pause(); } catch (e) { /* nada */ }
    if (PT.az) { nota('orden', 'coro', 0.8, 0); nota('orden', 'grito', 0.55, -0.3, 0.05); nota('orden', 'grito', 0.5, 0.35, 0.1); }
    if (VIDA) VIDA.orden(B.t, 'a', VIVA.orden); ARG = null; }
}
window.__muro.arenga = () => ARG && { t0: ARG.t0, f: ARG.f };
addEventListener('pointerdown', ev => {   /* saltar la arenga: cualquier toque una vez que ya suena (el primer toque solo enciende el sonido) */
  if (!ARG || !(window.Sonido && window.Sonido.activo && Son.listo())) return; if (ev.target.closest && ev.target.closest('[data-v]')) return;
  ARG.t0 = Math.min(ARG.t0, reloj - VIVA.arengaFrase.grito); arengaPaso(); VZ.hou = reloj; VZ.hasta = reloj + 0.7;
}, { capture: true });
/* VIVA-7 · la crisis viva de cada bando, del diario de viva.js: empieza con { tipo:'crisis', fase:'inicio' } y acaba con 'crisisFin' */
const CRI = { a: null, b: null };
const BORDE = () => BORDE.el || (BORDE.el = (() => { const d = document.createElement('div'); d.id = 'criBorde'; d.setAttribute('aria-hidden', 'true'); $('lienzo').after(d); return d; })());
const BOT = ['sensato', 'pasivo'].includes(Q.get('bot')) ? Q.get('bot') : null, DIARIO = Q.has('diario'), VZ = { hasta: 0, hou: 0, ultD: -1 };
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function nuevaViva(sem) {
  SEM_V = sem; V = crearBatallaViva({ semilla: sem, bot: BOT, tuCol: Q.has('tucol') ? +Q.get('tucol') : 7 });   /* VIVA-4: ?tucol=N tu hombre en otra columna (trozos de la prueba ciega con heridos a los dos lados) */ B = V.B; if (VIDA) VIDA.limpia();
  fin = null; raya.visible = false; if (PO) { PO.limpia(); PO.tPrimer = null; } PILOTO = null; CRI.a = CRI.b = null; HUELLA.count = 0; HUELLA.userData.n = 0; window.__muro.huellas = []; window.__muro.B = B; window.__muro.V = V; window.__muro.diario = V.diario; window.__muro.semilla = sem;
  partituraInicia(sem); ARG = Q.has('t') || Q.has('sinarenga') ? null : { t0: reloj + VIVA.arengaFrase.t0, f: 0 }; VZ.jadeo = 0; $('vCausa').hidden = true; $('veredicto').hidden = true; document.body.classList.remove('acabada'); $('voz').classList.remove('ve'); VZ.hasta = 0; VZ.ultD = -1;
  if (BOT) B.tu.auto = true;
}
/* tras el veredicto el motor sigue solo (los de Argos acaban de huir y el polvo se posa); viva.js ya no da pasos */
function pasoViva(dt) { const e = V.fase === 'fin' ? B.paso(dt) : V.paso(dt); PT.olaB = (PT.olaB || 0) * Math.exp(-dt / 1.6); return e; }
function correrViva(s) {   /* &t=N: la batalla corre N s sin pintar y sin sonar */
  for (let i = 0; i < Math.round(s * 30); i++) { const e = pasoViva(1 / 30); eventos(e, true); vivaEventos(e, true); partitura(); if (PO) { polvoChoque(1 / 30); PO.paso(1 / 30, camara); } }
  REG.sonidos.length = 0;
}
/* lo que la batalla añade al motor: órdenes (tuyas o del bot), oleadas, comba, fases y el veredicto */
function vivaEventos(L, callado = false) {
  for (const e of L) {
    if (e.tipo === 'crisis' && e.fase === 'inicio') CRI[e.bando] = e; else if (e.tipo === 'crisisFin') CRI[e.bando] = null;
    if (!callado && (e.tipo === 'crisis' || e.tipo === 'embate' || e.tipo === 'motivo')) avisoDe(e);
    if (e.tipo === 'orden') ordenSe(e, callado);
    else if (e.tipo === 'oleada' && e.ala == null) { huella(); PT.olaB = Math.min(0.8, (PT.olaB || 0) + 0.45); if (!callado && PT.az) nota('fragor', 'empuje', 0.32, PT.az() * 1.4 - 0.7); }
    else if (e.tipo === 'crisis' && !callado && PT.az) crisisSuena(e);   /* VIVA-7: la crisis se oye (cuerno, gritos de alarma, fragor doblado) */
    else if (e.tipo === 'motivo' && !callado) motivoSuena(e);   /* ING1: cada motivo de la moral se oye */
    else if (e.tipo === 'comba' && !callado && PT.az) { const p = (e.bando === 'a') === (e.lado === 'der') ? 0.6 : -0.6; nota('fragor', 'grito', 0.45, p); nota('fragor', 'grito', 0.32, p * 0.6, 0.3); }
    else if (e.tipo === 'fase' && e.fase === 'marcha') PT.marcha = B.t;
    else if (e.tipo === 'fase' && e.fase === 'huida') { PT.rompe = B.t; const R = V.resumen(); if (VIDA && R.rompeQuien) VIDA.aclama(B.t + 0.5, R.rompeQuien === 'a' ? 'b' : 'a'); window.__muro.aclama = { t: B.t + 0.5, bando: R.rompeQuien === 'a' ? 'b' : 'a' }; }   /* VIVA-5 · CA26: el que gana aclama (vida.js), donde ya suena la aclamación */
  }
  if (V.veredicto && $('veredicto').hidden) muestraVeredicto();
}
/* la voz del capitán (escrita abajo, ~2,4 s) y la respuesta del muro; suena la voz de orden y el coro */
function ordenSe(e, callado) {
  if (!e || !e.ok) return;
  PT.ultOrden = e.nombre; if (e.nombre === 'empujad') PT.olaB = Math.min(0.8, (PT.olaB || 0) + 0.45);
  if (callado) return;
  if (ARG) { if (ARG.audio) try { ARG.audio.pause(); } catch (x) { /* nada */ } ARG = null; }   /* mandar corta la arenga */
  const T = e.tiempos || VIVA.orden, v = $('voz'), b = document.createElement('b'), r = document.createElement('span'); b.textContent = e.texto; r.textContent = e.respuesta;
  v.replaceChildren(b, r); v.classList.remove('larga'); v.classList.add('ve'); VZ.hasta = reloj + T.texto; VZ.hou = reloj + T.hou;
  /* VIVA-4 · CA18: la voz grabada del capitán ya; el «¡Hou!» del muro a T.hou; el gesto en ola de atrás adelante (vida.js) */
  dice(e.voz || 'viva-' + e.nombre, 0.95, T.voz); if (PT.az) { nota('orden', 'coro', 0.75, 0, T.hou); nota('orden', 'grito', 0.4, 0.3, T.hou + 0.04); }
  if (e.nombre === 'empujad' && PT.az) { const r0 = T.hou + 1.1; dice(JADEO[(VZ.nJ = (VZ.nJ || 0) + 1) % 4], 0.9, r0); nota('jadeo', 'esfuerzo', 0.6, -0.4, r0 + 0.1, 1); nota('jadeo', 'esfuerzo', 0.5, 0.45, r0 + 0.5, 2); nota('jadeo', 'esfuerzo', 0.45, 0, r0 + 1.0, 3); }   /* VIVA-7: tras «¡Empujad!», el jadeo siempre */
  if (VIDA) VIDA.orden(B.t, 'a', T);
  marcaMando();
}
/* ING1b (examen: «desde el hombro no se ve qué ala cede», «el embate solo está en el diario»): un aviso escrito, con flecha al lado, en la misma caja de la voz */
function avisa(texto, sub, dura = 2.6) {
  const v = $('voz'), b = document.createElement('b'), r = document.createElement('span'); b.textContent = texto; r.textContent = sub || '';
  v.replaceChildren(b, r); v.classList.add('ve', 'larga'); VZ.hasta = reloj + dura; VZ.hou = reloj + 0.5;
  (REG.avisos = REG.avisos || []).push({ t: tCuadro, tB: B.t, texto });
}
const FLECHA = l => l === 'izq' ? '◀ ' : '', FLECHA2 = l => l === 'der' ? ' ▶' : '', ALA = l => l === 'izq' ? 'izquierda' : 'derecha';
function avisoDe(e) {
  if (e.tipo === 'crisis' && e.fase === 'inicio' && e.bando === 'a') avisa(FLECHA(e.lado) + '¡Cede tu ala ' + ALA(e.lado) + '!' + FLECHA2(e.lado), 'Manda «¡Aguantad!»', 3.2);
  else if (e.tipo === 'crisis' && e.fase === 'inicio' && e.bando === 'b') avisa('¡Argos flaquea!', 'Manda «¡Empujad!»', 2.6);
  else if (e.tipo === 'embate' && e.bando === 'b') avisa(FLECHA(e.lado) + '¡Argos carga por tu ' + ALA(e.lado) + '!' + FLECHA2(e.lado), 'Aguanta el golpe', 2.8);
  else if (e.tipo === 'motivo' && e.motivo === 'huyen' && e.bando === 'a' && (!VZ.huA || reloj - VZ.huA > 12)) { VZ.huA = reloj; avisa('¡Huyen los de atrás!', 'Tu muro se deshace', 2.4); }
}
function vozPaso() { arengaPaso();
  /* CA19: mientras jadean se les oye (una voz de cansancio cada ~2,6 s) */
  const m = V && V.fase !== 'fin' ? V.estado().a.modo : null; if (m === 'jadea') { if (!VZ.jadeo || reloj >= VZ.jadeo) { dice(JADEO[(VZ.nJ = (VZ.nJ || 0) + 1) % 4], 0.6, 0.15); VZ.jadeo = reloj + 2.6; } } else VZ.jadeo = 0;
  const v = $('voz'); if (!v.classList.contains('ve')) return; if (reloj >= VZ.hou && v.lastChild) v.lastChild.classList.add('ve'); if (reloj >= VZ.hasta) { v.classList.remove('ve'); v.classList.remove('larga'); } }
/* el botón de la orden en curso, marcado; «¡Empujad!» apagado mientras jadean */
function marcaMando() {
  if (!V) return; const m = V.estado().a.modo, act = PT.ultOrden ? ({ marcha: 'avanzad', empuja: 'empujad', jadea: 'empujad', aguanta: 'aguantad' })[m] : null;
  for (const x of $('mando').querySelectorAll('[data-v]')) { x.classList.toggle('on', x.dataset.v === act); x.classList.toggle('cansado', x.dataset.v === 'empujad' && m === 'jadea'); }
}
function muestraVeredicto() {
  const W = V.veredicto, gano = W.gana === 'a', s = Math.round(W.suelo);
  $('vTit').textContent = W.texto; $('vSub').textContent = gano ? 'Aquí se alzará el trofeo.' : ''; $('vSub').hidden = !gano;
  $('vCifras').textContent = 'Caídos: ' + W.caidosA + (W.caidosA === 1 ? ' tuyo, ' : ' tuyos, ') + W.caidosB + ' de Argos · ' + (s < 0 ? 'Suelo perdido: ' + -s : 'Suelo ganado: ' + s) + ' m · ' + mmss(W.t);
  $('vCausa').textContent = W.causa || ''; $('vCausa').hidden = !W.causa;   /* VIVA-4: una línea de por qué perdiste */
  $('veredicto').classList.toggle('derrota', !gano); $('veredicto').hidden = false; document.body.classList.add('acabada'); $('voz').classList.remove('ve');
}
function otraVez() {
  const s = SEM_V + 1; try { const q = new URLSearchParams(location.search); q.set('semilla', s); q.delete('t'); history.replaceState(null, '', '?' + q); } catch (e) { /* sin historia */ }
  nuevaViva(s); pausa = false; ponVista(vista); apunta(0); banda();
}
/* &diario=1: los últimos sucesos con su segundo (para el examen) */
const LADO = { izq: 'izquierda', der: 'derecha' };
function cuenta(d) {
  const quien = d.bando === 'a' ? 'tuyo' : d.bando === 'b' ? 'de Argos' : '';
  if (d.tipo === 'orden') return d.texto + (d.respuesta ? ' ' + d.respuesta : '');
  if (d.tipo === 'oleada') return 'oleada: ' + (d.sentido === 'a' ? 'ganas' : 'cedes') + ' ' + String(d.m).replace('.', ',') + ' m' + (d.ala ? ' (ala ' + LADO[d.ala] + ')' : '');
  if (d.tipo === 'comba') return 'se comba el muro ' + quien + ' por la ' + LADO[d.lado] + ' (' + String(d.m).replace('.', ',') + ' m)';
  if (d.tipo === 'veredicto') return d.texto;
  if (d.tipo === 'motivo') return (d.bando === 'a' ? 'tu moral' : 'moral de Argos') + ': ' + d.texto + ' (' + (d.resta > 0 ? '−' : '+') + String(Math.abs(Math.round(d.resta * 100))) + ')';   /* ING1 */
  if (d.tipo === 'embate') return 'Argos embiste tu ala ' + LADO[d.lado];
  const Q2 = { cae: 'cae uno ', parada: 'para uno ', huye: 'huye uno ', rompe: 'se rompe el muro ' }[d.tipo];
  if (Q2) return Q2 + quien;
  return { choque: 'chocan los muros', hueco: 'se cierra un hueco' }[d.tipo] || d.tipo;
}
function pintaDiario() {
  if (!DIARIO || !V || V.diario.length === VZ.ultD) return; VZ.ultD = V.diario.length;
  const ol = $('diarioL'); ol.replaceChildren(...V.diario.slice(-14).reverse().map(d => { const li = document.createElement('li'); li.textContent = d.t.toFixed(1).replace('.', ',') + ' s · ' + cuenta(d); return li; }));
  $('diario').firstElementChild.textContent = 'Diario · ' + V.diario.length;
}
$('mando').addEventListener('click', e => {
  const b = e.target.closest('[data-v]'); if (!b || !V || pausa) return;
  if (b.dataset.v === 'empujad' && V.estado().a.modo === 'jadea') { b.classList.remove('niega'); void b.offsetWidth; b.classList.add('niega'); return; }   /* jadean: no hay empuje que dar */
  ordenSe(V.orden(b.dataset.v), false);
});
$('vOtra').addEventListener('click', otraVez);
window.__muro.orden = n => { if (!V) return null; const e = V.orden(n); ordenSe(e, false); return e; };
window.__muro.otraVez = otraVez;

/* ---------- el bucle ---------- */
let tAnt = performance.now(), tSon = 0, tTira = 0;
const MANUAL = Q.has('manual');   /* &manual=1: el reloj lo lleva quien graba (window.__muro.cuadro(dt)): vídeos cuadro a cuadro, sin depender de la máquina */
function avanza(dtR) {
  tCuadro = reloj; reloj += dtR; CH.oculta = oculta; CH.modo = modoCH; CH.px = renderer.getPixelRatio(); CH.malla.visible = CH.vivas > 0 && !oculta;
  if (TIRA && HO) { tTira += Q.has('vivo') ? dtR : 0; HO.tira(TIRA, tTira, H); camara.position.set(CAM ? CAM[0] : 3.2, CAM ? CAM[1] : 1.35, CAM ? CAM[2] : 3.3); camara.lookAt(CAM ? CAM[3] : 3.2, CAM ? CAM[4] : 0.95, CAM ? CAM[5] : 0); ajustaBruma(escena, camara); renderer.render(escena, camara); return; }
  if (B && HO) {
    if (!pausa) {
      if (MUERE_YO != null && B.t >= MUERE_YO) { MUERE_YO = null; window.__muro.matarYo(); }   /* ?muere=N: tu hombre cae al segundo N (vídeo y prueba del relevo) */
      if (PILOTO) PILOTO.paso();   /* v10a: el piloto juega tu hombre (&piloto=1) */
      if (paron > 0) { paron -= dtR; if (parDe) parDe.real += dtR; }   /* parón REAL: lo que dura de verdad el parón (cuadros de reloj) */
      /* v10c3 · el parón entra y sale en rampa (de 1 a 0,12 en ~0,07 s y vuelta): de golpe, el pie que iba a 17 cm por cuadro frenaba en seco (salto de postura, CA12) */
      escParon += Math.max(-dtR / 0.07 * 0.88, Math.min(dtR / 0.07 * 0.88, (paron > 0 ? 0.12 : 1) - escParon)); const esc = escParon;
      acum += dtR * esc; while (acum >= 1 / 30) { acum -= 1 / 30; const e = BATALLA ? pasoViva(1 / 30) : B.paso(1 / 30); guion(); eventos(e); if (BATALLA) vivaEventos(e); partitura(); }
      tSon += dtR; if (tSon > 0.5 && !GUION) { tSon = 0; const k = B.bloques[0].cols.filter(c => c.nEmp).length / 8; try { Son.lucha(BATALLA ? Math.min(1, k * (0.7 + PT.olaB)) : k); } catch (e) { /* sin sonido */ } }
      polvoChoque(dtR);
      PO.paso(dtR, camara); CH.paso(dtR);
    }
    sacude = Math.max(0, sacude - dtR * 2.2); if (BATALLA) vozPaso();
    apunta(dtR); pinta(); registra(dtR); tBanda += dtR; if (tBanda > 0.2) { tBanda = 0; banda(); }
    if (PO && pausa) PO.paso(0, camara);
  }
  luzDelSol(); if (pintar) renderer.render(escena, camara);
}
/* v10a · cada cuadro apunta lo que se mide: la fase del rival y el desplazamiento de los que reciben el tirón */
let faseAnt = null;
function registra(dtR) {
  const yo = B.tu.hombre(), r = yo && yo.vivo && (yo.rival || B.rivalDe(yo)), f = r ? r.d.fase : null, key = r ? r.id + ':' + f : null;
  if (key !== faseAnt) { faseAnt = key; REG.fases.push({ t: tCuadro, tB: B.t, id: r ? r.id : null, fase: f, hasta: r && r.d.hasta != null ? r.d.hasta : null, fin: r && r.d.fin != null ? r.d.fin : null, x: r ? r.x : 0, z: r ? r.z : 0 }); }
  if (f === 'abierto') { const V = HO.vis.get(r.id), q = REG.fases[REG.fases.length - 1]; if (V && V.m16) (q.dist = q.dist || []).push([+(tCuadro - q.t).toFixed(3), +Math.hypot(V.m16[12] - yo.x, V.m16[14] - yo.z).toFixed(3)]); }
  /* v10a · lo que se mide de la cámara: distancia al yelmo de tu hombre y, mientras el rival está abierto, si se le ve (torso dentro del encuadre y no detrás de tu yelmo) */
  if (yo && yo.vivo && !LEJOS() && (vista === 'oficial' || vista == null)) {
    const cy = H(yo.x, yo.z) + 1.72, d = Math.hypot(camara.position.x - yo.x, camara.position.y - cy, camara.position.z - yo.z); REG.cam.min = Math.min(REG.cam.min, d); REG.cam.n++;
    if (f === 'abierto') { const T = new THREE.Vector3(r.x, H(r.x, r.z) + 1.25, r.z).project(camara), Hd = new THREE.Vector3(yo.x, cy, yo.z).project(camara), w = innerWidth, h = innerHeight,
        pxd = Math.hypot((T.x - Hd.x) * w / 2, (T.y - Hd.y) * h / 2), rad = 0.2 / Math.max(d, 0.1) * (h / 2) / Math.tan(camara.fov * Math.PI / 360), dentro = Math.abs(T.x) < 0.95 && Math.abs(T.y) < 0.95 && T.z < 1;
      REG.cam.abierto++; if (dentro && pxd > rad) REG.cam.visto++; else if (!dentro) REG.cam.fuera = (REG.cam.fuera || 0) + 1; else REG.cam.tapado = (REG.cam.tapado || 0) + 1; }
  }
  for (const q of REG.tirones) { if (q.fin) continue; const dt = tCuadro - q.t0; if (dt > 0.7) { q.fin = true; continue; } const h = B.porId(q.quien); q.m.push([+dt.toFixed(4), +HO.tirado(q.quien).toFixed(4)]); }
}
function bucle(ahora) {
  const dtR = Math.min(0.1, (ahora - tAnt) / 1000); tAnt = ahora;
  if (!MANUAL) avanza(dtR);
  requestAnimationFrame(bucle);
}

/* ---------- arranque ---------- */
async function arranca() {
  const H0 = H;
  const [campo] = await Promise.all([
    crearCampo(escena, { H: H0, SOL, cine, sueloCine, BRUMA: escena.fog.color }).catch(e => { console.warn('Sin campo', e); return null; }),
    loadStaticIndex().then(() => loadStatic('grie_templo')).then(() => { const t = staticMesh('grie_templo'); if (!t) return; const x = -34, z = -128; t.position.set(x, H(x, z) - 0.2, z); t.rotation.y = 0.35; t.scale.setScalar(1.1); escena.add(t); }).catch(e => console.warn('Sin templo', e)),
    crearHoplitas({ escena: { add: o => { escena.add(o); o.layers.enable(1); } } }).then(h => { HO = h; if (GUION) h.abierto(false); })
  ]);
  PO = crearPolvo(escena, { color: '#d8bb90', sol: SOL });
  /* v10b-2 · perspectiva aérea: los montes lejanos del campo (pintados sin niebla) se tiñen pardo-dorados y se funden en la bruma de la escena,
     la misma que se dora hacia el sol (se comparte el color: cambia con él cada cuadro) */
  escena.traverse(o => { const u = o.material && o.material.uniforms; if (!u || !u.uB || !u.uBruma || !u.uC) return; u.uB.value = escena.fog.color; u.uC.value.lerp(new THREE.Color('#8a6e4c'), 0.75); u.uBruma.value = Math.min(0.85, u.uBruma.value + 0.35); });
  pisaHierba();
  window.__muro.campo = !!campo;
  if (TIRA) { document.body.classList.add('tira'); for (const id of ['of', 'ordenes', 'bVista', 'bRepite']) if ($(id)) $(id).hidden = true; nueva(); $('carga').classList.add('fuera'); window.__muro.listo = true; return; }
  if (GUION) { document.body.classList.add('guion'); guionInicia(); vista = vista || 'cine'; if (T_GUION != null) { correr(T_GUION); pausa = true; } }
  else if (BATALLA) { document.body.classList.add('batalla'); $('diario').hidden = !DIARIO; nuevaViva(SEM_V); vista = vista === 'hombro' ? 'oficial' : vista || 'oficial'; if (T_GUION != null) { correrViva(T_GUION); pausa = !Q.has('vivo'); } }
  else if (MOMENTO) momento(MOMENTO); else nueva();
  ponVista(vista || 'oficial');
  apunta(0); pinta(); banda(); renderer.compile(escena, camara);
  $('carga').classList.add('fuera'); window.__muro.listo = true; window.__muro.momento = MOMENTO;
}
/* donde se lucha la hierba está pisada: se quitan las matas, flores y piedras del campo en el llano de la pelea (si no, tapan a los caídos) */
function pisaHierba() {
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), cero = new THREE.Matrix4().makeScale(0, 0, 0);
  escena.traverse(o => {
    if (!o.isInstancedMesh || o.userData.nivel !== undefined || o === sombras || (PO && o === PO.malla)) return; let n = 0;
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); P.setFromMatrixPosition(M); if (Math.abs(P.x) < 16 && P.z > -26 && P.z < 18) { o.setMatrixAt(i, cero); n++; } }
    if (n) o.instanceMatrix.needsUpdate = true;
  });
}
/* para las pruebas: la medida de «nada atraviesa nada» (bloque/fisica.js medirChoques, lo que SE PINTA) y el estado */
window.__muro.choques = async (o = {}) => {
  const { medirChoques } = await import('../bloque/fisica.js'); pinta(); escena.updateMatrixWorld();
  /* v6b: cada figura, DONDE SE PINTA (el regatón puede adelantar a un hombre unos centímetros): si no, la medida no lo casa y deja de contarlo */
  const donde = (h, k) => { const V = HO.vis.get(h.id); return V && V.m16 && V.pintado === B.t ? V.m16[k] : null; };
  const figs = B.hombres.filter(h => !h.fuera).map(h => ({ x: donde(h, 12) ?? (h.vivo ? h.x : h.muerto.x + (h.muerto.ap ? h.muerto.ap.x : 0)), z: donde(h, 14) ?? (h.vivo ? h.z : h.muerto.z + (h.muerto.ap ? h.muerto.ap.z : 0)), bando: h.bando, clip: h.vivo ? '' : 'morir', h: { vivo: h.vivo, fila: h.fila, col: h.col }, t: h.vivo ? 0 : B.t - h.muerto.t }));
  const R = medirChoques(escena, Object.assign({ figs }, o));
  /* 1) la regla escrita deja que la PUNTA toque al rival hasta 0,45 m (MARGEN.puntaRival), pero la medida toma por punta el extremo que le sale
        segundo, y en el hoplita ese es el regatón: aquí se cuenta desde la punta de verdad (lo hondo que entra la lanza en el rival).
     2) se añade lo que la medida no mira: la cabeza de cada hombre contra SU PROPIO aspis ('cabeza-escudo'). */
  const quienEs = t => { const m = /fila (\d+) col (\d+) (\w)@(-?[\d.]+),(-?[\d.]+)/.exec(t || ''); return m ? { fila: +m[1], col: +m[2], bando: m[3], x: +m[4], z: +m[5] } : null; };
  R.choques = R.choques.filter(c => {
    if (c.tipo !== 'asta-rival' || c.arma !== 'lanza') return true;
    const d = quienEs(c.de), r = quienEs(c.en), h = d && B.hombres.find(x => x.vivo && !x.fuera && x.bando === d.bando && x.fila === d.fila && x.col === d.col), lz = h && HO.lanzaDe(h); if (!lz || !r) return true;
    /* la lanza como se pinta: su largo MEDIDO y cuál es la punta. El corte más lejano del extremo Q está a c.dePunta de Q: se mira con cuál de
       los dos extremos como Q cae junto al rival, y con ese se cuenta lo hondo que entra desde la punta de verdad */
    const u = [0, 1, 2].map(k => (lz.punta[k] - lz.regaton[k]) / lz.L), xA = [0, 2].map(k => lz.regaton[k] + u[k] * c.dePunta), xB = [0, 2].map(k => lz.punta[k] - u[k] * c.dePunta);
    const dA = Math.hypot(xA[0] - r.x, xA[1] - r.z), dB = Math.hypot(xB[0] - r.x, xB[1] - r.z), hondo = dA <= dB ? lz.L - c.dePunta + c.cuanto : c.dePunta;
    return hondo > 0.45; });
  for (const c of HO.cabezaEscudo(B.hombres)) R.choques.push({ tipo: 'cabeza-escudo', de: c.id + ' fila ' + c.fila + ' ' + c.clip, en: 'su aspis', cuanto: c.cuanto });
  R.cuenta = {}; for (const c of R.choques) R.cuenta[c.tipo] = (R.cuenta[c.tipo] || 0) + 1; R.total = R.choques.length; return R;
};
window.__muro.estado = () => ({ t: B.t, vista, pausa, tu: B.tu.hombre() && B.tu.hombre().id, bloques: B.bloques.map(b => ({ id: b.id, moral: +b.moral.toFixed(2), causa: b.causa, roto: b.roto, muertos: b.muertos, terreno: +b.terreno.toFixed(2) })), llamadas: renderer.info.render.calls, triangulos: renderer.info.render.triangles });
window.__muro.fila = (n = 6) => HO.fila(B.hombres, camara, B.t, n);
window.__muro.manos = (n = 40) => HO.manos(B.hombres, camara, n);   /* OB-P1v10d · CA24: las manos medidas (palma–asta, dedos, aspis; soldados.js) */   /* OB-P1v10c · CA23: la fila viva (fase y variante por hombre; soldados.js) */
window.__muro.vista = v => ponVista(v);
let MUERE_YO = Q.has('muere') ? +Q.get('muere') : null;
/* CA15 · para la prueba y el vídeo del relevo: mata a tu hombre (a manos de su rival) y di quién eres */
window.__muro.matarYo = () => { const yo = B.tu.hombre(); if (!yo || !yo.vivo) return null; B.forzar.mata(yo, yo.rival || B.rivalDe(yo) || { x: yo.x, z: yo.z - 1, id: '?' }); const n = B.tu.hombre(); REG.relevos.push({ t: B.t, reloj, antes: yo.id, ahora: n ? n.id : null, porque: 'cae', tCam: null });   /* el evento «tu» de B.forzar se pierde fuera de B.paso */ return n ? n.id : null; };
/* CA16 · los caídos: id, bando, la caída que se le pintó (clip), si su cuerpo cae dentro de la imagen y si está en el centro (|x| < 0,5 de la pantalla) */
window.__muro.caidos = () => { camara.updateMatrixWorld(); const V = new THREE.Vector3(); return B.hombres.filter(h => !h.vivo && h.muerto && !h.fuera).map(h => { const m = h.muerto, ap = m.ap || { x: 0, z: 0 }, x = m.x + ap.x + m.dx * 0.5, z = m.z + ap.z + m.dz * 0.5; V.set(x, H(x, z) + 0.25, z).project(camara); const vis = HO && HO.vis.get(h.id) || {};
  return { id: h.id, bando: h.bando, clip: vis.k || null, t: +(B.t - m.t).toFixed(2), enPantalla: Math.abs(V.x) < 0.95 && Math.abs(V.y) < 0.95 && V.z < 1, centro: Math.abs(V.x) < 0.5, sx: +V.x.toFixed(2), sy: +V.y.toFixed(2) }; }); };
window.__muro.yo = () => { const h = B.tu.hombre(); return h ? { id: h.id, fila: h.fila, col: h.col, vivo: h.vivo, x: h.x, z: h.z } : null; };
window.__muro.camara = () => ({ x: camara.position.x, y: camara.position.y, z: camara.position.z });
Object.defineProperty(window.__muro, 'HO', { get: () => HO });
window.__muro.cuadro = dt => { avanza(dt); return B ? B.t : 0; };
window.__muro.reloj = () => reloj;
window.__muro.reinicia = sem => { window.__muro.semilla = sem; momento('mano'); pausa = false; };   /* otro duelo con otra semilla (la medida junta varios: los de delante de Argos se acaban) */
window.__muro.corre = (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) avanza(dt); return reloj; };   /* n cuadros seguidos (sin pintar si pintar(false)) */
window.__muro.pintar = p => { pintar = !!p; };
window.__muro.vida = VIDA;   /* VIVA-5: la prueba de la aclamación la lleva sin pintar */            /* false: simula sin pintar (para medir deprisa) */
window.__muro.sinChispas = o => { oculta = o === true; modoCH = typeof o === 'string' ? o : 0; };   /* true: ninguna; 'chispas' o 'destello': solo eso */
window.__muro.sinAviso = o => { sinAviso = !!o; };      /* para medir qué píxeles son el aviso de la lanza (CA1) */       /* para medir qué píxeles son de las chispas */
window.__muro.rival = () => { const yo = B.tu.hombre(), r = yo && (yo.rival || B.rivalDe(yo)); return r ? { id: r.id, fase: r.d.fase, x: r.x, z: r.z, vida: r.vida } : null; };
window.__muro.pausa = p => { pausa = !!p; };
window.__muro.piloto = () => PILOTO;
/* v10b · para medir la luz (mide-luz.mjs): la escena, la cámara, el sol y el cielo */
window.__muro.g = { THREE, escena, camara, renderer, SOL, cielo, halo, raya, H, PO: () => PO, B: () => B, pinta: () => { luzDelSol(); renderer.render(escena, camara); } };
requestAnimationFrame(bucle);
arranca().catch(e => { console.error('OB-P1: no arranca', e); $('carga').textContent = 'No se pudo formar el muro'; });
