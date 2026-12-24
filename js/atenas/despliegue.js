import {MODOS,configuracion} from '../batalla/reglas.js';
import {TROPAS} from '../batalla/tropas.js';
import {ico} from './arte.js';

export function desplegar(s,modal,d,iniciar){
  const previo=configuracion(s);
  const iconos={duelo:'escudo',noche:'carro',ruptura:'lanzas',estandarte:'bandera'};
  const columna=(b,n)=>`<div class="ejercito ${b}"><label>${n}
    <select name="${b}">${Object.entries(TROPAS).map(([k,t])=>
    `<option value="${k}" ${k===previo[b]?'selected':''}>${t.nombre}</option>`).join('')}</select>
    </label><div class="detalle"></div></div>`;
  modal('Elige tu batalla',`<form id="despliegue">
      <div class="misiones">${Object.entries(MODOS).map(([k,m])=>`<label>
        <input type="radio" name="modo" value="${k}" ${previo.modo===k?'checked':''}>
        ${ico(iconos[k],24)}<b>${m.tipo}</b> <small>${m.duracion} s</small></label>`).join('')}</div>
      <p class="objetivo"></p>
      <div class="ejercitos">${columna('propios','Tu ejército')+columna('rival','Enemigo')}</div>
      ${s.turno?'<p class="sustituye">El nuevo despliegue sustituirá esta batalla y su repetición. La campaña se conserva.</p>':''}
      <button type="submit" class="principal">Desplegar tropas ${ico('ir')}</button>
    </form>`);
  const form=d.querySelector('form');
  const valores=()=>Object.fromEntries(new FormData(form));
  function mostrar(){
    const c=configuracion(valores());
    form.querySelector('.objetivo').innerHTML=`<b>${c.nombre}</b> · ${c.mision}`;
    for(const k of ['propios','rival']){
      const t=TROPAS[c[k]],h=t.habilidad;
      form.querySelector('.'+k+' .detalle').innerHTML=`
        <div class="efectivos">${c.duelo?'1 soldado':(k==='propios'?c.filas:c.rivales)*8+' soldados'} · ${t.equipo}</div>
        <div class="atributos">${[['Ataque',t.ataque],['Defensa',t.defensa],['Carga',t.carga]].map(([n,v])=>
          `<div>${n} <b>${v}</b><i style="--valor:${v/60*100}%"></i></div>`).join('')}</div>
        ${c.duelo?`<b>Alcance · ${t.alcance} m</b><small>${t.arma==='espada_gala'?'Tajo de gran potencia':t.arma==='gladius'?'Estocada corta y veloz':'Estocada de largo alcance'}</small>`:`<b>${h.nombre} · ${h.dura} s</b><small>${h.texto}</small>`}`;
    }
  }
  form.addEventListener('change',mostrar);mostrar();
  form.addEventListener('submit',ev=>{ev.preventDefault();iniciar(valores());});
}
