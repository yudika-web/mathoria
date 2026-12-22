'use strict';
const GeoLab=(()=>{
 const names=['Lingkaran','Jajar genjang','Trapesium','Belah ketupat','Layang-layang','Setengah lingkaran','Cincin','Persegi berlubang','Tabung (silinder)','Kerucut','Bola','Setengah bola','Kapsul','Prisma segitiga','Limas persegi'];
 const formulas=[
  'Jari-jari r menghubungkan pusat dan tepi. Diameter d = 2r. Keliling = 2πr dan luas = πr².',
  'Geser ujung segitiga ke sisi lain untuk membentuk persegi panjang. Luas = alas × tinggi tegak lurus.',
  'Dua salinan membentuk jajar genjang. Luas = (sisi sejajar atas + sisi sejajar bawah) × tinggi ÷ 2.',
  'Keempat sisi sama panjang. Kedua diagonal berpotongan tegak lurus. Luas = d₁ × d₂ ÷ 2.',
  'Dua pasang sisi yang berdekatan sama panjang. Luas = d₁ × d₂ ÷ 2.',
  'Luas = πr² ÷ 2. Keliling mencakup busur dan garis lurus diameter, yaitu πr + 2r.',
  'Kurangi luas lingkaran luar dengan luas lubang. Luas cincin = π × (R² − r²).',
  'Lingkaran menyinggung empat sisi persegi. Sisa luas persegi = (2r)² − πr².',
  'Dua alas lingkaran sejajar dan satu selimut lengkung. Volume = πr²t. Luas permukaan tertutup = 2πr(r + t).',
  'Satu alas lingkaran dan satu puncak. Volume = πr²t ÷ 3. Tinggi tegak berbeda dari garis pelukis.',
  'Semua titik di permukaan sama jauh dari pusat. Luas permukaan = 4πr². Volume = 4πr³ ÷ 3.',
  'Volume = 2πr³ ÷ 3. Luas selimut = 2πr². Jika alas lingkaran ikut dihitung, luas total = 3πr².',
  'Dua ujung setengah bola membentuk satu bola. Volume = πr²t + 4πr³ ÷ 3. Nilai t hanya panjang bagian tabung.',
  'Volume = luas alas segitiga × panjang prisma. Hitung luas alas dengan alas × tinggi segitiga ÷ 2.',
  'Luas alas = sisi × sisi. Volume limas = luas alas × tinggi tegak ÷ 3.'
 ];
 function model(i,n=1){
  const r=7*n,h=[8,9,12].includes(i)?12*n:6*n,a=12*n,b=8*n;
  let dims=['r = '+r];
  if(i===1)dims=['Alas '+a,'Tinggi '+b];
  if(i===2)dims=['Atas '+h,'Bawah '+a,'Tinggi '+b];
  if(i===3||i===4)dims=['d₁ = '+a,'d₂ = '+b];
  if(i===6)dims=['R = '+2*r,'r = '+r];
  if([8,9,12].includes(i))dims.push((i===12?'Tabung ':'Tinggi ')+h);
  if(i===13)dims=['Alas segitiga '+a,'Tinggi segitiga '+b,'Panjang '+h];
  if(i===14)dims=['Sisi alas '+a,'Tinggi '+h];
  return {i,n,dims:dims.map(x=>x+' cm'),kind:'geo'}
 }
 const pi='Gunakan π = 22/7.';
 function task(t,l,k){
  // Preserve the earlier rectilinear shapes in part of each five-question round.
  const sets=t===9?[[0,null,null,null,pick([1,2,3,4])],[0,1,2,null,null],[0,pick([3,4]),5,null,null],[6,7,5,pick([1,2,3,4]),0]]:
   [[8,9,10,null,null],[8,9,null,null,10],[8,9,10,pick([13,14]),null],[8,9,10,11,12]];
  const i=sets[l][k];if(i==null)return null;
  const n=l===3&&[10,12].includes(i)?pick([3,6]):rnd(1,l>1?4:2);
  const v=model(i,n),r=7*n,h=[8,9,12].includes(i)?12*n:6*n,a=12*n,b=8*n,A=22*n*r,P=44*n,name=names[i],sq='cm²',cu='cm³';
  const numeric=(expr,scene,ans,unit,hint,calc,usePi=false)=>{
   if(usePi)expr+=' '+pi;
   const show=x=>x+(unit?' '+unit:'');
   const options=ans<10?choices(ans,show):shuffled([ans,...shuffled([...new Set([ans*2,ans/2,ans*3,ans-n,ans+n,ans+2*n,ans/3].filter(x=>Number.isInteger(x)&&x>0&&x!==ans&&x<1000000))]).slice(0,3)]).map(show);
   return {t,expr,words:scene+' '+expr,answer:show(ans),opts:options,hint,reason:calc+' = '+show(ans)+'.',visual:v}
  };
  if(!l){
   v.dims=[];
   const expr='Apa nama bangun ini?',count=i===0?0:i<8?4:[2,1,0][i-8],prop=i<8?'titik sudut':'sisi datar';
   const alt=numeric('Ada berapa '+prop+' pada gambar?', 'Milo mengamati model.',count,'','Hitung '+prop+' satu per satu.',name+' memiliki jumlah '+prop);
   return {...alt,alt,expr,words:'Milo mengelompokkan model. '+expr,answer:name,opts:shuffled([name,...shuffled(names.slice(i<8?0:8,i<8?5:12).filter(x=>x!==name)).slice(0,3)]),hint:'Perhatikan tepi, sisi dan sudutnya.',reason:name+'. '+formulas[i].split('.')[0]+'.'}
  }
  if(i===0){
   if(l===1)return numeric('Berapa diameternya?', 'Milo mengukur tutup toples.',2*r,'cm','Diameter melalui pusat dan panjangnya dua kali jari-jari.','2 × '+r);
   if(l===2)return numeric('Berapa keliling lingkaran?', 'Milo memasang pita di tepi meja bundar.',P,'cm','Kalikan diameter dengan π.','2 × 22/7 × '+r,true);
   v.dims=['Keliling '+P+' cm'];
   return numeric('Berapa luas lingkarannya?', 'Pagar taman berbentuk lingkaran.',A,sq,'Bagi keliling dengan 2π untuk mencari jari-jari.','r = '+P+' ÷ (2 × 22/7) = '+r+' cm. Luas = 22/7 × '+r+'²',true)
  }
  if(i<5){
   const area=[0,a*b,(a+h)*b/2,a*b/2,a*b/2][i];
   const formula=['',a+' × '+b,'('+a+' + '+h+') × '+b+' ÷ 2',a+' × '+b+' ÷ 2',a+' × '+b+' ÷ 2'][i];
   const copies=l===3?rnd(2,7):1;
   return numeric('Berapa luas '+(copies===1?'':copies+' potongan identik berbentuk ')+name.toLowerCase()+' ini'+(copies>1?' seluruhnya':'')+'?', 'Milo memotong kain untuk hiasan.',area*copies,sq,formulas[i],copies===1?formula:'('+formula+') × '+copies)
  }
  if(i===5)return l===2?numeric('Berapa luas setengah lingkaran?', 'Milo membuat kipas.',A/2,sq,'Hitung luas lingkaran lalu bagi dua.','22/7 × '+r+'² ÷ 2',true):
   numeric('Berapa keliling termasuk sisi lurusnya?', 'Pita mengelilingi bingkai setengah lingkaran.',P/2+2*r,'cm','Tambahkan diameter pada panjang busur setengah lingkaran.','22/7 × '+r+' + '+2*r,true);
  if(i===6)return numeric('Berapa luas cincin yang berwarna?', 'Milo mengecat jalan di sekeliling kolam.',3*A,sq,formulas[i],'22/7 × ('+2*r+'² − '+r+'²)',true);
  if(i===7)return numeric('Berapa luas bagian berwarna jika sisi persegi sama dengan diameter lubang?', 'Milo membuat bingkai persegi berlubang lingkaran.',4*r*r-A,sq,formulas[i],2*r+'² − 22/7 × '+r+'²',true);
  if(l===1){
   v.dims=[];
   const u=['sisi berbentuk lingkaran','titik puncak','rusuk'][i-8];
   return numeric('Ada berapa '+u+' pada '+name.toLowerCase()+'?', 'Milo meneliti bangun ruang.',[2,1,0][i-8],'','Putar bangun untuk melihat sisi lainnya.',formulas[i].split('.')[0]+'. Banyak '+u)
  }
  if(i===8)return l===2?numeric('Berapa volume tabung?', 'Milo mengisi kaleng hingga penuh.',A*h,cu,'Kalikan luas lingkaran alas dengan tinggi.','22/7 × '+r+'² × '+h,true):
   numeric('Berapa luas permukaan tabung tertutup?', 'Milo melapisi kaleng termasuk tutup dan alas.',P*(r+h),sq,formulas[i],'2 × 22/7 × '+r+' × ('+r+' + '+h+')',true);
  if(i===9){
   if(l===3){
    v.dims=['r = '+r+' cm','Volume '+A*h/3+' cm³'];
    return numeric('Berapa tinggi tegak kerucut?', 'Milo membuat cetakan kerucut.',h,'cm','Kalikan volume dengan 3 lalu bagi dengan luas alas.','3 × '+A*h/3+' ÷ (22/7 × '+r+'²)',true)
   }
   return numeric('Berapa volume kerucut?', 'Milo mengisi cetakan dengan pasir.',A*h/3,cu,formulas[i],'22/7 × '+r+'² × '+h+' ÷ 3',true)
  }
  if(i===10)return l===2?numeric('Berapa luas permukaan bola?', 'Milo akan mengecat seluruh bola.',A*4,sq,'Luasnya empat kali luas lingkaran berjari-jari sama.','4 × 22/7 × '+r+'²',true):
   numeric('Berapa volume bola?', 'Milo membuat bola tanah liat.',4*A*r/3,cu,formulas[i],'4 × 22/7 × '+r+'³ ÷ 3',true);
  if(i===11)return numeric('Berapa luas seluruh permukaan termasuk alas datar?', 'Milo membungkus es berbentuk setengah bola.',A*3,sq,formulas[i],'3 × 22/7 × '+r+'²',true);
  if(i===12)return numeric('Berapa volume kapsul dengan dua ujung setengah bola?', 'Milo merancang tangki.',A*h+4*A*r/3,cu,formulas[i],'Luas alas = '+A+' cm². Volume = '+A+' × '+h+' + 4 × '+A+' × '+r+' ÷ 3',true);
  if(i===13)return numeric('Berapa volume prisma segitiga?', 'Milo mengukur ruang di dalam tenda.',a*b*h/2,cu,formulas[i],a+' × '+b+' ÷ 2 × '+h);
  return numeric('Berapa volume limas persegi?', 'Milo membuat miniatur piramida.',a*a*h/3,cu,formulas[i],a+'² × '+h+' ÷ 3')
 }
 function visual(v){
  const space=v.i>=8;
  return `<div class="s-visual ex-geo" data-model="${encodeURIComponent(JSON.stringify(v))}">
  <div class="s-size">${v.dims.map(x=>'<b>'+x+'</b>').join('')}</div>
  <canvas width="840" height="440" aria-label="${space?'Bangun ruang yang dapat diputar':'Bangun datar'}. ${v.dims.join(', ')}"></canvas>
  <div class="s-controls">${space?'<button data-turn="-1" aria-label="Putar ke kiri">↶</button><button data-turn="1" aria-label="Putar ke kanan">↷</button>':''}
  <button data-guide aria-pressed="false">Garis bantu</button>${space?'<button data-turn="0">Atur ulang</button>':''}</div>
  <small>${space?'Geser model untuk memutarnya.':'Aktifkan garis bantu untuk melihat ukuran acuan.'}</small></div>`
 }
 // Use the quiz models for the basic shapes. The other entries retain their
 // geometry IDs so that saved exercises and the challenge generators stay independent.
 function catalog(t){
  const flat=t===9;
  const basic=flat?Study.flats:Study.solids.slice(0,2);
  const more=flat?[0,1,2,3,4,5,6,7]:[13,14,8,9,10,11,12];
  return [...basic.map((name,shape)=>({name,shape})),...more.map(i=>({name:names[i],i}))]
 }
 function basicDemo(t,shape){
  const space=t===10;
  const [a,b,h,fact,example]=(space?[
   [4,4,4,'Kubus memiliki 6 sisi persegi yang sama besar, 12 rusuk sama panjang, dan 8 titik sudut. Volume = rusuk³. Luas permukaan = 6 × rusuk².',
    'Volume = 4 × 4 × 4 = 64 cm³. Luas permukaan = 6 × 4² = 96 cm².'],
   [8,5,3,'Balok memiliki 6 sisi, 12 rusuk, dan 8 titik sudut. Sisi yang berhadapan sama besar. Volume = panjang × lebar × tinggi.',
    'Volume = 8 × 5 × 3 = 120 cm³. Luas permukaan = 2 × (8 × 5 + 8 × 3 + 5 × 3) = 158 cm².']
  ]:[
   [5,5,0,'Persegi memiliki 4 sisi sama panjang dan 4 sudut siku-siku. Luas = sisi × sisi. Keliling = 4 × sisi.',
    'Luas = 5 × 5 = 25 cm². Keliling = 4 × 5 = 20 cm.'],
   [8,5,0,'Persegi panjang memiliki 4 sudut siku-siku. Sisi yang berhadapan sama panjang. Luas = panjang × lebar. Keliling = 2 × (panjang + lebar).',
    'Luas = 8 × 5 = 40 cm². Keliling = 2 × (8 + 5) = 26 cm.'],
   [8,6,0,'Segitiga memiliki 3 sisi dan 3 titik sudut. Pada segitiga siku-siku ini, alas dan tinggi saling tegak lurus. Luas = alas × tinggi ÷ 2.',
    'Luas = 8 × 6 ÷ 2 = 24 cm². Nyalakan petak untuk melihat separuh persegi panjang.'],
   [4,4,0,'Segi lima memiliki 5 sisi dan 5 titik sudut. Pada segi lima beraturan, semua sisi sama panjang dan semua sudut sama besar.',
    'Setiap sisi panjangnya 4 cm. Keliling = 5 × 4 = 20 cm.'],
   [4,4,0,'Segi enam memiliki 6 sisi dan 6 titik sudut. Pada segi enam beraturan, semua sisi sama panjang dan semua sudut sama besar.',
    'Setiap sisi panjangnya 4 cm. Keliling = 6 × 4 = 24 cm.']
  ])[shape];
  const v={kind:space?'space':'plane',shape,a,b,h,measure:space||shape<3};
  return Study.visual({t,visual:v})+`<p>${fact}</p><p class="ex-calc">${example}</p>`
 }
 function showShape(t,entry){
  return entry.i==null?basicDemo(t,entry.shape):demo(entry.i)
 }
 function lab(t,l){
  const list=catalog(t),sel=(t===9?[0,1,5,11]:[0,1,4,8])[l];
  return `<section class="ex-lab" data-topic="${t}">
   <div class="ex-heading"><label for="ex-shape">Jelajahi bentuk</label><small aria-live="polite">${sel+1} dari ${list.length}</small></div>
   <div class="ex-nav">
    <button type="button" aria-label="Bentuk sebelumnya" onclick="GeoLab.step(this,-1)">‹</button>
    <select id="ex-shape" onchange="GeoLab.change(this)" aria-label="Pilih bangun">${list.map(({name},i)=>`<option value="${i}" ${i===sel?'selected':''}>${name}</option>`).join('')}</select>
    <button type="button" aria-label="Bentuk berikutnya" onclick="GeoLab.step(this,1)">›</button>
   </div><div class="ex-preview">${showShape(t,list[sel])}</div></section>`
 }
 function change(el){
  const box=el.closest('.ex-lab'),t=+box.dataset.topic,list=catalog(t);
  box.querySelector('.ex-heading small').textContent=(el.selectedIndex+1)+' dari '+list.length;
  box.querySelector('.ex-preview').innerHTML=showShape(t,list[el.selectedIndex]);
  Study.mount()
 }
 function step(el,delta){
  const select=el.closest('.ex-nav').querySelector('select');
  select.selectedIndex=(select.selectedIndex+delta+select.length)%select.length;
  change(select)
 }

 function demo(i){
  const n=[10,11,12].includes(i)?3:1;
  const example=[
   'Luas = 22/7 × 7² = 154 cm². Keliling = 2 × 22/7 × 7 = 44 cm.',
   'Luas = 12 × 8 = 96 cm².',
   'Luas = (6 + 12) × 8 ÷ 2 = 72 cm².',
   'Luas = 12 × 8 ÷ 2 = 48 cm².',
   'Luas = 12 × 8 ÷ 2 = 48 cm².',
   'Luas = 154 ÷ 2 = 77 cm². Keliling = 22 + 14 = 36 cm.',
   'Luas = 22/7 × (14² − 7²) = 462 cm².',
   'Luas tersisa = 14² − 154 = 42 cm².',
   'Luas alas = 154 cm². Volume = 154 × 12 = 1.848 cm³.',
   'Volume = 154 × 12 ÷ 3 = 616 cm³. Kerucut ini memuat sepertiga isi tabung dengan alas dan tinggi yang sama.',
   'Volume = 4 × 22/7 × 21³ ÷ 3 = 38.808 cm³.',
   'Luas total = 3 × 22/7 × 21² = 4.158 cm².',
   'Volume tabung = 1.386 × 36 = 49.896 cm³. Kedua ujung menambah 38.808 cm³. Totalnya 88.704 cm³.',
   'Luas alas = 12 × 8 ÷ 2 = 48 cm². Volume = 48 × 6 = 288 cm³.',
   'Volume = 12² × 6 ÷ 3 = 288 cm³.'
  ];
  const circle=i===0||i>=5&&i<=12;
  return visual(model(i,n))+'<p>'+formulas[i]+'</p><p class="ex-calc">'+example[i]+'</p><small>'+(circle?'Contoh ini menggunakan π = 22/7. Huruf r dan R menyatakan jari-jari. ':'')+(i===3||i===4?'d₁ dan d₂ adalah panjang diagonal.':i===1||i===2||[8,9,12,13,14].includes(i)?'Huruf t menyatakan tinggi.':'')+'</small>'
 }

 function bind(box,v){
  const canvas=box.querySelector('canvas'),c=canvas.getContext('2d'),i=v.i;
  let marks=false,yaw=-.53,pitch=-.38,drag;
  c.scale(2,2);c.lineJoin=c.lineCap='round';
  function line(pts,fill,stroke='#312966',width=2){
   c.beginPath();pts.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function guide(a,b,label,dx=0,dy=0){
   c.setLineDash([5,4]);line([a,b],null,'#382356',2.3);c.setLineDash([]);
   for(let p of [a,b]){c.beginPath();c.arc(p[0],p[1],4,0,7);c.fillStyle='#ffcf43';c.fill();c.stroke()}
   if(!label)return;
   const x=(a[0]+b[0])/2+dx,y=(a[1]+b[1])/2+dy;
   c.font='900 17px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeStyle='#fff';c.strokeText(label,x,y);c.fillStyle='#291749';c.fillText(label,x,y)
  }
  function flat(){
   const grad=c.createLinearGradient(120,8,270,209);grad.addColorStop(0,'#72e9fd');grad.addColorStop(.55,'#448af3');grad.addColorStop(1,'#7952e4');
   const points=[null,[[149,38],[365,38],[271,182],[55,182]],[[156,38],[264,38],[318,182],[102,182]],[[90,110],[210,30],[330,110],[210,190]],[[90,110],[210,65],[330,110],[210,145]]];
   if(i===4)points[4]=[[72,110],[164,18],[348,110],[164,202]];
   if(points[i]){
    const p=points[i];line(p,grad);
    if(!marks)return;
    if(i<3){guide(p[0],[p[0][0],182],'t',-13);guide(p[3],p[2],'alas',0,14);if(i===2)guide(p[0],p[1],'atas',0,-14)}
    else{guide(p[0],p[2],'d₁',42,-13);guide(p[1],p[3],'d₂',-14,-40)}
    return
   }
   const semi=i===5,y=semi?161:110,r=semi?129:90;
   c.beginPath();if(i===7)c.rect(120,20,180,180);else c.arc(210,y,r,Math.PI,semi?2*Math.PI:3*Math.PI);
   c.closePath();
   if(i===6||i===7){const u=i===6?45:r;c.moveTo(210+u,y);c.arc(210,y,u,0,2*Math.PI)}
   c.fillStyle=grad;c.fill('evenodd');c.strokeStyle='#312966';c.lineWidth=2.5;c.stroke();
   if(marks){
    guide([210,y],[210+r,y],i===6?'R':'r',0,-14);
    if(i===6)guide([210,y],[210,y-45],'r',-12);
    else guide([210-r,y],[210+r,y],'diameter',0,18)
   }
  }
  function solid(){
   const pts=[],faces=[],rings=[],cap=i===12?6:0;
   const add=(x,y,z)=>pts.push([x,y,z])-1;
   const R=7,T=6,poly=i>12;
   if(poly){
    for(let z of [-3,3]){add(-6,4,z);add(6,4,z);add(0,-4,z)}
    if(i===13)faces.push([0,1,2],[3,4,5],[0,1,4,3],[1,2,5,4],[0,2,5,3]);
    else{
     pts.length=0;
     for(let [x,z] of [[-6,-6],[6,-6],[6,6],[-6,6]])add(x,3,z);
     add(0,-3,0);faces.push([0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4])
    }
   }else{
    const ring=(r,y)=>{
     const ids=Array.from({length:56},(_,k)=>{const a=k*Math.PI/28;return add(r*Math.cos(a),y,r*Math.sin(a))});
     const last=rings.at(-1);if(last)ids.forEach((p,j)=>{const k=(j+1)%56;faces.push([last[j],last[k],ids[k],p])});
     rings.push(ids)
    };
    if(i===8||i===9){ring(i===8?R:0,-T);ring(R,T)}
    else{
     for(let k=-12;k<=(i===11?0:12);k++){
      const theta=k*Math.PI/24;
      ring(R*Math.cos(theta),R*Math.sin(theta)+(k<=0?-cap:cap)+(i===11?3.5:0));
      if(!k&&cap)ring(R,cap)
     }
    }
    if(i===8)faces.push(rings[0]);
    if([8,9,11].includes(i))faces.push(rings.at(-1))
   }
   const sc=96/Math.max(...pts.map(p=>Math.hypot(...p)));
   function project([x,y,z]){
    const u=x*Math.cos(yaw)+z*Math.sin(yaw),w=z*Math.cos(yaw)-x*Math.sin(yaw);
    return [210+sc*u,108+sc*(y*Math.cos(pitch)-w*Math.sin(pitch)),w*Math.cos(pitch)+y*Math.sin(pitch)]
   }
   const p=pts.map(project);
   c.beginPath();c.ellipse(210,206,80,8,0,0,7);c.fillStyle='#29226820';c.fill();
   const layers=faces.map((f,j)=>{
    let x=0,y=0,z=0;
    for(let id of f){x+=p[id][0];y+=p[id][1];z+=p[id][2]}
    return {j,f,x:(x/f.length-210)/96,y:(y/f.length-108)/96,z:z/f.length}
   }).sort((a,b)=>a.z-b.z);
   for(const {j,f,x,y,z} of layers){
    const top=f.length>10;
    const light=Math.round(53+z*sc/7-x*15-y*15+Math.max(0,1-4*((x+.32)**2+(y+.42)**2))*17);
    const color=poly?['#50cecc','#a278ff','#67afff','#4773ce','#7462ed'][j]:top?'#91e7fb':`hsl(${[202,262,338,184,226][i-8]} 83% ${Math.min(91,light)}%)`;
    line(f.map(id=>p[id]),color,poly||top?'#32296d':color,poly||top?2:1.2)
   }
   if(!marks)return;
   if(poly){
    if(i===14){guide(p[4],project([0,3,0]),'t',13);guide(p[2],p[3],'s',0,12)}
    else{guide(p[3],p[4],'alas',0,10);guide(p[5],project([0,4,3]),'t',14);guide(p[1],p[4],'panjang',20)}
   }else{
    const y=i===10?0:i===11?3.5:T,center=project([0,y,0]);
    guide(center,project([7,y,0]),'r',0,13);
    if([8,9,12].includes(i))guide(center,project([0,-T,0]),'t',-12);
    if([10,11,12].includes(i)){
     const row=rings[i===12?13:12];c.setLineDash([4,4]);line([...row,row[0]].map(id=>p[id]),null);c.setLineDash([])
    }
   }
  }
  function draw(){c.clearRect(0,0,420,220);if(i<8)flat();else solid()}
  box.querySelector('[data-guide]').onclick=e=>{marks=!marks;e.currentTarget.setAttribute('aria-pressed',marks);draw()};
  if(i>=8){
   box.querySelectorAll('[data-turn]').forEach(el=>el.onclick=()=>{
    const dir=+el.dataset.turn;
    if(!dir){yaw=-.53;pitch=-.38}else{yaw+=dir*.52;pitch+=dir*.27}draw()
   });
   canvas.style.touchAction='none';canvas.style.cursor='grab';
   canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[yaw,pitch,e.clientX,e.clientY]};
   canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null;
   canvas.onpointermove=e=>{if(drag){yaw=drag[0]+(e.clientX-drag[2])*.017;pitch=drag[1]-(e.clientY-drag[3])*.017;draw()}}
  }
  draw()
 }
 return {task,bind,visual,lab,change,step}
})();
