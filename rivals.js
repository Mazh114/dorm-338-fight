'use strict';
const violet='#cc79ff',aqua='#66edff',coral='#ff7254';
function orb(x,y,r,color,spin=0){
 ctx.save();const opacity=ctx.globalAlpha;ctx.translate(x,y);ctx.rotate(spin);
 for(let i=0;i<5;i++){
  const a=i*1.257,rad=r*(1.37+.14*Math.sin(spin*2+i));
  ctx.fillStyle=i%2?color:white;ctx.fillRect(Math.cos(a)*rad-1,Math.sin(a)*rad-1,2.5,2.5)
 }
 for(let i=3;i>0;i--){
  ctx.globalAlpha=opacity*(i===1?1:i===2?.33:.15);ctx.fillStyle=color;
  ctx.beginPath();ctx.arc(0,0,r*(.64+i*.36),0,Math.PI*2);ctx.fill()
 }
 ctx.strokeStyle=white;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,r,-1.6,2.9);ctx.stroke();
 ctx.fillStyle=white;ctx.fillRect(-r*.55,-r*.55,r*.5,r*.38);
 ctx.rotate(-spin*2);ctx.strokeStyle=color;ctx.beginPath();ctx.ellipse(0,0,r*1.55,r*.58,0,0,Math.PI*2);ctx.stroke();ctx.restore()
}
function ray(x,y,to,width,c){
 ctx.save();ctx.globalAlpha*=.3;ctx.fillStyle=c;ctx.fillRect(x,y-width*.84,to-x,width*1.68);ctx.restore();
 ctx.fillStyle=c;ctx.fillRect(x,y-width/2,to-x,width);
 ctx.fillStyle=white;ctx.fillRect(x,y-width*.18,to-x,width*.36)
}
function trail(x,y,c){
 for(let i=0;i<11;i++){ctx.fillStyle=i%2?white:c;ctx.fillRect(x+Math.sin(i*13+time)*30,y-5-((i*9+time*145)%97),2,10)}
}
function rivalWeapon(f,x,y){
 const a=f.attack,dx=(hero.x-x)*f.face,u=a?clamp(a.t/a.wind,0,1):0;
 if(a?.fx==='twins'){drawTwins(a);return}
 ctx.save();ctx.translate(x,-y);ctx.scale(f.face,1);
 if(f.id===2){
  for(let j=0;j<2;j++){
   const active=a&&a.fx===(j?'redOrb':'blueOrb');
   const q=active?a.progress||0:0;
   const start=j?47:-23,sy=(j?-65:-58)+Math.sin(time*5+j*3)*4;
   if(active&&a.reflected)continue;
   const bx=active&&a.ball?(a.ball.x-x)*f.face:start,by=active&&a.ball?y-a.ball.h:sy;
   ctx.save();
   const fade=active&&a.fired?1-ease(sat((a.t-a.wind)/.24)):1;
   for(let k=5;k&&active;k--){
    const v=Math.max(0,q-k*.032);ctx.globalAlpha=(6-k)*.088*fade;
    ctx.fillStyle=j?coral:aqua;ctx.beginPath();
    const tail=ballPosition(a,v);ctx.arc((tail.x-x)*f.face,y-tail.h,10-k,0,6.283);ctx.fill()
   }
   ctx.globalAlpha=fade;orb(bx,by,active?14:10,j?coral:aqua,time*4+j);ctx.restore()
  }
 }else if(f.id===3){
  if(a?.fx==='hook'&&(!a.caught||a.t-a.wind<.245)){
   ctx.strokeStyle='#ffcc74';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(17,-48);ctx.lineTo(63,-126);ctx.stroke();
   const end=a.fired?dx:45+(Math.min(dx,a.reach)-45)*u;
   ctx.lineWidth=1.6;ctx.strokeStyle=white;ctx.beginPath();ctx.moveTo(63,-126);ctx.quadraticCurveTo(end,-111,end,-53);ctx.arc(end-6,-53,6,0,Math.PI);ctx.stroke();
   if(a.fired&&a.caught)orb(end,-50,7,gold,time*4)
  }
 }else if(a?.fx==='laser'){
   const p=a.t-a.wind;
   if(!a.fired){ctx.globalAlpha=.45+.3*Math.sin(time*35);ray(-span,-61,span,2,red);orb(35,-61,5+u*14,red,time*6)}
   else if(p<.37){ray(-span,-61,span,Math.max(1,32*(1-p/.37)),'#f94660');orb(35,-61,21,gold,time*9)}
 }
 ctx.restore()
}
const dodgeChance=[0,.16,.24,.32,.40];
const counterChance=[0,.03,.04,.05,.06];
function canRiposte(e,a){
 if(standingPractice()||rainActive(e))return false;
 // One roll per incoming strike, after a recent clean hit. No escape from ice, a fall or an ultimate.
 if(!e.id||!e.pressure||e.counterCD||e.cool||e.parry||e.guard||e.ice||e.frozen||e.dizzy||e.y||e.attack&&!e.attack.chainStep||e.prep||armoredCast(e)||!facing(e,hero))return false;
 if(a.antiAir||a.fixed||a.air||a.up||Math.abs(e.x-hero.x)>116||Math.abs(altitude(e)-altitude(hero))>46)return false;
 return Math.random()<counterChance[e.id]*(e.summoned?.55:1)
}
function counterStrike(e){
 const move=(e.id===2?jiaMelee:e.id===4&&phase===1?pianoMoves:enemies[e.id-1][3])[0].slice();
 move[0]='防反追拳';move[2]=e.summoned?5:6+e.id;move[3]=135;move[4]=.19;move[6]=33;
 attack(e,move,hero);e.attack.chainStep=0;
 if(phase===3)groupReady=clock+.55
}
function aiTricks(e,gap){
 if(e.parry)return true;
 const a=hero.attack;
 if(a&&!a.fired&&e.delay<.34&&!e.safe&&(a.bottle||a.wind-a.t<=.155)){
  const projected=a.bottle?(e.x-a.mark)*a.dir>=-23&&(e.x-a.mark)*a.dir<=92&&Math.abs(altitude(e)-a.shotFloor)<60:a.fixed?Math.abs(a.mark-e.x)<39:gap<=a.reach+6&&((e.x-hero.x)*hero.face>0||wideHits.has(a.fx));
  // One roll per genuine threat, never once per animation frame.
  const bit=1<<e.id;
  if(projected&&!(a.readBy&bit)){
   a.readBy=(a.readBy||0)|bit;
   if(!e.dashCD&&Math.random()<dodgeChance[e.id]*(e.summoned?.72:1)){
    const away=e.x<hero.x?-1:1,room=away<0?e.x-(portraitMode?48:span*.187):(portraitMode?span-48:span*.735)-e.x;
    if(startDodge(e,room>58?away:-away))return true
   }
   if(a.type!=='低'&&facing(e,hero)&&Math.random()<(hero.seq?.25:.10)+e.id*.025){
    e.guard=true;e.brace=e.delay=.23;return true
   }
  }
 }
 const early=a&&!a.fired&&a.target===e&&a.wind-a.t>.255;
 if(!rainActive(e)&&!e.cool&&!e.delay&&gap<145&&(!a||early)&&clock>=e.readAt){
  e.readAt=clock+.56;
  if(Math.random()<(early?.68:.14+e.id*.042)*(e.summoned?.5:1)){
    e.prep=.22;e.cool=2.45;e.delay=.52;return true
  }
 }
 return false
}
function superArt(s){
 const f=s.f,elapsed=s.t-castStart,p=sat(elapsed/s.travel),after=Math.max(0,elapsed-s.travel);
 const x=s.zone.x,sign=f.face;

 ctx.save();
 if(f.id===2){
   drawSnow(s,elapsed,p,after);
 }else if(f.id===3){
   const grow=ease(sat(p*1.8));
   const px=f.x;
   const height=106+108*grow*(1-ease(sat((after-.65)/.25)));
   const u=s.count?sat((elapsed-s.beats[s.count-1])/.13):0;
   const swipe=Math.sin(u*Math.PI);
   shadow(px,0,48+grow*44);
   drawFighter(3,s.count&&u<.69?1:0,px+sign*9*swipe,-13*Math.sin(Math.PI*p),sign,height,.07*swipe-.05*Math.sin(p*Math.PI));
   if(s.count){
    ctx.save();ctx.globalAlpha=1-u;
    for(let i=-1;i<=1;i++){
     const trail=x+i*36;
     ctx.beginPath();ctx.moveTo(trail-sign*34,-ground/unit+s.zone.floor);
     ctx.quadraticCurveTo(trail,-90,trail+sign*31,s.zone.floor+8);
     ctx.strokeStyle='#ff9b47';ctx.lineWidth=7;ctx.stroke();
     ctx.strokeStyle=white;ctx.lineWidth=2;ctx.stroke()
    }
    ctx.restore();
    ctx.translate(x,-56);ctx.scale(sign,s.count%2?1:-1);
    for(let i=-1;i<=1;i++){
     ctx.beginPath();ctx.moveTo(-40+i*13,-45);ctx.quadraticCurveTo(11+i*13,-33,30+i*13,43);
     ctx.strokeStyle='#ff982b';ctx.lineWidth=Math.max(.2,8*(1-u));ctx.stroke();
     ctx.strokeStyle=white;ctx.lineWidth=Math.max(.1,3*(1-u));ctx.stroke()
    }
   }
 }else if(s.piano)concertArt(s,elapsed,x);
 else if(s.rush)rushArt(s,elapsed);
 ctx.restore()
}
// Each note reaches the fixed zone on its own damage beat.
function concertArt(s,a,x){
 const d=s.f.face,show=ease(sat(a/.18))*ease(sat((s.beats[5]+.25-a)/.24));
 const px=s.f.x+d*20,py=s.zone.floor-s.f.floor-44+6*show;
 poseGear(2,px,py,0,1.04+show*.28,d);
 const from=px+d*16;
 if(s.count){
  ctx.save();ctx.globalAlpha=show*.6;
  const pulse=1-sat((a-s.beats[s.count-1])/.16);
  for(let lane=-2;lane<=2;lane++){
   ray(0,-53+lane*10,span,lane?1:3,lane%2?gold:aqua)
  }
  ctx.globalAlpha=show*(.32+.62*pulse);
  for(let i=0;i<10;i++)musicGlyph((i*span/10+a*147)%span,-55+Math.sin(i*3+a*14)*22,i%2?white:gold,a*4+i,.78);
  ctx.restore()
 }
 for(let j=0;j<6;j++){
  const u=(a-s.beats[j]+s.travel)/s.travel;
  if(u<0||u>1.23)continue;
  const c=j%2?aqua:gold,h=28+(j%3)*19;
  const tx=hero.x-(s.blocked.has(hero)?d*25:0),ty=-53-(j%3)*6;
  if(u>=1){
   const k=(u-1)/.23;ctx.save();ctx.globalAlpha=1-k;
   sweepArc(tx,ty,8+32*k,0,6.283,c,3);ctx.restore();continue
  }
  const point=v=>[from+(tx-from)*v,py-8+(ty-py+8)*v-h*Math.sin(Math.PI*v)];
  const [nx,ny]=point(u);
  ctx.save();
  for(let l=1;l<=3;l++){
   ctx.beginPath();ctx.moveTo(nx,ny+(l-2)*4);
   for(let k=1;k<=8;k++){const [xx,yy]=point(Math.max(0,u-k*.028));ctx.lineTo(xx,yy+(l-2)*4)}
   ctx.strokeStyle=l===2?white:c;ctx.lineWidth=l===2?2:1;ctx.globalAlpha=.64;ctx.stroke()
  }
  ctx.globalAlpha=1;musicGlyph(nx,ny,c,u*6+j,j===5?1.35:1);ctx.restore()
 }
}
function musicGlyph(x,y,c,angle,size=1){
  ctx.save();ctx.translate(x,y);ctx.rotate(.12*Math.sin(angle));ctx.scale(size,size);
  for(const pad of [2,0]){
   ctx.fillStyle=pad?ink:c;
   for(const [xx,yy,w,h] of [[-9,4,10,7],[-7,2,8,10],[-2,-13,4,21],[1,-13,6,4],[5,-10,4,6]])
    ctx.fillRect(xx-pad,yy-pad,w+pad*2,h+pad*2)
  }
  ctx.fillStyle=white;ctx.fillRect(-6,4,4,2);ctx.restore()
}
function playPiano(f,x,y){
 const a=f.attack,u=a?sat(a.t/a.wind):0,v=a?sat((a.t-a.wind)/a.recovery):0;
 const wind=ease(u),strike=ease(sat((u-.66)/.34))*(1-ease(sat(v*1.5)));
 const slam=a?.fx==='pound',chord=a?.fx==='chord',d=f.face;
 const px=x+d*(19+(slam?31:chord?42:4)*strike-9*Math.sin(Math.PI*u));
 const py=-y-44-(slam?49:8)*Math.sin(Math.PI*wind)+(slam?19:0)*strike;
 poseGear(2,px,py,(slam?-.32:chord?-.19:0)*Math.sin(Math.PI*u),1.04,d);
 if(slam&&a.fired&&v<.6)flareRing(px,-2,v/.6,gold,65);
 if(!a||!isNote(a.fx)||a.reflected||a.fired)return;
 const t=a.progress||0,c=a.fx==='treble'?gold:aqua;
 for(let i=5;i>=0;i--){
  const k=sat(t-i*.042),point=notePoint(a,k),xx=point.x,yy=-point.h;
  if(!i)musicGlyph(xx,yy,c,t*6,1.16);
  else{ctx.fillStyle=i%2?c:white;ctx.fillRect(xx,yy,7-i,3)}
 }
}
function rushArt(s,a){
 const f=s.f,d=f.face,after=a-s.travel;
 if(a<.43){
  ctx.save();ctx.globalAlpha=1-sat((a-.16)/.27);
  trail(s.startX,0,violet);
  if(s.launch){
   trail(s.launch,0,gold);
   for(const x of [s.startX,s.launch]){
    ctx.beginPath();ctx.ellipse(x,-65,10+22*sat(a/.4),72,0,0,Math.PI*2);
    ctx.lineWidth=3;ctx.strokeStyle=x===s.launch?gold:violet;ctx.stroke()
   }
  }
  ctx.restore()
 }
 if(!s.launch)return;
 ctx.translate(f.x,-64);ctx.scale(d,1);
 const fade=1-ease(sat((a-s.beats[5])/.22));
 const speed=sat((a-.10)/.22);
 ctx.globalAlpha=fade;
 for(let i=0;i<13;i++){
  const k=(a*4+i*.317)%1;
  ctx.fillStyle=i%3?gold:white;
  ctx.fillRect(-12-k*(26+100*speed),-46+i*8,6+speed*(16+20*k),i%3?2:3)
 }
 sweepArc(14,1,35+speed*7,-1.18,2.36,gold,5);
 sweepArc(14,1,31+speed*7,-1.01,2.02,white,2);
 if(after>=0){
  const k=sat((a-s.beats[s.count-1])/.13);
  ctx.globalAlpha*=1-k;
  sweepArc(53,3,8+k*42,0,6.283,white,4)
 }
}

