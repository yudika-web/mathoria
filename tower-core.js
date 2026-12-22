'use strict';
const CrystalCore=(()=>{
 const names=['Benteng Embun','Celah Salju','Bukit Senja'],lengths=[3,5,7];
 const types=['Panah','Es','Petir'],cost=[30,40,50];
 const enemies=['Jeli kilat','Jeli baja','Raja jeli','Anak jeli'];
 const maps=[
  {pads:[[310,246],[380,430],[102,184],[355,65],[614,240],[612,428],[710,610],[706,325],[900,476]],
   paths:[[[65,340],[198,340],[198,145],[494,145],[494,536],[808,536],[808,340],[930,340]]]},
  {pads:[[305,244],[305,440],[568,340],[94,172],[94,514],[555,132],[555,548],[820,136],[820,544]],
   paths:[-1,1].map(d=>[[65,340],[195,340],[195,340+d*210],[446,340+d*210],[446,340+d*104],[750,340+d*104],[750,340],[930,340]])},
  {pads:[[292,234],[292,446],[500,160],[500,520],[702,234],[702,446],[105,140],[105,540],[896,500],[896,180]],
   paths:[-1,1].map(d=>[[65,340],[190,340],[190,340+d*215],[361,340+d*215],[639,340-d*215],[807,340-d*215],[807,340],[930,340]])}
 ];
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 function route(points){
  const parts=points.slice(1).map((p,j)=>({a:points[j],b:p,d:dist(p,points[j])}));
  const len=parts.reduce((v,p)=>v+p.d,0);
  return {len,points,at(s){
   for(const {a,b,d} of parts){
    if(s<=d)return a.map((n,i)=>n+(b[i]-n)*Math.max(0,s/d));
    s-=d
   }
   return points.at(-1)
  }}
 }
 function specs(kind,lv=1){
  return {kind,lv,range:[200,190,205][kind]+(lv-1)*18,power:[[6,10,15],[3,6,10],[4,7,11]][kind][lv-1],
   delay:[.58,.6,.54][kind]-(lv-1)*.045,slow:kind===1?.3+(lv-1)*.1:0,
   price:lv===1?cost[kind]:lv===2?25+5*kind:40+5*kind}
 }
 function fresh(mode,level,trial=false){
  return {mode,level,trial,zone:0,wave:0,hp:5,cash:90,score:0,slots:{},q:null}
 }
 function trade(r,i,k,sell=false){
  if(!Number.isInteger(i)||!maps[r.zone].pads[i])return null;
  const old=r.slots[i];
  if(sell)return old?{cash:r.cash+old.paid,t:null}:null;
  if(old&&(old.lv===3||k!==old.kind)||!Number.isInteger(k)||k<0||k>2)return null;
  const t=specs(k,(old?.lv||0)+1);
  return {cash:r.cash-t.price,t:{kind:k,lv:t.lv,paid:(old?.paid||0)+t.price}}
 }
 function buy(r,i,k,sell=false){
  const p=trade(r,i,k,sell);if(!p||p.cash<0)return false;
  r.cash=p.cash;
  if(p.t)r.slots[i]=p.t;else delete r.slots[i];
  return true
 }
 const number=r=>[0,3,8][r.zone]+r.wave;
 function question(r){
  if(r.q)return r.q;
  const k=number(r)%4,L=r.level;
  const a=number(r)===0?6:rnd(3,[6,10,15][L]),b=number(r)===0?[4,8,13][L]:rnd(3,[6,10,18][L]),total=a*b;
  const make=(t,text,ans,hint,why,step=1)=>r.q={t,text,ans,hint,why,options:k===0?shuffled([ans-1,ans,ans+1,ans+2].map(String)):choices(ans,String,step),shot:k===0?a:0,miss:0,done:false};
  if(k===0)return make(3,`Perisai jeli punya ${total} poin. Tiap panah mengurangi ${a} poin. Berapa tembakan paling sedikit untuk memecahkannya?`,b,'Bagi poin perisai dengan kekuatan satu panah.',`${total} ÷ ${a} = ${b}. Jadi ${b} × ${a} = ${total} poin.`);
  if(k===1)return make(2,`Ada ${b} kelompok jeli. Setiap kelompok membawa ${a} kristal. Berapa kristal semuanya?`,total,'Kalikan banyak kelompok dengan isi tiap kelompok.',`${b} × ${a} = ${total} kristal.`,a);
  if(k===2){
   const pay=pick([30,40,50]),copies=L+1,stock=pay*copies+total;
   return make(1,`Kamu punya ${stock} kristal. Jika membeli ${copies} menara seharga ${pay} kristal per menara, berapa sisanya?`,total,'Cari biaya seluruh menara, lalu kurangi dari modal.',`${stock} − (${copies} × ${pay}) = ${total} kristal.`,pay)
  }
  const extra=L===0?0:rnd(1,a-1);
  return make(3,`Tersedia ${total+extra} panah untuk ${a} pemanah. Berapa panah paling banyak yang bisa diterima setiap pemanah jika dibagi sama rata?`,b,'Sisihkan sisa yang tidak cukup dibagikan.',`${b} × ${a} = ${total}. Tiap pemanah mendapat ${b} panah dan tersisa ${extra}.`)
 }
 function answer(q,x){
  if(q.done||!q.options.includes(String(x)))return;
  if(+x!==q.ans){q.miss++;return false}
  q.done=true;return true
 }
 function schedule(r){
  const w=r.wave,z=r.zone,n=[5,7,8][z]+w*2;
  const list=[],gap=[1.38,1.05,.91][z]-.05*w;
  for(let i=0;i<n;i++){
   const boss=z===2&&(i===n-1||w>=4&&i===Math.floor(n/2)||w===6&&i===3);
   const kind=boss?2:(z||w)&&i%3===1?1:0;
   list.push({kind,via:z?(i+w)%2:0,time:i*gap})
  }
  return list
 }
 function make(r){
  const map=maps[r.zone];
  const towers=Object.entries(r.slots).map(([id,t])=>({...specs(t.kind,t.lv),p:map.pads[id],cd:0}));
  return {map,towers,r,routes:map.paths.map(route),queue:schedule(r),t:0,units:[],events:[],stop:'',hp:r.hp,charges:r.q?.done&&!r.q.miss?2:1,kills:0,escaped:0}
 }
 function spawn(b,kind,via,s=0){
  const {zone:z,wave:w,mode}=b.r;
  const rate=[.78,.94,1.08][mode];
  const base=[17,19,32,10][kind]+z*3+w*[3,4,8,1][kind];
  const shield=kind===1?20+4*w:kind===2?42+5*w:0;
  const hp=Math.ceil(rate*base);
  const speed=([128,76,61,125][kind]+z*6+w*3)*[.86,.97,1.05][mode];
  const u={kind,via,s,p:b.routes[via].at(s),speed,hp,shield,max:kind===2?shield:hp+shield,slow:0,chill:0};
  b.units.push(u);return u
 }
 function hit(b,u,damage){
  if(u.hp<=0)return;
  const absorbed=Math.min(damage,u.shield),before=u.shield;
  u.shield-=absorbed;u.hp-=damage-absorbed;
  if(before&&!u.shield&&u.kind===2){
   u.hp=0;
   for(const offset of [-30,12])spawn(b,3,u.via,u.s+offset);
   b.events.push(['split',u.p]);return
  }
  if(u.hp<=0){b.kills++;b.events.push(['pop',u.p])}
 }
 function spell(b,p){
  if(b.stop||!b.charges)return false;
  const targets=b.units.filter(u=>u.hp>0&&dist(u.p,p)<165);
  if(!targets.length)return false;
  b.charges--;b.events.push(['spell',p]);
  for(const u of targets){hit(b,u,26);u.chill=2;u.slow=.65}
  return true
 }
 function tick(b,dt){
  if(b.stop)return;
  b.t+=dt;
  while(b.queue.length&&b.queue[0].time<=b.t){
   const {kind,via}=b.queue.shift();spawn(b,kind,via)
  }
  for(const u of b.units){
   if(u.hp<=0)continue;
   const path=b.routes[u.via];
   u.chill=Math.max(0,u.chill-dt);
   u.s+=dt*u.speed*(u.chill?1-u.slow:1);u.p=path.at(u.s);
   if(u.s>=path.len){
    u.hp=0;b.escaped++;b.hp=Math.max(0,b.hp-(u.kind===2?2:1));b.events.push(['leak',u.p]);
    if(!b.hp){b.stop='loss';return}
   }
  }
  for(const t of b.towers){
   t.cd-=dt;if(t.cd>0)continue;
   const pool=b.units.filter(u=>u.hp>0&&dist(t.p,u.p)<=t.range).sort((a,c)=>c.s-a.s);
   if(!pool.length)continue;
   const first=pool[0],targets=t.kind===2?pool.filter(u=>dist(u.p,first.p)<165).slice(0,3):[first];
   t.cd=t.delay;
   let p=t.p;
   for(const u of targets){
    b.events.push(['shot',p,u.p,t.kind]);p=u.p;
    hit(b,u,t.power);
    if(t.slow&&(!u.chill||u.slow<=t.slow)){u.chill=2;u.slow=t.slow}
   }
  }
  b.units=b.units.filter(u=>u.hp>0);
  if(!b.units.length&&!b.queue.length)b.stop='win'
 }
 function advance(r,b){
  if(b.stop!=='win'||b.claimed||b.r!==r||!r.q?.done)return null;
  b.claimed=true;
  const perfect=!r.q.miss,topic=r.q.t,zoneDone=r.wave+1===lengths[r.zone];
  if(perfect)r.score++;
  r.q=null;r.wave++;r.hp=b.hp;
  if(zoneDone){r.zone++;r.wave=0;r.hp=5;r.cash=90;r.slots={}}
  else r.cash+=40;
  return {perfect,topic,zoneDone,finished:r.zone===3||r.trial}
 }
 return {types,names,enemies,lengths,maps,cost,dist,specs,fresh,trade,buy,number,question,answer,schedule,make,spell,tick,advance}
})();
