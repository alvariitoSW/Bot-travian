/* Iconos trazados para este capítulo. El aire es un lienzo independiente de las ilustraciones de Politeia. */
const trazos={
  buho:'M2 3l5 2 5-2 5 2 5-2-2 8q1 7-8 11Q3 18 4 11ZM4 6l8 5 8-5M10 13l2 3 2-3M8 16l4 3 4-3M8 8a3 3 0 1 1-.01 0M16 8a3 3 0 1 1-.01 0',
  grano:'M12 22V6M12 7Q8 3 12 1Q16 3 12 7M12 12Q6 12 6 6Q12 7 12 12M12 12Q18 12 18 6Q12 7 12 12M12 19Q5 18 5 13Q11 14 12 19M12 19Q19 18 19 13Q13 14 12 19',
  escudo:'M12 2L21 6V12Q21 18 12 22Q3 18 3 12V6ZM12 5V19M7 10H17',
  lanzas:'M3 20L20 3M14 4L21 3L20 10M5 14L10 19M2 19L5 22M4 3L20 19M4 3L10 4M14 19L19 14M19 22L22 19',
  carro:'M1 6H5L7 15H20L22 8H6M7 8V5H12V8M13 8V3H19V8M9 17A2 2 0 1 1 8.99 17M18 17A2 2 0 1 1 17.99 17',
  barco:'M2 15L5 19H18L22 14L2 15ZM11 15V2L19 11L11 12M8 4L4 12H8M2 22Q5 20 8 22Q11 20 14 22Q17 20 21 22',
  voto:'M2 8L12 2L22 8ZM5 11V18M10 11V18M14 11V18M19 11V18M3 19H21M1 22H23',
  moneda:'M12 2A10 10 0 1 1 11.99 2ZM12 6L17 12L12 18L7 12Z',
  casa:'M2 11L12 3L22 11M5 10V21H19V10M10 21V14H14V21',
  cura:'M9 3H15V9H21V15H15V21H9V15H3V9H9Z',
  volver:'M4 10A8.5 8.5 0 1 1 6 18M3 4V11H10',
  atras:'M15 5L8 12L15 19', ir:'M8 5L15 12L8 19',
  sonido:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
  mudo:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
  menu:'M3 6H21M3 12H21M3 18H21',
  si:'M4 12L10 18L20 6', pausa:'M8 5V19M16 5V19', play:'M6 4L20 12L6 20Z',
  vista:'M1 12Q12 -3 23 12Q12 27 1 12ZM12 8a4 4 0 1 1-.01 0',
  reloj:'M5 3H19M5 21H19M7 3V7L17 17V21M17 3V7L7 17V21',
  relevo:'M3 8H21M16 3L21 8L16 13M21 16H3M8 11L3 16L8 21',
  carga:'M6 12L12 6L18 12M6 19L12 13L18 19',
  centro:'M3 12H8M16 12H21M12 3V8M12 16V21M12 6a6 6 0 1 0 .01 0',
  cerrar:'M5 5L19 19M5 19L19 5', bandera:'M5 22V3M5 4Q9 1 13 4T21 4V14Q17 17 13 14T5 14',
  ayuda:'M12 2a10 10 0 1 1-.01 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17v.4'
};
export const ico=(k,n=20)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+trazos[k]+'"/></svg>';
export function aire(lienzo){
  const c=lienzo.getContext('2d');let last=0;
  if(!c||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  function pinta(ms){
    requestAnimationFrame(pinta);
    if(ms-last<50||!lienzo.offsetWidth)return;
    last=ms;
    const w=lienzo.clientWidth,h=lienzo.clientHeight,t=ms/1000;
    if(lienzo.width!==w||lienzo.height!==h){lienzo.width=w;lienzo.height=h;}
    c.clearRect(0,0,w,h);
    const ciudad=lienzo.dataset.tipo==='ciudad',puerto=lienzo.dataset.tipo==='puerto';
    // Bandada lejana y motas a contraluz.
    c.strokeStyle='rgba(42,32,28,.62)';c.lineWidth=1.35;
    for(let i=0;i<8;i++){
      const x=(t*25+w*.42+i*19)%(w+180)-90,y=h*.23+Math.sin(i*15)*15+Math.cos(t+i)*4;
      const a=3+Math.sin(i),dy=Math.cos(t*4+i)*a*.6;
      c.beginPath();c.moveTo(x-a,y+dy);c.lineTo(x,y);c.lineTo(x+a,y+dy);c.stroke();
    }
    for(let i=1;i<=55;i++){
      c.fillStyle='rgba(255,230,151,'+(.34+.29*Math.sin(i+t))+')';
      c.beginPath();c.arc(((i*.618+t*.006)%1)*w+Math.cos(i+t)*10,(1-((i*.31+t*.022)%1))*h,i%3*.65+.35,0,Math.PI*2);c.fill();
    }
    if(ciudad||puerto){
      for(let i=1;i<110;i++){
        c.fillStyle='rgba(255,217,134,'+Math.max(0,Math.sin(i+t*2)*.38)+')';
        c.fillRect((.12+.78*((i*.671)%1))*w+Math.cos(t+i)*4,(puerto?.55:.81)*h+((i*.52)%1)*.14*h,1+i%9,1);
      }
    }
  }
  requestAnimationFrame(pinta);
}
export const recurso=ruta=>window.AQ_PORTATIL?window.AQ_PORTATIL(ruta):ruta;
export function audio(){
  let suena=false,pista='',fondo=null,indice=0;
  const pool=Array.from({length:7},()=>new Audio());
  function musica(n){
    pista=n;
    if(!suena||fondo?.dataset.pista===n)return;
    fondo?.pause();fondo=new Audio(recurso('assets/musica/'+n+'.mp3'));fondo.volume=.28;fondo.loop=true;fondo.dataset.pista=n;
    fondo.play().catch(()=>{});
  }
  function fx(n,v=.36){
    if(!suena||document.hidden)return;
    const a=pool[indice++%pool.length];a.src=recurso('assets/sonido/'+n+'.mp3');a.volume=v;a.play().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)fondo?.pause();else if(suena)fondo?.play().catch(()=>{});});
  return {musica,fx,activo:()=>suena,alternar(){suena=!suena;if(!suena){fondo?.pause();fondo=null;pool.forEach(a=>a.pause());}else musica(pista||'ciudad');}};
}