function drawAntiAir(e){
 const a=e.attack;
 if(a.reflected)return;
 const u=sat(a.t/a.wind),v=flightCurve(sat((u-.27)/.73)),fade=sat((a.t-a.wind)/.18);
 if(fade>=1)return;
 const tx=a.mark,ty=-e.floor-a.aimHeight-54;
 const ox=a.source+a.dir*(e.id===3?49:32),oy=-e.floor-62;
 const c=a.fx==='skyLance'?coral:e.id===1?violet:e.id===4?gold:aqua;
 ctx.save();
 if(!a.fired){
  ctx.strokeStyle=c;ctx.lineWidth=2;ctx.globalAlpha=.88;
  for(let j=0;j<4;j++)sweepArc(tx,ty,36-13*u,j*1.571+u,.96,c,2);
  ctx.globalAlpha=.48;
  for(let i=1;i<9;i++)ctx.fillRect(ox+(tx-ox)*i/9-1,oy+(ty-oy)*i/9-1,3,3)
 }
 const x=ox+(tx-ox)*v,y=oy+(ty-oy)*v;
 ctx.globalAlpha=1-fade;
 if(a.fx==='skyLance'){
  ctx.save();ctx.translate(ox,oy);ctx.rotate(Math.atan2(ty-oy,tx-ox));
  ray(0,0,Math.hypot(tx-ox,ty-oy)*v,4+9*v,c);ctx.restore()
 }
 for(let i=7;i>0;i--){
  const k=Math.max(0,v-i*.04);
  ctx.globalAlpha=(1-fade)*(8-i)*.1;ctx.fillStyle=i%2?c:white;
  ctx.fillRect(ox+(tx-ox)*k-i/2,oy+(ty-oy)*k-i/2,10-i,10-i)
 }
 ctx.globalAlpha=1-fade;
 const r=6+7*sat(u/.27);
 if(e.id===2){
  for(const d of [-1,1])orb(x+d*14*Math.cos(v*9),y+d*11*Math.sin(v*9),r*.78,d===1?coral:aqua,v*7)
 }else if(e.id===3){
  ctx.translate(x,y);ctx.rotate(Math.atan2(ty-oy,tx-ox));
  for(let k=-1;k<=1;k++){
   ctx.fillStyle='#f68d39';ctx.fillRect(-14,k*9-3,28,6);
   ctx.fillStyle=white;ctx.fillRect(-12,k*9-2,32,3)
  }
 }else if(a.fx==='noteRise')musicGlyph(x,y,gold,v*6,1.25);
 else orb(x,y,r,c,u*7);
 ctx.restore()
}

