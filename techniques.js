'use strict';
// Autonomous projectiles use arena coordinates, independent of the caster after release.
let volleys=[],speech=null;
const flightRate=1.12;
const summonOrder=[1,3,2];
const summonLines=['赵逢奥老师，我还记得你','愤怒的哈基米','冰冰冰冰冰'];
const specials=new Set(['purple','counterBlink','redOrb','blueOrb','twins','keys','hook','laser','treble','bassNote','rain','keyBlock','dive','ambush']);
function specialStrike(a){return !!a&&(a.antiAir||a.mirrorHeavy||specials.has(a.fx)||a.name==='凌空扑击'||a.name==='宿舍长重击'||a.name==='琴身重落')}
function edgeX(x){return clamp(x,portraitMode?48:span*.187,portraitMode?span-48:span*.735)}
function behindHero(){
 // Leave room behind a cornered player without changing the player's position.
 const x=clamp(hero.x-hero.face*62,18,span-18);
 return x
}
function addReinforcements(count,announce=true){
 while(reinforcements.length<count){
  const i=reinforcements.length,id=summonOrder[i];
  const x=span*[.19,.325,.595][i],e=fighter(id,x,assistHP[id],x<hero.x?1:-1);
  e.summoned=true;e.delay=.48+i*.2;e.nextLeap=clock+.38+i*.19;
  squad.push(e);reinforcements.push(e);
  if(announce){
   speech={line:summonLines[i],left:1.65};
   burstFX(x,58,hues[id],1,1.5);sparks(x,36,hues[id],17);tone(230,880,.24,'triangle',.09)
  }
 }
 hud()
}
function transferTeam(n){
 const survivors=reinforcements;
 squad=[foe];reinforcements=[];
 for(const [i,old] of survivors.entries()){
  const e=fighter(old.id,span*[.19,.325,.595][i],old.max,1);
  Object.assign(e,{hp:old.hp,energy:old.energy,partialEnergy:old.partialEnergy,looted:old.looted,summoned:true,delay:.65+i*.32,nextLeap:clock+.62+i*.33});
  squad.push(e);reinforcements.push(e)
 }
 addReinforcements(n,false);groupReady=clock+.4
}
function allyStep(e,dt){
 if(e.leap){
  const k=e.leap;
  k.time+=dt;const p=sat(k.time/.46);
  if(p<.65){k.to=behindHero();k.floor=hero.floor}
  e.x=k.from+(k.to-k.from)*ease(p);
  e.floor=0;e.y=k.start+(k.floor-k.start)*ease(p)+94*4*p*(1-p);
  e.face=hero.x>e.x?1:-1;
  if(p>=1){
   e.leap=null;e.floor=k.floor;e.y=e.vy=0;e.nextLeap=clock+rnd(2.1,2.95)+(e.id===2?.45:e.id===3?.25:0);
   const kick=e.id===3;
   attack(e,[[null,'闪身追拳','冰星突袭','飞扑追踢'][e.id],kick?2:1,6+e.id,135,.24,'中',28,'ambush',.32],hero);
   sparks(e.x,e.floor+6,hues[e.id],7)
  }
  return
 }
 if(e.brace||e.parry||e.delay||hero.down||hero.safe||hero.frozen||isHooked()||clock<e.nextLeap||clock<groupReady)return;
 if(squad.some(o=>o!==e&&o.hp&&(o.warning||o.leap||o.attack&&!o.attack.fired)))return;
 e.leap={from:e.x,start:altitude(e),to:behindHero(),floor:hero.floor,time:0};
 e.v=e.vy=0;groupReady=clock+.94+finalRecovery;tone(210,470,.12,'triangle',.04)
}
function blinkCounter(e){
 warpPixels(e,e.x,altitude(e),false);e.x=behindHero();e.floor=hero.floor;e.y=e.vy=e.v=0;
 e.blinkAt=clock+rnd(5.2,7.1);
 warpPixels(e,e.x,e.floor,true);
 attack(e,['瞬身反击',1,12,128,.34,'中',26,'counterBlink',.37],hero);
 tone(1080,137,.12,'sine',.07)
}
function enemyTechnique(e,gap){
 if(e.delay||e.y||hero.safe||hero.down)return false;
 if(e.id===1&&clock>=e.blinkAt&&gap<315&&!hero.y){
  blinkCounter(e);return true
 }
 if(e.id===2&&clock>=e.keysAt&&gap<410){
  attack(e,['键语',1,0,410,.26,'中',0,'keys',.35],hero);
  e.keysAt=clock+rnd(5.3,7.6);return true
 }
 if(e.id===3){
  if(rainActive(e))return true;
  // Never arm reflection and rain together, even after a long stun or practice pause.
  if(!e.prism&&clock>=e.rainAt){
   e.rainAt=clock+rnd(7.6,9.6);rainText(e);return true
  }
  if(clock>=e.prismAt&&e.rainAt-clock>2){
   e.prism=2;e.prismAt=clock+rnd(16,20);tone(365,1130,.29,'triangle',.09);
   pop(e.x,altitude(e)+128,'彩虹反弹',gold,16)
  }
 }
 return false
}
function projectile(e,fx,x,h,w,vx,vy,delay,damage){
 volleys.push({owner:e,fx,x,h,w,vx,vy,delay,t:0,wind:Infinity,frame:1,dmg:damage,type:'中',gear:0,reach:2000,dash:0,hazard:true})
}
function sendKeys(e){
 const widths=[rnd(34,53),rnd(62,84),rnd(94,121)];
 for(let i=0;i<3;i++){
  const w=widths.splice(Math.floor(Math.random()*widths.length),1)[0];
  projectile(e,'keyBlock',e.x+e.face*(24-w/2),altitude(e)+[21,52,84][i],w,e.face*rnd(290,450)*flightRate,0,i*.115,6)
 }
 pop(e.x,altitude(e)+130,'键语',aqua,16);tone(580,1200,.16,'square',.03)
}
// Keep the lock through delayed drops and a short opening after the last hit or miss.
function rainActive(e){
 return e.id===3&&(clock<e.rainRestUntil||volleys.some(a=>a.owner===e&&a.fx==='rain'))
}
function removeVolley(i){
 const a=volleys[i];volleys.splice(i,1);
 if(a.fx==='rain'&&!rainActive(a.owner))a.owner.rainRestUntil=clock+.5
}
function rainText(e){
 e.prism=e.prep=e.parry=e.warning=0;e.attack=null;
 shake=5;tone(108,35,.37,'sawtooth',.07);
 const lo=edgeX(0),hi=edgeX(span);
 for(let i=0;i<11;i++){
  const x=i%4===0?clamp(hero.x+rnd(-21,21),lo,hi):lo+(hi-lo)*((i*.618+rnd(0,.18))%1);
  projectile(e,'rain',x,Math.max(300,typeof ground==='number'?ground/unit+18:345),55,0,-rnd(280,380)*flightRate,.18*i,4)
 }
}
function updateVolleys(dt){
 if(speech&&(speech.left-=dt)<=0)speech=null;
 for(let i=volleys.length-1;i>=0;i--){
  const a=volleys[i],f=a.owner;
  if(!f.hp){volleys.splice(i,1);continue}
  if(a.delay>0){a.delay-=dt;continue}
  a.t+=dt;const dx=a.vx*dt,dy=a.vy*dt;
  a.x+=dx;a.h+=dy;
  if(canIntercept(hero)&&!isHooked())a.contact=flightContact({x:a.x-dx,h:a.h-dy},a,hero,a.w/2+17,12);
  if(a.contact){
   removeVolley(i);a.wind=a.t;a.fired=true;
   strike(f,hero,a);hud();resolve();if(mode!=='play'||intro)return
  }else if(a.h< -16||a.x< -a.w||a.x>span+a.w)removeVolley(i)
 }
}
let rainStamp;
function drawVolleys(){
 for(const a of volleys){
  if(a.delay>0)continue;
  const x=round(a.x),y=-round(a.h),w=round(a.w),l=x-(w>>1);
  if(a.fx==='rain'){
   ctx.fillStyle='#f24a984d';ctx.fillRect(l+5,y-30,w-10,30);
   for(let j=0;j<4;j++){ctx.fillStyle=j%2?'#ff75bb':'#ffe190';ctx.fillRect(l+5+j*13,y-18-j%2*11,3,11)}
   ctx.fillStyle=ink;ctx.fillRect(l-2,y-14,w+4,29);
   ctx.fillStyle='#bc3375';ctx.fillRect(l,y-11,w,24);
   ctx.fillStyle='#461c51';ctx.fillRect(l+2,y-10,w-4,20);
   if(!rainStamp){
    rainStamp=surface(54,26);const g=rainStamp.getContext('2d');
    g.font='1000 19px "PingFang SC",sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.strokeStyle=ink;g.lineWidth=2;g.strokeText('躺平',27,13);
    g.fillStyle='#ffed9c';g.fillText('躺平',27,13)
   }
   ctx.drawImage(rainStamp,x-27,y-13)
  }else{
   const dir=Math.sign(a.vx);
   ctx.fillStyle='#349bfb60';ctx.fillRect(l-dir*21,y-6,w,12);
   ctx.fillStyle=ink;ctx.fillRect(l-2,y-10,w+4,20);
   ctx.fillStyle='#1646be';ctx.fillRect(l,y-8,w,16);
   ctx.fillStyle='#3eaeff';ctx.fillRect(l+2,y-7,w-4,11);
   ctx.fillStyle='#bffaff';ctx.fillRect(l+3,y-7,w-6,3);
   for(let j=6;j<w-3;j+=12)ctx.fillRect(l+j,y-1,4,3)
  }
 }
 if(speech){
  const x=span/2,y=-ground/unit*.465;
  ctx.save();ctx.globalAlpha=sat(speech.left*4);
  ctx.fillStyle='#17132de8';ctx.fillRect(x-142,y-17,284,34);
  label(speech.line,x,y,19,gold);ctx.restore()
 }
}
function paintPrism(f){
 const x=f.x,y=-f.y-52;
 for(let j=0;j<6;j++){
  const a=time*5+j*Math.PI/3;
  sweepArc(x,y,56+2*Math.sin(time*8),a,.84,'hsl('+j*60+',98%,68%)',3.5)
 }
 label(f.prism.toFixed(1)+'s',x,y-72,14,white)
}

