'use strict';
window.Orbit=(()=>{
 const Game=OrbitBattle,modes=['Santai','Seru','Ekstrem'];
 let active;
 const say=(s,v)=>{if($(s).textContent!==String(v))$(s).textContent=v};
 const eq=q=>q.expr.includes('?')?'Bagian berwarna':q.expr;
 function dispose(){
  if(!active)return;
  cancelAnimationFrame(active.frame);active.stop.abort();active.observer.disconnect();
  if(document.fullscreenElement===main)document.exitFullscreen().catch(()=>{});
  document.body.classList.remove('in-battle');active=null
 }
 function configure(topic){
  OrbitArt.load();
  const stats=user.orbit||{},saved=stats.checkpoint;
  const radios=(key,labels,choice)=>`<div class="levels">${labels.map((label,k)=>`<label><input type="radio" name="${key}" value="${k}" ${k===choice?'checked':''}><span>${label}</span></label>`).join('')}</div>`;
  popup('Roket Bintang',`<form id="hangar">
    <p>Geser roket untuk membidik. Tembakan otomatis membuka sasaran angka. Pilih hasil hitungan untuk menghancurkan inti musuh.</p>
    ${saved?`<button type="button" id="resumeTrip">Lanjut misi ${saved.i+1} · ${Game.sectors[Game.sector(saved.i)]} ›</button>`:''}
    <h4>Pilih roket</h4>
    ${radios('ship',Game.ships.map((name,k)=>`<canvas width="184" height="137" data-ship="${k}"></canvas>${name}<small>${['Tembak cepat','Gesit','Nyawa +1'][k]}</small>`),stats.ship||0)}
    <label for="choose">Topik</label>
    <select name="topic" id="choose">${[...topics.slice(0,7),'Campuran'].map((v,i)=>`<option value="${i}" ${i===topic?'selected':''}>${v}</option>`).join('')}</select>
    <h4>Kesulitan soal</h4>${radios('level',levels,user.level)}
    <h4>Kecepatan musuh</h4>${radios('mode',modes,stats.mode||0)}
    <small id="launchInfo"></small>
    <button class="primary wide">${icon('play',16)} ${saved?'Mulai dari awal':'Mulai Bermain'}</button>
   </form>`);
  modal.scrollTop=0;
  const form=$('#hangar');
  for(const c of form.querySelectorAll('[data-ship]'))OrbitArt.portrait(c,+c.dataset.ship);
  form.onchange=()=>say('#launchInfo',Game.health(+form.elements.mode.value,+form.elements.ship.value)+' nyawa · 10 misi · 3 bos');
  form.onchange();
  if(saved)$('#resumeTrip').onclick=()=>start(JSON.parse(JSON.stringify(saved)));
  form.onsubmit=e=>{
   e.preventDefault();
   const {topic,level,mode,ship}=form.elements;
   const run=newRun(+topic.value,+level.value,+mode.value,+ship.value);
   if(!saved)return start(run);
   popup('Mulai perjalanan baru?',`<p>Simpanan misi ${saved.i+1} akan diganti. Bintang dan koin tetap tersimpan.</p><button id="freshTrip" class="primary wide">Mulai perjalanan baru</button><button id="keepTrip" class="plain wide">Kembali</button>`);
   $('#freshTrip').onclick=()=>start(run);$('#keepTrip').onclick=()=>configure(+topic.value)
  }
 }
 function newRun(topic,level,mode,ship){
  const deck=[...shuffled([0,1,2,3,4,5,6]),...shuffled([0,1,2,3,4,5,6]).slice(0,3)];
  return {topic,level,mode,ship,deck,score:0,i:0,hp:Game.health(mode,ship),coins:0,review:[],tried:[],phase:'ready'}
 }
 function start(run){
  dispose();modal.close();session=null;current=2;user.level=run.level;
  const stats=user.orbit??={best:0,wins:0,gold:0};
  const {level,ship,mode,topic}=run,maxHP=Game.health(mode,ship);
  stats.ship=ship;stats.mode=mode;
  const task=active={stop:new AbortController()},on=(el,key,fn)=>el.addEventListener(key,fn,{signal:task.stop.signal});
  document.body.classList.add('in-battle');main.className='battle orbit';window.scrollTo(0,0);
  main.innerHTML=`<div class="b-head">
   <div class="b-life"><div class="b-map"></div><div id="hearts"></div></div>
   <button id="mathCard" aria-label="Petunjuk soal"><span id="wave"></span><strong id="formula"></strong><i>?</i></button>
   <div class="b-info"><b id="gold"></b><button id="bSound" aria-label="Atur suara"></button><button id="expand" aria-label="Layar penuh">⛶</button><button id="pause" aria-label="Jeda">Ⅱ</button></div>
   </div>
   <section class="orbitField">
    <canvas tabindex="-1" aria-label="Arena. Geser roket atau gunakan tombol panah. Spasi untuk perisai."></canvas>
    <div class="missionHUD"><strong id="missionName"></strong><div class="enemyBar"><i></i></div></div>
    <div class="signal" role="status" hidden></div>
    <div class="opener"><button id="takeoff">${icon('play',17)} Terbang</button><span>Geser untuk membidik · Tembak otomatis</span></div>
    <div class="coreLock" hidden><b>Pilih jawaban untuk menembak inti</b><div class="codes"></div></div>
   </section>
   <div class="orbitKeys">
    <div class="jetKeys"><button data-jet="left" aria-label="Ke kiri">${icon('back')}</button><button data-jet="right" aria-label="Ke kanan">${icon('right')}</button></div>
    <div class="radioPilot"><b></b><small></small></div>
    <button id="pulse"><svg width="20" height="23" viewBox="0 0 22 24"><path d="M11 2 20 6V11Q19 18 11 22Q3 18 2 11V6Z" stroke="white" fill="#85edff55" stroke-width="2"/></svg><span>Perisai</span></button>
   </div>
   <div class="b-layer" hidden><section class="b-menu"></section></div>`;
  const canvas=$('.orbitField canvas'),layer=$('.b-layer'),menu=$('.b-menu'),signal=$('.signal'),pulse=$('#pulse'),cards=$('.coreLock');
  let game,art,q,previous=0,paused='',alertUntil=0,drag=null,keys={},lastHud=-1;
  const bindings=new Map();
  function saveRun(){
   stats.checkpoint=run.i<10?JSON.parse(JSON.stringify(run)):null;save()
  }
  function reset(){
   drag=null;keys={};bindings.clear();if(game)game.goal=null;
   for(const b of main.querySelectorAll('[data-jet]'))b.classList.remove('pressed')
  }
  function note(s,d=1.5){
   signal.hidden=false;signal.textContent=s;alertUntil=game.clock+d
  }
  function top(){
   say('#wave','MISI '+(run.i+1)+' / 10');
   say('.orbit .b-map',Game.sectors[game.sector]);
   $('#hearts').innerHTML='♥'.repeat(run.hp)+'<span>'+'♥'.repeat(maxHP-run.hp)+'</span>';
   $('#hearts').setAttribute('aria-label',run.hp+' nyawa');
   say('#gold','🪙 '+run.coins);
   $('#bSound').innerHTML=icon(db.sound?'sound':'mute',19);
   $('#formula').innerHTML=q.expr.includes('?')?'Bagian berwarna? '+q.pic.match(/<div class="parts".*?<\/div>/)?.[0]:q.expr+' = ?'
  }
  function hud(){
   const g=game,ready=g.phase==='ready',combat=g.phase==='play',code=g.phase==='code';
   $('.opener').hidden=!ready;cards.hidden=!code;
   $('.missionHUD').hidden=!(ready||combat);
   if(g.clock>alertUntil||!combat)signal.hidden=true;
   $('.enemyBar i').style.width=100*g.remaining/g.max+'%';
   pulse.disabled=!combat||g.cool>0;
   say('#pulse span',g.shield?'Aktif '+Math.ceil(g.shield)+' dtk':g.cool?Math.ceil(g.cool)+' dtk':'Perisai');
   const warning=g.laser&&g.laser.delay>0;
   let title=ready?(game.boss||'Siap terbang?'):code?'Waktu berhenti':g.phase==='finish'?'Sasaran terkunci!':warning?'Hindari jalur merah!':g.shield?'Perisai aktif':g.rapid?'Tembakan ganda':'Bidik kapal musuh';
   say('.radioPilot b',title);
   say('.radioPilot small',code?'Ketuk hasilnya atau tekan 1–4':combat?'Geser roket · Spasi untuk perisai':'Panah atau WASD · Seret di arena');
   for(const b of main.querySelectorAll('[data-jet]'))b.disabled=!(ready||combat)
  }
  function next(){
   reset();paused='';layer.hidden=true;signal.hidden=true;alertUntil=0;
   const subject=topic===7?run.deck[run.i]:topic;
   // Keep the exercise and answer order on resume, including disabled attempts.
   if(!run.q){
    let n;
    for(let i=0;i<15;i++){n=makeQuestion(subject,level);if(!q||n.expr!==q.expr||n.answer!==q.answer)break}
    run.q={t:n.t,expr:n.expr,pic:n.pic,hint:n.hint,answer:n.answer,reason:n.reason,opts:n.opts}
   }
   q=run.q;game=new Game(run,q,notify);game.gear=window.Rewards?.tier(user,3)||0;art=OrbitArt.scene(canvas,game);
   $('.codes').innerHTML=q.opts.map((v,k)=>`<button data-code="${k}" ${run.tried.includes(k)?'disabled':''}><small>${k+1}</small>${v}</button>`).join('');
   for(let b of cards.querySelectorAll('[data-code]'))b.onclick=()=>{if(!paused)game.choose(+b.dataset.code)};
   say('.opener span',({3:'Hindari tiga peluru yang menyebar',6:'Hancurkan ranjau pengejar',9:'Awas dua jalur laser sekaligus'})[run.i]||'Geser untuk membidik · Tembak otomatis');
   say('#missionName',game.boss?'BOS · '+game.boss:'Pertahanan musuh');
   top();hud();saveRun();art.draw(0);lastHud=-1;previous=performance.now();canvas.focus({preventScroll:true})
  }
  function notify(k,v){
   if(k==='launch'){tone([330,494,659]);hud()}
   if(k==='strike'){art.puff(v,4,'#84edff')}
   if(k==='spark')art.puff(v,14);
   if(k==='boom'){art.puff(v,42);tone([164,98])}
   if(k==='warn'){note(game.laser.lanes.length>1?'Laser ganda! Hindari kedua jalur.':'Laser! Jauhi jalur merah.',game.laser.delay);tone([220,370,220])}
   if(k==='shield'||k==='rapid'){tone([659,880]);note(k==='shield'?'Perisai aktif!':'Tembakan ganda!')}
   if(k==='hit'||k==='lost'){
    art.puff(game.p,23,'#ff5467');tone([190,110]);top();
    if(k==='hit'){note('Terkena! −1 nyawa',1.1);saveRun()}
    else{
     run.hp=maxHP;saveRun();
     show('lost','Roket perlu diperbaiki',`<p>Mulai lagi dari misi ${run.i+1} dengan nyawa penuh. Koin dan bintangmu aman.</p>`,'Ulangi misi')
    }
   }
   if(k==='code'){reset();hud();tone([392,494,659]);saveRun()}
   if(k==='wrong'){
    $('[data-code="'+v+'"]').disabled=true;tone([247,165]);saveRun();
    show('wrong','Coba hitung lagi',`<p>${q.opts[v]} belum tepat. ${q.hint}</p>${q.pic}`,'Pilih lagi')
   }
   if(k==='lock'){reset();tone([730,880,1100]);hud()}
   if(k==='won')reward()
  }
  function reward(){
   const cleanHit=!run.tried.length,coins=(cleanHit?10:5)+(game.boss?15:0);
   user.stats[q.t][1]++;window.Rewards?.record(user,cleanHit);stats.gold+=coins;run.coins+=coins;
   if(cleanHit){run.score++;user.stats[q.t][0]++}else run.review.push({expr:eq(q),answer:q.answer,reason:q.reason});
   const restore=cleanHit&&run.hp<maxHP&&run.i<9;if(restore)run.hp++;
   run.i++;run.phase='ready';run.tried=[];delete run.q;
   stats.best=Math.max(stats.best,run.score);
   if(run.i===10){stats.wins++;user.rounds++;user.played[3]++;if(run.score===10)user.perfect++}
   saveRun();say('#gold','🪙 '+run.coins);tone([494,622,740,988]);
   show('pass',game.boss?game.boss+' kalah!':'Misi '+run.i+' berhasil!',`<canvas class="shipMedal" width="255" height="169"></canvas>
    <h3>${eq(q)} = ${q.answer}</h3><div class="prize">${cleanHit?'★ +1 · ':''}+${coins} koin${restore?' · ♥ +1':''}</div>
    <details><summary>Cara menghitung</summary>${q.pic}${q.reason}</details>`,run.i===10?'Lihat hasil':'Misi berikutnya');
   OrbitArt.portrait($('.shipMedal'),ship)
  }
  function summary(){
   show('end','Galaksi terselamatkan!',`<div class="emblem">🏆</div><p>10 misi · 3 bos · ★ ${run.score} · 🪙 ${run.coins}</p>
    ${run.review.map(a=>`<details><summary>${a.expr} → ${a.answer}</summary>${a.reason}</details>`).join('')}`,'Main lagi')
  }
  function resume(){
   if(!['pause','help','wrong'].includes(paused))return;
   paused='';layer.hidden=true;previous=performance.now();canvas.focus({preventScroll:true})
  }
  function show(kind,title,body,label){
   reset();paused=kind;layer.hidden=false;
   menu.innerHTML=`<h2>${title}</h2>${body}<button class="primary wide" id="rNext">${label}</button>
    <button class="plain wide" id="rExit">Keluar ke Mini Game</button>`;
   $('#rNext').onclick=()=>{
    if(kind==='pass')return run.i===10?summary():next();
    if(kind==='lost')return next();
    if(kind==='end')return start(newRun(topic,level,mode,ship));
    resume()
   };
   $('#rExit').onclick=()=>render(2);$('#rNext').focus({preventScroll:true});menu.scrollTop=0
  }
  function pause(help=false){
   if(paused||game.phase==='finish')return;
   if(help)show('help','Petunjuk Milo',`<h3>${q.expr}</h3>${q.pic}<p>${q.hint}</p>`,'Lanjutkan');
   else show('pause','Permainan dijeda',`<p>${Game.ships[ship]} · Misi ${run.i+1} · ${modes[mode]}<br>${topics[q.t]} · ${levels[level]}</p>
    <ul><li>Seret roket atau gunakan panah dan WASD. Arahkan garis bidik ke musuh untuk menembak otomatis.</li>
    <li>Jauhi peluru merah, ranjau, asteroid, dan jalur laser. Tekan Perisai atau Spasi untuk berlindung.</li>
    <li>Ambil perisai biru untuk berlindung atau petir ungu untuk menembak dua kali lebih cepat.</li>
    <li>Setelah pertahanan runtuh, ketuk jawaban atau tekan angka 1–4 dari kiri. Jawaban langsung tepat memulihkan satu nyawa.</li></ul>`,'Lanjutkan')
  }
  $('#takeoff').onclick=()=>{game.start();canvas.focus({preventScroll:true})};
  pulse.onclick=()=>{if(!paused)game.pulse()};
  $('#pause').onclick=()=>pause();$('#mathCard').onclick=()=>pause(true);
  $('#bSound').onclick=()=>{db.sound=!db.sound;save();top();tone([660])};
  if(!main.requestFullscreen||!document.fullscreenEnabled)$('#expand').hidden=true;
  $('#expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await main.requestFullscreen()}catch{note('Layar penuh tidak tersedia.')}};
  const steer=e=>{
   if(paused||drag!==e.pointerId)return;
   const rect=canvas.getBoundingClientRect();
   game.steer((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height-.065)
  };
  on(canvas,'pointerdown',e=>{if(drag!=null||paused)return;drag=e.pointerId;canvas.setPointerCapture(drag);steer(e)});
  on(canvas,'pointermove',steer);on(canvas,'lostpointercapture',e=>{if(drag===e.pointerId)drag=null});
  on(canvas,'contextmenu',e=>e.preventDefault());
  function push(id,dir){
   if(paused||!['ready','play'].includes(game.phase))return;
   game.start();bindings.set(id,dir);keys[dir]=true;main.querySelector('[data-jet="'+dir+'"]')?.classList.add('pressed')
  }
  function lift(id){
   const dir=bindings.get(id);if(!dir)return;bindings.delete(id);
   if([...bindings.values()].includes(dir))return;
   keys[dir]=false;main.querySelector('[data-jet="'+dir+'"]')?.classList.remove('pressed')
  }
  for(const b of main.querySelectorAll('[data-jet]')){
   on(b,'pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);push(e.pointerId,b.dataset.jet)});
   on(b,'lostpointercapture',e=>lift(e.pointerId))
  }
  const dirs={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down'};
  on(window,'keydown',e=>{
   if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)paused?resume():pause();return}
   if(paused)return;
   if(dirs[e.code]){e.preventDefault();if(!e.repeat)push(e.code,dirs[e.code])}
   if(e.code==='Space'){e.preventDefault();if(!e.repeat)game.phase==='ready'?game.start():game.pulse()}
   if(!e.repeat&&/^(Digit|Numpad)[1-4]$/.test(e.code))game.choose(+e.code.slice(-1)-1)
  });
  on(window,'keyup',e=>lift(e.code));
  on(window,'blur',()=>pause());on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  function loop(t){
   if(task!==active)return;
   const dt=Math.max(0,Math.min((t-previous)/1000,.10));previous=t;
   if(!paused){
    for(let left=dt;left>0&&!paused;left-=.012)game.step(Math.min(.012,left),keys);
    art.draw(dt);
    if(t>lastHud&&!paused){hud();lastHud=t+65}
   }
   task.frame=requestAnimationFrame(loop)
  }
  task.observer=new ResizeObserver(()=>{if(art){art.resize();art.draw(0)}});
  task.observer.observe(canvas);next();loop(performance.now())
 }
 return {configure,dispose}
})();
