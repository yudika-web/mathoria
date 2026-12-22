'use strict';
const Challenge=(()=>{
 const notes=[
  'Kelompokkan bilangan yang melengkapi ribuan. Untuk mencari suku yang hilang, kurangi jumlah akhir dengan semua suku yang diketahui.',
  'Pisahkan jumlah awal, yang keluar, dan yang kembali. Kerjakan perubahan sesuai urutan. Periksa dengan menelusuri langkah dari akhir.',
  'Perkalian bertingkat bisa dikelompokkan ulang. Misalnya 25 × 7 × 4 sama dengan (25 × 4) × 7. Jika jumlah kelompok berbeda, hitung tiap bagian dahulu.',
  'Untuk pembagian bertingkat, kalikan jumlah kelompok dan subkelompok sebagai pembagi. Jika ada sisa barang, pisahkan sisa terlebih dahulu.',
  'Saat mengalikan dua desimal, jumlahkan banyak tempat desimal kedua faktor. Untuk membagi, geser koma kedua bilangan sama banyak sampai pembagi bulat.',
  'Untuk bilangan pokok yang sama, jumlahkan pangkat saat mengalikan dan kurangkan saat membagi. Pangkat dari pangkat memakai perkalian eksponen.',
  'Untuk menjumlahkan atau mengurangi, pakai kelipatan persekutuan penyebut. Untuk mengalikan, kalikan kedua pembilang dan kedua penyebut. Sederhanakan hasilnya.',
  'Temukan informasi yang menghubungkan dua langkah. Tulis dulu yang perlu dicari sebelum pertanyaan akhir dan pastikan satuannya sama.',
  'Rata-rata gabungan = total seluruh data ÷ banyak seluruh data. Jika data berubah, sesuaikan total dan banyak datanya sebelum membagi.',
  'Bagi bangun gabungan menjadi bentuk sederhana. Kurangi bagian yang dilubangi. Untuk keliling, telusuri hanya garis batas yang diminta.',
  'Bedakan luas permukaan (cm²) dan volume (cm³). Saat menggabungkan bangun, jumlahkan volumenya. Permukaan yang saling menempel tidak terlihat dari luar.',
  'Tentukan operasi pertama dari informasi yang diketahui. Simpan hasil antara, lalu periksa kembali dengan cara lain.',
  'Jika selisih diketahui, bagi dengan selisih bagian rasio. Jika dua rasio berbagi satu unsur, samakan jumlah bagian unsur itu dahulu.',
  'Faktor satuan luas dikuadratkan, sedangkan faktor volume dipangkatkan tiga. Jadi 1 m² = 10.000 cm² dan 1 m³ = 1.000.000 cm³ = 1.000 L.',
  'Diskon kedua dihitung dari harga setelah diskon pertama. Untuk mencari harga awal, bagi harga akhir dengan pecahan harga yang tersisa.'
 ];
 const pairs=[
  [['580 + 420',1000],['610 + 590',1200],['930 + 370',1300]],
  [['820 − 475',345],['730 − 270',460],['1000 − 615',385]],
  [['25 × 16',400],['18 × 35',630],['12 × 24',288]],
  [['540 ÷ 18',30],['768 ÷ 24',32],['720 ÷ 15',48]],
  [['1,2 × 2,5','3'],['0,9 ÷ 0,2','4,5'],['1,6 × 0,2','0,32']],
  [['2³ × 2²',32],['3⁴ ÷ 3²',9],['(2²)³',64]],
  [['1/2 − 1/6','1/3'],['1/3 × 3/4','1/4'],['1/2 + 1/3','5/6']],
  null,null,null,null,null,
  [['2 ∶ 3 = 8 ∶ ?',12],['5 ∶ 2 = 20 ∶ ?',8],['3 ∶ 7 = 6 ∶ ?',14]],
  [['3 m²','30000 cm²'],['4 m³','4000 L'],['2 L','2000 mL']],
  [['80% dari 250',200],['75% dari 400',300],['15% dari 600',90]],
  [['1 windu','8 tahun'],['2 lustrum','10 tahun'],['3 triwulan','9 bulan'],['1 pekan','7 hari']]
 ];
 function make(t,k){
  const a=rnd(12,28),b=rnd(11,24),c=rnd(2,7);
  function q(expr,words,n,hint,calc,tags,unit='',den=1){
   const show=x=>(t===6?frac(x,den):fmt(x,den))+(unit?' '+unit:'');
   const answer=show(n);
   return {t,expr,words,answer,hint,den,reason:calc+' = '+answer+'.',opts:choices(n,show,Math.max(1,Math.floor(n/10))),visual:{kind:'steps',tags}}
  }
  if(t===0||t===1){
   const x=a*300+rnd(5,98),y=b*100+rnd(15,89),z=c*100+rnd(8,98),sum=x+y+z;
   if(t===0){
    if(k%2)return q(x+' + ? + '+z+' = '+sum,'Dalam tiga hari terkumpul '+sum+' buku. Hari pertama '+x+' dan hari ketiga '+z+'. Berapa buku pada hari kedua?',y,'Kurangi total dengan dua hari yang sudah diketahui.',sum+' − '+x+' − '+z,['Hari 1 · '+x,'Hari 2 · ?','Hari 3 · '+z,'Total '+sum]);
    return q(x+' + '+y+' + '+z,'Tiga cabang perpustakaan memiliki '+x+', '+y+', dan '+z+' buku. Berapa jumlahnya?',sum,notes[0],'('+x+' + '+y+') + '+z+' = '+(x+y)+' + '+z,[x,y,z])
   }
   const plus=k%2;
   return q(x+' − '+y+(plus?' + ':' − ')+z,'Dari '+x+' tiket, '+y+' sudah dibagikan. Kemudian '+z+(plus?' tiket dikembalikan.':' tiket lagi dibagikan.')+' Berapa tiket tersisa?',x-y+(plus?z:-z),notes[1],x+' − '+y+' = '+(x-y)+'. Lalu '+(x-y)+(plus?' + ':' − ')+z,['Awal '+x,'Keluar '+y,(plus?'Kembali ':'Keluar ')+z])
  }
  if(t===2){
   const extra=k%2;
   return q(extra?a+' × '+b+' + '+c+' × '+a:a+' × '+b+' × '+c,extra?'Ada '+b+' kotak merah dan '+c+' kotak biru. Tiap kotak berisi '+a+' pensil. Berapa jumlah pensil?':c+' rak masing-masing memuat '+b+' kotak berisi '+a+' pensil per kotak. Berapa jumlah pensil?',extra?a*(b+c):a*b*c,notes[2],extra?a+' × ('+b+' + '+c+')':a*b+' × '+c,[a+' per kotak',b+' kotak',extra?'Tambah '+c+' kotak':c+' rak'])
  }
  if(t===3){
   const left=rnd(2,k%2?10:20),total=a*b*c+left;
   return q('('+total+' − '+left+') ÷ ('+b+' × '+c+')','Dari '+total+' kelereng, '+left+' disimpan. Sisanya dibagi rata ke '+b+' kelas. Setiap kelas membaginya rata ke '+c+' kelompok. Berapa kelereng tiap kelompok?',a,notes[3],a*b*c+' ÷ '+b*c,[total+' kelereng',left+' disimpan',b+' kelas',c+' kelompok per kelas'])
  }
  if(t===4){
   const x=fmt(a,10),y=fmt(b,10),z=fmt(a*b,100);
   if(k%2)return q(z+' ÷ '+y,'Luas alas kotak '+z+' m² dan lebarnya '+y+' m. Berapa panjangnya dalam meter?',a,'Bagi luas dengan lebar. Geser kedua koma dua tempat ke kanan.',a*b+' ÷ '+b*10,[z+' m²',y+' m'],'',10);
   return q(x+' × '+y,'Karpet memiliki panjang '+x+' m dan lebar '+y+' m. Berapa luasnya dalam m²?',a*b,notes[4],a+' × '+b+' ÷ 100',[x+' m',y+' m'],'',100)
  }
  if(t===5){
   const x=rnd(2,5),p=k%3,base=x+'²',layer=x+'³';
   return q([layer+' × '+base,x+'⁵ ÷ '+base,'('+base+')²'][p],[
    'Milo menata '+layer+' kotak berisi '+base+' koin tiap kotak. Berapa jumlah koin?',
    'Milo membagi '+x+'⁵ manik sama rata ke '+base+' kantong. Berapa isi tiap kantong?',
    'Kotak persegi memiliki '+base+' baris dan '+base+' kolom. Berapa banyak petak?'][p],
    x**[5,3,4][p],notes[5],[x+' pangkat (3 + 2)',x+' pangkat (5 − 2)',x+' pangkat (2 × 2)'][p],[[layer,'×',base],[x+'⁵','÷',base],[base,'×',base]][p])
  }
  if(t===6){
   const d=pick([3,4,5,6,7]),op=k%3;
   return q(['1/2 + 1/','1/2 − 1/','1/2 × 1/'][op]+d,[
    'Milo membaca 1/2 buku lalu 1/'+d+' buku yang sama. Berapa bagian yang dibaca seluruhnya?',
    'Milo memiliki 1/2 lembar kertas lalu memakai 1/'+d+' dari satu lembar utuh. Berapa bagian yang masih ada?',
    'Separuh kebun ditanami bunga. Dari area bunga, 1/'+d+' ditanami mawar. Berapa bagian kebun untuk mawar?'][op],
    [d+2,d-2,1][op],notes[6],op===2?'(1 × 1) ÷ (2 × '+d+')':d+'/'+2*d+(op?' − ':' + ')+'2/'+2*d,['1/2',['+','−','×'][op],'1/'+d],'',2*d)
  }
  if(t===8){
   const avg=rnd(6,14),diff=rnd(1,3),values=shuffled([avg-4,avg-2,avg,avg+2,avg+4]);
   const extra=avg+6*diff;
   const r=k%2?q('Jika rata-rata enam jenis menjadi '+(avg+diff)+', berapa jumlah donat yang ditambahkan?', 'Milo menambahkan donat sebagai jenis keenam. Rata-rata kini '+(avg+diff)+'. Berapa donat terjual?',extra,notes[8],6+' × '+(avg+diff)+' − '+5*avg,[]):
    q('Tambahkan '+extra+' donat sebagai jenis keenam. Berapa rata-rata baru?', 'Selain lima jenis makanan pada diagram, Milo menjual '+extra+' donat. Berapa rata-rata penjualan per jenis sekarang?',avg+diff,notes[8],'('+5*avg+' + '+extra+') ÷ 6',[]);
   r.visual={kind:'chart',rows:[['Apel',0],['Jeruk',1],['Permen',2],['Stroberi',3],['Mangga',5]],values,view:k%3};return r
  }
  if(t===12){
   const x=c,y=c+pick([1,2,3]),diff=(y-x)*a;
   if(k%2)return q('A ∶ B = 2 ∶ 3, B ∶ C = 2 ∶ 5. Jika A = '+4*a+', berapa C?', 'Rasio buku Ani dan Budi 2 ∶ 3. Rasio buku Budi dan Cici 2 ∶ 5. Ani punya '+4*a+' buku. Berapa buku Cici?',15*a,'Samakan bagian B menjadi 6.','A ∶ B ∶ C = 4 ∶ 6 ∶ 15. Maka '+4*a+' ÷ 4 × 15',['A ∶ B = 2 ∶ 3','B ∶ C = 2 ∶ 5','A = '+4*a]);
   return q('A ∶ B = '+x+' ∶ '+y+'. Selisihnya '+diff+'. Berapa jumlah A dan B?', 'Rasio apel dan jeruk '+x+' ∶ '+y+'. Jeruk lebih banyak '+diff+' buah. Berapa jumlah seluruh buah?',a*(x+y),notes[12],diff+' ÷ ('+y+' − '+x+') × ('+x+' + '+y+')',['Apel '+x+' bagian','Jeruk '+y+' bagian','Selisih '+diff])
  }
  if(t===13){
   const [u,v,f]=[['m²','cm²',10000],['m³','L',1000],['L','cm³',1000],['dm²','cm²',100],['m³','dm³',1000]][k];
   const x=fmt(a,10),scene=k===0||k===3?'Milo memasang ubin seluas ':'Milo mengisi bak sebanyak ';
   return q(x+' '+u+' sama dengan berapa '+v+'?',scene+x+' '+u+'. Berapa '+v+' ukuran itu?',a*f/10,'Satu '+u+' setara dengan '+f+' '+v+'.',x+' × '+f,[x+' '+u,'1 '+u+' = '+f+' '+v],v)
  }
  const price=a*1000,pickPct=pick([10,20,30]),after=price*(100-pickPct)/100;
  if(k%2)return q('Setelah diskon '+pickPct+'%, harga menjadi Rp'+after+'. Berapa harga awal dalam rupiah?', 'Milo membayar Rp'+after+' untuk tas setelah diskon '+pickPct+'%. Berapa harga awalnya?',price,notes[14],after+' × 100 ÷ '+(100-pickPct),['Harga awal ?','Diskon '+pickPct+'%','Rp'+after]);
  return q('Rp'+price+' didiskon '+pickPct+'% lalu 10%. Berapa harga akhir dalam rupiah?', 'Sepatu Milo seharga Rp'+price+' mendapat diskon '+pickPct+'%, lalu diskon tambahan 10%. Berapa rupiah yang dibayar?',after*9/10,notes[14],'Setelah potongan pertama Rp'+after+'. Lalu '+after+' × 90 ÷ 100',['Rp'+price,'−'+pickPct+'%','−10%'])
 }
 function visual(v){return '<div class="ex-steps">'+v.tags.map(x=>'<b>'+x+'</b>').join('')+'</div>'}
 return {notes,pairs,make,visual}
})();
