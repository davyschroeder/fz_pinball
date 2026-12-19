/* Pinball: a 1-bit pinball table for the Flipper Zero, playable in the browser.
   The Flipper is held upright, screen on top: 64 pixels wide, 128 high. Its Down and Up keys are then on
   the left and right, and they are the flippers. The table is higher than the screen (64 x 192): the view
   scrolls with the ball.
   The Flipper version (C) lives in github.com/davyschroeder/fz_pinball. Same table, same rules.
   The table itself (walls, bumpers, picture) is made by tools/table.py in that repository. */
{
/*TABLE-BEGIN*/
const TABLE={"W":64,"H":192,"lines":[[0,191,0,18,0,0,20],[0,18,0,15,0,0,15],[0,15,1,12,0,0,15],[1,12,3,9,0,0,15],[3,9,5,7,0,0,15],[5,7,7,5,0,0,15],[7,5,10,3,0,0,15],[10,3,13,2,0,0,15],[13,2,16,2,0,0,15],[16,2,47,2,0,0,20],[47,2,50,2,0,0,15],[50,2,53,3,0,0,15],[53,3,56,5,0,0,15],[56,5,58,7,0,0,15],[58,7,60,9,0,0,15],[60,9,62,12,0,0,15],[62,12,63,15,0,0,15],[63,15,63,18,0,0,15],[63,18,63,191,0,0,20],[56,191,56,18,0,0,20],[40,2,43,2,1,0,15],[43,2,46,3,1,0,15],[46,3,49,5,1,0,15],[49,5,51,7,1,0,15],[51,7,53,9,1,0,15],[53,9,55,12,1,0,15],[55,12,56,15,1,0,15],[56,15,56,18,1,0,15],[8,18,8,60,0,0,20],[48,18,48,60,0,0,20],[18,14,18,24,0,0,30],[28,14,28,24,0,0,30],[38,14,38,24,0,0,30],[28,62,45,71,0,0,20],[45,71,34,96,0,0,20],[34,96,32,92,0,0,20],[32,92,32,84,0,0,20],[32,84,24,84,0,0,20],[24,84,24,92,0,0,20],[24,92,22,96,0,0,20],[22,96,11,71,0,0,20],[11,71,28,62,0,0,20],[0,99,6,107,0,0,20],[6,107,0,107,0,0,20],[56,99,50,107,0,0,20],[50,107,56,107,0,0,20],[2,110,2,115,3,0,50],[54,110,54,115,3,3,50],[2,118,2,123,3,1,50],[54,118,54,123,3,4,50],[2,126,2,131,3,2,50],[54,126,54,131,3,5,50],[7,146,7,191,0,0,30],[49,146,49,191,0,0,30],[7,154,12,172,2,0,30],[49,154,44,172,2,1,30],[12,177,23,191,0,0,20],[44,177,33,191,0,0,20],[56,184,63,184,4,0,0]],"bumpers":[[18,35,4.5],[38,35,4.5],[28,48,4.5]],"lanes":[[13,19],[23,19],[33,19],[43,19]],"laneHalf":5,"laneX":59.5,"plungerY":184,"pivotL":[12,174],"pivotR":[44,174],"field":56,"spinY":44,"loopY":22,"scoop":[28,88],"jitter":[9,-13,4,-7,13,-4,7,-9],"post":[28,181],"ramp":[[28,90],[28,77],[26.5,72.5],[23,70.5],[19,71],[16,74],[15,78],[15,147]],"rampLen":[0.0,13.0,17.74,21.77,25.8,30.04,34.16,103.16],"rampLock":4,"rampLamps":[[37,72],[40,77],[37,82]],"bg":"ffffffffffffffffffffffffffffffffffffffffffffffffff0f00000020f0ffff0300000000c1ffff000000000002ff7f000000000004fe3f000000000008fc1f000000000010f80f000000000020f007000000000040e007000000000000e003000000000000c003000000000080c001000e38e00000810100041040000080010004104000008101000410400000808173c411479c038101514411451401810171c411471c0181010104104000018101010410400001810101041040000181010104104000018101010000000001810101000000000181010100000000018101010000000001810101000000000181010100000000018101010e00e00001810181310018030181018120000802018101414e00e404018101414e00e404018101414e00e40401810181200008020181018131001803018101010e00e000018101010000000001810101000000000181010100000000018101010000000001818301003800000181010100c60000018101010082000001810101003901000181010100390100018101010039010001810101008200000181010100c600000181010100380000018101010000000001810101000000000181010100000000018101010000000001810101000000000181010100000000018101010000000001810101000000000181010000000000008101000010000000810100007c00000081010000ff010000810100c0ff070000810100f0ff1f0000810100fcff7f000081010003fcff01008101c001f8ff07008101f000f0ff1f0081017800e08f3f0081013800c0af3f0081011000c08f1f00810110f0c0ff1f00810120f880ff0f00810128f8817f0c00810140fc817f0500810148fc817f0400810180fc81ff0300810188fc81ff0300810180fc818f0300810108fd81af0100810100ff818f0100810108fe81ff0000810100fe01ff0000810108fc397f0000810100fc457f0000810108fc457f0000810100f8453f0000810108f8393f0000810100f0011f0000810108f8011f0000810100e0000f0000810108e8000e000081010040000600008101084800040000810100000000000081010808000000008101000000000000810308080000008081070000000000c081070808000000c0810f0000100000e0811f0808280000f0813f0000440000f8813f0808000000f8817f0000000000fc810108381038000081010018283000008101082844280000810100400004000081010808000000008101000000000000810108080000000081010000000000008101080800000000810100000000000081010808010100008101008001030000810108c801070000810100800103000081010808010100008101000000000000810108080000000081010000000000008101080800000000810100001000000081010808280000008101000010000000810108080000000081010000000000008101080800000000810100000000000081010808000000008101008000020000810108480105000081010080000200008101080800000000810100000000000081010808000000008101000000000000810108080000000081010000100000008101080828000000810100001000000081810808000000028181000000000002818100000000000281810000000000028181000000000002818100000000000281810000000000028181000000000002818100000000000281810000000000028181010000000003818101000000000381810100000000038181010000000003818103000000800381810300000080038181030000008003818107000000c003818107000000c003818107000000c003818107000000c00381810f000000e00381810f000000e00381810f000000e00381810f000000e00381811f000000f00381811f000000f00381813f000000f80381813f000000f80381813f000000f80381810f000000e00381811f000000f00381813f000000f80381817f000000fc0381817f000000fc038181ff000000fe038181ff010000ff038181ff030080ff038181ff0700c0ff038181ff0700c0ff038181ff0f00e0ff038181ff1f00f0ff038181ff3f00f8ff038181ff3f00f8ff038181ff7f00fcff038181ffff00feff0381"};
/*TABLE-END*/

/* ---------- the game, without any browser parts (also runs in Node for testing) ---------- */
const W=64,H=128;            /* the upright screen */
const BAR=8,VIEW=H-BAR;      /* the score bar, and the rows of the table that fit under it */
const TH=TABLE.H,CAM_MAX=TH-VIEW; /* the table is higher than that: the view scrolls with the ball */
const R=2.5;                 /* ball radius */
const NB=3;                  /* most balls in play at once */
const GRAV=140;              /* pixels per second squared down the table */
const SUB=4,DT=1/240;        /* 60 frames a second, 4 physics steps per frame */
const VMAX=380;
const FLEN=12.5,FRAD=1.5;    /* flipper length and half thickness */
const REST=28*Math.PI/180,RAISED=-28*Math.PI/180;
const W_UP=24,W_DOWN=14;     /* flipper speed in radians per second */
const BUMP_KICK=150,SLING_KICK=100,SLING_MIN=55;
const LAUNCH_MIN=225,LAUNCH_MAX=255;
const SAVE_FRAMES=8*60;      /* ball save after a ball comes into play */
const KICK_UP=135,KICK_LOB=90,KICK_SIDE=22; /* a kickback shoots the ball up its outlane and then lobs it to the other flipper */
const JACKPOT=500,POT_STEP=25; /* what the scoop pays at least, and what every bumper hit and spinner turn adds */
const NEST_FRAMES=8*60;      /* after this long with the bumpers they stop kicking until the ball has left */
const RAMP_MIN=175;          /* a ball that comes up into the cup at least this fast takes the ramp; a slower one drops into the scoop */
const RAMP_CRUISE=75;        /* the speed a ball settles to on the ramp */
const RAMP_SHOTS=3;          /* so many ramp shots start a multiball */
const LOCK_FRAMES=150;       /* the ball waits this long on the ramp while the other balls come into play */
const MB_SAVE=10*60;
const POST_FRAMES=20*60;     /* how long the post between the flippers stays up */
const POST_R=1.5;         /* ball save at the start of a multiball */
const WALL=0,GATE=1,SLING=2,TARGET=3,PLUNGER=4;
/* a bumper never kicks exactly straight: every hit is turned by the next of these angles (degrees),
   so a ball cannot keep bouncing up and down on one spot */
const JITTER=TABLE.jitter.map(d=>[Math.cos(d*Math.PI/180),Math.sin(d*Math.PI/180)]);

function makePinball(rand){
 const T=TABLE,L=T.lines,NL=T.lanes.length,FIELD=T.field,RP=T.ramp,RL=T.rampLen,RTOT=RL[RL.length-1];
 const mkBall=()=>({x:0,y:0,vx:0,vy:0,py:0,live:false,inLane:false,hold:0,kick:0,nestT:0,stuckT:0,autoT:0,
  ramp:false,rs:0,rv:0,lock:0,laneIn:T.lanes.map(()=>false)});
 const g={st:'title',tick:0,score:0,best:0,balls:3,ballNo:1,mult:1,
  b:[mkBall(),mkBall(),mkBall()],queue:0,serveT:0,
  charge:0,charging:false,needRelease:false,
  la:REST,lw:0,ra:REST,rw:0,
  lit:T.lanes.map(()=>false),skill:-1,skillOn:false,
  up:[true,true,true,true,true,true],bankT:[0,0],banks:[false,false],extra:false,
  kb:[true,true],kbT:[0,0],
  saveT:0,bumpT:[0,0,0],bumpCool:[0,0,0],bumpN:0,slingT:[0,0],laneT:0,
  spin:0,spinPh:0,loopT:[0,0],
  jackpot:JACKPOT,potLit:true,scoopT:0,
  ramps:0,mb:false,postT:0,
  msg:'',msgT:0,waitT:0,playT:0,newBest:false,
  cam:CAM_MAX,
  ev:[]};

 function say(m,t){g.msg=m;g.msgT=t||80}
 function add(p){g.score+=p*g.mult}
 /* a ball on the plunger; auto > 0: it is shot into play by itself after so many frames */
 function putBall(auto){
  for(const b of g.b)if(!b.live){
   b.x=T.laneX;b.y=b.py=T.plungerY-R;b.vx=b.vy=0;b.live=true;b.inLane=true;
   b.hold=b.kick=b.nestT=b.stuckT=b.lock=0;b.autoT=auto;b.ramp=false;b.laneIn.fill(false);
   return;
  }
 }
 /* a new turn: one ball on the plunger */
 function serve(){
  for(const b of g.b)b.live=false;
  g.queue=0;g.serveT=0;g.charge=0;g.charging=false;g.needRelease=true;
  g.lit.fill(false);g.skill=(rand()*NL)|0;g.skillOn=true;
  g.kb=[true,true];g.saveT=0;g.playT=0;
  putBall(0);
 }
 function newGame(){
  g.st='play';g.score=0;g.balls=3;g.ballNo=1;g.mult=1;g.newBest=false;g.extra=false;g.jackpot=JACKPOT;g.potLit=true;
  g.up.fill(true);g.bankT=[0,0];g.banks=[false,false];
  g.bumpT=[0,0,0];g.bumpN=0;g.slingT=[0,0];g.kbT=[0,0];g.loopT=[0,0];g.spin=0;g.spinPh=0;g.scoopT=0;
  g.ramps=0;g.mb=false;g.postT=0;
  g.msgT=0;g.waitT=0;g.laneT=0;g.la=g.ra=REST;
  serve();say('BALL 1',70);g.ev.push('start');
 }
 function launch(b,power){
  /* the plunger snaps back to its rest position and takes the ball with it */
  b.y=T.plungerY-R;b.vy=-(LAUNCH_MIN+(LAUNCH_MAX-LAUNCH_MIN)*power);b.vx=0;g.charge=0;g.charging=false;g.ev.push('launch');
 }
 /* the flippers also shift the lights of the top lanes sideways */
 function rotateLanes(dir){
  if(dir<0){g.lit.push(g.lit.shift());if(g.skillOn)g.skill=(g.skill+NL-1)%NL}
  else{g.lit.unshift(g.lit.pop());if(g.skillOn)g.skill=(g.skill+1)%NL}
 }
 function laneHit(i){
  if(g.skillOn){
   g.skillOn=false;
   if(i===g.skill){add(1000);say('SKILL SHOT',90);g.ev.push('skill')}
  }
  if(!g.lit[i]){g.lit[i]=true;add(50);g.ev.push('lane')}else add(10);
  if(g.lit.every(v=>v)){
   g.lit.fill(false);g.laneT=40;add(500);
   if(g.mult<5){g.mult++;say('BONUS X'+g.mult,90)}
   g.ev.push('mult');
  }
 }
 function targetHit(id){
  g.up[id]=false;add(150);g.skillOn=false;g.ev.push('target');
  const k=id<3?0:1,o=k*3;
  if(!g.up[o]&&!g.up[o+1]&&!g.up[o+2]){
   /* a finished bank lights the kickback on its own side again; both banks in one ball: extra ball */
   add(g.kb[k]?1000:500);g.bankT[k]=50;g.banks[k]=true;g.kb[k]=true;g.postT=POST_FRAMES;
   if(g.banks[0]&&g.banks[1]&&!g.extra){g.extra=true;g.balls++;say('EXTRA BALL',110);g.ev.push('extra')}
   else{say('KICKBACK LIT',90);g.ev.push('bank')}
  }
 }
 function payJackpot(){say('JACKPOT '+g.jackpot*g.mult,100);add(g.jackpot);g.jackpot=JACKPOT;g.ev.push('jackpot')}
 /* the ball takes the ramp. Three ramp shots start a multiball: the ball waits on the ramp while two more
    are shot into play. During a multiball every ramp shot pays the jackpot. */
 function enterRamp(b){
  b.ramp=true;b.rs=Math.max(0,RP[0][1]-b.y);b.rv=Math.min(300,-b.vy);b.vx=b.vy=0;b.kick=0;g.skillOn=false;
  if(g.mb){payJackpot();return}
  if(++g.ramps>=RAMP_SHOTS){
   add(1000);g.mb=true;g.postT=POST_FRAMES;b.lock=LOCK_FRAMES;g.queue+=NB-1;g.serveT=20;g.potLit=true;
   if(g.saveT<MB_SAVE)g.saveT=MB_SAVE;
   say('MULTIBALL',150);g.ev.push('multiball');
  }else{add(400);say('RAMP '+g.ramps+' OF '+RAMP_SHOTS,70);g.ev.push('ramp')}
 }
 /* one frame of a ball on the ramp: it follows the track and touches nothing else */
 function rampMove(b){
  if(b.lock>0&&b.rs>=RL[T.rampLock]){b.rs=RL[T.rampLock];b.lock--}
  else{b.rv+=(RAMP_CRUISE-b.rv)*0.08;b.rs+=b.rv/60}
  if(b.rs>=RTOT){const e=RP[RP.length-1];b.ramp=false;b.x=e[0];b.y=b.py=e[1];b.vx=0;b.vy=b.rv;return}
  let i=0;while(b.rs>=RL[i+1])i++;
  const t=(b.rs-RL[i])/(RL[i+1]-RL[i]),dx=RP[i+1][0]-RP[i][0],dy=RP[i+1][1]-RP[i][1],il=b.rv/(RL[i+1]-RL[i]);
  b.x=RP[i][0]+dx*t;b.y=RP[i][1]+dy*t;b.vx=dx*il;b.vy=dy*il;
 }

 /* ball against a line; returns true when it touched */
 function hitLine(b,l,x1,y1,x2,y2){
  const dx=x2-x1,dy=y2-y1,len2=dx*dx+dy*dy;
  let t=((b.x-x1)*dx+(b.y-y1)*dy)/len2;
  /* a gate is a bent row of lines: a ball past the end of one piece is the business of the next piece */
  if(l[4]===GATE&&(t<0||t>1))return false;
  if(t<0)t=0;else if(t>1)t=1;
  const ox=b.x-(x1+t*dx),oy=b.y-(y1+t*dy),d2=ox*ox+oy*oy;
  if(d2>=R*R)return false;
  let d=Math.sqrt(d2),nx,ny;
  if(d>1e-4){nx=ox/d;ny=oy/d}else{d=0;const il=1/Math.sqrt(len2);nx=-dy*il;ny=dx*il}
  let vn=b.vx*nx+b.vy*ny;
  /* a gate is one way: it only stops a ball that is on its right-hand side and moves towards it */
  if(l[4]===GATE&&(dx*(b.y-y1)-dy*(b.x-x1)<=0||vn>=0))return false;
  b.x+=nx*(R-d);b.y+=ny*(R-d);
  if(vn>=0)return true;
  const sp=-vn;
  let e=sp<22?0:l[6]/100;
  if(l[4]===SLING&&sp>SLING_MIN){
   const out=Math.max(e*sp,SLING_KICK);
   b.vx+=(sp+out)*nx;b.vy+=(sp+out)*ny;
   g.slingT[l[5]]=8;add(10);g.skillOn=false;g.ev.push('sling');
   return true;
  }
  b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;
  if(l[4]===TARGET&&sp>12)targetHit(l[5]);
  return true;
 }
 function hitBumper(b,i){
  const c=T.bumpers[i],ox=b.x-c[0],oy=b.y-c[1],rr=R+c[2],d2=ox*ox+oy*oy;
  if(d2>=rr*rr)return;
  let d=Math.sqrt(d2),nx=0,ny=-1;
  if(d>1e-4){nx=ox/d;ny=oy/d}
  b.x+=nx*(rr-d);b.y+=ny*(rr-d);
  const vn=b.vx*nx+b.vy*ny;
  if(vn>=0)return;
  if(b.nestT>NEST_FRAMES){b.vx-=1.3*vn*nx;b.vy-=1.3*vn*ny;return} /* tired: just a post */
  b.vx-=vn*nx;b.vy-=vn*ny;
  const j=JITTER[g.bumpN++%JITTER.length];
  b.vx+=BUMP_KICK*(nx*j[0]-ny*j[1]);b.vy+=BUMP_KICK*(nx*j[1]+ny*j[0]);
  if(g.bumpCool[i]===0){g.bumpCool[i]=4;g.bumpT[i]=8;add(100);g.jackpot+=POT_STEP;g.skillOn=false;g.ev.push('bumper')}
 }
 /* ball against a flipper: side is +1 for the left one, -1 for the right one (mirrored) */
 function hitFlipper(b,px,py,a,w,side){
  const dx=side*Math.cos(a)*FLEN,dy=Math.sin(a)*FLEN;
  let t=((b.x-px)*dx+(b.y-py)*dy)/(FLEN*FLEN);if(t<0)t=0;else if(t>1)t=1;
  const cx=px+t*dx,cy=py+t*dy,ox=b.x-cx,oy=b.y-cy,rr=R+FRAD,d2=ox*ox+oy*oy;
  if(d2>=rr*rr)return;
  let d=Math.sqrt(d2),nx=0,ny=-1;
  if(d>1e-4){nx=ox/d;ny=oy/d}
  b.x+=nx*(rr-d);b.y+=ny*(rr-d);
  /* how fast the flipper surface moves at the point of contact */
  const rx=cx-px,ry=cy-py,sx=-side*w*ry,sy=side*w*rx;
  const vn=(b.vx-sx)*nx+(b.vy-sy)*ny;
  if(vn>=0)return;
  const e=-vn<22?0:0.25;
  b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;
 }
 /* the post between the flippers, while it is up */
 function hitPost(b){
  const ox=b.x-T.post[0],oy=b.y-T.post[1],rr=R+POST_R,d2=ox*ox+oy*oy;
  if(d2>=rr*rr)return;
  let d=Math.sqrt(d2),nx=0,ny=-1;
  if(d>1e-4){nx=ox/d;ny=oy/d}
  b.x+=nx*(rr-d);b.y+=ny*(rr-d);
  const vn=b.vx*nx+b.vy*ny;
  if(vn>=0)return;
  const e=-vn<22?0:0.3;
  b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;
 }
 /* two balls against each other; a ball that the scoop holds does not move */
 function hitBall(p,q){
  const ox=q.x-p.x,oy=q.y-p.y,d2=ox*ox+oy*oy;
  if(d2>=4*R*R)return;
  let d=Math.sqrt(d2),nx=1,ny=0;
  if(d>1e-4){nx=ox/d;ny=oy/d}
  const ov=2*R-d,vn=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;
  if(q.hold>0){p.x-=nx*ov;p.y-=ny*ov;if(vn>0){p.vx-=1.5*vn*nx;p.vy-=1.5*vn*ny}return}
  if(p.hold>0){q.x+=nx*ov;q.y+=ny*ov;if(vn>0){q.vx+=1.5*vn*nx;q.vy+=1.5*vn*ny}return}
  p.x-=nx*ov/2;p.y-=ny*ov/2;q.x+=nx*ov/2;q.y+=ny*ov/2;
  if(vn>0){const k=0.9*vn;p.vx-=k*nx;p.vy-=k*ny;q.vx+=k*nx;q.vy+=k*ny}
 }
 function plungerY(){return T.plungerY+5*g.charge}

 /* one physics step of 1/240 s */
 function step(left,right){
  /* flippers */
  let t=left?RAISED:REST,p=g.la;
  if(g.la>t)g.la=Math.max(t,g.la-W_UP*DT);else if(g.la<t)g.la=Math.min(t,g.la+W_DOWN*DT);
  g.lw=(g.la-p)/DT;
  t=right?RAISED:REST;p=g.ra;
  if(g.ra>t)g.ra=Math.max(t,g.ra-W_UP*DT);else if(g.ra<t)g.ra=Math.min(t,g.ra+W_DOWN*DT);
  g.rw=(g.ra-p)/DT;
  for(const b of g.b){
   if(!b.live||b.hold>0||b.ramp)continue;
   b.vy+=GRAV*DT;
   b.x+=b.vx*DT;b.y+=b.vy*DT;
   for(let pass=0;pass<2;pass++){
    for(let i=0;i<L.length;i++){
     const l=L[i];
     /* only the lines at the height of the ball */
     if(l[4]!==PLUNGER&&(b.y<Math.min(l[1],l[3])-R||b.y>Math.max(l[1],l[3])+R))continue;
     if(l[4]===TARGET&&!g.up[l[5]])continue;
     if(l[4]===PLUNGER){const y=plungerY();hitLine(b,l,l[0],y,l[2],y)}
     else hitLine(b,l,l[0],l[1],l[2],l[3]);
    }
    for(let i=0;i<T.bumpers.length;i++)hitBumper(b,i);
    hitFlipper(b,T.pivotL[0],T.pivotL[1],g.la,g.lw,1);
    hitFlipper(b,T.pivotR[0],T.pivotR[1],g.ra,g.rw,-1);
    if(g.postT>0)hitPost(b);
   }
   const v2=b.vx*b.vx+b.vy*b.vy;
   if(v2>VMAX*VMAX){const s=VMAX/Math.sqrt(v2);b.vx*=s;b.vy*=s}
   /* top lanes */
   for(let i=0;i<NL;i++){
    const inside=Math.abs(b.x-T.lanes[i][0])<T.laneHalf-0.5&&Math.abs(b.y-T.lanes[i][1])<3;
    if(inside&&!b.laneIn[i])laneHit(i);
    b.laneIn[i]=inside;
   }
   /* the cup in the island: a fast ball takes the ramp, a slower one drops into the scoop,
      which pays the jackpot when it is lit */
   if(!b.inLane&&Math.abs(b.y-T.scoop[1])<4){
    const off=Math.abs(b.x-T.scoop[0]);
    if(b.vy<-RAMP_MIN&&off<3.5)enterRamp(b);
    else if(off<2&&g.scoopT===0&&!g.b.some(o=>o.live&&o.hold>0)){
     b.hold=60;b.x=T.scoop[0];b.y=T.scoop[1];b.vx=b.vy=0;g.skillOn=false;
     if(g.potLit){payJackpot();g.potLit=g.mb}
     else{add(200);g.ev.push('scoop')}
    }
   }
  }
  for(let i=0;i<NB;i++)for(let j=i+1;j<NB;j++){
   const p=g.b[i],q=g.b[j];
   if(p.live&&q.live&&!p.ramp&&!q.ramp&&!(p.hold>0&&q.hold>0))hitBall(p,q);
  }
 }

 /* one frame (1/60 s). keys: left, right, plunge are held states; ok, back are presses this frame */
 function frame(k){
  g.tick++;
  if(g.st==='title'){
   g.cam+=(CAM_MAX*(0.5+0.5*Math.cos(g.tick*0.006))-g.cam)*0.1; /* the view drifts over the whole table */
   if(k.ok)newGame();
   return;
  }
  if(g.st==='pause'){if(k.ok||k.back){g.st='play';g.needRelease=true;g.ev.push('click')}return}
  if(g.st==='over'){if(k.ok&&g.tick>40)newGame();else if(k.back)g.st='title';return}
  if(k.back){g.st='pause';g.ev.push('click');return}
  if(k.leftDown){rotateLanes(-1);g.ev.push('flip')}
  if(k.rightDown){rotateLanes(1);g.ev.push('flip')}
  /* the turn is over: the next ball, or the end of the game */
  if(g.waitT>0&&--g.waitT===0){
   if(g.balls>0){g.mult=1;g.banks=[false,false];g.ballNo++;serve();say('BALL '+g.ballNo,70)}
   else{
    g.st='over';g.tick=0;
    if(g.score>g.best){g.best=g.score;g.newBest=true}
    g.ev.push('over');
    return;
   }
  }
  /* balls that still have to come into play (a saved ball, a multiball): one at a time, when the lane is free */
  if(g.queue>0&&!g.b.some(b=>b.live&&b.inLane)){
   if(g.serveT>0)g.serveT--;else{putBall(20);g.queue--;g.serveT=30}
  }
  /* plunger: hold to pull, let go to shoot.
     A key that was already down when the ball arrived (the OK that started the game) does not pull. */
  if(!k.plunge)g.needRelease=false;
  let rb=null;
  for(const b of g.b)if(b.live&&b.inLane&&b.autoT===0&&b.y>plungerY()-R-1.5&&Math.abs(b.vy)<25){rb=b;break}
  if(rb){
   if(k.plunge&&!g.needRelease){g.charging=true;g.charge=Math.min(1,g.charge+1/55)}
   else if(g.charging)launch(rb,g.charge);
  }else if(!k.plunge){g.charging=false;g.charge=0}
  for(const b of g.b){
   if(!b.live)continue;
   if(b.autoT>0&&--b.autoT===0&&b.inLane)launch(b,0.8);
   /* the scoop lets go of the ball: it shoots it out of the top of the island, up to the bumpers */
   if(b.hold>0&&--b.hold===0){
    b.y=T.scoop[1]-30;b.vy=-110;b.vx=(rand()<0.5?-1:1)*(30+20*rand());g.scoopT=45;g.ev.push('eject');
   }
   b.py=b.y;
   if(b.ramp)rampMove(b);
  }
  for(let s=0;s<SUB;s++)step(k.left,k.right);
  for(let i=0;i<3;i++){if(g.bumpT[i]>0)g.bumpT[i]--;if(g.bumpCool[i]>0)g.bumpCool[i]--}
  for(let i=0;i<2;i++){
   if(g.slingT[i]>0)g.slingT[i]--;
   if(g.kbT[i]>0)g.kbT[i]--;
   if(g.loopT[i]>0)g.loopT[i]--;
   /* a finished bank comes back up, once the balls are out of the way */
   if(g.bankT[i]>0&&--g.bankT[i]===0){
    const tx=i===0?2:FIELD-2;
    if(g.b.some(b=>b.live&&!b.ramp&&Math.abs(b.x-tx)<7&&b.y>104&&b.y<138))g.bankT[i]=10;
    else{g.up[i*3]=g.up[i*3+1]=g.up[i*3+2]=true}
   }
  }
  if(g.laneT>0)g.laneT--;
  if(g.msgT>0)g.msgT--;
  if(g.scoopT>0)g.scoopT--;
  if(g.postT>0)g.postT--;
  /* the spinner keeps turning for a while: 20 points a turn, and the jackpot grows */
  if(g.spin>0){
   g.spinPh+=g.spin;
   while(g.spinPh>=1){g.spinPh-=1;add(20);g.jackpot+=POT_STEP;g.ev.push('spin')}
   g.spin*=0.965;
   if(g.spin<0.03){g.spin=0;g.spinPh=0}
  }
  let inPlay=false;
  for(const b of g.b){
   if(!b.live||b.hold>0||b.ramp){if(b.live)inPlay=true;continue}
   if(b.inLane&&b.x<FIELD){ /* the ball left the lane: it is in play */
    b.inLane=false;
    if(g.playT===0)g.saveT=Math.max(g.saveT,SAVE_FRAMES);
   }
   if(!b.inLane){
    inPlay=true;
    /* how long the ball has been with the bumpers */
    if(b.y<70&&b.x>8&&b.x<FIELD-8)b.nestT++;else if(b.y>74)b.nestT=0;
    /* the spinner in the left orbit lane: the faster the ball, the longer it turns */
    if(b.x<8&&(b.py<T.spinY)!==(b.y<T.spinY)){const s=Math.abs(b.vy)/715;if(s>g.spin)g.spin=s}
    /* a loop: up through an orbit lane, all the way to the arch */
    if(b.py>=T.loopY&&b.y<T.loopY){
     const side=b.x<8?0:b.x>FIELD-8&&b.x<FIELD?1:-1;
     if(side>=0&&g.loopT[side]===0){g.loopT[side]=90;add(300);say(g.potLit?'LOOP':'JACKPOT LIT',70);g.potLit=true;g.ev.push('loop')}
    }
    /* a ball that lies still somewhere up the table gets a nudge */
    if(b.y<TH-28&&b.vx*b.vx+b.vy*b.vy<16){if(++b.stuckT>120){b.vx=(rand()-0.5)*120;b.vy=-60;b.stuckT=0;g.ev.push('nudge')}}else b.stuckT=0;
    /* a ball that got into the plunger lane after all is shot again */
    if(b.x>FIELD+0.5&&b.y>40)b.inLane=true;
   }
   /* kickback: a lit outlane shoots the ball back, once. It goes straight up the outlane, and above the
      guide it is lobbed over to the other flipper, clear of the drop targets */
   if(!b.inLane&&b.y>TH-12&&b.vy>0){
    const side=b.x<7?0:b.x>FIELD-7&&b.x<FIELD?1:-1;
    if(side>=0&&g.kb[side]){g.kb[side]=false;g.kbT[side]=12;b.kick=side+1;b.vy=-KICK_UP;b.vx=0;say('KICKBACK',70);g.ev.push('kick')}
   }
   if(b.kick&&b.y<TH-49){ /* always the same lob, wherever the ball was in the outlane */
    b.x=b.kick===1?3.5:FIELD-3.5;b.y=TH-49;b.vx=b.kick===1?KICK_SIDE:-KICK_SIDE;b.vy=-KICK_LOB;b.kick=0;
   }
   if(b.y>TH+5){
    b.live=false;
    const left=g.b.filter(o=>o.live).length+g.queue;
    if(g.saveT>0){ /* saved: the ball comes back and is shot into play */
     say('BALL SAVED',90);g.ev.push('saved');g.queue++;if(g.serveT<40)g.serveT=40;g.skillOn=false;
     if(!g.mb&&g.saveT<180)g.saveT=180;
    }else if(left>0){ /* a multiball goes on until one ball is left */
     g.ev.push('out');
     if(left===1){g.mb=false;g.ramps=0}
    }else{
     g.balls--;g.mb=false;g.ev.push('drain');g.waitT=70;if(g.balls>0)say('BALL LOST',60);
    }
   }
  }
  if(inPlay){
   g.playT++;
   if(g.saveT>0)g.saveT--;
   if(g.skillOn&&g.playT>300)g.skillOn=false;
  }
  /* the view follows the lowest ball: the top of the table while the balls are up there, the flippers in
     time when one comes down */
  let want=-1,lane=-1;
  for(const b of g.b){
   if(!b.live)continue;
   let w=(b.y+b.vy*(b.vy>0?0.25:0.12)-62)*(CAM_MAX/40);
   if(w<0)w=0;else if(w>CAM_MAX)w=CAM_MAX;
   if(b.inLane||b.hold>0){if(w>lane)lane=w}else if(w>want)want=w;
  }
  if(want<0)want=lane<0?CAM_MAX:lane;
  g.cam+=(want-g.cam)*0.18;
 }
 return {g,frame,plungerY};
}

/* ---------- drawing: a 64x128 frame of 0 (lit) and 1 (dark) pixels, the same in the browser and on the Flipper ---------- */
const BG=new Uint8Array(W*TH);
for(let y=0;y<TH;y++)for(let x=0;x<W;x++)BG[y*W+x]=parseInt(TABLE.bg.substr((y*8+(x>>3))*2,2),16)>>(x&7)&1;
const F={A:".X.X.XXXXX.XX.X",B:"XX.X.XXX.X.XXX.",C:".XXX..X..X...XX",D:"XX.X.XX.XX.XXX.",E:"XXXX..XX.X..XXX",F:"XXXX..XX.X..X..",G:".XXX..X.XX.X.XX",H:"X.XX.XXXXX.XX.X",I:"XXX.X..X..X.XXX",J:"..X..X..XX.X.X.",K:"X.XX.XXX.X.XX.X",L:"X..X..X..X..XXX",M:"X.XXXXXXXX.XX.X",N:"XX.X.XX.XX.XX.X",O:".X.X.XX.XX.X.X.",P:"XX.X.XXX.X..X..",Q:".X.X.XX.XX.X.XX",R:"XX.X.XXX.X.XX.X",S:".XXX...X...XXX.",T:"XXX.X..X..X..X.",U:"X.XX.XX.XX.XXXX",V:"X.XX.XX.XX.X.X.",W:"X.XX.XXXXXXXX.X",X:"X.XX.X.X.X.XX.X",Y:"X.XX.X.X..X..X.",Z:"XXX..X.X.X..XXX",0:"XXXX.XX.XX.XXXX",1:".X.XX..X..X.XXX",2:"XX...X.X.X..XXX",3:"XX...X.X...XXX.",4:"X.XX.XXXX..X..X",5:"XXXX..XX...XXX.",6:".XXX..XXXX.XXXX",7:"XXX..X.X..X..X.",8:"XXXX.XXXXX.XXXX",9:"XXXX.XXXX..XXX.","!":".X..X..X.....X.","+":"....X.XXX.X....","-":"......XXX......","=":"...XXX...XXX...","<":"..X.X.X...X...X",">":"X...X...X.X.X.."," ":"..............."};
const BALL=[".XXX.","XXXXX","XXXXX","XXXXX",".XXX."];
function render(game,buf){
 const g=game.g,T=TABLE,FIELD=T.field;
 const cam=Math.max(0,Math.min(CAM_MAX,Math.round(g.cam)));
 /* on the screen */
 const px=(x,y,c)=>{if(x>=0&&y>=0&&x<W&&y<H)buf[y*W+x]=c};
 const box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,c)};
 const frm=(x,y,w,h,c)=>{for(let i=0;i<w;i++){px(x+i,y,c);px(x+i,y+h-1,c)}for(let j=0;j<h;j++){px(x,y+j,c);px(x+w-1,y+j,c)}};
 const txt=(t,x,y,s,c)=>{for(const ch of String(t)){const gl=F[ch];if(gl)for(let k=0;k<15;k++)if(gl[k]==='X')box(x+(k%3)*s,y+((k/3)|0)*s,s,s,c);x+=4*s}};
 const tw=(t,s)=>String(t).length*4*s-s;
 const ctx=(t,y,s,c)=>txt(t,(W-tw(t,s))>>1,y,s,c);
 /* on the table: the same, moved with the view and cut off under the score bar */
 const tp=(x,y,c)=>{y=y-cam+BAR;if(x>=0&&x<W&&y>=BAR&&y<H)buf[y*W+x]=c};
 const tbox=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)tp(x+i,y+j,c)};
 const tline=(x0,y0,x1,y1,f)=>{const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let e=dx+dy;for(;;){f(x0,y0);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
 const blink=(g.tick>>3)&1;
 for(let sy=BAR;sy<H;sy++){const r=(cam+sy-BAR)*W;buf.set(BG.subarray(r,r+W),sy*W)}
 /* lamps of the top lanes */
 for(let i=0;i<T.lanes.length;i++){
  const on=g.st==='title'?((g.tick>>4)%T.lanes.length)===i:g.lit[i]||(g.laneT>0&&blink)||(g.skillOn&&i===g.skill&&blink);
  if(on){const x=T.lanes[i][0],y=T.lanes[i][1];tp(x,y-2,1);tbox(x-1,y-1,3,3,1);tp(x-2,y,1);tp(x+2,y,1);tp(x,y+2,1)}
 }
 /* bumpers light up when hit */
 for(let i=0;i<3;i++)if(g.bumpT[i]>0){
  const b=T.bumpers[i];
  for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(x*x+y*y<=18)tp(b[0]+x,b[1]+y,1);
  if(g.bumpT[i]>4)for(let k=0;k<8;k++){const a=k*Math.PI/4;tp(Math.round(b[0]+Math.cos(a)*6.4),Math.round(b[1]+Math.sin(a)*6.4),1)}
 }
 /* the spinner: a line when it hangs still, a plate when it turns */
 {const h=g.spin>0?[1,3,5,3][(g.spinPh*4)|0]:1;tbox(2,T.spinY-(h>>1),5,h,1)}
 /* the ramp lamps on the island: one for every ramp shot, all three blink during a multiball */
 for(let i=0;i<3;i++)if(g.mb?blink:i<g.ramps){const q=T.rampLamps[i];tbox(q[0]-1,q[1]-1,3,3,0);tp(q[0]-2,q[1],0);tp(q[0]+2,q[1],0);tp(q[0],q[1]-2,0);tp(q[0],q[1]+2,0)}
 /* the chevrons under the scoop blink while the jackpot is lit */
 if(g.potLit&&g.st==='play'&&blink)for(const y of [103,108]){tp(28,y,0);tp(27,y+1,0);tp(29,y+1,0);tp(26,y+2,0);tp(30,y+2,0)}
 /* the post between the flippers: up (it blinks before it goes down), or just a dot */
 {const q=T.post;if(g.st==='play'&&g.postT>0&&(g.postT>180||blink)){tbox(q[0]-1,q[1]-2,3,5,1);tbox(q[0]-2,q[1]-1,5,3,1)}else tp(q[0],q[1],1)}
 /* slingshots flash */
 if(g.slingT[0]>0)tline(8,TH-38,13,TH-20,(x,y)=>tp(x,y,1));
 if(g.slingT[1]>0)tline(FIELD-8,TH-38,FIELD-13,TH-20,(x,y)=>tp(x,y,1));
 /* drop targets that are still standing */
 for(let i=0;i<6;i++)if(g.up[i])tbox(i<3?1:FIELD-2,110+(i%3)*8,2,6,1);
 /* kickback arrows in the outlanes */
 for(let i=0;i<2;i++)if(g.kbT[i]>0?blink:g.kb[i]&&g.st!=='title'){
  const x=i===0?3:FIELD-4,y=TH-9;
  tp(x,y,1);tbox(x-1,y+1,3,1,1);tp(x-2,y+2,1);tp(x,y+2,1);tp(x+2,y+2,1);tp(x,y+3,1);tp(x,y+4,1);
 }
 /* ball save lamp between the flippers */
 if(g.st==='play'&&g.saveT>0&&(g.saveT>120||blink)){const y=TH-8;tp(28,y,1);tbox(27,y+1,3,1,1);tbox(26,y+2,5,1,1);tbox(27,y+3,3,1,1);tp(28,y+4,1)}
 /* plunger */
 {const py=Math.round(game.plungerY());tbox(FIELD+1,py,6,2,1);tbox(FIELD+3,py+2,2,TH-py-2,1)}
 /* flippers */
 const flip=(p,a,side)=>tline(p[0],p[1],Math.round(p[0]+side*Math.cos(a)*FLEN),Math.round(p[1]+Math.sin(a)*FLEN),
  (x,y)=>{tp(x,y,1);tp(x,y-1,1);tp(x,y+1,1);tp(x-1,y,1);tp(x+1,y,1)});
 flip(T.pivotL,g.la,1);flip(T.pivotR,g.ra,-1);
 /* ball */
 for(const b of g.b)if(b.live){const x=Math.floor(b.x+0.5)-2,y=Math.floor(b.y+0.5)-2;
  for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(BALL[j][i]==='X')tp(x+i,y+j,1);
  tp(x+1,y+1,0);}
 /* score bar */
 box(0,0,W,BAR,1);
 if(g.st!=='title'){
  let m='';
  if(g.msgT>0){if(g.msgT>20||blink)m=g.msg}
  else if(g.st==='play'&&!g.charging&&g.b.some(b=>b.live&&b.inLane&&b.autoT===0&&b.vy===0))m=((g.tick>>5)&1)?'HOLD OK':'';
  else m=null;
  if(m===null){txt(g.score,1,1,1,0);if(g.mult>1)txt('X'+g.mult,36,1,1,0)}else txt(m,1,1,1,0);
  /* the balls you have left; a long message gets the whole bar */
  if(!(g.msgT>0&&g.msg.length>=12))for(let i=0;i<g.balls&&i<4;i++)box(W-4-i*4,2,3,3,0);
 }
 /* screens on top of the table */
 if(g.st==='title'){
  ctx('BEST '+g.best,1,1,0);
  box(2,56,60,32,0);frm(2,56,60,32,1);
  ctx('PINBALL',61,2,1);
  if(((g.tick>>5)&1)===0)ctx('PRESS OK',77,1,1);
 }else if(g.st==='pause'){
  box(6,56,52,24,0);frm(6,56,52,24,1);ctx('PAUSE',60,2,1);ctx('OK = RESUME',73,1,1);
 }else if(g.st==='over'){
  box(2,48,60,46,0);frm(2,48,60,46,1);
  ctx('GAME OVER',53,1,1);ctx(g.score,62,String(g.score).length>7?1:2,1);ctx('BEST '+g.best,76,1,1);
  if(g.newBest){if(blink)ctx('NEW RECORD!',84,1,1)}else ctx('OK = AGAIN',84,1,1);
 }
}

/* ---------- the browser part: handheld on the page, keys, sound ---------- */
if(typeof document!=='undefined'){
const root=document.querySelector('[data-game="pinball"]');
if(root){
const cv=root.querySelector('canvas.lcd'),cx=cv.getContext('2d'),buf=new Uint8Array(W*H);
/* a canvas that is wider than high is the screen of a handheld that lies on its side and is turned by the page:
   then the frame is written into it turned back, like the real Flipper does */
const lying=cv.width>cv.height,img=cx.createImageData(cv.width,cv.height);
const ON=[28,18,8],OFF=[255,138,0];
const game=makePinball(Math.random),g=game.g;
try{g.best=+localStorage.getItem('pinballBest')||0}catch(_){}
const NLL=(document.documentElement.lang||'').indexOf('nl')===0,UI=NLL?{snd:'Geluid: ',on:'aan',off:'uit',copied:'Gekopieerd',fail:'Kopiëren lukte niet'}:{snd:'Sound: ',on:'on',off:'off',copied:'Copied',fail:'Copy failed'};

/* keys: left and right are the flippers, OK (or down) is the plunger */
const held={},edge={};
const dev=root.querySelector('.fz-dev');
const btns=[...root.querySelectorAll('[data-k]')];
/* on a turned handheld the keys sit where they do on the real Flipper: Down is on the left, Up on the right */
const turn=dev.closest('.fz-turn');
const TURNED={up:'right',down:'left',left:'up',right:'down'},UNTURNED={right:'up',left:'down',up:'left',down:'right'};
const vis=(k,on)=>{const p=turn&&UNTURNED[k]||k;btns.forEach(b=>{if(b.dataset.k===p)b.classList.toggle('on',on)})};
if(turn){ /* the box around the turned handheld is as wide as the handheld is high */
 const shell=turn.querySelector('.fz-shell')||dev,fit=()=>{turn.style.width=shell.offsetHeight+'px';turn.style.height=shell.offsetWidth+'px'};
 fit();try{new ResizeObserver(fit).observe(shell)}catch(_){addEventListener('resize',fit)}
}
const down=k=>{if(held[k])return;held[k]=true;edge[k]=true;vis(k,true);wake()};
const up=k=>{held[k]=false;vis(k,false)};
btns.forEach(b=>{const k=turn&&TURNED[b.dataset.k]||b.dataset.k;
 b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}down(k)});
 ['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,()=>up(k)));
 b.addEventListener('contextmenu',e=>e.preventDefault());
});
/* the keyboard plays the game whose handheld is most on screen */
function mine(){let best=null,bv=0;document.querySelectorAll('.fz-dev').forEach(d=>{const r=d.getBoundingClientRect(),v=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0))/Math.max(1,r.height);if(v>bv){bv=v;best=d}});return bv>.3&&best===dev}
const KM={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'ok',' ':'ok',Escape:'back',Backspace:'back',a:'left',d:'right',w:'up',s:'down',z:'left','/':'right',m:'right'};
addEventListener('keydown',e=>{const k=KM[e.key.length===1?e.key.toLowerCase():e.key];if(!k||e.ctrlKey||e.metaKey||e.altKey)return;const f=e.target.closest&&e.target.closest('a,input,textarea,select,button');if(f&&!f.closest('.fz-dev'))return;if(!mine())return;e.preventDefault();if(!e.repeat)down(k)});
addEventListener('keyup',e=>{const k=KM[e.key.length===1?e.key.toLowerCase():e.key];if(k)up(k)});
addEventListener('blur',()=>Object.keys(held).forEach(up));

