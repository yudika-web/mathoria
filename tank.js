'use strict';
window.Tank=(()=>{
 const names=['Santai','Normal','Ahli'],TAU=2*Math.PI;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),len=Math.hypot;
 const distance=(a,b)=>len(a.x-b.x,a.y-b.y),angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 const dir=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});
 const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,k);
 const text=(selector,s)=>{const e=$(selector);if(e&&e.textContent!==String(s))e.textContent=s};
 let run=null;
 function dispose(){
  if(!run)return;
  cancelAnimationFrame(run.frame);run.events.abort();run.observer.disconnect();
  if(document.fullscreenElement===main)document.exitFullscreen().catch(()=>{});
  document.body.classList.remove('in-battle');run=null
 }
 function configure(t){
  const settings=(label,name,opts,selected)=>`<h4>${label}</h4><div class="levels">${opts.map((s,i)=>`<label><input type="radio" name="${name}" value="${i}" ${selected===i?'checked':''}><span>${s}</span></label>`).join('')}</div>`;
  popup("Tank Angka",`<form id="tankSetup"><div class="cover g0"><b>GREEN VALLEY · 10 MISI</b></div>
  <p>Gerakkan tank milikmu. Tembak musuh bernomor jawaban benar. Hancurkan perisai Titan di tiga misi terakhir!</p>
  <label for="choose">Topik</label><select id="choose" name="topic">${topics.map((x,i)=>`<option value="${i}" ${i===t?'selected':''}>${i===7?'Campuran':x}</option>`).join('')}</select>
  ${settings('Kesulitan soal','level',levels,user.level)}
  ${settings('Pertempuran','speed',names,user.tank?.mode??0)}
  <small id="pace"></small><button class="primary wide">${icon('play',16)} Mulai Bermain</button></form>`);
  const form=$('#tankSetup');
  function pace(){text('#pace',['5 nyawa · Musuh lambat, jeda serangan lebih lama.','4 nyawa · Musuh aktif dan peluru lebih cepat.','3 nyawa · Musuh agresif dan ranjau lebih sering.'][form.elements.speed.value])}
  pace();form.onchange=pace;
  form.onsubmit=e=>{e.preventDefault();start(+form.elements.topic.value,+form.elements.level.value,+form.elements.speed.value)}
 }
 function start(topic,level,mode){
  dispose();modal.close();session=null;current=2;user.level=level;
  user.tank??={gold:0,best:0,wins:0};user.tank.mode=mode;save();
  const keys=new Set(),fast=[.69,1,1.28][mode],hpMax=5-mode;
  const R=run={events:new AbortController(),hp:hpMax,gold:0,score:0,combo:0,i:0,mode,topic,level,review:[],
    list:[...newSet(topic,level,false),...newSet(topic,level,false)],frame:0};
  const on=(n,k,fn)=>n.addEventListener(k,fn,{signal:R.events.signal});
  main.className='battle';document.body.classList.add('in-battle');window.scrollTo(0,0);
  main.innerHTML=`<div class="b-head">
   <div class="b-life"><div class="b-map">GREEN VALLEY</div><div id="hearts"></div></div>
   <button id="mathCard" aria-label="Buka petunjuk matematika"><span id="wave"></span><strong id="formula"></strong><i>?</i></button>
   <div class="b-info"><b id="gold"></b><button id="bSound" aria-label="Atur suara"></button><button id="expand" aria-label="Layar penuh">⛶</button><button id="pause" aria-label="Jeda">Ⅱ</button></div></div>
   <div class="stage"><canvas aria-label="Arena Green Valley, tank milikmu"></canvas>
   <div class="b-toast" role="status" hidden></div></div>
   <div class="console"><div class="stick" aria-label="Joystick gerak"><i></i></div>
   <div class="b-guide"><b id="objective"></b><span class="kb">WASD / panah · Klik sasaran · Q ganti target · Spasi tembak</span><span class="touch">Geser tuas · Ketuk musuh</span></div>
   <button id="boost" aria-label="Tembakan petir">ϟ <span></span></button><button id="shoot">◎ <span>Tembak</span></button></div>
   <div class="b-layer" hidden><section class="b-menu"></section></div>`;
  const canvas=$('.battle canvas'),stage=$('.stage'),ctx=canvas.getContext('2d',{alpha:false});
  const joy=$('.stick'),nub=$('.stick i'),layer=$('.b-layer'),menu=$('.b-menu'),toast=$('.b-toast');
  let W=960,H=540,terrain,river,bridges,blocks=[],water=[],foes=[],shots=[],mines=[],items=[],fx=[],marks=[];
  let boss=null,p={x:480,y:460,a:-Math.PI/2,h:-Math.PI/2,vx:0,vy:0,r:19,inv:0,cool:0,kick:0};
  let q,clock=0,age=0,finishTime=0,shake=0,grace=0,lock=null,pointer=null,held=false,stickID=null,stick={x:0,y:0},state='play',messageEnd=0,previous=0,wrong=0,charge=0,activated=false,red=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const soundFX=(a,b,d=.18,type='triangle')=>{
   if(!db.sound)return;
   try{let o=ctxAudio().createOscillator(),g=ctxAudio().createGain(),t=ctxAudio().currentTime;
    o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.084,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g);g.connect(ctxAudio().destination);o.start(t);o.stop(t+d)
   }catch{}
  };
  function message(s,seconds=2,style=''){toast.hidden=false;toast.className='b-toast '+style;toast.textContent=s;messageEnd=clock+seconds}
  function hud(){
   text('#wave',`${R.i>=7?'TITAN':'MISI'}  ${R.i+1} / 10`);
   let el=$('#hearts');el.innerHTML='♥'.repeat(R.hp)+'<span aria-hidden="true">'+'♥'.repeat(hpMax-R.hp)+'</span>';el.setAttribute('aria-label',R.hp+' nyawa');
   text('#gold','🪙 '+R.gold);$('#boost').disabled=charge<3;text('#boost span',charge===3?'Petir':charge+'/3');
   text('#objective',R.i>=7?`Titan · ${10-R.i} perisai`:R.combo?`Kombo ×${R.combo}  ·  ★ ${R.score}`:'Bidik hasil hitungan!');
   $('#bSound').innerHTML=icon(db.sound?'sound':'mute',19)
  }
  function resize(){
   let w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
   let ratio=clamp(w/h,.56,2.55),ow=W,oh=H;
   W=ratio>1?Math.round(540*ratio):540;H=ratio<1?Math.round(540/ratio):540;
   let scale=Math.min(w/W,h/H),dpr=Math.min(2,devicePixelRatio||1);
   canvas.style.width=W*scale+'px';canvas.style.height=H*scale+'px';
   canvas.width=Math.round(W*scale*dpr);canvas.height=Math.round(H*scale*dpr);
   if(ow!==W||oh!==H||!terrain){
    const broken=new Set(blocks.filter(b=>b.hp===0).map(b=>b.id));
    bridges=[W*.17,W*.5,W*.83];river=H*.51;
    let reach=clamp(W*.066,43,68);
    water=[];let startX=0;for(let x of bridges){water.push({x:startX,y:river-29,w:x-reach-startX,h:58});startX=x+reach}water.push({x:startX,y:river-29,w:W-startX,h:58});
    blocks=[];
    function block(x,y,w,h,crate=false){let id=blocks.length;blocks.push({id,x:x*W-w/2,y:y*H-h/2,w,h,hp:crate?(broken.has(id)?0:2):Infinity,crate})}
    for(let x of [.32,.68]){block(x,.36,W*.10,32);block(x,.67,W*.10,32)}
    for(let x of [.09,.91])block(x,.72,40,40,true);
    for(let x of [.44,.56])block(x,.23,38,38,true);
    if(W>820)for(let x of [.07,.93])block(x,.34,42,42,true);
    for(let a of [p,...foes,...items,...mines,...(boss?[boss]:[])]){
     a.x*=W/ow;a.y*=H/oh;unstick(a)
    }
    pointer=null;shots=[];marks=[];fx=[];navAt=-1;terrain=paintMap(W,H,water,bridges,reach,river,blocks);
   }
   draw()
  }
  function hits(x,y,r,b){return x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r}
  function solid(x,y,r){return blocks.find(b=>b.hp&&hits(x,y,r,b))}
  function clear(x,y,r){
   return x>=r+6&&x<=W-r-6&&y>=r+7&&y<=H-r-7&&!solid(x,y,r)&&!water.some(b=>hits(x,y,r,b))
  }
  function unstick(a){
   let r=a.r||12;a.x=clamp(a.x,8+r,W-8-r);a.y=clamp(a.y,8+r,H-8-r);
   if(clear(a.x,a.y,r))return;
   for(let d=4;d<W;d+=5)for(let i=0;i<16;i++){let b=dir(a,i*TAU/16,d);if(clear(b.x,b.y,r)){a.x=b.x;a.y=b.y;return}}
  }
  function advance(a,dx,dy){
   let x=a.x,y=a.y;
   if(clear(x+dx,y,a.r))a.x+=dx;
   if(clear(a.x,y+dy,a.r))a.y+=dy;
   if(len(a.x-x,a.y-y)>.04){
    a.h=turn(a.h,Math.atan2(a.y-y,a.x-x),.18);
    a.moved=(a.moved||0)+len(a.x-x,a.y-y);
    if(a.moved>11){a.moved=0;marks.push({x:a.x,y:a.y,h:a.h,life:2.2});if(!reduced)burst(dir(a,a.h,-18),3,'#f9e5a7',26,.35)}
   }
  }
  function line(a,b){
   let n=Math.ceil(distance(a,b)/8);
   for(let i=1;i<n;i++)if(solid(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,4))return false;
   return true
  }
  function spawn(){
   q=R.list[R.i];age=0;finishTime=0;wrong=0;lock=null;pointer=null;held=false;shots=[];foes=[];grace=[5.2,3.5,2.4][mode];
   let fixed=q.expr.includes('?');
   $('#formula').innerHTML=fixed?'Bagian berwarna? '+q.pic.match(/<div class="parts".*?<\/div>/)?.[0]:q.expr+' = ?';
   let kind=shuffled([0,1,R.i>=1?2:0,R.i>=2?3:1]);
   if(R.i>=7&&!boss){boss={x:W*.5,y:H*.12,h:Math.PI/2,a:Math.PI/2,r:35,cool:3,kick:0,kind:4}}
   const side=p.y>river?1:-1;
   for(let i=0;i<4;i++){
    let f={x:W*[.13,.31,.69,.87][i],y:H*(side>0?(i%2?.15:.235):(i%2?.83:.90)),kind:kind[i],i,r:18,h:side*Math.PI/2,
     cool:rnd(8,36)/10,mine:3,turn:i%2?1:-1,warn:0,kick:0,armor:kind[i]===1?2:1,stuck:0};
    unstick(f);f.a=angle(f,p);foes.push(f)
   }
   if(R.i===7)message('Titan datang! Tembak angka yang benar untuk merusak perisainya.',3,'boss');
   if(R.i===0)message('Ketuk musuh bernomor jawabanmu.',3);
   if(R.i===2)message('Awas ranjau merah! Peti kayu bisa ditembak.',2.6);
   hud()
  }
  function burst(a,n,color,speed=100,duration=.45){
   for(let i=0;i<n;i++){
    let t=Math.random()*TAU,v=Math.random()*speed,life=duration*(.5+Math.random()*.7);
    fx.push({x:a.x,y:a.y,vx:v*Math.cos(t),vy:v*Math.sin(t),life,max:life,color,r:rnd(2,8)})
   }
  }
  function explode(a){
   burst(a,12,'#66443a',80,.7);burst(a,14,'#ff7c24',125);burst(a,13,'#ffe54f',185,.3);
   soundFX(130,25,.35,'sawtooth');shake=reduced?0:5
  }
  function hurt(){
   if(p.inv>0||finishTime||state!=='play')return;
   R.hp--;p.inv=2.6;red=.5;hud();explode(p);
   if(!R.hp)end(false);else message('Terkena! Berlindung di balik batu.',1.25,'danger')
  }
  function hit(f,powered){
   if(f.dead||finishTime||state!=='play')return;
   if(!powered&&--f.armor>0){burst(f,8,'#fff797');message('Lapis baja retak! Tembak sekali lagi.',1.4);return}
   f.dead=true;explode(f);lock=null;held=false;keys.delete('Space');
   if(q.opts[f.i]!==q.answer){
    wrong++;charge=0;R.combo=0;p.cool=.85;message('Belum tepat. '+q.hint,3,'danger');tone([245,160]);hud();return
   }
   finishTime=1.65;shots=[];mines=[];user.stats[q.t][1]++;window.Rewards?.record(user,!wrong);
   if(!wrong){R.score++;user.stats[q.t][0]++;R.combo++;charge=Math.min(charge+1,3)}
   else R.review.push(q);
   const gain=wrong?5:10+Math.min(5,R.combo-1)*2;R.gold+=gain;user.tank.gold+=gain;
   save();hud();tone([530,680,890]);
   let expr=q.expr.includes('?')?'Bagian berwarna':q.expr;
   message(`${expr} = ${q.answer}   ·   +${gain} koin${charge===3?'  ⚡ Petir siap!':''}`,1.65,'win');
   if(boss)explode(boss);
   if(R.i===3||R.i===6){R.hp=Math.min(hpMax,R.hp+1);hud()}
  }
  function shoot(special=false){
   if(state!=='play'||finishTime||p.cool>0||special&&charge<3)return;
   activated=true;
   let f=lock&&!lock.dead?lock:null,target=f||pointer;
   if(!target){selectNext();target=f=lock}
   if(!target)return;
   if(!f&&pointer){f=targetAt(pointer);if(f)target=f}
   if(special){charge=0;hud()}
   p.a=angle(p,target);p.kick=.14;p.cool=.34*(1-.1*(window.Rewards?.tier(user,0)||0));
   shots.push({...dir(p,p.a,13),a:p.a,speed:special?1050:680,life:2.4,own:true,target:f,special});
   burst(dir(p,p.a,32),6,'#ffe765',85,.18);soundFX(special?970:310,54,.16,'square')
  }
  function selectNext(){
   let list=foes.filter(f=>!f.dead);
   lock=list[(list.indexOf(lock)+1)%list.length];pointer=null
  }
  function hostile(a){
   const offsets=a.kind===4?[-.24,0,.24]:a.kind===1&&R.i>=3?[-.095,.095]:[0];
   for(let d of offsets)shots.push({...dir(a,a.aim+d,15),a:a.aim+d,speed:(a.kind===2?230:134)*fast*(1+R.i*.025),life:9,own:false});
   a.kick=.2;soundFX(180,45,.12);
   a.cool=([5.2,5.8,6.2,6.4,4.5][a.kind]+Math.random())/fast
  }
  function stepShot(s,dt){
   if(s.target&&!s.target.dead)s.a=turn(s.a,angle(s,s.target),dt*12);
   if(s.target?.dead)return false;
   const count=Math.ceil(dt*s.speed/5);
   for(let i=0;i<count;i++){
    s.x+=Math.cos(s.a)*dt*s.speed/count;s.y+=Math.sin(s.a)*dt*s.speed/count;
    if(s.x<0||s.x>W||s.y<0||s.y>H)return false;
    let block=solid(s.x,s.y,3);
    if(block&&!s.special){
     burst(s,7,'#ffdc86');
     if(block.crate&&--block.hp===0){
      let center={x:block.x+block.w/2,y:block.y+block.h/2};
      explode(center);items.push({...center,heal:block.id%2===0});
     }else if(s.own)message(block.crate?'Tembak peti sekali lagi!':'Terhalang batu. Geser tank untuk membidik.',1.3);
     return false
    }
    if(s.own){
     const f=s.target||foes.find(f=>!f.dead&&distance(s,f)<23);
     if(f&&distance(f,s)<24){hit(f,s.special);return false}
     if(boss&&distance(boss,s)<35&&!s.target){message('Tembak tank bernomor untuk menembus perisai Titan.');return false}
    }else if(distance(s,p)<19){hurt();return false}
   }
   s.life-=dt;return s.life>0
  }
  // A shared distance map sends pursuers to bridges and around cover.
  let grid=null,navAt=-1;
  function route(){
   const cell=16,nx=Math.ceil(W/cell),ny=Math.ceil(H/cell);
   const pt=i=>({x:(i%nx+.5)*cell,y:(Math.floor(i/nx)+.5)*cell});
   const idx=a=>Math.floor(a.x/cell)+nx*Math.floor(a.y/cell);
   const cost=Array.from({length:nx*ny},(_,i)=>{let b=pt(i);return clear(b.x,b.y,19)?Infinity:-1});
   let seed=idx(p),queue=[seed];cost[seed]=0;
   for(let k=0;k<queue.length;k++){
    let i=queue[k];for(let j of [i+1,i-1,i+nx,i-nx])if(cost[j]===Infinity){cost[j]=cost[i]+1;queue.push(j)}
   }
   grid=a=>{
    let i=idx(a),best=Infinity,next=p;
    for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
     let j=i+nx*y+x,b=pt(j),v=cost[j]+distance(a,b)/35;
     if(cost[j]>=0&&v<best&&clear((a.x+b.x)/2,(a.y+b.y)/2,18)){best=v;next=b}
    }
    return angle(a,next)
   };navAt=clock+.36
  }
  function brain(a,dt){
   if(a.dead)return;
   let d=distance(a,p),to=angle(a,p),type=a.kind;
   a.kick=Math.max(0,a.kick-dt);
   if(a.warn>0){
    a.warn-=dt;
    if(a.warn<=0)hostile(a);
    return
   }
   a.a=turn(a.a,to,dt*4);
   if(type===4){
    let x=W*(.5+.125*Math.sin(clock*.85));advance(a,clamp(x-a.x,-53*dt,53*dt),0)
   }else{
    const range=[110,165,340,148][type];
    let direction=grid(a),speed=[74,42,35,57][type]*fast*(1+R.i*.025);
    if(d<range&&line(a,p))direction=to+(d<range*.72?Math.PI:Math.PI*.52*a.turn);
    if(type===2&&d>range&&line(a,p))direction=to;
    if(age<1.45||(!activated&&age<grace))direction=to+Math.PI*.47*a.turn;
    let vx=Math.cos(direction),vy=Math.sin(direction);
    for(let other of [...foes,p,...(boss?[boss]:[])]){
     if(other===a||other.dead)continue;
     let dist=distance(a,other),gap=other===p?82:other.r+56;
     if(dist<gap){let repulse=2.5*(1-dist/gap);vx+=Math.cos(angle(other,a))*repulse;vy+=Math.sin(angle(other,a))*repulse}
    }
    let dx=vx*speed*dt/Math.max(1,len(vx,vy)),dy=vy*speed*dt/Math.max(1,len(vx,vy));
    let prev={x:a.x,y:a.y};
    advance(a,dx,dy);
    if(distance(prev,a)<.15){a.stuck+=dt;advance(a,-dy*a.turn,dx*a.turn);if(a.stuck>.76){a.turn*=-1;a.stuck=0}}else a.stuck=0;
    a.x=clamp(a.x,30,W-30);a.y=Math.max(a.y,62);
    if(type===3&&age>grace&&(a.mine-=dt)<0&&mines.length<5){
     mines.push({x:a.x,y:a.y,t:1.25,life:14});a.mine=5/fast
    }
   }
   if(age<grace)return;
   a.cool-=dt;
   if(a.cool<=0&&line(a,p)&&d>50){
    a.warn=type===2?1.35:type===4?1.05:.7;a.aim=to;a.a=to
   }
  }
  function step(dt){
   clock+=dt;age+=dt;
   if(clock>=messageEnd)toast.hidden=true;
   shake=Math.max(0,shake-18*dt);red=Math.max(0,red-dt);
   fx=fx.filter(f=>{f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.96;f.vy*=.96;return(f.life-=dt)>0});
   marks=marks.filter(m=>(m.life-=dt)>0);
   if(finishTime){
    finishTime-=dt;
    if(finishTime<=0){if(R.i===9)end(true);else{R.i++;navAt=-1;spawn()}}
    return
   }
   const key=(l,k)=>+(keys.has(l)||keys.has(k));
   let dx=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+stick.x,dy=key('KeyS','ArrowDown')-key('KeyW','ArrowUp')+stick.y;
   let speed=206/Math.max(1,len(dx,dy));
   p.vx+=(dx*speed-p.vx)*Math.min(1,dt*14);p.vy+=(dy*speed-p.vy)*Math.min(1,dt*14);
   p.inv=Math.max(0,p.inv-dt);p.cool=Math.max(0,p.cool-dt);p.kick=Math.max(0,p.kick-dt);
   advance(p,p.vx*dt,p.vy*dt);
   for(let a of [...foes,...(boss?[boss]:[])]){
    if(a.dead)continue;
    let gap=a.r+p.r+4-distance(a,p);
    if(gap>0){let d=angle(p,a),x=Math.cos(d)*gap,y=Math.sin(d)*gap;advance(a,x,y);if(distance(a,p)<a.r+p.r)advance(p,-x,-y)}
   }
   if(lock&&!lock.dead||pointer)p.a=turn(p.a,angle(p,lock||pointer),dt*17);
   if(held||keys.has('Space'))shoot();
   if(clock>navAt||!grid)route();
   for(let a of foes)brain(a,dt);
   if(boss)brain(boss,dt);
   const pending=shots;shots=[];
   for(let s of pending){if(finishTime||state!=='play')break;if(stepShot(s,dt))shots.push(s)}
   if(finishTime||state!=='play')return;
   mines=mines.filter(m=>{m.t-=dt;m.life-=dt;if(m.t<=0&&distance(m,p)<32){explode(m);hurt();return false}return m.life>0});
   items=items.filter(o=>{
    if(distance(o,p)>33)return true;
    if(o.heal&&R.hp<hpMax){R.hp++;message('+1 nyawa',1.1,'win')}
    else{p.inv=6;message('Perisai aktif 6 detik',1.1,'win')}
    tone([690,865]);hud();return false
   })
  }
  function resetInput(){
   keys.clear();held=false;stickID=null;stick.x=stick.y=0;nub.style.transform='';
   p.vx=p.vy=0
  }
  function pause(help=false){
   if(state!=='play')return;
   resetInput();state='paused';
   layer.hidden=false;menu.innerHTML=`<h2>${help?'Bantuan Milo':'Permainan dijeda'}</h2>
   ${help?`<h3>${q.expr}</h3>${q.pic}<p>${q.hint}</p>`:`<p>${topics[q.t]} · ${levels[level]} · ${names[mode]}</p>`}
   <button id="resume" class="primary wide">▶ Lanjutkan</button>
   <details ${help?'':'open'}><summary>Cara bermain</summary>
   <ul><li>Gerakkan tank milikmu dengan tuas atau WASD / panah. Ketuk atau klik angka untuk membidik dan menembak.</li>
   <li>Tekan Q untuk mengganti target, Spasi untuk menembak. Tank lapis baja perlu dua tembakan.</li>
   <li>Seberangi sungai lewat jembatan. Tembak peti kayu dua kali, lalu ambil isi peti. Batu menahan peluru.</li>
   <li>Hindari laser merah, peluru, dan ranjau. Tiga jawaban tepat mengisi Petir (E) yang menembus penghalang.</li>
   <li>Hancurkan tank bernomor jawaban benar untuk merusak Titan. Tekan soal untuk melihat petunjuk.</li></ul></details>
   <button id="leaveTank" class="plain wide">Keluar ke Mini Game</button>`;
   $('#resume').onclick=resume;$('#leaveTank').onclick=()=>render(2);$('#resume').focus({preventScroll:true});menu.scrollTop=0
  }
  function resume(){
   if(state!=='paused')return;
   state='play';layer.hidden=true;p.inv=Math.max(p.inv,1.2);previous=performance.now();canvas.focus({preventScroll:true})
  }
  function end(win){
   if(state!=='play')return;
   state='end';resetInput();
   if(win){user.rounds++;user.played[0]++;user.tank.wins++;if(R.score===10)user.perfect++}
   user.tank.best=Math.max(user.tank.best,R.score);save();
   layer.hidden=false;
   menu.innerHTML=`<div class="emblem">${win?'🏆':'🛠️'}</div><h2>${win?'Titan dikalahkan!':'Saatnya memperbaiki tank'}</h2>
   <p>${win?10:R.i} dari 10 misi selesai · ★ ${R.score} · 🪙 ${R.gold}</p>
   <button class="primary wide" id="restart">Main Lagi</button><button class="plain wide" id="leaveTank">Kembali ke Mini Game</button>
   ${[...R.review,...(win?[]:[q])].map(a=>`<details><summary>${a.expr} → ${a.answer}</summary>${a.pic}${a.reason}</details>`).join('')}`;
   $('#restart').onclick=()=>start(topic,level,mode);$('#leaveTank').onclick=()=>render(2);menu.scrollTop=0;
   tone(win?[440,550,660,880,1100]:[380,330,190])
  }
  function location(e){
   const b=canvas.getBoundingClientRect();
   return {x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height}
  }
  function targetAt(a){
   const active=foes.filter(f=>!f.dead);
   const label=active.find(f=>f.tag&&Math.abs(f.tag.x-a.x)<=f.tag.w/2+3&&Math.abs(f.tag.y-a.y)<=f.tag.h/2+3);
   return label||active.map(f=>[f,Math.min(distance(a,f),distance(a,f.tag||f))]).sort((x,y)=>x[1]-y[1]).find(k=>k[1]<39)?.[0]
  }
  function joystick(e){
   if(e.pointerId!==stickID)return;
   const b=joy.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
   let k=Math.max(len(x,y),b.width*.33);
   stick.x=x/k;stick.y=y/k;nub.style.transform=`translate(${stick.x*b.width*.26}px,${stick.y*b.height*.26}px)`
  }
  canvas.tabIndex=-1;
  on(joy,'pointerdown',e=>{if(stickID!==null)return;stickID=e.pointerId;joy.setPointerCapture(stickID);joystick(e)});
  on(joy,'pointermove',joystick);
  on(joy,'lostpointercapture',e=>{if(stickID===e.pointerId){stickID=null;stick.x=stick.y=0;nub.style.transform=''}});
  on(canvas,'pointermove',e=>{if(e.pointerType==='mouse'&&state==='play'&&!held){pointer=location(e);lock=null}});
  on(canvas,'pointerdown',e=>{
   if(state!=='play'||finishTime)return;
   pointer=location(e);lock=targetAt(pointer)||null;if(lock)pointer=null;shoot()
  });
  let trigger=$('#shoot');
  on(trigger,'pointerdown',e=>{trigger.setPointerCapture(e.pointerId);held=true;shoot()});
  on(trigger,'lostpointercapture',()=>held=false);
  on(trigger,'click',e=>{if(!e.detail)shoot()});
  $('#boost').onclick=()=>shoot(true);
  $('#pause').onclick=()=>pause();$('#mathCard').onclick=()=>pause(true);
  $('#bSound').onclick=()=>{db.sound=!db.sound;save();hud();tone([620])};
  if(!main.requestFullscreen||!document.fullscreenEnabled)$('#expand').hidden=true;
  $('#expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await main.requestFullscreen()}catch{message('Layar penuh tidak tersedia.')}};
  on(window,'keydown',e=>{
   if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)state==='paused'?resume():pause();return}
   if(state!=='play'||!['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyE','Space'].includes(e.code))return;
   e.preventDefault();keys.add(e.code);
   if(!e.repeat){if(e.code==='KeyQ')selectNext();if(e.code==='KeyE')shoot(true);if(e.code==='Space')shoot()}
  });
  on(window,'keyup',e=>keys.delete(e.code));
  on(document,'visibilitychange',()=>{if(document.hidden)pause()});on(window,'blur',()=>pause());
  function loop(t){
   if(run!==R)return;
   let delta=previous?Math.min(.09,Math.max(0,(t-previous)/1000)):0;previous=t;
   if(state==='play'){while(delta>0&&state==='play'){let dt=Math.min(.016,delta);step(dt);delta-=dt}draw()}
   R.frame=requestAnimationFrame(loop)
  }
  R.observer=new ResizeObserver(resize);R.observer.observe(stage);
  resize();spawn();tone([392,523,784]);loop(performance.now());
  function draw(){
   if(!terrain)return;
   const c=ctx;c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
   c.save();if(shake)c.translate(rnd(-shake,shake),rnd(-shake,shake));
   c.drawImage(terrain,0,0,W,H);
   for(let b of water)for(let k=0;k<Math.floor(b.w/10);k++){
    let x=b.x+((clock*23+k*31)%(b.w-18))+5,y=river+Math.sin(k*7.7)*18;
    box(c,x,y,9+5*Math.sin(clock*2+k),2,1,'#c4ffff95')
   }
   for(let m of marks){
    c.save();c.translate(m.x,m.y);c.rotate(m.h);c.globalAlpha=m.life*.13;
    for(let i of [-14,14])box(c,-3,i,6,7,1,'#51392e');c.restore()
   }
   for(let b of blocks)if(b.crate&&b.hp)crate(c,b);
   for(let o of items){
    const y=o.y+Math.sin(clock*4)*3;dot(c,o.x,y,21,'#ffffaa80');
    box(c,o.x-15,y-15,30,30,7,o.heal?'#eb4463':'#167ee9','#fff',2);
    label(c,o.heal?'✚':'◆',o.x,y,19,'white')
   }
   for(let m of mines){
    dot(c,m.x,m.y,18+Math.cos(clock*8)*3,'#ff1b4659','#ffefc6',1.5);
    dot(c,m.x,m.y,12,'#374457','#772b32',2);
    dot(c,m.x,m.y-2,7,m.t>0?'#ffc632':Math.sin(clock*12)>0?'#ff3232':'#ff9b50');
    label(c,'!',m.x,m.y-1,13,'white')
   }
   for(let a of [...foes,...(boss?[boss]:[])])if(a.warn>0&&!a.dead){
    c.save();c.setLineDash([12,6]);
    for(let da of a.kind===4?[-.24,0,.24]:[0]){
     let far=dir(a,a.aim+da,Math.max(W,H)*1.5);
     line2(c,a.x,a.y,far.x,far.y,a.kind===2?'#ff1a49bb':'#ff4b2480',a.kind===2?4:2)
    }c.restore()
   }
   const aimPoint=lock&&!lock.dead?lock:pointer;
   if(aimPoint&&!finishTime){
    c.save();c.setLineDash([4,8]);line2(c,p.x,p.y,aimPoint.x,aimPoint.y,'#f8ffffba',3);c.restore()
   }
   if(boss&&!(finishTime&&R.i===9)){
    dot(c,boss.x,boss.y,46+2*Math.sin(clock*3),'#7532f258','#eed9ff',2);
    tankArt(c,boss,1.52,clock);
    for(let i=0;i<10-R.i;i++)box(c,boss.x-28+i*20,boss.y-51,17,6,3,'#ffa9ff','#572688',1.3)
   }
   for(let a of foes)if(!a.dead)tankArt(c,a,a.kind===1?1.12:.99,clock);
   if(p.inv>0)dot(c,p.x,p.y,33+Math.sin(clock*8)*2,'#59eeff4d','#c9ffff',3);
   tankArt(c,p,1.09,clock);
   for(let s of shots){
    let trail=dir(s,s.a,-(s.special?50:19)),color=s.own?s.special?'#84faff':'#fff053':'#ff4228';
    line2(c,trail.x,trail.y,s.x,s.y,color+'a0',6);
    dot(c,s.x,s.y,s.special?11:8,color,s.own?'#966a14':'#9a2616',1.7);dot(c,s.x,s.y,4,'#fffde7')
   }
   for(let f of fx){c.globalAlpha=clamp(f.life/f.max,0,1);dot(c,f.x,f.y,f.r*(1.6-c.globalAlpha),f.color)}c.globalAlpha=1;
   if(state==='play'&&!finishTime){
    let occupied=[],targets=foes.filter(f=>!f.dead);
    const unit=canvas.clientWidth/W, touch=unit<.76;
    const fontSize=clamp(Math.round(15.5/unit),20,29);
    const hovering=pointer&&targetAt(pointer);
    for(let a of targets){
     let num=q.opts[a.i],w=Math.max(touch?64:54,num.length*fontSize*.65+17),h=fontSize+13;
     let x=clamp(a.x,w/2+4,W-w/2-4),y=a.y-50;
     for(let off of [-50,51,-94,96,-139,139]){
      let cy=clamp(a.y+off,h/2+3,H-h/2-3);
      if(!occupied.some(t=>Math.abs(x-t.x)<(t.w+w)/2+2&&Math.abs(cy-t.y)<h+3)&&
      ![...targets,p].some(t=>Math.abs(x-t.x)<w/2+17&&Math.abs(cy-t.y)<h/2+14)){y=cy;break}
     }
     y=clamp(y,h/2+3,H-h/2-3);
     a.tag={x,y,w,h};occupied.push(a.tag);
     if(Math.abs(y-a.y)>53)line2(c,x,y,a.x,a.y,'#37314e',3);
     const focused=lock===a||hovering===a;
     if(focused){
      c.save();c.translate(a.x,a.y);c.rotate(clock*.7);
      for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,34,.25,1.32);c.strokeStyle='#fff351';c.lineWidth=5;c.stroke()}c.restore()
     }
     box(c,x-w/2,y-h/2+3,w,h,10,'#37264287');
     box(c,x-w/2,y-h/2,w,h,10,focused?'#ffdf51':'#fffefa','#362845',2.5);
     label(c,num,x,y+1,fontSize,'#25203e');
     if(a.armor>1){for(let i=0;i<2;i++)box(c,x-15+i*16,y+h/2-2,14,5,2,'#ffa426','#753718',1)}
    }
    if(age<3.8&&R.i===0){let y=p.y>H-65?p.y-44:p.y+44;box(c,p.x-30,y-12,60,24,8,'#133464');label(c,'KAMU',p.x,y,13,'#fff')}
   }
   if(red){c.strokeStyle='rgba(255,28,44,'+red+')';c.lineWidth=28;c.strokeRect(0,0,W,H)}
   c.restore()
  }
 }
 function ctxAudio(){return ctx}
 function box(c,x,y,w,h,r,color,edge=null,sz=1){
  c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
  c.fillStyle=color;c.fill();
  if(edge){c.lineWidth=sz;c.strokeStyle=edge;c.stroke()}
 }
 function dot(c,x,y,r,color,edge=null,sz=1){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
  if(edge){c.lineWidth=sz;c.strokeStyle=edge;c.stroke()}
 }
 function line2(c,x,y,x1,y1,color,sz){
  c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=color;c.lineWidth=sz;c.lineCap='round';c.stroke()
 }
 function label(c,str,x,y,size,color){
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='1000 '+size+'px Nunito, Arial, sans-serif';c.fillText(str,x,y)
 }
 function grad(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
 }
 function tankArt(c,t,scale,time){
  const palettes=[['#ffb165','#f44b34','#9e2134'],['#ffe27e','#f29421','#ad4414'],['#efa5ff','#ad45df','#64227d'],['#ffafc7','#f34285','#972252'],['#c086ff','#6026ae','#31134a'],['#8ef4ff','#2189ff','#123aaa']];
  let k=t.kind??5,[light,mid,deep]=palettes[k],ink='#19283f';
  if(k===5&&typeof Rewards!=='undefined'&&Rewards.draw(c,user,0,t.x,t.y,50*scale,67*scale,t.a+Math.PI/2))return;
  c.save();c.translate(t.x,t.y);c.scale(scale,scale);
  box(c,-21,-14,46,40,10,'#2f320c57');c.save();c.rotate(t.h);
  for(let y of [-17,17]){
   box(c,-23,y-6,46,12,4,'#344252',ink,2);
   for(let i=0;i<7;i++){
    let x=-20+i*6+(t.moved||0)%4;box(c,x,y-5,4,9,1,'#59677a');box(c,x,y-5,4,2,1,'#92a1a4')
   }
  }
  box(c,-21,-16,42,32,7,grad(c,-16,32,light,mid,deep),ink,2);
  box(c,-19,-13,35,24,6,mid,light,1.5);
  for(let y of [-10,10]){
   box(c,16,y-3,5,6,1,'#fff79c');box(c,-21,y-3,4,6,1,'#ff483b');
   for(let x=-17;x<-8;x+=4)box(c,x,y-3,2,6,1,deep)
  }
  c.restore();c.rotate(t.a);
  dot(c,-1,2,16,'#09192d78');
  for(let offset of k===4?[-.38,0,.38]:[0]){
   c.save();c.rotate(offset);
   let length=(k===2?44:k===1?32:35)-t.kick*30;
   box(c,3,-5,length-4,10,2,'#637c94',ink,2);box(c,8,-3,length-12,3,1,'#c8dee2');
   box(c,length-6,-7,10,14,2,mid,ink,2);box(c,length-5,-5,7,3,1,light);
   if(t.warn>0||t.kick>.08)dot(c,length+4,0,6,'#fff272','#ff6d16',2);c.restore()
  }
  box(c,-15,-13,29,28,9,deep,ink,2);box(c,-14,-15,27,26,9,grad(c,-15,26,light,mid),ink,1.6);
  box(c,-10,-13,18,3,1.4,light);dot(c,-1,-1,9,deep);dot(c,-1,-2,8,mid);
  c.rotate(Math.PI/2);
  label(c,['➤','◆','✚','✹','♛','★'][k],-2,1,k===4?18:14,'white');
  c.restore()
 }
 function crate(c,b){
  let x=b.x,y=b.y,w=b.w,h=b.h;
  box(c,x+3,y+6,w,h,5,'#363e2566');box(c,x,y,w,h,4,'#b76624','#6f411e',2.5);
  box(c,x+4,y+4,w-8,h-8,2,'#924a20','#f4b957',3);
  for(let sign of [0,1]){
   let ya=sign?y+6:y+h-6,yb=sign?y+h-6:y+6;
   line2(c,x+6,ya,x+w-6,yb,'#6d3319',7);line2(c,x+6,ya-1,x+w-6,yb-1,'#ffc567',5)
  }
  if(b.hp===1){line2(c,x+9,y,x+21,y+14,'#58260c',4);line2(c,x+21,y+14,x+8,y+28,'#58260c',4)}
 }
 function paintMap(W,H,water,bridges,reach,y,blocks){
  let map=document.createElement('canvas');map.width=W*1.5;map.height=H*1.5;
  const c=map.getContext('2d');c.scale(1.5,1.5);
  let seed=729;const rand=()=>((seed=seed*16807%2147483647)/2147483647),range=(a,b)=>a+rand()*(b-a);
  box(c,0,0,W,H,0,grad(c,0,H,'#83b844','#acd95c','#83be45'));
  for(let i=0;i<340;i++)dot(c,rand()*W,rand()*H,range(5,54),i%2?'#4f9d3521':'#e2f97422');
  for(let x of bridges){
   c.beginPath();c.moveTo(x+40,-20);c.bezierCurveTo(x-56,H*.2,x+18,H*.35,x,y);c.bezierCurveTo(x-20,H*.88,x+60,H*.86,x,H+25);
   for(let [w,col] of [[86,'#bdd46a'],[71,'#dac277'],[61,'#edcc88']]){
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
  }
  for(let i=0;i<3400;i++){
   let x=rand()*W,v=rand()*H;
   if(i%8===0){
    for(let k=-1;k<2;k++)line2(c,x,v,x+k*3,v-4+Math.abs(k),'#3f8b383c',1.7)
   }else box(c,x,v,range(1,6),range(1,4),1,i%3?'#fff4b23d':'#47782d21')
  }
  box(c,0,y-36,W,72,0,'#cbac56');box(c,0,y-31,W,62,0,'#7a713d');
  box(c,0,y-29,W,58,0,grad(c,y-29,58,'#23809e','#2cb3d2','#43dae2','#9eefe3'));
  for(let b of water){
   for(let k=0;k<b.w/7;k++){
    let x=range(b.x,b.x+b.w);
    for(let sign of [-1,1]){
     let v=y+sign*range(27,35);
     dot(c,x,v,range(3,8),'#7a8a63');dot(c,x-1,v-2,range(2,6),'#b8bc89');
     if(rand()>.6)for(let i=-1;i<2;i++)line2(c,x,v,x+i*4,v-range(6,15),'#56892f',3)
    }
    box(c,x,range(y-23,y+23),range(3,17),2,1,'#e2fff875')
   }
  }
  for(let x of bridges){
   box(c,x-reach-2,y-35,reach*2+5,81,5,'#39452671');
   for(let i=-4;i<=4;i++){
    box(c,x-reach,y+i*9-4,reach*2,9,2,i%2?'#cd8848':'#e5a557','#804b29',1.5);
    box(c,x-reach+2,y+i*9-3,reach*2-4,2,1,'#ffcc77')
   }
   for(let sign of [-1,1]){
    let pos=x+sign*(reach-3);
    box(c,pos-4,y-40,8,80,2,'#80482a','#65341e');
    for(let v of [y-38,y,y+37]){dot(c,pos,v,7,'#ba753d','#6d391d',2);dot(c,pos,v-2,5,'#ffd78b')}
   }
  }
  for(let b of blocks)if(!b.crate){
   let {x,y,w,h}=b;
   box(c,x+3,y+7,w,h,4,'#303c305c');box(c,x,y,w,h,4,'#526379','#3c4856',2);
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    let xx=x+i*w/3,yy=y+j*14;
    box(c,xx,yy,w/3-1,13,2,grad(c,yy,13,'#e9e7d6','#acb6bc','#8794a3'));box(c,xx+2,yy+1,w/3-5,2,1,'#ffffffa3')
   }
  }
  function tree(x,y,r){
   dot(c,x+4,y+7,r,'#324d3775');dot(c,x,y,r,'#206439','#235b39',1);
   for(let i=0;i<7;i++){
    let a=i*2.4,p=dir({x,y},a,r*.54);dot(c,p.x,p.y-3,r*.49,i%2?'#4c9a32':'#368441');
    dot(c,p.x-2,p.y-6,r*.32,'#69b537')
   }
   dot(c,x-1,y-4,r*.54,'#61ae31');dot(c,x-3,y-8,r*.36,'#99d942')
  }
  for(let x=0;x<W;x+=range(15,36)){
   if(bridges.every(a=>Math.abs(x-a)>40)){tree(x,range(-16,-4),range(17,29));tree(x,H+10,range(17,30))}
  }
  for(let v=0;v<H;v+=23){
   if(Math.abs(v-y)>40){tree(-10,v,range(14,26));tree(W+9,v,range(17,26))}
  }
  for(let i=0;i<74;i++){
   let x=rand()*W,v=rand()*H;
   if(Math.abs(v-y)>45&&bridges.every(a=>Math.abs(x-a)>55)&&blocks.every(b=>x<b.x||x>b.x+b.w||v<b.y||v>b.y+b.h)){
    for(let n=0;n<4;n++){let u=x+rand()*12,w=v+rand()*8;dot(c,u,w+2,2.5,'#499231');dot(c,u,w,2.2,i%3?'#fff1ad':'#fd9d68')}
   }
  }
  return map
 }
 return {configure,dispose}
})();
