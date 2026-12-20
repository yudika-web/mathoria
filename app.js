'use strict';
const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog');
const paths={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 pad:'M9 5h6q5-1 6 5l1 7q0 5-4 2l-3-3H9l-3 3q-4 3-4-2l1-7q1-6 6-5ZM6 11h4m-2-2v4m7-1h.1M18 10h.1',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 1h10',
 down:'m6 9 6 6 6-6',right:'m9 5 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 sound:'M3 9h4l5-5v16l-5-5H3Zm13-1q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
 close:'M6 6l12 12M18 6 6 18',play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
 star:'M12 2 15 8l7 1-5 5 1.3 7L12 18l-6.3 3L7 14 2 9l7-1Z',check:'m4 12 5 5 11-11'
};
function icon(k,size=21){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${k==='play'?'currentColor':k==='star'?'#ffcb24':'none'}" stroke="${k==='star'?'#f49a06':'currentColor'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`}
const games=['Tank Angka','Pancing Pintar','Bom Labirin','Roket Bintang'];
const descriptions=['Hindari ranjau dan kalahkan Titan di Green Valley.','Hindari sengatan dan koleksi 32 jenis ikan.','Ledakkan peti, hindari monster, dan bawa kristal ke portal.','Tembus pertahanan musuh dan taklukkan tiga bos galaksi.'];
const avatars=['🐱','🐼','🐰','🦊','🐯','🐸','🐨','🦁','🐶','🐵','🦉','🐧'];
const clean=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fresh=(name='Petualang',av=0)=>({name,av,stats:topics.map(()=>[0,0]),rounds:0,played:[0,0,0,0],perfect:0,level:0});
const key='mathoria-v1';
let db={people:[fresh()],id:0,sound:true},current=0,ctx,session=null;
function warn(){ $('#warning').textContent='Penyimpanan lokal tidak tersedia. Progres hanya berlaku selama halaman ini terbuka.' }
try{let data=JSON.parse(localStorage.getItem(key));if(data?.people?.[data.id])db=data}catch{warn()}
let user=db.people[db.id];
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{warn()}}
function tone(notes){
 if(!db.sound)return;
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();
  notes.forEach((freq,i)=>{let o=ctx.createOscillator(),g=ctx.createGain(),time=ctx.currentTime+i*.096;
   o.frequency.value=freq;o.type='sine';o.connect(g).connect(ctx.destination);
   g.gain.setValueAtTime(.001,time);g.gain.exponentialRampToValueAtTime(.12,time+.015);g.gain.exponentialRampToValueAtTime(.001,time+.24);o.start(time);o.stop(time+.25)
  })
 }catch{}
}
const stars=()=>user.stats.reduce((n,s)=>n+s[0],0);
const labels=['Beranda','Belajar','Mini Game','Prestasi'];
function header(){
 $('header').innerHTML=`<div class="wrap bar"><button class="logo" onclick="go(0)"><img src="art/hat.svg" alt="">Mathoria</button>
 <nav>${labels.map((v,i)=>`<button class="${current===i?'active':''}" onclick="go(${i})">${icon(['home','book','pad','trophy'][i])}${v}</button>`).join('')}</nav>
 <div class="tools"><button class="audio" aria-label="${db.sound?'Matikan':'Aktifkan'} suara" onclick="sound()">${icon(db.sound?'sound':'mute')}</button>
 <button class="coins" aria-label="${stars()} bintang, lihat prestasi" onclick="go(3)">${icon('star',23)}${stars()}</button>
 <button class="person" aria-label="Profil ${clean(user.name)}" onclick="profile()"><span class="avatar">${avatars[user.av]}</span><b>${clean(user.name)}</b>${icon('down',16)}</button></div></div>`
}
function sound(){db.sound=!db.sound;save();header();tone([640,840])}
function popup(title,body){
 modal.innerHTML=`<button class="x" aria-label="Tutup" onclick="modal.close()">${icon('close')}</button><h2 id="dialogTitle">${title}</h2>${body}`;
 if(!modal.open)modal.showModal()
}
function profile(add=false){
 let p=add?fresh('',1):user;
 popup(add?'Pemain Baru':'Profil Pemain',`<form onsubmit="saveProfile(event,${add})"><label for="name">Nama panggilan</label>
 <input id="name" required maxlength="18" placeholder="Ketik namamu" value="${clean(p.name)}" autocomplete="off"><h4>Pilih avatar</h4>
 <div class="avatars">${avatars.map((a,i)=>`<label><input type="radio" name="av" value="${i}" ${p.av===i?'checked':''}><span>${a}</span></label>`).join('')}</div>
 <p class="minor">Nama dan progres tersimpan di peramban ini.</p><button class="primary wide">Simpan Profil</button></form>
 ${add?'':`<h4>Ganti pemain</h4><div class="switch">${db.people.map((p,i)=>i===db.id?'':`<button onclick="switchTo(${i})">${avatars[p.av]} ${clean(p.name)}</button>`).join('')}<button onclick="profile(true)">＋ Pemain baru</button></div>`}`)
}
function saveProfile(e,add){
 e.preventDefault();let name=$('#name').value.trim(),av=Number(new FormData(e.target).get('av'));
 if(!name){$('#name').value='';$('#name').reportValidity();return}
 if(add){db.people.push(fresh(name,av));switchTo(db.people.length-1)}
 else{Object.assign(user,{name,av});save();modal.close();header();if(current===3)render(3)}
}
function switchTo(id){db.id=id;user=db.people[id];save();modal.close();render(0)}
function go(i){
 if(session&&!session.done&&!(session.i===4&&session.resolved))popup('Keluar dari ronde?',`<p>Hasil soal yang sudah selesai tetap tercatat.</p><button class="primary wide" onclick="render(${i})">Keluar</button><button class="plain wide" onclick="modal.close()">Lanjutkan ronde</button>`);
 else render(i)
}
function title(t,i,more=''){return `<div class="sectionTitle"><h2><span class="marker">${icon(i,25)}</span>${t}</h2>${more}</div>`}
const colors=[['#e2f8eb','#20c781','#069965'],['#e4f2ff','#409eff','#2075df'],['#fff0d9','#ffad25','#f17609'],['#f1e8ff','#ae71fa','#8646e8'],['#ffe7ee','#fc7199','#e64271'],['#def8f8','#1acec1','#009d9a'],['#fff6cf','#ffbd1d','#f69111'],['#eaeaff','#8981ff','#544edb']];
function symbol(i){
 let shapes=['M32 13v38M13 32h38','M13 32h38','M18 18l28 28M46 18 18 46','M13 32h38M32 12h.1M32 52h.1'];
 let body=i<4?`<path d="${shapes[i]}" stroke="url(#s${i})" stroke-width="12" stroke-linecap="round"/>`:
 i<6?`<text x="32" y="46" text-anchor="middle" font-size="${i===4?38:45}" stroke="url(#s${i})" stroke-width="1.7" fill="url(#s${i})" font-weight="1000">${i===4?'0,5':'x²'}</text>`:
 i===6?'<path d="M29 6A26 26 0 1 0 58 35H29Z" fill="url(#s6)"/><path d="M35 4V29H60Q58 7 35 4" fill="#ff8650"/>':
 '<rect x="5" y="14" width="54" height="39" rx="5" fill="#6766ea"/><path d="M32 18Q22 10 8 11V46Q22 45 32 52Q44 45 56 46V11Q42 10 32 18" fill="white" stroke="#948fff" stroke-width="3"/><path d="M32 18V50M14 22l11 3M14 30l11 3M39 25l11-3M39 33l11-3" stroke="#8d83f8" stroke-width="3" stroke-linecap="round"/><path d="M42 10v16l4-4 4 3V9" fill="#ff9153"/>';
 return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="s${i}" gradientUnits="userSpaceOnUse" x2="0" y2="57"><stop stop-color="${colors[i][1]}"/><stop offset="1" stop-color="${colors[i][2]}"/></linearGradient></defs>${body}</svg>`
}
function topicCards(detail=false){
 return `<div class="topics ${detail?'large':''}">${topics.map((v,i)=>`<button style="--bg:${colors[i][0]};--ink:${colors[i][2]}" onclick="setup(${i})">${symbol(i)}${v}${detail?`<small>${['Gabungkan dua kumpulan','Cari tahu sisanya','Hitung kelompok yang sama','Bagi benda sama rata','Lompat di garis bilangan','Perkalian berulang','Bagian dari satu utuh','Matematika sehari-hari'][i]}</small>`:''}</button>`).join('')}</div>`
}
function gameCards(detail=false){
 return `<div class="games">${games.map((v,i)=>`<button class="game" onclick="setup(7,${i})"><div class="cover g${i}"></div><div class="gameTitle">${v}<span>${icon('play',16)}</span></div>${detail?`<p>${descriptions[i]}</p>`:''}</button>`).join('')}</div>`
}
function scrollToGames(){
 const row=$('.games');
 if(!row)return;
 const heading=row.previousElementSibling;
 heading.querySelector('button')?.focus({preventScroll:true});
 heading.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function render(i){
 window.Tank?.dispose();
 window.Labyrinth?.dispose();
 window.Ocean?.dispose();
 window.Orbit?.dispose();
 modal.close();session=null;current=i;header();window.scrollTo(0,0);main.className='wrap';
 main.innerHTML=i===0?`<section class="hero"><h1>Petualangan<br><em>Angka Ajaib!</em></h1>
 <p>Belajar matematika sambil bermain bersama Milo.</p>
 <button class="primary" onclick="go(1)">${icon('play',19)}Mulai Belajar</button></section>
 ${title('Pilih Topik','book','<button class="link jump" onclick="scrollToGames()">Gulir ke game '+icon('down',18)+'</button>')}${topicCards()}
 ${title('Mini Game','pad','<button class="link" onclick="go(2)">Lihat semua '+icon('right',16)+'</button>')}${gameCards()}`:
 i===1?`<h1>Pilih Topik Belajar</h1><p>Mulai dari gambar, lalu pecahkan lima soal. Kamu bisa mencoba lagi!</p>${topicCards(true)}<button class="primary mix" onclick="setup(7,-1,false)">Latihan Campuran ${icon('right',16)}</button>`:
 i===2?`<h1>Mini Game</h1><p>Pilih arena, topik, dan tingkat kesulitanmu.</p>${gameCards(true)}`:achievements();
}
function achievements(){
 let total=user.stats.reduce((n,s)=>n+s[1],0);
 let badges=[['🌱','Langkah Pertama',user.rounds>0,'Selesaikan satu ronde'],['🎯','Tepat Semua',user.perfect>0,'Raih 5 bintang dalam satu ronde'],['🕹️','Penjelajah',user.played.every(Boolean),'Selesaikan keempat mini game'],['🏆','Ahli Angka',user.stats.slice(0,7).every(s=>s[0]>=5),'Raih 5 bintang di setiap topik hitung']];
 return `<h1>Prestasi ${clean(user.name)}</h1><p>${stars()} bintang dari ${total} soal · ${user.rounds} ronde selesai</p>
 <div class="badges">${badges.map(([icon,name,ok,tip])=>`<div class="${ok?'won':''}"><span>${icon}</span><b>${name}</b><small>${ok?'Berhasil diraih!':tip}</small></div>`).join('')}</div>
 ${user.tank?'<p class="tank-record">Tank Angka · '+user.tank.wins+' kemenangan · '+user.tank.gold+' koin · Rekor '+user.tank.best+' bintang dari 10</p>':''}
 ${user.labyrinth?'<p class="tank-record">Bom Labirin · '+user.labyrinth.wins+' kemenangan · '+user.labyrinth.gold+' koin · Rekor '+user.labyrinth.best+' bintang dari 10</p>':''}
 ${user.orbit?'<p class="tank-record">Roket Bintang · '+user.orbit.wins+' kemenangan · '+user.orbit.gold+' koin · Rekor '+user.orbit.best+' bintang dari 10</p>':''}
 ${user.ocean?'<div class="o-record"><b>Pancing Pintar · '+user.ocean.wins+' kemenangan · '+user.ocean.gold+' koin · Rekor '+user.ocean.best+' bintang dari 10</b><button onclick="Ocean.collection()">Akuarium saya '+user.ocean.fish.filter(Boolean).length+' / '+FishingTrip.names.length+' '+icon('right',16)+'</button></div>':''}
 ${title('Hasil Belajar','trophy')}<div class="results"><p>Bintang diberikan untuk jawaban yang langsung tepat. Soal cerita dihitung di topik asalnya.</p>
 ${topics.slice(0,7).map((name,i)=>{let [n,m]=user.stats[i];return `<button onclick="setup(${i})">${name}<progress max="${m||1}" value="${n}"></progress>${icon('star',18)} ${n} / ${m} ${icon('right',16)}</button>`}).join('')}</div>`
}
function setup(t,g=-1,story=t===7&&g===-1){
 if(g===0)return Tank.configure(t);
 if(g===1)return Ocean.configure(t);
 if(g===2)return Labyrinth.configure(t);
 if(g===3)return Orbit.configure(t);
 popup(g!==-1?games[g]:story?'Soal Cerita':t===7?'Latihan Campuran':topics[t],`<form onsubmit="start(event,${g})">
 ${g!==-1?`<div class="cover g${g}"></div><p>${descriptions[g]}</p>`:''}
 <label for="choose">Topik</label><select id="choose">${[...topics.slice(0,7),'Campuran'].map((v,i)=>`<option value="${i}" ${t===i?'selected':''}>${v}</option>`).join('')}</select>
 <h4>Tingkat kesulitan</h4><div class="levels">${levels.map((x,i)=>`<label><input type="radio" name="level" value="${i}" ${i===user.level?'checked':''}><span>${x}</span></label>`).join('')}</div>
 ${g<0?`<label class="story"><input type="checkbox" name="story" ${story?'checked':''}> Gunakan soal cerita</label>`:''}
 <button class="primary wide">${icon('play',17)} Mulai ${g<0?'Latihan':'Bermain'}</button></form>`)
}
function start(e,g){
 e.preventDefault();let data=new FormData(e.target);user.level=+data.get('level');save();
 begin(+$('#choose').value,user.level,!!data.get('story'),g)
}
function begin(t,l,story,g){
 modal.close();session={t,l,story,g,list:newSet(t,l,story),i:0,score:0,review:[]};
 current=g<0?1:2;header();tone([520,680]);question()
}
function display(str){return str.replace(/(\d+)\/(\d+)/g,'<span class="frac"><span>$1</span><span>$2</span></span>')}
function question(){
 let s=session,q=s.q=s.list[s.i];s.tried=[];s.lock=false;s.resolved=false;
 let game=s.g>=0;
 main.className='wrap round';window.scrollTo(0,0);
 main.innerHTML=`<div class="roundBar"><button aria-label="Kembali" onclick="go(current)">${icon('back')}</button><b>${game?games[s.g]:s.story?'Soal Cerita':topics[q.t]}</b><span>${s.i+1} / 5</span><progress value="${s.i+1}" max="5"></progress>${icon('star')}${s.score}</div>
 <section class="quiz"><small>${topics[q.t]} · ${levels[s.l]}</small><h2 class="${s.story||q.expr.includes('?')?'word':''}">${s.story?q.prompt:display(q.expr)+(q.expr.includes('?')?'':' = ?')}</h2>
 ${!game||q.expr.includes('?')?q.pic:''}
 ${game?arena(s):`<div class="answers">${q.opts.map((x,i)=>`<button data-opt="${i}" onclick="answer(${i})">${display(x)}</button>`).join('')}</div>`}
 <div id="feedback" aria-live="polite"></div>
 <details><summary>💡 Petunjuk</summary>${game&&!q.expr.includes('?')?q.pic:''}${s.story&&!q.expr.includes('?')?q.expr+' = ? · ':''}${q.hint}</details></section>`
}
function answer(i){
 let s=session;if(!s||s.lock||s.resolved||s.tried.includes(i))return;
 let q=s.q,ok=q.opts[i]===q.answer,f=$('#feedback');
 let btn=$('[data-opt="'+i+'"]');if(btn){btn.disabled=true;btn.classList.add(ok?'good':'bad')}
 if(!ok){
  s.tried.push(i);tone([290,210]);
  if(s.tried.length===1){
   f.className='retry';f.textContent='Coba lagi! '+q.hint;
   if(s.g===2)resetMaze();
   return
  }
 }
 let win=!s.tried.length;s.resolved=true;user.stats[q.t][1]++;
 if(win){user.stats[q.t][0]++;s.score++}else{s.review.push(q)}
 if(ok)tone([523,659,784]);
 if(s.i===4){
  user.rounds++;if(s.score===5)user.perfect++;if(s.g>=0)user.played[s.g]++
 }
 save();header();
 $('.roundBar').lastChild.textContent=s.score;
 document.querySelectorAll('[data-opt]').forEach(b=>{b.disabled=true;if(q.opts[+b.dataset.opt]===q.answer)b.classList.add('good')});
 f.className=ok?'correct':'retry';
 f.innerHTML=`<b>${win?'Tepat! +1 ⭐':ok?'Berhasil diperbaiki!':'Jawaban yang tepat adalah '+q.answer+'.'}</b><div>${s.story&&!q.expr.includes('?')?q.expr+' = '+q.answer+'. ':''}${q.reason}</div>
 <button class="primary" onclick="next()">${s.i===4?'Lihat Hasil':'Soal Berikutnya'} ${icon('right',16)}</button>`;
 f.scrollIntoView({block:'nearest',behavior:'smooth'})
}
function next(){
 let s=session;if(!s?.resolved||s.done)return;
 if(++s.i<5)return question();
 s.done=true;window.scrollTo(0,0);tone([523,659,784,1047]);
 main.innerHTML=`<section class="quiz finish"><div class="medal">🏆</div><h1>${s.score===5?'Sempurna':'Ronde selesai'}, ${clean(user.name)}!</h1>
 <div class="bigStars">${seq(5,i=>`<span class="${i<s.score?'':'empty'}">${icon('star',44)}</span>`)}</div><p>${s.score} dari 5 soal langsung benar.</p>
 <button class="primary" onclick="begin(session.t,session.l,session.story,session.g)">Main Lagi</button> <button class="plain" onclick="render(0)">Beranda</button>
 ${s.review.length?'<h3>Ayo pelajari kembali</h3>'+s.review.map(q=>`<details><summary>${q.prompt} → ${q.answer}</summary>${q.pic}${q.reason}</details>`).join(''):''}</section>`;
}
render(0);
