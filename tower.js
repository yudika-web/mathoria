'use strict';
window.Tower=(()=>{
 const C=CrystalCore,atlas=new Image(),modes=['Santai','Normal','Ahli'];
 let live;
 function dispose(){
  if(!live)return;
  cancelAnimationFrame(live.frame);live.abort.abort();live=null;document.body.classList.remove('in-battle')
 }
 const art=id=>`<i class="tc-art" aria-hidden="true" style="background-position:${id%4*100/3}% ${Math.floor(id/4)*100/3}%"></i>`;
 const label=r=>C.names[r.zone]+' · '+(r.wave+1)+'/'+C.lengths[r.zone];
 function configure(){
  if(!atlas.src)atlas.src='art/crystal.webp';
  const old=user.tower?.checkpoint;
  const group=(name,opts,val)=>`<div class="levels">${opts.map((text,i)=>`<label><input type="radio" name="${name}" value="${i}" ${i===val?'checked':''}><span>${text}</span></label>`).join('')}</div>`;
  popup('Menara Kristal',`<form id="tc-setup"><div class="cover g6"><b>3 ARENA · 15 GELOMBANG</b></div>
   <p>Jaga kastel dari serbuan jeli. Gunakan 90 kristal untuk membangun menara. Hitung dengan tepat untuk mendapatkan sihir tambahan.</p>
   ${old?`<button type="button" class="primary wide" id="tcContinue">Lanjut · ${label(old)}</button><small>${levels[old.level]} · ${modes[old.mode]} · ${old.score} bintang</small>`:''}
   <h4>Tingkat soal</h4>${group('level',levels,user.level)}
   <h4>Kekuatan jeli</h4>${group('mode',modes,user.tower?.mode??0)}
   <button class="wide ${old?'plain':'primary'}" type="submit">${icon('play',17)} ${old?'Pertahanan baru':'Jaga kastel'}</button>
   <button class="link" id="tcTrial" type="button">Coba 1 gelombang tanpa menyimpan skor</button>
  </form>`);
  modal.scrollTop=0;
  if(old)$('#tcContinue').onclick=()=>begin(old);
  $('#tcTrial').onclick=()=>begin(C.fresh(0,0,true));
  $('#tc-setup').onsubmit=e=>{
   e.preventDefault();
   const f=new FormData(e.target),r=C.fresh(+f.get('mode'),+f.get('level'));
   if(!old)return begin(r);
   popup('Mulai dari awal?',`<div class="mine-panel"><p>Simpanan ${label(old)} akan diganti. Koin dan bintang yang sudah diraih tetap aman.</p><button class="primary wide" id="tcNew">Mulai pertahanan baru</button><button class="plain wide" id="tcKeep">Kembali</button></div>`);
   $('#tcNew').onclick=()=>begin(r);$('#tcKeep').onclick=configure
  }
 }
 function begin(r){
  dispose();modal.close();current=2;session=null;
  const stats=r.trial?{}:(user.tower??={wins:0,best:0,gold:0});
  stats.checkpoint=r;stats.mode=r.mode;
  const checkpoint=()=>{if(!r.trial)save()};
  const state=live={abort:new AbortController()},on=(el,name,fn)=>el.addEventListener(name,fn,{signal:state.abort.signal});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let b=null,sel=0,type=0,view,paused=false,prev=0,clock=0,speed=1,canResume=false;
  document.body.classList.add('in-battle');main.className='tc';
  main.innerHTML=`<div class="tc-top">
   <button id="tcBack" aria-label="Keluar dari kastel">${icon('back')}</button>
   <div><strong id="tcName"></strong><small id="tcWave"></small></div>
   <b id="tcHp"></b><b id="tcCash"></b><b id="tcScore"></b>
   <button id="tcSound"></button><button id="tcPause" aria-label="Jeda">Ⅱ</button>
   </div><div class="tc-field"><canvas aria-label="Peta pertahanan. Pilih petak bertanda tambah. Ketuk jeli saat bertempur untuk memakai sihir."></canvas></div>
   <section class="tc-panel"></section>`;
  const canvas=main.querySelector('canvas'),panel=main.querySelector('.tc-panel');
  function hud(){
   $('#tcName').textContent=C.names[r.zone];$('#tcWave').textContent=r.trial?'Latihan':'Gelombang '+(r.wave+1)+' / '+C.lengths[r.zone];
   $('#tcHp').textContent='♥ '+(b?b.hp:r.hp);$('#tcCash').innerHTML=art(10)+r.cash;$('#tcScore').textContent='★ '+r.score
  }
  function soundIcon(){
   $('#tcSound').innerHTML=icon(db.sound?'sound':'mute');$('#tcSound').setAttribute('aria-label',db.sound?'Matikan suara':'Aktifkan suara')
  }
  function paint(){view=towerArt(canvas,atlas,r.zone,reduced);view.draw(r,sel,type,b,clock,0)}
  function sheet(title,html,actions,closeable=false){
   paused=true;canResume=closeable;
   popup(title,`<div class="mine-panel tc-sheet">${html}${actions.map(([s],i)=>`<button class="wide ${i?'plain':'primary'}" data-tc="${i}">${s}</button>`).join('')}</div>`);
   actions.forEach(([,fn],i)=>modal.querySelector('[data-tc="'+i+'"]').onclick=fn);
   const close=modal.querySelector('.x');close.hidden=!closeable;close.onclick=closeable?resume:null;
   modal.scrollTop=0
  }
  const leave=()=>render(2),again=()=>{leave();configure()};
  function resume(){modal.close();paused=false;prev=0}
  function pause(help=false){
   if(paused)return;
   sheet(help?'Panduan pertahanan':'Jeda',help?`<p>Pilih tanda + atau tekan angka 1–9 (0 untuk petak 10). Lingkaran putus-putus menunjukkan jangkauan. Tempatkan menara di tikungan agar bisa menembak lebih lama.</p>
    <p><b>Panah</b> kuat untuk satu sasaran. <b>Es</b> memperlambat jeli. <b>Petir</b> menyambar hingga tiga jeli yang berdekatan. Saat jeda antargelombang, tingkatkan hingga level 3 atau jual dengan harga penuh.</p>
    <p>Jeli hijau berlari cepat. Jeli baja punya perisai biru. Raja Jeli membelah menjadi dua saat perisainya habis. Raja yang lolos mengambil dua hati, jeli lain satu.</p>
    <p>Menara menembak otomatis. Ketuk gerombolan jeli untuk menyerang dengan sihir. Jawaban pertama yang tepat memberi satu penggunaan tambahan. Tekan spasi untuk jeda.</p>`:
    `<p>${label(r)}</p><p>${r.trial?'Latihan ini tidak mengubah skor atau simpanan.':'Susunan menara dan jawaban tersimpan di perangkat ini. Jika keluar saat bertempur, kamu akan mengulang gelombang ini dari tahap persiapan.'}</p>`,
    [['Lanjut bermain',resume],...(help?[]:[['Cara bermain',()=>{paused=false;pause(true)}]]),['Keluar ke Mini Game',leave]],true)
  }
  function summary(s){
   return s.power+' poin'+(s.kind===1?' · Lambat '+Math.round(s.slow*100)+'% selama 2 dtk':s.kind===2?' · Hingga 3 sasaran':' · Satu sasaran')
  }
  function plan(){
   hud();
   const old=r.slots[sel],kind=old?.kind??type,s=C.specs(kind,old?.lv),next=C.trade(r,sel,kind);
   const cost=next?r.cash-next.cash:0;
   const wave=C.schedule(r);
   const forecast=[0,1,2].map(k=>[k,wave.filter(e=>e.kind===k).length]).filter(([,n])=>n);
   panel.innerHTML=`<div class="tc-row"><strong>${old?C.types[kind]+' · Lv '+old.lv:'Pilih menara'}</strong><span>Petak ${sel+1}</span><button id="tcHelp" aria-label="Panduan">?</button></div>
    <div class="tc-choices">${old?`<div class="tc-info">${art(kind)}<span>${summary(s)}<br>${next?'Berikutnya · '+C.specs(kind,old.lv+1).power+' poin':'Level tertinggi'}</span></div>`:C.types.map((name,i)=>`<button data-tower="${i}" aria-pressed="${kind===i}">${art(i)}<span>${name}<small>◆ ${C.cost[i]}</small></span></button>`).join('')}</div>
    <div class="tc-desc">${old?'Jual untuk menerima '+old.paid+' kristal.':summary(s)}<br><strong>${!next?'Setelah dijual · '+(r.cash+old.paid)+' kristal':next.cash<0?'Kurang '+(-next.cash)+' kristal':'Sisa setelah '+(old?'peningkatan':'dibangun')+' · '+next.cash+' kristal'}</strong></div>
    <div class="tc-actions">${next?`<button id="tcBuy" ${next.cash<0?'disabled':''}>${old?'Naik level':'Bangun '+C.types[kind]} · ${cost}</button>`:''}${old?`<button id="tcSell">Jual · ${old.paid}</button>`:''}</div>
    <div class="tc-forecast">Serbuan ${forecast.map(([k,n])=>`<span aria-label="${n} ${C.enemies[k]}">${art(4+k)} ×${n}</span>`).join('')}</div>
    <button class="tc-primary" id="tcGo" ${Object.keys(r.slots).length?'':'disabled'}>${icon('play',16)} ${r.q?.done?'Mulai serbuan':'Mulai gelombang'}</button>
    <small>${old?'Ketuk + untuk membangun menara lain.':Object.keys(r.slots).length?'Pilih petak lain atau mulai gelombang.':'Ketuk + di peta, lalu bangun menara.'}</small>`;
   $('#tcHelp').onclick=()=>pause(true);
   for(const el of panel.querySelectorAll('[data-tower]'))el.onclick=()=>{type=+el.dataset.tower;plan()};
   if(next)$('#tcBuy').onclick=()=>purchase(false);
   if(old)$('#tcSell').onclick=()=>purchase(true);
   $('#tcGo').onclick=()=>{if(Object.keys(r.slots).length)challenge()};
   function purchase(sell){
    if(paused||b||!C.buy(r,sel,kind,sell))return;
    tone(sell?[580,360]:[490,740]);checkpoint();plan()
   }
  }
  function ready(){
   resume();b=null;type=0;sel=C.maps[r.zone].pads.findIndex((_,i)=>!r.slots[i]);if(sel<0)sel=0;
   C.question(r);paint();plan();checkpoint()
  }
  function challenge(){
   const q=C.question(r);
   if(q.done)return startWave();
   sheet('Isi daya sihir',`<div class="tc-prompt">${art(5)}<b>${q.text}</b></div>
    <div class="tc-answers">${q.options.map(x=>`<button>${x}</button>`).join('')}</div>
    <p role="status" id="tcHint">${q.miss?q.hint:'Jawab tepat pada percobaan pertama untuk mendapat dua serangan sihir.'}</p>`,[['Atur menara lagi',resume]]);
   for(const el of modal.querySelectorAll('.tc-answers button'))el.onclick=()=>{
    const ok=C.answer(q,el.textContent);checkpoint();
    if(!ok){
     tone([270,180]);el.disabled=true;
     const guess=Number(el.textContent);
     const explain=q.shot?guess+' × '+q.shot+' = '+guess*q.shot+'. '+(guess<q.ans?'Masih tersisa '+(q.ans-guess)*q.shot+' poin perisai.':'Coba lebih sedikit tembakan.'):q.hint;
     $('#tcHint').textContent='Coba lagi. '+explain;return
    }
    tone([520,740,960]);
    sheet(q.miss?'Berhasil diperbaiki!':'Tepat!',`<div class="tc-sum">${q.why}</div><p>${q.miss?'Satu serangan sihir siap.':'Dua serangan sihir siap!'} Ketuk jeli untuk menyerang satu kelompok. Menara menembak otomatis.</p>`,[['Mulai serbuan',startWave],['Atur menara lagi',resume]])
   }
  }
  function startWave(){
   resume();b=C.make(r);speed=1;
   panel.innerHTML=`<div class="tc-row"><strong>Jaga gerbang!</strong><button id="tcHelp" aria-label="Panduan">?</button></div>
    <div class="tc-live">${art(r.zone===2?6:r.zone?5:4)}<b id="tcCount"></b></div>
    <div class="tc-meter"><span id="tcProgress"></span></div>
    <div class="tc-spell">${art(2)}<span id="tcCharges"></span></div>
    <strong id="tcTip">Ketuk jeli untuk memakai sihir.</strong>
    <button id="tcSpeed">Kecepatan · 1×</button>`;
   $('#tcHelp').onclick=()=>pause(true);
   $('#tcSpeed').onclick=()=>{speed=speed===1?2:1;$('#tcSpeed').textContent='Kecepatan · '+speed+'×'};
   battleUI()
  }
  function battleUI(){
   const count=b.units.length+b.queue.length,txt=count+' jeli tersisa';
   if($('#tcCount').textContent!==txt){
    $('#tcCount').textContent=txt;
   }
   if(b.waiting!==b.queue.length){
    b.waiting=b.queue.length;
    $('#tcProgress').style.width=(100*(1-b.waiting/C.schedule(r).length))+'%'
   }
   const power='Sihir × '+b.charges;
   if($('#tcCharges').textContent!==power)$('#tcCharges').textContent=power;
   if(!b.charges)$('#tcTip').textContent='Sihir habis. Menara tetap menembak.'
  }
  function finish(){
   if(b.stop==='loss'){
    tone([350,260,170]);
    sheet('Gerbang terbobol',`<p>Ulangi gelombang ini dengan ${r.hp} hati. Coba jual menara yang jauh dari jalur, lalu bangun di tikungan. Menjual menara mengembalikan seluruh biayanya.</p>`,[['Atur ulang strategi',ready],['Kembali ke Mini Game',leave]]);return
   }
   const result=C.advance(r,b);if(!result)return;
   const {perfect,topic,zoneDone,finished}=result,coins=perfect?4:2;
   tone([530,670,790,1050]);
   if(r.trial){
    sheet('Latihan berhasil!',`<p>Gerbang bertahan dengan ${b.hp} hati. Mulai pertahanan penuh untuk menghadapi 15 gelombang dan mengumpulkan bintang.</p>`,[['Pilih pertahanan',again],['Kembali ke Mini Game',leave]]);return
   }
   user.stats[topic][1]++;Rewards.record(user,perfect);
   if(perfect)user.stats[topic][0]++;
   stats.best=Math.max(stats.best,r.score);stats.gold+=coins;
   if(finished){
    delete stats.checkpoint;stats.wins++;user.rounds++;user.played[6]=(user.played[6]||0)+1;
    if(r.score===15)user.perfect++
   }
   save();
   sheet(finished?'Tiga kastel terselamatkan!':zoneDone?'Arena selesai!':'Gerbang bertahan!',`<div class="tc-sum">${perfect?'+1 bintang · ':''}+${coins} koin</div>
    <p>${b.hp} hati tersisa. ${finished?'Kamu meraih '+r.score+' dari 15 bintang.':zoneDone?'Berikutnya '+C.names[r.zone]+'. Jalur baru, lima hati dan 90 kristal.':'Kamu mendapat 40 kristal untuk memperkuat pertahanan.'}</p>`,
    [[finished?'Main lagi':zoneDone?'Masuk arena berikutnya':'Siapkan gelombang '+(r.wave+1),finished?again:ready],['Kembali ke Mini Game',leave]])
  }
  function loop(now){
   if(live!==state)return;
   if(!paused){
    const dt=prev?Math.min(.1,(now-prev)/1000):0;prev=now;clock+=dt;
    if(b){
     let left=dt*speed;
     while(left>0&&!b.stop){const s=Math.min(left,1/60);C.tick(b,s);left-=s}
     for(const e of b.events.splice(0)){
      view.event(e);
      if(e[0]==='leak'){hud();tone([180,125])}
      if(e[0]==='split')tone([260,480]);
      if(e[0]==='pop')tone([710])
     }
     battleUI()
    }
    view.draw(r,sel,type,b,clock,dt);
    if(b?.stop)finish()
   }
   state.frame=requestAnimationFrame(loop)
  }
  on(canvas,'click',e=>{
   if(paused)return;
   const p=view.point(e);
   if(b){
    if(C.spell(b,p)){tone([840,550,320]);$('#tcTip').textContent='Sihir mengenai jeli!'}
    else if(b.charges)$('#tcTip').textContent='Ketuk lebih dekat ke jeli.';
    return
   }
   const i=C.maps[r.zone].pads.map((a,i)=>[C.dist(p,a),i]).sort((a,b)=>a[0]-b[0])[0];
   if(i[0]<80){sel=i[1];plan()}
  });
  on(window,'keydown',e=>{
   if(paused||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
   if(['Escape','KeyP','Space'].includes(e.code)){e.preventDefault();pause()}
   if(!b&&/^[0-9]$/.test(e.key)){const k=(+e.key||10)-1;if(C.maps[r.zone].pads[k]){sel=k;plan()}}
  });
  on(document,'visibilitychange',()=>{if(document.hidden)pause()});on(window,'blur',()=>pause());
  on(modal,'cancel',e=>{e.preventDefault();if(canResume)resume()});
  $('#tcBack').onclick=$('#tcPause').onclick=()=>pause();
  $('#tcSound').onclick=()=>{sound();soundIcon()};soundIcon();
  on(atlas,'load',()=>{if(r.zone<3)paint()});
  ready();state.frame=requestAnimationFrame(loop)
 }
 return {configure,dispose}
})();
if(location.hash==='#menara-kristal'){render(2);Tower.configure()}