function drawTwins(a){
 if(a.reflected)return;
 const sign=a.dir,p=a.progress||0,after=Math.max(0,a.t-a.wind);
 const point=a.ball||ballPosition(a,0);
 ctx.save();
   const angle=p*Math.PI*2+after*28,radius=17+9*p;
   ctx.translate(point.x,-point.h);ctx.rotate(angle*sign);
   for(let j=0;j<2;j++){
    ctx.rotate(Math.PI);
    const color=j?coral:aqua;
    for(let k=0;k<9;k++){
     const v=k/9;ctx.globalAlpha=.83-v*.64;
     ctx.fillStyle=color;ctx.beginPath();ctx.arc(Math.cos(v*2.8)*radius,-Math.sin(v*2.8)*radius,16*(1-v)+2,0,Math.PI*2);ctx.fill()
    }
    ctx.globalAlpha=1;orb(radius,0,15,color,angle);ctx.fillStyle=j?aqua:coral;ctx.fillRect(radius-4,-4,8,8)
   }
   if(after>0){sweepArc(0,0,44,0,2.7,aqua,3);sweepArc(0,0,44,Math.PI,2.7,coral,3)}
 ctx.restore()
}

function tickFreeze(f,dt){
 f.frozen=Math.max(0,f.frozen-dt);
 if(f.frozen<1e-7)f.frozen=0;
 f.ice=f.frozen;f.guard=false;f.v=f.vy=0
}
function drawFrozen(f){
 const x=f.x,y=-f.y;
 drawFighter(0,0,x,y,f.face,110,0,false,true);
 ctx.save();ctx.translate(x,y-53);
 ctx.beginPath();ctx.moveTo(-38,24);ctx.lineTo(-33,-34);ctx.lineTo(-8,-57);
 ctx.lineTo(22,-49);ctx.lineTo(39,-14);ctx.lineTo(34,41);ctx.lineTo(-17,53);ctx.closePath();
 ctx.fillStyle='#5ceeff3b';ctx.fill();ctx.strokeStyle='#c3fbff';ctx.lineWidth=2;ctx.stroke();
 ctx.strokeStyle='#94edff';ctx.beginPath();ctx.moveTo(-32,-33);ctx.lineTo(-16,-21);
 ctx.lineTo(-22,6);ctx.lineTo(-15,50);ctx.moveTo(22,-48);ctx.lineTo(11,-26);ctx.lineTo(38,-14);ctx.stroke();
 ctx.fillStyle=white;ctx.fillRect(-28,-28,3,13);ctx.fillRect(-33,-23,13,3);
 label('冰冻 '+f.frozen.toFixed(1)+'s',0,-72,14,aqua);
 ctx.restore()
}
function drawSnow(s,elapsed,p,after){
 const d=s.f.face,q=sat((p-.28)/.72),travel=flightCurve(q);
 const origin=s.f.x+d*35,dx=s.zone.x-origin,dy=s.zone.floor-s.f.floor;
 const x=origin+dx*travel,y=-55+dy*(1-travel)-Math.sin(q*Math.PI)*24;
 const radius=73*ease(sat(p/.28)),breakup=sat(after/.34);
 ctx.save();ctx.translate(x,y);
 if(!s.count)for(let i=1;i<=14;i++){
  const v=flightCurve(sat(q-i*.017));
  ctx.globalAlpha=.8-i*.048;ctx.fillStyle=i%2?aqua:white;
  ctx.fillRect(dx*(v-travel),dy*(travel-v)+Math.sin(i*3.7+elapsed*23)*22,4,4)
 }
 ctx.globalAlpha=1-breakup;
 ctx.rotate(d*(elapsed*12+q*3));ctx.scale(radius/56,radius/56);
 ctx.fillStyle='#70ebff32';ctx.beginPath();ctx.arc(0,0,51,0,6.284);ctx.fill();
 for(let i=0;i<6;i++){
  ctx.rotate(Math.PI/3);
  ctx.save();ctx.translate(0,-breakup*52);ctx.rotate(breakup*(i%2?1:-1));
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-56);
  for(const side of [-1,1]){
   ctx.moveTo(0,-31);ctx.lineTo(side*15,-43);ctx.moveTo(0,-20);ctx.lineTo(side*10,-27);
   ctx.moveTo(0,-5);ctx.lineTo(side*11,-15);ctx.lineTo(0,-20)
  }
  for(const [w,c] of [[9,'#1464b4'],[6,'#6cedff'],[2,'#f3ffff']]){
   ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
  }
  ctx.fillStyle=white;ctx.fillRect(-3,-57,6,6);ctx.restore()
 }
 ctx.restore()
}

