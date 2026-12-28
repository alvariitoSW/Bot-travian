/* AQVILA PC — el marco común de la versión de ordenador (barra de arriba, medallones de abajo, sello de «Pasar estación»).
   SOLO PANTALLA y SUSTITUIBLE: sigue la maqueta del marco del departamento de arte (aún sin puntuar). Cuando el marco se apruebe,
   se cambia este archivo y css/pc.css; las pantallas (js/pc/ciudad-pc.js) solo llaman a montarMarco() y a barra(). */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PANTALLAS = [['mapa', 'Mapa', 'M'], ['ciudad', 'Ciudad', 'C'], ['senado', 'Senado', 'S'], ['tropas', 'Tropas', 'T'], ['batalla', 'Batalla', 'B'], ['fama', 'Fama', 'F']];

/* o.pantallas: false quita los medallones (Construir Roma solo tiene una pantalla); o.onMarca: clic en el nombre del juego */
/* root: el elemento que ocupa la ventana. o = { pantalla, onPasar(), onPantalla(id) } -> { barra(datos), sello(on, texto) } */
export function montarMarco(root, o = {}) {
  const arriba = document.createElement('header'); arriba.id = 'pc-arriba';
  arriba.innerHTML = (o.onMarca ? '<button type="button" class="marca" title="Volver a la portada">AQVILA</button>' : '<div class="marca">AQVILA</div>') + '<div class="fecha"><b id="pc-fecha">—</b><span id="pc-ciudad"></span></div><div class="recs" id="pc-recs"></div>';
  const abajo = document.createElement('nav'); abajo.id = 'pc-abajo'; abajo.setAttribute('aria-label', 'Pantallas');
  abajo.innerHTML = PANTALLAS.map(([id, n, l]) => '<button type="button" data-p="' + id + '"' + (id === o.pantalla ? ' class="on" aria-current="page"' : '') + '><span>' + l + '</span>' + n + '</button>').join('');
  const sello = document.createElement('button'); sello.type = 'button'; sello.id = 'pc-sello'; sello.innerHTML = 'Pasar <br>estación<small>Espacio</small>';
  root.append(arriba, sello); if (o.pantallas !== false) root.append(abajo);
  if (o.onMarca) arriba.querySelector('.marca').addEventListener('click', o.onMarca);
  abajo.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; if (o.onPantalla) o.onPantalla(b.dataset.p); });
  sello.addEventListener('click', () => { if (o.onPasar) o.onPasar(); });
  /* ventana de sucesos (batalla por decidir, incendio…): un panel de bronce en el centro. Las pantallas la llenan con suceso({...}) */
  const suc = document.createElement('section'); suc.id = 'pc-suceso'; suc.hidden = true; suc.setAttribute('role', 'dialog'); suc.setAttribute('aria-live', 'polite'); root.append(suc);
  let botones = [];
  suc.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; const f = botones[+b.dataset.i]; if (f && f.fn) f.fn(); });
  return {
    /* datos = { fecha, ciudad, recs: [{ l, n, v, d }] }: l letra del medallón, n nombre, v valor, d detalle (+40, tope…) */
    barra(d) {
      document.getElementById('pc-fecha').textContent = d.fecha || '';
      document.getElementById('pc-ciudad').textContent = d.ciudad || '';
      const h = (d.recs || []).map(r => '<div class="rec' + (r.mal ? ' mal' : '') + '" title="' + esc(r.n) + '"><i>' + esc(r.l) + '</i><span>' + esc(r.v) + '<em>' + esc(r.n) + '</em></span>' + (r.d ? '<small>' + esc(r.d) + '</small>' : '') + '</div>').join('');
      const el = document.getElementById('pc-recs'); if (el._h !== h) { el._h = h; el.innerHTML = h; }
    },
    sello(on, texto) { sello.disabled = !on; if (texto) sello.title = texto; },
    /* d.html: trozo ya escapado por la pantalla; d.clase: aspecto (censo). */
    /* d = { titulo, texto, nota, botones: [{ t, fn, pri, off }] } o null para cerrarla. Devuelve si está abierta */
    suceso(d) {
      if (!d) { suc.hidden = true; suc._k = ''; return false; }
      botones = d.botones || []; const k = JSON.stringify([d.titulo, d.texto, d.nota, d.html || '', botones.map(b => [b.t, b.d, !!b.off])]);
      if (suc._k !== k) { suc._k = k; suc.innerHTML = '<h2>' + esc(d.titulo) + '</h2><p>' + esc(d.texto || '') + '</p>' + (d.html || '') + (d.nota ? '<p class="nota">' + esc(d.nota) + '</p>' : '') +
        '<div class="bts' + (botones.some(b => b.d) ? ' largos' : '') + '">' + botones.map((b, i) => '<button type="button" data-i="' + i + '" class="' + (b.pri ? 'pri' : 'sec') + '"' + (b.off ? ' disabled' : '') + '>' + esc(b.t) + (b.d ? '<small>' + esc(b.d) + '</small>' : '') + '</button>').join('') + '</div>'; }
      suc.className = d.clase || ''; suc.hidden = false; return true;
    },
    avisaSuceso() { suc.classList.remove('late'); void suc.offsetWidth; suc.classList.add('late'); }
  };
}
