// Respuestas de mentira para probar el recorrido. No son la opinión de nadie.
export async function pregunta(ia, t) { t = t.split("El usuario pregunta:").pop(); await new Promise(r => setTimeout(r, 400)); if (/falla uno/.test(t)) throw new Error('de mentira'); return /caballo volador/.test(t) ? 'No lo sé: no está en la hoja del equipo.' : 'De prueba: sale de una persona grabada.' }
