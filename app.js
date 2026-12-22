'use strict';
const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog');
const paths={
 bag:'M4 7h16l1 14H3L4 7ZM8 10V6a4 4 0 0 1 8 0v4',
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
const games=['Tank Angka','Pancing Pintar','Bom Labirin','Roket Bintang','Tambang Kristal','Labirin Bintang','Menara Kristal','Lompat Angka'];
const descriptions=['Hindari ranjau dan kalahkan Titan di Green Valley.','Hindari sengatan dan koleksi 32 jenis ikan.','Ledakkan peti, hindari monster, dan bawa kristal ke portal.','Tembus pertahanan musuh dan taklukkan tiga bos galaksi.','Ambil dua kristal angka, jebak Rone, dan buka lift menuju permukaan.','Ikuti pola angka bersama Lumi dan hindari landak di sembilan taman.','Bangun pertahanan dan lindungi tiga kastel dari serbuan jeli.','Lompati jurang dan pilih batu angka untuk membangun jembatan menuju bendera.'];
const avatars=['🐱','🐼','🐰','🦊','🐯','🐸','🐨','🦁','🐶','🐵','🦉','🐧'];
const clean=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fresh=(name='Petualang',av=0)=>({name,av,stats:Array.from({length:Study.names.length},()=>[0,0]),rounds:0,played:Array(games.length).fill(0),perfect:0,level:0});
const key='mathoria-v1';
let db={people:[fresh()],id:0,sound:true},current=0,ctx,session=null;
function warn(){ $('#warning').textContent='Penyimpanan lokal tidak tersedia. Progres hanya berlaku selama halaman ini terbuka.' }
try{let data=JSON.parse(localStorage.getItem(key));if(data?.people?.[data.id])db=data}catch{warn()}
for(const profile of db.people){
 while(profile.played.length<games.length)profile.played.push(0);
 while(profile.stats.length<Study.names.length)profile.stats.push([0,0])
}
let user=db.people[db.id];
function save(){try{localStorage.setItem(key,JSON.stringify(db));return true}catch{warn();return false}}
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
const labels=['Beranda','Belajar','Mini Game','Prestasi','Toko'];
function header(){
 $('header').innerHTML=`<div class="wrap bar"><button class="logo" onclick="go(0)"><img src="art/hat.svg" alt="">Mathoria</button>
 <nav>${labels.map((v,i)=>`<button class="${current===i?'active':''}" onclick="go(${i})">${icon(['home','book','pad','trophy','bag'][i])}${v}</button>`).join('')}</nav>
 <div class="tools"><button class="audio" aria-label="${db.sound?'Matikan':'Aktifkan'} suara" onclick="sound()">${icon(db.sound?'sound':'mute')}</button>
 <button class="coins" aria-label="${stars()} bintang, lihat prestasi" onclick="go(3)">${icon('star',23)}${stars()}</button>
 <button class="person" aria-label="Profil ${clean(user.name)}" onclick="profile()"><span class="avatar">${avatars[user.av]}</span><b>${clean(user.name)}</b>${icon('down',16)}</button></div></div>`
}
function sound(){db.sound=!db.sound;save();header();tone([640,840])}
function popup(title,body){
 modal.innerHTML=`<button class="x" aria-label="Tutup" onclick="modal.close()">${icon('close')}</button><h2 id="dialogTitle">${title}</h2>${window.Rewards?.loadout(games.indexOf(title))||''}${body}`;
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
 window.Jump?.dispose();
 window.Tower?.dispose();
 window.Garden?.dispose();
 window.Mine?.dispose();
 window.Tank?.dispose();
 window.Labyrinth?.dispose();
 window.Ocean?.dispose();
 window.Orbit?.dispose();
 modal.close();session=null;current=i;header();window.scrollTo(0,0);main.className='wrap';
 main.innerHTML=i===0?`<section class="hero"><h1>Petualangan<br><em>Angka Ajaib!</em></h1>
 <p>Belajar matematika sambil bermain bersama Milo.</p>
 <button class="primary" onclick="go(1)">${icon('play',19)}Mulai Belajar</button></section>
 ${title('Pilih Topik','book','<button class="link jump" onclick="scrollToGames()">Gulir ke game '+icon('down',18)+'</button>')}${Study.cards(true)}
 ${title('Mini Game','pad','<button class="link" onclick="go(2)">Lihat semua '+icon('right',16)+'</button>')}${gameCards()}`:
 i===1?Study.page():
 i===2?`<h1>Mini Game</h1><p>Pilih arena, topik, dan tingkat kesulitanmu.</p>${gameCards(true)}${Rewards.strip()}${window.Plans?.cards()||''}`:i===4?Rewards.start():achievements();
}
function achievements(){
 let total=user.stats.reduce((n,s)=>n+s[1],0);
 return `<h1>Prestasi ${clean(user.name)}</h1><p>${stars()} bintang dari ${total} soal · ${user.rounds} ronde selesai</p>
 ${Rewards.strip()}
 ${user.jump?'<p class="tank-record">Lompat Angka · '+user.jump.wins+' kemenangan · '+user.jump.gold+' koin diraih · Rekor '+user.jump.best+' bintang dari 9</p>':''}
 ${user.tower?'<p class="tank-record">Menara Kristal · '+user.tower.wins+' kemenangan · '+user.tower.gold+' koin diraih · Rekor '+user.tower.best+' bintang dari 15</p>':''}
 ${user.garden?'<p class="tank-record">Labirin Bintang · '+user.garden.wins+' kemenangan · '+user.garden.gold+' koin diraih · Rekor '+user.garden.best+' bintang dari 9</p>':''}
 ${user.mine?'<p class="tank-record">Tambang Kristal · '+user.mine.wins+' kemenangan · '+user.mine.gold+' koin diraih · Rekor '+user.mine.best+' bintang dari 9</p>':''}
 ${user.tank?'<p class="tank-record">Tank Angka · '+user.tank.wins+' kemenangan · '+user.tank.gold+' koin diraih · Rekor '+user.tank.best+' bintang dari 10</p>':''}
 ${user.labyrinth?'<p class="tank-record">Bom Labirin · '+user.labyrinth.wins+' kemenangan · '+user.labyrinth.gold+' koin diraih · Rekor '+user.labyrinth.best+' bintang dari 10</p>':''}
 ${user.orbit?'<p class="tank-record">Roket Bintang · '+user.orbit.wins+' kemenangan · '+user.orbit.gold+' koin diraih · Rekor '+user.orbit.best+' bintang dari 10</p>':''}
 ${user.ocean?'<div class="o-record"><b>Pancing Pintar · '+user.ocean.wins+' kemenangan · '+user.ocean.gold+' koin diraih · Rekor '+user.ocean.best+' bintang dari 10</b><button onclick="Ocean.collection()">Akuarium saya '+user.ocean.fish.filter(Boolean).length+' / '+FishingTrip.names.length+' '+icon('right',16)+'</button></div>':''}
 ${title('Hasil Belajar','trophy')}<div class="results"><p>Bintang diberikan untuk jawaban yang langsung tepat. Soal cerita dihitung di topik asalnya.</p>
 ${Study.ids.map(i=>{let name=Study.names[i],[n,m]=user.stats[i];return `<button onclick="setup(${i})">${name}<progress max="${m||1}" value="${n}"></progress>${icon('star',18)} ${n} / ${m} ${icon('right',16)}</button>`}).join('')}</div>`
}
function setup(t,g=-1,story=t===7&&g===-1){
 if(g===7)return Jump.configure();
 if(g===6)return Tower.configure();
 if(g===5)return Garden.configure();
 if(g===4)return Mine.configure();
 if(g===0)return Tank.configure(t);
 if(g===1)return Ocean.configure(t);
 if(g===2)return Labyrinth.configure(t);
 if(g===3)return Orbit.configure(t);
 Study.menu(t===7&&!story?11:t)
}
function start(e,g){
 e.preventDefault();let data=new FormData(e.target);user.studyLevel=+data.get('level');save();
 begin(+data.get('topic'),user.studyLevel,!!data.get('story'),g,data.get('format')||'mix')
}
function begin(t,l,story,g,format='mix'){
 modal.close();session={t,l,story,g,format,list:Quiz.prepare(Study.set(t,l,story),l,story,format),i:0,score:0,review:[]};
 current=g<0?1:2;header();tone([520,680]);question()
}
function display(str){return str.replace(/(\d+)\/(\d+)/g,'<span class="frac"><span>$1</span><span>$2</span></span>')}
function question(){
 let s=session,q=s.q=s.list[s.i];s.tried=[];s.lock=false;s.resolved=false;
 main.className='wrap round s-round';window.scrollTo(0,0);
 main.innerHTML=`<div class="roundBar"><button aria-label="Kembali" onclick="go(current)">${icon('back')}</button><b>${Study.names[q.t]}</b><span>${s.i+1} / 5</span><progress value="${s.i+1}" max="5"></progress>${icon('star')}${s.score}</div>
 <section class="quiz s-quiz" style="--tint:${['#dbf8ef','#e2f1ff','#fff1d7','#f3eaff'][q.t%4]}">
 <small>${s.story?'Soal Cerita · ':''}${Study.grades[s.l]} · ${Quiz.labels[q.task.mode]}</small>
 ${Quiz.title(q,s.story)}
 ${Quiz.worksheet(q)}
 <div id="feedback" aria-live="polite"></div>
 <details class="s-hint"><summary>${Study.item(14)} Petunjuk Milo</summary>${Quiz.guide(q,s.story)}</details></section>`;
 Study.mount();Quiz.bind()
}
function answer(i){
 const s=session;if(!s||s.lock||s.resolved||s.q.task.mode!=='choice'||s.tried.includes(i))return;
 const ok=Quiz.correct(s.q,s.q.opts[i]);
 const btn=$('[data-opt="'+i+'"]');if(btn){btn.disabled=true;btn.classList.add(ok?'good':'bad')}
 grade(ok,i)
}
function grade(ok,token){
 const s=session;if(!s||s.lock||s.resolved||s.tried.includes(token))return;
 const q=s.q,f=$('#feedback');
 if(!ok){
  s.tried.push(token);tone([290,210]);
  if(s.tried.length===1){
   f.className='retry';f.textContent='Coba lagi! '+Quiz.hint(q);
   Quiz.changed();
   f.scrollIntoView({block:'nearest'});
   return
  }
 }
 let win=!s.tried.length;s.resolved=true;user.stats[q.t][1]++;window.Rewards?.record(user,win);
 if(win){user.stats[q.t][0]++;s.score++}else{s.review.push(q)}
 if(ok)tone([523,659,784]);
 if(s.i===4){
  user.rounds++;if(s.score===5)user.perfect++;if(s.g>=0)user.played[s.g]++
 }
 save();header();
 $('.roundBar').lastChild.textContent=s.score;
 document.querySelectorAll('[data-opt]').forEach(b=>{b.disabled=true;if(q.opts[+b.dataset.opt]===q.answer)b.classList.add('good')});
 Quiz.finish(q);
 f.className=ok?'correct':'retry';
 f.innerHTML=`<b>${win?'Tepat! +1 ⭐':ok?'Berhasil diperbaiki!':q.solution?'Pelajari jawabannya, yuk!':'Jawaban yang tepat adalah '+q.answer+'.'}</b><div>${s.story&&!q.expr.includes('?')?q.expr+' = '+q.answer+'. ':''}</div>${Quiz.solution(q)}
 <button class="primary" onclick="next()">${s.i===4?'Lihat Hasil':'Soal Berikutnya'} ${icon('right',16)}</button>`;
 f.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function next(){
 let s=session;if(!s?.resolved||s.done)return;
 if(++s.i<5)return question();
 s.done=true;window.scrollTo(0,0);tone([523,659,784,1047]);
 main.innerHTML=`<section class="quiz finish"><div class="s-cup">${Study.item(15)}</div><h1>${s.score===5?'Sempurna':'Ronde selesai'}, ${clean(user.name)}!</h1>
 <div class="bigStars">${seq(5,i=>`<span class="${i<s.score?'':'empty'}">${icon('star',44)}</span>`)}</div><p>${s.score} dari 5 soal langsung benar. +${25+5*s.score} XP · +${s.score*2} koin</p>
 <button class="primary" onclick="begin(session.t,session.l,session.story,session.g,session.format)">Latihan Lagi</button> <button class="plain" onclick="render(1)">Pilih Topik</button>
 ${s.review.length?'<h3>Ayo pelajari kembali</h3>'+s.review.map(Quiz.review).join(''):''}</section>`;
 Study.mount()
}
if(window.location?.hash==='#rencana-game'&&window.Plans){
 render(2);
 document.getElementById('rencana-game')?.scrollIntoView({block:'start'})
}else{
 const links={'#waktu':15,'#geometri-2d':9,'#geometri-3d':10};
 const topic=links[window.location?.hash];
 render(topic||window.location?.hash==='#belajar'?1:0);
 if(topic)Study.lesson(topic,0)
}
