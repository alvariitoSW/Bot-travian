/* AQVILA · CM1: COMENTAR el juego, como los comentarios de un artifact, en cualquier pantalla (menú, ciudad, mapa, Batallas, batalla).
   Solo aparece cuando el juego lo sirve tools/servir-pc.mjs en el PC (responde /taller/notas): en la web publicada no sale.
   Botón «Comentar» abajo a la derecha → clic en el sitio exacto → escribir → se guarda una chincheta numerada en ese punto, con la foto
   del dibujo 3D de debajo (si lo hay), la pantalla y el texto de lo que había allí. Las notas van a C:\AQVILA\notas-taller (una .json y
   una .jpg por comentario). Claude las lee, hace el cambio y escribe en la .json «hecho»: la chincheta pasa a verde con su respuesta. */
const CSS = `
#cm-b{position:fixed;right:14px;bottom:14px;z-index:2147483000;display:flex;align-items:center;gap:7px;min-height:44px;padding:0 16px 0 12px;border-radius:999px;
  background:linear-gradient(#8a2a20,#5c1b15);border:1.5px solid #e9c063;color:#fff3dc;font:700 14px Cinzel,Georgia,serif;letter-spacing:.04em;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.55)}
#cm-b svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
body:has(#pz) #cm-b{top:9px;bottom:auto;right:104px}
body:has(#mn) #cm-b{top:58px;bottom:auto;right:10px;min-height:34px;font-size:12px}
#cm-b.on{background:linear-gradient(#e9c063,#b8862b);color:#1f170b}
#cm-b i{font-style:normal;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#1f170b;color:#f6dc9a;font:700 11px/20px system-ui,sans-serif;text-align:center}
#cm-velo{position:fixed;inset:0;z-index:2147482990;cursor:crosshair;background:rgba(233,192,99,.06);box-shadow:inset 0 0 0 3px rgba(233,192,99,.75)}
#cm-velo p{position:absolute;left:50%;top:14px;transform:translateX(-50%);margin:0;padding:8px 16px;border-radius:999px;background:rgba(20,16,11,.92);border:1px solid #e9c063;color:#f6dc9a;font:600 14px Georgia,serif;pointer-events:none}
.cm-pin{position:fixed;z-index:2147482995;width:28px;height:28px;margin:-28px 0 0 -4px;border-radius:14px 14px 14px 2px;background:#c23a2e;border:2px solid #fff3dc;color:#fff;font:700 13px/24px system-ui,sans-serif;text-align:center;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.5)}
.cm-pin.hecho{background:#4f8f3a}
#cm-caja{position:fixed;z-index:2147483001;width:300px;padding:12px;border-radius:14px;background:linear-gradient(rgba(34,26,15,.97),rgba(16,12,8,.98));border:1px solid #c9a45a;border-top:3px solid #e9c063;color:#f1ead9;font:13px/1.4 Georgia,serif;box-shadow:0 14px 40px rgba(0,0,0,.6)}
#cm-caja h4{margin:0 0 6px;font:700 13px Cinzel,Georgia,serif;color:#f6dc9a}
#cm-caja textarea{width:100%;min-height:80px;box-sizing:border-box;padding:7px 9px;border-radius:8px;border:1px solid rgba(201,164,90,.55);background:rgba(0,0,0,.35);color:#f1ead9;font:14px Georgia,serif;resize:vertical}
#cm-caja .f{display:flex;gap:6px;margin-top:8px}
#cm-caja button{flex:1;min-height:38px;border-radius:9px;border:1px solid #c9a45a;background:rgba(255,255,255,.06);color:inherit;font:700 13px Georgia,serif;cursor:pointer}
#cm-caja button.si{background:linear-gradient(#8a2a20,#5c1b15);border-color:#e9c063}
#cm-caja .r{margin-top:8px;padding:7px 9px;border-radius:8px;background:rgba(79,143,58,.25);border:1px solid #4f8f3a}
#cm-caja .q{color:#cdbf9d;font-size:12px}
`;
let modo = false, lista = [];
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* en qué pantalla está el jugador: lo de encima de todo */
function pantalla() {
  const vis = id => { const e = $(id); return e && !e.hidden && e.offsetParent !== null || (e && getComputedStyle(e).position === 'fixed' && getComputedStyle(e).display !== 'none' && !e.hidden); };
  const mn = $('mn'); if (mn) return mn.classList.contains('oficial') ? 'batalla · ojos del oficial' : 'batalla';
  const bt = $('bt'); if (bt && !bt.hidden) return 'batallas · ' + ((bt.className.match(/bt-(\w+)/) || [, 'menú'])[1]);
  if (vis('menu')) return 'menú principal';
  const UI = window.UI; if (UI && UI.tab) return 'juego · ' + UI.tab;
  return 'juego';
}
/* lo que hay en el punto: el botón o el texto más cercano, para que Claude sepa de qué habla */
function queHay(x, y) {
  const els = document.elementsFromPoint(x, y).filter(e => !e.closest('#cm-velo,#cm-b,.cm-pin'));
  const e = els[0]; if (!e) return {};
  const b = e.closest('button,a,[data-bt],[data-a],h1,h2,h3,label,li,td') || e;
  const txt = (b.innerText || b.getAttribute('aria-label') || b.title || '').trim().replace(/\s+/g, ' ').slice(0, 160);
  const ruta = []; let p = b; for (let i = 0; p && p !== document.body && i < 5; i++, p = p.parentElement) ruta.unshift(p.tagName.toLowerCase() + (p.id ? '#' + p.id : '') + (p.classList.length ? '.' + [...p.classList].slice(0, 2).join('.') : ''));
  const cv = els.find(q => q.tagName === 'CANVAS');
  return { texto: txt, donde: ruta.join(' > '), lienzo: cv || null };
}
function foto(cv) {
  try {
    if (!cv) return null;
    if ($('mn') && window.__mn && window.__mn.taller && cv.id === 'mn-lienzo') window.__mn.taller.cuadroYa();   /* la batalla: pintar ya y copiar en el mismo instante */
    const k = Math.min(1, 960 / cv.width), c = document.createElement('canvas'); c.width = Math.round(cv.width * k); c.height = Math.round(cv.height * k);
    c.getContext('2d').drawImage(cv, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.8);
  } catch (e) { return null; }
}

