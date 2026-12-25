export const SIZE = 15;
export const directions = {up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export function newRun(random=Math.random) {
  const trail = [[7,7],[6,7],[5,7]];
  return {trail,dir:'right',target:spawn(trail,random),score:0,status:'ready'};
}
export function spawn(trail, random=Math.random) {
  const used = new Set(trail.map(p=>p.join(','))), free=[];
  for(let y=0;y<SIZE;y++) for(let x=0;x<SIZE;x++) if(!used.has(x+','+y)) free.push([x,y]);
  return free.length ? free[Math.min(free.length-1, Math.floor(random()*free.length))] : null;
}
export function turn(state, dir) {
  if(!directions[dir]) return state.dir;
  const [x,y]=directions[state.dir],[nx,ny]=directions[dir];
  return x+nx===0 && y+ny===0 ? state.dir : dir;
}
export function step(state, dir=state.dir, random=Math.random) {
  if(state.status!=='running')return state;
  dir=turn(state,dir);
  const [dx,dy]=directions[dir],[x,y]=state.trail[0];
  const head=[x+dx,y+dy], eat=state.target && head.join()===state.target.join();
  const body=eat?state.trail:state.trail.slice(0,-1);
  if(head.some(v=>v<0||v>=SIZE)||body.some(p=>p.join()===head.join())) return {...state,status:'lost'};
  const trail=[head,...body], target=eat?spawn(trail,random):state.target;
  return {...state,trail,target,dir,score:state.score+(eat?10:0),status:target?'running':'won'};
}
export const challenges = [
  {lang:'JavaScript',prompt:'The array has three values. What should this loop condition be to avoid reading past its end?',code:'const items = [10, 20, 30];\nfor (let i = 0; i <= items.length; i++) {\n  console.log(items[i]);\n}',choices:['i < items.length','i > items.length','i === items.length'],answer:0,why:'Indices start at zero and end at length − 1. Use < to stay within bounds.'},
  {lang:'JavaScript',prompt:'Which comparison checks both the value and its type?',code:'const count = "3";\nif (count == 3) {\n  console.log("match");\n}',choices:['count = 3','count === 3','count !== "3"'],answer:1,why:'Strict equality (===) does not coerce a string to a number.'},
  {lang:'Python',prompt:'Which change makes the function return the result instead of printing it?',code:'def double(n):\n    print(n * 2)',choices:['double = n * 2','return n + 2','return n * 2'],answer:2,why:'Returning a value allows the caller to reuse or test it.'},
  {lang:'CSS',prompt:'Which CSS rule makes sizing include padding and borders?',code:'.card {\n  width: 200px;\n  padding: 20px;\n}',choices:['box-sizing: border-box','display: none','position: fixed'],answer:0,why:'With border-box, the declared width includes padding and borders.'},
  {lang:'JavaScript',prompt:'The network request may fail. Which approach handles a rejected promise?',code:'const result = await fetch(url);\nconst data = await result.json();',choices:['Remove await','Wrap in try...catch','Add console.log(url)'],answer:1,why:'A try/catch around awaited work handles thrown errors and rejected promises. Also check HTTP status in real apps.'}
];
export function terminal(command){
  switch(command.trim().toLowerCase()){
    case 'help':return 'Commands: help · about · stack · projects · lab · contact · clear';
    case 'about':return 'Nam Hoai — AI Engineer & Full-Stack Developer. Building useful software with thoughtful design.';
    case 'stack':return 'Python · TypeScript · JavaScript · React · Next.js · PyQt6 · Gemini API · Three.js';
    case 'projects':return 'Focus Pet Pro | Lumina Shopify | Gemini Chatbot | Physics Crossword. Scroll to Selected work for links.';
    case 'lab':return 'Signal Runner — collect signals. Debug Challenge — solve code bugs. You are already in the terminal.';
    case 'contact':return 'Portfolio: https://namth.id.vn · GitHub: https://github.com/hndzgit';
    case 'clear':return '';
    default:return 'Unknown command. Type help to see available commands.';
  }
}
