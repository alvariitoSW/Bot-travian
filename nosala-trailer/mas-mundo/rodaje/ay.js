const SS=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},LP=(a,b,k)=>a+(b-a)*k;let ALT=()=>0,TT;const mod=n=>import('/nos3/nosala/'+n);
const listo=async()=>{ALT=(await mod('terreno.js')).alt;TT=await import('three')};
// cámara: respecto al soldado. a = rumbo desde él hacia la cámara, d = metros, h = altura sobre el suelo de la cámara (o sobre él), mira = [delante,arriba,lado]
const TRAS=(c,s,a,d,h,m=[0,1.2,0],fov=40)=>{const x=s.x+Math.sin(a)*d,z=s.z+Math.cos(a)*d,g=a+Math.PI;c.position.set(x,Math.max(s.y+h,ALT(x,z)+.18),z);c.fov=fov;c.up.set(0,1,0);c.lookAt(s.x+Math.sin(g)*m[0]+Math.cos(g)*m[2],s.y+m[1],s.z+Math.cos(g)*m[0]-Math.sin(g)*m[2])};
const MANO=(c,t,k=1)=>{c.rotateX(k*.004*Math.sin(t*1.3)+k*.002*Math.sin(t*3.1));c.rotateY(k*.004*Math.sin(t*.9+2)+k*.002*Math.sin(t*2.7));c.rotateZ(k*.003*Math.sin(t*1.1+1))};
