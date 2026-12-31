s=open('../ciudad_a/haz.mjs').read();L=s.split('\n')
def idx(t,d=0):
    for i in range(d,len(L)):
        if L[i].startswith(t):return i
    raise SystemExit('no '+t)
i2=idx('// ── 2. CASAS');i3=idx('// ── 3. azoteas');i4=idx('// ── 4. EL OJO');i5=idx('// ── 5. EL PUERTO');i6=idx('// ── 6. plazas')
cas='\n'.join(L[i2:i3])
a=cas.index("const casa=(o)=>{");b=cas.index("const hSeg=");cas=cas[:a]+"const casa=o=>CASA(o);\n"+cas[b:]
# tapias: módulo
a=cas.index("for(const[x,z,a,g]of TAPIAS){");b=cas.index("const t1=todo()",a);cas=cas[:a]+"for(const[x,z,a,g]of TAPIAS)pie('tapia',x,F.alto(x,z),z,a,{e:cl(g/5.2,.7,1.25)});"+cas[b:]
az=L[i3+1]
# tablones solo entre casas bajas del kit (azotea a 3,1 m), apoyados en el pretil; en las demas quedaban en el aire
A0='palo(mad,f(p0),f(p1),.15,.15,4)';assert A0 in az;az=az.replace(A0,'if([a,b].every(o=>o.k==="S"&&o.w<=6.6&&o.h===3.1)){p0[1]=a.y+3.62;p1[1]=b.y+3.62;'+A0+'}')
dep='\n'.join(L[i4:i5]);dep=dep[dep.index(" // el depósito\n"):dep.index(" for(const[du,v,hh]of")]
pu='\n'.join(L[i5:i6]);a=pu.index(" // compuerta:");b=pu.index(" // el casco");pu=pu[:a]+" {const q=F.xz(F.DAR.u0-.5,F.eje(.885));pie('portico',q[0],F.nivel(...q),q[1],Math.atan2(F.d[0],F.d[1]))}\n"+pu[b:]
los=[l for l in L if l.startswith('{const G=1.6,al=')][0]
open('haz.mjs','w').write(open('_a.js').read()+cas+'\n'+az+'\n'+open('_b.js').read().replace('/*DEPOSITO*/',dep)+pu+'\n'+los+'\n'+open('_c.js').read())
