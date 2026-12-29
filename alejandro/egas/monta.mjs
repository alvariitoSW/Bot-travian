// Une todo en un solo HTML: node monta.mjs [salida] [pintor.js]
import fs from 'fs'; const d = new URL('.', import.meta.url).pathname, L = f => fs.readFileSync(f.startsWith('/') ? f : d + f, 'utf8'), B = f => fs.readFileSync(d + f).toString('base64');
const [, , sal = '/tmp/egas.html', pintor = 'mundo-provisional.js'] = process.argv;
const js = ['fig.js', 'peli.js', 'reglas.js', 'textos.js', ...pintor.split(','), 'juego.js'].map(f => L(f)).join('\n');
const h = L('base.html').replace('@@F@@', () => B('la.woff2')).replace('@@A@@', () => B('s.mp3')).replace('@@B@@', () => B('b.mp3')).replace('@@J@@', () => js); fs.writeFileSync(sal, h); console.log(sal, (h.length / 1e6).toFixed(2) + ' MB');