// Pixel fragments peel off the source and assemble back into a silhouette.
function warpPixels(f,x,h,arrive){
 const id=f.mirror?0:f.id===4&&phase>1?5:f.id;
 const color=f===hero?aqua:f.id===1?violet:gold;
 for(let i=0;i<28;i++){
  const row=i%7,side=i%4-1.5,life=.13+(i%5)*.023;
  const px=x+side*(row===6?8:13),py=h+12+row*14;
  const vx=side*(72+i%5*19),vy=(row-2)*41+30;
  effects.push({x:px+(arrive?vx*life:0),y:py+(arrive?vy*life:0),dx:arrive?-vx:vx,dy:arrive?vy:-vy,
   size:3+i%5,color:i%3?color:white,life,max:life})
 }
 if(arrive)f.assemble=.19;
 else effects.push({ghost:id,face:f.face,x,y:h,dx:0,dy:0,life:.17,max:.17})
}
function pixelMask(x,y,u,building){
 ctx.beginPath();
 for(let i=0;i<14;i++)for(let j=0;j<15;j++){
  if((((i*37+j*61+i*j*17)%101)/101<u)===building)ctx.rect(x-77+i*11,y-154+j*11,11.5,11.5)
 }
 ctx.clip()
}
function pixelGhost(s){
 const u=1-s.life/s.max,size=s.ghost===5?139:110;
 ctx.save();pixelMask(s.x,-s.y,u,false);
 ctx.globalAlpha=.72*(1-u);drawFighter(s.ghost,0,s.x,-s.y,s.face,size,0,true);ctx.restore()
}
function canRetaliate(){
 const h=hero;
 return h&&h.hp&&h.stun>0&&h.lastAttacker?.hp&&squad.includes(h.lastAttacker)&&!h.dizzy&&!h.down&&!h.frozen&&!isHooked()&&!superMove&&!intro
}
function retaliate(){
 const h=hero,t=h.lastAttacker;
 if(h.energy<50){pop(h.x,altitude(h)+116,'还击需 50 能量',gold,13);return}
 h.energy-=50;h.stun=h.impactTime=h.flash=h.evade=h.v=h.vy=0;
 h.lastAttacker=null;clearCounter();resetChain();queue=null;h.crouch=false;
 h.guard=false;h.parry=0;
 const side=t.x>=h.x?1:-1;
 attack(h,['破招反击',1,13,164,.135,'中',0,'reversal',.19],t);
 Object.assign(h.attack,{reversal:true,step:1,pattern:'R',originY:altitude(h),destination:edgeX(t.x-side*57),destinationY:t.floor});
 sparks(h.x,altitude(h)+48,aqua,12);tone(190,1060,.13,'triangle',.11);hud()
}
function reversalStep(f,a){
 const p=ease(sat(a.t/a.wind));
 f.x=a.source+(a.destination-a.source)*p;
 f.floor=p===1?a.destinationY:0;
 f.y=p===1?0:a.originY+(a.destinationY-a.originY)*p+10*Math.sin(p*Math.PI);
 f.vy=0;f.face=a.target.x>=f.x?1:-1
}
