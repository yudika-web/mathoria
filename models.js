'use strict';
// Every measurement and vertex comes from the same parameters as the question.
const Models=(()=>{
 const {sin,cos,PI,hypot}=Math;
 function description(v){
  const {a,b,h,shape,measure,unknown}=v;
  if(!measure)return (v.kind==='space'?['Enam sisi persegi','Kotak dengan panjang berbeda dari lebar','Dua alas segitiga sejajar dan tiga sisi tegak','Alas persegi dan empat sisi segitiga']:['Empat sisi sama panjang dan empat sudut siku-siku','Empat sudut siku-siku dan dua sisi panjang serta dua sisi pendek','Tiga sisi','Lima sisi','Enam sisi'])[shape];
  if(v.kind==='space')return 'Panjang '+a+', lebar '+b+(unknown?', tinggi belum diketahui':', tinggi '+h)+' dalam cm';
  return unknown&&shape===0?'Semua sisi sama panjang':(shape===2?'Alas ':'Panjang ')+a+(shape===2?', tinggi ':', lebar ')+(unknown?'belum diketahui':b)+' dalam cm'
 }
 function bind(box,v){
  const canvas=box.querySelector('canvas'),c=canvas.getContext('2d'),space=v.kind==='space';
  const {a,b,h,shape,measure,unknown}=v;
  let yaw=-.61,pitch=-.41,marks=false,grid=false,drag;
  c.scale(2,2);c.lineCap='round';c.lineJoin='round';
  const path=pts=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
  function dot([x,y]){
   c.beginPath();c.arc(x,y,5.3,0,PI*2);c.fillStyle='#ffce38';c.fill();c.strokeStyle='#793f1e';c.lineWidth=1.7;c.stroke()
  }
  function label(txt,x,y){
   c.font='900 18px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#2c2258';
   c.strokeStyle='white';c.lineWidth=5;c.strokeText(txt,x,y);c.fillText(txt,x,y)
  }
  function plane(){
   const w=shape===0?130:Math.min(264,130*a/b),d=shape===0?w:w*b/a;
   const x=187-w/2,y=84-d/2;
   let pts=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]];
   if(shape===2)pts.splice(1,1);
   if(shape>2)pts=Array.from({length:shape+2},(_,i)=>[195+77*sin(i*PI*2/(shape+2)),95-77*cos(i*PI*2/(shape+2))]);
   path(pts);
   const fill=c.createLinearGradient(0,10,0,164);
   const colors=[['#9a8aff','#6942e2'],['#65d7ff','#1978df'],['#ffcd6b','#fe8138'],['#fa9dce','#db418c'],['#50e6c3','#059d90']][shape];
   fill.addColorStop(0,colors[0]);fill.addColorStop(1,colors[1]);
   c.save();c.shadowColor='#32225b36';c.shadowBlur=15;c.shadowOffsetY=8;c.fillStyle=fill;c.fill();c.restore();
   if(grid){
    c.save();c.clip();c.strokeStyle='#ffffffbd';c.lineWidth=1;
    c.beginPath();for(let i=1;i<a;i++){c.moveTo(x+w*i/a,y);c.lineTo(x+w*i/a,y+d)}
    for(let i=1;i<b;i++){c.moveTo(x,y+d*i/b);c.lineTo(x+w,y+d*i/b)}
    c.stroke();c.restore();path(pts)
   }
   c.strokeStyle='#45317e';c.lineWidth=2.5;c.stroke();
   if(shape<3){
    c.strokeStyle='#fffc';c.lineWidth=2;c.beginPath();c.moveTo(x+11,y+d);c.lineTo(x+11,y+d-11);c.lineTo(x,y+d-11);c.stroke();
    if(measure){
     label(unknown&&shape===0?'?':a+' cm',187,y+d+20);
     label(unknown?'?':b+' cm',x-30,84)
    }
   }
   if(marks)pts.forEach(dot)
  }
  function body(){
   let w=a/2,d=b/2,t=h/2;
   if(shape>=2){w=2.4;d=shape===2?3:2.4;t=2.5}
   const pts=[[-w,t,-d],[w,t,-d],[w,t,d],[-w,t,d],[-w,-t,-d],[w,-t,-d],[w,-t,d],[-w,-t,d]];
   let faces=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,3,7,4],[1,2,6,5]];
   if(shape===2){pts.splice(4,4,[0,-t,-d],[0,-t,d]);faces=[[0,1,2,3],[0,1,4],[2,3,5],[1,2,5,4],[0,3,5,4]]}
   if(shape===3){pts.splice(4,4,[0,-t,0]);faces=[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[0,3,4]]}
   const scale=82/hypot(w,d,t);
   const pos=pts.map(([x,y,z])=>{
    const X=x*cos(yaw)+z*sin(yaw),Z=z*cos(yaw)-x*sin(yaw);
    return [195+scale*X,96+scale*(y*cos(pitch)-Z*sin(pitch)),Z*cos(pitch)+y*sin(pitch)]
   });
   c.save();c.fillStyle='#29186a17';c.beginPath();c.ellipse(195,174,79,8,0,0,PI*2);c.fill();c.restore();
   const edges=new Map();
   const colors=[['#a6a1ff','#514aca'],['#a4fff0','#25c6c4'],['#c7a1ff','#8655e4'],['#81d6ff','#2780eb'],['#ffde82','#ff923b'],['#aa8bff','#6742df']];
   faces.map((f,i)=>({f,i,z:f.reduce((n,p)=>n+pos[p][2],0)/f.length})).sort((a,b)=>a.z-b.z).forEach(({f,i})=>{
    const vertices=f.map(id=>pos[id]);path(vertices);
    const gradient=c.createLinearGradient(145,20,230,152);
    gradient.addColorStop(0,colors[i][0]);gradient.addColorStop(1,colors[i][1]);
    c.fillStyle=gradient;c.fill();c.lineWidth=2.3;c.strokeStyle='#423889';c.stroke();
    f.forEach((p,j)=>{const q=f[(j+1)%f.length];edges.set([Math.min(p,q),Math.max(p,q)].join(),[pos[p],pos[q]])})
   });
   if(marks){
    c.lineWidth=1.55;c.strokeStyle='#322072';c.setLineDash([4,4]);
    for(const [p,q] of edges.values()){c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()}
    c.setLineDash([]);pos.forEach(dot)
   }
  }
  function paint(){c.clearRect(0,0,390,195);space?body():plane()}
  for(const button of box.querySelectorAll('[data-action]')){
   button.onclick=()=>{
    switch(button.dataset.action){
     case 'marks':button.setAttribute('aria-pressed',marks=!marks);break;
     case 'grid':button.setAttribute('aria-pressed',grid=!grid);break;
     case 'left':yaw-=PI/6;break;
     case 'right':yaw+=PI/6;break;
     case 'reset':yaw=-.61;pitch=-.41;break
    }
    paint()
   }
  }
  if(space){
   canvas.style.touchAction='none';canvas.style.cursor='grab';
   canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId}};
   canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    yaw=drag.yaw+(e.clientX-drag.x)*.016;pitch=drag.pitch-(e.clientY-drag.y)*.016;paint()
   };
   canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>drag=null
  }
  paint()
 }
 return {description,bind}
})();
