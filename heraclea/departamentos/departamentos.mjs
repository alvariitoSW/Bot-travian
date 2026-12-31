// La organización común de las tres IA: ministerios, departamentos y skills. La fuente es organizacion.json y .agents/skills, los mismos archivos que abren Claude, Codex y Antigravity.
import fs from 'node:fs'; import path from 'node:path';
const ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
/** raiz: carpeta con organizacion.json y .agents/skills. Se lee cada vez: si cambia una skill, la siguiente pregunta ya la lleva. */
export function departamentos(raiz) {
  const lee = () => { try { return JSON.parse(fs.readFileSync(path.join(raiz, 'organizacion.json'), 'utf8')) } catch { return null } };
  const skill = id => { if (!ID.test(id)) return null; let t; try { t = fs.readFileSync(path.join(raiz, '.agents/skills', id, 'SKILL.md'), 'utf8').replaceAll('\r\n', '\n') } catch { return null } const m = /^---\n([\s\S]+?)\n---\n+/.exec(t); return {id, que: /^description: *["']?(.+?)["']?$/m.exec(m?.[1] || '')?.[1] || '', texto: (m ? t.slice(m[0].length) : t).trim()} };
  const todos = () => (lee()?.ministerios || []).flatMap(m => m.departamentos.map(d => ({...d, ministerio: m.nombre})));
  const conSkills = d => { const o = lee(); return {...d, skills: d.skills.map(s => ({...skill(s), id: s, titulo: o.skills[s]?.titulo || s, oficios: (o.skills[s]?.oficios || []).map(x => ({id: x, que: skill(x)?.que || ''}))}))} };
  return {
    lista: () => todos().map(conSkills),
    uno: id => { const d = todos().find(x => x.id === id); return d ? conSkills(d) : null },
    /** el departamento de una obra o de una sala de la ciudad */
    deObra: dep => todos().find(d => d.obras.includes(dep))?.id || '',
    deSala: sala => todos().filter(d => d.salas.includes(sala)).map(d => d.id),
    /** lo que recibe cualquiera de las tres al contestar por un departamento; obra deja solo la skill que le toca */
    texto: (id, tope = 14000) => { const d = todos().find(x => x.id === id); if (!d) return ''; const c = conSkills(d); return (`Departamento: ${c.nombre} (${c.ministerio}). Contestas como parte de este equipo y sigues sus fichas:\n\n` + c.skills.map(s => `[Skill ${s.id}]\n${s.texto || '(no está instalada)'}`).join('\n\n')).slice(0, tope) },
    skill
  };
}
/** qué skill toca a cada clase de obra */
export const SKILL_DE = {personaje: 'nosala-cuerpo', lucha: 'nosala-lucha', supervivencia: 'nosala-supervivencia', isla: 'nosala-isla', criaturas: 'nosala-criaturas', trailer: 'nosala-video', sonido: 'nosala-sonido', guion: 'nosala-historia'};
