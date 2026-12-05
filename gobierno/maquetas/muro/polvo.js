/* AQVILA · OB-P1 · El polvo donde chocan: bocanadas de tierra seca que suben y se abren a ras de suelo, a contraluz.
   Una sola llamada de dibujo (InstancedMesh de cuadrados que miran a la cámara). Sin velo: cada bocanada es pequeña, baja y se apaga en
   unos 2 s; nunca tapa la pantalla entera. Color: el de la bruma del campo (MUNDO.bruma), algo más claro. */
import { THREE } from '../../../js/gfx/models.js';

export function crearPolvo(escena, { color = '#d2b48a', cap = 140, sol = null } = {}) {
  /* v10b: el polvo entre la cámara y el sol se enciende dorado (dispersión hacia delante); de espaldas al sol, apagado y grisáceo */
  const ORO = new THREE.Color(1.45, 1.05, 0.60), GRIS = new THREE.Color(0.72, 0.70, 0.68), CI = new THREE.Color();
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 34, 2, 32, 32, 31);
  r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.45, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(1, 1), alfa = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1); alfa.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aAlfa', alfa);
  const mat = new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, depthWrite: false, fog: true });
  mat.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute float aAlfa; varying float vAlfa;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vAlfa = aAlfa;');
    sh.fragmentShader = 'varying float vAlfa;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a *= vAlfa;');
  };
  mat.customProgramCacheKey = () => 'ob-p1-polvo';
  const malla = new THREE.InstancedMesh(geo, mat, cap); for (let i = 0; i < cap; i++) malla.setColorAt(i, GRIS); malla.frustumCulled = false; malla.count = 0; malla.renderOrder = 5; malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage); escena.add(malla);
  const vivas = [], M = new THREE.Matrix4(), P = new THREE.Vector3(), E = new THREE.Vector3();
  let semilla = 3; const azar = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };
  return {
    malla,
    /* OB-P1v9: calma 0–1 (el polvo «se asienta»: más bajo, más fino, sube menos) y despeja {x, z, k} (se aparta de la línea entre la cámara
       y ese punto, con fuerza k): los pone la escena en cada paso */
    calma: 0, despeja: null,
    /* una bocanada en (x, y, z): fuerza 0–1 (un golpe, un caído, el choque de dos filas) */
    sopla(x, y, z, fuerza = 1) {
      const n = 1 + Math.round(fuerza * 2);
      for (let i = 0; i < n && vivas.length < cap; i++) vivas.push({ x: x + (azar() - 0.5) * 0.8, y: y + 0.05 + azar() * 0.3 * (1 - 0.7 * this.calma), z: z + (azar() - 0.5) * 0.8, t: 0, vida: 1.6 + azar() * 1.2,
        tam: 0.9 + azar() * 0.8 * fuerza, vx: (azar() - 0.5) * 0.4, vz: (azar() - 0.5) * 0.4, a: 0.3 + 0.2 * fuerza });
    },
    paso(dt, camara) {
      let n = 0;
      for (let i = vivas.length - 1; i >= 0; i--) { const p = vivas[i]; p.t += dt; if (p.t > p.vida) { vivas.splice(i, 1); continue; } }
      const c = this.calma, D = this.despeja, cx = camara.position.x, cz = camara.position.z, dx = D ? D.x - cx : 0, dz = D ? D.z - cz : 0, dd = dx * dx + dz * dz || 1;
      for (const p of vivas) {
        const u = p.t / p.vida; p.x += p.vx * dt; p.z += p.vz * dt; p.y += 0.3 * (1 - 0.85 * c) * dt;
        const s = p.tam * (1 - 0.3 * c) * (1 + 1.8 * (1 - 0.5 * c) * u); P.set(p.x, p.y + s * 0.12 * (1 - 0.6 * c), p.z); E.set(s, s * 0.5, 1);   /* v10b: más bajo y aplastado: separa planos a ras de suelo sin tapar el torso de la 1.ª fila */ M.compose(P, camara.quaternion, E); malla.setMatrixAt(n, M);
        let a = p.a * Math.min(1, u * 6) * (1 - u) * (1 - u) * (1 - 0.55 * c);
        if (D) { const q = ((p.x - cx) * dx + (p.z - cz) * dz) / dd; if (q > -0.1 && q < 1.15) { const ex = cx + dx * q - p.x, ez = cz + dz * q - p.z, f = Math.min(1, Math.hypot(ex, ez) / 2.2); a *= 1 - D.k * (1 - f); } }
        if (sol) { const vx = p.x - cx, vy = p.y - camara.position.y, vz = p.z - cz, vl = Math.hypot(vx, vy, vz) || 1, f = Math.max(0, (vx * sol.x + vy * sol.y + vz * sol.z) / vl); malla.setColorAt(n, CI.copy(GRIS).lerp(ORO, f * f * f)); }
        alfa.setX(n, a); n++;
      }
      malla.count = n; malla.instanceMatrix.needsUpdate = true; alfa.needsUpdate = true; if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
    },
    limpia() { vivas.length = 0; malla.count = 0; }
  };
}
