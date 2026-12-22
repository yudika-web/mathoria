'use strict';
// Concept previews are independent of playable arenas, inventory and saved scores.
window.Plans=(()=>{
 const games=[
  {title:'Tambang Kristal',genre:'Aksi & teka-teki',tag:'Pasangan bilangan',color:'#934014',tint:'#fff0d8',
   goal:'Bantu Milo mengisi lift dengan dua kristal yang jumlahnya tepat.',
   action:'Naiki tangga, bergelantungan di tali, lalu gali lantai di kiri atau kanan. Robot Rone bisa terjebak sebentar. Segera menyeberang sebelum lantai pulih!',
   obstacle:'Satu kristal bisa ditukar di lift. Jika pasanganmu tepat, lift membuka jalur menuju permukaan.',
   control:'Tombol arah untuk bergerak. Gunakan Z atau X untuk menggali. Di HP, sentuh tombol gali kiri atau kanan.',
   samples:[{label:'Lift',ask:'Pilih dua kristal yang jumlahnya 20.',tiles:[7,12,9,8],key:[12,8],hint:'Cari pelengkapnya. Misalnya, 20 − 12 = 8.',win:'12 + 8 = 20. Lift siap naik!'}]},
  {title:'Labirin Bintang',genre:'Kejar-kejaran',tag:'Pola bilangan',color:'#126254',tint:'#dcf8f0',
   goal:'Pandu Lumi si kelinci melewati taman dan nyalakan bintang sesuai urutan.',
   action:'Lumi terus berlari. Pilih belokan sebelum simpang, lewati terowongan, dan hindari dua landak. Satu mengejar dari belakang, satu lagi memotong jalan.',
   obstacle:'Bintang yang tepat menyalakan lentera. Ambil bunga es untuk memperlambat landak, lalu capai gerbang saat semua lentera menyala.',
   control:'Gunakan tombol arah atau geser jari untuk berbelok. Di HP juga tersedia tombol arah.',
   samples:[{label:'Lentera',ask:'Mulai dari 4. Tambah 4 setiap kali. Pilih tiga bintang berikutnya secara berurutan.',tiles:[12,8,18,16],key:[8,12,16],ordered:true,hint:'Maju empat langkah dari angka terakhir.',win:'4 → 8 → 12 → 16. Gerbang taman terbuka!'}]},
  {title:'Menara Kristal',genre:'Tower defense',tag:'Perkalian & strategi',color:'#314daa',tint:'#e7edff',
   goal:'Bangun menara di tikungan untuk menjaga gerbang kastel dari serbuan monster jeli.',
   action:'Tempatkan menara panah, es, atau petir. Es memperlambat musuh, panah membidik satu target, dan petir menyambar satu kelompok.',
   obstacle:'Jeli kecil berlari cepat. Jeli baja punya perisai. Atur daya tembak dan hemat kristal untuk meningkatkan menara sebelum gelombang berikutnya.',
   control:'Klik atau sentuh petak untuk membangun dan meningkatkan menara. Atur strategi saat jeda antargelombang.',
   samples:[{label:'Perisai',ask:'Perisai jeli punya 24 poin. Tiap tembakan mengurangi 6 poin. Pilih jumlah tembakan paling sedikit untuk memecahkannya.',tiles:[3,4,5],key:[4],hint:'Tiga tembakan baru mengurangi 18 poin. Coba tambah 6 lagi.',win:'4 × 6 = 24. Perisai pecah tanpa membuang energi!'}]},
  {title:'Lompat Angka',genre:'Lari & lompat',tag:'Kelipatan & faktor',color:'#813287',tint:'#fae6ff',
   goal:'Lompati lubang, hindari musuh, dan pilih angka yang tepat untuk mencapai bendera.',
   action:'Atur tinggi lompatan Milo untuk berpindah pulau. Lewati kumbang patroli dan pijakan yang runtuh. Kumpulkan angka sesuai misi untuk membangun jembatan terakhir.',
   obstacle:'Di gerbang akhir, pilih kelipatan, faktor, atau faktor prima sesuai petunjuk. Kalau ada angka terlewat, gunakan jalur balik dari pos aman.',
   control:'Gunakan panah kiri dan kanan serta spasi untuk melompat. Di HP, tahan tombol lompat untuk melompat lebih tinggi.',
   samples:[
    {label:'Kelipatan',ask:'Pilih semua kelipatan 4 untuk membangun jembatan.',tiles:[8,10,12,15,16],key:[8,12,16],hint:'Kelipatan 4 bisa dibagi 4 tanpa sisa.',win:'8, 12, dan 16 adalah 4 × 2, 4 × 3, dan 4 × 4. Jembatan tersambung!'},
    {label:'Faktor',ask:'Dari batu yang tersedia, pilih semua faktor dari 18.',tiles:[2,4,6,8,9],key:[2,6,9],hint:'Coba bagi 18 dengan angka di batu. Pilih yang tidak bersisa.',win:'18 ÷ 2 = 9, 18 ÷ 6 = 3, dan 18 ÷ 9 = 2. Jalur aman!'},
    {label:'Faktorisasi prima',ask:'Susun 24 dari perkalian bilangan prima. Pakai tiap batu paling banyak sekali.',tiles:[2,4,2,3,6,2],key:[2,2,2,3],hint:'4 dan 6 masih bisa dipecah. Gunakan tiga batu bernilai 2 dan satu batu bernilai 3.',win:'2 × 2 × 2 × 3 = 24. Milo sampai di bendera!'}
   ]}
 ];
 const art=i=>`<span class="plan-image plan-img-${i}" aria-hidden="true"></span>`;
 const theme=g=>`--accent:${g.color};--pastel:${g.tint}`;
 function cards(){
  return `<section id="rencana-game" aria-labelledby="plan-heading">
   <h2 id="plan-heading"><span class="marker">${icon('star',25)}</span>Rencana Game</h2>
   <p>Empat arena ini masih dalam tahap rancangan. Buka kartunya untuk mencoba contoh tantangan.</p>
   <div class="plan-cards">${games.map((g,i)=>`<button class="plan-card" style="${theme(g)}" aria-label="Lihat rencana ${g.title}" onclick="Plans.open(${i})">
     ${art(i)}<span class="plan-info"><small>${g.genre}</small><b>${g.title}</b><span>${g.tag}</span></span>
     <span class="plan-link">Lihat rencana ${icon('right',16)}</span>
    </button>`).join('')}</div></section>`
 }
 function open(i){
  const g=games[i];
  popup(g.title,`<article class="plan-detail" style="${theme(g)}">
   ${art(i)}<strong>Rencana game · ${g.genre}</strong><p>${g.goal}</p>
   <section class="plan-sample"><h3>Coba tantangannya</h3>
    ${g.samples.length>1?`<div class="plan-modes">${g.samples.map((s,j)=>`<button onclick="Plans.sample(${i},${j})">${s.label}</button>`).join('')}</div>`:''}
    <div class="plan-task"></div>
   </section>
   <h3>Cara bermain</h3><p>${g.action}</p><p>${g.obstacle}</p>
   <h3>Kontrol</h3><p>${g.control}</p>
   <button class="plain wide" onclick="modal.close()">Kembali ke daftar</button>
  </article>`);
  sample(i,0);
  modal.scrollTop=0;
  modal.querySelector('.x').focus({preventScroll:true})
 }
 function sample(i,j){
  const s=games[i].samples[j];
  modal.querySelectorAll('.plan-modes button').forEach((b,n)=>b.setAttribute('aria-pressed',n===j));
  const board=modal.querySelector('.plan-task');
  board.innerHTML=`<p>${s.ask}</p><div class="plan-tiles">${s.tiles.map(n=>`<button aria-pressed="false">${n}</button>`).join('')}</div>
   <div class="plan-answer" role="status"></div>
   <button class="link plan-reset">Ulangi contoh</button>`;
  const buttons=[...board.querySelectorAll('.plan-tiles button')],answer=board.querySelector('.plan-answer');
  let used=[];
  function show(message='',done=false){
   buttons.forEach((b,k)=>{
    b.setAttribute('aria-pressed',used.includes(k));
    b.disabled=done
   });
   answer.textContent=message||'Pilih '+s.key.length+' angka. Contoh ini tidak mengubah skor.';
   answer.classList.toggle('plan-won',done)
  }
  buttons.forEach((button,k)=>button.onclick=()=>{
   if(used.includes(k)){used=s.ordered?used.slice(0,used.indexOf(k)):used.filter(x=>x!==k);show();return}
   const next=[...used,k].map(x=>s.tiles[x]);
   const remaining=s.key.slice();
   const ok=next.every(n=>{
    const at=s.ordered?0:remaining.indexOf(n);
    return at>=0&&remaining.splice(at,1)[0]===n
   });
   if(!ok){show(s.hint);return}
   used.push(k);
   if(used.length===s.key.length)show(s.win,true);
   else show(next.join(s.ordered?' → ':i===3&&j===2?' × ':' · ')+'  ·  Pilih '+(s.key.length-used.length)+' lagi.')
  });
  board.querySelector('.plan-reset').onclick=()=>{used=[];show();buttons[0].focus({preventScroll:true})};
  show()
 }
 return {cards,open,sample}
})();
