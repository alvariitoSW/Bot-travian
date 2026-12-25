/* AQVILA · BT3: el TALLER de la batalla (tecla F2 dentro de la batalla, en el PC). Para pulir la batalla con el jugador, que no programa:
   1. Medidor: cuadros por segundo, cuánto tarda el cálculo y cuánto el dibujo, y «¿Qué la frena?», que apaga cada parte un momento y
      dice cuánto se gana (en su PC, no en el nuestro).
   2. Interruptores y ajustes: hierba, polvo, árboles y piedras, sombras; nitidez (automática o fija) y detalle de los soldados cercanos.
   3. «Esto está mal»: pausa, saca la foto de la batalla, deja escribir una frase y la guarda en el PC (tools/servir-pc.mjs, carpeta
      C:\AQVILA\notas-taller) con el estado de ese momento. Si no hay servidor de notas, la descarga.
   Uso: alterna(el, mn) abre o cierra el panel dentro de #mn; mn es window.__mn (js/ui-mando.js, gancho «taller»). */
const CSS = `
#tl{position:absolute;right:10px;top:calc(env(safe-area-inset-top) + 62px);z-index:8;width:300px;max-height:calc(100% - 80px);overflow:auto;padding:12px;border-radius:14px;
  background:linear-gradient(rgba(34,26,15,.96),rgba(16,12,8,.97));border:1px solid rgba(201,164,90,.55);border-top:3px solid #e9c063;box-shadow:0 14px 40px rgba(0,0,0,.6);
  font:13px/1.35 Georgia,serif;color:#f1ead9;pointer-events:auto}
#tl h2{margin:0 0 6px;font:700 15px Cinzel,Georgia,serif;letter-spacing:.06em;color:#f6dc9a;display:flex;justify-content:space-between;align-items:center}
#tl h2 small{font:400 11px Georgia,serif;color:#cdbf9d;letter-spacing:0}
#tl h3{margin:12px 0 5px;font:600 11px Cinzel,Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#e9c063}
#tl .fps{display:flex;align-items:baseline;gap:8px}
#tl .fps b{font:700 34px/1 Cinzel,Georgia,serif;color:#f6dc9a}
#tl .fps b.mal{color:#ff8f78}#tl .fps b.medio{color:#f0c060}#tl .fps b.bien{color:#9fdc7c}
#tl .barra{display:flex;height:8px;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.08);margin:6px 0 3px}
#tl .barra i{display:block;height:100%}#tl .barra .c{background:#e0a030}#tl .barra .d{background:#7aa0d8}
#tl .ley{font-size:11.5px;color:#cdbf9d}
#tl button{font:inherit;color:inherit;cursor:pointer}
#tl .fila{display:flex;flex-wrap:wrap;gap:5px}
#tl .op{flex:1 1 auto;min-height:34px;padding:0 9px;border-radius:9px;background:rgba(255,255,255,.06);border:1px solid rgba(201,164,90,.45);font-size:12.5px}
#tl .op.on{background:rgba(233,192,99,.2);border-color:#e9c063;color:#f6dc9a}
#tl .op.off{opacity:.55;text-decoration:line-through}
#tl .gordo{width:100%;min-height:40px;margin-top:6px;border-radius:10px;background:linear-gradient(#8a2a20,#5c1b15);border:1px solid #e9c063;font:700 13px Cinzel,Georgia,serif;letter-spacing:.04em}
#tl .gordo.b{background:linear-gradient(#3a2c14,#241b0d)}
#tl ol{margin:6px 0 0;padding-left:20px}#tl li{margin:2px 0}
#tl li b{color:#f6dc9a}
#tl textarea{width:100%;min-height:64px;margin-top:6px;padding:6px 8px;border-radius:8px;border:1px solid rgba(201,164,90,.55);background:rgba(0,0,0,.35);color:#f1ead9;font:13px Georgia,serif;resize:vertical;box-sizing:border-box}
#tl img.foto{display:block;width:100%;margin-top:6px;border-radius:8px;border:1px solid rgba(201,164,90,.4)}
#tl .ok{color:#9fdc7c}#tl .malo{color:#ff8f78}
`;
const PARTES = [['hierba', 'Hierba'], ['polvo', 'Polvo'], ['paisaje', 'Árboles, piedras y montes'], ['sombras', 'Sombras']];
let panel = null, mn = null, reloj = 0, detalle = 'alto';

export function alterna(el, gancho) {
  mn = gancho; if (!mn || !mn.taller) return;
  if (panel && panel.isConnected) { cerrar(); return; }
  if (!document.getElementById('tl-css')) { const s = document.createElement('style'); s.id = 'tl-css'; s.textContent = CSS; document.head.appendChild(s); }
  panel = document.createElement('div'); panel.id = 'tl'; panel.innerHTML = html(); el.querySelector('#mn-hud').appendChild(panel);
  panel.addEventListener('click', clic); panel.addEventListener('pointerdown', e => e.stopPropagation()); panel.addEventListener('keydown', e => e.stopPropagation());
  pinta(); reloj = setInterval(pinta, 500); notas();
}
function cerrar() { clearInterval(reloj); if (panel) panel.remove(); panel = null; }

