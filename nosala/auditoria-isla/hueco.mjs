import * as N from './nosala-isla.js';const {hypot}=Math,P=[];N.VISTA.ciudad=true;for(let x=-60;x<960;x+=8)for(let z=-360;z<390;z+=8){const y=N.crudo(x,z);if(y>1&&N.cuesta(x,z,2)<.7&&!N.donde(x,z))P.push([x,z,y])}
const A=[...N.SITIOS,...N.HALLAZGOS,...(N.CUEVAS||[]),...(N.ESTATUAS||[]),...(N.FAUNA||[])].map(s=>[s.x,s.z]);const d=p=>Math.min(...A.map(a=>hypot(a[0]-p[0],a[1]-p[1])));
const D=P.map(d);console.log('a más de 40 m de algo',(100*D.filter(v=>v>40).length/D.length).toFixed(0)+'%','de 60',(100*D.filter(v=>v>60).length/D.length).toFixed(0)+'%');
for(let k=0;k<20;k++){let b=0,q;P.forEach(p=>{const v=d(p);if(v>b){b=v;q=p}});if(b<38)break;console.log(q.map(Math.round).join(','),'radio',b|0);A.push(q)}
