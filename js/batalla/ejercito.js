/* Reparte los manípulos reales. Mover una ficha nunca compra ni elimina soldados. */
import {perfil} from './campana.js';
const sectores=['Izquierda','Centro','Derecha','Reserva'];
const tiro=new Set(['velites','honderos','peltastas','milicia']);
const alas=new Set(['equites','numidas','tesalios','jinetes','elefantes']);
const ordenar=(a,b)=>a.x-b.x||a.id-b.id;
export function distribuir(mios,mixto=false){
  const g=[[],[],[],[]];
  let ala=0;
  for(const u of [...mios].sort(ordenar)){
    let k=u.grupo??(u.tras>=0?3:u.ala);
    if(mixto){
      if(armasLargas(u))k=3;
      else if(alas.has(u.tropa))k=ala++%2?2:0;
      else k=[1,0,2].reduce((a,b)=>g[a].filter(v=>v.tropa===u.tropa).length<=g[b].filter(v=>v.tropa===u.tropa).length?a:b);
    }
    g[k].push(u);
  }
  if(mixto&&!g.slice(0,3).some(l=>l.length))g[1].push(...g[3].splice(0));
  return g;
}
function armasLargas(u){return ['triarii','principes'].includes(u.tropa);}

export function emplazar(g,sim){
  // Los tiradores quedan delante. Los refuerzos siguen al manípulo más próximo.
  const plan=[],frente=[];
  const linea=(lista,y,reserva=false)=>{
    let x=0,l=[];
    function cerrar(){
      if(!l.length)return;
      const ancho=x-3;
      for(const p of l){
        p.x-=ancho/2;
        if(reserva&&frente.length){
          const q=frente.reduce((a,b)=>Math.abs(a.x-p.x)<=Math.abs(b.x-p.x)?a:b);
          p.tras=q.u.id;p.ala=q.ala;
        }else if(!tiro.has(p.u.tropa))frente.push(p);
        plan.push(p);
      }
      y-=Math.max(24,...l.map(p=>sim.fondo(p.u)+5));l=[];x=0;
    }
    for(const [u,k] of lista){
      const w=sim.frente(u);
      if(x+w>446)cerrar();
      l.push({u,x:x+w/2,y,grupo:k,ala:k===3?1:k,linea:reserva?2:tiro.has(u.tropa)?0:alas.has(u.tropa)?4:1,tras:-1});
      x+=w+3;
    }
    cerrar();return y;
  };
  if(!g.slice(0,3).some(l=>l.length))return false;
  const campo=g.slice(0,3).flatMap((l,i)=>l.map(u=>[u,i]));
  let y=linea(campo.filter(([u])=>tiro.has(u.tropa)),-78);
  y=linea(campo.filter(([u])=>!tiro.has(u.tropa)),y);
  linea(g[3].map(u=>[u,3]),y,true);
  if(plan.some(p=>p.y-sim.fondo(p.u)/2 < -240))return false;
  for(const {u,...p} of plan)Object.assign(u,p,{a:Math.PI/2,dest:null});
  return true;
}

export function organizar(el,S,sim,imagenes,aplicar){
  const d=document.createElement('dialog');d.id='mn-ejercito';d.setAttribute('aria-label','Organizar ejército');
  const mios=S.man.filter(u=>!u.lado&&u.n>0);
  let g=distribuir(mios),elegido=1;
  const nombre=u=>u.nom.replace(/\s+[IVXLCDM]+$/,'');
  const suma=l=>l.reduce((s,u)=>s+Math.round(u.n),0);
  const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  function pintar(){
    const lista=d.querySelector('.ej-lista')?.scrollTop||0;
    const tipos=[...new Set(mios.map(u=>u.tropa))];
    d.innerHTML=`<header><div><small>CONSEJO DE GUERRA &nbsp; / &nbsp; ${suma(mios).toLocaleString('es-ES')} SOLDADOS</small>
      <h2>Organizar ejército</h2></div><button data-ej="cerrar" aria-label="Cancelar">×</button></header>
      <p>Elige un sector. Toca + para traer un manípulo o − para enviarlo a la reserva.</p>
      <div class="ej-alas">${g.map((l,i)=>{const n=new Set(l.map(u=>u.tropa)).size;return `<button data-ej="${i}" aria-pressed="${i===elegido}">${sectores[i]}<strong>${suma(l)}</strong><small>${n} ${n===1?'tipo':'tipos'}</small></button>`;}).join('')}</div>
      <div class="ej-lista">${tipos.map(t=>{
        const todos=mios.filter(u=>u.tropa===t),a=todos[0],local=g[elegido].filter(u=>u.tropa===t);
        const detalle=perfil(a)?.habilidad.nombre||(tiro.has(t)?'Proyectiles':alas.has(t)?'Carga':'Infantería');
        return `<div>${imagenes[t]?`<img src="${imagenes[t]}" alt="">`:'<i>◆</i>'}<span><b>${esc(nombre(a))}</b><small>${detalle} · ${suma(local)} de ${suma(todos)}</small></span>
        <button data-ej="menos" data-t="${t}" aria-label="Quitar ${esc(nombre(a))}" ${local.length?'':'disabled'}>−</button>
        <strong>${local.length}</strong><button data-ej="mas" data-t="${t}" aria-label="Añadir ${esc(nombre(a))}" ${todos.length===local.length?'disabled':''}>+</button></div>`;
      }).join('')}</div>
      <p role="status">${elegido===3?'Al quitar de la reserva, la unidad vuelve al centro.':'Las incorporaciones salen primero de la reserva y después del ala con más tropas.'}</p>
      <footer><button data-ej="mixto">Reparto mixto</button><button data-ej="aplicar">Desplegar ejército</button></footer>`;
    d.querySelector('.ej-lista').scrollTop=lista;
  }
  d.addEventListener('click',ev=>{
    ev.stopPropagation();
    const btn=ev.target.closest('button');
    if(!btn)return;
    const {ej,t}=btn.dataset;
    if(ej==='cerrar'){d.close();return;}
    if(ej==='aplicar'){
      if(!emplazar(g,sim)){d.querySelector('[role=status]').textContent='Deja al menos una unidad en el frente y espacio para la reserva.';return;}
      d.close();aplicar();return;
    }
    if(ej==='mixto')g=distribuir(mios,true);
    else if(ej==='mas'||ej==='menos'){
      const de=ej==='menos'?elegido:[3,...[0,1,2].sort((a,b)=>suma(g[b])-suma(g[a]))].find(i=>i!==elegido&&g[i].some(u=>u.tropa===t));
      const a=ej==='menos'?(elegido===3?1:3):elegido;
      if(de==null)return;
      const idx=g[de].findIndex(u=>u.tropa===t);
      if(idx>=0)g[a].push(...g[de].splice(idx,1));
    }else elegido=Number(ej);
    pintar();
  });
  d.addEventListener('close',()=>d.remove(),{once:true});
  el.append(d);pintar();d.showModal();
}
