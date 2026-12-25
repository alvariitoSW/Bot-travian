/* AQVILA — prueba de las cuentas del ratón y el teclado en el mapa (js/gfx/mapa-manejo.js, MAPAS-7).
   Uso: node test/mapa-manejo.test.mjs */
import { pasoRueda, sueloBajo, rumbo, Teclas } from '../js/gfx/mapa-manejo.js';
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('FALLA: ' + m); } }, cerca = (a, b, e) => Math.abs(a - b) <= (e || 1e-9);
// rueda: alejar y acercar se deshacen, un panel táctil suma lo mismo que una muesca y Firefox (líneas) también cuenta
ok(pasoRueda({ deltaY: 100 }) > 1 && pasoRueda({ deltaY: -100 }) < 1, 'rueda abajo aleja, arriba acerca');
ok(cerca(pasoRueda({ deltaY: 100 }) * pasoRueda({ deltaY: -100 }), 1), 'acercar y alejar una muesca deja la vista igual');
ok(cerca(pasoRueda({ deltaY: 10 }) ** 10, pasoRueda({ deltaY: 100 })), 'diez pasos de 10 valen como uno de 100');
ok(cerca(pasoRueda({ deltaY: 3, deltaMode: 1 }), pasoRueda({ deltaY: 99 })), 'la rueda por líneas cuenta como la de píxeles');
ok(pasoRueda({ deltaY: 5000 }) < 1.3, 'un tirón enorme no salta de golpe');
// suelo bajo el ratón: se compara con la proyección de la cámara, hecha aparte
const W = 1366, H = 768, FOV = 36;
const pantalla = (x, z, c) => { const s = Math.sin(c.pitch), k = Math.cos(c.pitch), vy = -s * c.dist, vz = z - k * c.dist, hondo = -s * vy - k * vz, alto = k * vy - s * vz, t = Math.tan(FOV * Math.PI / 360) * hondo; return [(x / t / (W / H) + 1) / 2 * W, (1 - alto / t) / 2 * H]; };
for (const c of [{ dist: 46, pitch: 0.35 }, { dist: 180, pitch: 1.22 }, { dist: 20, pitch: 0.5 }]) {
  const m = sueloBajo(W / 2, H / 2, W, H, c, FOV); ok(cerca(m[0], 0, 1e-9) && cerca(m[1], 0, 1e-9), 'el centro de la pantalla es el centro de la vista');
  for (const [px, py] of [[300, 500], [1200, 700], [683, 420]]) { const g = sueloBajo(px, py, W, H, c, FOV), q = pantalla(g[0], g[1], c); ok(cerca(q[0], px, 0.01) && cerca(q[1], py, 0.01), `suelo bajo ${px},${py} (distancia ${c.dist}): vuelve a ${q.map(v => v.toFixed(1))}`); }
  const cielo = sueloBajo(683, 0, W, H, { dist: c.dist, pitch: 0.1 }, FOV); ok(cielo.every(Number.isFinite) && Math.hypot(...cielo) < c.dist * 5, 'hacia el cielo no se va al infinito');
}
// teclas
ok(rumbo(['KeyW']).join() === '0,-1' && rumbo(['ArrowRight']).join() === '1,0', 'W sube y la flecha derecha va a la derecha');
ok(cerca(Math.hypot(...rumbo(['KeyW', 'KeyD'])), 1), 'en diagonal no se va más deprisa'); ok(rumbo(['KeyA', 'KeyD'])[0] === 0, 'dos teclas contrarias se anulan'); ok(cerca(Math.hypot(...rumbo(['KeyW', 'ArrowUp'])), 1), 'la misma dirección por dos teclas no suma');
const oy = {}; globalThis.window = { addEventListener: (n, f) => { oy[n] = f; }, removeEventListener: n => { delete oy[n]; } };
let activo = true, esc = 0, zoom = 0; const T = new Teclas({ activo: () => activo, alZoom: s => { zoom += s; }, alEscape: () => { esc++; } }), ev = o => Object.assign({ preventDefault() {}, target: { tagName: 'BODY' } }, o);
oy.keydown(ev({ code: 'KeyD', key: 'd' })); ok(T.avance(0.1)[0] === 90, 'con D pulsada avanza a 900 píxeles por segundo'); oy.keyup(ev({ code: 'KeyD' })); ok(T.avance(0.1) === null, 'al soltar, se para');
oy.keydown(ev({ code: 'KeyD', key: 'd', target: { tagName: 'INPUT' } })); ok(T.avance(0.1) === null, 'escribiendo en un cuadro no se mueve el mapa'); oy.keydown(ev({ code: 'KeyS', key: 's', ctrlKey: true })); ok(T.avance(0.1) === null, 'Ctrl+S no mueve el mapa');
oy.keydown(ev({ code: 'KeyW', key: 'w' })); activo = false; ok(T.avance(0.1) === null, 'si se abre una ventana encima, se para'); activo = true; ok(T.avance(0.1) === null, 'y no arranca sola al cerrarla');
oy.keydown(ev({ key: '+' })); oy.keydown(ev({ key: '-' })); oy.keydown(ev({ key: '+' })); oy.keydown(ev({ key: 'Escape' })); ok(zoom === 1 && esc === 1, '+, − y Esc llegan');
oy.keydown(ev({ code: 'KeyW', key: 'w' })); oy.blur(); ok(T.avance(0.1) === null, 'al cambiar de ventana no se queda corriendo');
console.log(fallos ? fallos + ' fallos' : 'Manejo del mapa: todo bien'); process.exit(fallos ? 1 : 0);
