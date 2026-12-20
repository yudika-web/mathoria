'use strict';
window.Labyrinth=(()=>{
 const names=['Santai','Normal','Ahli'],worlds=CrystalMaze.worlds;
 let live=null;
 const $m=s=>document.querySelector(s);
 const write=(s,v)=>{let el=$m(s);if(el&&el.textContent!==String(v))el.textContent=v};
 function dispose(){
  if(!live)return;
  live.abort.abort();live.observer.disconnect();cancelAnimationFrame(live.frame);
  if(document.fullscreenElement===main)document.exitFullscreen().catch(()=>{});
  document.body.classList.remove('in-battle');live=null
 }
 function configure(t){
  const old=user.labyrinth?.checkpoint;
  const picker=(title,key,options,current)=>`<h4>${title}</h4><div class="levels">${options.map((v,i)=>`<label><input type="radio" name="${key}" value="${i}" ${current===i?'checked':''}><span>${v}</span></label>`).join('')}</div>`;
  popup('Bom Labirin',`<form id="labSetup">
  <div class="cover g2"><b>JEJAK KRISTAL · 10 RUANG</b></div>
  <p>Ledakkan peti jawaban, hindari petak merah, lalu bawa kristal ke portal.</p>
  ${old?`<button type="button" class="labContinue">Lanjut ruang ${old.room+1} · ${worlds[Math.floor(old.room/2)]} ›</button><small>${old.topic===7?'Campuran':topics[old.topic]} · ${levels[old.level]} · ${names[old.mode]}</small>`:''}
  <label for="choose">Topik</label><select id="choose" name="topic">${topics.map((x,i)=>`<option value="${i}" ${i===t?'selected':''}>${i===7?'Campuran':x}</option>`).join('')}</select>
  ${picker('Kesulitan soal','level',levels,user.level)}
  ${picker('Gerak monster','mode',names,user.labyrinth?.mode??0)}
  <small id="labPace"></small>
  <button class="primary wide">${icon('play',16)} ${old?'Mulai dari awal':'Mulai Bermain'}</button></form>`);
  let f=$('#labSetup');
  const pace=()=>write('#labPace',['5 nyawa · Monster bergerak perlahan','4 nyawa · Monster lebih cepat mengejar','3 nyawa · Lebih banyak monster'][f.elements.mode.value]);
  f.onchange=pace;pace();
  if(old)$('.labContinue').onclick=()=>begin({...old});
  f.onsubmit=e=>{
   e.preventDefault();
   let settings={room:0,topic:+f.elements.topic.value,level:+f.elements.level.value,mode:+f.elements.mode.value,hp:5-(+f.elements.mode.value),score:0,gold:0,review:[]};
   if(old){
    popup('Mulai ekspedisi baru?',`<p>Simpanan ruang ${old.room+1} akan diganti. Bintang dan koin yang sudah terkumpul tetap tersimpan.</p><button class="primary wide" id="labNew">Mulai ekspedisi baru</button><button class="plain wide" id="labKeep">Kembali</button>`);
    $('#labNew').onclick=()=>begin(settings);$('#labKeep').onclick=()=>configure(t)
   }else begin(settings)
  }
 }
 function begin(run){
  modal.close();dispose();session=null;current=2;
  user.level=run.level;user.labyrinth??={wins:0,gold:0,best:0};let stats=user.labyrinth;
  stats.mode=run.mode;stats.checkpoint=null;
  const game=live={abort:new AbortController(),frame:0};
  const on=(node,k,fn)=>node.addEventListener(k,fn,{signal:game.abort.signal});
  const {topic,level,mode}=run;
  document.body.classList.add('in-battle');main.className='battle labyrinth';window.scrollTo(0,0);
  main.innerHTML=`<div class="b-head">
    <div class="b-life"><div class="b-map"></div><div id="hearts"></div></div>
    <button id="mathCard" aria-label="Petunjuk soal"><span id="wave"></span><strong id="formula"></strong><i>?</i></button>
    <div class="b-info"><b id="gold"></b><button id="bSound" aria-label="Atur suara"></button><button id="expand" aria-label="Layar penuh">⛶</button><button id="pause" aria-label="Jeda">Ⅱ</button></div>
   </div>
   <div class="lStage"><canvas aria-label="Labirin kristal. Gunakan tombol arah atau ketuk peti untuk mendekat."></canvas></div>
   <div class="labSide leftSide"><div class="labPad">${['Atas','Kiri','Kanan','Bawah'].map((s,i)=>`<button aria-label="${s}" data-dir="${i}">${icon(['down','back','back','down'][i],24)}</button>`).join('')}<i></i></div></div>
   <div class="labSide rightSide"><button id="bombDrop" aria-label="Pasang bom"><span>💣</span>Bom</button><b id="bombStock"></b></div>
   <div class="lInfo"><div id="labStatus" role="status"></div><small id="labSub"></small></div>
   <div class="b-layer" hidden><section class="b-menu"></section></div>`;
  const layer=$('.b-layer'),panel=$('.b-menu'),stage=$('.lStage'),canvas=$('.lStage canvas');
  let board,q,state,route=[],held=[],buffer=null,portrait=false,view,previous=0,until=0,auto=0,info='',power='',then=0;
  const full=5-mode,keys=['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','KeyW','KeyA','KeyD','KeyS'];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const direction=i=>(portrait?[-1,-13,13,1]:[-13,-1,1,13])[i];
  function reset(){held=[];buffer=null;route=[];document.querySelectorAll('[data-dir]').forEach(b=>b.classList.remove('pressed'))}
  function notify(type,i,v){
   if(type==='place'){tone([420,245]);say('Menjauh dari petak merah!',1.3)}
   if(type==='tick')tone([670]);
   if(type==='boom'){tone([137,72,43]);view.burst(i,'#ffd85b',18);view.shake=reduce?0:.105}
   if(type==='break')view.burst(i,'#f4a351',11);
   if(type==='enemy'){tone([280,650]);view.burst(i,'#d26bff',16)}
   if(type==='warning')say('Serangan naga! Hindari tanda merah.',2);
   if(type==='power'){tone([660,840,1090]);view.burst(i,'#9dffff',14);say(v+'!',2)}
   if(type==='correct'){tone([523,660,784,1046]);view.burst(i,'#50ffff',28);say('Kristal benar! Masuk ke portal hijau.',1.7);route=[]}
   if(type==='wrong'){
    tone([340,230]);show('wrong','Coba lagi!',`<p>Kristal ${v} belum tepat. ${q.hint}</p>${q.pic}`)
   }
   if(type==='hurt'){tone([200,120]);view.burst(i,'#ff567a',18);reset();say('Nyawa berkurang. Kamu kembali ke titik awal.',2.2)}
  }
  function say(s,d=1.5){info=s;until=board.clock+d}
  function savePoint(){
   stats.checkpoint=run.room>0?{...run,review:run.review.slice()}:null;
   save()
  }
  function newRoom(){
   reset();state='play';layer.hidden=true;power='';auto=0;until=0;then=0;
   const type=topic===7?((run.room*3+run.seed)%7):topic;
   let current;
   do{current=makeQuestion(type,level,false)}while(q&&q.expr===current.expr&&q.answer===current.answer);
   q=current;board=new CrystalMaze(run.room,mode,q,run.hp,notify);board.gear=window.Rewards?.tier(user,2)||0;
   write('#wave','RUANG '+(run.room+1)+' / 10');write('.labyrinth .b-map',worlds[board.world]);
   $('#formula').innerHTML=q.expr.includes('?')?'Bagian berwarna? '+q.pic.match(/<div class="parts".*?<\/div>/)?.[0]:q.expr+' = ?';
   $('#bSound').innerHTML=icon(db.sound?'sound':'mute',19);
   resize();hud();tone([392,523,784]);savePoint()
  }
  function resize(){
   const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h||!board)return;
   const turned=w<h;
   if(turned!==portrait){reset();portrait=turned}
   view=labArt(canvas,board,portrait,w,h,reduce,user.av);view.draw(route)
  }
  function hud(){
   const b=board;
   const s=until>b.clock?info:b.got?'Masuk ke portal hijau':b.goal.size?'Ambil kristal jawabanmu':b.bombs.size?'Berlindung di luar tanda merah':'Ledakkan peti jawaban';
   write('#labStatus',s);
   write('#gold','🪙 '+(run.gold+b.coins));
   write('#bombStock',(b.capacity-b.bombs.size)+' / '+b.capacity);
   if($('#hearts').dataset.n!=b.hp){
    $('#hearts').dataset.n=b.hp;$('#hearts').innerHTML='♥'.repeat(b.hp)+'<span aria-hidden="true">'+'♥'.repeat(full-b.hp)+'</span>';$('#hearts').setAttribute('aria-label',b.hp+' nyawa')
   }
   let buffs=[[b.shield,'🛡️'],[b.fast,'👟'],[b.freeze,'❄️'],[b.magnet,'🧲']].filter(a=>a[0]>0).map(a=>a[1]+Math.ceil(a[0])+' dtk');
   let tip=b.got?'◆ '+q.answer+' · Ikuti jejak hijau':b.bombs.size?'Sumbu '+Math.max(1,Math.ceil(Math.min(...Array.from(b.bombs.values(),o=>o.left))))+' dtk · Api '+b.range:!b.active?'Ketuk peti atau gunakan panah':'Spasi atau tombol Bom · Api '+b.range;
   write('#labSub',buffs.length?buffs.join('  '):tip)
  }
  function finish(won){
   reset();state=won?'win':'lost';run.hp=board.hp;
   let coins=board.coins+(won?board.errors?5:10:0);
   run.gold+=coins;stats.gold+=coins;
   if(won){
    user.stats[q.t][1]++;window.Rewards?.record(user,!board.errors);
    if(!board.errors){user.stats[q.t][0]++;run.score++}
    else run.review.push({expr:q.expr,answer:q.answer,reason:q.reason});
    run.room++;
    if(run.room%2===0)run.hp=Math.min(full,run.hp+1)
   }
   stats.best=Math.max(stats.best,run.score);
   if(won&&run.room<10){
    savePoint();tone([523,659,784,1047]);
    show('clear','Portal terbuka!',`<div class="labReward">${board.errors?'Berhasil diperbaiki':'★ +1 bintang'} · +${coins} koin</div>
    <p>${q.reason}</p><small>Berikutnya · ${worlds[Math.floor(run.room/2)]} · Ruang ${run.room+1}</small>`);
    return
   }
   stats.checkpoint=null;
   if(won){stats.wins++;user.rounds++;user.played[2]++;if(run.score===10)user.perfect++}
   save();tone(won?[440,554,660,880,1047]:[392,330,262,196]);
   const review=won?run.review:[...run.review,q];
   show('finish',won?'Ekspedisi berhasil!':'Nyawa habis',`<div class="emblem">${won?'🏆':'🔮'}</div>
   <p>${run.room} dari 10 ruang selesai · ★ ${run.score} · 🪙 ${run.gold}</p>
   ${review.map(a=>`<details><summary>${a.expr} → ${a.answer}</summary>${a.reason}</details>`).join('')}`)
  }
  function show(kind,title,body){
   state=kind;reset();layer.hidden=false;
   const canResume=['pause','help','wrong'].includes(kind);
   panel.innerHTML=`<h2>${title}</h2>${body}
    <button id="labResume" class="primary wide">${kind==='clear'?'Masuk ruang '+(run.room+1):canResume?'Lanjutkan':'Main Lagi'}</button>
    ${kind==='pause'?`<details open><summary>Cara bermain</summary><ul>
    <li>Ketuk peti bernomor untuk mendekat. Bisa juga berjalan dengan WASD atau panah.</li>
    <li>Tekan Bom atau Spasi di samping peti lalu segera pindah ke petak aman. Bom meledak setelah 3 detik, atau lebih awal bila terkena ledakan lain.</li>
    <li>Ambil kristal dengan hasil hitungan yang benar. Ikuti jejak hijau ke portal.</li>
    <li>Hindari monster. Hancurkan peti kayu untuk mendapat sepatu, api lebih jauh, bom tambahan, perisai, pembeku, atau magnet.</li>
    <li>Ketuk soal untuk bantuan. Setiap ruang yang selesai tersimpan di profil.</li>
    </ul></details>`:''}
    <button class="plain wide" id="labOut">Keluar ke Mini Game</button>`;
   $('#labResume').onclick=()=>{
    if(kind==='clear')newRoom();
    else if(canResume)resume();
    else begin({topic,level,mode,score:0,gold:0,hp:full,room:0,review:[]})
   };
   $('#labOut').onclick=()=>render(2);$('#labResume').focus({preventScroll:true});panel.scrollTop=0
  }
  function resume(){
   if(!['pause','wrong','help'].includes(state))return;
   if(state==='wrong')board.inv=Math.max(1.4,board.inv);
   layer.hidden=true;state='play';previous=performance.now();canvas.focus({preventScroll:true})
  }
  function pause(help=false){
   if(state!=='play')return;
   if(help)show('help','Petunjuk Milo',`<h3>${q.expr}</h3>${q.pic}<p>${q.hint}</p>`);
   else show('pause','Permainan dijeda',`<p>${worlds[board.world]} · Ruang ${run.room+1}<br>${topics[q.t]} · ${levels[level]} · ${names[mode]}</p>`)
  }
  function manual(dir){
   if(state!=='play')return;
   route=[];held=held.filter(d=>d!==dir);held.push(dir);buffer=dir;
   $('[data-dir="'+dir+'"]').classList.add('pressed')
  }
  function release(dir){
   held=held.filter(d=>d!==dir);$('[data-dir="'+dir+'"]').classList.remove('pressed')
  }
  function drop(){
   if(state!=='play')return;
   if(!board.place())say('Pilih lantai kosong atau tunggu bom meledak.',1.35)
  }
  function step(dt){
   if(board.player.t>=1){
    let d=buffer??held.at(-1);buffer=null;
    if(d!==undefined)board.move(direction(d));
    else if(route.length){
     const next=route.shift();
     if(!board.move(next-board.player.i))route=[]
    }
   }
   board.tick(dt);view.tick(dt);
   if(board.result)finish(board.result==='won')
  }
  function loop(t){
   if(game!==live)return;
   let dt=Math.min(.12,Math.max(0,(t-previous)/1000));previous=t;
   if(state==='play'){
    while(dt>0&&state==='play'){let n=Math.min(.016,dt);step(n);dt-=n}
    if(board.clock>then){hud();then=board.clock+.09}
    view.draw(route)
   }
   game.frame=requestAnimationFrame(loop)
  }
  on(window,'keydown',e=>{
   if(e.repeat)return;
   if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();state==='play'?pause():resume();return}
   if(state!=='play')return;
   let i=keys.indexOf(e.code);
   if(i>=0){e.preventDefault();manual(i%4)}
   if(e.code==='Space'||e.code==='KeyB'){e.preventDefault();drop()}
  });
  on(window,'keyup',e=>{let i=keys.indexOf(e.code);if(i>=0)release(i%4)});
  on(window,'blur',()=>pause());on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  for(let el of document.querySelectorAll('[data-dir]')){
   let d=+el.dataset.dir;
   on(el,'pointerdown',e=>{el.setPointerCapture(e.pointerId);manual(d)});
   on(el,'lostpointercapture',()=>release(d));
   on(el,'click',e=>{if(!e.detail){manual(d);release(d)}})
  }
  canvas.tabIndex=-1;
  on(canvas,'pointerdown',e=>{
   if(state!=='play')return;
   let i=view.tile(e);if(i===-1)return;
   let path=board.pathTo(i);
   if(!path){say('Jalur tertutup. Pilih petak lain.');return}
   route=path;
   if(board.crates.has(i))say('Dekati peti, pasang bom, lalu mundur.',1.8);
   if(i===6&&!board.got)say('Temukan kristal untuk membuka portal.',1.8)
  });
  $('#bombDrop').onclick=drop;$('#pause').onclick=()=>pause();$('#mathCard').onclick=()=>pause(true);
  $('#bSound').onclick=()=>{db.sound=!db.sound;$('#bSound').innerHTML=icon(db.sound?'sound':'mute',19);save();tone([590])};
  if(!main.requestFullscreen||!document.fullscreenEnabled)$('#expand').hidden=true;
  $('#expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await main.requestFullscreen()}catch{say('Mode layar penuh tidak tersedia.')}};
  run.seed??=rnd(0,6);
  game.observer=new ResizeObserver(resize);game.observer.observe(stage);
  newRoom();loop(performance.now())
 }
 return {configure,dispose}
})();

