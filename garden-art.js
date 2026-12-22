'use strict';
function gardenArt(canvas,b,atlas,reduce){
 const G=StarGarden,Z=Math.floor(b.run.stage/3),S=90,W=11*S,H=9*S;
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d'),bg=document.createElement('canvas');
 bg.width=W;bg.height=H;const g=bg.getContext('2d');
 const X=p=>G.x(p)*S+45,Y=p=>G.y(p)*S+45;
 const [sky,edge,path,glint]=[['#063136','#178865','#13334b','#6bffcf'],['#082051','#2277a2','#152958','#65f5ff'],['#240e43','#8945ae','#2c2057','#f6a0ff']][Z];
 function rect(g,x,y,w,h,r,color){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill()
 }
 function glow(g,x,y,r,color){
  let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00');g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function art(g,id,x,y,w,flip=false){
  const s=atlas.naturalWidth/4;
  if(!s){
   rect(g,x-w*.35,y-w*.35,w*.7,w*.7,w*.24,['white','white','white','white','#af42ff','#af42ff','#ff6231','#24bfff','#24bfff','#ffb33d','#ec985d','#07ffbf',edge,edge,edge,'#ffbe1c'][id]);
   return
  }
  g.save();g.translate(x,y);if(flip)g.scale(-1,1);
  g.drawImage(atlas,id%4*s+1,Math.floor(id/4)*s+1,s-2,s-2,-w/2,-w/2,w,w);g.restore()
 }
 function label(text,x,y,size,fill='#fff',border='#140f37'){
  c.font='900 '+size+'px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=size*.12;c.strokeStyle=border;c.strokeText(text,x,y);c.fillStyle=fill;c.fillText(text,x,y)
 }
 rect(g,0,0,W,H,0,sky);
 for(let p=0;p<99;p++){
  if(b.walls.has(p))continue;
  const x=X(p),y=Y(p);
  rect(g,x-44,y-44,88,88,15,path);
  rect(g,x-42,y-42,84,83,15,'#ffffff09');
  if(p%3===0)glow(g,x,y,80,glint+'12');
  for(let n of [1,11])if(!b.walls.has(p+n)&&(n===1?p%11<10:p<88)){
   for(let j=1;j<=3;j++)rect(g,x+(n===1?j*22:0)-2,y+(n===11?j*22:0)-2,4,4,2,glint+'77')
  }
 }
 for(const p of b.walls){
  const x=X(p),y=Y(p);
  rect(g,x-43,y-37,86,87,19,'#080923b0');
  rect(g,x-42,y-41,84,84,19,edge);
  art(g,12+Z,x,y-4,94,p%2===0)
 }
 const lamps=[12,20,86,78,16].slice(0,b.run.q.nums.length-1);
 for(let k of [44,54]){
  glow(g,X(k),Y(k),70,'#d542ffbc');
  for(let j of [0,1,2]){
   g.strokeStyle=['#7136d9','#e566ff','#fff1ff'][j];g.lineWidth=9-j*3;
   g.beginPath();g.ellipse(X(k),Y(k),32-j*5,42-j*5,0,0,Math.PI*2);g.stroke()
  }
 }
 const fx=[];
 function burst(p){
  if(reduce)return;
  for(let n=0;n<12;n++)fx.push({x:X(p),y:Y(p),t:0,dx:Math.cos(n*.524),dy:Math.sin(n*.524)})
 }
 function draw(dt=0){
  c.drawImage(bg,0,0);
  lamps.forEach((p,i)=>{
   c.save();
   if(i<b.run.next-1)glow(c,X(p),Y(p),69,'#ffba37ec');
   else c.globalAlpha=.35;
   art(c,9,X(p),Y(p),62);c.restore()
  });
  const t=reduce?0:b.time;
  if(!reduce)for(let j=1;j<=24;j++){
   const x=(j*113+t*6)%W,y=H*(.5+.47*Math.sin(j*9+t*.26));
   glow(c,x,y,8,glint+'55');rect(c,x,y,3,3,1,glint+'a0')
  }
  for(const p of [G.west,G.east])label(p===44?'‹':'›',X(p),Y(p)-4,52);
  const open=G.done(b);
  if(open)glow(c,X(G.exit),45,88,'#69ffdcce');
  art(c,open?11:10,X(G.exit),45,92);
  if(open)label('KELUAR',X(G.exit),52,22);
  if(b.fence>=0){
   let x=X(b.fence),y=Y(b.fence);
   if(b.closed||b.warning){
    c.save();if(!b.closed)c.globalAlpha=.65+.22*Math.sin(t*6);
    for(let dx=-32;dx<=32;dx+=16)rect(c,x+dx-5,y-39,10,78,5,b.closed?'#ed5365':'#ffb030');
    for(let dy of [-23,22])rect(c,x-41,y+dy,82,8,3,'#ffcf81');
    label(b.closed?'×':'!',x,y,38);c.restore()
   }else for(let dy of [-42,36])rect(c,x-40,y+dy,80,6,2,'#ff9857')
  }
  for(const p of b.trail)rect(c,X(p)-5,Y(p)-5,10,10,5,'#98ffe8');
  for(const p of b.flowers){
   glow(c,X(p),Y(p),52,'#27dbffae');art(c,8,X(p),Y(p),72+3*Math.sin(t*3))
  }
  for(const [p,n] of b.run.q.stars){
   if(G.taken(b,n)||open)continue;
   const x=X(p),y=Y(p)+Math.sin(t*3+p)*2;
   glow(c,x,y,55,'#ffbf329e');art(c,15,x,y,94);
   label(n,x,y+5,n>=100?28:35,'#411e08','#fff2a2')
  }
  for(let i=fx.length-1;i>=0;i--){
   const f=fx[i];f.t+=dt;if(f.t>.55){fx.splice(i,1);continue}
   art(c,15,f.x+145*f.dx*f.t,f.y+145*f.dy*f.t,18-24*f.t)
  }
  const a=b.lumi;
  b.bots.forEach((r,i)=>{
   const [u,v]=G.pos(r),x=u*S+45,y=v*S+45;
   glow(c,x,y,51,i?'#f046347a':'#eb46ec6e');
   art(c,b.ice?7:i?6:4+Math.floor(t*7)%2,x,y,86,r.face===-1)
  });
  const [u,v]=G.pos(a),x=u*S+45,y=v*S+45;
  const moving=a.p!==a.to;
  const id=!moving?0:a.d===-11?3:a.d===11?0:1+Math.floor(a.f*2);
  function bunny(x){
   if(b.shield>0){
    glow(c,x,y,58,'#54d8ffc0');c.beginPath();c.arc(x,y,41,0,7);c.strokeStyle='#8cf8ff';c.lineWidth=3;c.stroke()
   }
   art(c,id,x,y-(moving?4*Math.sin(Math.PI*a.f):0),83,a.face===-1);
   if(b.queue){
    const px=Math.max(25,Math.min(W-25,x+(Math.abs(b.queue)===1?b.queue*36:0)));
    const py=Math.max(24,Math.min(H-24,y+(Math.abs(b.queue)===11?Math.sign(b.queue)*34:0)));
    rect(c,px-20,py-20,40,40,16,'#074c6e');label(['↑','→','↓','←'][G.dirs.indexOf(b.queue)],px,py,28)
   }
  }
  bunny(x);if(x<45)bunny(x+W);if(x>W-45)bunny(x-W);
  // An idle hedgehog must never hide the next number in relaxed mode.
  if(!open)for(const [p,n] of b.run.q.stars){
   if(G.taken(b,n))continue;
   if([a,...b.bots].some(o=>{const [u,v]=G.pos(o);return Math.hypot(G.x(p)-u,G.y(p)-v)<.78})){
    const cy=Y(p)+(p<11?33:-30);
    rect(c,X(p)-34,cy-18,68,36,12,'#ffe395');label(n,X(p),cy,29,'#411e08','#fff2a2')
   }
  }
  if(b.blink>0){c.strokeStyle='#ff785b';c.lineWidth=9;c.strokeRect(0,0,W,H)}
 }
 function tile(e){
  const box=canvas.getBoundingClientRect();
  return Math.floor((e.clientY-box.top)*9/box.height)*11+Math.floor((e.clientX-box.left)*11/box.width)
 }
 return {draw,burst,tile}
}
