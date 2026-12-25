import {SIZE,newRun,step,turn,challenges,terminal} from './engine.mjs';
const $=id=>document.getElementById(id);
const get=(k,f='')=>{try{return localStorage.getItem(k)||f}catch{return f}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let theme=get('nh-theme',matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
function applyTheme(){document.documentElement.dataset.theme=theme;$('theme').textContent=theme==='dark'?'☀ Light':'☾ Dark'}
applyTheme();$('theme').onclick=()=>{theme=theme==='dark'?'light':'dark';save('nh-theme',theme);applyTheme()};
let active='runner', run=newRun(), queued=run.dir, clock=null,best=Number(get('nh-run-best','0'))||0;
const ctx=$('board').getContext('2d'),cell=450/SIZE;
function paint(){ctx.fillStyle='#101820';ctx.fillRect(0,0,450,450);ctx.fillStyle='#1d303b';for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)ctx.fillRect(x*cell+2,y*cell+2,cell-4,cell-4);if(run.target){const[x,y]=run.target;ctx.fillStyle='#b6e979';ctx.beginPath();ctx.arc(x*cell+cell/2,y*cell+cell/2,cell*.28,0,Math.PI*2);ctx.fill()}run.trail.forEach(([x,y],i)=>{ctx.fillStyle=i===0?'#f1ffda':'#78bca5';ctx.fillRect(x*cell+3,y*cell+3,cell-6,cell-6)});$('score').textContent=run.score;$('best').textContent=best}
function stop(){clearInterval(clock);clock=null}
function tick(){run=step(run,queued);queued=run.dir;if(run.score>best){best=run.score;save('nh-run-best',best)}paint();if(run.status!=='running'){stop();$('run-status').textContent=run.status==='won'?'All signals captured!':'Signal lost — final score '+run.score+'.';$('pause').disabled=true;$('pause').textContent='Pause';$('start').textContent='Play again'}}
function start(){stop();run={...newRun(),status:'running'};queued=run.dir;clock=setInterval(tick,150);$('start').textContent='Restart';$('pause').disabled=false;$('pause').textContent='Pause';$('run-status').textContent='Run in progress.';paint();$('board').focus({preventScroll:true})}
function pause(){if(run.status==='running'){run={...run,status:'paused'};stop();$('pause').textContent='Resume';$('run-status').textContent='Paused.'}else if(run.status==='paused'){run={...run,status:'running'};clock=setInterval(tick,150);$('pause').textContent='Pause';$('run-status').textContent='Run in progress.'}}
$('start').onclick=start;$('pause').onclick=pause;function chooseDir(dir){if(run.status==='running')queued=turn(run,dir)}
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>chooseDir(b.dataset.dir));
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
document.addEventListener('keydown',e=>{if(active==='runner'&&run.status==='running'&&!['INPUT','TEXTAREA'].includes(e.target.tagName)&&keys[e.key]){e.preventDefault();chooseDir(keys[e.key])}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run.status==='running')pause()});paint();
function selectGame(id){if(!['runner','debug','terminal'].includes(id))return;if(active==='runner'&&id!==active&&run.status==='running')pause();active=id;for(const game of ['runner','debug','terminal'])$(game).hidden=game!==id;document.querySelectorAll('[data-game]').forEach(b=>{const on=b.dataset.game===id;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))})}
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>selectGame(b.dataset.game));
let q=0,qscore=0,answered=false;
function renderQuestion(){answered=false;$('qprogress').textContent=Math.min(q+1,challenges.length)+'/'+challenges.length;$('qscore').textContent=qscore;$('feedback').textContent='';$('next').hidden=true;$('choices').replaceChildren();if(q===challenges.length){$('qlang').textContent='RESULT';$('qprompt').textContent='Challenge complete!';$('qcode').hidden=true;$('feedback').textContent='You got '+qscore+' of '+challenges.length+' correct.';return}
 const item=challenges[q];$('qcode').hidden=false;$('qlang').textContent=item.lang;$('qprompt').textContent=item.prompt;$('qcode').textContent=item.code;item.choices.forEach((choice,i)=>{const b=document.createElement('button');b.textContent=choice;b.onclick=()=>answer(i);$('choices').append(b)})}
function answer(i){if(answered)return;answered=true;const item=challenges[q],ok=i===item.answer;if(ok)qscore++;$('qscore').textContent=qscore;[...$('choices').children].forEach((b,j)=>{b.disabled=true;if(j===item.answer)b.classList.add('correct');else if(j===i)b.classList.add('wrong')});$('feedback').textContent=(ok?'Correct! ':'Not quite. ')+item.why;$('next').textContent=q===challenges.length-1?'See results →':'Next challenge →';$('next').hidden=false}
$('next').onclick=()=>{if(answered){q++;renderQuestion()}};$('qrestart').onclick=()=>{q=0;qscore=0;renderQuestion()};renderQuestion();
function submitCommand(command){const cmd=command.trim();if(!cmd)return;const output=$('terminal-output');if(cmd.toLowerCase()==='clear')output.textContent='';else{const line=document.createElement('div');line.textContent='$ '+cmd+'\n'+terminal(cmd);line.style.marginBottom='12px';output.append(line);while(output.children.length>60)output.firstElementChild.remove();output.scrollTop=output.scrollHeight}$('command').value='';$('command').focus()}
$('terminal-form').onsubmit=e=>{e.preventDefault();submitCommand($('command').value)};document.querySelectorAll('[data-command]').forEach(b=>b.onclick=()=>submitCommand(b.dataset.command));
const selected=new URLSearchParams(location.search).get('game');if(selected)selectGame(selected);