// Drawing and collision sample the same path in arena coordinates.
function ballPosition(a,p){
 const twin=a.fx==='twins',redBall=a.fx==='redOrb';
 const start=a.source+a.dir*(twin?18:redBall?47:-23);
 const sy=twin?56:redBall?65:58,ey=twin?56:redBall?82:19;
 return {x:start+(a.mark-start)*p,h:sy+(ey-sy)*p+Math.sin(p*Math.PI)*(twin?13:redBall?25:-15)}
}
function ballOverlaps(f,a,t,point){
 const twin=a.fx==='twins',half=twin?50:34,edge=twin?32:13;
 const dy=point.h+f.floor-altitude(t);
 if(t.crouch&&a.fx==='redOrb')return false;
 return Math.abs(point.x-t.x)<=half&&dy>=3-edge&&dy<=(t.crouch?58:103)+edge
}
function advanceBalls(f,a){
 const twin=a.fx==='twins',start=twin?.16:.27;
 const u=sat((a.t/a.wind-start)/(1-start));
 const p=flightCurve(u),point=ballPosition(a,p),old=a.ball||ballPosition(a,0);
 const previous=a.progress||0;
 a.ball=point;a.progress=p;a.travelling=true;
 if(u<.15||!canIntercept(hero)||hero.crouch&&a.fx==='redOrb')return;
 const hit=flightContact({x:old.x,h:old.h+f.floor},{x:point.x,h:point.h+f.floor},hero,twin?50:34,twin?32:13);
 if(!hit)return;
 a.progress=previous+(p-previous)*hit.part;
 a.ball={x:hit.x,h:hit.h-f.floor};a.wind=a.t;a.contact=hit
}

