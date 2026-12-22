'use strict';
function mineArt(canvas,b,atlas,reduce){
 const M=MineCore,W=1100,box=canvas.getBoundingClientRect(),H=Math.round(W*box.height/Math.max(1,box.width));
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d'),bg=document.createElement('canvas');
 bg.width=W;bg.height=H;
 const g=bg.getContext('2d'),X=i=>50+i*100,Y=i=>(i+.57)*H/4;
 const [sky,rock,edge,lamp]=[['#67374a','#321c39','#ffb84b','#ff8929'],['#264994','#151942','#81ecff','#169bff'],['#882d45','#30142d','#ff8b56','#ff4729']][b.z];
 let seed=71+b.s;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function rect(g,x,y,w,h,r,color){g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function poly(g,points,color){
  g.fillStyle=color;g.beginPath();for(const p of points)g.lineTo(...p);g.closePath();g.fill()
 }
 function glow(g,x,y,r,color){
  const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function sprite(g,id,x,y,size,flip=false){
  if(!atlas.naturalWidth){rect(g,x-25,y-24,50,48,10,id<8?'#ffbc48':'#ba4772');return}
  const w=atlas.naturalWidth/4;
  g.save();g.translate(x,y);if(flip)g.scale(-1,1);
  g.drawImage(atlas,id%4*w,Math.floor(id/4)*w,w,w,-size/2,-size/2,size,size);g.restore()
 }
 function label(s,x,y,size,col='#fff'){
  c.font='900 '+size+'px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=size*.17;c.strokeStyle='#191532';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)
 }
 rect(g,0,0,W,H,0,rock);
 for(let i=0;i<10;i++)glow(g,rand()*W,rand()*H,340,sky);
 for(let i=0;i<70;i++){
  let x=rand()*W,y=rand()*H,r=35+rand()*130;
  poly(g,[[x-r,y],[x-r*.5,y-r],[x+r*.25,y-r*1.2],[x+r,y-r*.5],[x+r*.7,y+r*.3],[x,y+r]],i%3?'#130e272a':'#9b9aff0c')
 }
 for(let i=0;i<4;i++){
  const y=Y(i);
  for(let x=45;x<W;x+=250){
   rect(g,x-12,y-H/4+47,24,H/4,4,'#160f2255');rect(g,x-8,y-H/4+47,6,H/4,3,'#924a4544');
   poly(g,[[x-57,y+44],[x-10,y+44],[x,y-25]],'#130f2252')
  }
  for(let x=15;x<W;x+=40+rand()*75){
   let yy=y+73;
   poly(g,[[x-40,yy],[x+6,yy+rand()*H*.095],[x+40,yy]],'#181226b3')
  }
  const x=(i%2?800:270)+rand()*60;
  glow(g,x,y-H/9,130,lamp+'88');
  sprite(g,13,x,y-H/9,47);
  sprite(g,12,i%2?85:1015,y+10,62);
  g.fillStyle='#1a103b61';g.fillRect(0,y-H/6,W,H/6+44)
 }
 for(let i=0;i<185;i++)rect(g,rand()*W,rand()*H,2+rand()*3,3,1,edge+'60');
 b.ladders.forEach((xs,r)=>xs.forEach(k=>{
  const x=X(k),top=Y(r)+29,bottom=Y(r+1)+45;
  for(let y=top+9;y<bottom;y+=24){
   rect(g,x-27,y,54,12,4,'#4b2630');rect(g,x-27,y,54,7,3,'#e3a35d')
  }
  for(let i of [-1,1]){
   rect(g,x+i*24-7,top,14,bottom-top,5,'#592934');
   rect(g,x+i*24-5,top,10,bottom-top-3,4,'#bc673a');
   rect(g,x+i*24-5,top,4,bottom-top-5,3,'#ffcb75')
  }
 }));
 for(const p of b.rope){
  const x=X(M.col(p)),y=Y(M.row(p))-27;
  rect(g,x-60,y-3,120,14,6,'#492342');rect(g,x-60,y,120,7,4,'#ffce70');
  for(let k=-50;k<50;k+=11)poly(g,[[x+k,y],[x+k+5,y],[x+k+1,y+7],[x+k-4,y+7]],'#b36a38')
 }
 function platform(p){
  const k=M.col(p),r=M.row(p),x=X(k)-50,y=Y(r)+45;
  if(b.rope.has(p))return;
  const ladder=b.ladders[r]?.includes(k);
  const hard=ladder||r===3||b.ladders[r-1]?.includes(k)||p===b.lift||b.gems.some(g=>g.p===p);
  if(b.holes.has(p)){
   if(b.holes.get(p)<1&&(reduce||Math.sin(b.time*21)>0))rect(c,x,y,100,6,3,'#ff6256');
   return
  }
  rect(c,x,y,100,36,7,'#180e25');rect(c,x+1,y+2,98,28,6,hard?'#545374':'#91402b');
  rect(c,x+2,y+1,96,9,4,hard?'#aaa3bd':'#f4994b');
  rect(c,x+4,y+1,92,3,1,hard?'#ede2ff':'#ffda87');
  if(ladder){
   rect(c,x+24,y,52,33,2,'#251735');for(let a of [24,68])rect(c,x+a,y,9,34,2,'#fbc06c');
   rect(c,x+25,y+12,51,7,1,'#ecab5e')
  }else if(hard){
   for(let j of [11,82])rect(c,x+j,y+14,7,7,3,'#b0a7c7');
  }else for(let j=0;j<4;j++)rect(c,x+8+j*22,y+13+(p*j%8),8+j*2,5,2,j===2?'#ef8f40':'#61293a')
  if(b.cart&&b.cart.p===r){rect(c,x,y-2,100,6,1,'#ffcb5e');rect(c,x+6,y,12,6,1,'#49274a')}
 }
 function gem(x,y,n,t){
  y+=reduce?0:Math.sin(t*3+x)*3;
  glow(c,x,y,58,'#21fcff88');
  poly(c,[[x-41,y-12],[x-22,y-36],[x+22,y-36],[x+41,y-12],[x,y+39]],'#0e77c2');
  poly(c,[[x-41,y-12],[x-22,y-36],[x+22,y-36],[x+41,y-12]],'#81fffe');
  poly(c,[[x-41,y-12],[x+41,y-12],[x,y+39]],'#17bde4');
  poly(c,[[x-26,y-12],[x+26,y-12],[x,y+39]],'#2071d2');
  poly(c,[[x-22,y-36],[x-4,y-36],[x-29,y-12],[x-41,y-12]],'#fff');
  label(n,x,y-2,n>9?37:42)
 }
 const fx=[];
 function burst(p,color){
  if(reduce)return;
  for(let j=0;j<12;j++)fx.push({x:X(M.col(p)),y:Y(M.row(p)),dx:rand()*260-130,dy:-rand()*260,t:b.time,color})
 }
 function draw(){
  c.drawImage(bg,0,0);
  const t=b.time;
  for(let p=0;p<44;p++)platform(p);
  const lx=X(M.col(b.lift)),ly=Y(0);
  const ready=b.bag.length===2;
  glow(c,lx,ly,100,ready?'#38ffc9a0':'#ffae4160');
  sprite(c,ready?15:14,lx,ly-5,103);label('LIFT',lx,ly-5,26,ready?'#afffe1':'#fff292');
  b.route.forEach(p=>{rect(c,X(M.col(p))-5,Y(M.row(p))+25,10,10,5,'#eaffc1')});
  b.gems.forEach((gemData,k)=>{
   if(!b.bag.includes(k))gem(X(M.col(gemData.p)),Y(M.row(gemData.p)),gemData.v,t)
  });
  if(b.cart){
   const cart=b.cart,y=Y(cart.p);
   if(cart.warning){
    const x=cart.dir>0?46:W-46;
    glow(c,x,y,100,'#ff2439cc');label(cart.dir>0?'! →':'← !',x,y,35,'#ffdf6a')
   }else if(cart.wait<=0)sprite(c,11,X(cart.x),y+3,89)
  }
  b.bots.forEach((a,i)=>{
   const [x,y]=M.pos(a),u=X(x),v=Y(y);
   glow(c,u,v,65,'#ff424266');
   sprite(c,a.stun>0?9:i?10:8,u,v+(a.stun>0?34:5),87,i?a.face>0:a.face<0);
   if(a.stun>0)label(Math.ceil(a.stun),u,v-22,26,'#ffeb72')
  });
  const a=b.hero,[x,y]=M.pos(a),u=X(x),v=Y(y);
  const climb=Math.abs(a.p-a.to)===11&&!b.rope.has(Math.min(a.p,a.to))&&!b.holes.has(a.p);
  const id=b.swing>0?7:climb?4+Math.floor(a.f*4)%2:b.rope.has(a.p)?6:a.to===a.p?0:[1,2,3,2][Math.floor(a.f*4)];
  if(b.immune>0){
   glow(c,u,v,78,'#76f1ff90');c.strokeStyle='#bbfffabb';c.lineWidth=3;c.beginPath();c.arc(u,v,46,0,7);c.stroke()
  }
  sprite(c,id,u,v+(id===6?14:0),97,a.face<0);
  if(!b.started)label('Milo',u,v-50,23,'#ffea92');
  for(let i=fx.length-1;i>=0;i--){
   const e=fx[i],dt=t-e.t;
   if(dt>.6){fx.splice(i,1);continue}
   rect(c,e.x+dt*e.dx,e.y+dt*e.dy+440*dt*dt,8,8,3,e.color)
  }
 }
 function tile(e){
  let r=canvas.getBoundingClientRect();
  return Math.max(0,Math.min(3,Math.floor((e.clientY-r.top)*4/r.height)))*11+
   Math.max(0,Math.min(10,Math.floor((e.clientX-r.left)*11/r.width)))
 }
 return {draw,burst,tile}
}
