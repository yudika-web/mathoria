'use strict';
const OceanArt=(()=>{
 const TAU=2*Math.PI,{sin,cos}=Math,cl=FishingTrip.clamp;
 // Source rectangles use the original sheet coordinates, not a uniform grid.
 const rects=[
  [2,43,310,240],[322,38,296,250],[620,31,316,263],[940,22,314,267],
  [0,351,315,217],[316,329,302,270],[618,309,321,299],[940,318,314,288],
  [0,684,316,182],[317,629,298,299],[620,633,317,297],[938,627,316,301],
  [0,980,312,217],[314,952,304,282],[620,945,314,295],[935,938,319,311],
  [1,33,306,211],[311,0,304,256],[666,0,225,257],[936,37,318,199],
  [0,266,308,205],[314,261,305,226],[621,260,316,227],[938,252,316,224],
  [0,508,312,193],[313,492,312,224],[626,490,307,223],[935,486,319,230],
  [0,730,324,232],[343,719,279,253],[629,716,289,259],[921,730,333,235],
  [0,968,306,286],[311,977,312,271],[626,988,315,232],[948,982,306,255]
 ];
 const atlases=[];
 function atlas(id){
  let i=id<16?0:1;
  if(!atlases[i]){
   const pic=atlases[i]=new Image();
   pic.src=i?'art/tide.webp':'art/reef.webp'
  }
  return atlases[i]
 }
 function preload(){sheetImage();atlas(0);atlas(16)}
 function animal(c,id,x,y,w,h,face,t){
  const pic=atlas(id);
  if(!pic.naturalWidth)return false;
  const [sx,sy,sw,sh]=rects[id],r=Math.min(w/sw,h/sh);
  c.save();c.translate(x,y);c.scale(face,1);
  c.rotate(.061*sin(3.3*t+id));
  if(id===34){c.beginPath();c.rect(-sw*r/2,-sh*r/2,sw*r,sh*r);c.clip();c.beginPath();c.moveTo(-sw*r,-sh*r);c.lineTo(sw*r,-sh*r);c.lineTo(sw*r,0);c.lineTo(145*r,0);c.lineTo(145*r,sh*r);c.lineTo(-sw*r,sh*r);c.clip()}
  c.drawImage(pic,sx,sy,sw,sh,-sw*r/2,-sh*r/2,sw*r,sh*r);
  c.restore();return true
 }
 let sheet;
 function sheetImage(){
  if(!sheet){sheet=new Image();sheet.src='art/oceans.webp'}return sheet
 }
 function ink(c){
  const paint=(col,edge,n=1.5)=>{if(col){c.fillStyle=col;c.fill()}if(edge){c.lineWidth=n;c.strokeStyle=edge;c.stroke()}};
  const oval=(x,y,w,h,col,edge,n)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);paint(col,edge,n)};
  const box=(x,y,w,h,r,col,edge,n)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);paint(col,edge,n)};
  const path=(s,col,edge,n=1.6)=>{const p=new Path2D(s);if(col){c.fillStyle=col;c.fill(p)}if(edge){c.strokeStyle=edge;c.lineWidth=n;c.stroke(p)}};
  const line=(x,y,v,z,col,n=1.5)=>{c.beginPath();c.moveTo(x,y);c.lineTo(v,z);paint(null,col,n)};
  const grad=(a,b,...cols)=>{let g=c.createLinearGradient(0,a,0,b);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
  const glow=(x,y,r,col)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'ba');g.addColorStop(1,col+'00');oval(x,y,r,r,g)};
  return {paint,oval,box,path,line,grad,glow}
 }
 function swimmer(c,id,x,y,s,face,t,portrait=false){
  const {glow}=ink(c);
  if(id%4===3&&!portrait)glow(x,y,57*s,'#ffdf74');
  if(animal(c,id,x,y,(portrait?107:100)*s,(portrait?76:64)*s,face,t))return;
  fallback(c,id%16,x,y,s*.84,face,t)
 }
 const colors=[
 ['#ffe278','#ff7f22','#d33e16'],['#fff989','#ffd929','#f57718'],['#fff6d9','#ff8ca2','#cd3384'],['#fffba1','#ffad17','#f3435c'],
 ['#d3ff8d','#4dd792','#087d73'],['#faff9f','#b2e544','#308535'],['#d0fff4','#19dcda','#006eab'],['#fff79c','#54ed9c','#097988'],
 ['#faffff','#a6d8ff','#6260d2'],['#ffd1fa','#aa87ff','#6939bf'],['#c4faff','#48ceff','#3463da'],['#ffffff','#79fff6','#7759ee'],
 ['#b2efff','#477aff','#3c36c2'],['#fff5c4','#ffb0cb','#d93b97'],['#ffb8ea','#c783ff','#6251df'],['#fff124','#ff9b42','#f22ac2']];
 function fallback(c,id,x,y,s,face,t){
  const {oval,path,line,grad,glow}=ink(c);
  c.save();c.translate(x,y);c.scale(face*s,s);c.rotate(.042*sin(t*4));
  const [a,b,d]=colors[id],type=id%4,puff=id===5||id===13,black='#142f55';
  const tint=grad(-26,25,a,b,d),beat=sin(t*8+id);
  if(type===3)glow(0,0,67,'#fff69d');
  c.save();c.translate(-27,0);c.scale(1+.09*beat,1-.13*beat);c.rotate(.11*beat);
  path('M5 1 Q-21 -27 -28 -20 Q-22 -5 -26 0 Q-32 23 -23 21 Q-5 15 5 1',grad(-21,21,a,b,d),d,2);
  for(let i=-1;i<=1;i++)line(-4,1,-22,i*12,'#ffffff88',1.6);
  c.restore();
  path(type===3?'M-27 -13 Q-38 -49 -2 -28 Q15 -50 23 -11Z':'M-22 -11 Q-22 -31 -6 -33 Q12 -35 19 -10Z',tint,d);
  path('M-23 14 Q-19 31 5 26 L15 8',d,d);
  const egg=puff?'M-30 0 C-30 -35 31 -38 34 -1 C35 37 -28 35 -30 0Z':id===14?'M-38 0 Q-5 -49 36 -3 Q-3 46 -38 0Z':'M-36 0 C-24 -26 17 -34 34 -5 C43 12 11 30 -12 20 Q-29 15 -36 0Z';
  path(egg,tint,black,2);
  c.save();c.clip(new Path2D(egg));
  path('M-38 3Q-6 22 40 3L42 30H-39Z','#fff5cf99');
  if(id===0||id===4||type===1&&!puff){
   for(let xx of [-22,3]){
    c.save();c.translate(xx,0);path('M0 -29Q-14 -7 -2 26',null,id===0?black:d,14);
    path('M0 -29Q-14 -7 -2 26',null,id===0?'#fff9f5':id===4?'#f6ffb9':'#432d77',10);c.restore()
   }
  }else if(id===2||id===10){
   for(let [x,y,r] of [[-8,-18,15],[-28,5,12],[9,15,9]])oval(x,y,r,r*.8,id===2?'#fa3926':'#ffffff')
  }else{
   for(let k=0;k<10;k++)oval(-25+(k%5)*7,(k<5?-9:4)+sin(k)*4,2.2,2.2,k%3?a:d);
   if(type===3)path('M-39 -4 Q-17 -14 6 0 M-34 4 Q-12 0 6 7',null,a,2)
  }
  path('M-19 -13 Q-1 -24 15 -17',null,'#ffffff9a',3);c.restore();
  c.save();c.translate(0,5);c.rotate(.2*beat);
  path('M0 0 Q-15 -8 -17 8 Q-5 16 2 4Z',grad(-3,11,a,b,d),d);c.restore();
  oval(19,-5,10,11,'#fffeef',black,1.3);oval(21,-5,6.7,7.7,black);oval(23,-8,2.8,2.8,'white');
  oval(11,7,4,2,'#fe7990bb');path('M21 8 Q27 13 32 6',null,black,2.1);
  if(type===3){path('M0 -24L-6 -39L5 -34L11 -44L16 -34L26 -40L21 -24Z','#ffd841','#ad5823',1.8);oval(11,-30,3,3,'#e33575')}
  c.restore()
 }
 function boat(c,x,y,s,t,direction,pulling){
  c.save();c.translate(x,y);c.scale(direction*s,s);c.rotate(.043*sin(t*2.1));
  const {path,oval,box,grad,line}=ink(c),edge='#663221';
  oval(0,6,63,6,'#10335f66');
  path('M-66 -18Q-28 -25 67 -18L48 5L-45 5Z','#73331e','#49202b',2);
  c.save();c.translate(-6,-45+sin(t*2)*1.7);
  path('M-20 33L-17 7H16L24 33Z','#4636c4','#352486',2);
  path('M-18 12L17 21L22 10L-14 5Z','#fc504c','#a9343a');
  path('M-21 -4L-24 -27L-4 -14L19 -26L23 -3Z','#f79c27','#873423',2);
  oval(0,-1,24,20,grad(-21,16,'#ffcf5c','#f48621'),edge,2);
  oval(2,7,17,11,'#fff2d0');
  for(let k of [-1,1]){
   oval(k*10+3,-1,4,5.8,'#282036');oval(k*10+4,-3,1.7,1.9,'white');oval(k*15+1,5,3.6,2,'#f97560')
  }
  oval(4,4,3,2,'#963333');path('M0 8Q4 12 8 8',null,edge,1.5);
  c.rotate(-.13);
  path('M-21 -16Q-22 -37 0 -37Q19 -37 21 -13Z',grad(-36,-12,'#ffec84','#d5831e'),edge,2);
  box(-21,-24,42,7,3,'#f15248');oval(0,-16,32,5,'#ffc440',edge,1.8);c.restore();
  if(typeof Rewards==='undefined'||!Rewards.draw(c,user,1,0,-4,148,49)){
  path('M-70 -15Q-15 -5 68 -16L53 6Q20 16 -50 9Z',grad(-18,13,'#ffcb61','#e28331','#953922'),edge,2.7);
  path('M-69 -15Q-15 -5 68 -16',null,'#ffe099',5);path('M-56 1Q-12 7 53 0',null,'#923c24',2);
  for(let xx of [-37,36]){oval(xx,-4,7,7,'#552512','#ffce6b',2);oval(xx,-4,4,4,'#27576c')}
  }
  const tip=pulling?-50:-62;
  c.beginPath();c.moveTo(2,-15);c.quadraticCurveTo(42,-90,76,tip);c.strokeStyle='#452432';c.lineWidth=4;c.stroke();
  c.strokeStyle='#ffd062';c.lineWidth=1.9;c.stroke();
  oval(13,-28,7,6,'#ffbc55',edge,1.7);oval(24,-24,6,6,'#345479','#1d3457',1.5);
  c.restore()
 }
 function hazard(c,type,x,y,s,t,face=1){
  const {path,oval,grad,line,glow}=ink(c);
  const shark=type==='shark',j=type==='jelly';
  if(!shark)glow(x,y,52*s,j?'#ff81de':'#df67ff');
  if(animal(c,shark?34:j?32:33,x,y,s*(shark?138:77),s*(shark?90:74),face,t))return;
  c.save();c.translate(x,y);c.scale(s*face,s);
  if(type==='shark'){
   c.rotate(.075*sin(t*3));let edge='#142744';
   path('M-43 -1L-76 -28L-66 -2L-76 22L-43 5','#367390',edge,2);
   path('M-30 -9Q-27 -19 -34 -36Q-12 -35 0 -14','#548fb5',edge,2);
   path('M-51 0Q17 -41 60 0Q35 33 -51 0Z',grad(-19,20,'#7eb4db','#387799','#244269'),edge,2);
   path('M-44 2Q14 31 54 3Q14 10 -44 2','#e8f3ff');
   path('M-12 1L-26 23Q-8 20 4 5','#386287',edge);
   path('M24 5Q40 24 54 1Z','#651d38',edge);for(let i=0;i<4;i++){let z=30+i*5;path('M'+z+' 5l4 -1 -1 5Z','#fff')}
   oval(26,-6,5,5,'white');oval(28,-6,3,3,edge);line(17,-13,30,-9,edge,2.5)
  }else{
   const jelly=type==='jelly',color=jelly?'#ff9bd7':'#ae7bff',edge=jelly?'#942e94':'#4f2c9c';
   glow(0,0,47,color);
   for(let i=-2;i<=2;i++){
    c.beginPath();c.moveTo(i*8,0);c.bezierCurveTo(i*12,10,8*sin(t*3+i)+i*8,21,i*13+sin(t*4+i)*5,24+cos(t*4+i)*6);c.strokeStyle=color;c.lineWidth=jelly?3:7;c.stroke()
   }
   if(jelly)path('M-24 2Q-26 -27 0 -27Q23 -27 24 2Q18 9 12 3Q4 11 0 4Q-8 10 -12 3Q-18 9 -24 2',grad(-28,6,'#ffdfef','#ff66cb'),edge,1.5);
   else oval(0,-6,22,22,grad(-30,13,'#f6b1ff','#a763ff','#652aa2'),edge,2);
   for(let k of [-1,1]){oval(k*9,-6,4,6,'white');oval(k*9,-5,2,4,'#321758')}
   oval(-6,-19,6,3,'#ffffffa8');oval(0,1,3,3,edge)
  }
  c.restore()
 }
 function scene(canvas,game){
  const c=canvas.getContext('2d',{alpha:false}),{path,line,oval,box,grad,glow}=ink(c);
  preload();const bg=sheetImage();
  let W,H,water,deep,sz,ship,img=null,loaded=false,orientation=1;
  const tagsByRow=new Map();
  let tags=[],sparkles=[],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function background(){
   const tile=document.createElement('canvas');tile.width=canvas.width;tile.height=canvas.height;
   let a=tile.getContext('2d');a.scale(tile.width/W,tile.height/H);
   const fallback=a.createLinearGradient(0,0,0,H);fallback.addColorStop(0,'#83d7ff');fallback.addColorStop(water/H,'#b0faff');fallback.addColorStop(water/H+.01,'#148cbe');fallback.addColorStop(1,'#143b71');a.fillStyle=fallback;a.fillRect(0,0,W,H);
   if(bg.naturalWidth){
    const z=game.zone,ww=bg.naturalWidth/2,hh=bg.naturalHeight/2;
    const mid=[.233,.242,.229,.23][z],sw=ww-6,sh=hh-6;
    const sourceW=Math.min(sw,sh*W/H*1.44);
    const srcX=ww*(z%2)+3+(sw-sourceW)*[.82,.78,.4,.64][z],srcY=Math.floor(z/2)*hh+3;
    a.drawImage(bg,srcX,srcY,sourceW,mid*sh,0,0,W,water+.8);
    a.drawImage(bg,srcX,srcY+mid*sh,sourceW,sh*(1-mid),0,water,W,H-water);
    loaded=true
   }
   img=tile
  }
  function resize(){
   let r=canvas.getBoundingClientRect(),dpi=Math.min(2,devicePixelRatio||1);W=Math.max(1,r.width);H=Math.max(1,r.height);
   canvas.width=Math.round(W*dpi);canvas.height=Math.round(H*dpi);
   water=H*cl(84/H,.215,.277);deep=H-water;
   sz=Math.min(W/368,deep/301,1.58);ship=Math.min((water-5)/86,W/370,1.48);
   game.edge=Math.max(.113,sz*53/W);game.width=cl(sz*34/W,.037,.085);game.height=cl(sz*21/deep,.04,.064);
   background();draw()
  }
  function touch(e){
   let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
   const hit=tags.find(a=>Math.abs(a.tx-x)<a.w/2+6&&Math.abs(a.ty-y)<a.h/2+5)
    ||tags.filter(a=>Math.hypot(a.x-x,a.y-y)<Math.max(27,sz*42)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
   return {x:x/W,fish:hit?.fish}
  }
  function burst(){
   for(let n=0;n<(reduced?5:23);n++)sparkles.push({x:game.hook,y:game.depth,vx:(Math.random()-.5)*.26,vy:(Math.random()-.68)*.6,start:game.t})
  }
  function draw(){
   const g=game,t=g.t,sy=y=>water+deep*y;
   if(!loaded&&bg.naturalWidth)background();
   c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.lineCap='round';c.lineJoin='round';
   c.drawImage(img,0,0,W,H);
   if(!reduced){
    for(let i=0;i<43;i++){
     let x=((i*67.01)%100)*W/100+sin(t+i)*9+g.current*W*.36,y=sy(1-((i*.33313+t*(.036+i%4*.009))%1));
     oval(x,y,1+i%4,1+i%4,'#f5ffff16','#dbffff65',.85)
    }
    for(let i=0;i<6;i++){
     let x=((t*.03+.9)%1.24-.12)*W+(i%3)*28*sz,y=sy(.67+sin(i)*.04+i*.017);
     oval(x,y,8*sz,4*sz,'#031c532e');line(x-9*sz,y-3*sz,x-9*sz,y+3*sz,'#031c532e',3)
    }
   }
   function wave(x){return 2.5*sin(x*.024+t*2.5)+1.5*cos(x*.042-t*1.7)}
   c.beginPath();for(let x=0;x<W+6;x+=5)c.lineTo(x,water+wave(x));c.strokeStyle='#d7ffffcc';c.lineWidth=2.2;c.stroke();
   for(let i=0;i<30;i++){
    let x=i*W/30+sin(t+i)*5;line(x,water+wave(x)+4,x+6+5*sin(t+i),water+wave(x)+4,'#ffffff80',1.5)
   }
   for(let r of g.rocks){
    const x=r.x*W,y=sy(r.y);
    c.save();c.translate(x,y);c.scale(sz,sz);
    path('M-39 45Q-47 9 -13 7Q4 -13 19 7Q39 3 41 47Z',grad(2,41,'#518cb2','#193c68','#172859'),'#183e62',1);
    for(let i=-2;i<3;i++){
     let a=i*12,h=i%2===0?-4:6;
     line(a,24,a+(i%2)*5,h,'#ad4272',6);line(a-1,21,a+(i%2)*5,h,'#fc8289',3);line(a,17,a-6,9,'#ff8c72',4)
    }
    c.restore()
   }
   if(g.zone===1||g.zone===3){
    const tx=((t*.043+.21)%1.32-.16)*W;
    animal(c,35,tx,sy(.908+.018*sin(t*2)),sz*68,sz*53,1,t)
   }
   if(g.flow){
    let v=Math.sign(g.current),x0=v===1?.05*W:.95*W;
    for(let j=0;j<3;j++){
     let x=x0+(sin(t*3)+j*13)*v,y=sy(.52);
     line(x,y-5,x+v*6,y,'#abf9ffa8',2.6);line(x,y+5,x+v*6,y,'#abf9ffa8',2.6)
    }
   }
   if(g.index>=6||g.mode===2&&g.index>=3){
    const sh=g.shark;
    if(sh.phase==='warn'){
     box(0,sy(sh.y)-15,W,30,1,'#ff454b65');c.save();c.setLineDash([10,8]);line(0,sy(sh.y),W,sy(sh.y),'#ffd1a9',3);c.restore()
    }
    hazard(c,'shark',sh.x*W,sy(sh.y),sz*1.17,t,sh.dir)
   }
   if(g.hasJelly){
    let x=g.jelly.x*W,y=sy(g.jelly.y);
    c.save();
    if(g.cooldown>0)c.globalAlpha=.43;
    else {
     c.setLineDash([6,5]);c.lineDashOffset=-t*18;
     oval(x,y,W*.078,deep*.089,g.charge?'#fa2daf63':'#ff69cb20',g.charge?'#fff174':'#ffafe4',2);
     c.setLineDash([])
    }
    hazard(c,'jelly',x,y,sz,t,g.hook>=g.jelly.x?1:-1);
    c.restore()
   }
   if(g.index>=4)hazard(c,'octo',g.octopus.x*W,sy(g.octopus.y),sz,t);
   if(g.boat<.23)orientation=-1;else if(g.boat>.77)orientation=1;
   let bx=cl(g.boat*W-orientation*42*ship,ship*70,W-ship*70),by=water+wave(bx);
   const fx=bx+orientation*76*ship,fy=by-(g.catch?50:62)*ship,hx=g.hook*W,hy=sy(g.depth);
   c.beginPath();c.moveTo(fx,fy);c.quadraticCurveTo(hx+g.current*W*.4,water+(hy-water)*.52,hx,hy);
   c.strokeStyle='#0d3252b5';c.lineWidth=3.4;c.stroke();c.strokeStyle=g.stun?'#ff98ff':'#f8ffff';c.lineWidth=1.6;c.stroke();
   boat(c,bx,by,ship,t,orientation,!!g.catch);
   oval(bx,by+9*ship,60*ship,4*ship,'#ffffff48','#dbffffad',1.25);
   tags=[];
   const list=g.catch?[g.catch]:g.fish;
   for(let f of list){
    if(f.removed)continue;
    const x=cl(f.x*W,sz*52,W-sz*52),y=sy(f.y),aim=g.aim===f||g.catch===f;
    if(aim){
     c.save();c.setLineDash([6,5]);c.lineDashOffset=-t*25;
     oval(x,y,sz*54,sz*35,'#bffaff25','#fff276',2.5);c.restore()
    }
    swimmer(c,f.sp,x,y,sz,f.dir,t);
    const font=cl(sz*19,15,24),h=font+9;
    c.font='900 '+font+'px Nunito, sans-serif';
    const w=Math.min(.32*W,Math.max(38,14+(c.measureText(f.answer)?.width||f.answer.length*font*.65)));
    // Keep labels on the same side while crossing the middle of the bay.
    let side=tagsByRow.get(f)??(x<W/2?1:-1);
    const gap=sz*52+w+5;
    if(g.hasJelly&&Math.abs(sy(g.jelly.y)-y)<38*sz&&Math.abs(x-g.jelly.x*W)<gap+28*sz&&Math.abs(x-g.jelly.x*W)>sz*39)side=x>g.jelly.x*W?1:-1;
    if(x+gap>W)side=-1;
    else if(x-gap<0)side=1;
    tagsByRow.set(f,side);
    const tx=cl(x+side*(sz*50+w/2+3),w/2+3,W-w/2-3),ty=y;
    box(tx-w/2,ty-h/2+2,w,h,10,'#103460a3');
    box(tx-w/2,ty-h/2,w,h,10,aim?'#ffe36d':'#fff','#193d68',1.6);
    c.fillStyle='#142b50';c.textAlign='center';c.textBaseline='middle';c.fillText(f.answer,tx,ty+1,w-8);
    tags.push({fish:f,x,y,tx,ty,w,h})
   }
   if(!g.catch){
    c.save();c.translate(hx,hy);c.scale(Math.max(.8,sz),Math.max(.8,sz));
    glow(0,2,18,g.stun?'#ff60f0':'#ffeb4d');
    path('M0 -7L0 6C0 20 18 15 13 1L10 7',null,'#133653',5);path('M0 -7L0 6C0 20 18 15 13 1L10 7',null,'#f9fbff',2.8);
    oval(0,-6,6,7,'#ff5055','#fff',1.5);c.restore()
   }
   if(g.wrap)oval(hx,hy,sz*40,sz*30,'#c46bff6b','#ffffff',2);
   if(g.surge&&!g.stun&&!g.wrap){
    const r=sz*54+(1-g.surge)*17;
    oval(hx,hy,r,r*.68,null,'#ffb14b',3)
   }
   if(g.stun){
    // Electricity runs from the jelly to the hook and up the fishing line.
    const bolt=(x1,y1,x2,y2)=>{
     c.beginPath();c.moveTo(x1,y1);
     for(let i=1;i<14;i++){
      const k=i/14,a=(i%2?1:-1)*(6+3*sin(i+t*11));
      c.lineTo(x1+(x2-x1)*k+a,y1+(y2-y1)*k-a*.63)
     }
     c.lineTo(x2,y2);c.strokeStyle='#be38f1';c.lineWidth=8;c.stroke();
     c.strokeStyle='#fffda2';c.lineWidth=3;c.stroke()
    };
    bolt(g.jelly.x*W,sy(g.jelly.y),hx,hy);bolt(hx,hy,fx,fy);
    glow(hx,hy,68*sz,'#ef66ff');
    const r=cl(32*sz,23,43);
    oval(hx,hy,r,r,'#551067df','#ffd7ff',3);
    c.beginPath();c.arc(hx,hy,r,-TAU/4,TAU*(g.escape-.25));c.lineWidth=6;c.strokeStyle='#74ffcd';c.stroke();
    c.save();c.translate(hx,hy);c.scale(g.direction*r/30,r/30);
    path('M-18 -5L3 -5L3 -15L20 0L3 15L3 5L-18 5Z','#fff896');c.restore()
   }
   sparkles=sparkles.filter(p=>t-p.start<.6);
   for(let p of sparkles){
    let a=t-p.start;c.globalAlpha=cl(1-a/.6);
    oval((p.x+p.vx*a)*W,sy(p.y+p.vy*a+.31*a*a),4,4,'#fff193')
   }
   c.globalAlpha=1
  }
  resize();return {draw,touch,burst,resize}
 }
 function portrait(canvas,id,motion=0){
  if(!canvas)return;
  let c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.lineCap='round';c.lineJoin='round';
  const img=atlas(id);
  if(!img.complete&&!img.naturalWidth)img.addEventListener('load',()=>portrait(canvas,id,motion),{once:true});
  swimmer(c,id,canvas.width*.5,canvas.height*.5,Math.min(canvas.width/112,canvas.height/81),1,motion,true)
 }
 function aquarium(canvas,ids,t){
  const c=canvas.getContext('2d'),{oval,grad,box}=ink(c),w=canvas.width,h=canvas.height;
  box(0,0,w,h,0,grad(0,h,'#5bdcea','#0368a2','#113164'));
  const sheet=sheetImage();
  if(sheet.naturalWidth)c.drawImage(sheet,4,140,829,325,0,0,w,h);
  for(let j=0;j<40;j++)oval((j*143)%w,h-((t*32+j*41)%h),j%5+1,j%5+1,'#ffffff11','#ffffff55',1.2);
  // Keep the aquarium readable even for a complete collection.
  const start=ids.length>8?Math.floor(t/10)*8:0;
  const shoal=Array.from({length:Math.min(ids.length,8)},(_,k)=>ids[(k+start)%ids.length]);
  shoal.forEach((id,j)=>{
   let a=(t*(.074+j%4*.016)+j*.37+(j>=4?.52:0))%2;
   swimmer(c,id,w*(.115+.77*(a<=1?a:2-a)),h*(.265+(j%4)*.174+.032*sin(t*2+j)),ids.length>4?.9:1.36,a<1?1:-1,t+j)
  })
 }
 return {scene,portrait,aquarium,preload}
})();
