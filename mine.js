'use strict';
window.Mine=(()=>{
 const M=MineCore,speeds=['Santai','Normal','Ahli'],lives=[5,4,3];
 const atlas=new Image();
 let live;
 function dispose(){
  if(!live)return;
  live.abort.abort();live.size.disconnect();cancelAnimationFrame(live.frame);live=null;
  document.body.classList.remove('in-battle')
 }
 function configure(){
  if(!atlas.src)atlas.src='art/mine.webp';
  const old=user.mine?.checkpoint;
  const radio=(label,key,opts,val)=>`<h4>${label}</h4><div class="levels">${opts.map((v,i)=>`<label><input name="${key}" type="radio" value="${i}" ${i===val?'checked':''}><span>${v}</span></label>`).join('')}</div>`;
  popup('Tambang Kristal',`<form id="mine-setup">
   <div class="cover g4"><b>3 ZONA · 9 LANTAI</b></div>
   <p>Ambil dua kristal yang cocok dengan target. Bawa ke lift sambil menghindari Rone. Ketuk tujuan atau gunakan tombol arah.</p>
   ${old?`<button type="button" id="mine-resume" class="primary wide">Lanjut lantai ${old.stage+1} · ${M.names[Math.floor(old.stage/3)]}</button><small>${old.topic===3?'Ekspedisi':topics[old.topic]} · ${levels[old.level]} · ${speeds[old.mode]}</small>`:''}
   <label for="mine-topic">Operasi hitung</label>
   <select name="topic" id="mine-topic"><option value="3">Ekspedisi · + lalu − lalu ×</option>${topics.slice(0,3).map((t,i)=>`<option value="${i}">${t} (${M.ops[i]})</option>`).join('')}</select>
   ${radio('Tingkat soal','level',levels,user.level)}
   ${radio('Kecepatan Rone','mode',speeds,user.mine?.mode??0)}
   <small id="mine-speed"></small>
   <button type="submit" class="${old?'plain':'primary'} wide">${icon('play',17)} ${old?'Ekspedisi baru':'Masuk tambang'}</button>
   <button type="button" class="link" id="mTrial">Coba 1 lantai tanpa menyimpan skor</button>
  </form>`);
  const form=$('#mine-setup');modal.scrollTop=0;
  function speed(){$('#mine-speed').textContent=lives[+form.elements.mode.value]+' nyawa · Waktu berhitung bebas.'}
  form.onchange=speed;speed();
  $('#mTrial').onclick=()=>begin({trial:true,stage:0,mode:0,topic:0,level:0,hp:5,errors:0,score:0,bag:[],q:{values:[8,12,9,7],t:0,target:20}});
  if(old)$('#mine-resume').onclick=()=>begin(old);
  form.onsubmit=e=>{
   e.preventDefault();
   const d=new FormData(form),mode=+d.get('mode');
   const run={topic:+d.get('topic'),level:+d.get('level'),mode,stage:0,score:0,hp:lives[mode],bag:[],errors:0};
   if(!old)return begin(run);
   popup('Mulai dari awal?',`<p>Simpanan lantai ${old.stage+1} akan diganti. Bintang dan koin yang sudah didapat tetap milikmu.</p><button class="primary wide" id="mine-new">Mulai ekspedisi baru</button><button class="plain wide" id="mine-keep">Kembali</button>`);
   $('#mine-new').onclick=()=>begin(run);$('#mine-keep').onclick=configure
  }
 }
 function begin(run){
  modal.close();dispose();current=2;session=null;
  const stats=run.trial?{}:(user.mine??={wins:0,gold:0,best:0});
  stats.mode=run.mode;stats.checkpoint=run;
  const state=live={abort:new AbortController()};
  const on=(el,type,fn)=>el.addEventListener(type,fn,{signal:state.abort.signal});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('in-battle');main.className='mine-game';
  const arrows=[[-11,'↑','Atas'],[-1,'←','Kiri'],[11,'↓','Bawah'],[1,'→','Kanan']];
  main.innerHTML=`<div class="mine-top">
   <button id="mBack" aria-label="Keluar dari tambang">${icon('back')}</button>
   <div><strong id="mZone"></strong><small id="mLevel"></small></div>
   <span id="mHearts"></span><span id="mStars"></span>
   <button id="mSound"></button><button id="mPause" aria-label="Jeda">Ⅱ</button>
  </div>
  <div class="mine-formula"><span id="mGoal"></span><button data-slot="0"></button><b id="mOp"></b><button data-slot="1"></button><b>=</b><strong id="mTarget"></strong></div>
  <div class="mine-stage"><canvas aria-label="Tambang. Ketuk kristal atau lift untuk menuju ke sana."></canvas></div>
  <div id="mMsg" role="status"></div>
  <div class="mine-controls">
   <div class="mine-arrows">${arrows.map(([d,s,label])=>`<button data-move="${d}" aria-label="${label}">${s}</button>`).join('')}</div>
   <div class="mine-tools"><button id="mHelp">Panduan</button><button id="mShield">Perisai</button><button data-dig="-1" aria-label="Gali kiri">↙ Gali</button><button data-dig="1" aria-label="Gali kanan">Gali ↘</button></div>
  </div>`;
  const canvas=main.querySelector('canvas'),slots=[...main.querySelectorAll('[data-slot]')];
  const controls=[...main.querySelectorAll('[data-move]')];
  let b,view,held=new Map(),buffer=0,paused=false,prev=0,until=0;
  const say=(text,d=2.5)=>{$('#mMsg').textContent=text;until=b.time+d};
  function note(){
   if(!b.started)return 'Ketuk kristal atau tekan panah untuk bergerak.';
   if(b.bag.length===2)return 'Ke lift untuk memeriksa. Ketuk angka di atas untuk menukar.';
   return b.bag.length?'Cari satu kristal lagi. Hindari Rone!':'Ambil dua kristal, lalu menuju lift.'
  }
  function hud(){
   $('#mZone').textContent=M.names[b.z];$('#mLevel').textContent=run.trial?'Latihan':'Lantai '+(b.s+1)+' / 9';
   $('#mHearts').textContent='♥ '+run.hp;$('#mStars').textContent='★ '+run.score;
   $('#mGoal').textContent=['Jumlah','Selisih','Hasil kali'][b.q.t];$('#mOp').textContent=M.ops[b.q.t];$('#mTarget').textContent=b.q.target;
   const sorted=b.bag.slice();if(b.q.t===1)sorted.sort((x,y)=>b.gems[y].v-b.gems[x].v);
   slots.forEach((el,i)=>{
    const k=sorted[i],n=b.gems[k]?.v;
    el.textContent=n??'?';el.disabled=n==null;el.dataset.index=b.bag.indexOf(k);
    el.setAttribute('aria-label',n==null?'Tempat kristal kosong':'Kembalikan kristal '+n)
   })
  }
  function soundIcon(){
   $('#mSound').innerHTML=icon(db.sound?'sound':'mute');$('#mSound').setAttribute('aria-label',db.sound?'Matikan suara':'Aktifkan suara')
  }
  const guard=$('#mShield');
  function guardUI(){
   const sec=Math.max(0,Math.ceil(b.shield)),msg=sec?sec+' dtk':'Perisai';
   if(guard.textContent!==msg){guard.textContent=msg;guard.disabled=sec>0}
  }
  guard.onclick=()=>{if(!paused)M.protect(b)};
  function reset(){held.clear();buffer=0;controls.forEach(el=>el.classList.remove('held'))}
  function checkpoint(){run.bag=b.bag.slice();if(!run.trial)save()}
  function resize(){
   if(live!==state||canvas.clientWidth<1||canvas.clientHeight<1)return;
   view=mineArt(canvas,b,atlas,reduced);view.draw()
  }
  function room(){
   run.q??=M.task(run.stage,run.topic,run.level);
   b=M.make(run);b.bag=run.bag.slice();
   reset();paused=false;modal.close();prev=0;hud();resize();checkpoint();
   say(b.bag.length===2?'Tas penuh. Ketuk lift untuk berangkat.':note(),.1)
  }
  function resume(){modal.close();paused=false;prev=0;reset()}
  function panel(title,content,actions,canResume=false){
   paused=true;reset();b.route=[];
   popup(title,`<div class="mine-panel">${content}${actions.map(([text],i)=>`<button data-action-m="${i}" class="wide ${i?'plain':'primary'}">${text}</button>`).join('')}</div>`);
   const close=modal.querySelector('.x');close.hidden=!canResume;close.onclick=canResume?resume:null;
   actions.forEach(([,fn],i)=>modal.querySelector('[data-action-m="'+i+'"]').onclick=fn);
   modal.scrollTop=0;modal.querySelector('[data-action-m]').focus({preventScroll:true})
  }
  const leave=()=>render(2);
  function pause(help=false){
   if(paused)return;
   panel(help?'Panduan tambang':'Jeda',help?`<p>${b.q.t===1?'Ambil dua angka dengan selisih yang diminta. Angka besar otomatis di kiri.':b.q.t===2?'Cari dua faktor yang jika dikalikan menghasilkan target.':'Cari dua angka yang jika dijumlahkan menghasilkan target.'}</p>
   <p><b>Bergerak</b> · Ketuk tujuan atau gunakan panah / WASD. Naik dan turun di tangga. Lewati tali atau tekan bawah untuk menjatuhkan diri.</p>
   <p><b>Gali</b> · Tekan Z atau X di samping tanah cokelat. Rone terjebak 3 detik. Tanah akan menutup lagi. Hindari rel saat ada tanda seru.</p>
   <p><b>Perisai</b> · Tekan spasi atau tombol Perisai untuk melindungi Milo selama 2,5 detik. Mengambil kristal juga memberi perlindungan singkat.</p>
   <p><b>Tas</b> · Ketuk angka di atas atau tekan 1 / 2 untuk mengembalikannya. Saat dua kristal sudah siap, datangi lift.</p>`:
   run.trial?'<p>Latihan satu lantai. Skor dan ekspedisi tersimpan tidak berubah.</p>':`<p>${M.names[b.z]} · Lantai ${b.s+1} dari 9</p><p>Lantai dan isi tas tersimpan di perangkat ini. Saat kembali, Milo mulai dari pos aman.</p>`,
   [['Lanjut bermain',resume],...(help?[]:[['Cara bermain',()=>{paused=false;pause(true)}]]),['Keluar ke Mini Game',leave]],true)
  }
  function back(i){
   M.release(b,i);hud();checkpoint();b.route=[];b.events=[];say('Kristal kembali ke tempat asal.');tone([390,310])
  }
  function answer(result){
   const eq=M.values(b).join(' '+M.ops[b.q.t]+' ')+' = '+result;
   if(b.stop==='wrong'){
    run.errors++;checkpoint();tone([310,225]);
    const delta=result-b.q.target;
    panel('Tukar kristal',`<div class="mine-equation">${eq}</div><p>Target ${b.q.target}. Hasilmu ${delta>0?'kelebihan':'kekurangan'} ${Math.abs(delta)}. Pilih kristal yang ingin dikembalikan. Nyawamu tetap.</p>`,
     [...b.bag.map((k,i)=>['Kembalikan '+b.gems[k].v,()=>{back(i);b.stop='';b.immune=2;b.started=false;resume()}]),['Keluar ke Mini Game',leave]]);
    return
   }
   if(run.trial){
    tone([520,660,790,1040]);
    panel('Latihan berhasil!',`<div class="mine-equation">${eq}</div><p>Lift terbuka! Kamu bisa mulai ekspedisi sembilan lantai. Latihan ini tidak mengubah skor.</p>`,
     [['Pilih ekspedisi',()=>{leave();configure()}],['Kembali ke Mini Game',leave]]);
    return
   }
   const first=!run.errors,t=b.q.t,coin=first?4:2,complete=run.stage===8;
   user.stats[t][1]++;Rewards.record(user,first);
   if(first){run.score++;user.stats[t][0]++}
   stats.best=Math.max(stats.best,run.score);stats.gold+=coin;
   if(complete){
    stats.wins++;user.rounds++;user.played[4]=(user.played[4]||0)+1;
    if(run.score===9)user.perfect++;
    delete stats.checkpoint
   }else{
    run.stage++;run.bag=[];run.errors=0;run.q=null;
    if(run.stage%3===0)run.hp=lives[run.mode]
   }
   save();tone([520,660,790,1040]);
   const title=complete?'Sampai di permukaan!':'Lift terbuka!';
   panel(title,`<div class="mine-equation">${eq}</div><p>${first?'Tepat! +1 bintang':'Berhasil diperbaiki!'} · +${coin} koin tambang</p>
    <p>${complete?'Sembilan lantai selesai. Kamu meraih '+run.score+' dari 9 bintang.':'Berikutnya · '+M.names[Math.floor(run.stage/3)]+' · '+topics[run.topic===3?Math.floor(run.stage/3):run.topic]+(run.stage%3===0?' · Nyawa penuh!':'')}</p>`,
    [[complete?'Main lagi':'Naik ke lantai '+(run.stage+1),complete?()=>{leave();configure()}:room],['Kembali ke Mini Game',leave]])
  }
  function event([kind,v]){
   if(kind==='step'){buffer=0;return}
   if(kind==='msg')say(v);
   if(kind==='shield'){tone([660,990]);say('Perisai menyala selama 2,5 detik!')}
   if(kind==='dig'){view.burst(v,'#f7a648');tone([155,100])}
   if(kind==='take'){view.burst(v,'#85ffff');hud();checkpoint();say(note());tone([659,884])}
   if(kind==='trap'){view.burst(v,'#fef672');say('Rone terjebak selama 3 detik!');tone([400,570])}
   if(kind==='cart'){say('Awas gerobak di rel!');tone([275,275])}
   if(kind==='wrong'||kind==='pass')answer(v);
   if(kind==='hit'){
    run.hp--;hud();tone([255,125]);checkpoint();
    if(run.hp>0){room();say('Kembali ke pos aman. Isi tas tetap ada.',1.6)}
    else panel('Istirahat sebentar',`<p>Nyawa habis. Coba lagi dari awal lantai ${b.s+1}. Bintang dan kristalmu tetap tersimpan.</p>`,
     [['Ulangi lantai',()=>{run.hp=lives[run.mode];room()}],['Kembali ke Mini Game',leave]])
   }
  }
  function loop(now){
   if(live!==state)return;
   if(!paused&&view){
    let dt=prev?Math.min((now-prev)/1000,.075):0;prev=now;
    while(dt>0&&!paused){
     const step=Math.min(dt,1/60);dt-=step;
     M.tick(b,step,buffer||[...held.values()].at(-1)||0);
     const events=b.events.splice(0);for(const e of events)event(e)
    }
    if(until&&b.time>=until){until=0;$('#mMsg').textContent=note()}
    guardUI();view.draw()
   }
   state.frame=requestAnimationFrame(loop)
  }
  const keys={ArrowUp:-11,ArrowDown:11,ArrowLeft:-1,ArrowRight:1,KeyW:-11,KeyS:11,KeyA:-1,KeyD:1};
  function press(id,d){if(paused)return;held.set(id,d);buffer=d;b.route=[]}
  on(window,'keydown',e=>{
   if(paused||e.altKey||e.metaKey||e.ctrlKey)return;
   const d=keys[e.code];
   if(d){e.preventDefault();if(!e.repeat)press(e.code,d);return}
   if(e.repeat)return;
   if(e.code==='Space'){e.preventDefault();M.protect(b)}
   if(e.code==='KeyZ'||e.code==='KeyX')M.dig(b,e.code==='KeyZ'?-1:1);
   if(e.code==='Digit1'||e.code==='Digit2')slots[+e.code.at(-1)-1].click();
   if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause()}
  });
  on(window,'keyup',e=>held.delete(e.code));
  on(modal,'cancel',e=>{e.preventDefault();if(!modal.querySelector('.x').hidden)resume()});
  on(window,'blur',()=>pause());on(document,'visibilitychange',()=>{if(document.hidden)pause()});
  controls.forEach(el=>{
   const d=+el.dataset.move;
   on(el,'pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('held');press(e.pointerId,d)});
   for(const name of ['pointerup','pointercancel','lostpointercapture'])on(el,name,e=>{held.delete(e.pointerId);el.classList.remove('held')});
   on(el,'click',e=>{if(!e.detail&&!paused)buffer=d})
  });
  for(const el of main.querySelectorAll('[data-dig]'))el.onclick=()=>M.dig(b,+el.dataset.dig);
  for(const el of slots)el.onclick=()=>{if(!paused)back(+el.dataset.index)};
  on(canvas,'pointerdown',e=>{
   if(!view||paused||b.stop)return;
   const p=view.tile(e);reset();M.send(b,p);
   if(p===b.hero.p&&b.hero.to===p)M.visit(b)
  });
  $('#mPause').onclick=$('#mBack').onclick=()=>pause();
  $('#mHelp').onclick=()=>pause(true);
  $('#mSound').onclick=()=>{sound();soundIcon()};soundIcon();
  state.size=new ResizeObserver(resize);state.size.observe(canvas);
  if(run.hp<=0)run.hp=lives[run.mode];
  room();state.frame=requestAnimationFrame(loop)
 }
 return {configure,dispose}
})();
if(location.hash==='#tambang-kristal'){render(2);Mine.configure()}
