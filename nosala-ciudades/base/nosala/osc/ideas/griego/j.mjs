// node j.mjs "fov x,y,z a,b,c [soldado x,z,giro[,y]]" → js de cámara
const[f,p,m,s]=process.argv[2].split(' ');let o='';if(s){const[x,z,g,y]=s.split(',');o=`SO.o.visible=true;M.pon(${x},${z},${g});window.PISA?.(${x},${y||'M.s.c.ys'},${z});`+(y?`SO.o.position.y+=${y}-M.s.c.ys;SO.o.updateMatrixWorld(true);`:'')}else o='SO.o.visible=false;';
console.log(`${o}M.cam.fov=${f};M.cam.near=.12;M.cam.far=3500;M.cam.updateProjectionMatrix();M.cam.position.set(${p});M.cam.lookAt(${m});${process.argv[3]||''}`)
