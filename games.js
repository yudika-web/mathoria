'use strict';
const vehicle=`<svg viewBox="0 0 106 70" width="100" aria-hidden="true">
<rect x="6" y="39" width="94" height="30" rx="15" fill="#26384a"/>
${seq(4,i=>`<circle cx="${21+i*21}" cy="54" r="9" fill="#8893a4"/><circle cx="${21+i*21}" cy="54" r="4" fill="#414960"/>`)}
<path d="M7 46l6-17h78l8 17Z" fill="#569e35" stroke="#325c35" stroke-width="3"/>
<rect x="24" y="9" width="58" height="28" rx="12" fill="#84cb43" stroke="#325c35" stroke-width="3"/><path d="M29 16h40" stroke="#ceff78" stroke-width="4"/><path d="m53 16 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z" fill="white"/></svg>`;
const rocket=`<svg viewBox="0 0 60 92" width="52" aria-hidden="true"><path fill="#ffab31" d="M18 61Q20 78 30 92Q42 75 42 61"/><path fill="#fff283" d="M25 61L30 83 36 61"/><path fill="#ff5867" d="M15 38Q0 48 1 72L30 58 59 72Q58 45 42 38"/><path fill="#f4f4ff" d="M17 66Q0 25 30 0Q60 25 43 66Z"/><path fill="#ff5867" d="M15 21Q19 10 30 0Q41 10 45 21Z"/><circle fill="#3cd9ff" stroke="#426897" stroke-width="4" cx="30" cy="37" r="10"/></svg>`;
function fish(i){
 return `<svg viewBox="0 0 106 68" aria-hidden="true"><g fill="${['#ff9049','#ff6ca6','#8b8cfc','#58d476'][i]}"><path d="M33 30L8 13Q-2 28 6 53L33 43M40 22Q48 0 74 4L70 20"/><ellipse cx="59" cy="35" rx="42" ry="26"/></g><path d="M42 14Q34 35 42 55M57 12Q48 35 57 58" fill="none" stroke="white" opacity=".8" stroke-width="6"/><circle cx="80" cy="28" r="9" fill="white"/><circle cx="82" cy="29" r="5" fill="#292048"/><path d="M81 43q8 7 14-1" fill="none" stroke="#63324a" stroke-width="3" stroke-linecap="round"/></svg>`
}
function arena(s){
 let g=s.g;
 if(g===2){
  s.pos=17;s.walls=[8,10,12,22,24,26];s.crates=shuffled([3,15,19,31,16,18,9,25]).slice(0,4);
  return `<p class="tip">Gunakan panah untuk mendekati peti jawaban, lalu tekan Bom. Peti kayu juga bisa dihancurkan.</p>
  <div class="maze"></div><div class="controls mazeButtons">${dir(-7,'↑','Atas')}${dir(-1,'←','Kiri')}${dir(7,'↓','Bawah')}${dir(1,'→','Kanan')}<button class="action" onclick="blast()">💣 Bom</button></div><small id="status" role="status"></small>`.replace('<div class="maze"></div>','<div class="maze">'+mazeHTML(s)+'</div>')
 }
 s.lane=1;
 let text=['Ketuk sasaran untuk membidik, lalu tekan Tembak.','Ketuk ikan yang membawa jawaban untuk menarik kail.','','Geser roket dengan panah, lalu tekan Luncur.'][g];
 return `<p class="tip">${text}</p><div class="field field${g}">
 ${s.q.opts.map((n,i)=>`<button class="target ${g!==1&&i===1?'aim':''}" style="--i:${i}" data-opt="${i}" onclick="aim(${i})" aria-label="${n}">${g===1?fish(i):g===3?icon('star',64):''}<b>${n}</b></button>`).join('')}
 ${g===0?`<div class="tank"><i></i>${vehicle}</div>`:g===1?'<div class="hook">🪝</div>':`<div class="rocket">${rocket}</div>`}</div>
 ${g!==1?`<div class="controls">${dir(-1,'←','Kiri')}<button class="action" onclick="launch()">${g===0?'Tembak':'Luncur'}</button>${dir(1,'→','Kanan')}</div>`:''}`
}
const dir=(d,c,name)=>`<button aria-label="${name}" onclick="move(${d})">${c}</button>`;
function mazeHTML(s){
 return seq(35,i=>{
  let k=[0,6,28,34].indexOf(i);
  if(k>=0)return `<div class="box ${s.tried.includes(k)?'bad':''}" data-opt="${k}">${s.q.opts[k]}</div>`;
  return s.walls.includes(i)?'<div class="wall"></div>':s.crates.includes(i)?'<div class="crate"></div>':`<div>${s.pos===i?avatars[user.av]:''}</div>`
 })
}
function resetMaze(){session.pos=17;$('.maze').innerHTML=mazeHTML(session)}
function canMove(){return session&&session.g>=0&&!session.lock&&!session.resolved&&!modal.open}
function move(d){
 if(!canMove())return;
 let s=session;
 if(s.g===2){
  let p=s.pos+d;
  if(p<0||p>=35||Math.abs(p%7-s.pos%7)>1||s.walls.includes(p))return;
  if([0,6,28,34,...s.crates].includes(p)){$('#status').textContent='Tekan Bom untuk membuka peti di sampingmu.';return}
  $('#status').textContent='';s.pos=p;$('.maze').innerHTML=mazeHTML(s);tone([360])
 }else if(s.g!==1&&Math.abs(d)===1)aim((s.lane+d+4)%4)
}
function blast(){
 if(!canMove())return;
 let s=session,near=p=>Math.abs(p%7-s.pos%7)+Math.abs(Math.floor(p/7)-Math.floor(s.pos/7))===1;
 let k=[0,6,28,34].findIndex(near),items=s.crates.filter(near);
 if(!items.length&&(k<0||s.tried.includes(k))){$('#status').textContent='Berdiri tepat di atas, bawah, kiri, atau kanan peti baru.';return}
 $('#status').textContent='';s.lock=true;tone([160,95]);
 $('.maze').children[s.pos].textContent='💥';
 items.forEach(p=>$('.maze').children[p].textContent='💥');
 setTimeout(()=>{
  if(s!==session)return;
  s.crates=s.crates.filter(p=>!near(p));s.lock=false;$('.maze').innerHTML=mazeHTML(s);
  if(k>=0)answer(k)
 },380)
}
function aim(i){
 if(!canMove())return;
 let s=session;s.lane=i;let el=$('.field'),target=el.children[i];
 if(s.g===1)return launch();
 for(let b of el.querySelectorAll('button'))b.classList.toggle('aim',b===target);
 el.style.setProperty('--lane',i);
 if(s.g===0) $('.tank i').style.transform=`rotate(${Math.atan2(target.offsetLeft+target.offsetWidth/2-el.clientWidth/2,el.clientHeight-92)}rad)`;
 tone([400])
}
function launch(){
 if(!canMove())return;
 let s=session,i=s.lane,g=s.g;if(s.tried.includes(i))return;
 let field=$('.field'),target=field.children[i],obj;
 let x=target.offsetLeft+target.offsetWidth/2,y=target.offsetTop+target.offsetHeight/2;
 s.lock=true;tone(g===1?[600,700]:[180,230]);
 if(g===0){
  obj=document.createElement('div');obj.className='ball';field.appendChild(obj);
  obj.animate([{left:'50%',top:(field.clientHeight-48)+'px'},{left:x+'px',top:y+'px'}],{duration:400,fill:'forwards'})
 }else if(g===1){
  obj=$('.hook');obj.style.left=x+'px';target.style.animationPlayState='paused';
  obj.animate([{top:'-5%'},{top:(y-10)+'px',offset:.55},{top:'-10%'}],{duration:750});
  target.animate([{translate:'0 0'},{translate:'0 0',offset:.55},{translate:'0 -260px'}],750)
 }else{
  obj=$('.rocket');obj.animate([{bottom:'3%'},{bottom:'70%'}],{duration:460,fill:'forwards'})
 }
 setTimeout(()=>{
  if(s!==session)return;
  if(g!==1){target.classList.add('hit');tone([130])}
  setTimeout(()=>{
   if(s!==session)return;
   if(g===0)obj.remove();else if(g===3)obj.getAnimations().forEach(a=>a.cancel());
   target.classList.remove('hit');s.lock=false;answer(i)
  },200)
 },g===1?680:430)
}
window.addEventListener('keydown',e=>{
 if(!canMove()||e.target.closest('summary'))return;
 let d={ArrowUp:-7,ArrowDown:7,ArrowLeft:-1,ArrowRight:1}[e.key];
 if(session.g===1)return;
 if(d&&(session.g===2||Math.abs(d)===1)){e.preventDefault();move(d)}
 if(e.code==='Space'&&!e.repeat&&!e.target.closest('button')){e.preventDefault();session.g===2?blast():launch()}
});
