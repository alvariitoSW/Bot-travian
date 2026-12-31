# python3 trae.py → copia al vuelo lo que pinta las ciudades (griego/luz.js e indio/monta.js) y lo deja listo para ponerlas al pie de los monumentos. Repetir si esos equipos cambian algo
import re,os
D=os.path.dirname(os.path.abspath(__file__))+'/';G=open(D+'../griego/luz.js').read()
def s(t,a,b,n=1):
    assert a in t,a[:80];return t.replace(a,b,n)
G=s(G,"B=import.meta.url.replace(/[^/]*$/,'')","B='/nosala/osc/ideas/griego/'")
G=s(G,'export async function monta(A,F){','export async function monta(A,F,CF){')
G=re.sub(r"PU=await\(await fetch\(B\+'puestas\.json\?'\+Date\.now\(\)\)\)\.json\(\)",'PU=CF.PU',G,1);assert 'PU=CF.PU' in G
G=s(G,"PU.L.push(['tapa'","if(CF.monte)PU.L.push(['tapa'")
G=s(G,'for(let i=0;i<2600;i++)','for(let i=0;i<(CF.monte?2600:0);i++)')
G=s(G,"const c1=F.xz(40,8),c2=F.xz(25,15);","const c1=CF.c1||F.xz(40,8),c2=CF.c2||F.xz(25,15),y0=CF.y??14;")
G=G.replace('[c1[0],14,c1[1]]','[c1[0],y0,c1[1]]').replace('[c2[0],14,c2[1]]','[c2[0],y0,c2[1]]')
G=s(G,' // ── una sola sombra',' for(const o of CF.mas||[]){o.userData.verde=1;mias.push(o)}\n // ── una sola sombra') # el monumento también da sombra a las casas
G=s(G,'const R0=r.getRenderTarget(),','const CC=r.getClearColor(new T.Color()).clone(),CA=r.getClearAlpha(),R0=r.getRenderTarget(),');G=s(G,'U.gK.value=1};','U.gK.value=1;r.setClearColor(CC,CA)};') # si no, el soldado sale negro
G=s(G,'[x,z]=F.xz(u,v),p=F.plaza2(u,v)','[x,z]=F.xz(u,v),p=CF.libre?.(x,z)?-9:F.plaza2(u,v)');G=s(G,'o*=mix(vec3(.30,.33,.42),vec3(1.),k_)*mix','{float rj=smoothstep(1.25,1.65,o.r/max(o.g,.001))*max(smoothstep(170.,130.,distance(P,vec2(1308.,-268.))),smoothstep(75.,55.,distance(P,vec2(496.,135.))));o=mix(o,dot(o,vec3(.36,.5,.14))*vec3(1.20,1.0,.70),rj*.9);}o*=mix(vec3(.30,.33,.42),vec3(1.),k_)*mix') # y la tierra, ocre y no roja, en la ciudad nueva
open(D+'grk.js','w').write('// COPIA hecha por trae.py de ideas/griego/luz.js: no tocar aquí\n'+G)
P=open(D+'../griego/planta.js').read();i=P.index('const {ru2,ss}=F');j=P.index('export const senda')
open(D+'grk_hierba.js','w').write("// COPIA hecha por trae.py de ideas/griego/planta.js\nimport * as F from '../griego/forma.js';\n"+P[i:j])
M=open(D+'../indio/monta.js').read()
M=s(M,"from './aspecto.js'","from '../indio/aspecto.js'")
M=s(M,'o.setMatrixAt(0,new T.Matrix4());o.frustumCulled=false','o.setMatrixAt(0,new T.Matrix4().makeTranslation(...(PU.mueve||[0,0,0])));o.frustumCulled=false')
M=s(M,'const E=new T.Scene();for(const o of L.OB){','const E=new T.Scene();for(const o of L.mas||[]){const g=new T.BufferGeometry();g.setAttribute("position",o.geometry.attributes.position);g.setAttribute("qR",o.geometry.attributes.position);g.setIndex(o.geometry.index);const q=new T.InstancedMesh(g,prof.o,1);q.setMatrixAt(0,new T.Matrix4());q.frustumCulled=false;E.add(q)}for(const o of L.OB){')
open(D+'ind.js','w').write('// COPIA hecha por trae.py de ideas/indio/monta.js: no tocar aquí\n'+M)
print('ok')
