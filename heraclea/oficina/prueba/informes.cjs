// node prueba/informes.cjs <salida de junta.sh> [carpeta de fotos]
// Se sirve exclusivamente desde archivos locales. Datos de prueba cuando no hay informes.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const raiz=path.resolve(process.argv[2])
const indice=path.join(raiz,'obras/informes.json')
const ejemplos=fs.existsSync(indice)?JSON.parse(fs.readFileSync(indice,'utf8')):
  [{id:'codex-123',titulo:'La plaza',fecha:'2026-01-01T10:00:00Z',resumen:'Prueba',detalle:'Texto de ensayo',estado:'En revisión'}]
ejemplos.sort((a,b)=>b.fecha.localeCompare(a.fecha)) // la lista enseña primero lo último
const r=ejemplos[0]
async function prueba(){
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
  try{
    const g=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
    const errores=[]
    g.on('pageerror',e=>errores.push(e.message))
    await g.route('**/*',async t=>{
      const u=new URL(t.request().url())
      if(u.origin!=='https://taller.invalid'){errores.push(u.origin);return t.abort()}
      if(u.pathname==='/obras/informes.json')return t.fulfill({json:[...ejemplos,{...r,id:'claude-970',video:'../invalido.mp4'}]})
      const f=path.resolve(raiz,'.'+(u.pathname==='/'?'/index.html':u.pathname))
      if(!f.startsWith(raiz+path.sep)||!fs.existsSync(f))return t.fulfill({status:404,body:''})
      await t.fulfill({path:f})
    })
    await g.goto('https://taller.invalid/')
    await g.waitForFunction(()=>window.OFI?.listo)
    await g.evaluate(()=>{window.OFI.para=true})
    await g.click('#enb')
    if(await g.isHidden('#enc')){await g.waitForFunction(()=>window.OFI.lugar()==='pedidos');await g.click('#enb')}
    /* lo que espera su nota sale en «Para ti ahora»; el resto, en la lista de informes. Entre los dos, todos y una sola vez */
    const mas=g.locator('.ban .todas');if(await mas.count())await mas.click()
    assert.deepEqual((await g.locator('#eng [data-inf]').evaluateAll(l=>l.map(b=>b.dataset.inf))).sort(),ejemplos.map(x=>x.id).sort())
    await g.locator(`#eng [data-inf="${r.id}"]`).evaluate(b=>b.click())
    const d=g.locator('dialog.inf-modal[open]')
    assert.equal(await d.locator('h2').innerText(),r.titulo)
    assert.equal(await d.locator('a').count(),0)
    const captura=n=>process.argv[3]&&g.screenshot({path:path.join(process.argv[3],n+'.png')})
    if(r.video){
      await d.locator('video').evaluate(v=>v.play())
      await g.waitForFunction(()=>document.querySelector('.inf-hoja video').currentTime>0.15)
      await captura('video')
    }
    if(r.pares?.length){
      await d.getByText('Antes y después',{exact:true}).click()
      if(r.video)assert.ok(await d.locator('video').evaluate(v=>v.paused))
      for(const p of r.pares){
        await d.getByText(p.instante,{exact:true}).click()
        await d.locator('img').evaluateAll(img=>Promise.all(img.map(i=>i.decode())))
        assert.equal(await d.locator('img').count(),2)
        assert.ok((await d.innerText()).includes(p.texto))
      }
      await captura('pareja')
    }
    if(await d.locator('.inf-modos').count())await d.getByText('Informe completo',{exact:true}).click()
    assert.ok((await d.innerText()).includes(r.detalle.trim().slice(-15)))
    for(const width of [320,390,1366]){
      await g.setViewportSize({width,height:768})
      assert.ok(await d.evaluate(x=>x.scrollWidth<=x.clientWidth+1))
      if(width===390)await captura('detalle')
    }
    await g.keyboard.press('Escape')
    assert.ok(await g.locator('#enc').isVisible())
    await g.evaluate(id=>{
      OFI.CH.mios=()=>[{id:'test',texto:'Mi prueba',cuando:new Date().toISOString(),estado:'hecho',camino:{relevo:id.replace('codex-','chatgpt/').replace('antigravity-','antigravity/')}}]
      OFI.ENC.abre()
    },r.id)
    await g.locator('.ped[data-id=test]').evaluate(a=>a.closest('details').open=true)
    await g.locator('.ped[data-id=test] .inf-abrir').click()
    await d.getByText('Cerrar').click()
    await g.evaluate(id=>{location.hash='informe='+id},r.id)
    await d.waitFor()
    await g.reload()
    await d.waitFor()
    assert.deepEqual(errores,[])
    console.log('Correcto. Lista, recursos, informe, tamaños, cierre, pedido y apertura por identificador.')
  } finally {await b.close()}
}
prueba().catch(e=>{console.error(e);process.exitCode=1})
