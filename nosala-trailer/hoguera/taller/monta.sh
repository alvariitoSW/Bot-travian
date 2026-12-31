# bash monta.sh <carpeta con node_modules (three, esbuild)> <carpeta de salida>  → index.html y son.js. El cielo sale de pagina.js, hasta sus mandos.
set -e;cd "$(dirname "$0")";N=$1;H=$2;mkdir -p "$H"
python3 - <<'P'
p=open('pagina.js').read().split('// ---- mandos ----')[0];h=open('hoguera.js').read()
p=p.replace("const K={value:0},VS=","const K={value:0},KF=f.n==='Orión'?kf:K,KS=f.n==='Orión'?ks:K,VS=").replace("u:{tx:{value:tx},K}","u:{tx:{value:tx},K:KF}").replace("mat({u:{K},transparent:true,depthTest:false,blending:T.AdditiveBlending,vertexShader:'uniform mat3 G;uniform float px,t,K;","mat({u:{K:KS},transparent:true,depthTest:false,blending:T.AdditiveBlending,vertexShader:'uniform mat3 G;uniform float px,t,K;")
assert 'K:KF' in p and 'K:KS' in p
p=p.replace(":smoothstep(.12,.0,abs(q-.72))*.75;",":0.;",1).replace("new T.PlaneGeometry(1.5,2),f=","new T.PlaneGeometry(1.1,1.35),f=").replace("+.78,FU.z)","+.52,FU.z)").replace("const FU=new T.Vector3(-3.2,0,-2.2)","const FU=new T.Vector3(-1.75,0,-.6)")
open('_h.js','w').write(h.replace('/*CIELO*/',"const kf={value:0},ks={value:0};\n"+p))
P
NODE_PATH=$N/node_modules $N/node_modules/.bin/esbuild _h.js --bundle --minify --format=esm --loader:.json=json --outfile="$H/_j.js" --log-level=warning;rm _h.js
python3 - "$H" <<'P'
import sys,base64,glob,json,os;H=sys.argv[1];j=open(H+'/_j.js').read().replace('</script','<\\/script');os.remove(H+'/_j.js')
open(H+'/index.html','w').write(open('hoguera.html').read().replace('/*JS*/',j))
b=lambda f:'data:audio/mpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode()
s={'voz':[b(f) for f in sorted(glob.glob('../voz/[0-9][0-9].mp3'))]}
if os.path.exists('../fuego.mp3'):s['fuego']=b('../fuego.mp3')
open(H+'/son.js','w').write('window.SON='+json.dumps(s))
P
