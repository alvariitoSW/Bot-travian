/* MN5: capturas y medida de enanos de las maquetas (gobierno/maquetas/mn5/*.html) a 390×844. Uso: node gobierno/MN5-maquetas.mjs */
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch();
const page = await (await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage();
function medir() {
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && !e.closest('[hidden]') && arriba(e, r); };
  function arriba(e, r) { const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + Math.min(r.height / 2, 8))); const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t) || t.contains(e)); }
  const nom = e => (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''));
  const letra = [], toque = [], txt = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(); if (!t || !n.parentElement) continue;
    const e = n.parentElement; if (txt.has(e) || !vis(e) || e.closest('canvas,svg,script,style')) continue; txt.add(e);
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs < 14) letra.push({ px: Math.round(fs * 10) / 10, el: nom(e), t: t.slice(0, 40) });
  }
  const clic = document.querySelectorAll('button,a[href],input,select,textarea,[data-act],[data-pn],[data-pnpolis],[role=button],[onclick]');
  let nclic = 0;
  for (const e of clic) {
    if (!vis(e) || e.disabled) continue; if (e.parentElement && e.parentElement.closest('button,[data-act],[data-pn]') && e.parentElement.closest('button,[data-act],[data-pn]') !== e) continue;
    nclic++;
    const r = e.getBoundingClientRect();
    if (r.width < 44 || r.height < 44) toque.push({ w: Math.round(r.width), h: Math.round(r.height), el: nom(e), t: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 30) });
  }
  return { ntextos: txt.size, nclic, letra, toque };
}
for (const [f, n] of [['A-portada-cuadro', 'A'], ['B-portada-dos-mundos', 'B'], ['C-ciudad', 'C-ciudad'], ['C-escaramuzas', 'C-batallas']]) {
  await page.goto('file://' + join(RAIZ, 'gobierno/maquetas/mn5', f + '.html')); await page.waitForTimeout(800);
  await page.screenshot({ path: join(RAIZ, 'gobierno/capturas-tarea', 'MN5-maqueta-' + n + '.jpg'), type: 'jpeg', quality: 80 });
  const m = await page.evaluate(medir);
  console.log(n.padEnd(12), 'textos', m.ntextos, 'letra<14:', m.letra.length, JSON.stringify(m.letra.slice(0, 3)), '| toques', m.nclic, '<44:', m.toque.length, JSON.stringify(m.toque.slice(0, 3)));
}
await br.close();
