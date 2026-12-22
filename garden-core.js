'use strict';
const StarGarden=(()=>{
 const W=11,H=9,home=93,exit=5,west=44,east=54;
 const x=p=>p%W,y=p=>Math.floor(p/W),dirs=[-W,1,W,-1];
 const names=['Kebun Embun','Telaga Bulan','Taman Aurora'];
 const rules=['Pola naik','Pola turun','Pola bergantian'];
 const hearts=[5,4,3];
 const blocks=[
  [15,29,67,73],[17,25,57,69,85],[13,27,41,59,71,81],
  [15,23,39,63,77],[19,29,35,57,75,83],[13,25,41,61,69,85],
  [17,23,37,59,75,79],[15,29,39,57,71,83],[13,19,25,41,57,63,81]
 ];
 const actor=p=>({p,to:p,d:0,f:0,face:1});
 function series(stage,level,pattern,trial){
  if(trial)return {kind:0,nums:[4,8,12,16],steps:[4],stars:[[90,8],[46,12],[50,16],[30,18],[68,14]]};
  const kind=pattern===3?Math.floor(stage/3):pattern,n=3+Math.floor(stage/3);
  const a=rnd([1,3,6][level],[4,8,15][level]);
  const steps=kind===2?[a,a+pick([1,2,3])]:[kind===1?-a:a];
  const nums=[rnd(1,[6,18,32][level])+(kind===1?n*a:0)];
  for(let i=0;i<n;i++)nums.push(nums[i]+steps[i%steps.length]);
  const values=nums.slice(1);
  for(let delta of shuffled([1,-1,2,-2,3,5,6,7,8,9,10,11,12])){
   const v=nums[1]+delta;
   if(v>0&&!nums.includes(v)&&!values.includes(v))values.push(v);
   if(values.length===n+2)break
  }
  // Star positions are selected off the spawn, portals, exit and timed gate.
  const sites=shuffled([2,8,22,26,28,32,46,52,66,70,72,76,90,96]);
  return {kind,steps,nums,stars:values.map((v,i)=>[sites[i],v])}
 }
 function make(run){
  run.q??=series(run.stage,run.level,run.pattern,run.trial);
  const walls=new Set(blocks[run.stage]);
  for(let r=1;r<H;r+=2)for(let c=1;c<W;c+=2)walls.add(r*W+c);
  const b={run,walls,lumi:actor(home),bots:[actor(10)],flowers:new Set([0,98]),time:0,
   fence:run.stage<2?-1:run.stage%2?27:71,closed:false,warning:false,
   queue:0,destination:null,trail:[],events:[],started:false,stop:'',ice:0,shield:2.2,cool:0,blink:0};
  if(run.stage>=3)b.bots.push(actor(88));
  return b
 }
 const done=b=>b.run.next===b.run.q.nums.length;
 const current=b=>b.run.q.nums[b.run.next-1];
 const step=b=>b.run.q.steps[(b.run.next-1)%b.run.q.steps.length];
 const sign=n=>n>0?'+'+n:'−'+(-n);
 const taken=(b,v)=>b.run.q.nums.slice(1,b.run.next).includes(v);
 function neighbor(b,p,d,bot=false){
  if(!d)return -1;
  if(!bot&&p===west&&d===-1)return east;
  if(!bot&&p===east&&d===1)return west;
  const n=p+d;
  if(n<0||n>=99||Math.abs(x(n)-x(p))>1||b.walls.has(n)||b.closed&&n===b.fence)return -1;
  if(bot&&(n===west||n===east))return -1;
  return n
 }
 function path(b,start,end,bot=false,avoid=false){
  if(start===end)return [];
  const parent=new Map([[start,null]]),q=[start];
  const skip=avoid?new Set(b.run.q.stars.filter(([p,v])=>p!==end&&!taken(b,v)).map(a=>a[0])):null;
  for(let i=0;i<q.length&&!parent.has(end);i++){
   for(const d of dirs){
    const n=neighbor(b,q[i],d,bot);
    if(n<0||parent.has(n)||skip?.has(n))continue;
    parent.set(n,q[i]);q.push(n)
   }
  }
  const a=[];
  if(parent.has(end))for(let i=end;i!==start;i=parent.get(i))a.unshift(i);
  return a
 }
 function direct(b,d){
  if(b.stop||!dirs.includes(d))return;
  const a=b.lumi;
  b.started=true;b.destination=null;b.trail=[];b.queue=d;
  if(a.p!==a.to&&d===-a.d){
   [a.p,a.to]=[a.to,a.p];a.f=1-a.f;a.d=d;b.queue=0
  }
 }
 function send(b,p){
  if(b.stop||p<0||p>98||b.walls.has(p)||b.closed&&p===b.fence)return;
  b.queue=0;b.started=true;b.destination=p;
  if(b.lumi.p===b.lumi.to&&p===b.lumi.p){b.destination=null;b.lumi.d=0;return}
  plan(b)
 }
 function plan(b){
  b.trail=path(b,b.lumi.to,b.destination,false,true);
  if(!b.trail.length)b.trail=path(b,b.lumi.to,b.destination)
 }
 function boost(b){
  if(b.stop||b.cool>0)return;
  b.cool=[7,9,11][b.run.mode];b.shield=Math.max(b.shield,2.1);b.events.push(['boost'])
 }
 function pos(a){
  let dx=x(a.to)-x(a.p);
  if(Math.abs(dx)>1)dx=-Math.sign(dx);
  return [x(a.p)+dx*a.f,y(a.p)+(y(a.to)-y(a.p))*a.f]
 }
 function move(a,to){
  a.to=to;
  const d=to-a.p;
  a.d=Math.abs(d)===10?-Math.sign(d):d;
  if(Math.abs(a.d)===1)a.face=a.d
 }
 function advance(a,v){
  if(a.p===a.to)return false;
  a.f+=v;
  if(a.f<1)return false;
  a.p=a.to;a.f=0;return true
 }
 function visit(b){
  const p=b.lumi.p,r=b.run;
  if(p===west||p===east)b.shield=Math.max(1,b.shield);
  if(b.flowers.delete(p)){b.ice=4;b.events.push(['ice',p])}
  const target=b.destination===p;
  if(target){b.destination=null;b.lumi.d=0;b.trail=[]}
  const v=r.q.stars.find(a=>a[0]===p)?.[1];
  if(v!=null&&!done(b)&&!taken(b,v)&&b.destination==null){
   if(target&&r.mode===0)b.started=false;
   if(v===r.q.nums[r.next]){
    r.next++;b.shield=Math.max(b.shield,1.4);b.events.push(['correct',p])
   }else{
    r.errors++;b.blink=.5;b.events.push(['wrong',v])
   }
  }
  if(p===exit&&done(b)){b.stop='pass';b.events.push(['pass'])}
  else if(p===exit&&target)b.events.push(['locked'])
 }
 function chase(b,a,i){
  let target=b.lumi.to;
  if(i){
   const d=b.queue||b.lumi.d;
   for(let n=0;n<3;n++){
    const next=neighbor(b,target,d,true);if(next<0)break;
    target=next
   }
  }
  if(target===west)target++;if(target===east)target--;
  let next=path(b,a.p,target,true)[0];
  if(next==null)next=path(b,a.p,b.lumi.p,true)[0];
  if(next!=null)move(a,next)
 }
 function tick(b,dt){
  if(!b.started||b.stop)return;
  const a=b.lumi,mode=b.run.mode;
  b.time+=dt;
  for(const k of ['ice','shield','cool','blink'])b[k]=Math.max(0,b[k]-dt);
  if(b.fence>=0){
   const cycle=b.time%9;
   b.warning=cycle>5&&cycle<6.5;
   const closed=cycle>=6.5&&![a,...b.bots].some(o=>o.p===b.fence||o.to===b.fence);
   if(b.closed!==closed){b.closed=closed;if(b.destination!=null)plan(b)}
  }
  if(a.p===a.to){
   if(b.destination!=null){
    const n=b.trail.shift();
    if(n!=null)move(a,n);else{b.destination=null;a.d=0}
   }else{
    let n=neighbor(b,a.p,b.queue);
    if(n<0)n=neighbor(b,a.p,a.d);
    else b.queue=0;
    if(n>=0)move(a,n);else a.d=0
   }
  }
  if(advance(a,dt*[3.55,4,4.45][mode]))visit(b);
  if(b.stop)return;
  const [h,k]=pos(a);
  let hit=false;
  b.bots.forEach((e,i)=>{
   if(e.p===e.to)chase(b,e,i);
   advance(e,dt*([1.04,1.65,2.28][mode]+.055*b.run.stage)*(i?.91:1)*(b.ice>0?.24:1));
   const [u,v]=pos(e);
   if(Math.hypot(h-u,k-v)<.61)hit=true
  });
  if(hit&&b.shield<=0){b.stop='hit';b.events.push(['hit'])}
 }
 return {make,tick,send,direct,boost,done,step,current,taken,sign,names,rules,hearts,neighbor,path,pos,dirs,x,y,exit,home,west,east}
})();
