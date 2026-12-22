'use strict';
const TimeLab=(()=>{
 const days=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
 const months='Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember'.split(' ');
 const pad=n=>String(n).padStart(2,'0');
 const mod=(x,n)=>(x%n+n)%n;
 const stamp=m=>pad(Math.floor(mod(m,1440)/60))+'.'+pad(mod(m,60));
 const length=(y,m)=>new Date(Date.UTC(y,m+1,0)).getUTCDate();
 const weekday=(y,m,d)=>new Date(Date.UTC(y,m,d)).getUTCDay();
 const notes=[
  'Jarum pendek menunjukkan jam. Jarum panjang menunjukkan menit. Satu putaran jarum panjang berlangsung 60 menit.',
  'Mulai dari angka 12 untuk menit ke-0. Setiap angka berikutnya berarti 5 menit. Pada pukul 07.30 jarum panjang di 6 dan jarum pendek di antara 7 dan 8.',
  'Satu hari terdiri dari 24 jam. Pukul 2 siang ditulis 14.00. Untuk membaca kalender, cari tanggal lalu lihat nama hari di atas kolomnya.',
  'Untuk menghitung waktu hingga besok, hitung dulu sisa waktu hingga 24.00. Tambahkan waktu sesudah 00.00. Satu windu sama dengan 8 tahun.',
  'Tahun kabisat habis dibagi 4. Tahun yang habis dibagi 100 harus juga habis dibagi 400. Jadi 2000 kabisat, sedangkan 2100 bukan. Februari memiliki 29 hari pada tahun kabisat.'
 ];
 const units=[['menit',60,'detik'],['jam',60,'menit'],['hari',24,'jam'],['pekan',7,'hari'],['tahun',12,'bulan'],['triwulan',3,'bulan'],['semester',6,'bulan'],['lustrum',5,'tahun'],['windu',8,'tahun'],['dasawarsa',10,'tahun'],['abad',100,'tahun'],['milenium',1000,'tahun']];
 function clock(m,icon=false){
  return `<div class="tm-face" role="img" aria-label="Jam analog. Jarum pendek biru dan jarum panjang merah.">
  ${icon?'':seq(12,i=>`<span style="left:${50+38*Math.sin(i*Math.PI/6)}%;top:${50-38*Math.cos(i*Math.PI/6)}%">${i||12}</span>`)}
  <i style="transform:rotate(${m*.5}deg)"></i><i style="transform:rotate(${m*6}deg)"></i></div>`
 }
 const art=()=>'<i class="s-art tm-icon" aria-hidden="true">'+clock(610,true)+'</i>';
 function calendar(y,m,d){
  const start=weekday(y,m,1);
  return `<div class="tm-month"><strong>${months[m]} ${y}</strong><div>${days.map(day=>'<b>'+day.slice(0,3)+'</b>').join('')}${seq(start,()=>'<i></i>')}${seq(length(y,m),i=>`<span class="${i+1===d?'today':''}">${i+1}</span>`)}</div></div>`
 }
 function lab(l){
  return `<div class="tm-lab"><div class="s-controls">${['Jam analog','Kalender','Satuan'].map((v,i)=>`<button onclick="TimeLab.tab(this,${i})" aria-pressed="${i===[0,1,2,1][l]}">${v}</button>`).join('')}</div>
   <div class="tm-page" ${l?'hidden':''}><div class="tm-live"></div>
   <input aria-label="Atur waktu dalam sehari" type="range" min="0" max="1439" value="450" oninput="TimeLab.adjust(this,0)">
   <div class="s-controls">${[-60,-5,-1,1,5,60].map(i=>`<button onclick="TimeLab.adjust(this,${i})">${i>0?'+':'−'}${Math.abs(i)===60?'1 jam':Math.abs(i)+' mnt'}</button>`).join('')}</div></div>
   <div class="tm-page" ${l===1||l===3?'':'hidden'}>
   <div class="tm-pick"><select aria-label="Bulan" onchange="TimeLab.date(this)">${months.map((v,i)=>`<option value="${i}" ${i===1?'selected':''}>${v}</option>`).join('')}</select>
   <select aria-label="Tahun" onchange="TimeLab.date(this)">${[1900,2000,...Array.from({length:21},(_,i)=>2020+i),2100].map(y=>`<option ${y===2028?'selected':''}>${y}</option>`).join('')}</select></div>
   <div class="tm-live"></div>
   <label>Pilih tanggal<input aria-label="Tanggal" type="range" value="14" min="1" max="29" oninput="TimeLab.date(this)"></label></div>
   <div class="tm-page" ${l===2?'':'hidden'}><div class="tm-pick"><select aria-label="Satuan waktu" onchange="TimeLab.convert(this)">${units.map(([u],i)=>`<option value="${i}" ${i===8?'selected':''}>${u}</option>`).join('')}</select></div>
   <div class="tm-live"></div><label>Banyak satuan<input aria-label="Banyak satuan" type="range" min="1" max="12" value="2" oninput="TimeLab.convert(this)"></label>
   <small>1 pekan = 1 minggu. Dasawarsa juga disebut dekade. Lama satu bulan bisa 28, 29, 30, atau 31 hari.</small></div></div>`
 }
 function tab(el,i){
  const root=el.closest('.tm-lab');
  root.querySelectorAll(':scope > .s-controls button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  root.querySelectorAll('.tm-page').forEach((p,j)=>p.hidden=i!==j)
 }
 function adjust(el,d){
  const box=el.closest('.tm-page'),slider=box.querySelector('input'),n=mod(+slider.value+d,1440),h=Math.floor(n/60);
  slider.value=n;slider.setAttribute('aria-valuetext',stamp(n));
  box.querySelector('.tm-live').innerHTML=`<div class="tm-demo">${clock(n)}<div><strong>${stamp(n)}</strong><b>${h%12||12} ${n%60?'lewat '+n%60+' menit':'tepat'}</b><small>${h<4?'Dini hari':h<11?'Pagi':h<15?'Siang':h<18?'Sore':'Malam'} · Format 24 jam</small></div></div><small><b>Jarum biru</b> menunjukkan jam, <b style="color:#bd3451">merah</b> menunjukkan menit. Geser skala atau gunakan tombol.</small>`
 }
 function date(el){
  const box=el.closest('.tm-page'),[m,y]=[...box.querySelectorAll('select')].map(e=>+e.value),slider=box.querySelector('input');
  slider.max=length(y,m);const d=+slider.value;
  box.querySelector('.tm-live').innerHTML=calendar(y,m,d)+`<b>${days[weekday(y,m,d)]}, ${d} ${months[m]} ${y}</b><small>${months[m]} memiliki ${slider.max} hari. Tahun ${y} memiliki ${length(y,1)===29?'366 hari (kabisat)':'365 hari'}.</small>`
 }
 function convert(el){
  const box=el.closest('.tm-page'),[u,f,v]=units[+box.querySelector('select').value],n=+box.querySelector('input').value;
  box.querySelector('.tm-live').innerHTML=`<b>1 ${u} = ${f} ${v}</b><div class="tm-bars">${seq(n,()=>'<span>'+f+'</span>')}</div><strong>${n} ${u} = ${n*f} ${v}</strong>`
 }
 function mount(){
  document.querySelectorAll('.tm-lab').forEach(el=>{
   if(el.bound)return;el.bound=true;
   const [a,b,c]=el.querySelectorAll('.tm-page');adjust(a,0);date(b);convert(c)
  })
 }
 function visual(v){
  return '<div class="tm-show">'+(v.m!=null?clock(v.m)+'<small>Biru · jam &nbsp; Merah · menit</small>':v.year?calendar(v.year,v.month,v.day):'<div class="tm-track">'+v.labels.map(x=>'<b>'+x+'</b>').join('<span>→</span>')+'</div>')+'</div>'
 }
 function make(l,k){
  const y=pick([2023,2024,2025,2027,2028,2032]),m=rnd(0,11),d=rnd(2,20);
  let v={year:y,month:m,day:d};
  function ask(expr,scene,n,unit,hint,reason){
   const show=x=>String(x)+(unit?' '+unit:'');
   return {t:15,expr,words:scene+' '+expr,answer:show(n),opts:choices(n,show),hint,reason,visual:v}
  }
  function named(q,expr,scene,answer,options,reason){
   return {...q,expr,words:scene+' '+expr,answer,opts:shuffled([answer,...shuffled([...new Set(options)].filter(x=>x!==answer)).slice(0,3)]),reason,alt:q}
  }
  if(l<=1&&k<2){
   const h=rnd(1,11),mins=l?rnd(1,11)*5:pick([0,15,30,45]),t=h*60+mins;
   v={m:t};
   const scene='Milo melihat jam di kelas.',hint='Setiap angka bernilai 5 menit. Mulai menghitung dari 12.';
   const q=ask('Berapa menit yang sudah berlalu sejak pukul '+pad(h)+'.00?',scene,mins,'menit',hint,'Jarum panjang di angka '+(mins/5||12)+'. Sejak jam penuh berlalu '+mins+' menit.');
   if(k===1)return q;
   const value=n=>'Pukul '+stamp(n);
   const hour=ask('Jika ditulis dalam format 12 jam, berapa angka jamnya saja?',scene,h,'jam','Perhatikan angka yang baru dilewati jarum pendek.','Pukul '+stamp(t)+'. Angka jamnya adalah '+h+'.');
   return named(hour,'Pukul berapa dalam format 12 jam?',scene,value(t),[t+60,t+5,t+10,t-5].filter(n=>n>=60&&n<720).map(value).concat(value(t>360?t-120:t+120),value(t>360?t-180:t+180)),'Jarum pendek menunjukkan jam '+h+' dan jarum panjang menunjukkan '+mins+' menit. Jadi pukul '+stamp(t)+'.')
  }
  if(l===0){
   if(k===2){
    const name=days[weekday(y,m,d)],scene='Milo menandai hari piket di kalender.';
    const q=ask('Tanggal berapa yang ditandai?',scene,d,'','Cari kotak yang diwarnai.','Kotak berwarna menunjukkan tanggal '+d+'.');
    return named(q,'Hari apa tanggal '+d+' '+months[m]+' '+y+'?',scene,name,days,'Tanggal '+d+' ada di kolom '+name+'.')
   }
   if(k===3)return ask(months[m]+' adalah bulan ke berapa?', 'Milo menyusun kalender.',m+1,'','Hitung dari Januari sebagai bulan pertama.',months.slice(0,m+1).join(', ')+'. Jadi bulan ke-'+(m+1)+'.');
   v={labels:['1 pekan = 7 hari','? hari']};
   const n=rnd(2,5);v.labels[1]=n+' pekan = ? hari';
   return ask('Berapa hari dalam '+n+' pekan?','Milo berlatih setiap hari.',n*7,'hari','Setiap pekan terdiri dari tujuh hari.',n+' × 7 = '+n*7+' hari.')
  }
  if(l===1){
   if(k===2)return ask('Ada berapa hari pada '+months[m]+' '+y+'?', 'Milo mengisi kalender kelas.',length(y,m),'hari','Cari tanggal terakhir pada kalender.','Tanggal terakhir adalah '+length(y,m)+'.');
   if(k===3){
    const n=rnd(2,8);
    return ask('Hari ini tanggal '+d+'. Tanggal berapa '+n+' hari lagi?','Milo menunggu jadwal piknik.',d+n,'','Mulai menghitung besok sebagai hari pertama.',d+' + '+n+' = '+(d+n)+'.')
   }
   const h=rnd(1,4),a=pick([10,15,25,45]);v={labels:[h+' jam',a+' menit']};
   return ask('Berapa menit seluruhnya?','Milo mengikuti pelatihan selama '+h+' jam '+a+' menit.',60*h+a,'menit','Satu jam setara dengan 60 menit.',h+' × 60 + '+a+' = '+(60*h+a)+' menit.')
  }
  if(k===0){
   const t=(l===2?rnd(7,10):rnd(22,23))*60+rnd(3,11)*5,end=(l===2?12:25)*60+rnd(0,8)*5;
   v={m:t};
   const s=l===2?'pagi':'malam';
   return ask('Jam ini menunjukkan waktu berangkat pada '+s+' hari. Jika tiba pukul '+stamp(end)+(l===3?' esok hari':'')+', berapa menit perjalanannya?', 'Milo naik kereta.',end-t,'menit','Ubah waktu ke menit. Bila melewati tengah malam, tambahkan 24 jam pada waktu tiba.','Berangkat pukul '+stamp(t)+'. '+(l===3?'Hingga tengah malam '+(1440-t)+' menit, lalu '+(end-1440)+' menit lagi.':end+' − '+t+' = '+(end-t)+'.')+' Total '+(end-t)+' menit.')
  }
  if(k===1){
   const year=l===2?y:pick([1900,2000,2024,2028,2100,2400]),start=rnd(22,27),end=rnd(2,9);
   v={year,month:1,day:start};
   const n=length(year,1)-start+end;
   return ask('Dari '+start+' Februari hingga '+end+' Maret '+year+' pada jam yang sama, berapa hari berlalu?', 'Milo meminjam buku.',n,'hari','Hitung sisa hari Februari tanpa tanggal awal, lalu tambahkan hari di bulan Maret.',length(year,1)+' − '+start+' + '+end+' = '+n+' hari.')
  }
  if(k===2){
   const a=rnd(1,5),b=rnd(1,4),f=l===3?10:1,unit=l===3?'dasawarsa':'tahun';
   v={labels:[a+' windu',b+' '+unit]};
   return ask('Berapa tahun usia bangunan ini?', 'Milo melihat prasasti di sekolah.',8*a+f*b,'tahun','Satu windu = 8 tahun. Satu dasawarsa = 10 tahun.',a+' × 8 + '+b+' × '+f+' = '+(8*a+f*b)+' tahun.')
  }
  if(k===3){
   const n=l===3?rnd(10,30):rnd(2,6),a=rnd(1,4),f=l===3?100:12;
   v={labels:[a+(l===3?' abad':' tahun'),'Kurangi '+n+(l===3?' tahun':' bulan')]};
   return ask('Berapa '+(l===3?'tahun':'bulan')+' sisanya?', 'Milo menghitung sisa masa penggunaan gedung.',a*f-n,l===3?'tahun':'bulan','Ubah kedua waktu ke satuan yang sama dahulu.',a+' × '+f+' − '+n+' = '+(a*f-n)+'.')
  }
  const a=rnd(2,6),b=rnd(3,9),n=a*7+b;
  if(l===2){
   v={labels:[a+' pekan',b+' hari']};
   return ask('Berapa hari seluruhnya?', 'Milo merawat bibit selama '+a+' pekan dan '+b+' hari.',n,'hari','Ubah pekan ke hari.',a+' × 7 + '+b+' = '+n+' hari.')
  }
  const day=days[weekday(y,m,d)],rem=n%7,name=days[(weekday(y,m,d)+n)%7],scene='Mulai '+day+', '+d+' '+months[m]+' '+y+', Milo menunggu '+n+' hari.';
  const q=ask('Berapa hari tersisa setelah '+n+' hari dikelompokkan dalam pekan penuh?',scene,rem,'hari','Cari sisa pembagian dengan tujuh.',n+' = '+Math.floor(n/7)+' × 7 + '+rem+'.');
  return named(q,day+' ditambah '+n+' hari jatuh pada hari apa?',scene,name,days,q.reason+' Maju '+rem+' hari dari '+day+' menjadi '+name+'.')
 }
 return {notes,art,lab,tab,adjust,date,convert,mount,visual,make}
})();