function pinta() {
  document.querySelectorAll('.cm-pin').forEach(p => p.remove());
  const aqui = pantalla();
  if (modo) lista.forEach(c => {
    if (c.pantalla !== aqui) return;
    const p = document.createElement('div'); p.className = 'cm-pin' + (c.hecho ? ' hecho' : ''); p.textContent = c.n;
    p.style.left = (c.px * innerWidth) + 'px'; p.style.top = (c.py * innerHeight) + 'px'; p.title = c.texto;
    p.addEventListener('click', e => { e.stopPropagation(); ver(c, e.clientX, e.clientY); }); document.body.appendChild(p);
  });
  const pend = lista.filter(c => !c.hecho).length; $('cm-b').querySelector('i').textContent = pend || ''; $('cm-b').querySelector('i').hidden = !pend || !modo;   /* jugando no se ve ningun numero: solo al pulsar Comentar */
}
function sitioCaja(x, y) { return 'left:' + Math.max(8, Math.min(innerWidth - 316, x + 12)) + 'px;top:' + Math.max(8, Math.min(innerHeight - 220, y - 20)) + 'px'; }
function cierraCaja() { const c = $('cm-caja'); if (c) c.remove(); }
function ver(c, x, y) {
  cierraCaja(); const d = document.createElement('div'); d.id = 'cm-caja'; d.style.cssText = sitioCaja(x, y);
  d.innerHTML = `<h4>Comentario ${c.n}</h4><div>${esc(c.texto)}</div><div class="q">${esc(c.pantalla)} · ${esc(new Date(c.cuando).toLocaleString())}</div>` + (c.hecho ? `<div class="r"><b>Hecho:</b> ${esc(c.hecho)}</div>` : '<div class="q" style="margin-top:6px">Pendiente: Claude aún no lo ha cambiado.</div>') + '<div class="f"><button type="button" data-c="x">Cerrar</button></div>';
  d.addEventListener('click', e => { if (e.target.closest('[data-c=x]')) cierraCaja(); }); document.body.appendChild(d);
}
function nuevo(x, y) {
  const que = queHay(x, y), img = foto(que.lienzo), aqui = pantalla();
  if (window.__mn && window.__mn.taller && $('mn')) window.__mn.taller.pausa(true);
  cierraCaja(); const d = document.createElement('div'); d.id = 'cm-caja'; d.style.cssText = sitioCaja(x, y);
  d.innerHTML = `<h4>¿Qué cambiarías aquí?</h4><textarea placeholder="Ej.: este botón no se entiende; los soldados caen raro"></textarea><div class="f"><button type="button" class="si" data-c="si">Guardar</button><button type="button" data-c="no">Cancelar</button></div>`;
  const pin = document.createElement('div'); pin.className = 'cm-pin'; pin.textContent = '·'; pin.style.left = x + 'px'; pin.style.top = y + 'px'; document.body.appendChild(pin);
  d.addEventListener('keydown', e => e.stopPropagation());
  d.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c === 'no') { cierraCaja(); pin.remove(); return; }
    const texto = d.querySelector('textarea').value.trim(); if (!texto) { d.querySelector('textarea').focus(); return; }
    const c = { tipo: 'comentario', texto, pantalla: aqui, px: +(x / innerWidth).toFixed(4), py: +(y / innerHeight).toFixed(4), queHabia: que.texto || '', donde: que.donde || '', pantallaPx: innerWidth + 'x' + innerHeight, cuando: new Date().toISOString(), foto: img };
    if (window.__mn && window.__mn.estado && $('mn')) { try { const s = window.__mn.estado(); c.batalla = { t: Math.round(s.t), cam: s.cam, sel: s.sel }; } catch (x2) { /* sin batalla */ } }
    b.disabled = true;
    try { const r = await fetch('/taller/nota', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) }); const j = await r.json(); if (!j.ok) throw new Error(j.error); }
    catch (x2) { d.querySelector('h4').textContent = 'No se pudo guardar: ¿está abierto el servidor del PC?'; b.disabled = false; return; }
    pin.remove(); cierraCaja(); await carga(); salir();
  });
  document.body.appendChild(d); d.querySelector('textarea').focus();
}
function entrar() {
  modo = true; $('cm-b').classList.add('on'); $('cm-b').lastChild.textContent = ' Cancelar';
  const v = document.createElement('div'); v.id = 'cm-velo'; v.innerHTML = '<p>Haz clic en el sitio que quieres cambiar</p>';
  v.addEventListener('click', e => { const x = e.clientX, y = e.clientY; v.remove(); nuevo(x, y); }); document.body.appendChild(v); pinta();
}
function salir() { modo = false; const v = $('cm-velo'); if (v) v.remove(); $('cm-b').classList.remove('on'); $('cm-b').lastChild.textContent = ' Comentar'; pinta(); }
async function carga() { try { lista = await (await fetch('/taller/comentarios')).json(); } catch (e) { lista = []; } pinta(); }

async function arranca() {
  try { const r = await fetch('/taller/notas', { cache: 'no-store' }); if (!r.ok) return; await r.json(); } catch (e) { return; }   /* sin el servidor del PC: nada */
  const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
  const b = document.createElement('button'); b.id = 'cm-b'; b.type = 'button'; b.title = 'Comentar: haz clic en cualquier sitio del juego y escribe qué cambiarías';
  b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg><i hidden></i> Comentar'; document.body.appendChild(b);
  b.addEventListener('click', e => { e.stopPropagation(); if ($('cm-caja')) { cierraCaja(); document.querySelectorAll('.cm-pin').forEach(p => { if (p.textContent === '·') p.remove(); }); } if (modo) salir(); else entrar(); });
  await carga();
  let antes = ''; setInterval(() => { const p = pantalla() + innerWidth + 'x' + innerHeight; if (p !== antes) { antes = p; pinta(); } }, 700);   /* las chinchetas de cada pantalla, solo en la suya */
  setInterval(carga, 30000);   /* para ver en verde lo que Claude ya hizo */
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca); else arranca();