function html() {
  const T = mn.taller;
  return `<h2>Taller <small>F2 cierra</small></h2>
  <div class="fps"><b id="tl-fps">–</b><span>cuadros por segundo</span></div>
  <div class="barra"><i class="c" id="tl-c"></i><i class="d" id="tl-d"></i></div>
  <div class="ley" id="tl-ley">Naranja: cálculo del juego · azul: dibujo en la tarjeta</div>
  <button type="button" class="gordo b" data-t="diag">¿Qué la frena?</button>
  <div id="tl-diag"></div>
  <h3>Qué se dibuja</h3>
  <div class="fila">${PARTES.map(([k, n]) => `<button type="button" class="op${T.off.has(k) ? ' off' : ' on'}" data-parte="${k}">${n}</button>`).join('')}</div>
  <h3>Embellecer (color de película)</h3>
  <div class="fila" id="tl-emb"><button type="button" class="op" data-emb="1">Encendido</button><button type="button" class="op" data-emb="0">Apagado</button></div>
  <h3>Nitidez</h3>
  <div class="fila" id="tl-nit">${[['auto', 'Automática'], ['1', '100 %'], ['0.75', '75 %'], ['0.55', '55 %']].map(([v, n]) => `<button type="button" class="op" data-nit="${v}">${n}</button>`).join('')}</div>
  <h3>Soldados con detalle cerca</h3>
  <div class="fila" id="tl-det">${[['alto', 'Muchos'], ['medio', 'Algunos'], ['bajo', 'Pocos']].map(([v, n]) => `<button type="button" class="op${v === detalle ? ' on' : ''}" data-det="${v}">${n}</button>`).join('')}</div>
  <h3>Esto está mal</h3>
  <div class="ley">Pausa, saca una foto de este momento y escribe en una frase qué ves mal. Se guarda en tu PC y Claude la lee.</div>
  <button type="button" class="gordo" data-t="nota">Esto está mal</button>
  <div id="tl-nota"></div>
  <div class="ley" id="tl-notas" style="margin-top:6px"></div>`;
}

function pinta() {
  if (!panel || !panel.isConnected) { cerrar(); return; }
  const m = mn.taller.medida(), q = panel.querySelector.bind(panel);
  const f = q('#tl-fps'); f.textContent = m.fps; f.className = m.fps < 25 ? 'mal' : m.fps < 45 ? 'medio' : 'bien';
  const c = Math.min(m.calc, m.cuadro), d = Math.max(0, m.cuadro - c);
  q('#tl-c').style.width = Math.round(c / Math.max(16.7, m.cuadro) * 100) + '%'; q('#tl-d').style.width = Math.round(d / Math.max(16.7, m.cuadro) * 100) + '%';
  q('#tl-ley').textContent = 'Cálculo ' + c.toFixed(1) + ' ms · dibujo ' + d.toFixed(1) + ' ms · ' + Math.round(m.tri / 1000) + ' mil triángulos · ' + m.cerca + ' soldados con detalle';
  for (const b of q('#tl-nit').children) b.classList.toggle('on', b.dataset.nit === 'auto' ? m.auto : !m.auto && Math.abs(+b.dataset.nit - m.nitidez) < 0.01);
  const E = window.Embellecer, eb = q('#tl-emb'); if (eb) { eb.hidden = !E; if (E) for (const b of eb.children) b.classList.toggle('on', (b.dataset.emb === '1') === E.esta()); }
  const auto = q('#tl-nit [data-nit=auto]'); auto.textContent = m.auto ? 'Automática (' + Math.round(m.nitidez * 100) + ' %)' : 'Automática';
}

