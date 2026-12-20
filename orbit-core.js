'use strict';
// All playfield positions are normalized, so a resize never resets a wave.
class OrbitBattle {
 static sectors=['Orbit Bumi','Cincin Ungu','Sabuk Bara','Gerbang Fajar'];
 static bosses={3:'Capit Merah',6:'Kumbang Surya',9:'Naga Kosmik'};
 static ships=['Komet','Kilat','Titan'];
 static sector(i){return i<2?0:i<5?1:i<8?2:3}
 static health(mode,ship){return 5-mode+Number(ship===2)}
 constructor(run,q,event=()=>{},random=Math.random){
  this.run=run;this.q=q;this.event=event;this.rand=random;
  const {i,mode,ship}=run;
  this.mode=mode;this.ship=ship;this.boss=OrbitBattle.bosses[i];
  this.sector=OrbitBattle.sector(i);
  this.phase=run.phase==='code'?'code':'ready';
  this.t=0;this.clock=0;this.shield=0;this.cool=0;this.grace=0;
  this.p={x:.5,y:.856};this.goal=null;this.playerRadius=.029;
  this.rate=[.176,.202,.21][ship];this.speed=[.74,.96,.64][ship];
  this.fireAt=0;this.rapid=0;this.explodeAt=0;this.selected=-1;
  this.foes=[];this.shots=[];this.hazards=[];this.items=[];this.laser=null;
  this.nextFire=1.5;this.nextRock=2;this.nextBeam=3.1;this.nextItem=6;
  const count=this.boss?3:(i<=1?3:4);
  for(let k=0;k<count;k++){
   const chief=!!this.boss&&k===1;
   let x=(k+.5)/count,y=chief?.259:this.boss?.366:.275+.097*(k%2);
   const hp=chief?12+Math.floor(i*1.45)+3*mode:2+Math.floor((i+1)/3)+mode;
   this.foes.push({x,y,cx:x,cy:y,hp,max:hp,r:chief?.092:.049,boss:!!chief,id:chief?9+Math.floor(i/3)-1:3+(k+this.sector)%3,hit:0})
  }
  this.max=this.foes.reduce((a,f)=>a+f.hp,0);
  if(this.phase==='code')this.foes=[];
 }
 get remaining(){return this.foes.reduce((a,f)=>a+f.hp,0)}
 get center(){return this.foes.find(f=>f.boss)||this.foes[0]}
 start(){
  if(this.phase!=='ready')return;
  this.phase='play';this.grace=1.4;this.event('launch')
 }
 steer(x,y){
  if(this.phase==='ready')this.start();
  if(this.phase==='play')this.goal={x,y}
 }
 pulse(){
  if(this.phase!=='play'||this.cool>0)return;
  this.cool=[8,8.5,7][this.ship];this.shield=(this.ship===2?3:2.2)+.4*(this.gear||0);
  for(const h of this.hazards)this.event('spark',h);
  this.hazards=[];this.event('shield')
 }
 choose(k){
  if(this.phase!=='code'||!Number.isInteger(k)||k<0||k>3||this.run.tried.includes(k))return;
  if(this.q.opts[k]!==this.q.answer){
   this.run.tried.push(k);this.event('wrong',k);return
  }
  this.selected=k;this.phase='finish';this.clock=0;this.event('lock',k)
 }
 hurt(){
  if(this.grace>0||this.shield>0||this.phase!=='play')return;
  this.grace=1.85;this.run.hp--;
  if(!this.run.hp){this.phase='lost';this.event('lost')}
  else this.event('hit')
 }
 step(dt,keys={}){
  this.clock+=dt;
  if(this.phase==='finish'){
   if(this.clock>=.52&&this.explodeAt===0){this.explodeAt=this.clock;this.event('boom',{x:.5,y:.23})}
   if(this.clock>=1.13){this.phase='won';this.event('won')}
   return
  }
  if(this.phase!=='play')return;
  const {mode,run,p}=this,i=run.i;
  const cl=(v,min,max)=>Math.max(min,Math.min(max,v));
  const near=(a,b,r)=>Math.hypot(a.x-b.x,(a.y-b.y)*this.ratio)<r*Math.min(1,this.ratio*1.38);
  const speed=1+mode*.18+i*.024;
  this.t+=dt;const t=this.t;
  for(const k of ['shield','grace','rapid','cool'])this[k]=Math.max(0,this[k]-dt);
  let dx=+!!keys.right- +!!keys.left,dy=+!!keys.down- +!!keys.up;
  if(dx||dy)this.goal=null;
  if(this.goal){
   dx=this.goal.x-p.x;dy=this.goal.y-p.y;
   if(Math.hypot(dx,dy)<.007)this.goal=null
  }
  const step=Math.min(1,this.speed*dt/(Math.hypot(dx,dy)||1));
  p.x=cl(p.x+dx*step,.071,.929);p.y=cl(p.y+dy*step,.56,.897);
  for(const f of this.foes){
   f.x=f.cx+(f.boss?.168:this.boss?.048:.065)*Math.sin(t*(f.boss?.96:1.55)+f.cx*4);
   f.y=f.cy+(f.boss?.018:.039)*Math.sin(t*1.72+f.cx*8);
   f.hit=Math.max(0,f.hit-dt)
  }
  if(t>=this.fireAt){
   // A small amount of aim assist helps touch players track moving targets.
   let target=this.foes.reduce((a,b)=>Math.abs(a.x-p.x)<Math.abs(b.x-p.x)?a:b);
   let vx=cl((target.x-p.x)*2.6,-.18,.18);
   this.shots.push({x:p.x,y:p.y-.035,vx,vy:-1.23});
   this.fireAt=t+this.rate*(this.rapid?.51:1)
  }
  if(t>=this.nextFire){
   let f=this.foes.find(a=>a.boss)||this.foes[Math.floor(this.rand()*this.foes.length)];
   let d=cl((p.x-f.x)/(p.y-f.y),-.83,.83);
   // Each guardian telegraphs a distinct pattern before its second attack.
   const arc=!f.boss?[0]:f.id===9?[-.52,0,.52]:f.id===10?[-.21,.21]:[-.64,-.32,0,.32,.64];
   if(f.id===10)this.hazards.push({x:f.x,y:f.y+.06,vx:0,vy:.163*speed,r:.032,id:7});
   for(let a of arc){
    const vy=(.252+.015*this.sector)*speed;
    this.hazards.push({x:f.x,y:f.y+.036,vx:(a+d)*vy,vy,r:.014,id:-1})
   }
   this.nextFire=t+(f.boss?1.69:1.95)/speed
  }
  if(i>=1&&t>=this.nextRock){
   let mine=i>=3&&this.rand()<.38;
   this.hazards.push({x:.1+this.rand()*.8,y:-.05,vx:(this.rand()-.5)*.17,vy:(mine?.166:.225)*speed,r:mine?.032:.042,id:mine?7:6});
   this.nextRock=t+(2.65-.25*this.sector)/speed
  }
  if(this.foes.some(f=>f.boss)&&t>=this.nextBeam){
   const lanes=[p.x];
   if(i===9)lanes.push(p.x>.5?p.x-.4:p.x+.4);
   this.laser={lanes,delay:[1.65,1.35,1.08][mode],duration:.66};
   this.nextBeam=t+5.7-.55*mode;this.event('warn')
  }
  if(t>=this.nextItem){
   this.items.push({x:cl(p.x+(this.rand()-.5)*.45,.09,.91),y:.31,vy:.188,shield:this.rand()<.48});
   this.nextItem=t+7
  }
  for(const s of this.shots){
   s.x+=dt*s.vx;s.y+=dt*s.vy;
   const obstacle=this.hazards.find(h=>!h.dead&&h.id>=0&&near(s,h,h.r+.012));
   if(obstacle){s.dead=obstacle.dead=true;this.event('spark',obstacle);continue}
   const f=this.foes.find(f=>f.hp&&near(f,s,f.r+.008));
   if(!f)continue;
   s.dead=true;f.hp--;f.hit=.09;
   if(!f.hp){this.event('boom',f);if(f.boss)this.laser=null}
   else this.event('strike',s)
  }
  this.shots=this.shots.filter(s=>!s.dead&&s.y>-.04);
  this.foes=this.foes.filter(f=>f.hp);
  if(!this.foes.length){
   this.phase=run.phase='code';this.hazards=[];this.shots=[];this.items=[];this.laser=null;
   this.shield=this.grace=0;this.p={x:.5,y:.86};this.clock=0;this.event('code');return
  }
  for(const b of this.items){
   b.y+=b.vy*dt;
   if(near(b,p,.078)){
    b.dead=true;
    if(b.shield)this.shield=3.5;else this.rapid=4;
    this.event(b.shield?'shield':'rapid')
   }
  }
  this.items=this.items.filter(b=>!b.dead&&b.y<1.1);
  for(const h of this.hazards){
   if(h.dead)continue;
   h.x+=dt*h.vx;h.y+=dt*h.vy;
   if(h.id===7)h.vx=cl(h.vx+(p.x-h.x)*dt*.42,-.18,.18);
   if(near(h,p,this.playerRadius+h.r)){h.dead=true;this.event('spark',h);this.hurt()}
  }
  this.hazards=this.hazards.filter(h=>!h.dead&&h.y<1.1&&h.x>-.1&&h.x<1.1);
  if(this.laser){
   const l=this.laser;l.delay-=dt;
   if(l.delay<=0&&l.lanes.some(x=>Math.abs(p.x-x)<.08))this.hurt();
   if(l.delay<-l.duration)this.laser=null
  }
 }
 get ratio(){return this.aspect||1}
}
if(typeof module!=='undefined')module.exports=OrbitBattle;
