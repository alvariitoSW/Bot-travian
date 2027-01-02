/* AQVILA — JG1 paso 4: PASAR LA PARTIDA A OTRO APARATO con un código, sin servidor. Corre en Node y en el navegador (global `Pasar`).
   El código es la copia de la partida (G.exportar) comprimida y escrita en letras: «AQV1-» + base64url(deflate-raw(json)).
   Se puede copiar, enviar a uno mismo (WhatsApp, correo) y pegar en el otro aparato. Si el navegador no sabe comprimir, va sin
   comprimir con «AQV0-». Al leer se ignoran espacios y saltos de línea (los añade a veces el mensaje al pegarlo).
   Por qué no QR: una partida comprimida ocupa unas 8 000 letras o más, y un QR cabe unas 2 900; no entra (decisión de JG1).
   API: codigo(txt) → Promise<string> · leer(codigo) → Promise<string> (lanza Error con el motivo en llano) · trozos(codigo, n) */
(function (root) {
  'use strict';
  const PRE = 'AQV1-', PRE0 = 'AQV0-';
  const b64 = typeof btoa === 'function' ? btoa : s => Buffer.from(s, 'binary').toString('base64');
  const unb64 = typeof atob === 'function' ? atob : s => Buffer.from(s, 'base64').toString('binary');
  function aB64url(bytes) { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return b64(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function deB64url(t) { const s = unb64(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  async function pasa(bytes, stream) { const r = new Response(new Blob([bytes]).stream().pipeThrough(stream)); return new Uint8Array(await r.arrayBuffer()); }
  const sabe = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function' && typeof Response === 'function' && typeof Blob === 'function';

  async function codigo(txt) {
    const bytes = new TextEncoder().encode(String(txt));
    if (!sabe()) return PRE0 + aB64url(bytes);
    return PRE + aB64url(await pasa(bytes, new CompressionStream('deflate-raw')));
  }
  async function leer(cod) {
    const t = String(cod || '').replace(/\s+/g, '');
    if (!t) throw new Error('Pega primero el código.');
    const pre = t.startsWith(PRE) ? PRE : t.startsWith(PRE0) ? PRE0 : null;
    if (!pre) throw new Error('Eso no es un código de AQVILA: debe empezar por AQV1-.');
    const cuerpo = t.slice(pre.length);
    if (!/^[A-Za-z0-9_-]+$/.test(cuerpo)) throw new Error('El código tiene letras raras: cópialo entero otra vez.');
    let bytes;
    try { bytes = deB64url(cuerpo); } catch (e) { throw new Error('El código está cortado: cópialo entero otra vez.'); }
    if (pre === PRE) {
      if (!sabe()) throw new Error('Este navegador no sabe abrir el código. Actualízalo o usa la copia en archivo.');
      try { bytes = await pasa(bytes, new DecompressionStream('deflate-raw')); } catch (e) { throw new Error('El código está cortado o dañado: cópialo entero otra vez.'); }
    }
    return new TextDecoder().decode(bytes);
  }
  /* para enseñarlo: el código partido en líneas de n letras */
  const trozos = (c, n) => { const r = []; for (let i = 0; i < c.length; i += (n || 60)) r.push(c.slice(i, i + (n || 60))); return r.join('\n'); };

  const P = { codigo, leer, trozos, PRE };
  root.Pasar = P;
  if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
