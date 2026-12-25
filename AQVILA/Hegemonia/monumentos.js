// Piezas instanciadas con la iluminación, terreno y escala propios de Costa.
function monumento(c,p,o){
  const y=c.altura(p.x,p.y)+.012,f=o.fase,k=o.id;
  const marfil='#f1dcb0',cal='#fff0cc',ocre='#cb9d63',teja='#b35331',oro='#e4aa47',azul='#268088',verde='#72864a',sombra='#674632';
  const pieza=(t,x,h,z,w,a,d,col,r=0,i=0)=>c.pieza(t,p.x+x,y+h,p.y+z,w,r,a,d,col,i);
  const caja=(...a)=>pieza('caja',...a),cil=(x,h,z,w,a,col)=>pieza('redondo',x,h,z,w,a,w,col);
  const arbol=(x,z)=>c.pieza('cipres',p.x+x,y+.035,p.y+z,.054);
  const columna=(x,z,alto=.32)=>{
    cil(x,.08,z,.091,.03,ocre);cil(x,.092+alto/2,z,.06,alto,cal);cil(x,.097+alto,z,.088,.035,marfil);
  };
  caja(0,.02,0,.9,.05,.85,f?ocre:'#b79266');
  if(f)caja(0,.048,0,.83,.04,.79,marfil);
  if(f<3){
    for(const x of [-.38,.38])for(const z of [-.37,.37])cil(x,.14+f*.08,z,.029,.27+f*.16,sombra);
    for(const x of [-.38,.38])caja(x,.23+f*.14,0,.05,.03,.8,sombra);
    for(let i=0;i<5;i++)caja(-.24+.12*i,.1,.32,.11,.08,.08,i%2?cal:ocre);
    if(f<2){
      if(f)for(const z of [-.22,.18])for(let i=0;i<6;i++)caja(-.31+.122*i,.116,z,.117,.1,.12,cal);
      return;
    }
  }
  if(k==='faro'||k==='columna'){
    const faro=k==='faro';
    for(let j=0;j<3;j++)caja(0,.09+.052*j,0,.55-j*.07,.055,.55-j*.07,j===1?ocre:cal);
    cil(0,.4,0,faro?.35:.18,.43,marfil);cil(0,.594,0,faro?.42:.28,.06,ocre);
    if(faro){
      cil(0,.72,0,.23,.26,cal);
      for(let j=0;j<8;j++)cil(Math.sin(j*Math.PI/4)*.117,.72,Math.cos(j*Math.PI/4)*.117,.021,.23,teja);
      if(f===3){
        cil(0,.86,0,.34,.06,ocre);cil(0,.96,0,.15,.18,'#ffb52e');
        for(const x of [-.09,.09])for(const z of [-.09,.09])cil(x,.965,z,.02,.17,cal);
        cil(0,1.065,0,.28,.05,teja);cil(0,1.105,0,.16,.04,oro);
      }
    }else{
      for(let i=0;i<3;i++){caja(0,.3+i*.099,0,.36,.025,.048,oro,i*.9);cil(0,.32+i*.099,0,.2,.018,ocre)}
      if(f===3){cil(0,.69,0,.205,.15,cal);pieza('piedra',0,.82,0,.16,.16,.16,oro)}
    }
  }else if(k==='muralla'){
    for(let i=-1;i<=1;i++){
      const x=.32*i;
      caja(x,.22,0,.305,.32,.16,ocre);
      for(let j=0;j<3;j++)caja(x+(j-1)*.095,.415,0,.055,.07,.155,marfil);
    }
    for(const x of [-.33,.33]){
      caja(x,.32,0,.22,.52,.245,marfil);caja(x,.57,0,.26,.055,.27,ocre);
      if(f===3)for(const z of [-.09,.09])for(const a of [-.09,.09])caja(x+a,.633,z,.066,.094,.066,cal);
    }
    caja(0,.188,.092,.15,.25,.036,sombra);
  }else if(k==='canal'){
    for(let i=-2;i<=2;i++){
      const x=i*.176;
      for(const z of [-.14,.14]){
        caja(x,.28,z,.08,.45,.095,marfil);
        caja(x,.446,z,.145,.07,.11,ocre);
        caja(x,.507,z,.171,.05,.12,cal);
      }
    }
    if(f===3){
      caja(0,.535,0,.86,.025,.36,azul);
      for(const z of [-.18,.18])caja(0,.55,z,.9,.07,.05,cal);
      caja(0,.083,.31,.7,.021,.15,azul);
    }
  }else if(k==='teatro'||k==='estadio'){
    const todo=k==='estadio';
    for(let j=0;j<(f===3?6:3);j++)for(let i=0;i<(todo?32:17);i++){
      const a=i*Math.PI/16,r=.16+.042*j;
      caja(Math.cos(a)*r,.082+j*.039,-Math.sin(a)*r,.049,.043,.202*r,j%2?marfil:cal,a);
    }
    if(!todo){caja(0,.11,.155,.62,.088,.13,ocre);for(let i=-2;i<=2;i++)columna(i*.132,.21,.18);if(f===3)caja(0,.3,.21,.69,.05,.115,teja)}
    else caja(0,.11,0,.34,.06,.045,teja);
  }else if(k==='jardin'){
    for(const x of [-.24,.24])for(const z of [-.22,.22]){caja(x,.08,z,.29,.04,.26,verde);arbol(x,z)}
    if(f===3){cil(0,.11,0,.28,.08,cal);cil(0,.156,0,.23,.022,azul);cil(0,.21,0,.06,.13,marfil)}
  }else if(k==='silos'){
    for(const x of [-.19,.19])for(const z of [-.17,.17]){
      cil(x,.225,z,.31,.31,marfil);
      if(f===3)for(let j=0;j<4;j++)cil(x,.39+.03*j,z,.36-.082*j,.035,teja);
    }
  }else if(k==='astillero'){
    for(const x of [-.23,0,.23]){
      caja(x,.08,0,.16,.026,.72,azul);
      for(const z of [-.28,.28])columna(x-.09,z,.21);
      if(f===3)caja(x,.32,-.08,.22,.056,.57,teja);
    }
  }else{
    for(const z of [-.21,.21])for(let j=-2;j<=2;j++)columna(j*.149,z,.29);
    caja(0,.22,-.045,.47,.29,.24,k==='asclepio'?marfil:ocre);
    if(f===3){
      caja(0,.408,0,.76,.045,.58,cal);
      for(const a of [-1,1])caja(0,.49,.15*a,.8,.046,.33,k==='asclepio'?azul:teja,0,a*.33);
    }
  }
  if(f===3&&!['estadio','teatro','jardin'].includes(k))for(const x of [-.36,.36])arbol(x,-.34);
}
