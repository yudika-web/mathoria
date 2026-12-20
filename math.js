'use strict';
const topics=['Penjumlahan','Pengurangan','Perkalian','Pembagian','Desimal','Pangkat','Pecahan','Soal Cerita'];
const levels=['Mudah','Sedang','Sulit'];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[rnd(0,a.length-1)];
function shuffled(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const fmt=(n,d=1)=>String(n/d).replace('.',',');
const gcd=(a,b)=>b?gcd(b,a%b):a;
const frac=(n,d)=>{let g=gcd(n,d);return d===g?String(n/g):n/g+'/'+d/g};
function choices(n,show,step=1){
 let opts=new Set([show(n)]);
 for(let off of shuffled([1,-1,2,-2,step,-step,3,4])){
  if(n+off>=0)opts.add(show(n+off));if(opts.size===4)break;
 }
 return shuffled([...opts])
}
const plate=(inner,caption)=>`<div class="plate"><div>${inner}</div><small>${caption}</small></div>`;
function blocks(n){
 let units=[100,10,1];
 return `<div class="blocks">${units.map((u,i)=>seq(Math.floor(n/u)%10,()=>`<b class="u${i}">${u}</b>`)).join('')||'0'}</div>`
}
function addPic(a,b,sub,emoji){
 let op=sub?'−':'+';
 if(a+b<=22 || (sub&&a<=20)){
  let line=n=>seq(n,()=>`<span>${emoji}</span>`);
  let pile=n=>'<div class="pile">'+line(n)+'</div>';
  return sub?plate(line(a-b)+seq(b,()=>'<del>'+emoji+'</del>'),`Dari ${a} benda, coret ${b}.`):plate(pile(a)+'<strong>+</strong>'+pile(b),'Gabungkan kedua kumpulan.')
 }
 return plate(blocks(a)+`<strong>${op}</strong>`+blocks(b),sub?'Kurangi mulai dari satuan. Tukar satu puluhan menjadi 10 satuan jika perlu.':'Gabungkan satuan, puluhan, lalu ratusan.')
}
function groups(a,b,div){
 return plate(seq(a,()=>`<div class="dots" style="--cols:${Math.min(b,5)}">${seq(b,()=>'<i></i>')}</div>`),div?`${a*b} titik dibagi rata ke ${a} kelompok. Hitung isi satu kelompok.`:`Ada ${a} kelompok, masing-masing berisi ${b} titik.`)
}
function numberLine(a,b,d,minus){
 let sign=minus?-1:1;
 let x=i=>minus?304-i*278/b:26+i*278/b;
 return plate(`<svg viewBox="0 0 330 82" width="350" role="img" aria-label="Garis bilangan dari ${fmt(a,d)} dengan ${b} lompatan"><path d="M20 48H310" stroke="#aab6d1" stroke-width="3"/>${seq(b+1,i=>`<circle cx="${x(i)}" cy="48" r="4" fill="#7850ef"/>${i<b?`<path d="M${x(i)} 43 Q${(x(i)+x(i+1))/2} 0 ${x(i+1)} 43" stroke="#7554ef" stroke-width="2" fill="none"/><path d="M${x(i+1)-sign*7} 40l${sign*7} 4 -0.5 -8" fill="#7554ef"/>`:''}${i===0||i===b||b<=5?`<text x="${x(i)}" y="71" font-size="14" text-anchor="middle" fill="#302a59">${i===b?'?':fmt(a+sign*i,d)}</text>`:''}`)}</svg>`,`Lompat ${b} kali ke ${minus?'kiri':'kanan'}. Tiap langkah bernilai ${fmt(1,d)}.`)
}
function square(a,p){
 return plate(seq(p===2?1:a,()=>`<div class="square" style="--cols:${a}">${seq(a*a,()=>'<i></i>')}</div>`),`${p===3?a+' lapisan, masing-masing ':''}${a} baris × ${a} kotak.`)
}
function parts(n,d){
 return `<div class="parts" style="--cols:${d}">${seq(d,i=>`<i class="${i<n?'paint':''}"></i>`)}</div>`
}
function makeQuestion(t,l,story=false){
 let a,b,n,d=1,show=String,step=1,expr,pic,hint,reason,words;
 let who=pick(['Nina','Bima','Sari','Dito','Lina','Raka','Nala']);
 let [item,emoji]=pick([['apel','🍎'],['jeruk','🍊'],['permen','🍬'],['stroberi','🍓'],['donat','🍩'],['mangga','🥭']]);
 if(t<2){
  let sub=t===1;
  a=rnd([2,15,105][l],[10,89,799][l]);b=rnd(1,[9,47,198][l]);
  if(sub&&b>a)[a,b]=[b,a];
  n=sub?a-b:a+b;step=l?10:2;
  expr=`${a} ${sub?'−':'+'} ${b}`;pic=addPic(a,b,sub,emoji);
  words=sub?pick([`${who} punya ${a} ${item}. Ia memberikan ${b} kepada temannya. Berapa ${item} yang tersisa?`,`Di toko ada ${a} ${item}. Hari ini terjual ${b} ${item}. Berapa yang masih ada di toko?`]):pick([`${who} membawa ${a} ${item}. Ayah membawa ${b} ${item} lagi. Berapa jumlah ${item} mereka?`,`Ada ${a} ${item} dalam kotak merah dan ${b} dalam kotak biru. Berapa ${item} dalam kedua kotak?`]);
  let units=b%10,base=b-units;
  hint=sub?'Ambil sejumlah benda dari kumpulan awal. Hitung yang tersisa.':'Satukan kedua kelompok, lalu hitung semuanya.';
  reason=base&&units?`${a} ${sub?'−':'+'} ${base} = ${sub?a-base:a+base}. Lalu ${sub?'kurangi':'tambahkan'} ${units} sehingga hasilnya ${n}.`:`${expr} = ${n}. Cek dengan ${n} ${sub?'+':'−'} ${b} = ${a}.`
 }else if(t<4){
  let div=t===3;
  a=rnd([2,3,6][l],[4,7,12][l]);b=rnd([1,3,6][l],[5,9,12][l]);
  n=div?b:a*b;step=a;
  expr=div?`${a*b} ÷ ${a}`:`${a} × ${b}`;
  pic=groups(a,b,div);
  words=div?pick([`${who} membagi ${a*b} ${item} sama rata kepada ${a} teman. Berapa ${item} yang diterima setiap teman?`,`Sebanyak ${a*b} buku disusun sama banyak di ${a} rak. Berapa buku di setiap rak?`]):pick([`Ada ${a} kantong. Setiap kantong berisi ${b} ${item}. Berapa jumlah semua ${item}?`,`${who} menanam ${a} baris bunga. Tiap baris berisi ${b} bunga. Ada berapa bunga seluruhnya?`]);
  hint=div?`Cari angka yang jika dikalikan ${a} hasilnya ${a*b}.`:`Tambahkan ${b} sebanyak ${a} kali.`;
  reason=div?`Setiap kelompok berisi ${b}, karena ${a} × ${b} = ${a*b}.`:`${Array(a).fill(b).join(' + ')} = ${n}.`
 }else if(t===4){
  d=l===2?100:10;a=rnd([1,10,101][l],[9,59,599][l]);b=rnd(1,9);let sub=l>0&&rnd(0,1);
  n=sub?a-b:a+b;show=x=>fmt(x,d);
  expr=`${show(a)} ${sub?'−':'+'} ${show(b)}`;pic=numberLine(a,b,d,sub);
  let [thing,unit]=pick([['pita','meter'],['susu','liter'],['gula','kg']]);
  words=`${who} memiliki ${show(a)} ${unit} ${thing}. Ia ${sub?'memakai':'membeli lagi'} ${show(b)} ${unit}. Berapa ${unit} ${thing} yang dimilikinya sekarang?`;
  hint='Sejajarkan tanda koma sebelum menghitung.';
  reason=`Hitung dalam ${d===10?'persepuluhan':'perseratusan'}. ${a} ${sub?'−':'+'} ${b} = ${n}, jadi hasilnya ${show(n)}.`
 }else if(t===5){
  let p=l===2?3:2;a=rnd([2,4,2][l],[6,10,6][l]);n=a**p;step=a;
  expr=a+(p===2?'²':'³');pic=square(a,p);
  words=p===2?`Lantai persegi memiliki ${a} baris ubin. Setiap baris berisi ${a} ubin. Berapa ubin yang menutup lantai?`:`${who} membuat kubus dari balok satuan. Panjang, lebar, dan tingginya masing-masing ${a} satuan. Berapa balok satuan yang dipakai?`;
  hint=`Gunakan ${a} sebagai faktor sebanyak ${p} kali.`;reason=`${expr} = ${Array(p).fill(a).join(' × ')} = ${n}.`
 }else{
  d=l===2?pick([4,6,8,10,12]):rnd(l?3:2,l?10:8);
  let den=l===2?d/2:d;
  a=rnd(1,l?den-1:d-1);let c=a*d/den;b=l?rnd(1,d-c):0;n=c+b;show=x=>frac(x,d);
  expr=l?`${a}/${den} + ${b}/${d}`:'Berapa bagian yang diwarnai?';
  pic=plate(parts(a,den)+(l?'<strong>+</strong>'+parts(b,d):''),l?'Kedua batang sama panjang. Gabungkan bagian yang berwarna.':'Hitung bagian berwarna dan semua bagian sama besar.');
  words=l?`Pagi ini ${who} membaca ${a}/${den} bagian buku. Sore hari ia membaca ${b}/${d} bagian lagi. Berapa bagian buku yang sudah dibaca?`:`Satu kue dibagi menjadi ${d} bagian sama besar. ${who} memakan ${a} potong. Berapa bagian kue yang dimakan?`;
  hint=l?'Samakan penyebut, lalu jumlahkan pembilang.':'Pembilang menunjukkan bagian yang dipilih. Penyebut menunjukkan seluruh bagian.';
  reason=(l===2?`${a}/${den} = ${c}/${d}. `:'')+(l?`${c}/${d} + ${b}/${d} = ${n}/${d}`:`${a} dari ${d} bagian berarti ${a}/${d}`)+(show(n)!==n+'/'+d?' = '+show(n):'')+'.'
 }
 return {t,expr,words,prompt:story?words:expr,pic,hint,reason,answer:show(n),opts:choices(n,show,step)}
}
function newSet(topic,level,story){
 let list=[],order=shuffled([0,1,2,3,4,5,6]);
 for(let i=0;i<5;i++){
  let t=topic===7?order[i]:topic,q;
  for(let attempt=0;attempt<30;attempt++){
   q=makeQuestion(t,level,story);
   if(!list.some(old=>old.expr===q.expr&&old.answer===q.answer))break
  }
  list.push(q)
 }
 return list
}
