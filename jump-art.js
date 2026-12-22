'use strict';
function jumpArt(canvas,b,atlas,reduce){
 const J=JumpCore,Z=b.zone,H=534,W=canvas.parentElement?.clientWidth<650&&canvas.parentElement.clientHeight>canvas.parentElement.clientWidth*.78?570:880;
 canvas.width=W*1.5;canvas.height=801;
 const c=canvas.getContext('2d');c.scale(1.5,1.5);c.lineJoin='round';c.lineCap='round';
 const [top,mid,pale,peak,grass]=[
  ['#349bea','#85ddff','#fff9d3','#51a6cf','#75cc31'],
  ['#4658b8','#81c7f2','#f5faff','#6e92cb','#d8f8ff'],
  ['#2e1a72','#9960d4','#ffb5ae','#7943aa','#c779ff']][Z];
 const sky=c.createLinearGradient(0,0,0,410);sky.addColorStop(0,top);sky.addColorStop(.67,mid);sky.addColorStop(1,pale);
 let camera=Math.max(0,b.a.x-W*.30);
 const fx=[];
 function sprite(id,x,y,w,h,flip=false){
  const s=atlas.naturalWidth/4;
  if(!s){
   box(x-w/2,y-h/2,w,h,10,id<5?'#f99d47':id<8?'#7f295d':id===12?'#7935c7':grass);
   return
  }
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  c.drawImage(atlas,(id%4+.012)*s,(Math.floor(id/4)+.012)*s,.976*s,.976*s,-w/2,-h/2,w,h);
  c.restore()
 }
 function box(x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function dot(x,y,r,color,ratio=1){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,r*ratio,0,0,7);c.fill()}
 function label(t,x,y,size=28,color='white',outline='#382261'){
  c.font='900 '+size+'px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.lineWidth=size*.18;c.strokeStyle=outline;c.strokeText(t,x,y);c.fillStyle=color;c.fillText(t,x,y)
 }
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ffffff00');dot(x,y,r,g)
 }
 function backdrop(t){
  c.fillStyle=sky;c.fillRect(0,0,W,H);
  const sun=W*.80-camera*.035;
  glow(sun,88,137,'#fffce9fb');dot(sun,88,43,Z===2?'#fff7ef':'#fffbd2');
  if(Z===2)for(let j=0;j<57;j++)dot((8000+j*169-camera*.05)%W,j*73%238,1+j%2,'#fffa');
  for(let layer=0;layer<2;layer++){
   const offset=camera*(.07+layer*.06);
   c.globalAlpha=.18+layer*.13;
   for(let j=0;j<9;j++){
    const x=j*165-offset%165-130,y=176+layer*95+Math.sin(j*3+Math.floor(offset/165)*3+layer*8)*55;
    c.fillStyle=peak;c.beginPath();c.moveTo(x-206,440);c.quadraticCurveTo(x,y-135,x+195,440);c.fill()
   }
  }
  c.globalAlpha=.88;
  for(let j=0;j<5;j++){
   const x=j*410-108-(camera*.17+t*4)%1640;
   sprite(14,x,110+68*Math.cos(j*5),246,130)
  }
  c.globalAlpha=.79;
  for(let j=0;j<4;j++){
   const x=W*.64+810*j-camera*.26;
   if(x> -160&&x<W+160)sprite(15,x,163+32*Math.sin(j+1),171,172)
  }
  for(let j=0;j<12;j++){
   const x=j*215-(camera*.35+t*6)%1075-110;
   sprite(14,x,439+Math.sin(j*7.54)*47,445,241)
  }
  c.globalAlpha=1
 }
 function platform(s,t){
  const {x,y,w,kind}=s;
  if(x>camera+W+90||x+w<camera-90)return;
  if(kind==='bridge'){
   if(J.solid(b,s)){
    box(x,y,w,25,6,'#974a13');box(x+2,y,w-4,18,5,'#ffbc39');box(x+3,y,w-6,6,3,'#fff5a1');
    for(let j=0;j<3;j++)dot(x+(j+.5)*w/3,y+12,3,'#b5581b')
   }else{
    box(x+2,y,w-4,14,6,'#74309969');label('?',x+w/2,y-15,21)
   }
   return
  }
  if(kind==='upper'||kind==='move'){
   if(kind==='move'){
    box(s.base-30,y+12,w+60,6,3,'#172d5a8a');
    for(let dx of [-30,w+30])dot(s.base+dx,y+15,7,'#fff6b5')
   }
   box(x,y,w,26,11,'#352672');box(x+2,y,w-4,20,9,kind==='move'?'#167798':'#8456cd');
   box(x+2,y,w-4,7,4,kind==='move'?'#7ffcff':'#ffdb78');
   for(let j=0;j<5;j++)dot(x+16+j*31,y+15,3,'#fff3a4');
   if(kind==='move')label('↔',x+w/2,y+16,25);
   return
  }
  if(kind==='fragile'){
   if(s.absent){box(x,y,w,6,3,'#fff8');return}
   sprite(11,x+w/2+(s.crack&&!reduce?3*Math.sin(t*40):0),y+26,w*1.13,107);
   label(s.crack?'!':'⚠',x+w/2,y+24,25);return
  }
  const pieces=Math.ceil(w/205),sz=w/pieces;
  for(let j=0;j<pieces;j++)sprite(8+Z,x+sz*(j+.5),y+73,sz*1.16,207,j%2);
  box(x,y,w,9,5,grass);box(x+3,y,w-6,3,2,'#fff9');
  if(kind==='bank')sprite(13,x+84,y-38,86,86);
  if(kind==='end'){glow(b.flag,y-81,95,'#ffdb64aa');sprite(12,b.flag+39,y-74,142,156)}
 }
 function stone(o,x,y,active,t){
  const wrong=b.q.mistakes.some(m=>m.id===o.id);
  const cy=y-48+Math.sin(t*3+o.id)*3;
  glow(x,cy,53,active?'#ffec5eff':'#fff6a9cd');
  c.save();c.translate(x,cy);
  if(active)label('▼',0,-51,22,'#fff36b');
  box(-36,-33,72,70,19,wrong?'#a53657':'#7f4211');
  box(-34,-32,68,65,17,wrong?'#ff9798':'#ffb623');
  box(-30,-29,60,53,14,wrong?'#ffe0e0':'#fff19f');
  box(-23,-26,46,7,4,'#ffffffe0');
  label(o.value,0,0,o.value>=100?29:37,'#40244f','#ffffff66');
  if(wrong)label('×',31,-28,26,'#ff7886');
  c.restore()
 }
 function event(e){
  const [kind,v,x,y]=e;
  if(!reduce&&['right','stomp'].includes(kind))fx.push({x:kind==='right'?x:v,y:kind==='right'?y:x,t:0})
 }
 function draw(dt=0){
  const a=b.a,t=reduce?0:b.time;
  const next=Math.min(b.width-W,Math.max(0,a.x-W*.30));
  camera=Math.abs(camera-next)>385||reduce||!dt?next:camera+(next-camera)*Math.min(1,dt*12);
  backdrop(t);c.save();c.translate(-Math.round(camera),0);
  for(const s of b.tiles)platform(s,t);
  for(const u of b.bugs)if(!u.dead&&Math.abs(a.x-u.x)<800){
   dot(u.x,u.y+3,34,'#15234450',.22);
   sprite(5,u.x,u.y-31,78,77+Math.sin(t*19)*3,u.dir<0)
  }
  for(const u of b.birds){
   if(u.warn){dot(u.site.x,u.site.upper.y+4,58,'#3c215c77',.16);label('!',u.site.x+90,u.site.upper.y-66,42,'#ffdd59')}
   if(u.visible){
    dot(u.x,u.site.land.y,35,'#22204b42',.17);
    sprite(Math.floor(t*6)%2?6:7,u.x,u.y-6,86,73,true)
   }
  }
  const w=J.wind(b);
  if(w)for(let j=0;j<8;j++)label(w>0?'➜':'⬅',a.x-210+((t*w*3+j*119+99999)%420),150+j*27,22,'#fff','#29659d55');
  const target=J.target(b);
  for(const s of b.sites){
   if(Math.abs(a.x-s.x)>850)continue;
   if(J.picked(b.q,s.i)){
    label('✓',s.x,s.upper.y-36,36,'#91ffb8');continue
   }
   b.q.pairs[s.i].forEach((o,i)=>{
    let x=s.x;
    if(Math.abs(a.x-x)<56&&Math.abs(a.y-(i?s.upper:s.land).y)<55)x+=a.x<x?48:-48;
    stone(o,x,(i?s.upper:s.land).y,target?.id===o.id,t)
   })
  }
  if(!J.done(b.q))label('Jembatan '+b.q.taken.length+'/'+b.q.pairs.length,b.bridgeX+165,305,25);
  if(a.ground)dot(a.x,a.y+2,33,'#28224f47',.23);
  if(a.immune>0&&b.started){dot(a.x,a.y-33,43,'#bafffa4d');c.lineWidth=3;c.strokeStyle='#affffd';c.stroke()}
  const pose=a.ground?(Math.abs(a.vx)<20?0:1+Math.floor(t*10)%2):a.vy<0?3:4;
  sprite(pose,a.x,a.y-[38,43,39,40,40][pose],86,86,a.face<0);
  for(let i=fx.length-1;i>=0;i--){
   const f=fx[i];f.t+=dt;
   if(f.t>.55){fx.splice(i,1);continue}
   for(let j=0;j<10;j++)dot(f.x+Math.cos(j*.63)*160*f.t,f.y+Math.sin(j*.63)*160*f.t,6-9*f.t,'#ffff9e')
  }
  c.restore();
  if(Z===1&&!reduce)for(let k=0;k<42;k++)dot((k*79+t*22)%W,(k*97+t*54)%H,1.6+k%3,'#fffb')
 }
 return {draw,event}
}
