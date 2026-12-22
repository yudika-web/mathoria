'use strict';
// Keep the original topic IDs used by saved games. 7 is a mixed round, not a score bucket.
const Study=(()=>{
 const grades=[...levels,'Sangat Sulit'];
 const names=[...topics,'Data','Geometri 2D','Geometri 3D','Latihan Campuran','Rasio','Konversi','Persen','Waktu'];
 const ids=[0,1,2,3,4,5,6,8,9,10,12,13,14,15];
 const info=['Gabungkan dua kumpulan','Cari jumlah yang tersisa','Hitung kelompok sama besar','Bagikan secara merata','Lompat di garis bilangan','Susun kotak dan lapisan','Bandingkan bagian utuh','Pecahkan masalah sehari-hari','Baca diagram dan tabel','Jelajahi bangun datar','Putar dan amati bangun ruang','Coba lima topik berbeda','Bandingkan dua jumlah','Ubah satuan ukuran','Kenali bagian per seratus','Baca jam dan kalender'];
 const palette=['#d4f8e7','#d9eeff','#ffedc9','#ede1ff','#ffdeee','#cbf8f3','#fff2c1','#e8e4ff','#def2ff','#ffe5d8','#d9f6e7','#efe2ff','#ffead5','#d8f5ff','#fce1f1','#d8f3ff'];
 const assets=[[12,16,346],[377,12,340],[728,15,343],[1084,16,344],[13,367,345],[373,364,342],[719,365,342],[1060,342,387],[9,710,350],[371,716,336],[714,712,346],[1063,708,374]];
 function art(id){
  if(id===15)return TimeLab.art();
  if(id>=12)return Proportion.art(id);
  let [x,y,w]=assets[id];
  return `<i class="s-art" aria-hidden="true" style="background-size:${144800/w}% ${108600/w}%;background-position:${100*x/(1448-w)}% ${100*y/(1086-w)}%"></i>`
 }
 const counters=[[26,34,286],[333,43,273],[624,27,296],[946,34,283],[19,326,296],[325,322,291],[622,335,296],[939,321,301],[31,638,269],[332,631,276],[627,626,292],[943,633,277],[29,923,282],[316,926,296],[613,901,317],[929,915,312]];
 function item(i){
  let [x,y,w]=counters[i];
  return `<i class="s-item" aria-hidden="true" style="background-size:${125400/w}%;background-position:${100*x/(1254-w)}% ${100*y/(1254-w)}%"></i>`
 }
 function cards(home=false){
  const order=[0,1,2,3,4,5,6,7,8,9,10,12,13,14,15,11];
  return `<div class="s-cards ${home?'s-home':''}">${order.map(i=>{
   const [won,total]=user.stats[i]||[0,0];
   return `<button style="--tint:${palette[i]}" onclick="setup(${i===11?'7,-1,false':i})">
    <span class="s-icon">${art(i)}</span><span class="s-capt"><b>${names[i]}</b>${home?'':`<small>${info[i]}</small>`}</span>
    ${home?'':`<span class="s-mark ${total?'':'s-arrow'}">${total?icon('star',16)+won+' / '+total:icon('right',17)}</span>`}
   </button>`
  }).join('')}</div>`
 }
 function page(){
  const n=ids.filter(i=>user.stats[i][1]>0).length;
  return `<div class="s-hero"><h1>Kelas Ajaib <em>Milo</em></h1><p>Pilih topik untuk belajar atau mengikuti kuis.</p>
  <div class="s-progress">${icon('book',18)} ${n} dari ${ids.length} topik dicoba</div></div>
  ${title('Mau belajar apa?','book')}${cards()}`
 }
 function numeric(t,expr,words,answer,hint,reason,visual,unit='',step=1){
  const show=n=>String(n)+(unit?' '+unit:'');
  return {t,expr,words,hint,reason,visual,answer:show(answer),opts:choices(answer,show,step)}
 }
 function named(t,expr,words,answer,hint,reason,visual,options){
  return {t,expr,words,hint,reason,visual,answer,opts:shuffled([answer,...shuffled(options.filter(x=>x!==answer)).slice(0,3)])}
 }
 function data(l,k){
  const rows=shuffled([['Apel',0],['Jeruk',1],['Permen',2],['Stroberi',3],['Donat',4],['Mangga',5]]).slice(0,l===0?3:l===1?4:5);
  let values=shuffled(Array.from({length:[6,12,20][l]},(_,i)=>i+1)).slice(0,rows.length);
  // Whole-number means, no ties. Some rounds also ask for a missing value.
  if(l===2&&[0,4].includes(k)){
   const m=rnd(6,16),a=rnd(1,2),b=rnd(3,5);
   values=shuffled([m-a,m-b,m,m+a,m+b])
  }
  const n=values.length,sum=values.reduce((a,b)=>a+b),hi=Math.max(...values),lo=Math.min(...values);
  const v={kind:'chart',rows,values,view:k%3,missing:l===2&&k===4};
  const ask=(question,answer,hint,reason)=>numeric(8,question,'Milo mencatat penjualan di kantin sekolah. '+question,answer,hint,reason,v);
  const one=rows[0][0].toLowerCase(),two=rows[1][0].toLowerCase();
  if(!l){
   if(k===1||k===3){
    const high=k===1,val=high?hi:lo,adj=high?'paling banyak':'paling sedikit',label=rows[values.indexOf(val)][0];
    return named(8,'Mana yang terjual '+adj+'?','Hari ini kantin Milo ramai sekali. Makanan apa yang terjual '+adj+'?',label,'Bandingkan jumlah setiap makanan.',label+' terjual '+adj+', yaitu '+val+'.',v,rows.map(x=>x[0]).concat('Sama banyak'))
   }
   const i=k%3;
   return ask('Berapa banyak '+rows[i][0].toLowerCase()+' yang terjual?',values[i],'Cari nama makanan lalu baca jumlahnya.',rows[i][0]+' terjual sebanyak '+values[i]+'.')
  }
  if(l===1){
   const a=values[0],b=values[1];
   if(k===0||k===3)return ask('Berapa jumlah '+one+' dan '+two+' yang terjual?',a+b,'Jumlahkan dua nilai yang diminta.',a+' + '+b+' = '+(a+b)+'.');
   if(k===2)return ask('Berapa jumlah semua makanan yang terjual?',sum,'Jumlahkan semua nilai satu per satu.',values.join(' + ')+' = '+sum+'.');
   return ask('Berapa selisih penjualan '+one+' dan '+two+'?',Math.abs(a-b),'Kurangi nilai yang lebih besar dengan yang lebih kecil.',Math.max(a,b)+' − '+Math.min(a,b)+' = '+Math.abs(a-b)+'.')
  }
  if(k===0)return ask('Berapa rata-rata penjualan per jenis makanan?',sum/n,'Jumlahkan semua nilai, lalu bagi dengan banyak jenis makanan.','('+values.join(' + ')+') ÷ '+n+' = '+sum/n+'.');
  if(k===1){
   let sorted=[...values].sort((a,b)=>a-b);
   return ask('Berapa median dari lima jumlah penjualan ini?',sorted[2],'Urutkan nilainya. Ambil nilai tepat di tengah.','Urutan nilainya '+sorted.join(', ')+'. Nilai ketiga adalah '+sorted[2]+'.')
  }
  if(k===2)return ask('Berapa jangkauan data penjualan?',hi-lo,'Cari selisih nilai terbesar dan terkecil.',hi+' − '+lo+' = '+(hi-lo)+'.');
  if(k===3)return ask('Berapa jumlah penjualan jika '+one+' tidak dihitung?',sum-values[0],'Jumlahkan empat jenis makanan lainnya.',values.slice(1).join(' + ')+' = '+(sum-values[0])+'.');
  return ask('Rata-rata penjualan tiap jenis adalah '+sum/n+'. Berapa '+one+' yang terjual?',values[0],'Kalikan rata-rata dengan banyak jenis, lalu kurangi jumlah yang diketahui.',sum/n+' × 5 − ('+values.slice(1).join(' + ')+') = '+values[0]+'.')
 }
 const flats=['Persegi','Persegi panjang','Segitiga','Segi lima','Segi enam'];
 function plane(l,k){
  const shape=!l?k:l===1?[0,1,0,1,2][k]:[2,1,0,1,2][k];
  const a=rnd(5,l===2?15:10),b=shape===0?a:shape===2?pick([2,4,6,8].filter(x=>x<a)):rnd(2,a-1);
  const v={kind:'plane',shape,a,b,measure:l>0};
  const name=flats[shape],sides=[4,4,3,5,6][shape];
  if(!l){
   if([1,3].includes(k)){
    const prop=k===1?'titik sudut':'sisi';
    return numeric(9,'Ada berapa '+prop+' pada bangun ini?','Milo menelusuri tepi kartu ajaib. Berapa '+prop+' yang ia temukan?',sides,'Tandai tiap '+prop+' satu kali.',name+' memiliki '+sides+' '+prop+'.',v)
   }
   const reason=shape===0?'Keempat sisinya sama panjang dan semua sudutnya siku-siku.':'Bangun ini punya '+sides+' sisi lurus.';
   return named(9,'Apa nama bangun datar ini?','Milo membuat hiasan berbentuk seperti gambar. Apa nama bentuknya?',name,'Amati banyak sisi dan panjangnya.',name+'. '+reason,v,flats)
  }
  const ask=(q,story,n,hint,reason,unit)=>numeric(9,q,story,n,hint,reason+' = '+n+' '+unit+'.',v,unit,a);
  if(l===2&&k===4){
   const cost=pick([2,3,4]),tiles=a*b/2;
   return ask('Tiap cm² perlu '+cost+' manik. Berapa manik untuk segitiga itu?', 'Milo menempelkan '+cost+' manik per cm² pada bendera segitiga. Berapa manik yang ia perlukan?',cost*tiles,'Cari luas segitiga, lalu kalikan dengan banyak manik per cm².','('+a+' × '+b+' ÷ 2) × '+cost,'manik')
  }
  if(l===2&&[1,2].includes(k)){
   v.unknown=true;
   const area=k===1,given=area?a*b:4*a;
   return ask(area?'Luasnya '+given+' cm². Berapa lebarnya?':'Kelilingnya '+given+' cm. Berapa panjang satu sisi?',
    area?'Kartu Milo luasnya '+given+' cm². Berapa lebar kartu itu?':'Pita sepanjang '+given+' cm pas mengelilingi bingkai persegi. Berapa panjang satu sisinya?',
    b,area?'Bagi luas dengan panjang.':'Bagi keliling menjadi empat bagian sama panjang.',area?given+' ÷ '+a:given+' ÷ 4','cm')
  }
  const tri=shape===2,area=tri||k>=2,amount=tri?a*b/2:area?a*b:2*(a+b);
  return ask('Berapa '+(area?'luas':'keliling')+' '+name.toLowerCase()+' ini?',
   area?'Milo memotong kertas sesuai gambar. Berapa luas potongan kertas itu?':'Milo memasang pita di sekeliling kartu. Berapa panjang pita yang diperlukan?',
   amount,tri?'Segitiga ini menutupi separuh persegi panjang. Kalikan alas dan tinggi, lalu bagi dua.':area?'Kalikan panjang dengan lebar.':'Jumlahkan panjang semua sisinya.',
   tri?a+' × '+b+' ÷ 2':area?a+' × '+b:'2 × ('+a+' + '+b+')',area?'cm²':'cm')
 }
 const solids=['Kubus','Balok','Prisma segitiga','Limas segi empat'];
 function space(l,k){
  const shape=!l?k%4:l===1?[2,3,0,1,2][k]:k%2;
  const a=rnd(4,l===2?10:6),b=shape===0?a:rnd(2,a-1),h=shape===0?a:rnd(2,a-1);
  const v={kind:'space',shape,a,b,h,measure:l===2||l===1&&[2,3].includes(k)};
  const name=solids[shape];
  if(!l&&k<4){
   const clues=['Enam sisinya berbentuk persegi yang sama besar.','Sisi yang berhadapan sama besar. Tidak semua rusuknya sama panjang.','Dua ujungnya berbentuk segitiga yang sama besar dan sejajar.','Ada alas segi empat dan empat sisi segitiga yang bertemu di puncak.'];
   return named(10,'Apa nama bangun ruang ini?','Milo menemukan benda ajaib ini. Apa nama bangun ruang yang paling tepat?',name,'Putar model dan perhatikan bentuk setiap sisinya.',name+'. '+clues[shape],v,solids)
  }
  const ask=(q,story,n,hint,reason,unit='')=>numeric(10,q,story,n,hint,reason,v,unit,a);
  if(!v.measure){
   const type=!l?0:k===0?1:k===1?2:0;
   const prop=['sisi','rusuk','titik sudut'][type],n=[[6,12,8],[6,12,8],[5,9,6],[5,8,5]][shape][type];
   const reason=!l?'Ada 2 sisi di atas dan bawah serta 4 di sekelilingnya.':k===0?'Dua segitiga menyumbang 6 rusuk. Ada 3 rusuk penghubung.':k===1?'Ada 4 titik di alas dan 1 titik di puncak.':'Ada 2 sisi segitiga dan 3 sisi persegi panjang.';
   return ask('Ada berapa '+prop+' pada '+name.toLowerCase()+'?', 'Milo memberi tanda pada setiap '+prop+' model ini. Berapa tanda yang dibutuhkan?',n,'Putar model agar bagian belakang juga terlihat. Hitung setiap '+prop+' sekali.',reason+' Totalnya '+n+'.')
  }
  if(l===2&&k===3){
   v.unknown=true;
   return ask('Volumenya '+a*b*h+' cm³. Berapa tingginya?','Akuarium Milo berkapasitas '+a*b*h+' cm³. Berapa tinggi akuarium jika terisi penuh?',h,'Bagi volume dengan luas alas.',a*b*h+' ÷ ('+a+' × '+b+') = '+h+' cm.','cm')
  }
  if(l===2&&k===4){
   return ask('Berapa jumlah panjang seluruh rusuk kubus ini?','Milo akan membuat kerangka kubus dari kawat. Berapa panjang kawat yang dibutuhkan?',12*a,'Kubus mempunyai 12 rusuk sama panjang.','12 × '+a+' = '+12*a+' cm.','cm')
  }
  if(l===2&&k===2){
   const n=2*(a*b+b*h+a*h);
   return ask('Berapa luas permukaan kubus ini?','Milo ingin melapisi semua sisi kubus dengan kertas. Berapa luas kertas tanpa tumpang tindih?',n,'Kalikan luas satu sisi dengan enam.','6 × '+a+' × '+a+' = '+n+' cm².','cm²')
  }
  return ask('Berapa volume '+name.toLowerCase()+' ini?','Milo menyusun kotak seperti model ini. Berapa volumenya?',a*b*h,'Kalikan luas alas dengan tinggi.',a+' × '+b+' × '+h+' = '+a*b*h+' cm³.','cm³')
 }

 function chart(v,mode){
  const values=v.values.map((x,i)=>!i&&v.missing?null:x);
  const max=Math.max(...values);
  const label=i=>item(v.rows[i][1])+'<b>'+v.rows[i][0]+'</b>';
  const bar=mode===0?`<div class="s-chart">${values.map((x,i)=>`<div><div class="s-col"><strong>${x??'?'}</strong><span style="height:${x/max*78}%;--bar:${['#9664fc','#24c795','#ff9945','#319eff','#fc68a5'][i]}"></span></div>${label(i)}</div>`).join('')}</div>`:
  mode===1?`<table><thead><tr><th>Makanan</th><th>Terjual</th></tr></thead><tbody>${values.map((x,i)=>`<tr><th>${label(i)}</th><td>${x??'?'}</td></tr>`).join('')}</tbody></table>`:
   `<div class="s-picto">${values.map((x,i)=>`<div><b>${v.rows[i][0]}</b><span>${x?seq(x,()=>item(v.rows[i][1])):'?'}</span></div>`).join('')}<small>1 gambar mewakili 1 makanan.</small></div>`;
  return `<div class="s-data"><b>Penjualan kantin</b>${bar}
   <div class="s-controls">${['Diagram','Tabel','Gambar'].map((s,i)=>`<button type="button" aria-pressed="${i===mode}" onclick="Study.switchView(this,${i})">${s}</button>`).join('')}</div></div>`
 }
 function switchView(el,m){
  const box=el.closest('.s-data'),v=box.model;
  box.outerHTML=chart(v,m);
  // A chart can appear in an example, the current question, or a review.
  mount()
 }
 function make(t,l,story,k){
  if(t<7&&l<3)return makeQuestion(t,l,story);
  let q;
  if(t===15)q=TimeLab.make(l,k);
  else if(t===9||t===10){
   q=GeoLab.task(t,l,k);
   if(!q){
    const slot=t===9?[[0,pick([0,1]),2,pick([3,4]),4],[0,1,2,pick([0,1,2,3]),4],[0,1,2,pick([1,2,3]),4]]:
     [[0,1,2,pick([0,1,2,3]),4],[0,1,pick([0,2]),pick([1,3]),4],[0,1,2,3,rnd(0,4)]];
    q=(t===9?plane:space)(l,slot[l][k])
   }
  }else if(l===3)q=Challenge.make(t,k);
  else q=t>=12?Proportion.make(t,l,k):data(l,k);
  q.prompt=story?q.words:q.expr;return q
 }
 function set(t,l,story){
  if(t<7&&l<3)return newSet(t,l,story);
  const order=shuffled(ids),tasks=shuffled([0,1,2,3,4]);
  let result=[];
  for(let i=0;i<5;i++){
   let q;
   for(let j=0;j<20;j++){
    q=make(t===7?order[i]:t,l,story,tasks[i]);
    if(!result.some(x=>x.expr===q.expr&&x.answer===q.answer))break
   }
   result.push(q)
  }
  return result
 }
 function legacy(q){
  let html=q.pic,fruit=['🍎','🍊','🍬','🍓','🍩','🥭'];
  fruit.forEach((ch,i)=>html=html.replaceAll(ch,item(i)));
  if(q.t===2||q.t===3){
   const id=q.prompt.includes('buku')?6:q.prompt.includes('bunga')?7:8;
   html=html.replaceAll('<i></i>',item(id)).replaceAll('titik','benda')
  }
  if(q.t===5)html=html.replaceAll('<i></i>','<i class="s-tile"></i>');
  if(q.t===6){
   const pairs=[...html.matchAll(/class="parts" style="--cols:(\d+)">([\s\S]*?)<\/div>/g)];
   if(pairs.length){
    let discs=pairs.map(([,d,s])=>{
     const n=(s.match(/paint/g)||[]).length;
     return `<div class="s-pie" role="img" aria-label="${n} dari ${d} bagian diwarnai" style="--step:${360/d}deg;--end:${360*n/d}deg"></div>`
    }).join('<strong>+</strong>');
    html=html.replace('<div>','<div class="s-bars">').replace('<small>',`<div class="s-discs" hidden>${discs}</div><div class="s-controls"><button type="button" onclick="Study.flip(this)">Lihat lingkaran</button></div><small>`).replace('Kedua batang sama panjang','Kedua gambar sama besar')
   }
  }
  if(q.t<=3&&html.includes('s-item')){
   html=html.replace('<small>',`<button type="button" class="s-count" onclick="Study.count(this)">Hitung bertahap</button><small>`)
  }
  return html
 }
 function flip(btn){
  let root=btn.closest('.plate'),rings=root.querySelector('.s-discs'),bars=root.querySelector('.s-bars');
  rings.hidden=!rings.hidden;bars.hidden=!rings.hidden;btn.textContent=rings.hidden?'Lihat lingkaran':'Lihat batang'
 }
 function count(btn){
  const plate=btn.closest('.plate'),groups=[...plate.querySelectorAll('.dots')];
  const all=groups.length?groups:[...plate.querySelectorAll('.s-item')].filter(x=>!x.closest('del'));
  let n=all.filter(x=>x.classList.contains('counted')).length;
  if(n===all.length){all.forEach(x=>x.classList.remove('counted'));btn.textContent='Hitung bertahap';return}
  all[n].classList.add('counted');btn.textContent=(groups.length?'Kelompok ':'Benda ')+(n+1)+(n+1===all.length?' · Ulangi':' · Lanjut')
 }
 const modelAttr=v=>encodeURIComponent(JSON.stringify(v));
 function visual(q){
  if(q.t===15)return TimeLab.visual(q.visual);
  if(q.visual?.kind==='steps')return Challenge.visual(q.visual);
  if(q.visual?.kind==='geo')return GeoLab.visual(q.visual);
  if(q.t>=12)return Proportion.visual(q.visual);
  if(!q.visual)return `<div class="s-old">${legacy(q)}</div>`;
  const v=q.visual,space=v.kind==='space';
  return `<div class="s-visual" data-model="${modelAttr(v)}">${v.kind==='chart'?chart(v,v.view):`${space&&v.measure?`<div class="s-size"><b>Panjang ${v.a} cm</b><b>Lebar ${v.b} cm</b><b>Tinggi ${v.unknown?'?':v.h} cm</b></div>`:''}<canvas width="780" height="390" aria-label="${Models.description(v)}"></canvas>
   <div class="s-controls">${space?'<button type="button" data-action="left" aria-label="Putar ke kiri">↶</button><button type="button" data-action="right" aria-label="Putar ke kanan">↷</button>':''}
   <button type="button" data-action="marks" aria-pressed="false">${space?'Rusuk & titik':'Titik sudut'}</button>
   ${space?'<button type="button" data-action="reset">Atur ulang</button>':v.shape<3?'<button type="button" data-action="grid" aria-pressed="false">Petak</button>':''}</div>
   <small>${space?'Geser model untuk melihat dari arah lain.':v.measure?'Ukuran pada gambar dalam sentimeter.':'Perhatikan sisi dan sudutnya.'}</small>`}</div>`
 }
 function mount(){
  TimeLab.mount();
  document.querySelectorAll('.s-visual').forEach(box=>{
   const v=JSON.parse(decodeURIComponent(box.dataset.model));
   if(v.kind==='chart')box.querySelector('.s-data').model=v;
   else if(!box.bound){box.bound=true;(v.kind==="geo"?GeoLab:Models).bind(box,v)}
  })
 }
 // Each entry has a short introduction followed by a guided note for each level.
 const notes=[
  ['Menjumlahkan berarti menggabungkan dua kumpulan. Tanda + dibaca “ditambah”.',
   'Mulai dari bilangan yang lebih besar. Lanjutkan menghitung sebanyak bilangan yang lebih kecil.',
   'Pisahkan puluhan dan satuan. Misalnya, untuk menambah 23, tambahkan 20 dulu lalu 3.',
   'Susun satuan di bawah satuan. Setiap 10 satuan bisa ditukar menjadi 1 puluhan. Setiap 10 puluhan menjadi 1 ratusan.'],
  ['Mengurangkan berarti mengambil sebagian atau mencari selisih dua jumlah. Tanda − dibaca “dikurangi”.',
   'Amati jumlah awal, lalu coret yang diambil. Hitung benda yang tidak dicoret.',
   'Kurangi puluhan lebih dulu, lalu satuan. Untuk mengurangi 24, kurangi 20 lalu 4.',
   'Jika satuan kurang, tukar 1 puluhan menjadi 10 satuan. Periksa hasilnya dengan menambahkan kembali bilangan yang dikurangkan.'],
  ['Perkalian menghitung banyak benda dalam beberapa kelompok yang sama besar. Tanda × dibaca “kali”.',
   'Hitung kelompoknya, lalu isi satu kelompok. Tiga kelompok berisi dua benda berarti 2 + 2 + 2.',
   'Gunakan hasil yang sudah kamu kenal. Misalnya, 6 × 7 sama dengan 5 × 7 ditambah 7.',
   'Pecah faktor yang besar. Misalnya, 12 × 8 bisa dihitung sebagai 10 × 8 ditambah 2 × 8.'],
  ['Pembagian membagi benda sama rata. Tanda ÷ dibaca “dibagi”.',
   'Bagikan satu per satu ke setiap kelompok. Saat semuanya habis, hitung isi satu kelompok.',
   'Gunakan perkalian untuk memeriksa hasil. Jika 24 ÷ 4 = 6, maka 4 × 6 harus sama dengan 24.',
   'Pecah jumlah menjadi bagian yang mudah dibagi. Misalnya, 96 ÷ 8 sama dengan 80 ÷ 8 ditambah 16 ÷ 8.'],
  ['Koma memisahkan bagian utuh dan bagian pecahan. Angka pertama setelah koma menunjukkan persepuluhan.',
   'Satu langkah 0,1 berarti satu persepuluhan. Melompat ke kanan membuat nilai bertambah.',
   'Sejajarkan koma. Bergeraklah ke kanan saat menambah dan ke kiri saat mengurangi.',
   'Angka kedua setelah koma menunjukkan perseratusan. Nilai 0,3 sama dengan 0,30. Sepuluh langkah 0,01 bernilai 0,1.'],
  ['Pangkat menunjukkan berapa kali bilangan pokok dipakai sebagai faktor dalam perkalian.',
   'Kuadrat membentuk persegi. Misalnya, 3² berarti 3 baris berisi 3 kotak, sehingga 3 × 3 = 9.',
   'Untuk menghitung kuadrat, kalikan bilangan dengan dirinya sendiri. Periksa dengan menghitung baris dan kolom.',
   'Pangkat tiga membentuk kubus. Hitung banyak kotak di satu lapisan, lalu kalikan dengan banyak lapisan.'],
  ['Pecahan menyatakan bagian dari satu keseluruhan. Semua bagian harus sama besar.',
   'Pembilang di atas menunjukkan bagian yang dipilih. Penyebut di bawah menunjukkan banyak bagian seluruhnya.',
   'Jika penyebutnya sama, jumlahkan pembilangnya. Pertahankan penyebut karena ukuran tiap bagian tetap.',
   'Samakan penyebut dengan mengalikan pembilang dan penyebut dengan bilangan yang sama. Misalnya, 1/2 sama dengan 2/4.'],
  ['Baca cerita sampai selesai. Cari informasi yang diketahui dan apa yang diminta.',
   'Bayangkan kejadiannya. Apakah ada benda yang bertambah, berkurang, dikelompokkan, atau dibagi rata?',
   'Tulis hubungan antarbilangan. Gunakan gambar untuk memilih cara menghitung, lalu cocokkan hasilnya dengan cerita.',
   'Perhatikan satuan dan periksa kembali jawaban. Panjang memakai cm, luas memakai cm², dan volume memakai cm³.'],
  ['Data adalah kumpulan informasi. Tabel, diagram batang, dan piktogram bisa menunjukkan jumlah yang sama.',
   'Baca nama makanan lalu cari nilainya. Di piktogram ini, satu gambar mewakili satu makanan.',
   'Untuk mencari total, jumlahkan nilai yang diminta. Untuk mencari selisih, kurangi nilai terbesar dengan nilai terkecil dari dua nilai itu.',
   'Rata-rata adalah jumlah semua nilai dibagi banyak data. Median adalah nilai tengah setelah diurutkan. Jangkauan adalah nilai terbesar dikurangi nilai terkecil.'],
  ['Bangun datar memiliki dua dimensi. Sisi adalah batas bangun. Dua sisi lurus bertemu di titik sudut.',
   'Hitung sisi dan titik sudut. Persegi mempunyai empat sisi sama panjang dan empat sudut siku-siku.',
   'Keliling adalah panjang seluruh tepi. Luas persegi panjang adalah panjang × lebar. Luas segitiga adalah alas × tinggi ÷ 2.',
   'Cari ukuran yang hilang dengan operasi kebalikan. Untuk lingkaran, diameter dua kali jari-jari. Keliling = π × diameter dan luas = π × jari-jari².'],
  ['Bangun ruang memiliki panjang, lebar, dan tinggi. Putar model untuk mengamati bagian yang tersembunyi.',
   'Kubus memiliki enam sisi persegi yang sama besar. Prisma segitiga memiliki dua alas segitiga sejajar. Sisi tegak limas bertemu di satu puncak.',
   'Sisi membatasi ruang. Dua sisi bertemu di rusuk. Rusuk bertemu di titik sudut. Volume balok = panjang × lebar × tinggi.',
   'Volume menyatakan isi ruang. Tabung dan prisma memiliki volume sebesar luas alas × tinggi. Untuk kerucut dan limas, bagi hasil itu dengan tiga. Pilih model untuk mempelajari rumusnya.'],
  ['Latihan campuran menggabungkan lima topik berbeda. Kenali dulu apa yang harus dicari pada setiap contoh.',
   'Perhatikan gambar dan tanda hitung. Coba jelaskan dengan kata-katamu sendiri apa yang terjadi.',
   'Pilih cara yang sesuai, lalu lakukan satu langkah setiap kali. Periksa apakah jawabannya masuk akal.',
   'Periksa tanda operasi, satuan, serta ukuran bagian. Gunakan operasi kebalikan untuk mengecek hasil bila memungkinkan.']
 ];
 const heading=id=>art(id)+' '+names[id];
 function showPanel(title,body){
  popup(title,body);
  modal.scrollTop=0;
  const h=$('#dialogTitle');
  h.tabIndex=-1;h.focus({preventScroll:true})
 }
 function menu(id,level=user.studyLevel??user.level){
  showPanel(heading(id),`<div class="s-menu">
   <button aria-label="Materi Belajar" onclick="Study.lesson(${id},${level})">
    ${art(7)}<span><b>Materi Belajar</b><small>Pahami konsep dan coba contoh bersama Milo.</small></span>${icon('right')}</button>
   <button aria-label="Kuis" onclick="Study.quiz(${id},${level})">
    ${item(15)}<span><b>Kuis</b><small>Jawab 5 soal dan kumpulkan bintang.</small></span>${icon('right')}</button>
  </div>`)
 }
 function back(id,level){
  return `<button type="button" class="s-back" onclick="Study.menu(${id},${level})">${icon('back',16)} Kembali ke menu topik</button>`
 }
 function lesson(id,l){
  const [intro,...steps]=id===15?TimeLab.notes:id>=12?Proportion.notes[id-12]:notes[id];
  if(id!==15)steps.push(Challenge.notes[id]);
  showPanel(heading(id),`<article class="s-lesson">
   ${back(id,l)}
   <h3>Materi Belajar</h3><p>${intro}</p>
   <div class="s-controls" role="group" aria-label="Tingkat materi">${grades.map((level,i)=>`<button aria-pressed="${l===i}" onclick="Study.lesson(${id},${i})">${level}</button>`).join('')}</div>
   <div class="s-note">${item(14)}<span>${steps[l]}</span></div>
   ${id===15?TimeLab.lab(l):id===9||id===10?GeoLab.lab(id,l):id>=12&&l<3?Proportion.lab(id):''}
   <section class="s-example"></section>
   <div class="s-actions"><button class="plain" onclick="Study.example(${id},${l})">Contoh lain</button>
   <button class="primary" onclick="Study.quiz(${id},${l})">Ke Kuis ${icon('right',16)}</button></div>
  </article>`);
  example(id,l,true)
 }
 function example(id,l,first=false){
  const box=$('.s-lesson .s-example');
  const mixed=id===7||id===11;
  const t=mixed?pick(ids.filter(x=>x!==box.previousTopic)):id;
  const k=first?[0,2,0,0][l]:pick([0,1,2,3,4].filter(i=>i!==box.previousKind));
  let q;
  for(let i=0;i<10;i++){
   q=make(t,l,id===7,k);
   if(q.prompt+q.answer!==box.previous)break
  }
  box.previous=q.prompt+q.answer;box.previousTopic=t;box.previousKind=k;
  box.innerHTML=`<h4>Contoh${id===9||id===10?' kuis':''}${mixed?' · '+names[t]:''}</h4>
   <b>${q.prompt}${q.prompt.includes('?')?'':' = ?'}</b>${visual(q)}
   <div class="s-worked"><b>Pembahasan</b><div>${q.hint}</div>
   ${id===7&&!q.expr.includes('?')?`<div>${q.expr} = ${q.answer}</div>`:''}
   <div>${q.reason}</div><strong>Jawaban · ${q.answer}</strong></div>`;
  mount();
  if(!first)box.scrollIntoView({block:'nearest'})
 }
 function quiz(id,l){
  const story=id===7;
  showPanel(heading(id),`<form class="s-form" onsubmit="start(event,-1)">
   ${back(id,"+this.form.elements.level.value")}
   <h3>Kuis</h3><p>5 soal · 1 bintang untuk setiap jawaban yang langsung tepat.</p>
   ${Quiz.picker()}
   <input type="hidden" name="topic" value="${id===11?7:id}">
   <h4>Tingkat kesulitan</h4><div class="levels">${grades.map((x,i)=>`<label><input type="radio" name="level" value="${i}" ${i===l?'checked':''}><span>${x}</span></label>`).join('')}</div>
   ${story?'<input type="hidden" name="story" value="on"><p>Setiap soal berbentuk cerita dengan topik yang berbeda.</p>':'<label class="story"><input type="checkbox" name="story"> Gunakan soal cerita</label>'}
   <button class="primary wide">${icon('play',17)} Mulai Kuis</button>
  </form>`)
 }
 return {names,grades,ids,flats,solids,art,item,page,cards,menu,lesson,quiz,example,set,visual,mount,switchView,flip,count}
})();
