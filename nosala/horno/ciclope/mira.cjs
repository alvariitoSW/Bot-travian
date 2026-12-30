// node mira.cjs salida.jpg '[{...},{...}]' [columnas] [barro] : hace fotos con escena.html y las junta en una hoja
const {chromium}=require(process.env.PW||'playwright'),fs=require('fs'),{execFileSync}=require('child_process');(async()=>{const[,,sal,js,col='3',barro]=process.argv,L=JSON.parse(js),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1300,height:1000}});p.on('console',m=>/error|warn/i.test(m.type())&&console.log(m.text().slice(0,400)));p.on('pageerror',e=>console.log('PÁGINA',e.message));await p.goto('http://127.0.0.1:8140/nosala/horno/ciclope/escena.html'+(barro?'?barro':''));await p.waitForFunction(()=>window.LISTO,null,{timeout:60000});const fs_=[];for(const[i,o]of L.entries()){const n=await p.evaluate(o=>foto(o),o);const d=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/png'));const f=sal+'.'+i+'.png';fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));fs_.push(f)}
 await b.close();execFileSync('python3',['-c',`
import sys
from PIL import Image
c=int(sys.argv[2]);I=[Image.open(f).convert('RGB') for f in sys.argv[3:]];w,h=I[0].size;W=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
for i,x in enumerate(I):W.paste(x,(i%c*w,i//c*h))
W.save(sys.argv[1],quality=90)`,sal,col,...fs_]);fs_.forEach(f=>fs.unlinkSync(f))})();
