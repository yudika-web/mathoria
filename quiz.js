'use strict';
const Quiz=(()=>{
 const labels={mix:'Kuis Bervariasi',pad:'Isian Angka',match:'Menjodohkan',scale:'Geser Skala',ops:'Pilih Operasi',order:'Urutkan Nilai',choice:'Pilihan Ganda'};
 const picker=()=>`<label class="q-select">Bentuk kuis<select name="format">${Object.entries(labels).map(([k,title])=>`<option value="${k}">${title}</option>`).join('')}</select></label>`;
 // Exact rational comparisons allow 0,50, 1/2, and 2/4 to mean the same thing.
 function parse(raw){
  const s=raw.trim().replace('.',',');
  if(!/^\d{1,6}([,/]\d{1,6})?$/.test(s))return null;
  if(s.includes('/')){
   let [n,d]=s.split('/').map(Number);return d?[n,d]:null
  }
  return [+s.replace(',',''),10**(s.split(',')[1]?.length||0)]
 }
 const equal=(a,b)=>!!a&&!!b&&a[0]*b[1]===b[0]*a[1];
 const bare=s=>s.split(' ')[0];
 function convert(q,story,i){
  if(parse(bare(q.answer)))return;
  if(q.alt){Object.assign(q,q.alt);q.prompt=story?q.words:q.expr;return}
  const v=q.visual;
  let n,hint,expr,words,reason;
  if(q.t===8){
   const j=i%v.rows.length,food=v.rows[j][0].toLowerCase();
   n=v.values[j];expr='Berapa banyak '+food+' yang terjual?';words='Milo mencatat penjualan kantin. '+expr;
   hint='Cari nama makanan dan baca jumlahnya.';reason='Jumlah '+food+' yang terjual adalah '+n+'.'
  }else{
   const flat=q.t===9,k=flat?v.shape%2:[2,1,0,2][v.shape];
   const prop=(flat?['sisi','titik sudut']:['sisi','rusuk','titik sudut'])[k];
   n=flat?[4,4,3,5,6][v.shape]:[[6,12,8],[6,12,8],[5,9,6],[5,8,5]][v.shape][k];
   expr='Berapa banyak '+prop+' pada bangun ini?';
   words='Milo memberi satu tanda pada setiap '+prop+' bangun ini. Berapa tanda yang ia buat?';
   hint=flat?'Ikuti tepi bangun dari satu sudut sampai kembali ke titik awal.':'Putar model dan hitung setiap '+prop+' satu kali.';
   reason=q.answer+' memiliki '+n+' '+prop+'.'
  }
  Object.assign(q,{expr,words,prompt:story?words:expr,reason,hint,answer:String(n),opts:choices(n,String)})
 }
 function lattice(q,l){
  const [n,d]=parse(bare(q.answer));
  const parts=[...(q.pic||'').matchAll(/class="parts" style="--cols:(\d+)"/g)].map(m=>+m[1]);
  const den=q.den||(q.t===4?(l===2?100:10):q.t===6?Math.max(d,...parts):1);
  const stride=q.stride||1;
  const at=n*den/(d*stride),unit=q.answer.slice(bare(q.answer).length);
  const show=x=>(q.t===6?frac(x,den):fmt(x*stride,den));
  return {at,den,unit,show}
 }
 function scale(q,l){
  let {at,den,unit,show}=lattice(q,l);
  const span=q.t===6?den:at>40?20:10;
  const start=q.t===6?0:Math.max(0,at-rnd(2,span-2));
  const ticks=Array.from({length:span+1},(_,i)=>show(i+start));
  return {ticks,unit,step:show(1),index:at===start?span:0,goal:at-start,touched:false}
 }
 function operation(q,l,story){
  const {at,unit,show,den}=lattice(q,l);
  const inverse=l<3&&!story&&q.t<=6&&!q.expr.includes('?');
  const items=[];
  function add(text,n){
   if(!items.some(x=>x.text===text))items.push({text,result:show(n),ok:n===at})
  }
  if(inverse)add(q.expr,at);
  function build(x){
   const a=rnd(1,Math.max(2,Math.min(x,12))),part=Math.min(a,Math.floor(x/2));
   const ops=[show(x+a)+' − '+show(a),show(x-part)+' + '+show(part)];
   if(q.t===2||q.t===3||q.t===5){
    const factors=Array.from({length:11},(_,i)=>i+2).filter(f=>x%f===0&&x/f>1);
    if(factors.length){let f=pick(factors);ops.unshift(f+' × '+x/f)}
    if(x<=48)ops.push((2*x)+' ÷ 2')
   }
   if(q.t===6&&den>1)ops.push((x+1)+'/'+den+' − 1/'+den);
   return pick(ops)
  }
  for(let j=0;j<10&&items.length<2;j++)add(build(at),at);
  for(let offset=1;items.length<2;offset++)add(show(at+offset)+' − '+show(offset),at);
  const wrong=shuffled([at+1,at+2,at+3,at-1,at-2].filter(x=>x>=0));
  for(let x of wrong){add(build(x),x);if(items.length===4)break}
  return {items:shuffled(items),inverse,unit,selected:[]}
 }
 function pairs(q,l,story){
  const rows=[],v=q.visual;
  const add=(left,right)=>{
   if(!rows.some(r=>r.left===left||r.right===String(right)))rows.push({left,right:String(right)})
  };
  const direct=l<3&&!story&&q.t<7&&!q.expr.includes('?');
  const first=direct?q.expr:'Jawaban soal';
  add(first,q.answer);
  if((l===3||q.t===15)&&Challenge.pairs[q.t]){
   Challenge.pairs[q.t].forEach(row=>add(...row))
  }else if(q.t<7){
   for(let i=0;i<30&&rows.length<3;i++){
    const extra=makeQuestion(q.t,l);
    if(q.t===6&&!l){
     const [a,b]=parse(extra.answer);add(2*a+'/'+(2*b),extra.answer)
    }else add(extra.expr,extra.answer)
   }
  }else if(q.t>=12){
   Proportion.pairs(q,add)
  }else if(q.t===8){
   if(parse(q.answer)){
    v.rows.forEach(([name],i)=>{if(!v.missing||i)add(name+' terjual',v.values[i])})
   }else v.rows.forEach(([name],i)=>add('Terjual '+v.values[i],name))
  }else if(!parse(bare(q.answer))){
   const facts=q.t===9?[['3 sisi','Segitiga'],['5 sisi','Segi lima'],['6 sisi','Segi enam']]:
    [['6 sisi persegi sama besar','Kubus'],['2 alas segitiga','Prisma segitiga'],['Alas persegi dan 1 puncak','Limas segi empat']];
   facts.forEach(row=>add(...row))
  }else{
   const unit=q.answer.slice(bare(q.answer).length);
   if(unit===' cm²')for(let x of [2,3,4])add('Luas persegi '+x+' cm',x*x+unit);
   else if(unit===' cm³')for(let x of [2,3,4])add('Volume kubus '+x+' cm',x**3+unit);
   else if(unit===' cm')for(let x of [2,3,4])add('Keliling persegi '+x+' cm',4*x+unit);
   else if(unit===' manik')for(let x of [2,3,4])add(x+' pasang manik',2*x+unit);
   else (q.t===9?[['Sisi segitiga',3],['Sisi persegi',4],['Sisi segi enam',6]]:[['Rusuk kubus',12],['Titik sudut balok',8],['Sisi limas segi empat',5]]).forEach(row=>add(...row))
  }
  for(let i=1;rows.length<3;i++)add(i+' + '+i,2*i);
  const items=shuffled(rows.slice(0,3)),right=shuffled(items.map(r=>r.right));
  if(items.every((r,i)=>r.right===right[i]))right.push(right.shift());
  return {items,right,direct,links:[-1,-1,-1],active:-1}
 }
 function ordering(q){
  const values=shuffled(q.opts);
  const value=s=>{const [n,d]=parse(bare(s));return n/d};
  const goal=[0,1,2,3].sort((a,b)=>value(values[a])-value(values[b]));
  return {values,goal,selected:[]}
 }
 function prepare(list,l,story,format){
  const mixed=!labels[format]||format==='mix';
  const modes=mixed?shuffled(['pad','match','scale','ops',pick(['choice','order'])]):list.map(()=>format);
  // Prefer name questions for activities that can use them unchanged.
  for(let i=0;i<5;i++){
   if(parse(bare(list[i].answer))||['match','choice'].includes(modes[i]))continue;
   const j=modes.findIndex((mode,k)=>['match','choice'].includes(mode)&&parse(bare(list[k].answer)));
   if(j>=0)[list[i],list[j]]=[list[j],list[i]]
  }
  list.forEach((q,i)=>{
   const mode=modes[i];
   if(!['match','choice'].includes(mode))convert(q,story,i);
   const make={scale,match:pairs,ops:operation,order:ordering};
   const task=make[mode]?.(q,l,story)||{};
   q.task={...task,mode};
   if(mode==='match')q.solution=task.items.map(r=>r.left+' → '+r.right).join(' · ');
   if(mode==='ops')q.solution=task.items.filter(x=>x.ok).map(x=>x.text+' = '+x.result).join(' · ');
   if(mode==='order')q.solution=task.goal.map(i=>task.values[i]).join(' < ');
  });
  return list
 }
 function correct(q,input){
  const a=q.task;
  switch(a.mode){
   case 'pad':return equal(parse(input),parse(bare(q.answer)));
   case 'scale':return a.index===a.goal;
   case 'match':return a.items.every((r,i)=>r.right===a.right[a.links[i]]);
   case 'ops':return a.items.every((r,i)=>r.ok===a.selected.includes(i));
   case 'order':return a.goal.every((id,i)=>a.selected[i]===id);
   case 'choice':return input===q.answer
  }
 }
 function title(q,story){
  const a=q.task;
  if(a.inverse)return `<h2 class="word">Dua operasi mana yang hasilnya ${display(q.answer)}?</h2>`;
  if(a.direct)return '<h2 class="word">Pasangkan setiap operasi dengan hasilnya.</h2>';
  return `<h2 class="${story||q.expr.includes('?')?'word':''}">${story?q.prompt:display(q.expr)+(q.expr.includes('?')?'':' = ?')}</h2>${Study.visual(q)}`
 }
 function guide(q,story){
  if(q.task.direct)return 'Hitung satu kartu setiap kali. Setiap hasil hanya dipakai sekali.';
  if(q.task.inverse)return 'Hitung setiap operasi, lalu pilih dua yang hasilnya sama dengan '+q.answer+'.';
  return (story&&!q.expr.includes('?')?q.expr+' = ? · ':'')+q.hint
 }
 function hint(q){
  if(q.task.mode==='match')return 'Periksa kembali tiap pasangan. Ketuk kartu kiri, lalu pilih hasil yang baru.';
  if(q.task.mode==='order')return 'Cek posisi hasil soal dan urutkan dari yang terkecil.';
  return guide(q,false)
 }
 function worksheet(q){
  const a=q.task;
  if(a.mode==='choice')return `<div class="answers ${q.opts.some(x=>x.length>9)?'s-long':''}">${q.opts.map((x,i)=>`<button data-opt="${i}" onclick="answer(${i})" aria-label="${x}">${display(x)}</button>`).join('')}</div>`;
  let ui='',help='';
  if(a.mode==='pad'){
   const unit=q.answer.slice(bare(q.answer).length),frac=q.t===6;
   const special=frac?'/':q.t===4||q.t===13?',':null;
   const keys=['7','8','9','⌫','4','5','6','C','1','2','3',special,'0'];
   help=frac?'Ketik pecahan dengan tanda / atau ketik bilangan bulat.':'Masukkan jawabanmu.';
   ui=`<div class="q-calculator"><div class="q-screen"><input id="qEntry" aria-label="Jawaban angka" inputmode="none" maxlength="13" autocomplete="off" placeholder="?" oninput="Quiz.changed()" onkeydown="if(event.key==='Enter'){event.preventDefault();Quiz.check()}">${unit}</div>
    <div class="q-keys">${keys.map(k=>k?`<button type="button" class="${k==='0'?'q-zero':isNaN(+k)?'q-special':''}" aria-label="${k==='⌫'?'Hapus satu angka':k==='C'?'Kosongkan':k==='/'?'Per':k===','?'Koma':k}" onclick="Quiz.key('${k}')">${k}</button>`:'').join('')}</div></div>`
  }else if(a.mode==='scale'){
   const end=a.ticks.length-1;
   help='Geser penanda atau ketuk − dan +. Satu langkah bernilai '+a.step+a.unit+'.';
   ui=`<div class="q-ruler"><div class="q-adjust"><button aria-label="Kurangi satu langkah" onclick="Quiz.nudge(-1)">−</button><output for="qRange" id="qValue"></output><button aria-label="Tambah satu langkah" onclick="Quiz.nudge(1)">+</button></div>
   <input id="qRange" aria-label="Skala jawaban" type="range" min="0" max="${end}" value="${a.index}" step="1" oninput="Quiz.slide(this)" onclick="Quiz.slide(this)">
   <div class="q-ticks">${a.ticks.map((v,i)=>`<span style="left:${100*i/end}%">${i===0||i===end||i===Math.floor(end/2)?v:''}</span>`).join('')}</div></div>`
  }else if(a.mode==='match'){
   help='Ketuk satu kartu kiri, lalu pasangannya di kanan. Warna dan huruf yang sama menandai pasangan.';
   ui=`<div class="q-pairs"><canvas id="qLines" aria-hidden="true"></canvas>${a.items.map((r,i)=>`<button data-left="${i}" onclick="Quiz.pair(0,${i})">${display(r.left)}</button>
    <button data-right="${i}" onclick="Quiz.pair(1,${i})">${display(a.right[i])}</button>`).join('')}</div>`
  }else if(a.mode==='ops'){
   help=q.t>=12?'Pilih dua operasi yang menghasilkan angka jawaban, tanpa satuannya.':a.inverse?'Pilih dua kartu. Ketuk lagi untuk membatalkan.':'Pilih dua operasi yang hasilnya sama dengan jawaban soal di atas.';
   ui=`<div class="q-multi">${a.items.map((r,i)=>`<button data-pick="${i}" onclick="Quiz.pickCard(${i})">${display(r.text)}</button>`).join('')}</div>`
  }else{
   help='Urutkan dari kecil ke besar. Kartu ? mewakili jawaban soal di atas. Ketuk lagi untuk melepas.';
   ui=`<div class="q-sort">${a.values.map((x,i)=>`<button data-pick="${i}" onclick="Quiz.pickCard(${i})">${x===q.answer?'?':display(x)}</button>`).join('')}</div>`
  }
  return `<div class="q-board q-${a.mode}"><p>${help}</p>${ui}
   <div id="qMessage" role="status"></div>
   <button class="primary" id="qCheck" onclick="Quiz.check()">${icon('check',18)} Periksa Jawaban</button></div>`
 }

 const active=()=>session&&!session.done&&!session.resolved?session.q?.task:null;
 function currentInput(a){
  if(a.mode==='pad')return $('#qEntry').value.trim();
  if(a.mode==='scale')return String(a.index);
  if(a.mode==='match')return a.links.join(',');
  return (a.mode==='ops'?[...a.selected].sort():a.selected).join(',')
 }
 let watcher;
 function connect(){
  const board=document.querySelector('.q-pairs');
  if(!board)return;
  const canvas=board.querySelector('canvas'),area=board.getBoundingClientRect();
  if(!area.width)return;
  canvas.width=Math.round(area.width*2);canvas.height=Math.round(area.height*2);
  const c=canvas.getContext('2d');c.scale(2,2);c.lineCap='round';
  for(const card of board.querySelectorAll('[data-left]')){
   const tag=card.dataset.tag;
   if(!tag)continue;
   const dst=board.querySelector('[data-right][data-tag="'+tag+'"]');
   if(!dst)continue;
   const a=card.getBoundingClientRect(),b=dst.getBoundingClientRect();
   const x=a.right-area.left,y=a.top+a.height/2-area.top,u=b.left-area.left,v=b.top+b.height/2-area.top;
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo((x+u)/2,y,(x+u)/2,v,u,v);
   c.strokeStyle='white';c.lineWidth=7;c.stroke();
   c.strokeStyle=getComputedStyle(card).getPropertyValue('--pair').trim();c.lineWidth=3.5;c.stroke()
  }
 }
 function bind(){
  watcher?.disconnect();
  changed();
  if(active()?.mode==='match'&&typeof ResizeObserver!=='undefined'){
   watcher=new ResizeObserver(connect);watcher.observe($('.q-pairs'))
  }
 }
 function changed(){
  const a=active();if(!a||a.mode==='choice')return;
  let msg='',ok=false;
  if(a.mode==='pad'){
   const str=currentInput(a),r=parse(str);
   ok=!!r;
   if(str&&!ok)msg=/\/0+$/.test(str)?'Penyebut tidak boleh nol.':str.endsWith('/')?'Ketik penyebutnya.':'Lengkapi angkanya.'
  }else if(a.mode==='scale'){
   const label=a.ticks[a.index]+a.unit;
   $('#qValue').textContent=label;
   const slider=$('#qRange');slider.value=a.index;
   slider.style.setProperty('--progress',100*a.index/(a.ticks.length-1)+'%');
   slider.setAttribute('aria-valuetext',label);
   ok=a.touched
  }else if(a.mode==='match'){
   const tag=(el,k,selected)=>{
    el.dataset.tag=k<0?'':'ABC'[k];
    el.setAttribute('aria-pressed',String(selected));
    el.setAttribute('aria-label',el.textContent+(k>=0?' · pasangan '+'ABC'[k]:''))
   };
   a.links.forEach((j,i)=>{
    const left=$('[data-left="'+i+'"]'),right=$('[data-right="'+i+'"]');
    tag(left,j<0?-1:i,a.active===i);tag(right,a.links.indexOf(i),false)
   });
   connect();
   msg=a.active>=0?'Sekarang pilih kartu kanan.':a.links.filter(j=>j>=0).length+' dari 3 pasangan';
   ok=a.active<0&&!a.links.includes(-1)
  }else{
   const limit=a.mode==='ops'?2:4;
   document.querySelectorAll('[data-pick]').forEach(el=>{
    const k=a.selected.indexOf(+el.dataset.pick);
    el.setAttribute('aria-pressed',String(k>=0));
    el.dataset.tag=k<0?'':a.mode==='ops'?'✓':String(k+1)
   });
   ok=a.selected.length===limit;
   msg=a.mode==='ops'?a.selected.length+' dari 2 dipilih':a.selected.map(i=>a.values[i]===session.q.answer?'?':a.values[i]).join(' < ')
  }
  if(ok&&session.tried.includes(currentInput(a))){ok=false;msg='Ubah jawaban sebelum mencoba lagi.'}
  $('#qMessage').textContent=msg;
  $('#qCheck').disabled=!ok
 }
 function key(k){
  if(active()?.mode!=='pad')return;
  const input=$('#qEntry');
  if(k==='C')input.value='';
  else{
   const start=input.selectionStart,end=input.selectionEnd;
   input.setRangeText(k==='⌫'?'':k,k==='⌫'&&start===end?Math.max(0,start-1):start,end,'end')
  }
  input.focus({preventScroll:true});changed()
 }
 function slide(el){
  const a=active();if(a?.mode!=='scale')return;
  a.index=Number(el.value);a.touched=true;changed()
 }
 function nudge(d){
  const a=active();if(a?.mode!=='scale')return;
  a.index=Math.max(0,Math.min(a.ticks.length-1,a.index+d));a.touched=true;changed()
 }
 function pair(side,i){
  const a=active();if(a?.mode!=='match')return;
  if(side===0)a.active=a.active===i?-1:i;
  else if(a.active>=0){
   const old=a.links.indexOf(i);
   if(old>=0)a.links[old]=-1;
   a.links[a.active]=i;a.active=-1
  }else{
   const old=a.links.indexOf(i);
   if(old>=0)a.links[old]=-1;
   else{$('#qMessage').textContent='Pilih kartu kiri terlebih dahulu.';return}
  }
  changed()
 }
 function pickCard(i){
  const a=active();if(!a?.selected)return;
  const k=a.selected.indexOf(i);
  if(k>=0)a.selected.splice(k,1);
  else if(a.mode==='ops'&&a.selected.length===2){$('#qMessage').textContent='Lepas satu kartu dahulu.';return}
  else a.selected.push(i);
  changed()
 }
 function check(){
  const a=active();if(!a||a.mode==='choice')return;
  changed();if($('#qCheck').disabled)return;
  const token=currentInput(a);
  grade(correct(session.q,token),token)
 }
 function finish(q){
  document.querySelectorAll('.q-board input,.q-board button').forEach(el=>el.disabled=true);
  if(q.task.mode!=='choice')$('#qCheck').hidden=true;
  document.querySelectorAll('[data-pick]').forEach(el=>{
   if(q.task.mode==='ops')el.classList.add(q.task.items[+el.dataset.pick].ok?'good':'q-dim')
  })
 }
 function solution(q){
  const extra=q.solution?`<div class="q-solution">${q.solution.replaceAll(' < ',' &lt; ')}</div>`:'';
  if(q.task.inverse||q.task.direct)return extra;
  return `<div>${q.reason}</div>${extra}`
 }
 function review(q){
  const summary=q.task.inverse?'Pilih dua operasi dengan hasil '+q.answer:q.task.direct?'Pasangkan '+q.task.items.map(x=>x.left).join(', '):q.prompt;
  return `<details><summary>${labels[q.task.mode]} · ${summary}</summary>${q.task.inverse||q.task.direct?'':Study.visual(q)+'<b>Jawaban · '+q.answer+'</b>'}${solution(q)}</details>`
 }
 return {labels,picker,prepare,title,guide,hint,worksheet,bind,changed,key,slide,nudge,pair,pickCard,check,finish,solution,review,correct,parse}
})();
