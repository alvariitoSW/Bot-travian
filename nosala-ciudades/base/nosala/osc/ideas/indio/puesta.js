const q=new URLSearchParams(location.search);let P;
if(q.get('muestra'))P=await(await fetch('/nosala/osc/ideas/indio/muestra.json?'+Date.now())).json();else P=await(await fetch('/nosala/osc/ideas/indio/puesta.json?'+Date.now())).json();export default P;
