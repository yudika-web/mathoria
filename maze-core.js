'use strict';
// Petak logis tetap sama saat layar diputar.
class CrystalMaze {
 static cols=13;
 static rows=9;
 static spawn=110;
 static gate=6;
 static worlds=['Hutan Ajaib','Tambang Kristal','Piramida Surya','Kastel Es','Sarang Naga'];
 static powers=['Api +1','Bom +1','Sepatu kilat','Perisai','Waktu beku','Magnet'];
 constructor(room,mode,q,hp,notify=()=>{},random=Math.random){
  this.room=room;this.mode=mode;this.q=q;this.hp=hp;this.notify=notify;this.random=random;
  this.world=Math.floor(room/2);this.clock=0;this.active=false;this.result='';this.time=0;
  this.capacity=2;this.range=2;this.fast=0;this.shield=0;this.freeze=0;this.magnet=0;
  this.combo=0;this.got=false;this.errors=0;this.coins=0;this.stun=0;this.inv=2.55;
  this.bombs=new Map();this.fire=new Map();this.crates=new Map();this.walls=new Set();
  this.loot=new Map();this.goal=new Map();this.enemies=[];this.player=this.actor(CrystalMaze.spawn);
  this.pulse=null;this.pulseAt=7;this.generate()
 }
 actor(i){return {i,from:i,to:i,t:1,dir:-13,x:i%13,y:Math.floor(i/13)}}
 next(i,d){
  let j=i+d;
  return j>=0&&j<117&&[1,-1,13,-13].includes(d)&&Math.abs((i%13)-(j%13))<=1?j:-1
 }
 near(i){return [1,-1,13,-13].map(d=>this.next(i,d)).filter(j=>j!==-1)}
 shuffle(a){
  let list=[...a];for(let i=list.length-1;i>0;i--){let j=Math.floor(this.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
  return list
 }
 generate(){
  const targets=[28,36,80,88],safe=[6,5,7,19,110,109,111,97,96,98,84,108,112,0,12,52,64,54,62,2,10];
  for(let y=1;y<9;y+=2)for(let x=1;x<13;x+=2)this.walls.add(13*y+x);
  targets.forEach((i,k)=>this.crates.set(i,{answer:this.q.opts[k]}));
  const all=Array.from({length:117},(_,i)=>i);
  // Keep the entire walkable floor connected, including access to every chest.
  const candidates=this.shuffle(all.filter(i=>!safe.includes(i)&&!this.crates.has(i)&&!this.walls.has(i)));
  let remaining=11+Math.floor(this.room*.85)+this.mode;
  for(let i of candidates){
   if(remaining===0)break;
   this.crates.set(i,{});
   let reachable=this.flood(110);
   if(reachable.size!==117-this.walls.size-this.crates.size||
    targets.some(k=>this.near(k).filter(j=>reachable.has(j)).length<2)){
    this.crates.delete(i);continue
   }
   remaining--
  }
  const boxes=this.shuffle([...this.crates.keys()].filter(i=>!targets.includes(i)));
  this.shuffle([0,1,2,3,4,5]).forEach((type,j)=>{if(j<boxes.length)this.crates.get(boxes[j]).power=type});
  let count=Math.min(5,2+Math.floor(this.room/3)+Number(this.mode===2));
  this.shuffle([0,12,52,64,54,62]).slice(0,count).forEach((i,k)=>{
   this.enemies.push({...this.actor(i),kind:k===0?0:k===1?1:(this.room+k)%3,wait:k*.17,life:1})
  });
  if(this.room===9)this.enemies.push({...this.actor(19),kind:3,wait:.4,life:2})
 }
 open(i){return i>=0&&i<117&&!this.walls.has(i)&&!this.crates.has(i)&&!this.bombs.has(i)}
 flood(origin,blocked=new Set()){
  const queue=[origin],prev=new Map([[origin,null]]);
  for(let k=0;k<queue.length;k++)for(let j of this.near(queue[k])){
   if(!prev.has(j)&&this.open(j)&&!blocked.has(j)){prev.set(j,queue[k]);queue.push(j)}
  }
  return prev
 }
 route(from,dest,forbidden=new Set()){
  let prev=this.flood(from,forbidden),path=[];
  if(!prev.has(dest))return null;
  for(let i=dest;i!==from;i=prev.get(i))path.push(i);
  return path.reverse()
 }
 pathTo(i){
  let p=this.player.to;
  if(this.walls.has(i))return null;
  const targets=this.crates.has(i)?this.near(i):[i];
  const blocked=new Set(this.fire.keys());
  for(let b of this.bombs.values())if(b.left<=1.25)for(let j of this.cross(b))blocked.add(j);
  return targets.map(j=>this.route(p,j,blocked)).filter(Boolean).sort((a,b)=>a.length-b.length)[0]||null
 }
 walk(a,to){
  if(a.t<1||!this.near(a.i).includes(to)||!this.open(to))return false;
  a.dir=to-a.i;a.from=a.i;a.to=to;a.t=0;return true
 }
 move(d){if(!this.result&&this.walk(this.player,this.next(this.player.i,d))){this.active=true;return true}return false}
 slide(a,dt,speed){
  if(a.t>=1)return;
  a.t=Math.min(1,a.t+speed*dt);
  const lerp=(x,y)=>x+(y-x)*a.t;
  a.x=lerp(a.from%13,a.to%13);a.y=lerp(Math.floor(a.from/13),Math.floor(a.to/13));
  a.i=a.t<.5?a.from:a.to
 }
 place(){
  let i=this.player.i;
  if(this.result||this.bombs.size>=this.capacity||this.bombs.has(i)||this.fire.has(i)||this.goal.has(i)||i===6)return false;
  this.active=true;this.bombs.set(i,{i,left:3,range:this.range});this.notify('place',i);return true
 }
 cross(b){
  let list=[b.i];
  for(let d of [-1,1,-13,13]){
   let j=b.i;
   for(let k=0;k<b.range;k++){
    j=this.next(j,d);if(j===-1||this.walls.has(j))break;
    list.push(j);if(this.crates.has(j)||this.bombs.has(j))break
   }
  }
  return list
 }
 detonate(first){
  const todo=new Set([first]),tiles=new Set();
  for(let i of todo){
   let b=this.bombs.get(i);if(!b)continue;
   for(let j of this.cross(b)){tiles.add(j);if(this.bombs.has(j))todo.add(j)}
  }
  for(let i of todo){this.bombs.delete(i);this.notify('boom',i)}
  for(let j of tiles){
   this.fire.set(j,.49);
   const crate=this.crates.get(j);
   if(!crate)continue;
   this.crates.delete(j);this.notify('break',j);
   if(crate.answer!==undefined)this.goal.set(j,crate.answer);
   else if(crate.power!==undefined)this.loot.set(j,crate.power)
  }
 }
 take(i){
  if(this.loot.has(i)){
   let type=this.loot.get(i);this.loot.delete(i);
   if(type===0)this.range=3;
   if(type===1)this.capacity=3;
   if(type===2)this.fast=13;
   if(type===3)this.shield=12;
   if(type===4)this.freeze=7;
   if(type===5)this.magnet=14;
   this.notify('power',i,CrystalMaze.powers[type]);return
  }
  if(!this.got&&this.goal.has(i)){
   let answer=this.goal.get(i);this.goal.delete(i);
   if(answer===this.q.answer){
    this.got=true;this.inv=Math.max(this.inv,3);this.notify('correct',i)
   }else{this.errors++;this.notify('wrong',i,answer)}
  }
 }
 damage(){
  if(this.result||this.inv>0||this.shield>0)return;
  this.hp--;this.inv=3.5;this.notify('hurt',this.player.i);
  if(!this.hp){this.result='lost';return}
  this.player=this.actor(110)
 }
 ai(m,danger){
  const neighbors=this.near(m.i).filter(i=>this.open(i)&&i!==6);
  if(!neighbors.length)return;
  let options=neighbors.filter(i=>!danger.has(i)&&!this.enemies.some(o=>o!==m&&o.life&&o.to===i));
  if(!options.length)return;
  let destination=this.player.i;
  const hunt=this.active&&this.time>3&&(m.kind===3||(m.kind===1&&this.random()<[.38,.65,.89][this.mode])||(m.kind===2&&this.random()<.48));
  if(hunt){
   const path=this.route(m.i,destination,danger);
   if(path?.length&&options.includes(path[0]))return this.walk(m,path[0])
  }
  const forward=options.filter(i=>i!==m.from);
  if(forward.length)options=forward;
  const straight=m.i+m.dir;
  this.walk(m,options.includes(straight)&&m.kind===0?straight:this.shuffle(options)[0])
 }
 tick(dt){
  if(this.result)return;
  this.clock+=dt;
  if(this.active){
   this.time+=dt;
   for(let key of ['inv','fast','shield','freeze','magnet'])this[key]=Math.max(0,this[key]-dt)
  }
  for(let [i,t] of this.fire)if(t<=dt)this.fire.delete(i);else this.fire.set(i,t-dt);
  for(let b of this.bombs.values()){
   let old=b.left;b.left-=dt;
   if(b.left<=0)this.detonate(b.i);
   else if(Math.ceil(old)!==Math.ceil(b.left))this.notify('tick',b.i)
  }
  const p=this.player;
  this.slide(p,dt,(this.fast?7.2:5.2)*(1+.08*(this.gear||0)));
  if(this.pulse&&(this.pulse.left-=dt)<=0){
   for(let i of this.pulse.tiles)this.fire.set(i,.48);
   this.notify('boom',this.pulse.i);this.pulse=null
  }
  if(this.active&&!this.freeze&&this.time>=this.pulseAt&&this.enemies.some(m=>m.kind===3)){
   this.pulse={i:p.i,tiles:[p.i,...this.near(p.i)].filter(i=>this.open(i)),left:2.3};this.pulseAt=this.time+7;
   this.notify('warning',p.i)
  }
  let danger=new Set(this.fire.keys());
  for(let b of this.bombs.values())if(b.left<1)for(let i of this.cross(b))danger.add(i);
  for(let m of this.enemies){
   if(!this.freeze){
    m.wait-=dt;
    if(m.t>=1&&m.wait<=0){this.ai(m,danger);m.wait=m.kind===2?.18:.12}
    this.slide(m,dt,[1.16,1.68,2.13][this.mode]*(1+this.room*.038)*[1,1.12,1.35,.91][m.kind])
   }
   if(this.fire.has(m.i)&&!(m.cool>this.clock)){
    m.life--;m.cool=this.clock+1.1;
    if(!m.life){this.coins+=m.kind===3?10:2;this.notify('enemy',m.i);continue}
   }
   if(this.active&&Math.hypot(m.x-p.x,m.y-p.y)<.66)this.damage()
  }
  this.enemies=this.enemies.filter(m=>m.life>0);
  if(this.player!==p||this.result)return;
  if(this.fire.has(p.i)){this.damage();if(this.player!==p||this.result)return}
  if(p.t===1){
   this.take(p.i);
   if(this.magnet){
    for(let i of this.near(p.i)){
     if(this.loot.has(i)||this.goal.get(i)===this.q.answer)this.take(i)
    }
   }
   if(p.i===CrystalMaze.gate&&this.got)this.result='won'
  }
 }
}
if(typeof module!=='undefined')module.exports=CrystalMaze;
