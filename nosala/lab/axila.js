// Corrector experimental del cuerpo «nuevo». Sin cambios en las pistas ni los pesos.
// Después de estudio.pon('nuevo') y antes de renderizar, llamar a paso() una vez.
// const prueba = instalaAxila(M.T, m); prueba.paso(); ... prueba.quita();
const suave = t => (t = Math.min(1, Math.max(0, t)), t*t*(3-2*t))

// En metros de la escultura ya calzada. Los anclajes permanecen en su pose real.
function zona(x,y,z) {
  const a = (Math.abs(x)-.181)/.136, b = (y-1.354)/.146, c = z/.165
  return suave((1 - (a*a+b*b+c*c))/.56) * suave((y-1.278)/.044)
}

export function superficie(g) {
  const {position,normal,aW,aI,aK,aB} = g.attributes
  const P=position.array, N=normal.array, I=aI.array, W=aW.array, K=aK.array, B=aB.array
  const ind=g.index.array, ids=new Map(), vert=[], copia=[], mascara=[], caras=[], vecinos=[]
  // Solo soldamos para el cálculo. Se conservan los vértices y UV de cada costura.
  const remap=new Int32Array(position.count).fill(-1)
  function id(i) {
    if(remap[i]>=0) return remap[i]
    const x=P[3*i], y=P[3*i+1], z=P[3*i+2], clave=x+','+y+','+z
    if(!ids.has(clave)) {
      ids.set(clave,vert.length)
      vert.push(i); copia.push([]); mascara.push(zona(x,y,z)); vecinos.push(new Set())
    }
    const a=ids.get(clave)
    copia[a].push(i)
    return remap[i]=a
  }
  const dentro=new Uint8Array(position.count)
  for(let i=0;i<position.count;i++) dentro[i]=+(zona(P[3*i],P[3*i+1],P[3*i+2])>0)
  for(let k=0;k<ind.length;k+=3) {
    if(!(dentro[ind[k]]||dentro[ind[k+1]]||dentro[ind[k+2]])) continue
    const a=id(ind[k]), b=id(ind[k+1]), c=id(ind[k+2])
    if(a===b||b===c||c===a) continue
    caras.push(3*a,3*b,3*c)
    vecinos[a].add(b).add(c); vecinos[b].add(c).add(a); vecinos[c].add(a).add(b)
  }
  // La versión móvil tiene triángulos mayores: menos difusión para un radio similar.
  const ciclos=ind.length<90000?3:6
  const n=vert.length, v=Int32Array.from(vert), m=Float32Array.from(mascara)
  const inicio=new Int32Array(n+1), vecino=[], pesos=[]
  for(let a=0;a<n;a++) {
    let sum=0
    for(const b of vecinos[a]) {
      const i=v[a]*3,j=v[b]*3
      const w=1/Math.max(.002,Math.hypot(P[i]-P[j],P[i+1]-P[j+1],P[i+2]-P[j+2]))
      vecino.push(b*3); pesos.push(w); sum+=w
    }
    inicio[a+1]=pesos.length
    for(let k=inicio[a];k<pesos.length;k++) pesos[k]*=.68*m[a]/sum
  }
  const cerca=Int32Array.from(vecino), peso=Float32Array.from(pesos), tri=Int32Array.from(caras)
  const vec=()=>new Float32Array(3*n), base=vec(), temp=vec(), medio=vec(), final=vec(), no=vec()
  // Coordenadas absolutas en el espacio de la malla tras músculos y piel.
  // Un cuarto canal nulo deja intacta la piel fuera del parche.
  const xyz=new Float32Array(4*position.count), nor=new Int8Array(4*position.count)
  function piel(H,M) {
    for(let a=0;a<n;a++) {
      const i=v[a], b=i*2, j=i*4, p=i*3
      const d=.04*(B[b]*M[4*K[b]]+B[b+1]*M[4*K[b+1]])/(255*127)
      const x=P[p]+N[j]*d,y=P[p+1]+N[j+1]*d,z=P[p+2]+N[j+2]*d
      let X=0,Y=0,Z=0
      for(let k=j;k<j+4;k++) {
        if(!W[k]) continue
        const h=12*I[k], w=W[k]/255
        X+=w*(H[h]*x+H[h+1]*y+H[h+2]*z+H[h+3])
        Y+=w*(H[h+4]*x+H[h+5]*y+H[h+6]*z+H[h+7])
        Z+=w*(H[h+8]*x+H[h+9]*y+H[h+10]*z+H[h+11])
      }
      base[3*a]=X; base[3*a+1]=Y; base[3*a+2]=Z
    }
  }
  function filtra(u,r) {
    for(let a=0;a<n;a++) {
      const j=3*a, x=u[j],y=u[j+1],z=u[j+2]
      let dx=0,dy=0,dz=0
      for(let k=inicio[a];k<inicio[a+1];k++) {
        const b=cerca[k], w=peso[k]
        dx+=(u[b]-x)*w; dy+=(u[b+1]-y)*w; dz+=(u[b+2]-z)*w
      }
      r[j]=x+dx; r[j+1]=y+dy; r[j+2]=z+dz
    }
  }
  function paso(H,M) {
    piel(H,M)
    // Dos escalas sobre la misma pose, sin historial temporal. 2S-S² conserva
    // el relieve amplio del deltoides y amortigua las arrugas de alta frecuencia.
    for(let k=0;k<ciclos;k++){filtra(k?medio:base,temp);filtra(temp,medio)}
    for(let k=0;k<ciclos;k++){filtra(k?final:medio,temp);filtra(temp,final)}
    for(let j=0;j<final.length;j++) final[j]=2*medio[j]-final[j]
    no.fill(0)
    for(let t=0;t<tri.length;t+=3) {
      const a=tri[t],b=tri[t+1],c=tri[t+2]
      const x=final[b]-final[a],y=final[b+1]-final[a+1],z=final[b+2]-final[a+2]
      const X=final[c]-final[a],Y=final[c+1]-final[a+1],Z=final[c+2]-final[a+2]
      const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X
      for(let h=t;h<t+3;h++) {
        const j=tri[h]
        no[j]+=nx; no[j+1]+=ny; no[j+2]+=nz
      }
    }
    for(let a=0;a<n;a++) if(m[a]>0) {
      const j=a*3,x=no[j],y=no[j+1],z=no[j+2],l=Math.sqrt(x*x+y*y+z*z)
      // Reserva de hasta 2 mm en la cúpula. Se desvanece antes de la axila.
      const i0=v[a]*3
      const corona=suave((P[i0+1]-1.325)/.062)*suave((Math.abs(P[i0])-.111)/.06)
      const radio=.002*m[a]*corona
      if(l>1e-10) {
        final[j]+=radio*x/l; final[j+1]+=radio*y/l; final[j+2]+=radio*z/l
      }
      for(const i of copia[a]) {
        const o=i*4
        xyz[o]=final[j]; xyz[o+1]=final[j+1]; xyz[o+2]=final[j+2]; xyz[o+3]=1
        for(let k=0;k<3;k++) nor[o+k]=l>1e-10?Math.round(no[j+k]*127/l):0
        nor[o+3]=l>1e-10?Math.round(127*m[a]):0
      }
    }
  }
  return {paso,xyz,nor}
}

