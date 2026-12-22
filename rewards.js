'use strict';
window.Rewards=(()=>{
 const keys=['tank','ocean','labyrinth','orbit','mine','garden','tower','jump'];
 const names=['Tank Zamrud','Bahtera Giok','Milo Rimba','Sayap Zamrud',
  'Tank Rubi','Bahtera Raja','Raja Milo','Phoenix Surya',
  'Meriam Kilat','Joran Penyelamat','Sepatu Sayap','Perisai Bintang'];
 const rects=[[43,7,226,294],[315,99,304,164],[639,8,265,295],[943,6,310,299],
  [40,315,238,305],[313,395,314,177],[636,307,285,318],[937,316,317,303],
  [10,636,300,289],[314,629,290,297],[625,660,314,246],[953,626,294,304],
  [9,958,292,282],[323,969,287,260],[620,931,307,311],[945,941,303,302]];
 const asset='art/gear.webp';
 let atlas,tab=0,filter=-1;
 function preload(){
  if(!atlas){atlas=new Image();atlas.src=asset}
 }
 function pic(id){
  const [x,y,w,h]=rects[id];
  return `<i class="gearPic" aria-hidden="true" style="aspect-ratio:${w}/${h};background-size:${125400/w}% ${125400/h}%;background-position:${100*x/(1254-w)}% ${100*y/(1254-h)}%"></i>`
 }
 function state(u){
  return u.shop??={owned:{},skin:{},off:{},claimed:{},coins:0,gems:0,combo:0,best:0,chest:false}
 }
 // Rebuild total earnings from the player's existing records. Store only spending and unlocks.
 function wallet(u){
  const s=state(u),stars=u.stats.reduce((n,p)=>n+p[0],0),xp=5*u.stats.reduce((n,p)=>n+p[1],stars);
  const level=1+Math.floor(xp/100),gold=keys.reduce((n,k)=>n+(u[k]?.gold||0),0);
  return {xp,level,coins:gold+stars*2+(s.chest?40:0)-s.coins,
   gems:level-1+Object.keys(s.claimed).length+Number(s.chest)-s.gems}
 }
 function record(u,first){
  const s=state(u);s.combo=first?s.combo+1:0;s.best=Math.max(s.best,s.combo)
 }
 const species=u=>u.ocean?.fish?.filter(Boolean).length||0;
 function badges(u){
  return [
   ['🌱','Langkah Pertama','Selesaikan satu ronde',u.rounds,1],
   ['🎯','Tepat Semua','Raih semua bintang dalam satu ronde',u.perfect,1],
   ['🕹️','Penjelajah','Tuntaskan empat mini game berbeda',Math.min(4,u.played.filter(Boolean).length),4],
   ['🏆','Ahli Angka','Raih 5 bintang di setiap topik hitung',u.stats.slice(0,7).filter(p=>p[0]>=5).length,7],
   ['🔥','Tak Terhenti','Jawab tepat 10 kali beruntun',state(u).best,10],
   ['🪄','Penyihir Muda','Capai level 5',wallet(u).level,5],
   ['🐠','Sahabat Laut','Kumpulkan 5 jenis ikan',species(u),5],
   ['🐋','Penjaga Samudra','Lengkapi akuariummu',species(u),32],
   ...keys.map((k,i)=>[['🏅','🎣','💣','🚀','⛏️','🐰','🏰','🚩'][i],['Komandan','Pemancing Ulung','Ahli Labirin','Pilot Bintang','Penambang Ulung','Penjaga Taman','Pelindung Kastel','Pelompat Awan'][i],'Tuntaskan '+games[i],u.played[i],1])
  ]
 }
 function ready(u){return badges(u).filter((b,i)=>b[3]>=b[4]&&!state(u).claimed[i]).length}
 function tier(u,g){const s=state(u);return s.off[g]?0:s.owned[8+g]||0}
 function active(s,id){return id<8?s.skin[id%4]===id:!!s.owned[id]&&!s.off[id%4]}
 function draw(c,u,g,x,y,w,h,angle=0){
  const id=u.shop?.skin[g];if(id==null)return false;
  preload();if(!atlas.naturalWidth)return false;
  c.save();c.translate(x,y);c.rotate(angle);
  c.drawImage(atlas,...rects[id],-w/2,-h/2,w,h);c.restore();return true
 }
 function loadout(g){
  if(g<0||g>=4)return '';
  const s=state(user),n=tier(user,g),id=s.skin[g];
  if(id!=null)preload();
  const items=[names[id],n?names[8+g]+' Lv. '+n:''].filter(Boolean);
  return items.length?`<div class="r-load">${pic(id??(8+g))}${items.join(' · ')}</div>`:''
 }
 function offer(u,id){
  let n=state(u).owned[id]||0,unit=id>=4&&id<8?'gems':'coins';
  return {n,unit,max:id>=8?3:1,price:id>=8?30*(n+1):id<4?40:4}
 }
 function change(u,action,id,expected){
  const s=state(u);
  if(action==='gift'&&!s.chest){s.chest=true;return 'Peti dibuka! +40 koin dan +1 kristal.'}
  if(action==='claim'){
   const b=badges(u)[id];
   if(!b||b[3]<b[4]||s.claimed[id])return;
   s.claimed[id]=true;return b[1]+' · +1 kristal!'
  }
  if(!Number.isInteger(id)||!names[id])return;
  const {n,price,unit,max}=offer(u,id),g=id%4;
  if(action==='buy'){
   if(n!==expected||n>=max||wallet(u)[unit]<price)return;
   s[unit]+=price;s.owned[id]=n+1
  }else if(action!=='toggle'||!n)return;
  let use=action==='buy'||!active(s,id);
  if(id<8)s.skin[g]=use?id:null;else s.off[g]=!use;
  return names[id]+(use?' dipakai di ':' dilepas dari ')+games[g]+'.'
 }
 function act(action,id,expected){
  const prev=JSON.stringify(state(user)),msg=change(user,action,id,expected);
  if(!msg)return;
  if(!save()){
   user.shop=JSON.parse(prev);
   popup('Belum tersimpan','<p>Transaksi dibatalkan. Periksa ruang penyimpanan perambanmu.</p>');return
  }
  tone(action==='toggle'?[690,870]:[523,659,784,1047]);
  modal.close();main.innerHTML=page(msg)
 }
 function effect(id,n){
  if(id<8)return ['Tampilan tank dan meriam.','Perahu baru untuk Milo.','Kostum Milo di labirin.','Tampilan baru untuk semua pesawat.'][id%4];
  return ['Jeda tembak berkurang '+n*10+'%.','Tambahan '+String(n*.5).replace('.',',')+' detik untuk lolos dari sengatan.',
   'Milo berlari '+n*8+'% lebih cepat.','Perisai bertahan '+(n*.4).toFixed(1).replace('.',',')+' detik lebih lama.'][id-8]
 }
 const unitName=unit=>unit==='coins'?'koin':'kristal';
 const money=(unit,n)=>`<span class="r-money">${pic(unit==='coins'?12:13)}${n} ${unitName(unit)}</span>`;
 function confirm(id){
  const {n,unit,price,max}=offer(user,id),sum=wallet(user)[unit];
  if(n>=max||sum<price)return;
  popup(names[id],`<div class="r-confirm">${pic(id)}<h3>${games[id%4]}${id>=8?' · Level '+(n+1):''}</h3>
   <p>${effect(id,n+1)} Langsung dipakai setelah dibeli.</p>
   <div>Saldo ${sum} − ${price} = <b>${sum-price} ${unitName(unit)}</b></div>
   <button class="primary wide" onclick="Rewards.act('buy',${id},${n})">${n?'Naikkan level':'Beli'} · ${money(unit,price)}</button>
   <button class="plain wide" onclick="modal.close()">Batal</button></div>`)
 }
 function help(){
  popup('Cara meraih hadiah',`<div class="r-guide"><p>${pic(12)}<span><b>Koin</b><br>Setiap bintang bernilai 2 koin. Selesaikan misi mini game untuk mendapat koin tambahan.</span></p>
  <p>${pic(13)}<span><b>Kristal</b><br>Naik satu level atau klaim satu lencana untuk mendapat 1 kristal.</span></p>
  <p>${pic(14)}<span><b>Level dan kombo</b><br>Setiap soal selesai memberi 5 XP. Langsung benar memberi tambahan 5 XP dan melanjutkan kombo. Tiap 100 XP kamu naik level.</span></p>
  <p>${pic(15)}<span><b>Inventaris</b><br>Setiap game bisa memakai satu tampilan dan satu alat sekaligus. Lepas kapan saja tanpa kehilangan barang.</span></p>
  <small>Hadiah dan barang tersimpan di profil pada peramban ini. Semua bisa diperoleh dengan bermain.</small></div>`)
 }

 function card(id,w,s){
  const {n,unit,price,max}=offer(user,id),use=active(s,id),tool=id>=8,short=price-w[unit];
  const label=tool?'Alat · Lv. '+n+'/3':id>=4?'Kerajaan':'Zamrud';
  return `<article class="r-card r-${Math.floor(id/4)}">
   <div class="r-img ${id%4===1&&id<8?'r-boat':''}"><span>${label}</span>${use?'<b>✓ Dipakai</b>':''}${pic(id)}</div>
   <small>${games[id%4]}</small><h3>${names[id]}</h3><p>${effect(id,n||1)}</p>
   ${n?`<button class="r-btn pale" onclick="Rewards.act('toggle',${id})">${use?'Lepas':'Pakai'}</button>`:''}
   ${n<max?`<button class="r-btn" ${short>0?'disabled':''} onclick="Rewards.confirm(${id})">${n?'Naik · ':''}${money(unit,price)}</button>${short>0?`<small>Kurang ${short} ${unitName(unit)}</small>`:''}`:''}
  </article>`
 }
 function badge([sym,name,tip,n,max],id){
  const won=n>=max,claimed=state(user).claimed[id];
  return `<article class="r-card medal-card ${won?'unlocked':''}"><span>${sym}</span><h3>${name}</h3><p>${tip}</p>
   <progress max="${max}" value="${Math.min(n,max)}"></progress>
   ${won&&!claimed?`<button class="r-btn" onclick="Rewards.act('claim',${id})">Ambil ${money('gems',1)}</button>`:
    `<b>${claimed?'✓ Sudah diambil':n+' / '+max}</b>`}</article>`
 }
 function strip(){
  const w=wallet(user),count=ready(user);
  return `<div class="r-strip">${pic(15)}<div><strong>Level ${w.level} · ${w.xp} XP</strong><br>Kombo ${user.shop.combo} · Rekor ${user.shop.best}</div>
   <div>${money('coins',w.coins)} ${money('gems',w.gems)}</div>
   <button class="r-btn pale" onclick="Rewards.open(2)">${count?count+' hadiah siap':'Lencana'}</button>
   <button class="r-btn" onclick="go(4)">${icon('bag',18)} Toko Milo</button></div>`
 }
 function page(msg=''){
  const s=state(user),w=wallet(user),count=ready(user),owned=Object.keys(s.owned).length;
  const list=[0,1,2,3,8,9,10,11,4,5,6,7].filter(id=>(filter<0||id%4===filter)&&(!tab||s.owned[id]));
  return `<section class="r-shop">
   <div class="r-banner">
    <h1>Toko Milo</h1>
    <div class="r-lvl">Level ${w.level} <span>${w.xp%100} / 100 XP</span></div>
    <progress max="100" value="${w.xp%100}"></progress>
    <div class="r-purse">${money('coins',w.coins)}${money('gems',w.gems)}</div>
    <button onclick="Rewards.help()">Cara meraih hadiah ${icon('right',15)}</button>
   </div>
   ${s.chest?'':`<div class="r-gift">${pic(14)}<div><b>Peti selamat datang</b><br>40 koin + 1 kristal</div><button class="r-btn" onclick="Rewards.act('gift')">Buka peti</button></div>`}
   <div class="r-notice" role="status">${msg}</div>
   <div class="r-tabs">${['Toko','Inventaris','Lencana'].map((v,i)=>`<button aria-pressed="${i===tab}" onclick="Rewards.select(${i})">${v}${i===2&&count?' <b>'+count+'</b>':''}</button>`).join('')}</div>
   ${tab===2?`<div class="r-info">${badges(user).filter(b=>b[3]>=b[4]).length} / ${badges(user).length} lencana · Kombo ${s.combo} · Rekor ${s.best}</div>
    <div class="r-grid">${badges(user).map(badge).join('')}</div>`:
   `${tab?`<div class="r-collection">${pic(15)} <b>${owned} / 12 barang</b><button onclick="Ocean.collection()">Akuarium · ${species(user)}/32 ${icon('right',16)}</button></div>`:''}
   <div class="r-filters">${['Semua',...games.slice(0,4)].map((v,i)=>`<button aria-pressed="${filter===i-1}" onclick="Rewards.select(${tab},${i-1})">${v}</button>`).join('')}</div>
   ${list.length?`<div class="r-grid">${list.map(id=>card(id,w,s)).join('')}</div>`:
    `<div class="r-empty">${pic(15)}<h3>Belum ada barang${filter>=0?' untuk '+games[filter]:''}</h3><button class="r-btn" onclick="Rewards.select(0,${filter})">Pilih di toko</button></div>`}`}
  </section>`
 }
 function select(i,g=-1){tab=i;filter=g;main.innerHTML=page()}
 function open(i){go(4);if(current===4)select(i)}
 function start(){tab=0;filter=-1;return page()}
 return {wallet,record,tier,draw,loadout,act,confirm,help,start,select,open,strip}
})();
