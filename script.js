(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement;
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
  if(paused||localPause||locked()||document.hidden||!inView)return;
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
const hobbies=[$('#hobbyText').textContent,'Soccer got me away from my desk. For a while, the only thing I had to keep track of was where the ball was going.','At the ping-pong table I had a lot less time to think about my next move than I did at the chessboard.','Chess gave me time to slow down. Here’s a position where one move changes everything. Can you find it?'];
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
player.volume=Number(volume.value)/100;
volume.oninput=()=>{player.volume=Number(volume.value)/100};
function soundState(){
 $('#soundLabel').textContent=player.paused?'Play music':'Pause music';
 volume.hidden=player.paused;
}
player.addEventListener('play',soundState);
player.addEventListener('pause',soundState);
sound.onclick=async()=>{
 $('#soundStatus').hidden=true;
 if(!player.paused){player.pause();return}
 try{await player.play()}catch{
  $('#soundStatus').hidden=false;
  $('#soundStatus').textContent='Audio unavailable. Try again.';
  soundState();
 }
};
const pieces={a1:'R',g1:'K',f2:'P',g2:'P',h2:'P',g8:'k',f7:'p',g7:'p',h7:'p'};
const labels={R:'White rook',K:'White king',P:'White pawn',k:'Black king',p:'Black pawn'};
const glyphs={R:'♜',K:'♚',P:'♟',k:'♚',p:'♟'};
let picked=false,won=false;
function draw(){
 all('#board button').forEach(b=>{
 const sq=b.dataset.square, piece=won&&sq==='a1'?null:won&&sq==='a8'?'R':pieces[sq];
 b.firstChild.textContent=glyphs[piece]||'';
 b.classList.toggle('white',!!piece&&piece===piece.toUpperCase());
 b.classList.toggle('selected',won?sq==='a8':picked&&sq==='a1');
 b.setAttribute('aria-label',sq+' '+(labels[piece]||'empty'));
 });
}
function move(sq){
 const reply=$('#reply');
 if(won)return;
 if(sq==='a1'){picked=!picked;reply.textContent=picked?'Rook selected. Choose a square.':'Select the rook to begin.'}
 else if(!picked)reply.textContent='Start with the white rook on a1.';
 else if(sq==='a8'){won=true;reply.textContent='Ra8# — checkmate! The rook covers the back rank. Black’s own pawns block the escape squares.'}
 else if(/^a[2-7]$|^[b-f]1$/.test(sq))reply.textContent='That move is legal, but it doesn’t check the king. Try another square.';
 else reply.textContent='The rook moves in straight lines and can’t jump over pieces. Try again.';
 draw();
}
for(let r=8;r>0;r--)for(const f of 'abcdefgh'){
 const b=document.createElement('button'),sq=f+r;
 b.dataset.square=sq;b.classList.toggle('dark',(f.charCodeAt(0)+r)%2===0);
 b.innerHTML='<span></span>'+(r===1?'<small>'+f+'</small>':'')+(f==='a'?'<small class="rank">'+r+'</small>':'');
 b.onclick=()=>move(sq);$('#board').append(b);
}
draw();
$('#hint').onclick=()=>{if(!won)$('#reply').textContent='Look at the eighth rank. Black’s three pawns trap their king.'};
$('#reset').onclick=()=>{picked=won=false;draw();$('#reply').textContent='Find the checkmate.'};
const initial=$('#outcome').textContent;
all('#lookups button').forEach((button,i)=>button.onclick=()=>{
 pressGroup('#lookups',i);$('#lab').classList.toggle('blocked',!!i);
 $('#endpoint').textContent=i?'Blocked':'DNS resolver';
 $('#outcome').textContent=i?'This ad domain is on the blocklist. Pi-hole answers locally with a blocking response, so it skips the upstream lookup.':initial;
});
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
let prior=[];
function round(){
 const selected=shuffle(bank.filter(q=>!prior.includes(q))).slice(0,5);
 prior=selected;
 return selected.map(([prompt,right,...wrong])=>{const options=shuffle([right,...wrong]);return {prompt,options,answer:options.indexOf(right),explanation:'Answer — '+right+'.'}});
}
let questions=round();
  const progress = document.getElementById('quiz-progress');
  const question = document.getElementById('question');
  const answers = document.getElementById('answers');
  const feedback = document.getElementById('quiz-feedback');
  const next = document.getElementById('quiz-next');
  let index = 0, score = 0, selected = false, finished = false;
  function renderQuestion() {
    selected = false;
    finished = false;
    const current = questions[index];
    progress.textContent = `Question ${index + 1} of ${questions.length}`;
    question.textContent = current.prompt;
    answers.replaceChildren();
    feedback.textContent = '';
    next.hidden = true;
    current.options.forEach((option, optionIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = option;
      button.addEventListener('click', () => {
        if (selected) return;
        selected = true;
        const correct = optionIndex === current.answer;
        if (correct) score++;
        [...answers.children].forEach((answerButton, i) => {
          answerButton.disabled = true;
          if (i === current.answer) answerButton.classList.add('correct');
          if (i === optionIndex && !correct) answerButton.classList.add('incorrect');
        });
        feedback.textContent = (correct ? 'Correct! ' : 'Good try. ') + current.explanation;
        next.textContent = index === questions.length - 1 ? 'See score' : 'Next question';
        next.hidden = false;
        next.focus({preventScroll:true});
      });
      answers.appendChild(button);
    });
  }
  next.addEventListener('click', () => {
    if (finished) { questions=round(); index = 0; score = 0; renderQuestion(); answers.firstChild.focus(); return; }
    if (!selected) return;
    index++;
    if (index < questions.length) { renderQuestion(); answers.firstChild.focus(); }
    else {
      finished = true;
      progress.textContent = 'Round complete';
      question.textContent = `You scored ${score} out of ${questions.length}!`;
      answers.replaceChildren();
      feedback.textContent = 'Play again for five different questions.';
      next.textContent = 'Play again';
      next.focus({preventScroll:true});
    }
  });
  renderQuestion();
})();
