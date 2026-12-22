'use strict';
window.Jump=(()=>{
 const J=JumpCore,atlas=new Image(),modes=['Santai','Normal','Ahli'];
 let live;
 function dispose(){
  if(!live)return;
  cancelAnimationFrame(live.frame);live.abort.abort();live=null;document.body.classList.remove('in-battle')
 }
 const label=r=>J.zones[Math.floor(r.stage/3)]+' · '+(r.trial?'Latihan':(r.stage+1)+'/9');
 function configure(){
  if(!atlas.src)atlas.src='art/jump.webp';
  const old=user.jump?.checkpoint;
  const group=(name,opts,val)=>`<div class="levels">${opts.map((text,i)=>`<label><input type="radio" name="${name}" value="${i}" ${i===val?'checked':''}><span>${text}</span></label>`).join('')}</div>`;
  popup('Lompat Angka',`<form id="jp-setup"><div class="cover g7"><b>3 ZONA · 9 LINTASAN</b></div>
   <p>Bawa Milo ke bendera ungu. Pilih satu batu di setiap pulau angka untuk membangun jembatan.</p>
   ${old?`<button type="button" class="primary wide" id="jpContinue">Lanjut · ${label(old)}</button><small>${levels[old.level]} · ${modes[old.mode]} · ${old.score} bintang</small>`:''}
   <label>Misi bilangan<select name="kind"><option value="3">Ekspedisi · Semua misi</option>${J.kinds.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
   <h4>Tingkat soal</h4>${group('level',levels,Math.min(2,user.level))}
   <h4>Kecepatan bermain</h4>${group('mode',modes,user.jump?.mode??0)}
   <small id="jpAssist"></small>
   <button class="wide ${old?'plain':'primary'}" type="submit">${icon('play',17)} ${old?'Mulai dari awal':'Mulai bermain'}</button>
   <button class="link" id="jpTrial" type="button">Coba 1 lintasan tanpa menyimpan skor</button>
  </form>`);
  modal.scrollTop=0;
  const form=$('#jp-setup');
  form.onchange=()=>$('#jpAssist').textContent=['5 hati · Tahan kanan untuk melompati celah otomatis.','4 hati · Atur sendiri waktu lompatanmu.','3 hati · Gerak lebih cepat dan lompatan manual.'][form.elements.mode.value];
  form.onchange();
  if(old)$('#jpContinue').onclick=()=>begin(old);
  $('#jpTrial').onclick=()=>begin(J.fresh(0,0,0,true));
  form.onsubmit=e=>{
   e.preventDefault();
   const f=new FormData(form),r=J.fresh(+f.get('mode'),+f.get('level'),+f.get('kind'));
   if(!old)return begin(r);
   popup('Mulai dari awal?',`<div class="mine-panel"><p>Simpanan ${label(old)} akan diganti. Koin dan bintang yang sudah diraih tetap aman.</p><button class="primary wide" id="jpNew">Mulai lagi</button><button class="plain wide" id="jpKeep">Kembali</button></div>`);
   $('#jpNew').onclick=()=>begin(r);$('#jpKeep').onclick=configure
  }
 }
 function begin(r){
  dispose();modal.close();current=2;session=null;
  const stats=r.trial?{}:(user.jump??={wins:0,best:0,gold:0});
  stats.checkpoint=r;stats.mode=r.mode;
  const saveRun=()=>{if(!r.trial)save()};
  const state=live={abort:new AbortController()},on=(el,name,fn)=>el.addEventListener(name,fn,{signal:state.abort.signal});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pressed=new Map(),held=k=>[...pressed.values()].includes(k);
  let b,view,jog=0,step=0,paused=false,prev=0,canResume=false,notice='',until=0;
  document.body.classList.add('in-battle');main.className='jp-game';
  main.innerHTML=`<div class="jp-top">
   <button id="jpBack" aria-label="Keluar dari lintasan">${icon('back')}</button>
   <strong id="jpName"></strong><b id="jpHp"></b><b id="jpScore"></b>
   <button id="jpHelp" aria-label="Cara bermain">?</button>
   <button id="jpSound"></button><button id="jpPause" aria-label="Jeda">Ⅱ</button></div>
   <div class="jp-task"><strong id="jpTask"></strong><div id="jpStones"></div></div>
   <div class="jp-field"><canvas aria-label="Lintasan Milo menuju bendera ungu"></canvas></div>
   <div class="jp-status"><span role="status" id="jpTip"></span><button id="jpReturn" hidden>Ke batu terlewat</button></div>
   <div class="jp-pad"><button data-jp="left" aria-label="Kiri">◀</button><button data-jp="right" aria-label="Kanan">▶</button>
   <button data-jp="drop" aria-label="Turun">↓</button><button data-jp="take">Ambil</button><button data-jp="jump">Lompat</button></div>
   <div class="jp-keys">← → &nbsp; Gerak　 ↓ &nbsp; Turun　 E &nbsp; Ambil　 Spasi &nbsp; Lompat　 P &nbsp; Jeda</div>`;
  const canvas=main.querySelector('canvas'),pad=[...main.querySelectorAll('[data-jp]')],take=$('[data-jp="take"]'),tip=$('#jpTip'),ret=$('#jpReturn');
  function hud(){
   $('#jpName').textContent=label(r);$('#jpHp').textContent='♥ '+r.hp;$('#jpScore').textContent='★ '+r.score;
   const q=b.q,vals=J.values(q);
   $('#jpTask').textContent=J.title(q);
   $('#jpStones').innerHTML=q.pairs.map((_,i)=>`<b class="${vals[i]?'got':''}">${vals[i]??'?'}</b>`).join(q.kind===2?' × ':' ')+(q.kind===2?' = '+q.goal:'')
  }
  function tipText(){
   const q=b.q,a=b.a,t=J.target(b);
   const action=t?'Ambil '+t.value:'Ambil';
   if(take.textContent!==action)take.textContent=action;
   take.classList.toggle('near',!!t);
   const missed=b.sites.some(s=>s.x+95<a.x&&!J.picked(q,s.i));
   ret.hidden=!missed;
   const s=b.time<until?notice:J.done(q)?'Jembatan lengkap! Sentuh bendera ungu.':
    a.x>b.bridgeX-180?'Ada batu terlewat. Kembali untuk mengambilnya.':
    t?J.hint(q).split('. ')[0]+(q.kind===2?'.':''):
    a.ground?.kind==='upper'?'Tekan ↓ untuk turun ke jalur bawah.':
    !b.started?'Tahan ▶ untuk maju. Tahan Lompat untuk mencapai batu atas.':
    a.ground?.kind==='fragile'?'Pijakan retak! Segera lanjutkan.':
    !r.mode?'Tahan ▶ untuk melompati celah. Lepas saat Milo berhenti.':'Tahan arah dan Lompat untuk menyeberang. Injak kumbang dari atas.';
   if(tip.textContent!==s)tip.textContent=s
  }
  function soundIcon(){
   $('#jpSound').innerHTML=icon(db.sound?'sound':'mute');$('#jpSound').setAttribute('aria-label',db.sound?'Matikan suara':'Aktifkan suara')
  }
  function sync(){for(const el of pad)el.classList.toggle('down',held(el.dataset.jp))}
  function reset(){pressed.clear();jog=0;sync()}
  function sheet(title,html,actions,closeable=false){
   reset();paused=true;canResume=closeable;
   popup(title,`<div class="mine-panel jp-sheet">${html}${actions.map(([s],i)=>`<button class="wide ${i?'plain':'primary'}" data-exit="${i}">${s}</button>`).join('')}</div>`);
   actions.forEach(([,fn],i)=>modal.querySelector('[data-exit="'+i+'"]').onclick=fn);
   const close=modal.querySelector('.x');close.hidden=!closeable;close.onclick=closeable?resume:null;
   modal.scrollTop=0
  }
  const leave=()=>render(2),again=()=>{leave();configure()};
  function resume(){modal.close();paused=false;prev=0}
  function pause(help=false){
   if(paused)return;
   sheet(help?'Cara bermain':'Jeda',help?`<p><b>${J.title(b.q)}</b> · ${J.hint(b.q)} Pilih satu batu di setiap pulau angka.</p>
    <p>Gerak dengan ◀ ▶ atau A dan D. Tahan Lompat atau spasi untuk naik tinggi. Tekan ↓ untuk turun. Berdiri di dekat angka, lalu tekan Ambil atau E.</p>
    <p>${!r.mode?'Tahan kanan agar Milo melompati celah dan berhenti di batu. Lepas lalu tekan lagi untuk maju. ':''}Injak kumbang dari atas. Saat tanda seru muncul, tunggu burung lewat di jalur bawah. Segera lompat dari pijakan retak dan perhatikan arah angin.</p>
    <p>Jika melewatkan batu, tekan R atau Ke batu terlewat. Jawaban keliru tidak mengurangi hati. Selesaikan misi tanpa salah memilih batu untuk mendapat satu bintang.</p>`:
    `<p>${label(r)} · ${modes[r.mode]}</p><p>${r.trial?'Latihan ini tidak mengubah skor atau simpanan.':'Batu dan pos terakhir tersimpan di perangkat ini.'}</p>`,
    [['Lanjut bermain',resume],...(help?[]:[['Cara bermain',()=>{paused=false;pause(true)}]]),['Keluar ke Mini Game',leave]],true)
  }
  function ready(){
   if(r.hp<=0)r.hp=J.hearts[r.mode];
   b=J.make(r);view=jumpArt(canvas,b,atlas,reduced);until=0;
   reset();resume();hud();tipText();view.draw();saveRun()
  }
  function finish(){
   if(b.stop==='loss'){
    tone([350,260,170]);
    sheet('Ayo coba lagi!',`<p>Kembali ke pos terakhir dengan ${J.hearts[r.mode]} hati. Batu yang sudah kamu ambil tetap aman.</p>`,[['Ulangi dari pos',ready],['Keluar ke Mini Game',leave]]);return
   }
   const result=J.advance(b);if(!result)return;
   const {perfect,topic,finished}=result,coins=perfect?4:2,q=b.q;
   tone([530,670,790,1050]);
   const proof=`<p><b>${J.title(q)}</b><br>${J.values(q).join(q.kind===2?' × ':' · ')}${q.kind===2?' = '+q.goal:''}</p>`;
   const review=(finished?r.review:r.review.filter(m=>m.stage===r.stage-1)).map(m=>`<p><b>${m.title}</b><br>${m.why.join('<br>')}</p>`).join('');
   if(r.trial){
    sheet('Latihan berhasil!',proof+review+'<p>Coba sembilan lintasan untuk mengumpulkan bintang.</p>',[['Pilih misi',again],['Keluar ke Mini Game',leave]]);return
   }
   user.stats[topic][1]++;Rewards.record(user,perfect);
   if(perfect)user.stats[topic][0]++;
   stats.best=Math.max(stats.best,r.score);stats.gold+=coins;
   if(finished){
    delete stats.checkpoint;stats.wins++;user.rounds++;user.played[7]=(user.played[7]||0)+1;
    if(r.score===9)user.perfect++
   }
   saveRun();
   sheet(finished?'Sembilan bendera diraih!':'Bendera diraih!',`<div class="tc-sum">${perfect?'+1 bintang · ':''}+${coins} koin</div>${proof}
    <p>${finished?'Kamu mendapat '+r.score+' dari 9 bintang.':r.stage%3===0?'Hati penuh lagi! Berikutnya '+J.zones[r.stage/3]+'.':'Lanjutkan dengan '+r.hp+' hati.'}</p>${review?'<h3>Yuk, pelajari lagi</h3>'+review:''}`,
    [[finished?'Main lagi':'Masuk lintasan '+(r.stage+1),finished?again:ready],['Keluar ke Mini Game',leave]])
  }
  function loop(now){
   if(live!==state)return;
   if(!paused){
    const dt=prev?Math.min(.075,(now-prev)/1000):0;prev=now;
    let left=dt*[.76,1,1.16][r.mode];
    const dir=Number(held('right'))-Number(held('left'))||(jog>0?step:0),high=held('jump');
    jog-=dt;
    while(left>0&&!b.stop){
     const s=Math.min(left,1/120),oldX=b.a.x;J.tick(b,s,dir,high);left-=s;
     if(!b.started)break;
     // Give a beginner time to compare the two stones before running on.
     if(!r.mode&&dir===1&&b.a.ground?.site!=null&&J.target(b)&&oldX<b.sites[b.a.ground.site].x&&b.a.x>=b.sites[b.a.ground.site].x){
      b.a.x=b.sites[b.a.ground.site].x;b.a.vx=0;reset();break
     }
    }
    for(const e of b.events.splice(0)){
     view.event(e);
     const [k,v]=e;
     if(k==='jump'){tone([405]);continue}
     if(k==='stomp'){tone([310,540]);continue}
     if(k==='win')continue;
     if(k!=='post'){
      if(k==='return'||k==='hit')reset();
      notice=k==='return'?'Cari batu yang cocok di sini.':k==='hit'?v+'. Coba lagi dari pos ini.':k==='right'?'Tepat! '+v:v;
      until=b.time+(k==='wrong'?3.8:1.65);
      if(k==='right')tone([660,890]);
      if(k==='wrong'||k==='hit')tone([280,190])
     }
     if(k!=='note'){hud();saveRun()}
    }
    tipText();view.draw(dt);
    if(b.stop)finish()
   }
   state.frame=requestAnimationFrame(loop)
  }
  function press(id,k){
   if(paused||pressed.has(id))return;
   pressed.set(id,k);sync();
   if(k==='left'||k==='right'){step=k==='left'?-1:1;jog=.115}
   if(k==='jump')J.jump(b);
   if(k==='drop')J.drop(b);
   if(k==='take')J.take(b);
   if(k==='back'&&!ret.hidden)J.back(b)
  }
  const release=id=>{if(pressed.delete(id))sync()};
  for(const el of pad){
   on(el,'pointerdown',e=>{
    if(e.button!==0||paused)return;
    e.preventDefault();el.setPointerCapture(e.pointerId);press(e.pointerId,el.dataset.jp)
   });
   for(const name of ['pointerup','pointercancel','lostpointercapture'])on(el,name,e=>release(e.pointerId));
   on(el,'contextmenu',e=>e.preventDefault())
  }
  const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump',KeyS:'drop',ArrowDown:'drop',KeyE:'take',Enter:'take',KeyR:'back'};
  on(window,'keydown',e=>{
   if(paused||e.ctrlKey||e.altKey||e.metaKey)return;
   if(['Escape','KeyP'].includes(e.code)){e.preventDefault();pause();return}
   if(bindings[e.code]){
    if(e.code==='Enter'&&e.target.tagName==='BUTTON')return;
    e.preventDefault();if(!e.repeat)press(e.code,bindings[e.code])
   }
  });
  on(window,'keyup',e=>release(e.code));
  on(document,'visibilitychange',()=>{if(document.hidden)pause()});on(window,'blur',()=>pause());
  on(modal,'cancel',e=>{e.preventDefault();if(canResume)resume()});
  $('#jpBack').onclick=$('#jpPause').onclick=()=>pause();
  $('#jpHelp').onclick=()=>pause(true);
  ret.onclick=()=>{if(!paused)J.back(b)};
  $('#jpSound').onclick=()=>{sound();soundIcon()};soundIcon();
  on(window,'resize',()=>{view=jumpArt(canvas,b,atlas,reduced);view.draw()});
  ready();state.frame=requestAnimationFrame(loop)
 }
 return {configure,dispose}
})();
if(location.hash==='#lompat-angka'){render(2);Jump.configure()}
