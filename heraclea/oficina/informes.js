// Las entregas viajan con la edición privada. No se piden permisos ni se abre otro sitio.
const autores = {codex:'ChatGPT', antigravity:'Antigravity', claude:'Claude'}
const clave = str => String(str || '').replace('/', '-').replace(/^chatgpt-/, 'codex-')
const valido = id => /^(codex|antigravity|claude)-[0-9]{3}$/.test(id)
const autor = r => autores[r.id.split('-')[0]]
const fecha = r => new Date(r.fecha).toLocaleString('es-ES',{dateStyle:'medium',timeStyle:'short'})
const el = (tipo, texto, clase) => {
  const e=document.createElement(tipo)
  if (texto) e.textContent=texto
  if (clase) e.className=clase
  return e
}
function boton(texto, accion, clase) {
  const b=el('button',texto,clase)
  b.type='button'
  b.onclick=accion
  return b
}
const foto = s => /^[a-z0-9_-]+\.(jpg|webp|png)$/.test(s)
const video = s => /^[a-z0-9_-]+\.(mp4|webm)$/.test(s)
function acepta(r) {
  return r && valido(r.id) && Number.isFinite(Date.parse(r.fecha)) &&
    ['titulo','resumen','estado','detalle'].every(k=>typeof r[k]==='string' && r[k].trim()) &&
    (!r.video || video(r.video)) &&
    (!r.pares || (Array.isArray(r.pares) && r.pares.every(p=>p && foto(p.antes) && foto(p.despues)))) &&
    (!r.medidas || (Array.isArray(r.medidas) && r.medidas.every(m=>Array.isArray(m) && m.length===3)))
}

