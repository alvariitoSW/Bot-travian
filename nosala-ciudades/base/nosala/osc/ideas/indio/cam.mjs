// node cam.mjs "fov x,y,z a,b,c" [soldado x,z,giro,y] : js de cámara
const[f,p,m]=process.argv[2].split(' ');let o='SO.o.visible=false;';if(process.argv[3]){const[x,z,g,y]=process.argv[3].split(',');o=`SO.o.visible=true;M.pon(${x},${z},${g});`+(y?`SO.o.position.y+=${y}-M.s.c.ys;SO.o.updateMatrixWorld(true);`:'')}
console.log(`${o}M.cam.fov=${f};M.cam.near=.12;M.cam.far=3500;M.cam.updateProjectionMatrix();M.cam.position.set(${p});M.cam.lookAt(${m});${process.argv[4]||''}`)