// Close-range chains only. Projectiles, counters, hooks and specials end separately.
const jiaMelee=[['赤星拳',1,9,101,.35,'中',20,'starFist'],['蓝焰踢',2,11,117,.41,'中',24,'starKick']];
const chainOpeners=new Set(['疾风拳','回旋踢','赤星拳','蓝焰踢','猫爪直拳','雨靴横扫','琴键突击','踏板踢','鹿角冲拳','破阵扫腿','踏星飞踢']);
const counterStrings=[
 null,
 ['疾风追拳','旋身追踢'],
 ['赤星追拳','冰轮侧踢'],
 ['猫爪追拳','雨靴蹬击'],
 ['鹿角追拳','旋身横踢'],
 ['琴键连奏','琴踏侧踢']
];
function linkEnemyStrike(f,a){
 if(!a.connected||!a.chainStep||a.chainStep>=(f.id===4?3:2))return false;
 if(!f.hp||f.stun||f.down||hero.down||!hero.hp||hero.safe||hero.evade||shield||Math.abs(altitude(f)-altitude(hero))>55||Math.abs(f.x-hero.x)>133)return false;
 const third=a.chainStep===2,kick=a.frame!==2,piano=f.id===4&&phase===1;
 const name=third?(piano?'终止和弦':kick?'踏星终踢':'破阵重拳'):counterStrings[piano?5:f.id][+kick];
 const fx=piano?'chord':f.id===2?(kick?'starKick':'starFist'):'chain';
 const damage=round((third?12:5+f.id)*(f.summoned?.75:1));
 const wind=(third?.31:f.id===4?.225:.195)+(f.summoned?.09:0);
 attack(f,[name,kick?2:1,damage,137,wind,'中',36,fx,third?.47:.34],hero);
 f.attack.chainStep=a.chainStep+1;
 if(phase===3)groupReady=clock+wind+.34;
 return true
}
