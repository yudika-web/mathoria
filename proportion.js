'use strict';
// Numeric answers keep the requested unit separate from the typed value.
const Proportion=(()=>{
 const notes=[
  ['Rasio membandingkan dua jumlah. Rasio apel terhadap jeruk 2 ∶ 3 dibaca “dua banding tiga”. Urutannya penting.',
   'Untuk setiap 2 apel ada 3 jeruk. Dua paket berisi 4 apel dan 6 jeruk. Rasionya tetap sama.',
   'Kalikan atau bagi kedua bilangan dengan faktor yang sama. Misalnya, 6 ∶ 9 disederhanakan menjadi 2 ∶ 3 dengan membagi keduanya dengan 3.',
   'Jika jumlah buah diketahui, jumlahkan dulu bagian rasionya. Untuk 20 buah dengan rasio 2 ∶ 3, satu bagian berisi 20 ÷ 5 = 4 buah. Jadi ada 8 apel dan 12 jeruk.'],
  ['Konversi mengubah satuan tanpa mengubah ukuran benda. Pita sepanjang 1 meter sama panjangnya dengan pita 100 sentimeter.',
   'Dari satuan besar ke satuan kecil, kalikan dengan banyaknya satuan kecil dalam satu satuan besar. Contohnya, 2 jam = 2 × 60 menit.',
   'Dari satuan kecil ke satuan besar, bagi dengan faktor konversi. Misalnya, 1.500 mL = 1,5 L karena 1 L = 1.000 mL.',
   'Samakan satuan sebelum menjumlahkan atau mengurangkan. Untuk 2 m 35 cm, ubah 2 m menjadi 200 cm, lalu tambahkan 35 cm.'],
  ['Persen (%) berarti per seratus. Jika 25 dari 100 petak diwarnai, bagian yang berwarna adalah 25% atau seperempat.',
   'Setiap baris berisi 10 petak. Tiga baris penuh dan lima petak lagi berarti 35 dari 100, yaitu 35%.',
   'Untuk mencari persen dari suatu jumlah, kalikan persennya dengan jumlah itu, lalu bagi 100. Misalnya, 25% dari 60 = 25 × 60 ÷ 100 = 15.',
   'Untuk mencari persentase, bagi bagian dengan jumlah awal lalu kalikan 100%. Jika ada diskon, kurangi harga awal dengan besar potongannya.']
 ];
 const units=[
  ['m','cm',100,'panjang pita','Panjang pita Milo'],
  ['kg','g',1000,'massa beras','Massa beras di dapur'],
  ['L','mL',1000,'volume air','Volume air di dalam jeriken'],
  ['jam','menit',60,'lama perjalanan','Lama perjalanan Milo'],
  ['km','m',1000,'jarak tempuh','Jarak yang ditempuh Milo'],
  ['menit','detik',60,'durasi lagu','Durasi lagu favorit Milo'],
  ['cm','mm',10,'panjang pensil','Panjang pensil Milo']
 ];
 function art(id){
  return `<i class="s-art p-icon p-${id}" aria-hidden="true"><span>${['2∶3','⇄','%'][id-12]}</span></i>`
 }
 const pct=n=>`<div class="p-grid" role="img" aria-label="${n} dari 100 petak berwarna">${seq(100,i=>`<i class="${i<n?'lit':''}"></i>`)}</div>`;
 const bowl=(id,n)=>`<div class="p-bowl">${seq(n,()=>Study.item(id))}</div>`;
 function fruit(a,b){
  return `<div class="p-fruit"><div>${bowl(0,a)}<b>${a} apel</b></div><strong>∶</strong><div>${bowl(1,b)}<b>${b} jeruk</b></div></div>`
 }
 function rule(i,reverse){
  const [u,v,f]=units[i];
  return `<div class="p-rule"><b>${reverse?f+' '+v:'1 '+u}</b><strong>${reverse?'÷':'×'} ${f}</strong><b>${reverse?'1 '+u:f+' '+v}</b></div>`
 }
 function demo(id,n,u){
  if(id===12)return fruit(2*n,3*n)+`<b>${n} paket · ${2*n} ∶ ${3*n} = 2 ∶ 3</b>`;
  if(id===13){
   const rev=u>=units.length,[from,to,f]=units[u%units.length];
   if(rev)return rule(u%units.length,true)+`<b>${n*f} ${to} = ${n} ${from}</b>`
   return rule(u,false)+`<b>${n} ${from} = ${n*f} ${to}</b>`
  }
  return `<div class="p-pct">${pct(n)}<div><strong>${n}%</strong><br>${n} dari 100<br>${frac(n,100)} = ${fmt(n,100)}</div></div>`
 }
 function lab(id){
  const [label,n,min,max]=[['Banyak paket',1,1,5],['Banyak satuan',2,1,10],['Petak berwarna',25,0,100]][id-12];
  return `<section class="p-box p-lab" data-topic="${id}">
   <b>${['Coba ubah jumlah paket','Coba ganti satuan','Coba warnai petak'][id-12]}</b>
   ${id===13?`<select aria-label="Pasangan satuan" onchange="Proportion.update(this)">${units.map(([a,b],i)=>`<option value="${i}">${a} ke ${b}</option><option value="${i+units.length}">${b} ke ${a}</option>`).join('')}</select>`:''}
   <div class="p-live" aria-live="polite">${demo(id,n,0)}</div>
   <div class="p-track"><button type="button" aria-label="Kurangi satu" onclick="Proportion.update(this,-1)" ${n===min?'disabled':''}>−</button>
   <input type="range" min="${min}" max="${max}" value="${n}" aria-label="${label}" oninput="Proportion.update(this)">
   <button type="button" aria-label="Tambah satu" onclick="Proportion.update(this,1)">+</button></div>
  </section>`
 }
 function update(el,delta=0){
  const box=el.closest('.p-lab'),r=box.querySelector('input'),u=box.querySelector('select');
  if(delta)r.value=+r.value+delta;
  const [less,more]=box.querySelectorAll('button');
  less.disabled=r.value===r.min;more.disabled=r.value===r.max;
  box.querySelector('.p-live').innerHTML=demo(+box.dataset.topic,+r.value,+u?.value||0)
 }
 function problem(t,visual,expr,words,n,unit,hint,reason,den=1){
  const show=x=>fmt(x,den)+(unit?' '+unit:'');
  const stride=den===1&&n>=100?[1000,100,10].find(step=>n%step===0&&n>=step*2)||1:1;
  return {t,visual,expr,words,answer:show(n),hint,reason,opts:choices(n/stride,x=>show(x*stride)),den,stride}
 }
 function ratio(l,k){
  const [a,b]=pick([[1,2],[2,3],[3,2],[2,5],[3,4],[4,3],[1,3],[3,5]]);
  const m=rnd(2,[3,6,12][l]),x=a*m,y=b*m,total=x+y;
  const apples=k%2===1,target=apples?'apel':'jeruk',known=apples?'jeruk':'apel';
  const base=apples?a:b,other=apples?b:a,ans=base*m,amount=other*m;
  const ratio=a+' ∶ '+b,v={kind:'ratio',a,b};
  const ask=(expr,words,n,hint,reason)=>problem(12,v,expr,words,n,'',hint,reason);
  const intro=`Di toko Milo, rasio banyak apel terhadap banyak jeruk adalah ${ratio}. `;
  if(l===2){
   const diff=k===3,all=k===4,given=diff?Math.abs(x-y):total,parts=diff?Math.abs(a-b):a+b;
   const text=diff?'Selisih banyak apel dan jeruk':'Jumlah semua buah';
   const request=all?'Berapa buah dalam satu bagian rasio?':`Berapa banyak ${target}?`;
   return ask(`Apel ∶ jeruk = ${ratio}. ${text} ${given}. ${request}`,intro+`${text} adalah ${given} buah. ${request}`,
    all?m:ans,`Bagi ${diff?'selisih':'jumlah'} buah dengan ${diff?'selisih':'jumlah'} bagian rasio.`,
    `Ada ${parts} bagian dalam ${diff?'selisih':'jumlah'} itu. Satu bagian = ${given} ÷ ${parts} = ${m} buah.`+(all?'':` Jadi ada ${base} × ${m} = ${ans} ${target}.`))
  }
  if(l===1&&k>=3){
   v.a=x;v.b=y;
   const blank=apples?'? ∶ '+b:a+' ∶ ?';
   return ask(`${x} ∶ ${y} = ${blank}. Berapa angka yang hilang?`,
    `Milo punya ${x} apel dan ${y} jeruk. Rasio apel terhadap jeruk disederhanakan menjadi ${blank}. Berapa angka yang hilang?`,
    base,'Bagi kedua jumlah dengan faktor yang sama.',`Bagi ${x} dan ${y} dengan ${m}. Hasilnya ${ratio}. Angka yang hilang adalah ${base}.`)
  }
  const given=l?`Ada ${amount} ${known}.`:`Ada ${m} paket yang sama.`;
  return ask(l?`${ratio} = ${apples?'? ∶ '+y:x+' ∶ ?'}. Berapa angka yang hilang?`:`Satu paket berisi ${a} apel dan ${b} jeruk. Berapa ${target} dalam ${m} paket?`,
   (l?intro:`Milo mengemas ${a} apel dan ${b} jeruk per paket. `)+given+` Berapa jumlah ${target} seluruhnya?`,
   ans,l?'Cari faktor pengali dari jumlah buah yang diketahui.':'Kalikan isi satu paket dengan jumlah paket.',
   (l?`Faktor pengalinya ${amount} ÷ ${other} = ${m}. `:'')+`${base} × ${m} = ${ans} ${target}.`)
 }
 function convert(l,k){
  const i=k===4?pick([4,5,6]):k,[u,v,f,label,subject]=units[i];
  const rev=l===1||l===2&&k===4,model={kind:'unit',i,rev};
  const count=rnd(2,9);
  if(l===2&&!rev){
   const extra=rnd(1,f-1),n=count*f+extra,mixed=`${count} ${u} ${extra} ${v}`;
   return problem(13,model,`${mixed} = ? ${v}`,`${subject} adalah ${mixed}. Berapa ${label} itu dalam ${v}?`,n,v,
    `Ubah ${u} menjadi ${v}, lalu tambahkan sisanya.`,`${count} × ${f} = ${count*f}. Jadi ${count*f} + ${extra} = ${n} ${v}.`)
  }
  const den=rev&&(l===2||k%2===1)?10:1;
  const n=den===1?count:count*10+(l===2?rnd(1,9):pick([2,5,8]));
  const src=rev?n*f/den:count,from=rev?v:u,to=rev?u:v,op=rev?'÷':'×';
  return problem(13,model,`${src} ${from} = ? ${to}`,`${subject} adalah ${src} ${from}. Berapa ${label} itu dalam ${to}?`,
   rev?n:count*f,to,`1 ${u} = ${f} ${v}. ${rev?'Bagi':'Kalikan'} dengan ${f}.`,`${src} ${op} ${f} = ${rev?fmt(n,den):count*f}. Jadi ${src} ${from} = ${rev?fmt(n,den):count*f} ${to}.`,den)
 }
 function percent(l,k){
  const p=pick(!l?[10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90]:[10,20,25,30,40,50,60,75]);
  const v={kind:'percent',p},ask=(expr,words,n,unit,hint,reason)=>problem(14,v,expr,words,n,unit,hint,reason);
  if(!l)return ask(k%2?`${fmt(p,100)} sama dengan berapa persen?`:`Berapa persen dari 100 petak yang berwarna?`,
   `Milo mewarnai ${p} dari 100 petak pada papan. Berapa persen petak yang sudah diwarnai?`,p,'%',
   'Setiap petak mewakili 1%. Satu baris penuh berarti 10%.',`${p} dari 100 = ${p}/100 = ${fmt(p,100)} = ${p}%.`);
  const full=20*pick([2,3,4,6,7,8,9,10]),part=full*p/100;
  if(l===1)return ask(`Berapa ${p}% dari ${full}?`,`Milo punya ${full} stiker. Ia memberikan ${p}% kepada Rani. Berapa stiker yang diterima Rani?`,part,'',
   'Kalikan jumlah awal dengan persen lalu bagi 100.',`${p}% = ${frac(p,100)}. Jadi ${p} × ${full} ÷ 100 = ${part}.`);
  if(k%2===0){
   v.p=null;v.part=part;v.full=full;
   return ask(`${part} dari ${full} sama dengan berapa persen?`,`Buku Milo tebalnya ${full} halaman. Ia sudah membaca ${part} halaman. Berapa persen buku yang sudah dibaca?`,p,'%',
    'Bagi bagian yang diketahui dengan jumlah seluruhnya lalu kalikan 100%.',`${part} ÷ ${full} × 100% = ${p}%.`)
  }
  const price=full*100,cut=part*100;
  return ask(`Harga awal Rp${price}. Diskon ${p}%. Berapa rupiah harga akhirnya?`,
   `Milo membeli buku seharga Rp${price} dengan diskon ${p}%. Berapa rupiah yang harus dibayar Milo?`,price-cut,'',
   'Cari besar potongannya dulu, lalu kurangi harga awal dengan potongan itu.',
   `Potongan = ${p} × ${price} ÷ 100 = Rp${cut}. Milo membayar ${price} − ${cut} = Rp${price-cut}.`)
 }
 function visual(v){
  let html;
  if(v.kind==='ratio')html=v.a<=5&&v.b<=5?fruit(v.a,v.b):`<div class="p-rule"><b>${Study.item(0)} ${v.a}</b><strong>∶</strong><b>${Study.item(1)} ${v.b}</b></div>`;
  if(v.kind==='unit')html=rule(v.i,v.rev);
  if(v.kind==='percent')html=v.p===null?
   `<div class="p-pct">${Study.item(6)}<div class="p-pages"><b>${v.part} dari ${v.full} halaman</b><progress value="${v.part}" max="${v.full}"></progress></div></div>`:
   `<div class="p-pct">${pct(v.p)}<b>1 petak = 1%<br>1 baris = 10%</b></div>`;
  return `<div class="p-box">${html}</div>`
 }
 function pairs(q,add){
  if(q.t===12){
   const {a,b}=q.visual,g=gcd(a,b);
   for(let n of [2,3,4])add(`${a/g} ∶ ${b/g} = ${n*a/g} ∶ ?`,n*b/g)
  }else if(q.t===13){
   const {i,rev}=q.visual,[u,v,f]=units[i];
   for(let n of [1,2,3])add(rev?n*f+' '+v:n+' '+u,rev?n+' '+u:n*f+' '+v)
  }else if(q.answer.endsWith('%')){
   for(let n of [20,50,75])add(fmt(n,100),n+' %')
  }else for(let n of [10,20,25])add(n+'% dari 80',n*80/100)
 }
 return {notes,art,lab,update,visual,pairs,make:(t,l,k)=>[ratio,convert,percent][t-12](l,k)}
})();
