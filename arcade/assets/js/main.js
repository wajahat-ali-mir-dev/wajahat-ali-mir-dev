import { MazeGame } from './games/maze.js';
import { BreakoutGame } from './games/breakout.js';
import { SpaceGame } from './games/space.js';

const canvas=document.querySelector('#game');
const ctx=canvas.getContext('2d',{alpha:false});
const $=s=>document.querySelector(s);
const games={maze:new MazeGame(),breakout:new BreakoutGame(),space:new SpaceGame()};
const labels={maze:'MAZE MUNCH',breakout:'BRICK BREAKER',space:'ORBIT DEFENDER'};
const guides={
 maze:['Find your way through the maze.','Collect every energy dot and avoid the roaming sentries. Clear the board to advance your score. You have three lives.','MOVE ↑ ↓ ← → OR W A S D'],
 breakout:['Break every brick without losing the ball.','Move the paddle to bounce the ball into the brick field. The ball launches with Space or a tap. Clear all bricks to advance.','MOVE ← → OR A / D · SPACE TO LAUNCH'],
 space:['Clear the incoming formation.','Move your ship, line up your shots and clear every enemy wave. Avoid enemy contact and keep your three lives.','MOVE WASD / ARROWS · SPACE TO FIRE']
};
let current='maze',last=0,raf=0,overlayVisible=true;
const game=()=>games[current];
function dimensions(){const r=canvas.getBoundingClientRect();return {w:r.width||960,h:r.height||560};}
function fit(){const {w,h}=dimensions();const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
function scoreText(n){return String(Math.max(0,Math.floor(n))).padStart(6,'0');}
function bestFor(id){try{return Number(localStorage.getItem(`wajahat-arcade-best-${id}`)||0);}catch{return 0;}}
function saveBest(){try{const g=game(),b=bestFor(current);if(g.score>b){localStorage.setItem(`wajahat-arcade-best-${current}`,String(g.score));}}catch{}}
function updateHud(){const g=game();$('#score').textContent=scoreText(g.score);$('#best').textContent=scoreText(Math.max(g.best,bestFor(current)));$('#lives').textContent=String(g.lives).padStart(2,'0');$('#level').textContent=String(g.level).padStart(2,'0');$('#game-label').textContent=labels[current];$('#status').textContent=g.status.toUpperCase();$('#pause-btn').textContent=g.status==='paused'?'▶ RESUME':'Ⅱ PAUSE';$('#pause-btn').disabled=g.status==='ready'||g.status==='over';}
function showOverlay(title,copy,button='START GAME'){overlayVisible=true;$('#overlay').classList.remove('hidden');$('#overlay-title').textContent=title;$('#overlay-copy').textContent=copy;$('#overlay-start').innerHTML=`${button} <span>→</span>`;}
function hideOverlay(){overlayVisible=false;$('#overlay').classList.add('hidden');}
function updateGuide(){const [title,copy]=guides[current];const controls={maze:'MOVE <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> OR <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>',breakout:'MOVE <kbd>←</kbd><kbd>→</kbd> OR <kbd>A</kbd>/<kbd>D</kbd> · <kbd>SPACE</kbd> TO LAUNCH',space:'MOVE <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / ARROWS · <kbd>SPACE</kbd> TO FIRE'};$('#instructions-title').textContent=title;$('#instructions-text').textContent=copy;$('#control-description').innerHTML=controls[current];}
function draw(){const {w,h}=dimensions();ctx.clearRect(0,0,w,h);game().render(ctx,w,h);}
function loop(t){const dt=Math.min(.04,(t-last)/1000||0);last=t;const g=game();if(g.status==='running'){g.update(dt,dimensions().w,dimensions().h);if(g.status==='over'){saveBest();showOverlay('GAME OVER',`Final score: ${g.score}. Your best: ${Math.max(g.score,bestFor(current))}.`,'PLAY AGAIN');}else saveBest();}draw();updateHud();raf=requestAnimationFrame(loop);}
function choose(id){if(!games[id]||id===current)return;games[current].pause();current=id;const buttons=document.querySelectorAll('[data-game]');buttons.forEach(b=>{const active=b.dataset.game===id;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});game().status='ready';game().best=bestFor(id);updateGuide();updateHud();showOverlay('READY?',`Load ${labels[id].toLowerCase()} and try to beat your best score.`);draw();}
function start(){const g=game();if(g.status==='over'||g.status==='ready')g.start();else if(g.status==='paused')g.resume();hideOverlay();updateHud();}
function togglePause(){const g=game();if(g.status==='running'){g.pause();showOverlay('PAUSED','Take a breath. Resume when ready.','RESUME');}else if(g.status==='paused'){g.resume();hideOverlay();}}
function restart(){game().start();hideOverlay();updateHud();draw();}
document.querySelectorAll('[data-game]').forEach(b=>b.addEventListener('click',()=>choose(b.dataset.game)));
$('#overlay-start').addEventListener('click',()=>{if(game().status==='paused')togglePause();else start();});
$('#pause-btn').addEventListener('click',togglePause);$('#restart-btn').addEventListener('click',restart);
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(e.key==='Escape'){togglePause();return;}game().keyDown(e.key);});
window.addEventListener('keyup',e=>game().keyUp(e.key));
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();game().pointerMove?.(e.clientX-r.left,e.clientY-r.top,r.width,r.height);});
canvas.addEventListener('pointerdown',()=>game().pointerDown?.());
const directionFor={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',fire:' '};
document.querySelectorAll('[data-pad]').forEach(btn=>{const press=e=>{e.preventDefault();const key=directionFor[btn.dataset.pad];if(key)game().keyDown(key);};const release=e=>{e.preventDefault();const key=directionFor[btn.dataset.pad];if(key)game().keyUp(key);};btn.addEventListener('pointerdown',press);btn.addEventListener('pointerup',release);btn.addEventListener('pointerleave',release);btn.addEventListener('pointercancel',release);});
const params=new URLSearchParams(location.search);if(games[params.get('game')])choose(params.get('game'));
if('ResizeObserver'in window){new ResizeObserver(fit).observe(canvas);}else window.addEventListener('resize',fit);
games.maze.best=bestFor('maze');fit();showOverlay('READY?','Press start when you are ready.');updateHud();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
