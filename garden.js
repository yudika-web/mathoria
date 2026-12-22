'use strict';
window.Garden=(()=>{
 const G=StarGarden,speeds=['Santai','Normal','Ahli'],atlas=new Image();
 let live;
 function dispose(){
  if(!live)return;
  live.abort.abort();cancelAnimationFrame(live.frame);live=null;
  document.body.classList.remove('in-battle')
 }
 const zone=r=>G.names[Math.floor(r.stage/3)];
 function configure(){
  if(!atlas.src)atlas.src='art/lumi.webp';
  const old=user.garden?.checkpoint;
  const radio=(label,key,opts,val)=>`<h4>${label}</h4><div class="levels">${opts.map((v,i)=>`<label><input name="${key}" type="radio" value="${i}" ${i===val?'checked':''}><span>${v}</span></label>`).join('')}</div>`;
  popup('Labirin Bintang',`<form id="garden-setup">
   <div class="cover g5"><b>3 ZONA · 9 TAMAN</b></div>
   <p>Pandu Lumi ke bintang sesuai pola angka. Hindari landak dan nyalakan semua lentera untuk membuka gerbang.</p>
   ${old?`<button type="button" id="gResume" class="primary wide">Lanjut taman ${old.stage+1} · ${zone(old)}</button><small>${G.rules[old.pattern]||'Ekspedisi'} · ${levels[old.level]} · ${speeds[old.mode]}</small>`:''}
   <label for="gPattern">Pola bilangan</label>
   <select name="pattern" id="gPattern"><option value="3">Ekspedisi · Naik, turun, bergantian</option>${G.rules.map((t,i)=>`<option value="${i}">${t}</option>`).join('')}</select>
   ${radio('Tingkat soal','level',levels,user.level)}
   ${radio('Kecepatan landak','mode',speeds,user.garden?.mode??0)}
   <small id="gSpeed"></small>
   <button type="submit" class="${old?'plain':'primary'} wide">${icon('play',17)} ${old?'Ekspedisi baru':'Masuk taman'}</button>
   <button type="button" class="link" id="gTrial">Coba 1 taman tanpa menyimpan skor</button>
  </form>`);
  const form=$('#garden-setup');modal.scrollTop=0;
  function speed(){
   const i=+form.elements.mode.value;
   $('#gSpeed').textContent=G.hearts[i]+' nyawa · '+(i?'Landak terus bergerak.':'Ketuk bintang agar landak berhenti saat Lumi tiba.')
  }
  form.onchange=speed;speed();
  const fresh=(mode,pattern,level,trial=false)=>({mode,pattern,level,trial,stage:0,score:0,hp:G.hearts[mode],next:1,errors:0});
  $('#gTrial').onclick=()=>begin(fresh(0,0,0,true));
  if(old)$('#gResume').onclick=()=>begin(old);
  form.onsubmit=e=>{
   e.preventDefault();
   const d=new FormData(form),r=fresh(+d.get('mode'),+d.get('pattern'),+d.get('level'));
   if(!old)return begin(r);
   popup('Mulai dari awal?',`<p>Simpanan taman ${old.stage+1} akan diganti. Bintang dan koin yang sudah didapat tetap milikmu.</p><button class="primary wide" id="gNew">Mulai ekspedisi baru</button><button class="plain wide" id="gKeep">Kembali</button>`);
   $('#gNew').onclick=()=>begin(r);$('#gKeep').onclick=configure
  }
 }
 function begin(run){
  modal.close();dispose();current=2;session=null;
  const stats=run.trial?{}:(user.garden??={wins:0,gold:0,best:0});
  stats.mode=run.mode;stats.checkpoint=run;
  const state=live={abort:new AbortController()};
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:state.abort.signal});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('in-battle');main.className='garden-game';
  main.innerHTML=`<div class="gg-top">
   <button id="gBack" aria-label="Keluar dari taman">${icon('back')}</button>
   <div><strong id="gZone"></strong><small id="gLevel"></small></div>
   <span id="gHearts"></span><span id="gStars"></span>
   <button id="gSound"></button><button id="gPause" aria-label="Jeda">Ⅱ</button>
  </div>
  <div class="gg-frame"><canvas aria-label="Labirin Bintang. Ketuk bintang bernomor atau geser jari untuk berbelok."></canvas></div>
  <div class="gg-mission"><strong id="gRule"></strong><div id="gSum"></div><div id="gList"></div></div>
  <div id="gMsg" role="status"></div>
  <div class="gg-controls">
   <div class="gg-pad">${G.dirs.map((d,i)=>`<button data-turn="${d}" aria-label="${['Atas','Kanan','Bawah','Kiri'][i]}">${['↑','→','↓','←'][i]}</button>`).join('')}</div>
   <div class="gg-tools"><button id="gShield"></button><button id="gHelp">Panduan</button></div>
  </div>`;
  const canvas=main.querySelector('canvas'),guard=$('#gShield'),msg=$('#gMsg');
  let b,view,paused=false,prev=0,until=0,finger;
  const checkpoint=()=>{if(!run.trial)save()};
  const say=(text,d=2.5)=>{msg.textContent=text;until=b.time+d};
  function note(){
   if(G.done(b))return 'Ketuk gerbang hijau di atas untuk keluar.';
   if(!b.started)return 'Ketuk bintang berikutnya atau gunakan panah.';
   if(b.ice>0)return 'Landak melambat · '+Math.ceil(b.ice)+' dtk';
   if(b.warning)return 'Awas, pagar akan menutup!';
   return 'Hindari landak. Bunga es memperlambatnya.'
  }
  function hud(){
   $('#gZone').textContent=zone(run);$('#gLevel').textContent=run.trial?'Latihan':'Taman '+(run.stage+1)+' / 9';
   $('#gHearts').textContent='♥ '+run.hp;$('#gStars').textContent='★ '+run.score;
   const q=run.q;
   $('#gRule').textContent=G.rules[q.kind]+'  ·  '+q.steps.map(G.sign).join(' lalu ');
   $('#gSum').textContent=G.done(b)?'Gerbang terbuka!':G.current(b)+' '+G.sign(G.step(b))+' = ?';
   $('#gList').innerHTML=q.nums.map((v,i)=>`<span class="${i<run.next?'lit':i===run.next?'next':''}">${i<run.next?v:'?'}</span>`).join('');
  }
  function soundIcon(){
   $('#gSound').innerHTML=icon(db.sound?'sound':'mute');$('#gSound').setAttribute('aria-label',db.sound?'Matikan suara':'Aktifkan suara')
  }
  function guardUI(){
   const sec=Math.ceil(b.cool),label=sec?'Isi '+sec+' dtk':'Perisai';
   if(guard.textContent!==label){guard.textContent=label;guard.disabled=sec>0}
  }
  function paint(){view=gardenArt(canvas,b,atlas,reduced);view.draw()}
  function room(){
   if(run.hp<=0)run.hp=G.hearts[run.mode];
   b=G.make(run);paused=false;modal.close();prev=0;hud();paint();guardUI();checkpoint();say(note(),0)
  }
  function resume(){modal.close();paused=false;prev=0}
  function panel(title,content,actions,canResume=false){
   paused=true;finger=null;
   popup(title,`<div class="mine-panel">${content}${actions.map(([text],i)=>`<button data-action-g="${i}" class="wide ${i?'plain':'primary'}">${text}</button>`).join('')}</div>`);
   const close=modal.querySelector('.x');close.hidden=!canResume;close.onclick=canResume?resume:null;
   actions.forEach(([,fn],i)=>modal.querySelector('[data-action-g="'+i+'"]').onclick=fn);
   modal.scrollTop=0;modal.querySelector('[data-action-g]').focus({preventScroll:true})
  }
  const leave=()=>render(2),again=()=>{leave();configure()};
  function pause(help=false){
   if(paused)return;
   panel(help?'Panduan taman':'Jeda',help?`<p><b>Ikuti pola.</b> Hitung dari angka terakhir. Untuk pola bergantian, gunakan dua langkah secara bergiliran. Setiap jawaban tepat menyalakan satu lentera.</p>
   <p><b>Ketuk bintang.</b> Lumi menuju pilihanmu dan melewati angka lain. Di mode Santai, landak berhenti saat Lumi tiba di bintang pilihanmu.</p>
   <p><b>Berlari sendiri.</b> Geser jari, tekan panah atau WASD. Lumi mengambil angka yang dilalui. Pilih arah sebelum simpang. Gunakan terowongan ungu untuk menyeberang.</p>
   <p><b>Hindari landak.</b> Ungu mengejar, jingga memotong jalan. Bunga es memperlambat keduanya selama 4 detik. Tekan Perisai atau spasi untuk berlindung 2 detik. Pagar berkedip sebelum menutup.</p>`:
   run.trial?'<p>Latihan satu taman. Skor dan ekspedisi tersimpan tidak berubah.</p>':`<p>${zone(run)} · Taman ${run.stage+1} dari 9</p><p>Urutan angkamu tersimpan di perangkat ini. Saat kembali, Lumi mulai dari pos aman.</p>`,
   [['Lanjut bermain',resume],...(help?[]:[['Cara bermain',()=>{paused=false;pause(true)}]]),['Keluar ke Mini Game',leave]],true)
  }
  function pass(){
   const series=`<div class="gg-result">${run.q.nums.join(' → ')}</div>`;
   tone([520,660,790,1040]);
   if(run.trial)return panel('Latihan berhasil!',series+'<p>Lumi berhasil keluar. Coba tantangan sembilan taman untuk mengumpulkan bintang.</p>',[['Pilih ekspedisi',again],['Kembali ke Mini Game',leave]]);
   const first=!run.errors,t=run.q.kind===1?1:0,coin=first?4:2,complete=run.stage===8;
   user.stats[t][1]++;Rewards.record(user,first);
   if(first){run.score++;user.stats[t][0]++}
   stats.best=Math.max(stats.best,run.score);stats.gold+=coin;
   if(complete){
    stats.wins++;user.rounds++;user.played[5]=(user.played[5]||0)+1;
    if(run.score===9)user.perfect++;
    delete stats.checkpoint
   }else{
    run.stage++;run.next=1;run.errors=0;run.q=null;
    if(run.stage%3===0)run.hp=G.hearts[run.mode]
   }
   save();
   panel(complete?'Sembilan taman selesai!':'Lumi berhasil keluar!',series+`<p>${first?'Tepat! +1 bintang':'Urutan berhasil diperbaiki!'} · +${coin} koin taman</p>
    <p>${complete?'Kamu meraih '+run.score+' dari 9 bintang.':'Berikutnya · '+zone(run)+' · '+G.rules[run.pattern===3?Math.floor(run.stage/3):run.pattern]+(run.stage%3===0?' · Nyawa penuh!':'')}</p>`,
    [[complete?'Main lagi':'Masuk taman '+(run.stage+1),complete?again:room],['Kembali ke Mini Game',leave]])
  }
  function event([kind,v]){
   if(kind==='correct'){view.burst(v);hud();checkpoint();say(G.done(b)?note():'Tepat! Lanjutkan dari '+G.current(b)+'.',1);tone([620,820,980])}
   if(kind==='wrong'){checkpoint();tone([310,225]);say(v+' belum tepat. Coba '+G.current(b)+' '+G.sign(G.step(b))+' lagi.')}
   if(kind==='ice'){view.burst(v);tone([800,1200]);say('Bunga es! Landak melambat selama 4 detik.',1)}
   if(kind==='locked')say('Lengkapi pola angka untuk membuka gerbang.');
   if(kind==='boost'){tone([660,990]);say('Perisai aktif selama 2 detik!',2)}
   if(kind==='pass')pass();
   if(kind==='hit'){
    run.hp--;hud();tone([255,125]);checkpoint();
    if(run.hp>0){room();say('Terkena landak! Urutan angkamu tetap aman.',1.6)}
    else panel('Istirahat sebentar','<p>Nyawa habis. Coba lagi dari pos awal. Urutan angkamu tetap aman.</p>',
     [['Ulangi taman',room],['Kembali ke Mini Game',leave]])
   }
  }
  function loop(now){
   if(live!==state)return;
   if(!paused){
    const dt=prev?Math.min((now-prev)/1000,.075):0;prev=now;
    let left=dt;
    while(left>0&&!paused){
     const step=Math.min(left,1/60);left-=step;G.tick(b,step);
     for(const e of b.events.splice(0))event(e)
    }
    if(!paused){
     if(b.time>=until&&msg.textContent!==note())msg.textContent=note();
     guardUI();view.draw(dt)
    }
   }
   state.frame=requestAnimationFrame(loop)
  }
  const keys={ArrowUp:-11,ArrowDown:11,ArrowLeft:-1,ArrowRight:1,KeyW:-11,KeyS:11,KeyA:-1,KeyD:1};
  on(window,'keydown',e=>{
   if(paused||e.altKey||e.metaKey||e.ctrlKey)return;
   const d=keys[e.code];
   if(d||['Space','Escape','KeyP'].includes(e.code))e.preventDefault();
   if(e.repeat)return;
   if(d)G.direct(b,d);
   if(e.code==='Space')G.boost(b);
   if(e.code==='Escape'||e.code==='KeyP')pause()
  });
  on(modal,'cancel',e=>{e.preventDefault();if(!modal.querySelector('.x').hidden)resume()});
  on(window,'blur',()=>pause());on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  for(const el of main.querySelectorAll('[data-turn]'))el.onclick=()=>{if(!paused)G.direct(b,+el.dataset.turn)};
  on(canvas,'pointerdown',e=>{
   if(paused||b.stop||finger)return;
   finger=e;canvas.setPointerCapture(e.pointerId)
  });
  on(canvas,'pointercancel',()=>finger=null);
  on(canvas,'pointerup',e=>{
   if(!finger||finger.pointerId!==e.pointerId)return;
   const dx=e.clientX-finger.clientX,dy=e.clientY-finger.clientY,p=view.tile(finger);
   finger=null;if(paused)return;
   if(Math.max(Math.abs(dx),Math.abs(dy))>16)G.direct(b,Math.abs(dx)>Math.abs(dy)?Math.sign(dx):11*Math.sign(dy));
   else G.send(b,p)
  });
  guard.onclick=()=>{if(!paused)G.boost(b)};
  $('#gPause').onclick=$('#gBack').onclick=()=>pause();
  $('#gHelp').onclick=()=>pause(true);
  $('#gSound').onclick=()=>{sound();soundIcon()};soundIcon();
  on(atlas,'load',()=>{if(run.q)paint()});
  room();state.frame=requestAnimationFrame(loop)
 }
 return {configure,dispose}
})();
if(location.hash==='#labirin-bintang'){render(2);Garden.configure()}
