'use strict';
const JumpCore=(()=>{
 const zones=['Padang Awan','Puncak Salju','Langit Kristal'];
 const kinds=['Kelipatan','Faktor','Faktorisasi prima'],hearts=[5,4,3];
 const fresh=(mode,level,kind=3,trial=false)=>({mode,level,kind,trial,stage:0,hp:hearts[mode],q:null,score:0,post:0,review:[]});
 function primeFactors(n){
  const result=[];
  for(let d=2;d<=n;d++)while(n%d===0){result.push(d);n/=d}
  return result
 }
 function mission(r){
  const zone=Math.floor(r.stage/3),kind=r.kind===3?zone:r.kind,l=r.level;
  let goal,good;
  if(r.trial){goal=4;good=[8,12,16]}
  else if(kind===0){
   goal=rnd([2,5,9][l],[5,9,15][l]);
   good=shuffled(Array.from({length:[6,9,12][l]},(_,j)=>goal*(j+2))).slice(0,3+(r.stage%3===2?1:0))
  }else{
   const options=kind===1?[[12,16,18,20,24],[28,30,36,40,42,48],[54,60,72,84,90,96]]:
    [[8,12,18,20,24],[28,30,36,40,42,45],[60,72,84,90,100,120]];
   goal=pick(options[l]);
   good=kind===2?primeFactors(goal):shuffled(Array.from({length:goal-2},(_,i)=>i+2).filter(n=>goal%n===0)).slice(0,r.stage%3===2?4:3)
  }
  const pool=shuffled(Array.from({length:kind===0?Math.max(...good)+4:Math.min(goal,32)},(_,j)=>j+2)
   .filter(n=>kind===0?n%goal:kind===1?goal%n:primeFactors(n).length!==1||goal%n));
  const answers=r.trial?good:shuffled(good);
  const pairs=answers.map((n,i)=>{
   const wrong=r.trial?[10,15,18][i]:pool[i];
   const values=(r.trial?i===1:rnd(0,1))?[wrong,n]:[n,wrong];
   return values.map((value,j)=>({id:2*i+j,value,ok:value===n}))
  });
  return {goal,kind,pairs,taken:[],mistakes:[]}
 }
 const done=q=>q.taken.length===q.pairs.length;
 const picked=(q,i)=>q.taken.some(id=>Math.floor(id/2)===i);
 const values=q=>q.taken.map(id=>q.pairs[Math.floor(id/2)][id%2].value);
 const title=q=>kinds[q.kind]+' '+q.goal;
 function reason(q,n){
  if(q.kind===0)return n+' ÷ '+q.goal+' bersisa '+n%q.goal+'. Cari yang habis dibagi '+q.goal+'.';
  const f=primeFactors(n);
  if(q.kind===2&&f.length>1)return n+' = '+f.join(' × ')+'. Jadi '+n+' bukan bilangan prima.';
  return q.goal+' ÷ '+n+' bersisa '+q.goal%n+'. Jadi '+n+' bukan faktor '+q.goal+'.'
 }
 function hint(q){
  if(q.kind===0)return 'Pilih bilangan yang habis dibagi '+q.goal+'.';
  if(q.kind===1)return 'Pilih bilangan yang bisa membagi '+q.goal+' tanpa sisa.';
  return 'Pilih faktor prima hingga hasil kalinya '+q.goal+'. Bilangan prima hanya punya dua faktor, yaitu 1 dan dirinya sendiri.'
 }
 function make(r){
  const q=r.q??=mission(r),zone=Math.floor(r.stage/3);
  const b={r,q,zone,tiles:[],sites:[],bugs:[],birds:[],time:0,events:[],stop:'',started:false,buffer:0};
  const tile=(x,y,w,kind='land')=>{
   const s={x,y,w,kind,base:x,crack:0,absent:0};b.tiles.push(s);return s
  };
  let x=0;
  q.pairs.forEach((pair,i)=>{
   const y=410+(i===0?0:[-20,0,18][(i+r.stage)%3]);
   const land=tile(x,y,390),cx=x+210,upper=tile(cx-78,y-126,156,'upper');
   const site={x:cx,land,upper,i};land.site=upper.site=i;b.sites.push(site);
   x+=land.w;
   const wide=r.stage>=1&&(i+r.stage)%2===1;
   const gap=r.trial?68:82+10*(r.stage%3);
   if(wide){
    x+=gap;
    const kind=r.stage>=3&&(r.stage+i)%3!==1?'move':'fragile';
    tile(x,y-18,212,kind);x+=212
   }
   if(i===0||r.stage>=2&&i%2===0){
    x+=gap;
    const island=tile(x,406,350);
    b.bugs.push({land:island,x:x+155,y:island.y,dir:1,dead:false});
    x+=island.w
   }
   if(r.stage>=3&&i>0&&(i+zone)%2===0)b.birds.push({site,phase:i*.87});
   x+=gap
  });
  b.bank=tile(x,405,260,'bank');x+=260;
  b.bridgeX=x;
  q.pairs.forEach((_,i)=>{const s=tile(x+i*360/q.pairs.length,405,360/q.pairs.length,'bridge');s.order=i});
  b.end=tile(x+360,405,340,'end');b.flag=b.end.x+205;b.width=b.end.x+b.end.w;
  r.post=Math.max(0,Math.min(r.post,b.sites.length-1));spawn(b,r.post);
  return b
 }
 function spawn(b,index){
  const land=b.sites[index].land;
  b.a={x:land.x+68,y:land.y,vx:0,vy:0,ground:land,grace:.11,face:1,immune:2,cut:false};
  b.buffer=0;b.started=false
 }
 function jump(b){if(!b.stop){b.buffer=.145;b.started=true}}
 function drop(b){
  const a=b.a;
  if(a.ground?.kind==='upper'){a.y+=6;a.vy=60;a.ground=null;a.grace=0;b.started=true}
 }
 function target(b){
  const a=b.a,g=a.ground;
  if(g?.site==null||picked(b.q,g.site))return null;
  const s=b.sites[g.site];
  return Math.abs(a.x-s.x)<=90?b.q.pairs[g.site][Number(g===s.upper)]:null
 }
 function take(b){
  if(b.stop)return;
  const q=b.q,o=target(b);
  if(!o){b.events.push(['note','Berdiri di dekat batu pada pijakan yang sama.']);return}
  if(!o.ok){
   const why=reason(q,o.value);
   if(!q.mistakes.some(m=>m.id===o.id))q.mistakes.push({id:o.id,n:o.value,why});
   b.events.push(['wrong',why]);return
  }
  q.taken.push(o.id);
  const proof=q.kind===0?o.value+' = '+q.goal+' × '+o.value/q.goal:q.kind===1?q.goal+' ÷ '+o.value+' = '+q.goal/o.value:values(q).join(' × ')+' = '+values(q).reduce((a,n)=>a*n,1);
  b.events.push(['right',proof,b.a.x,b.a.y-46])
 }
 function back(b){
  if(b.stop||done(b.q))return;
  const i=b.sites.findIndex(s=>!picked(b.q,s.i));
  b.r.post=i;spawn(b,i);b.events.push(['return',i])
 }
 function damage(b,why){
  const r=b.r;r.hp--;
  if(r.hp<=0)b.stop='loss';else spawn(b,r.post);
  b.events.push(['hit',why])
 }
 const solid=(b,s)=>!s.absent&&(s.kind!=='bridge'||s.order<b.q.taken.length);
 function wind(b){
  if(b.r.stage<6)return 0;
  const i=b.tiles.find(s=>s.kind==='move'&&Math.abs(b.a.x-s.base-75)<212);
  return i?((b.r.stage%2?-1:1)*32):0
 }
 function tick(b,dt,dir,held){
  if(b.stop)return;
  if(dir)b.started=true;
  if(!b.started)return;
  const a=b.a,r=b.r,q=b.q;
  b.time+=dt;a.immune=Math.max(0,a.immune-dt);
  for(const s of b.tiles){
   if(s.kind==='move'){
    const last=s.x;s.x=s.base+Math.sin(b.time*1.75+s.base)*30;
    if(a.ground===s)a.x+=s.x-last
   }
   if(s.absent)s.absent=Math.max(0,s.absent-dt);
   if(s.crack>0&&(s.crack-=dt)<=0){
    s.absent=1.5;s.crack=0;if(a.ground===s)a.ground=null
   }
  }
  if(a.ground)a.grace=.11;else a.grace=Math.max(0,a.grace-dt);
  if(!r.mode&&dir>0&&a.ground?.kind==='upper'&&a.x>=a.ground.x+113&&!b.buffer)drop(b);
  const floor=a.ground;
  if(!r.mode&&dir>0&&floor&&['land','fragile','move'].includes(floor.kind)&&a.x>=floor.x+floor.w-34&&!b.buffer){
   b.buffer=.12;a.assisted=true
  }
  if(b.buffer>0&&a.grace>0){
   a.vy=-732;a.ground=null;a.grace=0;b.buffer=0;a.cut=false;b.events.push(['jump'])
  }
  b.buffer=Math.max(0,b.buffer-dt);
  if(!held&&!a.assisted&&a.vy< -345&&!a.cut){a.vy=-345;a.cut=true}
  const change=(a.ground?2750:1810)*dt;
  a.vx+=Math.max(-change,Math.min(change,dir*302-a.vx));
  if(dir)a.face=dir;
  a.x=Math.min(b.width-16,Math.max(16,a.x+(a.vx+(a.ground?0:wind(b)))*dt));
  if(!done(q))a.x=Math.min(a.x,b.bridgeX+360*q.taken.length/q.pairs.length-18);
  const old=a.y;
  a.vy=Math.min(920,a.vy+1700*dt);a.y+=a.vy*dt;a.ground=null;
  for(const s of b.tiles){
   if(!solid(b,s)||a.x<s.x-10||a.x>s.x+s.w+10||old>s.y+.01||a.y<s.y||a.vy<0)continue;
   if(a.assisted)a.landed=.15;
   a.y=s.y;a.vy=0;a.ground=s;a.assisted=false;
   if(s.kind==='fragile'&&!s.crack)s.crack=1.18;
   if(s.site!=null&&r.post!==s.site){r.post=s.site;b.events.push(['post',s.site])}
  }
  a.landed=Math.max(0,(a.landed||0)-dt);
  if(a.y>598){damage(b,'Jatuh ke celah');return}
  for(const u of b.bugs){
   if(u.dead)continue;
   const k=b.time*(1.18+.06*r.stage)+u.y;
   u.x=u.land.x+(r.mode?135:116)+(r.mode?56:37)*Math.sin(k);u.dir=Math.sign(Math.cos(k));
   if(Math.abs(u.x-a.x)<38&&a.y>u.y-41&&a.y<u.y+47){
    if(a.landed||(a.vy>0&&(!r.mode||old<=u.y-34))){u.dead=true;a.vy=-345;a.cut=true;a.ground=null;b.events.push(['stomp',u.x,u.y])}
    else if(!a.immune){damage(b,'Tersentuh kumbang');return}
   }
  }
  for(const u of b.birds){
   const s=u.site,p=(b.time+u.phase)%5.6;
   u.x=s.x+175-123*(p-1.15);u.y=s.upper.y-38+9*Math.sin(p*4);u.visible=p>=1.15&&p<4;
   u.warn=p<1.15;
   if(u.visible&&!a.immune&&!a.assisted&&Math.abs(u.x-a.x)<41&&Math.abs(u.y-(a.y-25))<35){damage(b,'Tersentuh burung');return}
  }
  if(done(q)&&Math.abs(a.x-b.flag)<43&&a.y>=b.end.y-133&&a.y<=b.end.y+5){
   b.stop='win';b.events.push(['win'])
  }
 }
 function advance(b){
  const {r,q}=b;if(b.stop!=='win'||b.claimed||!done(q))return null;
  b.claimed=true;
  const perfect=!q.mistakes.length;
  if(perfect)r.score++;
  else r.review.push({stage:r.stage,title:title(q),why:q.mistakes.map(m=>m.why)});
  r.stage++;r.post=0;r.q=null;
  if(r.stage%3===0)r.hp=hearts[r.mode];
  return {perfect,finished:r.trial||r.stage===9,topic:q.kind===0?2:3}
 }
 return {zones,kinds,hearts,fresh,make,done,values,picked,title,hint,reason,primeFactors,solid,wind,tick,jump,drop,take,target,back,advance}
})();
