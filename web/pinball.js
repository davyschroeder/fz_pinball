/* Pinball: a 1-bit pinball table for the Flipper Zero, playable in the browser.
   The Flipper is held upright, screen on top: 64 pixels wide, 128 high. Its Down and Up keys are then on
   the left and right, and they are the flippers.
   The Flipper version (C) lives in github.com/davyschroeder/fz_pinball. Same table, same rules.
   The table itself (walls, bumpers, picture) is made by tools/table.py in that repository. */
{
/*TABLE-BEGIN*/
const TABLE={"W":64,"H":128,"lines":[[0,127,0,26,0,0,45],[0,26,2,17,0,0,25],[2,17,7,11,0,0,25],[7,11,15,9,0,0,25],[15,9,47,9,0,0,35],[47,9,54,11,0,0,25],[54,11,60,16,0,0,25],[60,16,63,26,0,0,25],[63,26,63,127,0,0,20],[56,127,56,30,0,0,30],[56,13,56,30,1,0,45],[13,16,13,23,0,0,40],[23,16,23,23,0,0,40],[33,16,33,23,0,0,40],[43,16,43,23,0,0,40],[7,82,7,127,0,0,30],[49,82,49,127,0,0,30],[7,90,13,108,2,0,45],[49,90,43,108,2,1,45],[13,113,23,127,0,0,20],[43,113,33,127,0,0,20],[2,58,2,63,3,0,50],[54,58,54,63,3,3,50],[2,66,2,71,3,1,50],[54,66,54,71,3,4,50],[2,74,2,79,3,2,50],[54,74,54,79,3,5,50],[56,120,63,120,4,0,0]],"bumpers":[[15,37,4.5],[41,37,4.5],[28,49,4.5]],"lanes":[[18,19],[28,19],[38,19]],"laneHalf":5,"laneX":59.5,"plungerY":120,"pivotL":[13,110],"pivotR":[43,110],"bg":"00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000ffffffffffffffffffffffffffffffffff1f00000000feffff0100000000e0ff7f000000000080ff3f000000000000ff3f000000000000fe1f000000000000f90f70c001071c00f007208000020800f107208e38e20800e007208a28a20800e103208e38e20800e003208000020800c103208000020800c003208000020800c101000000000000c00100000000000081010000000000008001000000000000810100000000000080010000000000008101000000000000810100000000000081010000000000008101c001000007008101300600c0180081011004004010008101c809002027008101c809002027008101c8090020270081011004004010008101300600c018008101c00100000700810100000000000081010000000000008101000000000000810100003800000081010000c60000008101000082000000810100003901000081010000390100008101000039010000810100008200000081010000c6000000810100003800000081010000000000008101000000000000810100000000000081010000000000008101000000000000810100000000000081010000000000008101000000000000810100000000000081010000000000008101000000000000810100001000000081010200280080008101030010008001818103000000800381010300000080018101020000008000810100000000000081010000000000008101000000000000810100000000000081010000000000008101000000000000810100000000000081010000000000008101000000000000810100000000000081010000000000008181000000000002818100100010000281810028002800028181001000100002818100000000000281810000000000028181000000000002818100000000000281810000000000028181000010000002818101002800000381810100100000038181010000000003818103000000800381810300000080038181030000008003818107000000c003818107000000c003818107000000c00381810f000000e00381810f000000e00381810f000000e00381811f000000f00381811f000000f00381811f000000f00381813f000000f80381813f000000f80381817f000000fc0381817f000000fc0381817f000000fc0381811f000000f00381813f000000f80381817f000000fc0381817f000000fc038181ff000000fe038181ff010000ff038181ff030080ff038181ff030080ff038181ff0700c0ff038181ff0f00e0ff038181ff0f00e0ff038181ff1f00f0ff038181ff3f00f8ff038181ff7f00fcff038181ff7f00fcff038181ffff00feff0381"};
/*TABLE-END*/

/* ---------- the game, without any browser parts (also runs in Node for testing) ---------- */
const W=64,H=128;
const R=2.5;                 /* ball radius */
const GRAV=120;              /* pixels per second squared down the table */
const SUB=4,DT=1/240;        /* 60 frames a second, 4 physics steps per frame */
const VMAX=300;
const FLEN=10.5,FRAD=1.5;      /* flipper length and half thickness */
const REST=28*Math.PI/180,RAISED=-28*Math.PI/180;
const W_UP=20,W_DOWN=14;     /* flipper speed in radians per second */
const BUMP_KICK=150,SLING_KICK=100,SLING_MIN=55;
const LAUNCH_MIN=150,LAUNCH_MAX=285;
const SAVE_FRAMES=8*60;       /* ball save after a ball comes into play */
const KICK_UP=250;
const WALL=0,GATE=1,SLING=2,TARGET=3,PLUNGER=4;

function makePinball(rand){
 const T=TABLE,L=T.lines;
 const g={st:'title',tick:0,score:0,best:0,balls:3,ballNo:1,mult:1,
  bx:0,by:0,vx:0,vy:0,live:false,inLane:true,
  charge:0,charging:false,needRelease:false,
  la:REST,lw:0,ra:REST,rw:0,
  lit:[false,false,false],laneIn:[false,false,false],skill:-1,skillOn:false,
  up:[true,true,true,true,true,true],bankT:[0,0],banks:[false,false],extra:false,
  kb:[true,true],kbT:[0,0],
  saveT:0,bumpT:[0,0,0],bumpCool:[0,0,0],slingT:[0,0],laneT:0,
  msg:'',msgT:0,waitT:0,autoT:0,stuckT:0,playT:0,newBest:false,
  ev:[]};

 function say(m,t){g.msg=m;g.msgT=t||80}
 function add(p){g.score+=p*g.mult}
 function serve(){
  g.bx=T.laneX;g.by=T.plungerY-R;g.vx=0;g.vy=0;g.live=true;g.inLane=true;g.charge=0;g.charging=false;g.needRelease=true;
  g.lit=[false,false,false];g.laneIn=[false,false,false];g.skill=(rand()*3)|0;g.skillOn=true;
  g.kb=[true,true];g.saveT=0;g.playT=0;g.stuckT=0;g.autoT=0;
 }
 function newGame(){
  g.st='play';g.score=0;g.balls=3;g.ballNo=1;g.mult=1;g.newBest=false;g.extra=false;
  g.up=[true,true,true,true,true,true];g.bankT=[0,0];g.banks=[false,false];
  g.bumpT=[0,0,0];g.slingT=[0,0];g.msgT=0;g.waitT=0;g.la=g.ra=REST;
  serve();say('BALL 1',70);g.ev.push('start');
 }
 function launch(power){
  /* the plunger snaps back to its rest position and takes the ball with it */
  g.by=T.plungerY-R;g.vy=-(LAUNCH_MIN+(LAUNCH_MAX-LAUNCH_MIN)*power);g.vx=0;g.charge=0;g.charging=false;g.ev.push('launch');
 }
 function rotateLanes(dir){
  const l=g.lit;
  if(dir<0){g.lit=[l[1],l[2],l[0]];if(g.skillOn)g.skill=(g.skill+2)%3}
  else{g.lit=[l[2],l[0],l[1]];if(g.skillOn)g.skill=(g.skill+1)%3}
 }
 function laneHit(i){
  if(g.skillOn){
   g.skillOn=false;
   if(i===g.skill){add(1000);say('SKILL SHOT',90);g.ev.push('skill')}
  }
  if(!g.lit[i]){g.lit[i]=true;add(50);g.ev.push('lane')}else add(10);
  if(g.lit[0]&&g.lit[1]&&g.lit[2]){
   g.lit=[false,false,false];g.laneT=40;add(500);
   if(g.mult<5){g.mult++;say('BONUS X'+g.mult,90)}
   g.ev.push('mult');
  }
 }
 function targetHit(id){
  g.up[id]=false;add(150);g.skillOn=false;g.ev.push('target');
  const b=id<3?0:1,o=b*3;
  if(!g.up[o]&&!g.up[o+1]&&!g.up[o+2]){
   /* a finished bank lights the kickback on its own side again; both banks in one ball: extra ball */
   add(g.kb[b]?2000:1000);g.bankT[b]=50;g.banks[b]=true;g.kb[b]=true;
   if(g.banks[0]&&g.banks[1]&&!g.extra){g.extra=true;g.balls++;say('EXTRA BALL',110);g.ev.push('extra')}
   else{say('KICKBACK LIT',90);g.ev.push('bank')}
  }
 }

 /* ball against a line; returns true when it touched */
 function hitLine(l,x1,y1,x2,y2){
  const dx=x2-x1,dy=y2-y1,len2=dx*dx+dy*dy;
  let t=((g.bx-x1)*dx+(g.by-y1)*dy)/len2;if(t<0)t=0;else if(t>1)t=1;
  const ox=g.bx-(x1+t*dx),oy=g.by-(y1+t*dy),d2=ox*ox+oy*oy;
  if(d2>=R*R)return false;
  let d=Math.sqrt(d2),nx,ny;
  if(d>1e-4){nx=ox/d;ny=oy/d}else{d=0;const il=1/Math.sqrt(len2);nx=-dy*il;ny=dx*il}
  let vn=g.vx*nx+g.vy*ny;
  if(l[4]===GATE){ /* one way: only stops a ball that comes from the playfield */
   if(g.bx>=x1||g.vx<=0)return false;
  }
  g.bx+=nx*(R-d);g.by+=ny*(R-d);
  if(vn>=0)return true;
  const sp=-vn;
  let e=sp<22?0:l[6]/100;
  if(l[4]===SLING&&sp>SLING_MIN){
   const out=Math.max(e*sp,SLING_KICK);
   g.vx+=(sp+out)*nx;g.vy+=(sp+out)*ny;
   g.slingT[l[5]]=8;add(10);g.skillOn=false;g.ev.push('sling');
   return true;
  }
  g.vx-=(1+e)*vn*nx;g.vy-=(1+e)*vn*ny;
  if(l[4]===TARGET&&sp>12)targetHit(l[5]);
  return true;
 }
 function hitBumper(i){
  const b=T.bumpers[i],ox=g.bx-b[0],oy=g.by-b[1],rr=R+b[2],d2=ox*ox+oy*oy;
  if(d2>=rr*rr)return;
  let d=Math.sqrt(d2),nx=0,ny=-1;
  if(d>1e-4){nx=ox/d;ny=oy/d}
  g.bx+=nx*(rr-d);g.by+=ny*(rr-d);
  const vn=g.vx*nx+g.vy*ny;
  if(vn>=0)return;
  g.vx+=(BUMP_KICK-vn)*nx;g.vy+=(BUMP_KICK-vn)*ny;
  if(g.bumpCool[i]===0){g.bumpCool[i]=4;g.bumpT[i]=8;add(100);g.skillOn=false;g.ev.push('bumper')}
 }
 /* ball against a flipper: side is +1 for the left one, -1 for the right one (mirrored) */
 function hitFlipper(px,py,a,w,side){
  const dx=side*Math.cos(a)*FLEN,dy=Math.sin(a)*FLEN;
  let t=((g.bx-px)*dx+(g.by-py)*dy)/(FLEN*FLEN);if(t<0)t=0;else if(t>1)t=1;
  const cx=px+t*dx,cy=py+t*dy,ox=g.bx-cx,oy=g.by-cy,rr=R+FRAD,d2=ox*ox+oy*oy;
  if(d2>=rr*rr)return;
  let d=Math.sqrt(d2),nx=0,ny=-1;
  if(d>1e-4){nx=ox/d;ny=oy/d}
  g.bx+=nx*(rr-d);g.by+=ny*(rr-d);
  /* how fast the flipper surface moves at the point of contact */
  const rx=cx-px,ry=cy-py,sx=-side*w*ry,sy=side*w*rx;
  const vn=(g.vx-sx)*nx+(g.vy-sy)*ny;
  if(vn>=0)return;
  const e=-vn<22?0:0.25;
  g.vx-=(1+e)*vn*nx;g.vy-=(1+e)*vn*ny;
 }
 function plungerY(){return T.plungerY+5*g.charge}

 function step(left,right){
  /* flippers */
  let t=left?RAISED:REST,p=g.la;
  if(g.la>t)g.la=Math.max(t,g.la-W_UP*DT);else if(g.la<t)g.la=Math.min(t,g.la+W_DOWN*DT);
  g.lw=(g.la-p)/DT;
  t=right?RAISED:REST;p=g.ra;
  if(g.ra>t)g.ra=Math.max(t,g.ra-W_UP*DT);else if(g.ra<t)g.ra=Math.min(t,g.ra+W_DOWN*DT);
  g.rw=(g.ra-p)/DT;
  if(!g.live)return;
  g.vy+=GRAV*DT;
  g.bx+=g.vx*DT;g.by+=g.vy*DT;
  for(let pass=0;pass<2;pass++){
   for(let i=0;i<L.length;i++){
    const l=L[i];
    if(l[4]===TARGET&&!g.up[l[5]])continue;
    if(l[4]===PLUNGER){const y=plungerY();hitLine(l,l[0],y,l[2],y)}
    else hitLine(l,l[0],l[1],l[2],l[3]);
   }
   for(let i=0;i<T.bumpers.length;i++)hitBumper(i);
   hitFlipper(T.pivotL[0],T.pivotL[1],g.la,g.lw,1);
   hitFlipper(T.pivotR[0],T.pivotR[1],g.ra,g.rw,-1);
  }
  const v2=g.vx*g.vx+g.vy*g.vy;
  if(v2>VMAX*VMAX){const s=VMAX/Math.sqrt(v2);g.vx*=s;g.vy*=s}
  /* top lanes */
  for(let i=0;i<T.lanes.length;i++){
   const inside=Math.abs(g.bx-T.lanes[i][0])<T.laneHalf-0.5&&Math.abs(g.by-T.lanes[i][1])<3;
   if(inside&&!g.laneIn[i])laneHit(i);
   g.laneIn[i]=inside;
  }
 }

 /* one frame (1/60 s). keys: left, right, plunge are held states; ok, back are presses this frame */
 function frame(k){
  g.tick++;
  if(g.st==='title'){if(k.ok)newGame();return}
  if(g.st==='pause'){if(k.ok||k.back){g.st='play';g.needRelease=true;g.ev.push('click')}return}
  if(g.st==='over'){if(k.ok&&g.tick>40)newGame();else if(k.back)g.st='title';return}
  if(k.back){g.st='pause';g.ev.push('click');return}
  if(k.leftDown){rotateLanes(-1);g.ev.push('flip')}
  if(k.rightDown){rotateLanes(1);g.ev.push('flip')}
  /* plunger: hold to pull, let go to shoot */
  /* a key that was already down when the ball arrived (the OK that started the game) does not pull */
  if(!k.plunge)g.needRelease=false;
  const ready=g.live&&g.inLane&&g.by>plungerY()-R-1.5&&Math.abs(g.vy)<25;
  if(ready&&g.autoT===0){
   if(k.plunge&&!g.needRelease){g.charging=true;g.charge=Math.min(1,g.charge+1/55)}
   else if(g.charging)launch(g.charge);
  }else if(!k.plunge){g.charging=false;if(!ready)g.charge=0}
  if(g.autoT>0&&--g.autoT===0&&g.live&&g.inLane)launch(0.8);
  for(let s=0;s<SUB;s++)step(k.left,k.right);
  for(let i=0;i<3;i++){if(g.bumpT[i]>0)g.bumpT[i]--;if(g.bumpCool[i]>0)g.bumpCool[i]--}
  for(let i=0;i<2;i++){
   if(g.slingT[i]>0)g.slingT[i]--;
   if(g.kbT[i]>0)g.kbT[i]--;
   /* a finished bank comes back up, once the ball is out of the way */
   if(g.bankT[i]>0&&--g.bankT[i]===0){
    const tx=i===0?2:54;
    if(g.live&&Math.abs(g.bx-tx)<7&&g.by>52&&g.by<86)g.bankT[i]=10;
    else{g.up[i*3]=g.up[i*3+1]=g.up[i*3+2]=true}
   }
  }
  if(g.laneT>0)g.laneT--;
  if(g.msgT>0)g.msgT--;
  if(g.live){
   if(g.inLane&&g.bx<56){ /* the ball left the lane: it is in play */
    g.inLane=false;
    if(g.playT===0)g.saveT=Math.max(g.saveT,SAVE_FRAMES);
   }
   if(!g.inLane){
    g.playT++;
    if(g.saveT>0)g.saveT--;
    if(g.skillOn&&g.playT>240)g.skillOn=false;
    /* a ball that lies still somewhere up the table gets a nudge */
    if(g.by<100&&g.vx*g.vx+g.vy*g.vy<16){if(++g.stuckT>150){g.vx=(rand()-0.5)*120;g.vy=-60;g.stuckT=0}}else g.stuckT=0;
   }
   /* kickback: a lit outlane shoots the ball back up the table, once */
   if(!g.inLane&&g.by>116&&g.vy>0){
    const side=g.bx<7?0:g.bx>49&&g.bx<56?1:-1;
    if(side>=0&&g.kb[side]){g.kb[side]=false;g.kbT[side]=12;g.vy=-KICK_UP;g.vx=side===0?50:-50;say('KICKBACK',70);g.ev.push('kick')}
   }
   if(g.by>H+5){
    g.live=false;
    if(g.saveT>0){say('BALL SAVED',90);g.ev.push('saved');g.waitT=-40}
    else{g.balls--;g.ev.push('drain');g.waitT=70;if(g.balls>0)say('BALL LOST',60)}
   }
  }else if(g.waitT<0){ /* saved: the same ball comes back and is shot into play */
   if(++g.waitT===0){const sv=g.saveT,l=g.lit.slice(),kb=g.kb.slice();serve();g.lit=l;g.kb=kb;g.skillOn=false;g.saveT=Math.max(sv,180);g.playT=1;g.autoT=20}
  }else if(g.waitT>0&&--g.waitT===0){
   if(g.balls>0){g.mult=1;g.banks=[false,false];g.ballNo++;serve();say('BALL '+g.ballNo,70)}
   else{
    g.st='over';g.tick=0;
    if(g.score>g.best){g.best=g.score;g.newBest=true}
    g.ev.push('over');
   }
  }
 }
 return {g,frame,plungerY};
}


/* ---------- drawing: a 64x128 frame of 0 (lit) and 1 (dark) pixels, the same in the browser and on the Flipper ---------- */
const BG=new Uint8Array(W*H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++)BG[y*W+x]=parseInt(TABLE.bg.substr((y*8+(x>>3))*2,2),16)>>(x&7)&1;
const F={A:".X.X.XXXXX.XX.X",B:"XX.X.XXX.X.XXX.",C:".XXX..X..X...XX",D:"XX.X.XX.XX.XXX.",E:"XXXX..XX.X..XXX",F:"XXXX..XX.X..X..",G:".XXX..X.XX.X.XX",H:"X.XX.XXXXX.XX.X",I:"XXX.X..X..X.XXX",J:"..X..X..XX.X.X.",K:"X.XX.XXX.X.XX.X",L:"X..X..X..X..XXX",M:"X.XXXXXXXX.XX.X",N:"XX.X.XX.XX.XX.X",O:".X.X.XX.XX.X.X.",P:"XX.X.XXX.X..X..",Q:".X.X.XX.XX.X.XX",R:"XX.X.XXX.X.XX.X",S:".XXX...X...XXX.",T:"XXX.X..X..X..X.",U:"X.XX.XX.XX.XXXX",V:"X.XX.XX.XX.X.X.",W:"X.XX.XXXXXXXX.X",X:"X.XX.X.X.X.XX.X",Y:"X.XX.X.X..X..X.",Z:"XXX..X.X.X..XXX",0:"XXXX.XX.XX.XXXX",1:".X.XX..X..X.XXX",2:"XX...X.X.X..XXX",3:"XX...X.X...XXX.",4:"X.XX.XXXX..X..X",5:"XXXX..XX...XXX.",6:".XXX..XXXX.XXXX",7:"XXX..X.X..X..X.",8:"XXXX.XXXXX.XXXX",9:"XXXX.XXXX..XXX.","!":".X..X..X.....X.","+":"....X.XXX.X....","-":"......XXX......","=":"...XXX...XXX...","<":"..X.X.X...X...X",">":"X...X...X.X.X.."," ":"..............."};
const BALL=[".XXX.","XXXXX","XXXXX","XXXXX",".XXX."];
function render(game,buf){
 const g=game.g,T=TABLE;
 const px=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<W&&y<H)buf[y*W+x]=c};
 const box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,c)};
 const frm=(x,y,w,h,c)=>{for(let i=0;i<w;i++){px(x+i,y,c);px(x+i,y+h-1,c)}for(let j=0;j<h;j++){px(x,y+j,c);px(x+w-1,y+j,c)}};
 const txt=(t,x,y,s,c)=>{for(const ch of String(t)){const gl=F[ch];if(gl)for(let k=0;k<15;k++)if(gl[k]==='X')box(x+(k%3)*s,y+((k/3)|0)*s,s,s,c);x+=4*s}};
 const tw=(t,s)=>String(t).length*4*s-s;
 const ctx=(t,y,s,c)=>txt(t,(W-tw(t,s))>>1,y,s,c);
 const line=(x0,y0,x1,y1,f)=>{x0|=0;y0|=0;x1|=0;y1|=0;const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let e=dx+dy;for(;;){f(x0,y0);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
 const blink=(g.tick>>3)&1;
 buf.set(BG);
 /* lamps of the top lanes */
 for(let i=0;i<3;i++){
  const on=g.st==='title'?((g.tick>>4)%3)===i:g.lit[i]||(g.laneT>0&&blink)||(g.skillOn&&i===g.skill&&blink);
  if(on){const x=T.lanes[i][0],y=T.lanes[i][1];px(x,y-2,1);box(x-1,y-1,3,3,1);px(x-2,y,1);px(x+2,y,1);px(x,y+2,1)}
 }
 /* bumpers light up when hit */
 for(let i=0;i<3;i++)if(g.bumpT[i]>0){
  const b=T.bumpers[i];
  for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(x*x+y*y<=18)px(b[0]+x,b[1]+y,1);
  if(g.bumpT[i]>4)for(let k=0;k<8;k++){const a=k*Math.PI/4;px(Math.round(b[0]+Math.cos(a)*6.4),Math.round(b[1]+Math.sin(a)*6.4),1)}
 }
 /* slingshots flash */
 if(g.slingT[0]>0)line(8,90,14,108,(x,y)=>px(x,y,1));
 if(g.slingT[1]>0)line(48,90,42,108,(x,y)=>px(x,y,1));
 /* drop targets that are still standing */
 for(let i=0;i<6;i++)if(g.up[i]){const y=58+(i%3)*8;box(i<3?1:54,y,2,6,1)}
 /* kickback arrows in the outlanes */
 for(let i=0;i<2;i++)if(g.kbT[i]>0?blink:g.kb[i]&&g.st!=='title'){
  const x=i===0?3:52,y=119;
  px(x,y,1);box(x-1,y+1,3,1,1);px(x-2,y+2,1);px(x,y+2,1);px(x+2,y+2,1);px(x,y+3,1);px(x,y+4,1);
 }
 /* ball save lamp between the flippers */
 if(g.st==='play'&&g.saveT>0&&(g.saveT>120||blink)){px(28,120,1);box(27,121,3,1,1);box(26,122,5,1,1);box(27,123,3,1,1);px(28,124,1)}
 /* plunger */
 {const py=Math.round(game.plungerY());box(57,py,6,2,1);box(59,py+2,2,H-py-2,1)}
 /* flippers */
 const flip=(p,a,side)=>{const tx=p[0]+side*Math.cos(a)*FLEN,ty=p[1]+Math.sin(a)*FLEN;
  line(p[0],p[1],Math.round(tx),Math.round(ty),(x,y)=>{px(x,y,1);px(x,y-1,1);px(x,y+1,1);px(x-1,y,1);px(x+1,y,1)})};
 flip(T.pivotL,g.la,1);flip(T.pivotR,g.ra,-1);
 /* ball */
 if(g.live){const x=Math.floor(g.bx+0.5)-2,y=Math.floor(g.by+0.5)-2;
  for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(BALL[j][i]==='X')px(x+i,y+j,1);
  px(x+1,y+1,0);}
 /* score bar */
 box(0,0,W,8,1);
 if(g.st!=='title'){
  let m='';
  if(g.msgT>0){if(g.msgT>20||blink)m=g.msg}
  else if(g.st==='play'&&g.live&&g.inLane&&!g.charging&&g.autoT===0&&g.vy===0)m=((g.tick>>5)&1)?'HOLD OK':'';
  else m=null;
  if(m===null){txt(g.score,1,1,1,0);if(g.mult>1)txt('X'+g.mult,36,1,1,0)}else txt(m,1,1,1,0);
  for(let i=0;i<g.balls&&i<4;i++)box(W-4-i*4,2,3,3,0);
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
 kick:()=>tone(300,.14,1200),saved:()=>tone(400,.2,1000),drain:()=>tone(330,.4,80),
 over:()=>{tone(392,.15);tone(330,.15,0,.16);tone(262,.35,0,.32)}};
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(_){}};

let prevL=false,prevR=false;
function frame(){
 const L=!!held.left,Rr=!!held.right;
 const k={left:L,right:Rr,leftDown:L&&!prevL,rightDown:Rr&&!prevR,plunge:!!(held.ok||held.down),ok:!!edge.ok,back:!!edge.back};
 prevL=L;prevR=Rr;edge.ok=edge.back=false;
 const hadBest=g.best;
 game.frame(k);
 for(const e of g.ev){if(SOUND[e])SOUND[e]();if(e==='drain')buzz(120)}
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

if(typeof module!=='undefined')module.exports={makePinball,render,TABLE,W,H,R,FLEN,FRAD};
}
