'use strict';
function towerArt(canvas,atlas,zone,reduce){
 const C=CrystalCore,map=C.maps[zone],W=1000,H=680;
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d'),bg=document.createElement('canvas');
 bg.width=W;bg.height=H;
 const g=bg.getContext('2d'),fx=[];
 const palette=[['#439e61','#9adb63','#357a47','#c49856','#fbd688'],['#4595ba','#b6f3ff','#387493','#789cc2','#eaf5fb'],['#b05742','#ffbb49','#803948','#c67a53','#ffe3a3']][zone];
 let seed=900;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function dot(ctx,x,y,r,fill,ratio=1){
  ctx.beginPath();ctx.ellipse(x,y,r,r*ratio,0,0,7);ctx.fillStyle=fill;ctx.fill()
 }
 function sprite(ctx,id,x,y,w,h=w){
  const n=atlas.naturalWidth/4;
  if(!n){dot(ctx,x,y,w*.35,['#a60','#0bd','#85f','#fff','#0e3','#299','#f06','#f9a'][id]||'#225');return}
  const top=id===2?4:id===6?1:2;
  ctx.drawImage(atlas,id%4*n+2,Math.floor(id/4)*n+top,n-4,n-top-3,x-w/2,y-h/2,w,h)
 }
 function text(str,x,y,size,fill='#fff'){
  c.font='900 '+size+'px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='#16214b';c.lineWidth=size*.18;c.strokeText(str,x,y);c.fillStyle=fill;c.fillText(str,x,y)
 }
 function line(ctx,points,color,width){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
 }
 function props(ctx,id,x,y,w){
  dot(ctx,x+4,y+ .33*w,w*.45,'#2132354d',.32);sprite(ctx,id,x,y,w)
 }
 const meadow=g.createRadialGradient(500,330,80,500,330,600);
 meadow.addColorStop(0,palette[1]);meadow.addColorStop(1,palette[0]);
 g.fillStyle=meadow;g.fillRect(0,0,W,H);
 for(let j=0;j<2100;j++){
  const x=rand()*W,y=rand()*H,r=rand();
  dot(g,x,y,1+r*7,r>.6?'#fff9b01d':'#0043311f',.58);
  if(j%8===0){
   line(g,[[x-5,y-6],[x,y],[x+4,y-8]],'#13492037',3);dot(g,x+6,y-6,2.3,'#fff5b8ac')
  }
 }
 g.lineJoin=g.lineCap='round';
 for(const [size,color] of [[92,palette[2]],[84,palette[3]],[69,palette[4]]]){
  for(const path of map.paths)line(g,path,color,size)
 }
 for(const path of map.paths){
  g.setLineDash([1,23]);line(g,path,'#fff6d089',6);g.setLineDash([]);
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],len=C.dist(a,b);
   g.save();g.translate(...a);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
   for(let x=20;x<len-15;x+=12)dot(g,x,(rand()<.5?-1:1)*(16+rand()*15),rand()*6+2,'#95582a30',.7);
   if(len>150)line(g,[[len*.5-8,-11],[len*.5+5,0],[len*.5-8,11]],'#a46637a8',6);
   g.restore()
  }
 }
 const trees=[];
 for(let j=0;j<350;j++){
  const x=rand()*W,y=rand()*H,w=rand()*72+55;
  if(Math.min(x,W-x,y,H-y)>70&&rand()>.24)continue;
  if(map.pads.some(p=>C.dist([x,y],p)<w/2+62)||trees.some(a=>C.dist([x,y],a)<w*.57))continue;
  if(map.paths.some(path=>path.slice(1).some(([u,v],k)=>{
   const [a,b]=path[k],f=Math.max(0,Math.min(1,((x-a)*(u-a)+(y-b)*(v-b))/((u-a)**2+(v-b)**2)));
   return C.dist([x,y],[a+f*(u-a),b+f*(v-b)])<w/2+56
  })))continue;
  trees.push([x,y,w])
 }
 trees.sort((a,b)=>a[1]-b[1]).forEach(([x,y,w])=>props(g,rand()<.22?15:12+zone,x,y,w));
 props(g,9,65,316,120);props(g,3,923,303,153);
 function event(e){fx.push({e,t:0,d:e[0]==='shot'?.19:.48})}
 function draw(run,sel,type,b,time,dt){
  c.drawImage(bg,0,0);
  c.lineCap=c.lineJoin='round';
  const t=reduce?0:time;
  if(!b&&sel!=null){
   const [x,y]=map.pads[sel],tower=run.slots[sel],spec=tower?C.specs(tower.kind,tower.lv):C.specs(type);
   dot(c,x,y,spec.range,'#1951a036');c.lineWidth=4;c.strokeStyle='#f9ffff';c.setLineDash([9,9]);c.stroke();c.setLineDash([]);
   if(tower&&tower.lv<3){dot(c,x,y,spec.range+18,'#ffffff05');c.lineWidth=2;c.strokeStyle='#ffffffa6';c.stroke()}
  }
  for(const [i,[x,y]] of map.pads.entries()){
   const unit=run.slots[i],active=!b&&i===sel;
   if(active){dot(c,x,y,57+3*Math.sin(t*4),'#fff49f9c');c.strokeStyle='#fff78f';c.lineWidth=6;c.stroke()}
   if(unit){
    props(c,unit.kind,x,y-17,105);
    dot(c,x+30,y+20,17,'#152045ed');text(unit.lv,x+30,y+20,23,'#ffeb70')
   }else{
    c.globalAlpha=b?.43:1;
    props(c,8,x,y-1,98);
    if(!b){dot(c,x,y-5,27,active?'#2866cf':'#103b53cb');text('+',x,y-6,39)}
    c.globalAlpha=1
   }
   if(!b)text(i+1,x-38,y+30,23,active?'#ffec65':'white')
  }
  if(b)for(const u of [...b.units].sort((u,v)=>u.p[1]-v.p[1])){
   if(u.hp<=0)continue;
   const [x,y]=u.p,w=[65,78,107,52][u.kind],top=y-w*.9;
   const bob=reduce?0:Math.sin(u.s/12);
   dot(c,x,y+8,w*.44,'#19244e54',.35);
   if(u.chill)dot(c,x,y+6,w*.54,'#66edffd9',.46);
   sprite(c,4+u.kind,x,y-w*.31-bob*4,w,w+bob*3);
   const bar=w*.86,life=u.kind===2?0:u.hp;
   c.fillStyle='#182346';c.fillRect(x-bar/2-2,top-4,bar+4,12);
   c.fillStyle='#62ee68';c.fillRect(x-bar/2,top-2,bar*life/u.max,8);
   if(u.shield){c.fillStyle='#6ed8ff';c.fillRect(x-bar/2+bar*life/u.max,top-2,bar*u.shield/u.max,8)}
  }
  for(let i=fx.length-1;i>=0;i--){
   const f=fx[i],q=f.t/f.d,[kind,p,end,k]=f.e;
   f.t+=dt;if(q>1){fx.splice(i,1);continue}
   c.save();c.globalAlpha=1-q;
   if(kind==='shot'){
    const color=['#ffad19','#17d6ff','#a329ff'][k],s=[p[0],p[1]-(k===2?25:41)],e=[end[0],end[1]-18];
    const path=k!==2?[s,e]:[s,...[.25,.5,.75].map((v,j)=>[s[0]+(e[0]-s[0])*v+(j===1?-12:9),s[1]+(e[1]-s[1])*v]),e];
    line(c,path,color,k===0?6:10);line(c,path,'#fffede',3);dot(c,...e,10,'white')
   }else{
    const [x,y]=p,r=kind==='spell'?165:48;
    dot(c,x,y,r*(.6+.4*q),kind==='leak'?'#ff354499':'#fffdd974');c.strokeStyle='white';c.lineWidth=5;c.stroke();
    if(!reduce)for(let j=0;j<8;j++)dot(c,x+Math.cos(j*.785)*r*q,y+Math.sin(j*.785)*r*q,6,'#fff5b1');
    if(kind==='split')text('Membelah!',x,y-55,26);
    if(kind==='leak')text('−♥',x,y-55,31,'#ff8591')
   }
   c.restore()
  }
  if(zone===1&&!reduce)for(let j=0;j<50;j++)dot(c,(j*117+t*12)%W,(j*83+t*49)%H,2+j%3,'#fff9')
 }
 function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 return {draw,event,point}
}