const espera = ms => new Promise(r => setTimeout(r, ms));
async function mide(ms) { await espera(700); const a = []; const t0 = performance.now(); while (performance.now() - t0 < ms) { a.push(mn.taller.medida().fps); await espera(100); } a.sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; }
async function diagnostico() {
  const box = panel.querySelector('#tl-diag'), T = mn.taller, antesOff = new Set(T.off), antesNit = T.medida().auto ? null : T.medida().nitidez, antesDet = detalle;
  box.innerHTML = '<div class="ley">Midiendo… (unos 15 s; no toques nada)</div>';
  T.off.clear(); T.nitidez(1); T.detalle('alto');
  const base = await mide(1500), r = [];
  for (const [k, n] of PARTES) { T.off.add(k); r.push(['Sin ' + n.toLowerCase(), await mide(1300)]); T.off.delete(k); }
  T.detalle('bajo'); r.push(['Pocos soldados con detalle', await mide(1300)]); T.detalle('alto');
  T.nitidez(0.55); r.push(['Nitidez al 55 %', await mide(1300)]); T.nitidez(1);
  const E = window.Embellecer; if (E) { const era = E.esta(); E.poner(!era); r.push([era ? 'Sin embellecer' : 'Con embellecer', await mide(1300)]); E.poner(era); }
  for (const k of antesOff) T.off.add(k); T.nitidez(antesNit); T.detalle(antesDet);
  r.sort((a, b) => b[1] - a[1]);
  if (!panel) return;
  box.innerHTML = `<div class="ley" style="margin-top:6px">Con todo: <b>${base}</b> cuadros. Lo que más ayuda arriba:</div><ol>${r.map(([n, f]) => `<li>${n}: <b>${f}</b> (${f - base >= 0 ? '+' : ''}${f - base})</li>`).join('')}</ol>`;
  console.info('[Taller] diagnóstico', base, r);
}

async function hazNota() {
  const box = panel.querySelector('#tl-nota'), T = mn.taller;
  T.pausa(true); T.cuadroYa();
  let foto = null;
  try { const lz = T.lienzo(), k = Math.min(1, 960 / lz.width), c = document.createElement('canvas'); c.width = Math.round(lz.width * k); c.height = Math.round(lz.height * k); c.getContext('2d').drawImage(lz, 0, 0, c.width, c.height); foto = c.toDataURL('image/jpeg', 0.8); } catch (e) { foto = null; }
  box.innerHTML = (foto ? `<img class="foto" src="${foto}" alt="Foto de este momento">` : '') + `<textarea id="tl-txt" placeholder="Ej.: los de delante no se miran a la cara"></textarea><div class="fila" style="margin-top:6px"><button type="button" class="op on" data-t="guarda">Guardar nota</button><button type="button" class="op" data-t="olvida">Cancelar</button></div>`;
  box._foto = foto; const ta = box.querySelector('textarea'); ta.focus();
}
async function guardaNota() {
  const box = panel.querySelector('#tl-nota'), txt = (box.querySelector('textarea') || {}).value || '', e = mn.estado(), S = mn.S;
  const sel = (e.sel || []).map(i => S.man[i]).filter(Boolean).map(u => ({ nom: u.nom, tropa: u.tropa, forma: u.forma, n: Math.round(u.n), moral: +u.moral.toFixed(2), estado: u.estado }));
  const d = { texto: txt.trim(), cuando: new Date().toISOString(), t: Math.round(e.t), vista: document.getElementById('mn') && document.getElementById('mn').classList.contains('oficial') ? 'oficial' : 'colina', cam: e.cam, elegidos: sel, medida: mn.taller.medida(), pantalla: innerWidth + 'x' + innerHeight, foto: box._foto };
  try {
    const r = await fetch('/taller/nota', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }), j = await r.json();
    if (!j.ok) throw new Error(j.error || 'no');
    box.innerHTML = '<div class="ok">Guardada. Claude la leerá. Puedes seguir jugando.</div>';
  } catch (x) {   /* sin el servidor del PC: se descarga */
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = 'nota-taller-' + Date.now() + '.json'; a.click();
    box.innerHTML = '<div class="malo">No encontré la carpeta de notas: la he descargado.</div>';
  }
  notas();
}
async function notas() { try { const j = await (await fetch('/taller/notas')).json(); if (panel) panel.querySelector('#tl-notas').textContent = j.n ? 'Notas guardadas: ' + j.n : ''; } catch (e) { /* sin servidor */ } }

function clic(e) {
  const b = e.target.closest('button'); if (!b) return; const T = mn.taller;
  if (b.dataset.parte) { const k = b.dataset.parte; if (T.off.has(k)) T.off.delete(k); else T.off.add(k); b.classList.toggle('off', T.off.has(k)); b.classList.toggle('on', !T.off.has(k)); return; }
  if (b.dataset.emb && window.Embellecer) { window.Embellecer.poner(b.dataset.emb === '1'); pinta(); return; }   /* ARTE: el embellecedor (js/gfx/embellecer.js) */
  if (b.dataset.nit) { T.nitidez(b.dataset.nit === 'auto' ? null : +b.dataset.nit); pinta(); return; }
  if (b.dataset.det) { detalle = b.dataset.det; T.detalle(detalle); for (const x of panel.querySelectorAll('[data-det]')) x.classList.toggle('on', x === b); return; }
  if (b.dataset.t === 'diag') { b.disabled = true; diagnostico().finally(() => { b.disabled = false; }); return; }
  if (b.dataset.t === 'nota') { hazNota(); return; }
  if (b.dataset.t === 'guarda') { guardaNota(); return; }
  if (b.dataset.t === 'olvida') { panel.querySelector('#tl-nota').innerHTML = ''; return; }
}
