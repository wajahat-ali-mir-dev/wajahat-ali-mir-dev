export class BreakoutGame {
  constructor(){this.name='BRICK BREAKER';this.status='ready';this.score=0;this.lives=3;this.level=1;this.best=0;this.keys=new Set();this.reset();}
  resetRound(w=960,h=560){this.w=w;this.h=h;this.paddle={x:w/2,y:h-36,w:112,h:13};this.ball={x:w/2,y:h-62,r:8,vx:3.2,vy:-4.2};this.launched=false;}
  reset(){this.resetRound();this.bricks=[];for(let r=0;r<5;r++)for(let c=0;c<10;c++)this.bricks.push({x:75+c*82,y:74+r*28,w:72,h:18,alive:true,color:['#51d8ef','#8c83ff','#ff8eae','#ffc86a','#63e6ad'][r]});}
  start(){this.score=0;this.lives=3;this.level=1;this.reset();this.status='running';}
  pause(){if(this.status==='running')this.status='paused';}
  resume(){if(this.status==='paused')this.status='running';}
  keyDown(k){this.keys.add(k.toLowerCase());if(k===' '&&!this.launched)this.launched=true;}
  keyUp(k){this.keys.delete(k.toLowerCase());}
  pointerMove(x,w){const logicalX=x/w*960;this.paddle.x=Math.max(this.paddle.w/2,Math.min(960-this.paddle.w/2,logicalX));if(!this.launched)this.ball.x=this.paddle.x;}
  pointerDown(){this.launched=true;}
  update(dt,w,h){if(this.status!=='running')return;const s=Math.min(2,dt*60);if(this.keys.has('arrowleft')||this.keys.has('a'))this.paddle.x-=7*s;if(this.keys.has('arrowright')||this.keys.has('d'))this.paddle.x+=7*s;this.paddle.x=Math.max(this.paddle.w/2,Math.min(960-this.paddle.w/2,this.paddle.x));this.paddle.y=524;if(!this.launched){this.ball.x=this.paddle.x;this.ball.y=this.paddle.y-17;return;}
    this.ball.x+=this.ball.vx*s;this.ball.y+=this.ball.vy*s;if(this.ball.x<this.ball.r||this.ball.x>960-this.ball.r)this.ball.vx*=-1;if(this.ball.y<this.ball.r)this.ball.vy=Math.abs(this.ball.vy);
    const p=this.paddle,b=this.ball;if(b.vy>0&&b.y+b.r>=p.y&&b.y-b.r<=p.y+p.h&&b.x>=p.x-p.w/2&&b.x<=p.x+p.w/2){const hit=(b.x-p.x)/(p.w/2);b.vx=hit*5;b.vy=-Math.max(3.4,Math.abs(b.vy));b.y=p.y-b.r-1;}
    for(const brick of this.bricks){if(!brick.alive)continue;if(b.x+b.r>brick.x&&b.x-b.r<brick.x+brick.w&&b.y+b.r>brick.y&&b.y-b.r<brick.y+brick.h){brick.alive=false;this.score+=10;b.vy*=-1;break;}}
    if(b.y>580){this.lives--;if(this.lives<=0)this.status='over';else this.resetRound();}
    if(this.bricks.every(x=>!x.alive)){this.level++;const speed=Math.min(7,4.2+(this.level-1)*.28);this.bricks.forEach(x=>x.alive=true);this.resetRound();this.ball.vx=3.2+(this.level-1)*.18;this.ball.vy=-speed;}
  }
  render(ctx,w,h){const scaleX=w/960,scaleY=h/560;ctx.fillStyle='#050b19';ctx.fillRect(0,0,w,h);ctx.save();for(const brick of this.bricks){if(!brick.alive)continue;ctx.fillStyle=brick.color;ctx.shadowColor=brick.color;ctx.shadowBlur=10;ctx.beginPath();ctx.roundRect(brick.x*scaleX,brick.y*scaleY,brick.w*scaleX,brick.h*scaleY,5);ctx.fill();}ctx.shadowBlur=0;const p=this.paddle,b=this.ball;ctx.fillStyle='#5be4f4';ctx.shadowColor='#5be4f4';ctx.shadowBlur=16;ctx.beginPath();ctx.roundRect((p.x-p.w/2)*scaleX,(p.y)*scaleY,p.w*scaleX,13*scaleY,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(b.x*scaleX,b.y*scaleY,b.r*scaleX,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.restore();if(!this.launched&&this.status==='running'){ctx.fillStyle='#9db4d5';ctx.font='14px monospace';ctx.textAlign='center';ctx.fillText('PRESS SPACE OR TAP TO LAUNCH',w/2,h-70);}}
}
