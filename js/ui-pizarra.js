/* AQVILA — JG1 paso 2: pantalla de LA PIZARRA DEL GENERAL (primero el ordenador, 11/12; también cabe en el móvil a 390 px). Solo pantalla: la lógica es js/pizarra.js.
   Un plano del campo visto desde arriba: el enemigo arriba, tus tres alas abajo. Los cuerpos de tropa se arrastran (o se tocan y luego
   se toca el ala) de un ala a otra; cada ala tiene su orden y hay una orden «si cae un flanco». Abajo: «Guardar plan» y «Que la resuelva
   el legado». Deja window.UIPizarra = { abrir(op, alAcabar) }.
   op = { plan, rival: { name, col, units }, titulo, campo } · alAcabar({ accion: 'guardar' | 'legado' | 'volver', plan })
   Estilos en <style id="pz-estilo">, todo prefijado «pz-». */
(function () {
  'use strict';
  if (window.UIPizarra) return;
  const Pz = () => window.Pizarra, UN = () => (window.DATA && window.DATA.UNITS) || {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const SUELO = { llano: '#6f7446', colina: '#7a6f44', bosque: '#4f6038', mixto: '#66683f', rio: 'linear-gradient(90deg,#6f7446 5%,#4f7076 7%,#4f7076 13%,#6f7446 15%)' };
  const FLECHA = { avanzar: '↑', aguantar: '■', flanquear: ['↖', '↑', '↗'], cargar: '⇈', reserva: '⏸' };
  const CORTO = ['Ala izquierda', 'Centro', 'Ala derecha'];

  const ESTILO = `
#pz{position:fixed;inset:0;z-index:95;background:#15130f;color:#f1ead9;font:14px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;flex-direction:column;overflow:clip;overscroll-behavior:none}
#pz .pz-top{flex:none;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:linear-gradient(#2a1f12,#1a140c);border-bottom:2px solid #6a4a18}
#pz .pz-tit{flex:1;min-width:0}
#pz .pz-tit b{display:block;font:700 15px Georgia,serif;letter-spacing:.04em;color:#f3dfae}
#pz .pz-tit span{display:block;font-size:12px;color:#cdbf9f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pz .pz-volver{flex:none;min-height:36px;padding:6px 12px;border-radius:8px;border:1px solid rgba(233,192,99,.45);background:rgba(255,255,255,.06);color:#f1ead9;font:600 13px system-ui}
#pz .pz-cuerpo{flex:1;min-height:0;overflow-y:auto;overflow-x:clip;padding:8px 10px 12px;-webkit-overflow-scrolling:touch}
#pz .pz-plano{position:relative;border-radius:12px;border:2px solid #4a3a1c;overflow:clip;box-shadow:inset 0 0 40px rgba(0,0,0,.45)}
#pz .pz-rival{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;padding:8px 6px 6px;background:rgba(0,0,0,.18)}
#pz .pz-rb{padding:3px 6px;border-radius:4px;font:600 11px system-ui;color:#fff;border:1px solid rgba(255,255,255,.35);white-space:nowrap}
#pz .pz-medio{height:46px;position:relative;display:flex;align-items:center;justify-content:center;font:italic 12px Georgia,serif;color:rgba(255,255,255,.7)}
#pz .pz-medio:before{content:"";position:absolute;left:8px;right:8px;top:50%;border-top:2px dashed rgba(255,255,255,.28)}
#pz .pz-medio span{position:relative;padding:0 8px;background:inherit}
#pz .pz-alas{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:0 5px 6px}
#pz .pz-ala{min-height:200px;border-radius:9px;border:2px dashed rgba(255,255,255,.28);background:rgba(10,20,40,.22);padding:24px 4px 4px;position:relative;display:flex;flex-direction:column;gap:4px;transition:background .12s,border-color .12s}
#pz .pz-ala.blanco{border-color:#e9c063;background:rgba(233,192,99,.18)}
#pz .pz-ala .pz-fl{position:absolute;top:2px;left:0;right:0;text-align:center;font:700 16px/20px system-ui;color:#f3dfae;text-shadow:0 1px 2px #000}
#pz .pz-ala .pz-cnt{position:absolute;bottom:-1px;left:0;right:0;text-align:center;font:600 10px system-ui;color:rgba(255,255,255,.65)}
#pz .pz-ficha{touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;border-radius:7px;background:linear-gradient(#2c4d7a,#1f3a5f);border:1px solid #8fb0dc;padding:5px 5px;display:flex;align-items:center;gap:5px;min-height:40px;box-shadow:0 2px 4px rgba(0,0,0,.4)}
#pz .pz-ficha.cab{background:linear-gradient(#5a3d7a,#3e2a5f);border-color:#c0a3e0}
#pz .pz-ficha.tiro{background:linear-gradient(#3d6a52,#2a4a3a);border-color:#9ed0b4}
#pz .pz-ficha.sel{outline:3px solid #e9c063;outline-offset:1px}
#pz .pz-ficha i{flex:none;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.18);font:700 13px/22px system-ui;text-align:center;font-style:normal}
#pz .pz-ficha b{display:block;font:650 12px/1.1 system-ui;overflow-wrap:anywhere}
#pz .pz-ficha small{display:block;font:500 11px/1.1 system-ui;color:#d7e3f3}
#pz .pz-ficha div{min-width:0}
#pz .pz-fantasma{position:fixed;z-index:99;pointer-events:none;opacity:.9;transform:translate(-50%,-50%) scale(1.06);width:112px}
#pz .pz-ayuda{font-size:12px;color:#cdbf9f;margin:6px 2px 10px}
#pz h3{font:700 13px Georgia,serif;letter-spacing:.06em;text-transform:uppercase;color:#e9c063;margin:12px 2px 6px}
#pz .pz-ords{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#pz label.pz-o{display:flex;flex-direction:column;gap:3px;font:600 11px system-ui;color:#cdbf9f}
#pz select{width:100%;min-height:42px;border-radius:8px;border:1px solid rgba(233,192,99,.5);background:#241c12;color:#f1ead9;font:600 14px system-ui;padding:4px 6px}
#pz .pz-desc{font-size:12px;color:#cdbf9f;margin:4px 2px 0;min-height:16px}
#pz .pz-pie{position:sticky;bottom:-12px;display:flex;flex-direction:column;gap:6px;margin:14px -10px -12px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:#1a140c;border-top:2px solid #6a4a18}
#pz .pz-ficha:hover{filter:brightness(1.15)}
#pz .pz-btn:hover,#pz .pz-volver:hover{filter:brightness(1.12);cursor:pointer}
/* ORDENADOR (decisión de Ale, 11/12: todo el juego primero para PC): plano grande a la izquierda, órdenes a la derecha */
@media (min-width:900px) and (min-height:520px){
#pz{font-size:15px}
#pz .pz-top{padding:10px 22px}
#pz .pz-tit b{font-size:20px} #pz .pz-tit span{font-size:14px}
#pz .pz-cuerpo{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:22px;padding:18px 22px;overflow:hidden}
#pz .pz-izq{display:flex;flex-direction:column;min-height:0}
#pz .pz-plano{flex:1;display:flex;flex-direction:column;min-height:0}
#pz .pz-rival{gap:8px;padding:16px 12px 12px}
#pz .pz-rb{font-size:14px;padding:7px 14px;border-radius:6px;min-width:90px;text-align:center}
#pz .pz-medio{height:90px;font-size:15px}
#pz .pz-alas{flex:1;gap:14px;padding:0 14px 14px;min-height:0}
#pz .pz-ala{min-height:0;padding:40px 10px 26px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));align-content:start;gap:8px;overflow-y:auto}
#pz .pz-ala .pz-fl{font-size:20px;line-height:34px}
#pz .pz-ala .pz-cnt{font-size:13px;bottom:4px}
#pz .pz-ficha{min-height:54px;padding:8px}
#pz .pz-ficha i{width:30px;height:30px;font-size:17px;line-height:30px}
#pz .pz-ficha b{font-size:14px} #pz .pz-ficha small{font-size:13px}
#pz .pz-fantasma{width:170px}
#pz .pz-ayuda{font-size:14px;margin:10px 2px 0}
#pz .pz-der{overflow-y:auto;display:flex;flex-direction:column;background:#1c160f;border:1px solid #3a2c16;border-radius:12px;padding:6px 16px 16px}
#pz h3{font-size:15px;margin-top:16px}
#pz .pz-ords{grid-template-columns:1fr;gap:10px}
#pz label.pz-o{display:grid;grid-template-columns:96px 1fr;align-items:center;gap:10px;font-size:14px}
#pz label.pz-o select{flex:1}
#pz .pz-desc{font-size:14px}
#pz .pz-pie{position:static;margin:auto 0 0;padding:16px 0 0;background:none;border-top:1px solid #3a2c16;gap:10px}
#pz .pz-btn{min-height:52px;font-size:16px}
#pz .pz-aviso{bottom:40px;font-size:15px}
}
#pz .pz-btn{min-height:46px;border-radius:10px;border:1px solid rgba(255,255,255,.25);font:700 15px system-ui;color:#fff;background:linear-gradient(#2c4d7a,#1f3a5f)}
#pz .pz-btn.oro{background:linear-gradient(#c89b3c,#8a6414);color:#1a120a;border-color:#f3dfae}
#pz .pz-aviso{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:99;background:#000c;color:#fff;padding:8px 14px;border-radius:20px;font-size:13px;pointer-events:none}
`;

  function abrir(op, alAcabar) {
    const P = Pz(); if (!P) { alAcabar({ accion: 'volver' }); return; }
    if (!document.getElementById('pz-estilo')) { const st = document.createElement('style'); st.id = 'pz-estilo'; st.textContent = ESTILO; document.head.appendChild(st); }
    const plan = JSON.parse(JSON.stringify(op.plan)); let sel = null, arrastre = null;
    const raiz = document.createElement('div'); raiz.id = 'pz'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-label', 'Pizarra del general');
    const rival = op.rival || {}, ru = rival.units || {};
    const tipoClase = t => { const c = (UN()[t] || {}).cls; return c === 'cav' ? 'cab' : c === 'rng' ? 'tiro' : ''; };
    const glifo = t => (UN()[t] || {}).g || '⚔';
    const rivHtml = Object.keys(ru).filter(k => ru[k] > 0).sort((a, b) => ru[b] - ru[a]).map(k => '<span class="pz-rb" style="background:' + esc(rival.col || '#8a2a1e') + '">' + esc((UN()[k] || {}).n || k) + ' ' + ru[k] + '</span>').join('');
    raiz.innerHTML = '<div class="pz-top"><div class="pz-tit"><b>Pizarra del general</b><span>' + esc(op.titulo || 'Batalla pendiente') + '</span></div><button class="pz-volver" data-pz="volver">Volver</button></div>' +
      '<div class="pz-cuerpo"><div class="pz-izq"><div class="pz-plano" style="background:' + (SUELO[op.campo] || SUELO.llano) + '">' +
      '<div class="pz-rival" aria-label="Ejército enemigo">' + (rivHtml || '<span class="pz-rb">Enemigo</span>') + '</div>' +
      '<div class="pz-medio"><span>' + esc(rival.name || 'El enemigo') + ' arriba · tú abajo</span></div>' +
      '<div class="pz-alas">' + [0, 1, 2].map(a => '<div class="pz-ala" data-ala="' + a + '" aria-label="' + P.ALAS[a] + '"><div class="pz-fl"></div><div class="pz-cnt"></div></div>').join('') + '</div></div>' +
      '<p class="pz-ayuda">Arrastra cada cuerpo al ala donde lo quieres. También puedes tocarlo (o pulsarlo) y luego tocar el ala.</p></div><div class="pz-der">' +
      '<h3>Orden de cada ala</h3><div class="pz-ords">' + [0, 1, 2].map(a => '<label class="pz-o">' + CORTO[a] + '<select data-orden="' + a + '">' + P.ORDENES.map(o => '<option value="' + o.k + '">' + o.n + '</option>').join('') + '</select></label>').join('') + '</div>' +
      '<p class="pz-desc" id="pz-dord"></p>' +
      '<h3>Si cae un flanco</h3><select data-sicae="1">' + P.SI_CAE.map(o => '<option value="' + o.k + '">' + o.n + '</option>').join('') + '</select><p class="pz-desc" id="pz-dsi"></p>' +
      '<div class="pz-pie"><button class="pz-btn" data-pz="guardar">Guardar plan</button><button class="pz-btn oro" data-pz="legado">Que la resuelva el legado</button></div></div></div>';
    document.body.appendChild(raiz);
    const $q = s => raiz.querySelector(s), alas = [0, 1, 2].map(a => raiz.querySelector('.pz-ala[data-ala="' + a + '"]'));

    function pinta() {
      for (const a of [0, 1, 2]) {
        const z = alas[a]; z.querySelectorAll('.pz-ficha').forEach(e => e.remove());
        const fs = plan.fichas.filter(f => f.ala === a);
        for (const f of fs) {
          const e = document.createElement('div'); e.className = 'pz-ficha ' + tipoClase(f.t) + (sel === f.id ? ' sel' : ''); e.dataset.id = f.id;
          e.innerHTML = '<i>' + esc(glifo(f.t)) + '</i><div><b>' + esc(f.nombre) + '</b><small>' + f.n + ' hombres</small></div>';
          z.insertBefore(e, z.querySelector('.pz-cnt'));
        }
        const k = plan.ordenes[a], fl = FLECHA[k];
        z.querySelector('.pz-fl').textContent = (Array.isArray(fl) ? fl[a] : fl) + ' ' + (P.ORDENES.find(o => o.k === k) || {}).n;
        z.querySelector('.pz-cnt').textContent = fs.reduce((s, f) => s + f.n, 0) + ' h.';
        raiz.querySelector('select[data-orden="' + a + '"]').value = k;
      }
      $q('select[data-sicae]').value = plan.siCae;
      $q('#pz-dsi').textContent = (P.SI_CAE.find(o => o.k === plan.siCae) || {}).d || '';
    }
    let avisoT = 0;
    function aviso(t) { let e = raiz.querySelector('.pz-aviso'); if (!e) { e = document.createElement('div'); e.className = 'pz-aviso'; raiz.appendChild(e); } e.textContent = t; clearTimeout(avisoT); avisoT = setTimeout(() => e.remove(), 1800); }
    const alaEn = (x, y) => { for (const a of [0, 1, 2]) { const r = alas[a].getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return a; } return -1; };
    function mueve(id, a) { const f = plan.fichas.find(q => q.id === id); if (!f || a < 0) return; if (f.ala !== a) { P.mover(plan, id, a); aviso(f.nombre + ' → ' + P.ALAS[a]); } sel = null; pinta(); }

    /* arrastrar: con el dedo o el ratón. Si apenas se mueve, es un toque: selecciona la ficha */
    raiz.addEventListener('pointerdown', e => {
      const fe = e.target.closest('.pz-ficha'); if (!fe) return;
      e.preventDefault(); fe.setPointerCapture && fe.setPointerCapture(e.pointerId);
      arrastre = { id: fe.dataset.id, x0: e.clientX, y0: e.clientY, fe, fan: null, sobre: -1 };
    });
    raiz.addEventListener('pointermove', e => {
      const A = arrastre; if (!A) return;
      if (!A.fan && Math.hypot(e.clientX - A.x0, e.clientY - A.y0) > 8) { A.fan = A.fe.cloneNode(true); A.fan.classList.add('pz-fantasma'); raiz.appendChild(A.fan); A.fe.style.opacity = '.35'; }
      if (!A.fan) return;
      A.fan.style.left = e.clientX + 'px'; A.fan.style.top = e.clientY + 'px';
      const a = alaEn(e.clientX, e.clientY); if (a !== A.sobre) { alas.forEach((z, i) => z.classList.toggle('blanco', i === a)); A.sobre = a; }
    });
    const suelta = e => {
      const A = arrastre; if (!A) return; arrastre = null; alas.forEach(z => z.classList.remove('blanco'));
      if (A.fan) { A.fan.remove(); A.fe.style.opacity = ''; mueve(A.id, alaEn(e.clientX, e.clientY)); return; }
      sel = sel === A.id ? null : A.id; pinta(); if (sel) aviso('Ahora toca el ala donde lo quieres');
    };
    raiz.addEventListener('pointerup', suelta);
    raiz.addEventListener('pointercancel', () => { const A = arrastre; arrastre = null; if (A && A.fan) { A.fan.remove(); A.fe.style.opacity = ''; } alas.forEach(z => z.classList.remove('blanco')); });
    raiz.addEventListener('click', e => {
      const z = e.target.closest('.pz-ala'); if (z && sel && !e.target.closest('.pz-ficha')) { mueve(sel, +z.dataset.ala); return; }
      const b = e.target.closest('[data-pz]'); if (!b) return;
      const acc = b.dataset.pz; cerrar(); alAcabar({ accion: acc, plan });
    });
    raiz.addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.orden !== undefined) { const a = +t.dataset.orden; P.ordenar(plan, a, t.value); $q('#pz-dord').textContent = CORTO[a] + ': ' + ((P.ORDENES.find(o => o.k === t.value) || {}).d || ''); pinta(); }
      else if (t.dataset.sicae) { P.siCae(plan, t.value); pinta(); }
    });
    function cerrar() { raiz.remove(); }
    pinta();
    return { cerrar, plan };
  }

  window.UIPizarra = { abrir };
})();
