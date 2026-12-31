// Respuestas de mentira para probar el recorrido. No son la opinión de nadie.
import fs from 'node:fs'; import path from 'node:path';
export async function pregunta(ia, t, c) { fs.appendFileSync(path.join(c, '../../../..', 'encargos-de-prueba.txt'), ia + '|' + t + '\0'); t = t.split("El usuario pregunta:").pop(); await new Promise(r => setTimeout(r, 400)); if (/falla uno/.test(t)) throw new Error('de mentira'); return /caballo volador/.test(t) ? 'No lo sé: no está en la hoja del equipo.' : 'De prueba: sale de una persona grabada.' }
