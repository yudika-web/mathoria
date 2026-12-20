'use strict';
const OrbitArt=(()=>{
 const boxes=[[57,3,325,284],[451,2,352,289],[838,0,389,289],
 [69,291,299,292],[447,293,359,282],[858,290,359,283],
 [95,588,250,242],[489,578,273,256],[903,577,254,252],
 [25,840,377,364],[406,836,388,356],[796,825,458,391]];
 let fleet,sky;
 const tau=2*Math.PI;
 function load(){
  if(fleet)return;
  fleet=new Image();sky=new Image();
  fleet.src='art/fleet.webp';sky.src='art/galaxy.webp'
 }
 function sprite(c,i,x,y,width,a=0){
  const [sx,sy,sw,sh]=boxes[i],h=width*sh/sw;
  c.save();c.translate(x,y);c.rotate(a);
  if(fleet.naturalWidth)c.drawImage(fleet,sx,sy,sw,sh,-width/2,-h/2,width,h);
  else{
   c.fillStyle=i<3?'#a3faff':i===8?'#47caff':'#ff637d';
   c.beginPath();c.moveTo(0,-h*.48);c.lineTo(width*.45,h*.34);c.lineTo(0,h*.18);c.lineTo(-width*.45,h*.34);c.fill()
  }
  c.restore()
 }
 function portrait(canvas,id){
  load();
  const c=canvas.getContext('2d');
  function paint(){
   c.clearRect(0,0,canvas.width,canvas.height);
   sprite(c,id,canvas.width/2,canvas.height/2,Math.min(canvas.width*.96,canvas.height*boxes[id][2]/boxes[id][3]*.94))
  }
  paint();if(!fleet.complete)fleet.addEventListener('load',paint,{once:true})
 }
 function scene(canvas,g){
  load();
  const c=canvas.getContext('2d',{alpha:false}),low=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W,H,S,dpi,particles=[],cache,loaded=false;
  function resize(){
   const r=canvas.getBoundingClientRect();
   W=Math.max(2,r.width);H=Math.max(2,r.height);S=Math.min(W,H*1.38);
   g.aspect=H/W;dpi=Math.min(2,devicePixelRatio||1);
   canvas.width=Math.round(W*dpi);canvas.height=Math.round(H*dpi);
   cache=document.createElement('canvas');cache.width=canvas.width;cache.height=canvas.height;
   const b=cache.getContext('2d');b.scale(dpi,dpi);
   b.fillStyle='#08102c';b.fillRect(0,0,W,H);
   if(sky.naturalWidth){
    const z=g.sector,w=sky.naturalWidth/2,h=sky.naturalHeight/2;
    const sw=Math.min(w-6,(h-6)*W/H),sh=Math.min(h-6,(w-6)*H/W);
    const x=w*(z%2)+3+(w-6-sw)*[.18,.87,.15,.8][z],y=h*Math.floor(z/2)+3+(h-6-sh)*.55;
    b.drawImage(sky,x,y,sw,sh,0,0,W,H);loaded=true
   }
   b.fillStyle='rgba(8,7,48,.18)';b.fillRect(0,0,W,H)
  }
  function puff(loc,n=16,col='#ffac40'){
   for(let j=0;j<(low?Math.min(5,n):n);j++){
    let a=Math.random()*tau,v=(.04+Math.random()*.24);
    particles.push({x:loc.x,y:loc.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.28+Math.random()*.33,t:0,col:j%3?col:'#fffbc1'})
   }
  }
  function disk(x,y,r,fill,edge,w=1.6){
   c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill()}
   if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
  }
  function ray(x,y,X,Y,w,col){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function draw(dt){
   if(!loaded&&sky.naturalWidth)resize();
   c.setTransform(dpi,0,0,dpi,0,0);c.lineCap='round';
   c.drawImage(cache,0,0,W,H);
   const t=g.clock,px=g.p.x*W,py=g.p.y*H;
   for(let i=1;i<76;i++){
    let x=(i*.618%1)*W,y=((i*.131+(low?0:t*(.043+i%5*.019)))%1)*H;
    ray(x,y,x,y+(low?0:1+i%5),.8+i%2,'#c4f3ff75')
   }
   if(g.laser)for(const lane of g.laser.lanes){
    let l=g.laser,x=lane*W,d=l.delay>0;
    c.fillStyle=d?'#ff2b5466':'#ff24399c';c.fillRect(x-.08*W,0,.16*W,H);
    if(d)c.setLineDash([8,7]);
    for(let dx of [-1,1])ray(x+dx*.08*W,0,x+dx*.08*W,H,2.5,'#ffb785');
    c.setLineDash([]);
    if(!d){ray(x,0,x,H,.094*W,'#ff6258');ray(x,0,x,H,.044*W,'#fff9c5')}
   }
   for(let f of g.foes){
    const a=(f.boss?.244:.137)*S,x=f.x*W,y=f.y*H;
    if(f.hit)c.globalAlpha=.71;
    sprite(c,f.id,x,y,a,.064*Math.sin(t*3+f.cx*6));c.globalAlpha=1;
    const bar=Math.min(a,140),by=Math.min(H-4,y+a*.50+4);
    ray(x-bar/2,by,x+bar/2,by,7,'#100c28');
    ray(x-bar/2,by,x+bar*(f.hp/f.max-.5),by,4,f.boss?'#ff668e':'#ffc24e')
   }
   for(let h of g.hazards){
    let x=h.x*W,y=h.y*H;
    if(h.id<0){
     let r=Math.max(5,S*h.r);disk(x,y,r*1.65,'#ff265b55');disk(x,y,r,'#ff3759','#ffb82c');disk(x,y,r*.55,'#fffbc2')
    }else sprite(c,h.id,x,y,2.35*h.r*S,h.id===6?t*.94:.14*Math.sin(t*5))
   }
   for(let h of g.items){
    let x=h.x*W,y=h.y*H,s=Math.max(33,S*.089);
    if(h.shield)sprite(c,8,x,y,s);
    else{
     disk(x,y,s*.44,'#7540d8','#efb4ff',2.4);
     c.fillStyle='#fff9a3';c.font='bold '+s*.58+'px sans-serif';c.textAlign='center';c.fillText('⚡',x,y+.19*s)
    }
   }
   const color=g.rapid?'#fb88ff':'#4ee9ff';
   for(let m of g.shots){
    const x=m.x*W,y=m.y*H;
    ray(x,y,x,y+S*.036,6,color);ray(x,y,x,y+S*.033,2,'#edfcff')
   }
   if(g.phase==='ready'||g.phase==='play'){
    c.setLineDash([5,10]);ray(px,py-S*.08,px,.11*H,1.3,'#abfaff70');c.setLineDash([])
   }
   let size=Math.min(.152*S,H*.179);
   if(g.shield)disk(px,py,size*.74,'#39dfff44','#6ff8ff',3);
   if(g.grace>0&&!g.shield)disk(px,py,size*.66,'#fff2a010','#fff19caa');
   for(let side of [-1,1]){
    const x=px+side*size*.124,y=py+size*.33;
    ray(x,y,x,y+size*(.24+.06*Math.sin(32*t)),size*.09,'#119cfc');ray(x,y,x,y+size*.17,size*.053,'#adffff')
   }
   const tilt=.024*Math.sin(4*t);
   if(typeof Rewards==='undefined'||!Rewards.draw(c,user,3,px,py,size,size*.97,tilt))sprite(c,g.ship,px,py,size,tilt);
   if(g.phase==='code'||g.phase==='finish'&&!g.explodeAt){
    const x=.5*W,y=.23*H,r=.089*S;
    for(let j=1;j<=3;j++){
     c.beginPath();c.arc(x,y,r*(.67+j*.2),j*t,j*t+4.88);
     c.strokeStyle=['','#ffcc48','#66ebff','#b897ff'][j];c.lineWidth=2;c.stroke()
    }
    disk(x,y,r*.7,'#46187f','#ecb1ff',3);disk(x,y,r*(.35+.08*Math.sin(t*5)),'#fc80ff','#fff',2)
   }
   if(g.phase==='finish'&&t<.53){
    const k=Math.min(t/.52,1),x=px+(g.selected-1.5)*W*.16*Math.sin(k*Math.PI),y=py+(.23*H-py)*k;
    ray(px,py,x,y,7,'#ffe753');ray(px,py,x,y,3,'#fff');disk(x,y,10,'white','#ffad3d',4)
   }
   particles=particles.filter(a=>a.t<a.life);
   for(let a of particles){
    a.t+=dt;let k=Math.max(0,1-a.t/a.life);c.globalAlpha=k;
    disk(a.x*W+a.vx*a.t*S,a.y*H+a.vy*a.t*S,(k*5+1),a.col)
   }
   c.globalAlpha=1
  }
  resize();return {resize,draw,puff}
 }
 return {load,scene,portrait}
})();
