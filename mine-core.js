'use strict';
const MineCore=(()=>{
 const names=['Gua Madu','Danau Safir','Jantung Lava'];
 const ops=['+','−','×'],col=p=>p%11,row=p=>Math.floor(p/11);
 const layouts=[
  [[1,9],[3,8],[1,6]],[[2,7],[1,5,9],[3,8]],[[1,6,9],[2,8],[1,5,9]],
  [[2,8],[1,6],[3,9]],[[1,5,9],[3,8],[1,7]],[[3,9],[1,5,8],[2,6]],
  [[1,7],[2,6,9],[1,8]],[[3,8],[1,6],[2,5,9]],[[2,6,9],[1,8],[3,7]]
 ];
 const ropes=[[4,5],[14,15],[25,26],[4,5,14,15],[17,18,26,27],[5,6,25,26],[4,5,14,15,26,27],[5,6,15,28,29],[3,4,15,16,26,27]];
 const calc=(t,a,b)=>t===0?a+b:t===1?Math.abs(a-b):a*b;
 function task(stage,topic,level){
  const t=topic===3?Math.floor(stage/3):topic;
  const max=t===2?[5,9,12][level]:t===1?[20,50,100][level]:[10,25,50][level];
  const vals=shuffled(Array.from({length:max},(_,i)=>i+1)),target=calc(t,vals[0],vals[1]);
  const list=vals.slice(0,2);
  for(let v of vals.slice(2)){
   if(!list.some(x=>calc(t,x,v)===target))list.push(v);
   if(list.length===(stage<3?4:5))break
  }
  // Very small ranges can have multiple pairs. Any mathematically valid pair counts.
  for(let v of vals)if(list.length<4&&!list.includes(v))list.push(v);
  return {t,target,values:shuffled(list)}
 }
 const actor=p=>({p,to:p,f:0,face:1,stun:0});
 function make(run){
  const s=run.stage,z=Math.floor(s/3),q=run.q,side=s%2;
  const hero=actor(side?43:33),lift=side?0:10,ladders=layouts[s],rope=new Set(ropes[s]);
  const anchors=[];
  for(const p of [side?36:40,side?29:24,side?12:20,side?9:1,side?17:28]){
   const y=row(p);
   const candidates=Array.from({length:11},(_,i)=>y*11+i).filter(v=>!rope.has(v)&&v!==lift&&!anchors.includes(v)&&v!==hero.p);
   const cost=v=>Math.abs(v-p)+(ladders[y]?.includes(col(v))||ladders[y-1]?.includes(col(v))?4:0);
   anchors.push(candidates.sort((a,b)=>cost(a)-cost(b))[0])
  }
  const gems=q.values.map((v,i)=>({v,p:anchors[i]}));
  const b={s,z,q,mode:run.mode,hero,lift,ladders,rope,gems,bag:[],bots:[actor(side?20:11)],
   time:0,holes:new Map(),route:[],immune:1.8,shield:0,cool:0,swing:0,events:[],cart:null,started:false,stop:'',skip:-1};
  if(s>=5)b.bots.push(actor(side?22:32));
  if(s>=3)b.cart={p:s%3+1,x:-2,dir:side?-1:1,wait:5,warning:false};
  return b
 }
 function neighbors(b,p,bot=false){
  const x=col(p),y=row(p),a=[];
  if(b.holes.has(p)&&!bot)return [p+11];
  if(x>0)a.push(p-1);if(x<10)a.push(p+1);
  if(b.ladders[y-1]?.includes(x))a.push(p-11);
  if(b.ladders[y]?.includes(x)||(!bot&&b.rope.has(p)))a.push(p+11);
  return a
 }
 function route(b,start,end,bot=false){
  const prev=new Map([[start,null]]),queue=[start],result=[];
  for(let i=0;i<queue.length&&!prev.has(end);i++){
   for(let v of neighbors(b,queue[i],bot))if(!prev.has(v)){prev.set(v,queue[i]);queue.push(v)}
  }
  if(!prev.has(end))return [];
  for(let p=end;p!==start;p=prev.get(p))result.unshift(p);
  return result
 }
 const pos=a=>[col(a.p)+(col(a.to)-col(a.p))*a.f,row(a.p)+(row(a.to)-row(a.p))*a.f];
 function send(b,end){
  if(b.stop||end<0||end>43)return;
  b.route=route(b,b.hero.to,end);b.started=true
 }
 function dig(b,d){
  const a=b.hero,p=a.p+d,x=col(p),y=row(p);
  if(b.stop||b.cool>0)return;
  if(row(a.p)!==y||y<0||y>=3||b.ladders[y].includes(x)||b.ladders[y-1]?.includes(x)||b.rope.has(p)||b.rope.has(a.p)||p===b.lift||b.holes.has(p)||b.gems.some(g=>g.p===p)){
   b.events.push(['msg','Gali tanah cokelat di sampingmu.']);return
  }
  b.started=true;b.holes.set(p,4.2);b.cool=.55;b.swing=.3;a.face=d;
  b.events.push(['dig',p])
 }
 function release(b,i){
  if(i<0||i>=b.bag.length)return;
  const k=b.bag.splice(i,1)[0];b.skip=b.gems[k].p;b.events.push(['return',b.gems[k].v])
 }
 function values(b){
  const a=b.bag.map(k=>b.gems[k].v);
  return b.q.t===1?a.sort((x,y)=>y-x):a
 }
 function visit(b){
  if(b.stop)return;
  const p=b.hero.p;
  if(p!==b.skip)b.skip=-1;
  const k=b.gems.findIndex(g=>g.p===p);
  if(!b.route.length&&k>=0&&p!==b.skip&&!b.bag.includes(k)){
   if(b.bag.length<2){b.bag.push(k);b.immune=Math.max(b.immune,[1.8,1.2,.8][b.mode]);b.events.push(['take',p])}
   else b.events.push(['msg','Tas penuh. Ketuk angka di atas untuk mengembalikannya.'])
  }
  if(p!==b.lift||b.route.length)return;
  if(b.bag.length<2){b.events.push(['msg','Lift butuh dua kristal.']);return}
  const result=calc(b.q.t,...values(b));
  b.stop=result===b.q.target?'pass':'wrong';b.events.push([b.stop,result])
 }
 function step(a,n){
  if(a.to===a.p)return false;
  a.f+=n;
  if(a.f<1)return false;
  a.p=a.to;a.f=0;return true
 }
 function start(a,to){
  a.to=to;if(col(to)!==col(a.p))a.face=Math.sign(to-a.p)
 }
 function protect(b){
  if(b.stop||b.shield>0)return;
  b.immune=Math.max(2.5,b.immune);
  b.shield=[6,8,10][b.mode];b.events.push(['shield'])
 }
 function tick(b,dt,dir=0){
  if(b.stop)return;
  if(dir){b.started=true;b.route=[]}
  if(!b.started)return;
  b.time+=dt;b.immune-=dt;b.shield-=dt;b.cool-=dt;b.swing-=dt;
  for(let [p,t] of b.holes){
   if(t<=dt){b.holes.delete(p);b.events.push(['close',p])}
   else b.holes.set(p,t-dt)
  }
  const a=b.hero;
  if(a.p===a.to){
   const options=neighbors(b,a.p),fall=b.holes.has(a.p);
   const dest=fall?a.p+11:dir?a.p+dir:b.route.shift();
   if(options.includes(dest)){
    start(a,dest);
    if(fall)b.route=[];
    if(dir&&!fall)b.events.push(['step'])
   }else if(dest!=null){b.route=[];if(dir)b.events.push(['step'])}
  }
  if(step(a,dt*(Math.abs(a.to-a.p)===1?5.1:3.1)))visit(b);
  if(b.stop)return;
  const [x,y]=pos(a);
  let hit=false;
  b.bots.forEach((r,i)=>{
   if(r.stun>0){
    r.stun-=dt;
    if(r.stun<=0)b.holes.delete(r.p);
    return
   }
   if(r.p===r.to){
    if(b.holes.has(r.p)){
     r.stun=3;b.holes.set(r.p,3.1);b.events.push(['trap',r.p]);return
    }
    const ahead=a.to+a.face;
    const goal=i&&row(ahead)===row(a.to)&&Math.abs(r.p-a.to)>2?ahead:a.to;
    const next=route(b,r.p,goal,true)[0];
    if(next!=null)start(r,next)
   }
   const vertical=Math.abs(r.to-r.p)===11;
   step(r,dt*([1.12,1.73,2.35][b.mode]+.075*b.s)*(vertical?.58:1));
   const [u,v]=pos(r);
   if(Math.abs(u-x)<.62&&Math.abs(v-y)<.31&&!b.holes.has(r.p))hit=true
  });
  const cart=b.cart;
  if(cart){
   if(cart.wait>0){
    cart.wait-=dt;cart.warning=cart.wait<1.8;
    if(cart.wait<=0){cart.x=cart.dir===1?-1:11;cart.warning=false;b.events.push(['cart'])}
   }else{
    cart.x+=cart.dir*dt*(3+b.mode*.65);
    if(Math.abs(cart.x-x)<.68&&Math.abs(cart.p-y)<.26)hit=true;
    if(cart.x>11||cart.x< -1){cart.wait=5;cart.dir*=-1;cart.p=cart.p%3+1}
   }
  }
  if(b.immune<=0&&hit){b.stop='hit';b.events.push(['hit'])}
 }
 return {make,task,names,ops,protect,values,calc,visit,release,dig,tick,route,send,pos,row,col,actor}
})();