/* buzzer */
let ac=null,mute=false;
const snd=root.querySelector('.snd');
if(snd){snd.textContent=UI.snd+UI.on;snd.addEventListener('click',()=>{mute=!mute;snd.textContent=UI.snd+(mute?UI.off:UI.on);snd.setAttribute('aria-pressed',String(!mute))})}
function wake(){if(mute)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(_){}}
function tone(f,d,f2,at){if(mute||!ac)return;try{const o=ac.createOscillator(),gn=ac.createGain(),t=ac.currentTime+(at||0);o.type='square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.linearRampToValueAtTime(f2,t+d);gn.gain.value=.03;o.connect(gn).connect(ac.destination);o.start(t);o.stop(t+d)}catch(_){}}
const SOUND={
 flip:()=>tone(110,.02),click:()=>tone(440,.04),start:()=>{tone(523,.06);tone(784,.08,0,.07)},
 launch:()=>tone(200,.18,900),bumper:()=>tone(990,.04,660),sling:()=>tone(300,.03),lane:()=>tone(1320,.05),
 target:()=>tone(700,.05,500),mult:()=>{tone(784,.06);tone(988,.06,0,.07);tone(1175,.1,0,.14)},
 skill:()=>{tone(1047,.06);tone(1319,.06,0,.07);tone(1568,.12,0,.14)},bank:()=>{tone(660,.07);tone(880,.1,0,.08)},
 extra:()=>{tone(784,.08);tone(988,.08,0,.09);tone(1175,.08,0,.18);tone(1568,.2,0,.27)},
 kick:()=>tone(300,.14,1200),ramp:()=>tone(400,.2,1400),out:()=>tone(260,.12,160),
 multiball:()=>{tone(523,.08);tone(659,.08,0,.09);tone(784,.08,0,.18);tone(1047,.08,0,.27);tone(1319,.25,0,.36)},saved:()=>tone(400,.2,1000),drain:()=>tone(330,.4,80),
 spin:()=>tone(1760,.012),loop:()=>tone(500,.16,1500),eject:()=>tone(240,.05),
 scoop:()=>tone(520,.08,700),jackpot:()=>{tone(659,.07);tone(880,.07,0,.08);tone(1109,.07,0,.16);tone(1319,.18,0,.24)},
 over:()=>{tone(392,.15);tone(330,.15,0,.16);tone(262,.35,0,.32)}};
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(_){}};

let prevL=false,prevR=false,spinAt=0;
function frame(){
 const L=!!held.left,Rr=!!held.right;
 const k={left:L,right:Rr,leftDown:L&&!prevL,rightDown:Rr&&!prevR,plunge:!!(held.ok||held.down),ok:!!edge.ok,back:!!edge.back};
 prevL=L;prevR=Rr;edge.ok=edge.back=false;
 const hadBest=g.best;
 game.frame(k);
 for(const e of g.ev){
  if(e==='spin'){if(g.tick-spinAt<3)continue;spinAt=g.tick}
  if(SOUND[e])SOUND[e]();if(e==='drain')buzz(120);
 }
 g.ev.length=0;
 if(g.best!==hadBest)try{localStorage.setItem('pinballBest',g.best)}catch(_){}
}
function draw(){
 render(game,buf);const d=img.data;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=buf[y*W+x]?ON:OFF,j=(lying?(W-1-x)*H+y:y*W+x)*4;d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=255}
 cx.putImageData(img,0,0);
}
/* off screen: pause, and stop drawing until the handheld is back in view */
let onscreen=true;
try{const io=new IntersectionObserver(es=>{for(const e of es){onscreen=e.isIntersecting;if(!onscreen){Object.keys(held).forEach(up);if(g.st==='play')g.st='pause'}}});io.observe(dev)}catch(_){}
let last=performance.now(),acc=0;const STEP=1000/60;
function loop(now){requestAnimationFrame(loop);if(!onscreen){last=now;return}acc+=Math.min(200,now-last);last=now;while(acc>=STEP){frame();acc-=STEP}draw()}
requestAnimationFrame(loop);

const cp=root.querySelector('.cp'),cmd=root.querySelector('.cmd');
if(cp&&cmd)cp.addEventListener('click',()=>{cp.dataset.label=cp.dataset.label||cp.textContent;const done=t=>{cp.textContent=t;setTimeout(()=>{cp.textContent=cp.dataset.label},2000)};
 try{navigator.clipboard.writeText(cmd.textContent).then(()=>done(UI.copied),()=>done(UI.fail))}catch(_){done(UI.fail)}});
}
}

if(typeof module!=='undefined')module.exports={makePinball,render,TABLE,W,H,TH,BAR,VIEW,CAM_MAX,R,NB,FLEN,FRAD};
}
