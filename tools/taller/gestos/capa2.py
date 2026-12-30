# capa.js + el cuerpo tumbado: la capa se queda echada sobre la espalda
s=open('/home/user/nos/nosala/capa.js').read()
def c(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]);s=s.replace(a,b)
c("from './cuerpo.js'","from '/nosala/cuerpo.js'")
c("let vivo=false,t=0;","let vivo=false,t=0,tum=0;")
c("qrot(T2,3,s.G,4,0,0,-1)}","qrot(T2,3,s.G,4,0,0,-1);tum=cl(((T1[4]+T2[4])/2-.66)/.14)}") # 0 de pie o agachado, 1 tumbado: la espalda mira al cielo
c("if(j>.12){const pl=","if(j>.12&&tum<1){const pl=")
c("const q=Math.min(pf-p0,.05);","const q=Math.min(pf-p0,.05)*(1-tum);")
c("   {const dx=x-E[0]","""   if(tum>0){const L=T2[3]*0,hx=T1[0]-T2[0],hy=T1[1]-T2[1],hz=T1[2]-T2[2],hl=Math.hypot(hx,hy,hz)||1,ex=hx/hl,ey=hy/hl,ez=hz/hl;{const l=j*LARGO*.82,w=.05*tum*(1-.75*j);x+=(A[i*3]-ex*l-x)*w;y+=(A[i*3+1]-ey*l-y)*w;z+=(A[i*3+2]-ez*l-z)*w}const sx=ey*T1[5]-ez*T1[4],sy=ez*T1[3]-ex*T1[5],sz=ex*T1[4]-ey*T1[3],la=Math.abs((x-T1[0])*sx+(y-T1[1])*sy+(z-T1[2])*sz),al=(x-T2[0])*ex+(y-T2[1])*ey+(z-T2[2])*ez,u=cl(al/hl),nx=T2[3]+(T1[3]-T2[3])*u,ny=T2[4]+(T1[4]-T2[4])*u,nz=T2[5]+(T1[5]-T2[5])*u,m=(.165-.045*u)*Math.sqrt(Math.max(0,1-(la/.34)**2)),d=(x-T2[0]-ex*al)*nx+(y-T2[1]-ey*al)*ny+(z-T2[2]-ez*al)*nz,d1=d;if(la<.34&&d1<m&&al<hl+.02){const q=(m-d1)*tum;x+=nx*q;y+=ny*q;z+=nz*q;for(const c of[0,1,2])Q[a+c]+=(P[a+c]-Q[a+c])*.85*tum}}
   {const dx=x-E[0]""")
c("rz=wz-vz/dt","rz=wz-vz/dt") if s.count("rz=wz-vz/dt")==1 else None
c("am=quieta?.9:.992","am=quieta?.9:.992-.03*tum")
open('capa2.js','w').write(s.replace("const L=T2[3]*0,hx","const hx"))
