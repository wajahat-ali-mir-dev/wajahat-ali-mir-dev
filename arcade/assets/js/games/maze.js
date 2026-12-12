const MAP = [
  "####################",
  "#........#.........#",
  "#.##.##..#..##.##..#",
  "#..................#",
  "#.##.#.######.#.##.#",
  "#....#...##...#....#",
  "####.###.##.###.####",
  "#......#....#......#",
  "#.####.#.##.#.####.#",
  "#..................#",
  "#........#.........#",
  "####################"
];
const DIRS = {ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
const tileKey=(x,y)=>`${x},${y}`;
export class MazeGame {
  constructor(){this.name='MAZE MUNCH';this.status='ready';this.score=0;this.lives=3;this.level=1;this.best=0;this.reset();}
  reset(){this.player={x:1,y:1};this.dir=[0,0];this.nextDir=[0,0];this.ghosts=[{x:18,y:1,c:'#ff6b8a'},{x:18,y:10,c:'#62d9ff'},{x:1,y:10,c:'#b49aff'}];this.pellets=new Set();for(let y=0;y<MAP.length;y++)for(let x=0;x<MAP[y].length;x++)if(MAP[y][x]==='.'&&!(x===1&&y===1))this.pellets.add(tileKey(x,y));this.moveTimer=0;this.ghostTimer=0;this.invuln=0;}
  start(){this.score=0;this.lives=3;this.level=1;this.reset();this.status='running';}
  pause(){if(this.status==='running')this.status='paused';}
  resume(){if(this.status==='paused')this.status='running';}
  keyDown(key){const d=DIRS[key]||DIRS[key.toLowerCase()];if(d)this.nextDir=d;}
  keyUp(){}
  pointerMove(){}
  isOpen(x,y){return MAP[y]?.[x]!==undefined&&MAP[y][x]!=='#';}
  step(entity,dir){const nx=entity.x+dir[0],ny=entity.y+dir[1];if(this.isOpen(nx,ny)){entity.x=nx;entity.y=ny;return true;}return false;}
  update(dt){if(this.status!=='running')return;this.invuln=Math.max(0,this.invuln-dt);this.moveTimer+=dt;this.ghostTimer+=dt;
    if(this.moveTimer>.13){this.moveTimer=0;if(this.step(this.player,this.nextDir))this.dir=this.nextDir;else this.step(this.player,this.dir);const k=tileKey(this.player.x,this.player.y);if(this.pellets.delete(k))this.score+=10;if(this.pellets.size===0){this.score+=250;this.level++;this.reset();}}
    if(this.ghostTimer>.24){this.ghostTimer=0;for(const g of this.ghosts){const opts=[[0,-1],[0,1],[-1,0],[1,0]].filter(d=>this.isOpen(g.x+d[0],g.y+d[1]));opts.sort((a,b)=>{const da=Math.abs(g.x+a[0]-this.player.x)+Math.abs(g.y+a[1]-this.player.y);const db=Math.abs(g.x+b[0]-this.player.x)+Math.abs(g.y+b[1]-this.player.y);return Math.random()<.68?da-db:Math.random()-.5;});if(opts[0]){g.x+=opts[0][0];g.y+=opts[0][1];}}}
    if(this.invuln<=0&&this.ghosts.some(g=>g.x===this.player.x&&g.y===this.player.y)){this.lives--;if(this.lives<=0)this.status='over';else{this.player={x:1,y:1};this.ghosts=[{x:18,y:1,c:'#ff6b8a'},{x:18,y:10,c:'#62d9ff'},{x:1,y:10,c:'#b49aff'}];this.invuln=1.7;}}
  }
  render(ctx,w,h){ctx.fillStyle='#050b19';ctx.fillRect(0,0,w,h);const tw=Math.min(w/20,h/12),ox=(w-tw*20)/2,oy=(h-tw*12)/2;ctx.save();ctx.translate(ox,oy);
    for(let y=0;y<12;y++)for(let x=0;x<20;x++){const px=x*tw,py=y*tw;if(MAP[y][x]==='#'){ctx.fillStyle='#102a56';ctx.strokeStyle='#2865a8';ctx.lineWidth=1.2;ctx.beginPath();ctx.roundRect(px+1,py+1,tw-2,tw-2,5);ctx.fill();ctx.stroke();}else if(this.pellets.has(tileKey(x,y))){ctx.fillStyle='#b8edff';ctx.shadowColor='#42dfff';ctx.shadowBlur=6;ctx.beginPath();ctx.arc(px+tw/2,py+tw/2,Math.max(2,tw*.085),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}}
    ctx.fillStyle='#ffe05d';ctx.shadowColor='#ffe05d';ctx.shadowBlur=14;ctx.beginPath();const px=this.player.x*tw+tw/2,py=this.player.y*tw+tw/2;const angle=this.dir[0]===-1?Math.PI:this.dir[0]===1?0:this.dir[1]===-1?-Math.PI/2:Math.PI/2;ctx.moveTo(px,py);ctx.arc(px,py,tw*.39,angle+.38,angle+Math.PI*2-.38);ctx.closePath();ctx.fill();ctx.shadowBlur=0;
    for(const g of this.ghosts){ctx.fillStyle=g.c;ctx.shadowColor=g.c;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(g.x*tw+tw/2,g.y*tw+tw/2,tw*.34,Math.PI,0);ctx.lineTo(g.x*tw+tw*.84,g.y*tw+tw*.85);ctx.lineTo(g.x*tw+tw*.66,g.y*tw+tw*.75);ctx.lineTo(g.x*tw+tw*.5,g.y*tw+tw*.85);ctx.lineTo(g.x*tw+tw*.33,g.y*tw+tw*.75);ctx.lineTo(g.x*tw+tw*.16,g.y*tw+tw*.85);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#071225';ctx.beginPath();ctx.arc(g.x*tw+tw*.39,g.y*tw+tw*.43,tw*.055,0,Math.PI*2);ctx.arc(g.x*tw+tw*.61,g.y*tw+tw*.43,tw*.055,0,Math.PI*2);ctx.fill();}
    ctx.restore();if(this.status==='ready'||this.status==='paused'||this.status==='over'){ctx.fillStyle='rgba(5,11,25,.3)';ctx.fillRect(0,0,w,h);}
  }
}
