(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement;
let running=false;
let paused=matchMedia('(prefers-reduced-motion:reduce)').matches;
function motion(){
 root.classList.toggle('paused',paused);
 $('.motion').textContent=paused?'Enable motion':'Pause motion';
}
motion();
$('.motion').onclick=()=>{paused=!paused;motion();rotators.forEach(r=>r.sync())};
for(let i=0;i<55;i++){
 const flake=document.createElement('b'),size=1+Math.random()*3;
 flake.style.cssText='width:'+size+'px;height:'+size+'px;left:'+Math.random()*99+'%;opacity:'+(Math.random()*.55+.2)+';animation-duration:'+(7+Math.random()*10)+'s;animation-delay:-'+Math.random()*17+'s';
 $('#snow').append(flake);
}
function watch(element,fn){
 if(!('IntersectionObserver' in window)){fn();return}
 const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){fn();observer.disconnect()}},{threshold:.05});
 observer.observe(element);
}
if(!paused&&'IntersectionObserver' in window){
 root.classList.add('js');
 all('.reveal').forEach(el=>watch(el,()=>el.classList.add('visible')));
}
watch($('#summary'),()=>all('.stats strong').forEach((el,i)=>{
 const n=Number(el.textContent);
 if(paused)return;
 const start=performance.now()+i*130;
 function count(now){
 const amount=paused?1:Math.max(0,Math.min(1,(now-start)/950));
 el.textContent=Math.round(n*amount);
 if(amount<1)requestAnimationFrame(count);
 }
 requestAnimationFrame(count);
}));
const memories=[
 ['May','A day on the Columbia River',$('#memory').textContent],
 ['June','Off-road in a Nissan','I took a Nissan off-road in June. Looking back, this is the trip where the drive itself was the part I wanted to remember.'],
 ['July','Deception Pass','In May I’d spent a day by the Columbia River. In July I went to Deception Pass State Park. Two outings in Washington, with two very different views of the water.'],
 ['July','A project with a set of keys','In July I bought a Kia as a project car. For once, the project I was starting had a hood to open instead of a file.']
];
function pressGroup(id,index){
 all(id+' button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
}
let stop=0;
function gallery(i,manual=true){
 if(manual) trips.hold();
 stop=i;
 pressGroup('#routes',i);
 all('.gallery img').forEach((img,j)=>img.hidden=i!==j);
 [$('#month').textContent,$('#place').textContent,$('#memory').textContent]=memories[i];
 $('#position').textContent=(i+1)+' of 4';
 $('#advance').textContent=i===3?'Back to May':'Next memory';
 update();
}
all('#routes button').forEach((b,i)=>b.onclick=()=>gallery(i));
$('#advance').onclick=()=>gallery((stop+1)%4);
const links=all('.track a'),track=$('.track');
links.forEach(link=>link.onclick=()=>{if(link.hasAttribute('data-stop'))gallery(Number(link.dataset.stop))});
let previous=-1;
function update(){
 const height=root.scrollHeight-innerHeight;
 $('#reading-progress').style.width=Math.min(100,Math.max(0,scrollY/Math.max(1,height)*100))+'%';
 let active=-1;
 links.forEach((l,i)=>{if($(l.hash).getBoundingClientRect().top<=innerHeight*.44)active=i});
 if(active===3)active=1+Math.min(2,stop);
 if(active===previous)return;
 previous=active;
 links.forEach((l,i)=>{l.classList.toggle('active',i===active);if(i===active)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')});
 if(active>=0&&track.scrollWidth>track.clientWidth){
 const current=links[active],left=track.scrollLeft+current.getBoundingClientRect().left-track.getBoundingClientRect().left;
 track.scrollTo({left:left-(track.clientWidth-current.offsetWidth)/2,behavior:paused?'instant':'smooth'});
 }
}
let busy=false;
addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(()=>{update();busy=false})}},{passive:true});
addEventListener('resize',update);
update();
// Each gallery counts only visible time. A deliberate choice gets a longer reading interval.
function carousel(selector,toggle,next,locked=()=>false){
 const panel=$(selector), button=$(toggle);
 let inView=false, localPause=false, delay=10000, timer=0, started=0;
 function sync(){
  if(timer){
   clearTimeout(timer); timer=0;
   delay=Math.max(0,delay-(performance.now()-started));
  }
  button.disabled=paused||locked();
  button.textContent=locked()?'Puzzle active':paused?'Motion paused':localPause?'Resume slides':'Pause slides';
  if(running||paused||localPause||locked()||document.hidden||!inView)return;
  started=performance.now();
  timer=setTimeout(()=>{
   timer=0; delay=10000;
   if(!document.hidden&&!locked()&&inView)next();
   sync();
  },delay);
 }
 function restart(ms){
  clearTimeout(timer);timer=0;delay=ms;sync();
 }
 const hold=()=>restart(45000);
 button.onclick=()=>{localPause=!localPause;restart(10000)};
 panel.addEventListener('pointerdown',hold);
 panel.addEventListener('focusin',hold);
 document.addEventListener('visibilitychange',sync);
 if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{
   const entry=entries[entries.length-1];
   inView=entry.isIntersecting&&entry.intersectionRatio>=.35;
   sync();
  },{threshold:[0,.35]}).observe(panel);
 }else{inView=true}
 sync();
 return {hold,sync};
}
let hobby=0;
const hobbies=[$('#hobbyText').textContent,'Soccer got me away from my desk. For a while, the only thing I had to keep track of was where the ball was going.','At the ping-pong table I had a lot less time to think about my next move than I did at the chessboard.','Chess gave me time to slow down. Here’s a position where a few moves can change everything. Can you find it?'];
function setPuzzle(open){
 $('#puzzle').hidden=!open;
 $('#hobbyPhoto').hidden=open;
 $('#playPuzzle').textContent=open?'Close puzzle':'Play chess puzzle';
 $('#playPuzzle').setAttribute('aria-expanded',String(open));
 pastime.sync();
}
function showHobby(i,manual=true){
 hobby=i;
 if(manual)pastime.hold();
 pressGroup('#pastimes',i);
 $('#hobbyText').textContent=hobbies[i];
 $('#hobbyLabel').textContent=all('#pastimes button')[i].textContent;
 all('#hobbyPhoto img').forEach((img,j)=>img.hidden=i!==j);
 if(!$('#puzzle').hidden)setPuzzle(false);
}
const trips=carousel('.gallery','#pauseTrips',()=>gallery((stop+1)%4,false));
const pastime=carousel('#hobbies','#pauseHobbies',()=>showHobby((hobby+1)%4,false),()=>!$('#puzzle').hidden);
const rotators=[trips,pastime];
all('#pastimes button').forEach((b,i)=>b.onclick=()=>showHobby(i));
$('#playPuzzle').onclick=()=>{
 const open=$('#puzzle').hidden;
 if(open)showHobby(3);
 setPuzzle(open);
 if(open)$('#puzzle').scrollIntoView({block:'center',behavior:paused?'instant':'smooth'});
};
const player=$('#soundtrack'),volume=$('#level'),sound=$('#sound');
const musicFiles=['assets/lakeside.mp3','assets/guitar.mp3','assets/ambient.mp3'];
let ramp,desired=false;
try{volume.value=localStorage.getItem('journeyVolume')??35}catch{}
function fade(to,done){
 cancelAnimationFrame(ramp);
 const from=player.volume,t0=performance.now();
 function step(t){
  const a=Math.min(1,(t-t0)/450);
  player.volume=from+(to-from)*a;
  if(a<1)ramp=requestAnimationFrame(step);else done?.();
 }
 ramp=requestAnimationFrame(step);
}
function music(on){
 desired=on;
 $('#soundLabel').textContent=on?'Pause music':'Play music';
 volume.hidden=!on;
 if(!on){fade(0,()=>player.pause());return}
 $('#soundStatus').hidden=true;
 if(player.paused)player.volume=0;
 player.play().then(()=>{if(desired)fade(volume.value/100)}).catch(e=>{
  if(e.name==='AbortError')return;
  music(false);$('#soundStatus').hidden=false;$('#soundStatus').textContent='Tap to retry';
 });
}
volume.oninput=()=>{cancelAnimationFrame(ramp);player.volume=volume.value/100;try{localStorage.setItem('journeyVolume',volume.value)}catch{}};
$('#track').onchange=e=>{player.src=musicFiles[e.target.selectedIndex];if(desired)music(true)};
sound.onclick=()=>{resumeMusic=false;music(!desired)};
$('#snowfall').oninput=e=>{
 $('#snowamount').value=e.target.value;
 all('#snow b').forEach((b,i)=>b.hidden=i>=Number(e.target.value));
};
$('#snowfall').dispatchEvent(new Event('input'));
const map=$('.wa canvas'),ctx=map.getContext('2d');
ctx.beginPath();
const outline=[[50,80],[170,125],[211,161],[186,190],[230,228],[259,214],[232,162],[252,115],[233,40],[777,40],[770,395],[789,421],[779,467],[500,465],[470,455],[388,479],[337,469],[282,489],[216,480],[193,450],[191,412],[158,386],[96,381],[104,353],[95,321],[130,308],[96,300],[81,192],[46,133],[50,80]];
outline.forEach(([x,y])=>ctx.lineTo(x,y));ctx.fillStyle='#29483f';ctx.fill();ctx.strokeStyle='#86ae97';ctx.lineWidth=3;ctx.stroke();
ctx.strokeStyle='#86c9dd';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(616,42);ctx.bezierCurveTo(550,173,702,145,490,153);ctx.bezierCurveTo(348,175,596,285,555,329);ctx.bezierCurveTo(535,395,672,398,500,465);outline.slice(12,20).forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke();
ctx.font='small-caps 38px Georgia';ctx.fillStyle='#c9d8ca';ctx.fillText('Washington',298,249);
all('.wa button').forEach(b=>b.onclick=()=>{gallery(+b.dataset.stop);$('.gallery').scrollIntoView({block:'center'})});
const sets=[
[["ka8Kh1Qa3Rc7Ba4", "a3f8"], ["ka8Kc7Rc1Ne8", "c1a1"], ["kf8Kc4Qd7Bg6", "d7f7"], ["kd8Ke6Qb1", "b1b8"], ["kh8Kf8Re5Nc1", "e5h5"]],
[["ka8Kc4Qf5Be5", "f5c8", "a8a7", "e5d4"], ["kb8Kb5Ra7Bg1Ng6", "b5c6", "b8c8", "a7a8"], ["kb8Kg8Qg6Bd7", "g6b6", "b8a8", "d7c6"], ["kf8Kf5Qd2Rc4Nb6", "d2d7", "f8g8", "c4c8"], ["kf8Kb2Qd1Rg1Bb7", "d1d8", "f8f7", "b7d5"]],
[["ke8Kb5Qc3Bb7Na2", "c3f6", "e8d7", "b5b6", "d7e8", "b7c6"], ["kb8Ke6Ra4Bg1", "a4a7", "b8c8", "g1h2", "c8d8", "a7a8"], ["kd8Kd5Rf1Bf7", "d5d6", "d8c8", "f1b1", "c8d8", "b1b8"], ["kh8Kg2Rd5Ba3Nf4", "d5g5", "h8h7", "a3b2", "h7h6", "g5h5"], ["kc8Kh2Qe3Nf7", "e3e7", "c8b8", "f7d6", "b8a8", "e7b7"]],
];
const labels={R:'rook',K:'king',Q:'queen',N:'knight',B:'bishop',k:'king'},glyphs={R:'♜',K:'♚',Q:'♛',B:'♝',N:'♞',k:'♚'};
const squares=[],reply=$('#reply');
let pieces,choice,line,cursor,picked,won,pool=[],level=0,last=-1;
function draw(){
 squares.forEach(b=>{
  const sq=b.dataset.square,p=pieces[sq];
  b.firstChild.textContent=glyphs[p]||'';
  b.classList.toggle('white',!!p&&p!=='k');
  b.classList.toggle('selected',picked===sq);
  b.setAttribute('aria-label',sq+' '+(p?(p==='k'?'Black ':'White ')+labels[p]:'empty'));
 });
}
function resetBoard(){
 pieces={};for(const code of choice[0].match(/.../g))pieces[code.slice(1)]=code[0];
 line=choice.slice(1);cursor=0;won=false;picked=null;draw();
 reply.textContent='Select a white piece, then its destination. Black replies automatically.';
}
function choose(){
 if(!pool.length){
  pool=shuffle([0,1,2,3,4]);if(pool[4]===last)pool.unshift(pool.pop());
 }
 last=pool.pop();choice=sets[level][last];
 $('#challenge').textContent='Mate in '+(level+1);
 $('#puzzleInfo').textContent='White to move · Puzzle '+(last+1)+' of 5';
 resetBoard();
}
function apply(m){pieces[m.slice(2)]=pieces[m.slice(0,2)];delete pieces[m.slice(0,2)]}
const describe=m=>m.slice(0,2)+'–'+m.slice(2);
function move(sq){
 if(won)return;
 const p=pieces[sq];
 if(p&&p!=='k'){picked=sq;reply.textContent='White '+labels[p]+' on '+sq+' selected.'}
 else if(!picked)reply.textContent='Select a white piece first.';
 else if(picked+sq!==line[cursor])reply.textContent='That move doesn’t solve this position. Try another square or piece.';
 else{
  apply(line[cursor++]);picked=null;won=cursor===line.length;
  if(won)reply.textContent='Checkmate! '+line.map(describe).join(' · ');
  else{const response=line[cursor++];apply(response);reply.textContent='Black played '+describe(response)+'. Your move.'}
 }
 draw();
}
for(let rank=8;rank>0;rank--)for(const file of 'abcdefgh'){
 const b=document.createElement('button'),sq=file+rank,i=squares.length;
 b.dataset.square=sq;b.classList.toggle('dark',(file.charCodeAt(0)+rank)%2===0);
 b.innerHTML='<span></span>'+(rank===1?'<small>'+file+'</small>':'')+(file==='a'?'<small class="rank">'+rank+'</small>':'');
 b.tabIndex=i===0?0:-1;b.onfocus=()=>squares.forEach(el=>el.tabIndex=el===b?0:-1);
 b.onkeydown=e=>{const delta={ArrowUp:-8,ArrowDown:8,ArrowRight:1,ArrowLeft:-1}[e.key];if(delta){e.preventDefault();squares[i+delta]?.focus()}};
 b.onclick=()=>move(sq);squares.push(b);$('#board').append(b);
}
$('#hint').onclick=()=>{if(!won){picked=line[cursor].slice(0,2);draw();reply.textContent='Look at the '+labels[pieces[picked]]+' on '+picked+'.'}};
$('#solve').onclick=()=>{reply.textContent='White first · '+line.map(describe).join(' · ')};
$('#more').onclick=choose;$('#reset').onclick=resetBoard;
$('#difficulty').onchange=e=>{level=e.target.selectedIndex;pool=[];last=-1;choose()};
choose();
const results=[$('#outcome').textContent,'Pi-hole matches the blocked domain and replies locally without contacting an upstream resolver.','Pi-hole has a recent answer in its cache. It returns that address without another upstream request.'];
function lookup(i){
 pressGroup('#lookups',i);$('#lab').classList.toggle('blocked',i===1);$('#lab').classList.toggle('cached',i===2);
 $('#endpoint').textContent=['DNS resolver','Blocked locally','Cached IP'][i];$('#outcome').textContent=results[i];
 $('#flow').textContent=['Query · Resolve · Return IP','Query · Match · Block','Query · Cache hit · Return IP'][i];
}
all('#lookups button').forEach((b,i)=>b.onclick=()=>lookup(i));lookup(0);
const bank=[
 ['What does DNS look up for a website name?','IP address','Battery level','Font size','File owner'],
 ['Which chess piece moves in an L shape?','Knight','Bishop','Rook','King'],
 ['What does Git track?','Changes to files','Screen brightness','Processor speed','Wi-Fi signal'],
 ['Which chess piece can move diagonally but never straight?','Bishop','Rook','Queen','Knight'],
 ['What is the capital of Washington State?','Olympia','Seattle','Tacoma','Spokane'],
 ['Which ocean borders Washington State?','Pacific','Atlantic','Indian','Arctic'],
 ['In standard table tennis, how many points win a game if the opponent has 8?','11','15','21','25'],
 ['Which device did I use for my home lab?','Raspberry Pi','Game console','Smartwatch','Digital piano'],
 ['Which language controls the styling of this page?','CSS','HTML','SQL','C++'],
 ['How many squares are on a standard chessboard?','64','32','81','100'],
 ['Which vehicle became my summer project?','Kia','Nissan','Ford','Toyota'],
 ['What did I build for our Discord bot?','Trivia','Weather alerts','Calendar','Music player'],
 ['Where did I go in May?','Columbia River','Deception Pass','Mount Rainier','Olympic Coast'],
 ['Which musical term describes the speed of a piece?','Tempo','Harmony','Pitch','Timbre'],
 ['What travels around the world while staying in a corner?','A postage stamp','A compass','A shadow','A clock'],
 ['Which sport uses a paddle and a small lightweight ball?','Table tennis','Soccer','Badminton','Volleyball'],
 ['How many questions were in one round of my Discord game?','Five','Three','Seven','Ten'],
 ['Which program did I set up to filter DNS requests?','Pi-hole','Git','Discord','Qt'],
 ['What has keys and pedals but can’t drive?','A piano','A trumpet','A guitar','A drum'],
 ['Which part of a URL indicates an encrypted web connection?','https','www','html','com']
];
function shuffle(list){
 const copy=list.slice();
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}
 return copy;
}
const groups=[bank,[0,2,7,8,17,19].map(i=>bank[i]),[1,3,6,9,13,15,18].map(i=>bank[i]),[4,5,10,11,12,16].map(i=>bank[i])];
const progress=$('#quiz-progress'),question=$('#question'),answers=$('#answers'),feedback=$('#quiz-feedback'),next=$('#quiz-next'),timer=$('#timer');
let questions=[],index=0,score=0,previousRound=[],timerId,seconds,selected;
function startRound(){
 const pool=groups[$('#category').selectedIndex];
 questions=[...shuffle(pool.filter(q=>!previousRound.includes(q))),...shuffle(pool.filter(q=>previousRound.includes(q)))].slice(0,5);
 previousRound=questions;index=score=0;
 $('.quizsetup').hidden=true;
 renderQuestion();
}
function grade(button){
 if(selected)return;
 selected=true;clearInterval(timerId);
 const right=questions[index][1],ok=button?.textContent===right;
 if(ok)score++;
 for(const b of answers.children){
  b.disabled=true;
  b.classList.toggle('correct',b.textContent===right);
  b.classList.toggle('incorrect',b===button&&!ok);
 }
 feedback.textContent=(ok?'Correct! ':button?'Good try. ':'Time’s up. ')+'Answer — '+right;
 next.hidden=false;next.textContent=index===4?'See score':'Next question';
 if(button)next.focus({preventScroll:true});
}
function renderQuestion(){
 next.hidden=true;selected=false;seconds=20;
 feedback.textContent='';answers.replaceChildren();
 progress.textContent='Question '+(index+1)+' of 5';
 question.textContent=questions[index][0];
 shuffle(questions[index].slice(1)).forEach(text=>{
  const b=document.createElement('button');b.textContent=text;b.onclick=()=>grade(b);answers.append(b);
 });
 timer.hidden=!$('#timed').checked;timer.textContent='20s';
 if(!timer.hidden)timerId=setInterval(()=>{
  if(document.hidden||running)return;
  timer.textContent=--seconds+'s';
  if(seconds===0)grade(null);
 },1000);
 question.focus({preventScroll:true});
}
$('#beginQuiz').onclick=startRound;
next.onclick=()=>{
 if(++index<5){renderQuestion();return}
 timer.hidden=true;next.hidden=true;answers.replaceChildren();feedback.textContent='';
 question.textContent='You scored '+score+' out of 5.';progress.textContent='Round complete';
 $('.quizsetup').hidden=false;$('#beginQuiz').textContent='Play again';$('#beginQuiz').focus({preventScroll:true});
};
const scenes=[
 [0,'.hero'],[6,'#winter'],[16,'.gallery',0],[22,'.gallery',1],[28,'.gallery',2],[34,'.gallery',3],
 [40,'#hobbies',0],[45,'#hobbies',1],[50,'#hobbies',2],[55,'#hobbies',3],
 [60,'.university-banner'],[67,'.university-body'],[78,'#building'],[85,'#lab',1],[90,'.stats'],[96,'.essay'],[108,'#next']
];
const ui=$('#transport'),toggle=$('#toggleStory'),seek=$('#seek'),speed=$('#speed');
let elapsed=0,scene=-1,frame,lastTick,fromY,transitionStart,resumeMusic=false;
const format=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function setTime(){
 seek.value=elapsed;
 $('#clock').textContent=format(elapsed)+' / 2:00';
 const remaining=format(Math.ceil((120-elapsed)/Number(speed.value)))+' remaining';
 $('#clock').title=remaining;
 seek.setAttribute('aria-valuetext',format(elapsed)+' of 2 minutes, '+remaining);
}
function showScene(t,force=false){
 let id=scenes.findLastIndex(s=>s[0]<=t);
 const [start,selector,slide]=scenes[id],target=$(selector);
 if(scene!==id||force){
  scene=id;fromY=scrollY;transitionStart=t;
  if(selector==='.gallery')gallery(slide,false);
  if(selector==='#hobbies')showHobby(slide,false);
  if(selector==='#building')lookup(0);
  if(selector==='#lab')lookup(1);
  target.closest('.reveal')?.classList.add('visible');
  target.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));
 }
 const rect=target.getBoundingClientRect(),top=innerWidth<=850?114:70,bottom=innerWidth<=850?96:102;
 const usable=innerHeight-top-bottom,span=(scenes[id+1]?.[0]||120)-start;
 const excess=Math.max(0,rect.height-usable);
 const travel=Math.min(1,Math.max(0,(t-start-1.6)/(span-2.6)));
 const dest=id===0?0:scrollY+rect.top-top-Math.max(0,usable-rect.height)/2+excess*(paused?0:travel);
 const u=paused||force?1:Math.min(1,Math.max(0,(t-transitionStart)/1.25));
 scrollTo({top:Math.max(0,fromY+(dest-fromY)*u*u*(3-2*u)),behavior:'instant'});
 if(force)fromY=scrollY;
 setTime();
}
function tick(now){
 if(!running)return;
 elapsed=Math.min(120,elapsed+Math.max(0,now-lastTick)*Number(speed.value)/1000);
 lastTick=now;showScene(elapsed);
 if(elapsed>=120){pauseStory();toggle.textContent='Replay';return}
 frame=requestAnimationFrame(tick);
}
function pauseStory(){
 if(!running)return;
 running=false;cancelAnimationFrame(frame);toggle.textContent='Resume';
 resumeMusic=desired;if(desired)music(false);
 rotators.forEach(r=>r.sync());
}
function launch(fresh){
 if(fresh)elapsed=0;
 if(!$('#puzzle').hidden)setPuzzle(false);
 $('#map').open=false;ui.hidden=false;root.classList.add('tour');
 running=true;rotators.forEach(r=>r.sync());
 if(fresh||resumeMusic)music(true);
 if(fresh)player.currentTime=0;
 toggle.textContent='Pause';lastTick=performance.now();
 showScene(elapsed,true);toggle.focus({preventScroll:true});
 cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);
}
function jump(i){
 elapsed=scenes[Math.max(0,Math.min(scenes.length-1,i))][0];showScene(elapsed,true);
 if(!running)toggle.textContent='Resume';
}
function leave(){
 pauseStory();if(desired)music(false);
 ui.hidden=true;root.classList.remove('tour');if(document.fullscreenElement)document.exitFullscreen();
}
$('#playStory').onclick=$('#replay').onclick=()=>launch(true);
toggle.onclick=()=>running?pauseStory():launch(elapsed>=120);
$('#back').onclick=()=>jump(scene-1);
$('#forward').onclick=()=>jump(scene+1);
$('#exitStory').onclick=leave;
speed.onchange=setTime;
seek.oninput=()=>{elapsed=+seek.value;showScene(elapsed,true);if(!running)toggle.textContent=elapsed>=120?'Replay':'Resume'};
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}
 catch{$('#full').hidden=true}
};
if(!document.fullscreenEnabled)$('#full').hidden=true;
document.addEventListener('fullscreenchange',()=>$('#full').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Fullscreen'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseStory()});
function interrupt(e){if(running&&!e.target.closest('#transport,.player,#playStory,#replay'))pauseStory()}
for(const name of ['wheel','touchmove','pointerdown','click'])document.addEventListener(name,interrupt,{capture:true,passive:true});
document.addEventListener('keydown',e=>{
 if(ui.hidden)return;
 if(e.key==='Escape'){leave();return}
 if(e.target===toggle&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(scene+(e.key==='ArrowRight'?1:-1));return}
 if(e.target.closest('button,input,select,a,summary')){interrupt(e);return}
 if(e.key===' '){e.preventDefault();toggle.click()}
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(scene+(e.key==='ArrowRight'?1:-1))}
 else if(['ArrowUp','ArrowDown','Home','End','PageDown','PageUp','Tab'].includes(e.key))pauseStory();
});

})();