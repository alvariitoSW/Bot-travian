// PINTOR PROVISIONAL. Cumple la lista de funciones que usa juego.js; lo sustituirá la ciudad en 3D. Metros: x este, y norte, z arriba.
const MUNDO = (() => {
  let cv, g, W, H, d = 1, luz = 0;
  const cam = { x: 0, y: 5, k: 14 }, G = new Map(), CX = [-58, 58], CY = [-70, 46], KY = .66, KZ = .72;
  const CAJ = [[-12, 17.5, 12, 21, 4, '#d8c39a'], [-45, 31, -33, 41, 5, '#c98d5c'], [-31, 31, -20, 40, 4, '#d0a070'], [-18, 31, -7, 42, 5, '#c98d5c'], [-5, 31, 6, 39, 4, '#d6ab78'], [8, 31, 18, 41, 5, '#c98d5c'], [20, 31, 33, 40, 4, '#d0a070'], [35, 31, 45, 41, 5, '#c98d5c'], [-32, -66, 32, -52, 9, '#e2cfa6']];
  const COL = { alejandro: ['#b3261e', '#e9c46a'], filipo: ['#ffffff', '#5b3a1e'], guardia: ['#7b6a45', '#c9a24a'], noble: ['#5b3b7a', '#3b2514'], mujer: ['#e8dcc0', '#8a4a22'], viejo: ['#8d8f88', '#ddd'], mozo: ['#8a6b3f', '#3b2514'], vecino: ['#c7a983', '#4a2f1c'], actor: ['#e0a020', '#3b2514'], amigo: ['#2f6f8f', '#4a2f1c'] };
  const ang = (x, y) => Math.hypot(x, y);
  const enGradas = (x, y) => ang(x, y) > 14.2 && ang(x, y) < 33 && y < 4;
  const libre = (x, y) => { if (x < -46 || x > 46 || y < -14.2 || y > 30) return false; if (enGradas(x, y)) return false; if (ang(x, y) > 14.2 && y < 4) return false; for (const b of CAJ) if (x > b[0] - .5 && x < b[2] + .5 && y > b[1] - .5 && y < b[3] + .5) return false; return true; };
  const altura = (x, y) => enGradas(x, y) ? Math.floor((ang(x, y) - 14) / 2) * .8 + .5 : 0;
  const S = (x, y, z = 0) => [W / 2 + (x - cam.x) * cam.k, H / 2 - (y - cam.y) * cam.k * KY - z * cam.k * KZ];
  const pol = (P, f) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = f; g.fill(); };
  const osc = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => v * k | 0)})`; };
  return {
    provisional: true, inicia(c) { cv = c; g = c.getContext('2d'); this.tam(); return Promise.resolve(); },
    tam() { d = Math.min(devicePixelRatio || 1, 1.6); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; },
    libre, altura, aSuelo: (px, py) => [(px - W / 2) / cam.k + cam.x, (H / 2 - py) / (cam.k * KY) + cam.y], aPantalla: S,
    // ancho = metros que se ven a lo ancho; alto = metros a lo alto. Se queda con el que quepa.
    camara(x, y, ancho, alto) { cam.x = x; cam.y = y; cam.k = Math.min(W / ancho, H / alto / KY); },
    persona(id, tipo) { G.set(id, { tipo, x: 0, y: 0, dir: 0, an: 'quieto', al: 1, f: Math.random() * 9 }); },
    quita(id) { G.delete(id); }, pon(id, x, y, dir, an, al) { const p = G.get(id); if (p) Object.assign(p, { x, y, dir, an, al }); }, hora(h) { luz = h; },
    pinta(dt) {
      g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#8c9a5b'; g.fillRect(0, 0, W, H);
      pol([S(-60, 22.5), S(60, 22.5), S(60, 30), S(-60, 30)], '#cdb68a'); pol([S(-24, 4), S(24, 4), S(24, 23), S(-24, 23)], '#cbb588');
      for (let r = 33; r >= 14; r -= 2) { g.beginPath(); const z = r > 14 ? (r - 14) / 2 * .8 : 0, c = S(0, 0, z); g.ellipse(c[0], c[1], r * cam.k, r * cam.k * KY, 0, 0, Math.PI); g.fillStyle = r % 4 == 1 ? '#a5ae6d' : '#97a162'; g.fill(); }
      const c = S(0, 0); g.beginPath(); g.ellipse(...c, 14 * cam.k, 14 * cam.k * KY, 0, 0, 7); g.fillStyle = '#dcc89c'; g.fill();
      const A = [...CAJ.map(b => ({ y: b[1], b })), { y: 0, b: [-1, -1, 1, 1, 1, '#efe3c4'] }, ...[...G.values()].filter(p => p.al > .02).map(p => ({ y: p.y, p }))].sort((a, b) => b.y - a.y);
      for (const { b, p } of A) {
        if (b) { const [x0, y0, x1, y1, h, co] = b; pol([S(x0, y0), S(x1, y0), S(x1, y0, h), S(x0, y0, h)], osc(co, .8)); pol([S(x0, y0, h), S(x1, y0, h), S(x1, y1, h), S(x0, y1, h)], co); continue; }
        p.f += dt * (p.an == 'corre' ? 14 : 9); g.globalAlpha = p.al; const z = altura(p.x, p.y), k = cam.k, q = S(p.x, p.y, z), [co, pe] = COL[p.tipo] || COL.vecino, e = Math.max(1, 9 / k), an = p.an == 'anda' || p.an == 'corre', b2 = an ? Math.abs(Math.sin(p.f)) * .12 : 0;
        const u = k * e; g.fillStyle = 'rgba(40,25,10,.3)'; g.beginPath(); g.ellipse(q[0], q[1], u * .5, u * .28, 0, 0, 7); g.fill();
        if (p.tipo == 'caballo') { g.fillStyle = '#6b4526'; g.fillRect(q[0] - u, q[1] - u * 1.3, u * 2, u * .8); g.fillRect(q[0] + u * .7, q[1] - u * 1.9, u * .4, u * .9); g.globalAlpha = 1; continue; }
        if (p.an == 'tumbado') { g.fillStyle = co; g.fillRect(q[0] - u * .8, q[1] - u * .3, u * 1.3, u * .4); g.fillStyle = pe; g.beginPath(); g.arc(q[0] + u * .7, q[1] - u * .1, u * .2, 0, 7); g.fill(); g.globalAlpha = 1; continue; }
        g.fillStyle = co; g.beginPath(); g.roundRect(q[0] - u * .3, q[1] - u * (1.25 + b2), u * .6, u * 1.25, u * .2); g.fill(); g.fillStyle = '#e0b48c'; g.beginPath(); g.arc(q[0], q[1] - u * (1.45 + b2), u * .22, 0, 7); g.fill(); g.fillStyle = pe; g.beginPath(); g.arc(q[0], q[1] - u * (1.5 + b2), u * .22, Math.PI, 0); g.fill(); g.globalAlpha = 1;
      }
      g.fillStyle = `rgba(20,20,60,${luz > .8 ? (luz - .8) * 1.4 : 0})`; g.fillRect(0, 0, W, H); if (luz < .2) { g.fillStyle = `rgba(230,120,90,${(.2 - luz)})`; g.fillRect(0, 0, W, H); }
    },
  };
})();