function comparacion(r, recurso) {
  const caja=el('section','','inf-pares')
  const pasos=el('div','','inf-pasos'), fotos=el('div','','inf-fotos'), pie=el('p')
  pie.setAttribute('aria-live','polite')
  function muestra(n) {
    const par=r.pares[n]
    Array.from(pasos.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
    pie.textContent=par.texto || par.instante || ''
    fotos.replaceChildren()
    for(const [k,t] of [['antes','Antes'],['despues','Después']]) {
      const fig=el('figure'), i=new Image()
      i.alt=t+' · '+(par.instante||r.titulo)
      i.onerror=()=>i.replaceWith(el('p','No se pudo cargar la imagen.'))
      i.src=recurso(par[k])
      fig.append(i,el('figcaption',t))
      fotos.append(fig)
    }
  }
  r.pares.forEach((p,i)=>pasos.append(boton(p.instante||String(i+1),()=>muestra(i))))
  muestra(0)
  caja.append(pasos,fotos,pie)
  return caja
}

function detalle(r) {
  const d=el('section','','inf-detalle')
  if (r.medidas?.length) {
    const tabla=el('table')
    for(const [i,fila] of [['Medida','Antes','Después'],...r.medidas].entries()){
      const tr=tabla.insertRow()
      for(const v of fila) tr.append(el(i?'td':'th',String(v)))
    }
    d.append(tabla)
  }
  for(const p of r.detalle.split(/\n\n+/)){
    d.append(p.startsWith('## ')?el('h3',p.slice(3)):el('p',p.replace(/^- /gm,'• ')))
  }
  return d
}

export function contenido(r, recurso) {
  const zona=el('div','','inf-hoja')
  const firma=el('div','','inf-firma')
  firma.append(el('span',autor(r)[0]),el('b',autor(r)),el('time',fecha(r)))
  zona.append(firma,el('h2',r.titulo),el('p',r.resumen),el('strong',r.estado,'inf-estado'))
  const barra=el('div','','inf-modos'), cuerpo=el('div')
  const modos=[]
  if(r.video) {
    const v=el('video')
    v.controls=true
    v.playsInline=true
    v.preload='metadata'
    v.setAttribute('aria-label',r.titulo)
    v.onerror=()=>v.replaceWith(el('p','No se pudo cargar el vídeo. Puedes leer el informe.'))
    if (r.pares?.length) v.poster=recurso(r.pares[0].despues)
    v.src=recurso(r.video)
    const bloque=el('section')
    bloque.append(v)
    if(r.pregunta) bloque.append(el('p',r.pregunta))
    modos.push(['Vídeo',bloque])
  }
  if(r.pares?.length) modos.push(['Antes y después',comparacion(r,recurso)])
  modos.push(['Informe completo',detalle(r)])
  modos.forEach(([nombre,panel],i)=>{
    const b=boton(nombre,()=>{
      modos.forEach(([,otro],j)=>{
        otro.hidden=i!==j
        if(otro.hidden) otro.querySelector('video')?.pause()
        barra.children[j].setAttribute('aria-pressed',String(i===j))
      })
      if(barra.isConnected && matchMedia('(max-width:600px)').matches) {
        barra.scrollIntoView({block:'start'})
      }
    })
    barra.append(b)
    cuerpo.append(panel)
  })
  barra.firstChild.click()
  if(modos.length>1) zona.append(barra)
  zona.append(cuerpo)
  if(r.pendiente) zona.append(el('aside',r.pendiente))
  return zona
}

export function informes(obras, repinta) {
  const lista=new Map()
  const modal=el('dialog','','inf-modal')
  modal.setAttribute('aria-label','Informe de la entrega')
  document.body.append(modal)
  function cerrar() {
    modal.querySelector('video')?.pause()
    modal.close()
    modal.replaceChildren()
  }
  modal.oncancel=e=>{e.preventDefault();cerrar()}
  modal.addEventListener('keydown',e=>e.stopPropagation())
  function abre(r) {
    const cab=el('div','','inf-cab')
    cab.append(el('b','HERACLEA  ·  '+r.id.slice(-3)),boton('Cerrar',cerrar))
    modal.replaceChildren(cab,contenido(r,n=>obras+'informes/'+r.id+'/'+n))
    if(!modal.open) modal.showModal()
    modal.scrollTop=0
  }
  function destino() {
    const r=lista.get(location.hash.slice('#informe='.length))
    if (r && location.hash==='#informe='+r.id) abre(r)
  }
  window.addEventListener('hashchange',destino)
  const carga=async()=>{
    try{
      const res=await fetch(obras+'informes.json',{cache:'no-store'})
      if(!res.ok) return
      const json=await res.json()
      if(!Array.isArray(json)) return
      for(const r of json.filter(acepta).sort((a,b)=>Date.parse(b.fecha)-Date.parse(a.fecha))) {
        if(!lista.has(r.id)) lista.set(r.id,r)
      }
    }catch{return}
    if(lista.size){repinta();destino()}
  }
  carga()
  function enlaza(dest,...ids) {
    const vistos=new Set()
    for(const id of ids.map(clave)){
      const r=lista.get(id)
      if(!r || vistos.has(id)) continue
      vistos.add(id)
      dest.append(boton('Ver informe · '+autor(r)+' '+id.slice(-3),()=>abre(r),'inf-abrir'))
    }
  }
  function portada(filtro) {
    const visibles=[...lista.values()].filter(r=>!filtro||r.id.startsWith(filtro+'-'))
    if(!visibles.length) return null
    const grupo=el('div','','inf-lista')
    function acceso(r){
      const b=boton('',()=>abre(r))
      b.append(el('small',autor(r)+' · '+r.id.slice(-3)+' · '+fecha(r)),el('b',r.titulo),el('span','Ver informe  ›'))
      return b
    }
    grupo.append(acceso(visibles[0]))
    if(visibles.length>1){
      const d=el('details')
      d.append(el('summary','Otros informes ('+(visibles.length-1)+')'),...visibles.slice(1).map(acceso))
      grupo.append(d)
    }
    return grupo
  }
  // Solo cambia la leyenda si la ficha es más reciente. No toca el reparto.
  function reciente(x) {
    const r=lista.get(clave(x.id))
    return r && ['cola','hace','vuelta'].includes(x.estado) && Date.parse(r.fecha)>Date.parse(x.cuando) ? r : null
  }
  return {enlaza,portada,reciente}
}
