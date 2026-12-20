'use strict';
window.Ocean=(()=>{
 const levelsSea=['Tenang','Berarus','Ganas'];
 const Fish=FishingTrip;
 const say=(sel,text)=>{const n=$(sel);if(n&&n.textContent!==String(text))n.textContent=text};
 const book=()=>Fish.inventory(user.ocean?.fish);
 let live,collectionFrame;
 function dispose(){
  cancelAnimationFrame(collectionFrame);
  if(!live)return;
  cancelAnimationFrame(live.frame);live.abort.abort();live.resize.disconnect();
  if(document.fullscreenElement===main)document.exitFullscreen().catch(()=>{});
  document.body.classList.remove('in-battle');live=null
 }
 function collection(back=false){
  cancelAnimationFrame(collectionFrame);
  OceanArt.preload();
  const counts=book(),swimmers=counts.map((n,i)=>n?i:-1).filter(i=>i>=0);
  popup('Akuarium Saya',`<div id="fishBook">
    <canvas width="840" height="295" aria-label="Akuarium koleksi pemain"></canvas>
    <p>${swimmers.length} dari ${Fish.names.length} jenis · ${counts.reduce((a,v)=>a+v,0)} ikan terkumpul</p>
    ${!swimmers.length?'<small>Tangkap ikan pertama dengan menjawab soal di Pancing Pintar.</small>':''}
    ${Fish.zones.map((name,j)=>`<h4>${name}</h4><div class="species">${seq(8,k=>{
      let n=Fish.species(j)[k];
      return `<div class="rarity${n%4} ${counts[n]?'':'unseen'}"><canvas width="180" height="125" data-id="${n}"></canvas><b>${Fish.names[n]}</b><small>${Fish.tiers[n%4]}${counts[n]?' ×'+counts[n]:' · 🔒'}</small></div>`
    })}</div>`).join('')}
    <button id="oReturn" class="primary wide">${back?'Kembali':'Main Pancing Pintar'}</button></div>`);
  $('#oReturn').onclick=()=>configure(7);
  for(let el of modal.querySelectorAll('[data-id]'))OceanArt.portrait(el,+el.dataset.id);
  const canvas=$('#fishBook>canvas'),low=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last=-100;
  function animate(t){
   if(!modal.open||!canvas.isConnected)return;
   if(t-last>40){OceanArt.aquarium(canvas,swimmers,low?2:t/1000);last=t}
   collectionFrame=requestAnimationFrame(animate)
  }
  modal.scrollTop=0;animate(0)
 }
 function configure(t){
  OceanArt.preload();
  cancelAnimationFrame(collectionFrame);
  const saved=user.ocean?.checkpoint;
  const option=(label,key,list,active)=>`<h4>${label}</h4><div class="levels">${list.map((name,i)=>`<label><input type="radio" name="${key}" value="${i}" ${active===i?'checked':''}><span>${name}</span></label>`).join('')}</div>`;
  popup('Pancing Pintar',`<form id="fishSetup">
   <div class="o-banner"><b>OCEAN EXPLORER · 10 MISI</b>
   ${[0,19,32,31].map(id=>`<canvas width="210" height="156" data-life="${id}"></canvas>`).join('')}</div>
   <p>Ketuk ikan dengan jawaban benar. Saat ikan menyambar, tahan dan lepas <b>Gulung</b> agar penanda tetap di zona hijau. <b>⚡ Tersengat?</b> Tahan panah yang menyala sebelum umpan lepas.</p>
   <button type="button" id="aquariumLink">🐠 Akuarium Saya · ${book().filter(Boolean).length}/${Fish.names.length} ${icon('right',15)}</button>
   ${saved?`<button type="button" id="fishContinue">Lanjut misi ${saved.i+1} · ${Fish.zones[Fish.zone(saved.i)]} ›</button>`:''}
   <label for="choose">Topik</label><select name="topic" id="choose">${topics.map((x,i)=>`<option value="${i}" ${t===i?'selected':''}>${i===7?'Campuran':x}</option>`).join('')}</select>
   ${option('Kesulitan soal','level',levels,user.level)}
   ${option('Kondisi laut','mode',levelsSea,user.ocean?.mode||0)}
   <small id="seaGuide"></small><button class="primary wide">${icon('play',16)} ${saved?'Mulai dari awal':'Mulai Bermain'}</button>
  </form>`);
  for(let el of modal.querySelectorAll('[data-life]'))OceanArt.portrait(el,+el.dataset.life);
  const form=$('#fishSetup');modal.scrollTop=0;
  const guide=()=>say('#seaGuide',['5 umpan · Ikan santai dan tali lebih kuat','4 umpan · Ikan lincah dan arus berubah','3 umpan · Tarikan kuat dan hiu muncul lebih awal'][form.elements.mode.value]);
  guide();form.onchange=guide;
  $('#aquariumLink').onclick=()=>collection(true);
  if(saved)$('#fishContinue').onclick=()=>start({...saved});
  form.onsubmit=e=>{
   e.preventDefault();
   let {topic,level,mode}=form.elements;
   const launch=()=>start(newRun(+topic.value,+level.value,+mode.value));
   if(!saved)return launch();
   popup('Mulai dari awal?',`<p>Simpanan misi ${saved.i+1} akan diganti. Ikan, koin, dan bintang yang sudah didapat tetap tersimpan.</p><button id="replaceFish" class="primary wide">Mulai ekspedisi baru</button><button id="keepFish" class="plain wide">Kembali</button>`);
   $('#replaceFish').onclick=launch;$('#keepFish').onclick=()=>configure(t)
  }
 }
 function newRun(topic,level,mode){
  return {topic,level,mode,i:0,bait:5-mode,score:0,coins:0,review:[],mistake:false,deck:[...shuffled([0,1,2,3,4,5,6]),...shuffled([0,1,2,3,4,5,6]).slice(0,3)]}
 }
 function start(run){
  dispose();modal.close();session=null;current=2;user.level=run.level;
  const {mode,level,topic}=run,stock=5-mode;
  user.ocean??={fish:Fish.inventory(),gold:0,wins:0,best:0};const stats=user.ocean;stats.mode=mode;stats.fish=book();
  const R=live={abort:new AbortController(),frame:0},on=(el,k,fn)=>el.addEventListener(k,fn,{signal:R.abort.signal});
  document.body.classList.add('in-battle');main.className='battle ocean';window.scrollTo(0,0);
  main.innerHTML=`<div class="b-head">
   <div class="b-life"><div class="b-map"></div><div id="bait"></div></div>
   <button id="mathCard" aria-label="Petunjuk soal"><span id="wave"></span><strong id="formula"></strong><i>?</i></button>
   <div class="b-info"><b id="gold"></b><button id="bSound" aria-label="Atur suara"></button><button id="expand" aria-label="Layar penuh">⛶</button><button id="pause" aria-label="Jeda">Ⅱ</button></div>
   </div>
   <section class="bay"><canvas tabindex="-1" aria-label="Area memancing. Ketuk ikan atau tekan 1 sampai 4 dari atas."></canvas><div class="seaNotice" hidden></div></section>
   <div class="reelDeck">
    <div class="helm"><button data-hold="left" aria-label="Ke kiri">${icon('back',23)}</button><button data-hold="right" aria-label="Ke kanan">${icon('back',23)}</button></div>
    <div class="readout"><b id="seaStatus" role="status"></b><small id="seaSub"></small>
    <div id="lineMeter" hidden><div class="lineTrack"><i></i></div><div class="gaugeWords"><span>Kendur</span><span>Aman</span><span>Putus</span></div></div></div>
    <div class="reels"><button data-hold="down" aria-label="Ulur"><span>↓</span>Ulur</button><button data-hold="up" aria-label="Gulung"><span>↑</span>Gulung</button></div>
   </div>
   <div class="b-layer" hidden><section class="b-menu"></section></div>`;
  const layer=$('.b-layer'),menu=$('.b-menu'),canvas=$('.bay canvas'),bay=$('.bay'),note=$('.seaNotice'),meter=$('#lineMeter'),needle=$('.lineTrack i');
  const keys={},holds=new Map(),buttons=Array.from(main.querySelectorAll('[data-hold]'));
  let sim,art,q,state='play',previous=0,alertUntil=0,stepAt=0,remaining=0,delay=0;
  function checkpoint(){
   stats.checkpoint=run.i<10&&run.bait>0&&(run.i||run.mistake||run.bait<stock)?JSON.parse(JSON.stringify(run)):null;
   save()
  }
  function reset(){
   holds.clear();
   for(let key of ['up','down','left','right'])keys[key]=false;
   buttons.forEach(el=>el.classList.remove('pressed'))
  }
  function flash(s,d=2){
   note.hidden=false;note.textContent=s;alertUntil=sim.t+d
  }
  function top(){
   say('#wave','MISI '+(run.i+1)+' / 10');say('.ocean .b-map',Fish.zones[sim.zone]);
   say('#bait','Umpan '+run.bait+'/'+stock);say('#gold','🪙 '+run.coins);
   $('#formula').innerHTML=q.expr.includes('?')?'Bagian berwarna? '+q.pic.match(/<div class="parts".*?<\/div>/)?.[0]:q.expr+' = ?';
   $('#bSound').innerHTML=icon(db.sound?'sound':'mute',19)
  }
  function hud(){
   if(sim.t> alertUntil)note.hidden=true;
   if(state==='land'){say('#seaStatus','Ikan tertangkap!');meter.hidden=true;return}
   const shock=sim.stun>0;
   main.classList.toggle('shock',shock);
   for(const b of buttons){
    const k=b.dataset.hold;
    b.classList.toggle('rescue',shock&&k===(sim.direction===1?'right':'left'))
   }
   if(shock){
    const seconds=sim.stun.toFixed(1).replace('.',',');
    const dir=sim.direction===1?'kanan →':'kiri ←';
    meter.hidden=true;$('#seaSub').hidden=false;
    say('#seaStatus','⚡ Tahan panah '+dir);
    say('#seaSub',seconds+' detik lagi · Bebas '+Math.floor(sim.escape*100)+'%');
    main.classList.remove('biting');return
   }
   const reel=!!sim.catch;
   meter.hidden=!reel;$('#seaSub').hidden=reel;
   if(reel){needle.style.left=(100*sim.tension)+'%'}
   let title='Pilih ikan jawabanmu',sub='Ketuk ikan atau arahkan kail sendiri';
   if(sim.state==='recover'){title='Menarik kembali kail…';sub='Siapkan lemparan berikutnya'}
   else if(sim.aim){title='Membidik ikan '+sim.aim.answer;sub='Perahu dan kail mengikuti sasaran'}
   else if(reel){
    title=!sim.started?'Tahan Gulung untuk menarik':sim.tension>.69?'Lepas Gulung sekarang!':sim.tension<.20?'Tahan Gulung sekarang!':keys.up?'Tarik… jaga di hijau':'Tahan Gulung lagi';
   }else if(sim.flow)sub='Arus '+(sim.current>0?'ke kanan →':'ke kiri ←')+' · Ketuk ikan untuk membidik';
   if(sim.surge>0&&sim.started)title=sim.tension>.51?'Lepas! Ikan meronta!':sim.tension<.20?'Tahan Gulung sekarang!':'Ikan meronta! Jaga di hijau';
   if(sim.charge&&!reel){title='⚡ Awas sengatan!';sub='Jauhi lingkaran merah muda'}
   if(sim.wrap>0)title='Ketuk Gulung '+sim.wrap+'× lagi!';
   say('#seaStatus',title);say('#seaSub',sub);
   main.classList.toggle('biting',reel||sim.wrap>0)
  }
  function next(){
   reset();layer.hidden=true;state='play';note.hidden=true;alertUntil=0;stepAt=0;delay=0;
   let t=topic===7?run.deck[run.i]:topic,n;
   for(let k=0;k<20;k++){n=makeQuestion(t,level,false);if(!q||n.expr!==q.expr||n.answer!==q.answer)break}
   q=n;sim=new Fish(run.i,mode,q,stats.fish,notify);sim.shockLimit+=.5*(window.Rewards?.tier(user,1)||0);art=OceanArt.scene(canvas,sim);
   top();hud();checkpoint();tone([392,523,659]);
   if(run.i===(mode?0:1))flash('⚡ Jauhkan kail dan tali dari ubur-ubur.',3);
   if(run.i===4)flash('Terlilit gurita? Ketuk Gulung 3 kali.',3);
   if(run.i===(mode===2?3:6))flash('Hiu datang! Jauhi jalur merah.',3);
   if(run.i===9)flash('Misi terakhir · Kejar ikan legendaris!',3);
   previous=performance.now()
  }
  function notify(k,value){
   if(k==='aim'){tone([370,470]);note.hidden=true}
   if(k==='bite'){
    reset();tone([587,740,880]);art.burst();flash('Ikan menyambar! Tahan Gulung.',2.1)
   }
   if(k==='shock'){
    reset();tone([440,123,370,92]);flash('⚡ Tersengat! Tahan '+(value>0?'kanan →':'kiri ←'),sim.shockLimit);hud()
   }
   if(k==='escape'){
    reset();tone([410,640,880]);art.burst();flash(value?'Bebas! Tahan Gulung lagi.':'Bebas! Ketuk ikan lagi.',2);hud()
   }
   if(k==='surge'){tone([275,206]);if(sim.shark.phase!=='warn')flash('Ikan meronta! Awas tali putus.',.85)}
   if(k==='warn'){tone([220,185]);flash('Hiu! Keluar dari jalur merah.',1.25)}
   if(k==='wrap'){reset();tone([270,195]);flash('Lepaskan gurita! Ketuk Gulung 3×.',2)}
   if(k==='wiggle')tone([390+70*(3-value)]);
   if(k==='clear'){flash('Kail bebas!',1);tone([600,700])}
   if(k==='wrong'){
    run.mistake=true;checkpoint();tone([380,290]);
    show('wrong','Coba lagi',`<p>Ikan bernomor ${value.answer} belum tepat. ${q.hint}</p>${q.pic}`)
   }
   if(k==='loss'){
    note.hidden=true;hud();run.bait--;checkpoint();say('#bait','Umpan '+run.bait+'/'+stock);
    tone([380,290,185]);
    if(!run.bait)return summary(false,value);
    show('loss','Umpan terlepas',`<p>${value}</p><p>Sisa umpan ${run.bait}. Kamu masih bisa mendapatkan bintang untuk soal ini.</p>`)
   }
   if(k==='land'){
    art.burst();reset();state='land';delay=.5;hud();
    const id=value.sp,novel=!stats.fish[id],right=!run.mistake,coins=(right?10:5)+[0,2,5,10][id%4];
    stats.fish[id]++;stats.gold+=coins;run.coins+=coins;user.stats[q.t][1]++;window.Rewards?.record(user,right);
    if(right){user.stats[q.t][0]++;run.score++}
    else run.review.push({expr:q.expr,answer:q.answer,reason:q.reason});
    run.mistake=false;run.i++;stats.best=Math.max(stats.best,run.score);
    if(run.i===10){stats.wins++;user.played[1]++;user.rounds++;if(run.score===10)user.perfect++}
    checkpoint();say('#gold','🪙 '+run.coins);tone([523,659,784,1047]);note.hidden=true;
    remaining={id,novel,right,coins};
   }
  }
  function landed(){
   const {id,novel,right,coins}=remaining;
   show('caught',novel?'Koleksi baru!':'Ikan tertangkap!',`<canvas class="caughtFish" width="270" height="172"></canvas>
    <h3>${Fish.names[id]}</h3><div class="oStyle">${Fish.styles[Fish.style(id)]} · ${Fish.zones[sim.zone]}</div><div class="oPrize">${Fish.tiers[id%4]} · ${right?'★ +1 · ':''}+${coins} koin</div>
    <p>${q.expr.includes('?')?'Bagian berwarna':q.expr} = <b>${q.answer}</b></p>
    <details><summary>Cara menghitung</summary>${q.pic}${q.reason}</details>`);
   OceanArt.portrait($('.caughtFish'),id)
  }
  function summary(win,reason=''){
   const review=win?run.review:[...run.review,q];
   show('finish',win?'Ekspedisi selesai!':'Umpan habis',`<div class="emblem">${win?'🏆':'🎣'}</div>
   <p>${reason}</p><p>${run.i} dari 10 misi · ★ ${run.score} · 🪙 ${run.coins}</p>
   ${review.map(a=>`<details><summary>${a.expr} → ${a.answer}</summary>${a.reason}</details>`).join('')}`)
  }
  function show(kind,title,body){
   reset();state=kind;layer.hidden=false;
   let label=kind==='caught'?(run.i<10?'Misi berikutnya':'Lihat hasil'):kind==='finish'?'Main lagi':'Lanjutkan';
   menu.innerHTML=`<h2>${title}</h2>${body}
    <button class="primary wide" id="oResume">${label}</button>
    ${kind==='pause'?`<details open><summary>Cara bermain</summary><ul>
     <li>Ketuk ikan atau tekan 1–4 sesuai urutan ikan dari atas. Tunggu kail sampai di sasaran.</li>
     <li>Kemudi manual memakai ← → atau A/D. Tahan ↓ atau S untuk mengulur, ↑ atau W atau Spasi untuk menggulung.</li>
     <li>Setelah ikan menyambar, tahan Gulung sampai mendekati jingga. Lepas sebentar lalu tahan lagi sebelum tali kendur.</li>
     <li>Ketika ikan meronta, tegangan naik lebih cepat. Lepas Gulung sebentar jika penanda mendekati jingga.</li>
     <li>⚡ Ubur-ubur bisa menyengat kail atau tali. Tahan kemudi yang menyala sampai bebas. Jika terlambat, satu umpan hilang. Ubur-ubur yang memudar tidak menyengat selama 9 detik.</li>
     <li>Jauhi karang. Ketuk Gulung tiga kali jika gurita melilit. Hindari serangan hiu dengan mengubah kedalaman.</li>
     <li>Ketuk soal untuk bantuan. Koin dan ikan tersimpan setelah setiap tangkapan.</li></ul></details>`:''}
    ${kind==='finish'?'<button class="plain wide" id="oView">Lihat Akuarium</button>':''}
    <button id="oLeave" class="plain wide">Keluar ke Mini Game</button>`;
   $('#oResume').onclick=()=>{
    if(kind==='caught')return run.i<10?next():summary(true);
    if(kind==='finish')return start(newRun(topic,level,mode));
    resume()
   };
   if($('#oView'))$('#oView').onclick=()=>{render(3);collection()};
   $('#oLeave').onclick=()=>render(2);$('#oResume').focus({preventScroll:true});menu.scrollTop=0
  }
  function resume(){
   if(!['pause','help','wrong','loss'].includes(state))return;
   layer.hidden=true;state='play';previous=performance.now();canvas.focus({preventScroll:true})
  }
  function pause(help=false){
   if(state!=='play')return;
   if(help)show('help','Petunjuk Milo',`<h3>${q.expr}</h3>${q.pic}<p>${q.hint}</p>`);
   else show('pause','Permainan dijeda',`<p>${Fish.zones[sim.zone]} · Misi ${run.i+1}<br>${topics[q.t]} · ${levels[level]} · ${levelsSea[mode]}</p>`)
  }
  function press(dir,id){
   if(state!=='play'||holds.has(id))return;
   if(sim.stun&&dir!=='left'&&dir!=='right')return;
   if(dir==='up'&&sim.wrap){sim.wiggle();return}
   holds.set(id,dir);keys[dir]=true;
   buttons.find(b=>b.dataset.hold===dir).classList.add('pressed')
  }
  function lift(id){
   const dir=holds.get(id);if(!dir)return;
   holds.delete(id);
   if([...holds.values()].includes(dir))return;
   keys[dir]=false;buttons.find(b=>b.dataset.hold===dir).classList.remove('pressed')
  }
  for(let el of buttons){
   on(el,'pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);press(el.dataset.hold,e.pointerId)});
   on(el,'lostpointercapture',e=>lift(e.pointerId));
   on(el,'contextmenu',e=>e.preventDefault())
  }
  const dirs={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',Space:'up',ArrowDown:'down',KeyS:'down'};
  on(window,'keydown',e=>{
   if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)state==='play'?pause():resume();return}
   if(state!=='play')return;
   if(dirs[e.code]){e.preventDefault();if(!e.repeat)press(dirs[e.code],e.code)}
   if(!e.repeat&&/^(Digit|Numpad)[1-4]$/.test(e.code))sim.aimAt(sim.fish[+e.code.slice(-1)-1])
  });
  on(window,'keyup',e=>lift(e.code));
  on(canvas,'pointerdown',e=>{
   if(state!=='play')return;
   const p=art.touch(e);
   if(p.fish)sim.aimAt(p.fish);else sim.steer(p.x)
  });
  $('#pause').onclick=()=>pause();$('#mathCard').onclick=()=>pause(true);
  $('#bSound').onclick=()=>{db.sound=!db.sound;save();top();tone([620])};
  if(!main.requestFullscreen||!document.fullscreenEnabled)$('#expand').hidden=true;
  $('#expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await main.requestFullscreen()}catch{flash('Mode layar penuh tidak tersedia.')}};
  on(window,'blur',()=>pause());on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  function loop(t){
   if(live!==R)return;
   let dt=Math.min(.10,Math.max(0,(t-previous)/1000));previous=t;
   if(state==='play'){
    while(dt>0&&state==='play'){
     let portion=Math.min(.016,dt);
     sim.step(portion,keys);dt-=portion
    }
    if(sim.t>=stepAt){hud();stepAt=sim.t+.04}
    art.draw()
   }else if(state==='land'){
    sim.t+=dt;art.draw();delay-=dt;
    if(delay<=0)landed()
   }
   R.frame=requestAnimationFrame(loop)
  }
  R.resize=new ResizeObserver(()=>art?.resize());R.resize.observe(bay);next();loop(performance.now())
 }
 return {configure,collection,dispose}
})();