export function instalaAxila(T,malla) {
  const mat=malla.material, fondo=malla.customDepthMaterial
  if(mat.customProgramCacheKey()!=='nuevo'||!fondo) throw Error('Se necesita la piel nueva con profundidad')
  const s={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}}
  mat.onBeforeCompile(s)
  const {tH,tM}=s.uniforms
  const original=malla.geometry, g=original.clone(), p=superficie(g)
  const pos=new T.BufferAttribute(p.xyz,4).setUsage(T.DynamicDrawUsage)
  const nor=new T.BufferAttribute(p.nor,4,true).setUsage(T.DynamicDrawUsage)
  g.setAttribute('aPliegue',pos); g.setAttribute('aRelieve',nor)
  malla.geometry=g
  function aplica(material,color) {
    const antes=material.onBeforeCompile, clave=material.customProgramCacheKey, id=material.customProgramCacheKey()
    material.onBeforeCompile=function(shader,r) {
      antes.call(this,shader,r)
      shader.vertexShader='attribute vec4 aPliegue;\n'+shader.vertexShader.replace('#include <project_vertex>',
        'transformed=mix(transformed,aPliegue.xyz,aPliegue.w);\n#include <project_vertex>')
      if(color) shader.vertexShader='attribute vec4 aRelieve;\n'+shader.vertexShader.replace('#include <defaultnormal_vertex>',
        'objectNormal=mix(objectNormal,aRelieve.xyz,aRelieve.w);\n#include <defaultnormal_vertex>')
    }
    material.customProgramCacheKey=()=>id+'-axila'
    material.needsUpdate=true
    return ()=>{material.onBeforeCompile=antes; material.customProgramCacheKey=clave; material.needsUpdate=true}
  }
  const soltar=aplica(mat,true), soltarFondo=aplica(fondo,false)
  return {
    paso(){p.paso(tH.value.image.data,tM.value.image.data);pos.needsUpdate=nor.needsUpdate=true},
    quita(){soltar();soltarFondo();malla.geometry=original;g.dispose()}
  }
}