// All coordinates are in tile-local units. The static stonework is painted once per resize.
function labArt(canvas,b,vertical,w,h,reduced,avatar){
 const palettes=[
  ['#16294b','#347481','#285465','#55b980','#408043','#bdf478','#86fae8','#182953','#17334a'],
  ['#251544','#62508f','#46366d','#ac83ee','#6d50c8','#ebadff','#7beaf9','#251747','#493475'],
  ['#4c293b','#d28c50','#b06c3f','#f3ba62','#a75431','#ffe584','#44eadd','#482945','#9b5b43'],
  ['#14294b','#569ac3','#3979a9','#9edffa','#527fd0','#dcffff','#7af8ff','#192858','#295987'],
  ['#321a40','#824557','#623652','#c16471','#63305a','#ffaea0','#ff983e','#351533','#70293a']
 ];
 const [ink,top,base,cap,front,light,shine,bg,bg2]=palettes[b.world];
 const size=76,cols=vertical?9:13,rows=vertical?13:9,W=cols*size,H=rows*size,side=Math.min(w/cols,h/rows);
 canvas.style.width=side*cols+'px';canvas.style.height=side*rows+'px';
 canvas.width=Math.round(side*cols*Math.min(2.5,devicePixelRatio||1));canvas.height=Math.round(side*rows*Math.min(2.5,devicePixelRatio||1));
 main.style.setProperty('--labA',bg);main.style.setProperty('--labB',bg2);main.style.setProperty('--gem',shine);
 const art=document.createElement('canvas');art.width=W;art.height=H;
 let c=art.getContext('2d'),seed=4517+b.room,particles=[],trail=[],trailAt=0;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const TAU=2*Math.PI,cos=Math.cos,sin=Math.sin;
 const world=(x,y)=>vertical?[(y+.5)*size,(x+.5)*size]:[(x+.5)*size,(y+.5)*size];
 const pos=i=>world(i%13,Math.floor(i/13));
 const tile=e=>{
  let rect=canvas.getBoundingClientRect(),x=Math.floor((e.clientX-rect.left)/rect.width*cols),y=Math.floor((e.clientY-rect.top)/rect.height*rows);
  if(x<0||x>=cols||y<0||y>=rows)return -1;
  return vertical?y+x*13:x+y*13
 };
 function fill(color,stroke,thick=2){c.fillStyle=color;c.fill();if(stroke){c.lineWidth=thick;c.strokeStyle=stroke;c.stroke()}}
 function box(x,y,width,height,r,color,edge,thick){c.beginPath();if(c.roundRect)c.roundRect(x,y,width,height,r);else c.rect(x,y,width,height);fill(color,edge,thick)}
 function oval(x,y,rx,ry,color,edge,thick){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);fill(color,edge,thick)}
 function poly(a,color,edge,thick){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();fill(color,edge,thick)}
 function bar(x,y,xx,yy,color,l){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineWidth=l;c.strokeStyle=color;c.stroke()}
 function grad(y,v,...colors){const g=c.createLinearGradient(0,y,0,v);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
 function glow(x,y,r,rgb){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgb+'b0');g.addColorStop(1,rgb+'00');oval(x,y,r,r,g)}
 function txt(str,x,y,px,color){c.font='1000 '+px+'px Nunito, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(str,x,y)}
 function at(i,fn){c.save();c.translate(...pos(i));fn();c.restore()}
 function gem(x,y,s,color){
  c.save();c.translate(x,y);c.scale(s,s);
  poly([0,-22,14,-9,10,6,0,20,-10,6,-14,-9],color,'#e8ffff',2);
  poly([0,-21,1,9,-13,-9],'#ffffffa8');poly([1,9,13,-9,0,19],'#29118f86');
  bar(-8,-8,-3,-14,'white',2.3);c.restore()
 }
 function star(x,y,r,col){
  let coords=[];for(let i=0;i<10;i++){let a=i*TAU/10-Math.PI/2,d=i%2?r*.46:r;coords.push(x+cos(a)*d,y+sin(a)*d)}
  poly(coords,col)
 }
 function stone(){
  box(-34,-24,68,61,12,'#0a162475');
  box(-34,-30,68,61,10,grad(-17,31,front,ink),ink,3);
  box(-34,-35,68,51,10,grad(-34,16,light,cap,front),ink,3);
  box(-29,-30,58,39,7,cap);bar(-23,-30,23,-30,light,3);
  for(let k of [-1,1])bar(k*19,19,k*19,27,'#13164155',3);
  if(b.world===0){
   for(let j=0;j<9;j++){
    let x=random()*48-24,y=random()*24-23,r=random()*6+4;
    oval(x,y+3,r+2,r+1,'#226439');oval(x,y,r+2,r,random()<.6?'#81cd48':'#68b743');oval(x-1,y-2,r*.7,r*.44,'#b2ec65')
   }
   if(random()>.44)for(let x of [-17,6,19]){oval(x,2,4,4,'#ffefe2');oval(x,2,2,2,'#ffbc31')}
  }else if(b.world===1){
   for(let i of [-1,1])gem(i*12,-8,.6,'#55dfff');gem(0,-15,1.05,'#c29aff')
  }else if(b.world===2){
   poly([0,-30,25,-8,0,10,-24,-8],front);poly([0,-27,-20,-8,0,6,20,-8],light);
   poly([0,-27,0,6,20,-8],'#ce7639');gem(0,-8,.46,shine)
  }else if(b.world===3){
   for(let i of [0,1,2]){c.rotate(Math.PI/3);bar(0,-23,0,18,'#e4ffff',4)}
   for(let x of [-24,-8,15])poly([x-4,13,x+4,13,x,20+random()*12],'#c9f6ff')
  }else{
   poly([-31,3,-11,-18,2,-9,19,-31,30,-25,16,-4,2,8,-13,-5],front);
   poly([-19,-14,3,-19,-3,-9,13,-12,-9,6,-4,-5,-17,-5],shine)
  }
 }
 function chest(n){
  box(-31,-22,62,56,9,'#10123366');
  if(n===undefined){
   box(-31,-29,62,57,7,'#974826','#452439',3);
   box(-30,-33,60,54,6,grad(-32,22,'#ffc778','#bf6b38'),'#64332f',3);
   box(-22,-26,44,41,3,'#884531','#f4a454',3);
   for(let j of [-1,1]){bar(-20,j*18-5,20,-j*18-5,'#653025',10);bar(-20,j*18-6,20,-j*18-6,'#ee9848',7)}
   for(let x of [-24,24])for(let y of [-26,15])oval(x,y,2,2,'#723a33');return
  }
  glow(0,-1,56,'#ffd749');
  box(-34,-29,68,58,8,'#b35514','#532339',3);
  box(-34,-33,68,30,10,grad(-33,-4,'#fff3a1','#ffb500','#de6b17'),'#763715',2.5);
  for(let x of [-24,16])box(x,-29,8,54,3,'#ffcd2a','#955021',1.4);
  box(-36,-22,72,39,9,'#fff2b3','#7a4016',3);box(-32,-19,64,31,7,'#fffaff');
  txt(n,0,-2,n.length>=4?24:29,'#2e2241');
  box(-6,15,12,10,3,'#ffde58','#94421b',2)
 }
 c.lineCap='round';c.lineJoin='round';
 box(0,0,W,H,0,ink);
 for(let i=0;i<117;i++)at(i,()=>{
  box(-37,-37,74,74,7,grad(-38,38,top,base));
  box(-35,-35,70,3,2,'#f4ffff24');box(-36,31,72,5,2,'#180d472b');
  for(let t=0;t<8;t++)oval(random()*59-29,random()*55-29,1+random()*3,random()*2,'#ffffff15');
  if(random()>.65){
   bar(-34,15,-19,7,ink+'44',2);bar(-19,7,-23,0,ink+'44',2)
  }
  if(b.walls.has(i))stone()
 });
 for(let i=0;i<117;i++)if(i%13===0||i%13===12||i<13||i>103)at(i,()=>{
  for(let j=0;j<5;j++){
   let a=random()*2-1,x=random()*64-32,y=random()*64-32;
   if(!vertical){if(i%13===0||i%13===12)x=(i%13?1:-1)*(31+6*a);else y=(i<13?-1:1)*(31+6*a)}
   else if(i%13===0||i%13===12)y=(i%13?1:-1)*(31+6*a);else x=(i<13?-1:1)*(31+6*a);
   oval(x,y,5,4,front);oval(x-1,y-2,4,3,cap)
  }
 });
 c=canvas.getContext('2d');
 const heroTone=['#ffad4f','#f4f1f5','#ffb3d5','#fa864b','#ffc441','#70cf8a','#d2d6e5','#ffa348','#cea479','#e4a560','#ae8a6d','#94bbff'][avatar]||'#ffad4f';
 function hero(p,t){
  c.save();c.translate(...world(p.x,p.y));let bob=p.t<1?sin(p.t*Math.PI)*5:sin(t*3)*1.3;
  oval(0,22,26,9,'#12173971');c.translate(0,-bob);
  if(b.inv>0||b.shield>0){
   glow(0,0,42,'#76eeff');oval(0,0,33,34,'#3aceff2d','#92f5ff',2.6)
  }
  if(typeof Rewards!=='undefined'&&Rewards.draw(c,user,2,0,-4,59,66,.05*sin(t*6))){
   if(b.got)gem(-20,13,.5,'#00e6ec');c.restore();return
  }
  let dx=vertical?Math.sign(Math.trunc(p.dir/13)):p.dir%13,dy=vertical?p.dir%13:Math.sign(Math.trunc(p.dir/13));
  for(let k of [-1,1]){
   oval(k*10,20+sin(p.t*TAU)*k*5,9,7,'#7d492f','#432650',2);
   oval(k*17,8-sin(p.t*TAU)*k*4,7,8,'#ffe7b6',ink,2)
  }
  box(-16,0,32,21,8,'#7043dd','#321b78',2.5);
  star(0,15,6,'#ffda57');
  c.translate(dx*2,dy*2);
  for(let k of [-1,1])poly([k*20,-10,k*22,-27,k*7,-17],heroTone,'#572e4e',2.4);
  oval(0,-5,23,19,heroTone,'#4c2945',2.7);oval(0,2,15,10,'#fff3da');
  for(let k of [-1,1]){
   oval(k*9+dx*2,-4+dy*2,4,5.8,'#292038');oval(k*9-1+dx*2,-6+dy*2,1.5,1.6,'white');
   oval(k*15,2,4,2.5,'#ff8d82')
  }
  oval(dx*2,2+dy,3,2.3,'#783449');
  c.save();c.rotate(dx*.12-sin(t*2)*.05);
  oval(0,-18,26,6,'#6d3be5','#34195e',2);
  poly([-17,-19,-6,-33,11,-37,6,-30,17,-18],grad(-34,-17,'#bc81ff','#6735df'),'#321b72',2);
  bar(-12,-21,11,-21,'#ffbf2b',4);star(-1,-28,6,'#fff6ad');c.restore();
  if(b.got)gem(-20,13,.5,'#00e6ec');c.restore()
 }
 function enemy(m,t){
  let k=m.kind,skin=['#ff676a','#ba70ff','#ffaf32','#e15286'][k];
  c.save();c.translate(...world(m.x,m.y));oval(0,20,24,8,'#18092661');
  c.translate(0,-Math.abs(sin(t*(k===1?5:3)+m.i))*7);c.scale(k===3?1.13:.92,k===3?1.13:.92);
  for(let s of [-1,1]){
   if(k===1||k===3)poly([s*15,-3,s*36,-17+sin(t*8)*6,s*31,6,s*24,4,s*18,14],'#6b3a9d','#391f6a',2);
   if(k!==0)poly([s*20,-5,s*24,-27,s*4,-13],k===1?skin:'#ffe488','#492345',2);
   oval(s*13,16,10,7,'#6f2c64',ink,2)
  }
  box(-23,-19,46,38,16,grad(-19,19,'#ffdfdb',skin,'#b52d65'),'#432141',2.8);
  if(k===0)oval(-7,-15,9,3,'#fff1daab');
  if(k===3){poly([-14,-16,-19,-31,-4,-25,0,-36,5,-24,18,-31,14,-16],'#ffcc41','#75372f',2);gem(0,-23,.27,'#ff5299')}
  for(let s of [-1,1]){
   oval(s*9,-1,6,8,'#fff4e7');oval(s*8,-1,3.5,6,'#321b44');
   if(k>0)bar(s*16,-10,s*4,-6,'#4a2152',4)
  }
  box(-7,7,14,5,2,'#611d49');poly([-6,7,-1,7,-3,13],'white');
  if(b.freeze)oval(0,0,29,29,'#6edef760','#b7f9ff',3);c.restore()
 }
 function portal(t){
  let color=b.got?'#74ff9d':'#b390ff';
  glow(0,0,55,color);
  oval(0,0,31,33,'#301946','#47226b',4);oval(0,0,27,29,'#141142',color,4);
  for(let i=0;i<3;i++){
   c.beginPath();c.arc(0,0,19-i*5,t*2+i*2,t*2+i*2+3.6);c.strokeStyle=color;c.lineWidth=3;c.stroke()
  }
  if(!b.got){oval(0,-4,7,9,ink,'#ffdc78',4);box(-11,-4,22,15,4,'#ffdc78');oval(0,2,3,4,'#673623')}
  else txt('✓',0,1,28,'white')
 }
 function blast(t){
  glow(0,0,60,'#ff7220');box(-37,-36,74,74,15,'#ff521be0');
  for(let i=0;i<6;i++){
   let a=i*TAU/6+t;
   oval(cos(a)*19,sin(a)*19,14+4*sin(t*20+i),14,'#ffc929')
  }
  star(0,0,28,'#fff8a7')
 }
 function renderBomb(o,t){
  oval(0,19,24,7,'#13082d71');glow(0,2,37,'#ff4817');bar(4,-15,10,-27,'#ffb036',5);
  star(10,-27,8+4*sin(t*24),'#ffef83');
  oval(0,0,22,22,grad(-22,21,'#5e5274','#151029'),'#200d24',3);
  oval(-10,-11,6,3,'#a8a0bc');txt(Math.ceil(o.left),0,3,28,o.left<1?'#ff8470':'#fff')
 }
 const result={tile,shake:0,burst(i,color,n){
  let [x,y]=pos(i);for(let j=0;j<(reduced?3:n);j++){
   let a=random()*TAU,v=80+random()*136;particles.push({x,y,vx:v*cos(a),vy:v*sin(a),t:.28+random()*.36,col:color})
  }
 },tick(dt){
  result.shake=Math.max(0,result.shake-dt);
  particles=particles.filter(a=>{a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=220*dt;return(a.t-=dt)>0})
 },draw(route){
  const t=b.clock;
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.lineCap='round';c.lineJoin='round';
  c.save();if(result.shake)c.translate(sin(t*115)*4,cos(t*92)*4);
  c.drawImage(art,0,0);at(6,()=>portal(t));
  if(b.got&&t>=trailAt){trail=b.route(b.player.i,6)||[];trailAt=t+.18}
  const path=route.length?route:b.got?trail:[];
  for(let i of path)at(i,()=>{oval(0,0,7,7,b.got?'#aeff99':'#f5f2ff',ink,1.6)});
  for(let [i,v] of b.crates)at(i,()=>chest(v.answer));
  for(let [i,k] of b.loot)at(i,()=>{glow(0,0,38,'#fff586');oval(0,0,24,24,'#fff1c3','#ffbb48',3);txt(['🔥','💣','👟','🛡️','❄️','🧲'][k],0,-1,30,'white')});
  let danger=new Set(b.pulse?.tiles||[]);
  for(let o of b.bombs.values())for(let i of b.cross(o))danger.add(i);
  for(let i of danger)at(i,()=>{
   box(-35,-35,70,70,10,'#ff40284b','#ff8463',4);
   if(!b.crates.has(i)&&!b.bombs.has(i))txt('!',0,1,29,'#ffbda0')
  });
  for(let o of b.bombs.values())at(o.i,()=>renderBomb(o,t));
  for(let i of b.fire.keys())at(i,()=>blast(t));
  for(let [i,n] of b.goal)at(i,()=>{
   glow(0,0,51,'#64ffed');gem(0,-14+sin(t*4)*4,.96,'#25dfec');box(-34,0,68,32,8,'#edffff','#30ebe9',2);
   txt(n,0,17,n.length>3?23:27,'#282453')
  });
  for(let m of b.enemies)enemy(m,b.freeze?0:t);
  hero(b.player,t);
  for(let f of particles){c.globalAlpha=Math.min(1,f.t*4);star(f.x,f.y,7,f.col)}
  c.globalAlpha=1;c.restore()
 }};
 return result
}
