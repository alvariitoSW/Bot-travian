/* La carta y la campaña comparten la misma rejilla de cotas, rutas y reloj. */
globalThis.Relieve=(()=>{
  const {x0,x1,y0,y1,w,h}=elevacion,cota=elevacion.metros();
  const limite=(n,a,b)=>Math.max(a,Math.min(n,b));
  const metros=(x,y)=>cota[limite(y,0,h-1)*w+limite(x,0,w-1)];
  function altitud(x,y){
    const u=(x-x0)/(x1-x0)*(w-1),v=(y1-y)/(y1-y0)*(h-1);
    const a=Math.floor(u),b=Math.floor(v),t=u-a,k=v-b;
    return ((1-t)*metros(a,b)+t*metros(a+1,b))*(1-k)+((1-t)*metros(a,b+1)+t*metros(a+1,b+1))*k;
  }
  const avance=(w,e)=>e.a?Math.min(.9,.22+.66*(w.hoy-e.ini)/(e.fin-e.ini)):0;
  function ruta(d){
    const a=Liga.ciudades[d.a],b=Liga.ciudades[d.b];
    return [[a.x,a.y],...(d.a==='cali'?b.via:d.via),[b.x,b.y]];
  }
  // Catmull-Rom uniforme, tensión .26 y 200 tramos de longitud como en el atlas 3D.
  function posicion(w,e){
    if(!e.a)return Liga.ciudades[e.en];
    const d=Mundo.ady[e.en][e.a],p=ruta(d),t=avance(w,e);
    function evaluar(u){
      const f=u*(p.length-1),i=Math.min(Math.floor(f),p.length-2),r=f-i;
      const valor=j=>{
        const a=p[i][j],b=p[i+1][j],m=.26*(b-(p[i-1]?.[j]??2*a-b)),n=.26*((p[i+2]?.[j]??2*b-a)-a);
        return a+r*(m+r*(3*(b-a)-2*m-n+r*(2*(a-b)+m+n)));
      };
      return {x:valor(0),y:valor(1)};
    }
    const l=[0];let a=evaluar(0);
    for(let i=1;i<=200;i++){
      const b=evaluar(i/200);l.push(l[i-1]+Math.hypot(b.x-a.x,1.24*(b.y-a.y)));a=b;
    }
    const meta=l[200]*(d.b===e.en?1-t:t),i=l.findIndex(v=>v>=meta);
    return evaluar((i-1+(meta-l[i-1])/(l[i]-l[i-1]))/200);
  }
  function distanciaRio(x,y){
    let d=Infinity;
    for(const rio of hidrografia.rios)for(const l of rio.l)for(let i=1;i<l.length;i++){
      const [a,b]=l[i-1],dx=(l[i][0]-a)*.79,dy=l[i][1]-b,u=(x-a)*.79,v=y-b;
      const t=limite((dx*u+dy*v)/(dx*dx+dy*dy||1),0,1);
      d=Math.min(d,(u-dx*t)**2+(v-dy*t)**2);
    }
    return Math.sqrt(d)*111;
  }
  function lugar(s,id,interceptor=null,desembarco=false){
    const w=s.liga.mundo,e=interceptor?w.f[interceptor].e:null;
    const mar=desembarco||e&&!Mundo.ady[e.en][e.a].tierra;
    const {x,y}=e&&!mar?posicion(w,e):Liga.ciudades[id];
    let pico=0,min=Infinity,agua=0,este=0;
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
      const m=altitud(x+i*.078,y+j*.062);
      if(m<=0){agua++;este+=i}
      else{pico=Math.max(pico,m);min=Math.min(min,m)}
    }
    const desnivel=Math.round(pico-Math.min(min,pico)),rio=distanciaRio(x,y);
    const tipo=mar?'playa':rio<13?'vado':desnivel>760?'paso':desnivel>490?'lomas':agua>=18?'playa':'llano';
    const fase=x*2.35+y*.94,est=(w.hoy-1)%4;
    const tiempo=['Brisa de primavera','Calor de verano','Lluvia de otoño','Niebla invernal'][est];
    return {tipo,x,y,fase,est,tiempo,mar:!!mar,desnivel,cota:Math.max(0,Math.round(altitud(x,y))),lado:este>0?1:-1,
      nombre:{playa:'Desembarco',paso:'Desfiladero',llano:'Llanura',lomas:'Colinas',vado:'Vados del río'}[tipo],
      consejo:{playa:'La orilla frena a los jinetes. Gana la duna antes de girar al centro.',paso:'Las dos crestas estrechan el frente. Sujeta el paso con la infantería.',llano:'Los jinetes cargan a campo abierto. Rodea el centro por el ala menos defendida.',lomas:'Desde arriba golpeas más fuerte. Los olivares protegen de las jabalinas.',vado:'El agua frena y corta las cargas. Cruza por las dos calzadas de piedra.'}[tipo]};
  }
  // Los choques automáticos se resuelven al llegar, en la plaza o en su costa.
  function defensa(s,id,desde){
    const f=lugar(s,id,null,!Mundo.ady[desde][id].tierra);
    const valor={llano:0,lomas:2,paso:4,playa:1,vado:f.est===2?5:3}[f.tipo];
    return {valor,texto:f.nombre+' · '+f.tiempo+' · Defensa +'+valor+'. '};
  }
  const rio=(f,x)=>Math.sin(x*.071+f.fase)*4;
  const orilla=(f,z)=>47+4*Math.sin(z*.09+f.fase);
  const bosque=(f,x,z)=>((x+22*f.lado)/11)**2+((z-8*Math.sin(f.fase))/9)**2<1||((x-40*f.lado)/8)**2+((z+15)/8)**2<1&&f.tipo!=='playa';
  const vado=x=>Math.abs(Math.abs(x)-22)<6;
  function altura(f,x,z){
    const a=f.fase,u=Math.sin(x*.067+a),v=Math.cos(z*.077+a*.7);
    let h=1.1+.52*u+.46*v+.32*Math.sin((x+z)*.12+a);
    if(f.tipo==='paso')h+=Math.max(0,Math.abs(x)-21-Math.abs(z)*.38)**1.35*.205;
    if(f.tipo==='lomas')h+=3.8*(1+u*v)+1.4*Math.cos(x*.113-z*.054);
    if(f.tipo==='playa')h+=Math.min(3,(orilla(f,z)-x*f.lado)*.21)+Math.max(0,-x*f.lado-25)*.37-1.1;
    if(f.tipo==='vado'){
      const d=Math.abs(z-rio(f,x));
      h+=(1.2-h)*Math.max(0,1-d*.08);
      h-=Math.max(0,1-Math.max(0,d-2)*.22)*(vado(x)?.91:1.88);
    }
    return h;
  }
  function zona(f,x,z){
    if(f.tipo==='playa'&&x*f.lado>orilla(f,z)-10)return 'Arena';
    if(f.tipo==='paso'&&Math.abs(x)>23+Math.abs(z)*.38)return 'Risco';
    if(f.tipo==='vado'&&Math.abs(z-rio(f,x))<5)return vado(x)?'Vado':'Río';
    if(bosque(f,x,z))return 'Olivar';
    return altura(f,x,z)>4.4?'Altura':'Abierto';
  }
  return {cota,altitud,avance,ruta,posicion,lugar,altura,zona,bosque,rio,orilla,vado,defensa};
})();
