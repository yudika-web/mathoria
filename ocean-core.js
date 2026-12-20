'use strict';
// Positions use fractions of the water column, independent of screen orientation.
class FishingTrip {
 static zones=['Teluk Karang','Hutan Lamun','Fjord Senja','Laut Bintang'];
 static tiers=['Biasa','Langka','Epik','Legendaris'];
 static names=['Badut Jingga','Kepe Mentari','Koi Pelangi','Raja Terumbu','Daun Giok','Buntal Limau','Sirip Zamrud','Naga Lamun','Perak Salju','Kepe Aurora','Koi Kristal','Mahkota Es','Neon Biru','Buntal Bulan','Pari Senja','Raja Bintang',
 'Tang Safir','Singa Karang','Kuda Laut','Unikorn Laut','Kotak Lumut','Belut Pita','Terbang Giok','Mandarin Raja',
 'Tuna Perak','Pedang Laut','Mata Rubi','Layar Aurora','Lentera Malam','Bulan Totol','Cakram Pelangi','Phoenix Laut'];
 // The first 16 IDs are permanent so existing tanks and saves keep their fish.
 static species(zone){return [0,1,2,3,16,17,18,19].map(n=>n+zone*4)}
 static inventory(old=[]){return this.names.map((_,i)=>old[i]||0)}
 static styles=['Lincah','Berliku','Penyelam','Petarung'];
 static style(id){return (id%4+Math.floor(id/4))%4}
 static zone(i){return [0,0,0,1,1,2,2,3,3,3][i]}
 static clamp(x,a=0,b=1){return Math.min(b,Math.max(a,x))}
 constructor(i,mode,q,inventory,notify=()=>{},random=Math.random){
  this.index=i;this.mode=mode;this.q=q;this.notify=notify;this.zone=FishingTrip.zone(i);
  this.t=0;this.boat=.5;this.velocity=0;this.hook=.5;this.depth=.046;this.aim=null;this.destination=null;
  this.tension=.22;this.struggle=0;this.started=false;this.state='free';this.catch=null;this.current=0;
  this.safe=0;this.stun=0;this.escape=0;this.direction=0;
  this.hasJelly=i>=1||mode>0;
  this.shockLimit=[4.5,3.5,2.8][mode];
  this.surge=0;this.nextSurge=0;this.pullStyle=0;this.charge=0;this.cooldown=0;
  this.wrap=0;this.result=null;this.rescue=0;
  this.jelly={x:.28,y:.445};this.octopus={x:.77,y:.74};this.shark={x:-.16,y:.5,phase:'patrol',time:0,dir:1};
  this.rocks=[{x:.20,y:.90,r:.068},{x:.83,y:.88,r:.075}];
  this.flow=(this.zone?1:0)+mode*.35;
  this.edge=.113;this.width=.056;this.height=.051;
  const species=FishingTrip.species(this.zone);
  const pool=[];
  for(let j=0;j<species.length;j++){
   let n=[8,5,3,1][j%4]*(inventory[species[j]]?1:6);
   for(let k=0;k<n;k++)pool.push(species[j])
  }
  const prize=i===9?(inventory[15]&&(!inventory[31]||random()<.5)?31:15):pool[Math.floor(random()*pool.length)];
  const rest=species.filter(x=>x!==prize);
  let xs=[.24,.71,.38,.79];
  this.fish=q.opts.map((answer,k)=>{
   const home=[.182,.38,.59,.777][k],sp=answer===q.answer?prize:rest.splice(Math.floor(random()*rest.length),1)[0];
   const style=FishingTrip.style(sp);
   return {answer,sp,style,x:xs[k]+(random()-.5)*.09,y:home,home,dir:k%2?-1:1,speed:(.067+random()*.035)*[.8,1.13,1.43][mode],
     seed:random()*6.28,removed:false,scare:0}
  })
 }
 aimAt(f){
  if(this.state!=='free'||this.stun>0||this.wrap||f.removed)return;
  this.destination=null;this.aim=f;this.notify('aim',f)
 }
 steer(x){if(this.state==='free'&&!this.stun&&!this.wrap){this.aim=null;this.destination=FishingTrip.clamp(x,.055,.945)}}
 cancel(){this.aim=null;this.destination=null}
 wiggle(){
  if(this.wrap>0){this.wrap-=1;this.notify('wiggle',this.wrap);
   if(!this.wrap){this.safe=2.4;this.octopus.x=.96;this.notify('clear')}
  }
 }
 release(reason){
  if(this.state==='done')return;
  this.cancel();this.stun=this.charge=this.surge=0;this.catch=null;this.wrap=0;this.tension=.22;this.started=false;this.safe=3;this.struggle=0;
  this.state='recover';this.shark.phase='patrol';this.shark.time=9;
  this.notify('loss',reason)
 }
 bite(f){
  this.cancel();
  if(f.answer!==this.q.answer){
   f.removed=true;this.state='recover';this.notify('wrong',f);return
  }
  this.catch=f;this.state='reel';this.struggle=0;this.started=false;this.safe=1.1;this.tension=.24;
  this.pullStyle=f.style;
  this.surge=0;this.nextSurge=this.index===0&&!this.mode?Infinity:[1.6,1.4,1.25,1.05][f.style]-.1*this.mode;
  this.depth=f.y;this.hook=f.x;this.notify('bite',f)
 }
 moveFish(dt){
  for(let f of this.fish){
   if(f===this.catch||f.removed)continue;
   let dx=this.hook-f.x,dy=this.depth-f.y;
   const near=this.state==='free'&&Math.abs(dx)<.145&&Math.abs(dy)<.12;
   let target=this.aim===f;
   if(near&&!target&&this.aim&&f.scare<=0){f.scare=.55;f.dir=dx>0?-1:1}
   f.scare=Math.max(0,f.scare-dt);
   const phase=this.t*(f.style===0?3.6:1.8)+f.seed;
   const v=f.speed*(1+(f.style===0?.57:.2)*Math.sin(phase))*(f.scare>0?2.4:target?.67:1);
   f.x+=v*dt*f.dir;
   if(f.x>1-this.edge||f.x<this.edge){f.dir=f.x<.5?1:-1;f.x=FishingTrip.clamp(f.x,this.edge,1-this.edge)}
   f.y=f.home+[.018,.039,.031,.023][f.style]*Math.sin(phase);
   if(near&&(target||!this.aim)&&!f.scare&&this.stun<=0){
    f.x+=dx*dt*2.7;f.y+=dy*.21;
    if(Math.abs(f.x-this.hook)<this.width&&Math.abs(f.y-this.depth)<this.height){this.bite(f);return}
   }
  }
 }
 // A charged jelly can hit the line as well as the hook. Steering is the only escape.
 electrify(){
  this.cancel();this.velocity=0;this.escape=0;this.stun=this.shockLimit;this.charge=0;
  this.direction=this.boat<.32?1:this.boat>.68?-1:this.hook>=this.jelly.x?1:-1;
  this.shark.phase='patrol';this.shark.time=3;
  this.notify('shock',this.direction)
 }
 escapeShock(dt,keys){
  const h=Number(!!keys.right)-Number(!!keys.left);
  this.stun-=dt;
  if(h===this.direction){
   this.escape+=dt/[.42,.53,.64][this.mode];
   this.boat=FishingTrip.clamp(this.boat+h*dt*.39,.055,.945);
   this.hook=FishingTrip.clamp(this.hook+h*dt*.36,.04,.96)
  }else this.escape=Math.max(0,this.escape-dt*.28);
  if(this.catch){this.catch.x=this.hook;this.catch.y=this.depth}
  if(this.escape>=1){
   this.stun=0;this.cooldown=9;this.safe=1.6;this.escape=0;
   if(this.catch){this.tension=.38;this.started=false;this.surge=0;this.nextSurge=this.struggle+1.5}
   else {this.depth=.046;this.state='free'}
   this.notify('escape',!!this.catch)
  }else if(this.stun<=0)this.release('Sengatan ubur-ubur membuat umpan lepas. Tahan tombol arah yang menyala sampai bebas.')
 }
 hazards(dt){
  const s=this.shark,j=this.jelly,o=this.octopus;
  const close=(a,rx,ry)=>Math.hypot((a.x-this.hook)/rx,(a.y-this.depth)/ry)<1;
  this.cooldown=Math.max(0,this.cooldown-dt);
  const hunting=this.hasJelly&&!this.cooldown&&this.depth>.14&&!this.safe&&!this.wrap&&(this.started||!this.catch)&&this.state!=='recover';
  const patrol=.5+.36*Math.sin(this.t*.83+2.3);
  const chase=hunting&&Math.abs(j.x-this.hook)<.29;
  j.x+=FishingTrip.clamp((chase?this.hook:patrol)-j.x,-1*dt*(.18+.033*this.mode),dt*(.18+.033*this.mode));
  j.y=.471+.091*Math.cos(this.t*1.09);
  this.charge=hunting&&this.depth>j.y-.105&&Math.abs(j.x-this.hook)<.14?Math.min(1,this.charge+dt*2):0;
  o.x=.5+.36*Math.cos(this.t*.53);o.y=.712+.072*Math.sin(this.t*1.22);
  const active=this.index>=6||this.mode===2&&this.index>=3;
  if(active){
   if(s.phase==='patrol'){
    s.x+=s.dir*.12*dt;s.y=.60+.14*Math.sin(this.t*.87);
    if(s.x>1.14||s.x<-.18)s.dir*=-1;
    if(this.catch&&this.started&&this.safe<=0&&this.depth>.3&&s.time<=0){
     s.phase='warn';s.dir=this.hook>.5?-1:1;s.x=s.dir===1?-.045:1.045;
     s.y=this.depth;s.time=[2.45,2.1,1.75][this.mode];this.notify('warn')
    }
   }else if(s.phase==='warn'){
    if(s.time<=0){s.phase='rush';s.time=1.9}
   }else{
    s.x+=s.dir*.76*dt;
    if(s.time<=0){s.phase='patrol';s.time=5;s.dir*=-1}
   }
   s.time-=dt
  }
  if(this.wrap||this.safe>0||this.state==='recover'||this.stun>0||this.depth<.12||(this.catch&&!this.started))return;
  if(this.catch&&this.started&&s.phase==='rush'&&close(s,.077,.062)){this.release('Hiu menyambar tangkapan. Gulung atau ulur untuk menghindari jalur merah.');return}
  if(hunting&&(close(j,.078,.089)||this.charge>=1&&Math.abs(j.x-this.hook)<.082)){
   this.electrify();return
  }
  if(this.index>=4&&close(o,.062,.067)&&!this.wrap){
   this.wrap=3;this.rescue=7;this.notify('wrap');return
  }
  if(this.depth>.81&&this.rocks.some(a=>close(a,a.r,.046)))this.release('Kail tersangkut karang. Angkat sebelum mencapai dasar.')
 }
 step(dt,keys={}){
  if(this.state==='done')return;
  this.t+=dt;this.safe=Math.max(0,this.safe-dt);if(this.stun>0){this.escapeShock(dt,keys);return}
  const cl=FishingTrip.clamp;
  if(this.wrap){
   this.rescue-=dt;
   if(this.rescue<=0)this.release('Gurita merebut umpan. Ketuk Gulung tiga kali untuk melepaskan lilitan.');
   return
  }
  let h=(keys.right?1:0)-(keys.left?1:0),v=(keys.down?1:0)-(keys.up?1:0);
  if(h||v)this.cancel();
  let target=this.aim?this.aim.x+this.aim.dir*this.aim.speed*.16:this.destination;
  if(target!=null){
   h=cl((target-this.boat)*9,-1,1);
   if(this.destination!=null&&Math.abs(target-this.boat)<.007)this.destination=null
  }
  this.velocity+=(h*.55-this.velocity)*Math.min(1,dt*10);
  this.boat=cl(this.boat+this.velocity*dt,.055,.945);
  this.current=this.flow*(.036*Math.sin(this.t*.95)+.029*Math.cos(this.t*.45+this.index));
  let drag=this.current*this.depth;
  if(this.aim)drag*=.36;
  if(this.catch&&this.started)drag+=.052*Math.sin(this.t*3)*this.depth;
  this.hook+=((this.boat+drag)-this.hook)*Math.min(1,dt*(7-this.depth*3.5));
  this.hook=cl(this.hook,.038,.962);
  if(this.state==='recover'){
   this.depth=Math.max(.046,this.depth-dt*1.36);
   if(this.depth<=.046)this.state='free'
  }else if(!this.stun&&!this.wrap){
   if(this.state==='free'){
    if(this.aim){
     const delta=this.aim.y-this.depth;
     v=Math.abs(this.hook-this.aim.x)<.16||delta<0?cl(delta*8,-1,1):0
    }
    this.depth=cl(this.depth+v*.51*dt,.046,.935)
   }else if(this.state==='reel'){
    if(keys.up){if(!this.started)this.safe=Math.max(.42,this.safe);this.started=true}
    if(this.started){
     this.struggle+=dt;
     if(this.struggle>=this.nextSurge){
      this.surge=.66;this.nextSurge+=this.pullStyle===3?2.8:3.5;
      this.notify('surge',this.pullStyle)
     }
     this.surge=Math.max(0,this.surge-dt);
     const rush=this.surge>0;
     const pull=.5+.5*Math.sin(this.struggle*3.1+this.catch.seed);
     if(keys.up){
      this.tension+=dt*((rush?(this.pullStyle===3?.44:.31):0)+[.30,.39,.48][this.mode]+.135*pull+.018*(this.catch.sp%4));
      this.depth-=dt*(.244-.045*pull-(rush?.06:0))
     }else{
      this.tension-=dt*(keys.down?.62:rush?.24:.34);
      this.depth+=dt*(keys.down?.12:rush&&this.pullStyle===2?.088:.039)
     }
     this.tension=cl(this.tension);this.depth=cl(this.depth,.04,.885);
     if(this.tension>=1){this.release('Tali putus. Lepas Gulung saat penanda memasuki warna jingga.');return}
     if(this.tension<=.005){this.release('Tali kendur. Tekan Gulung lagi sebelum penanda mencapai ujung kiri.');return}
     if(this.depth<=.062){
      this.result=this.catch;this.state='done';this.notify('land',this.result);return
     }
    }
   }
  }
  this.moveFish(dt);
  if(this.catch){this.catch.x=this.hook;this.catch.y=this.depth}
  this.hazards(dt)
 }
}
if(typeof module!=='undefined')module.exports=FishingTrip;
