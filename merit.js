'use strict';
// Regular clears and a consumed exam sheet must survive a return to the title.
const exam=8,meritKey='dorm338.merit.1';
const questions=['保研了吗','国奖拿了吗','学工搞了吗','综测混了吗','课题组进了吗','实习有了吗'];
const endingLine='隐藏结局：我们一起去看极光吧，抛下现在的一切';
let merit={clears:honors.wins,owned:honors.wins>=3,spent:false},runHurt=false,completed=false;
let sequence=null,mirrorFight=false;
function readMerit(){
 try{
  const m=JSON.parse(localStorage.getItem(meritKey));
  if(m&&Number.isSafeInteger(m.clears)&&m.clears>=0&&typeof m.owned==='boolean'&&typeof m.spent==='boolean')merit=m
 }catch{canSave=false}
}
readMerit();
function writeMerit(){
 try{localStorage.setItem(meritKey,JSON.stringify(merit))}catch{canSave=false}
}
function examStatus(){
 return merit.owned?'优绩主义 · 已解锁':merit.spent?'试卷已撕碎 · 四关全程无伤可取回':'优绩主义 · 通关 '+merit.clears+' / 3 次'
}
function recordClear(){
 if(completed||mirrorFight)return;
 completed=true;readMerit();
 const had=merit.owned;
 merit.clears++;
 if(merit.spent?!runHurt:merit.clears>=3){merit.owned=true;merit.spent=false}
 writeMerit();
 const msg=document.createElement('div');msg.className='examReward';
 msg.textContent=!had&&merit.owned?'获得「优绩主义」 · 可在选择武器中装备':examStatus();
 if(!canSave)msg.textContent+=' · 本次记录未能保存';
 $('#details').prepend(msg)
}
function examPaper(g){
 g.fillStyle=ink;g.fillRect(-5,-27,44,56);
 g.fillStyle='#fff8df';g.fillRect(-3,-25,40,52);
 g.fillStyle='#d9cba5';g.fillRect(-3,-25,3,52);
 g.fillStyle='#425171';g.fillRect(5,-20,23,2);g.fillRect(8,-16,18,1);
 for(let i=0;i<4;i++)g.fillRect(4,8+i*4,i%2?21:28,1);
 g.save();g.translate(17,-3);g.rotate(-.14);
 g.strokeStyle=g.fillStyle='#cc2039';g.lineWidth=1.5;g.strokeRect(-17,-10,34,19);
 g.font='900 15px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('满绩',0,0);
 g.restore();g.fillStyle='#dc2445';g.fillRect(26,16,3,4);g.fillRect(29,13,3,5);g.fillRect(32,10,2,4)
}
function startSlaps(t,a){
 const h=hero;
 // A short shoulder step closes the last few pixels without crossing the target.
 h.x=edgeX(t.x-h.face*64);
 interruptHit(t,h.face,.25);t.v=t.vy=0;
 h.attack=null;h.v=h.vy=h.walk=0;queue=null;clearCounter();
 sequence={kind:'slaps',t:0,hit:0,target:t,damage:a.dmg};
 slapBeat(sequence)
}
const slapTime=.355;
function slapBeat(s){
 const t=s.target,i=s.hit++,dir=hero.face;
 const damage=outgoing(hero,t,s.damage);
 loseHP(t,damage);countHit();charge(t,3);t.flash=.075;t.impactTime=.17;t.impactPower=1;t.impactDir=dir;
 t.stun=.24;shake=i===5?6:3;stop=.036;
 const x=t.x-dir*16,y=altitude(t)+72;
 burstFX(x,y,i%2?gold:white,dir,i===5?1.35:.95);
 sparks(x,y,'#ff5665',9);tone(475+i*80,63,.092,'triangle',.13);tone(125,32,.105,'square',.045);hud()
}
function sequenceStep(dt){
 const s=sequence;s.t+=dt;
 if(s.kind==='tear'){
  if(!s.torn&&s.t>=.88){
   s.torn=true;
   if(!training){
    merit.owned=false;merit.spent=true;writeMerit();
    inventory=inventory.filter(id=>id!==exam);bagStart=inventory.slice();
    gearStart=weapon=selection=0;equipUI();hud()
   }
   shake=5;
   for(let i=0;i<6;i++)tone(1650-i*165,95,.115,'sawtooth',.037,i*.025)
  }
  if(s.t>=1.92){
   if(!training)startMirror();
   else{
    sequence=null;root.classList.remove('cinema');clearControls();
    pop(hero.x,altitude(hero)+128,'训练中保留试卷',gold,15)
   }
  }
  return
 }
 if(s.kind==='arrival'){
  if(s.t>=1.3){sequence=null;root.classList.remove('entering');clearControls()}
  return
 }
 const t=s.target;
 t.flash=Math.max(0,t.flash-dt);t.impactTime=Math.max(0,t.impactTime-dt);
 if(s.hit<6&&s.t>=s.hit*slapTime)slapBeat(s);
 if(s.t>=slapTime*6){
  sequence=null;hero.attack=null;queue=null;
  if(!t.hp||!armoredCast(t))knock(t,hero.face);hero.skillCD=Math.max(.25,hero.skillCD-s.t);
  clearControls();resolve()
 }
}
function tearPaper(){
 readMerit();
 if(!merit.owned||mirrorFight){weapon=gearStart=0;equipUI();return false}
 hero.energy=hero.partialEnergy=0;hero.attack=null;hero.guard=false;
 clearControls();resetChain();root.classList.add('cinema');sequence={kind:'tear',t:0};hud();
 melody([440,554,659,880]);return true
}
function startMirror(){
 weapon=gearStart=0;start(3,true);intro=0;phase=3;
 foe.mirror=true;stageText='另一个我';phaseText='山巅 · 镜像';
 sequence={kind:'arrival',t:0};portrait(bars[1].querySelector('canvas'),0,true);
 hud();melody([330,392,494,659])
}
function finishMirror(){
 setMode('result');
 $('#box').classList.toggle('auroraEnd',won);
 if(won){
  root.classList.add('cinema');
  panel('AURORA  /  338','隐藏结局','<div class="endingLine">'+endingLine.slice(5)+'</div>','返回标题',goHome);
  $('#homeBtn').hidden=true;melody([330,494,554,659,740,988,1109])
 }else{
  panel('山巅 · 镜像','再试一次','另一个我还剩 '+foe.hp+' 点体力<br>试卷已撕碎，可徒手重试。','再战自己',startMirror);
  melody([330,247,165])
 }
}
function drawSequence(){
 const s=sequence,t=s.t,cx=W/unit/2;
 ctx.save();if(s.kind==='slaps')worldCamera();ctx.translate(0,ground);ctx.scale(unit,unit);
 if(s.kind==='slaps'){
  const p=sat((t-(s.hit-1)*slapTime)/slapTime),dir=hero.face,b=s.target;
  const x=hero.x,y=-altitude(b);
  const drive=1-Math.sin(Math.PI*p)**2;
  ctx.fillStyle='#11112955';ctx.fillRect(0,-ground/unit,span,H/unit);
  ctx.translate(x,y);
  drawEquipped({...hero,x:0,y:0},{frame:1,step:s.hit%2?1:2,t:.16*drive,wind:.16,recovery:.25},exam);
  ctx.scale(dir,1);
  ctx.strokeStyle='#ffdc77';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-52,52,65,0,0,Math.PI*2);ctx.stroke();
  if(p<.5)sweepArc(6,-61,61,s.hit%2?-1.1:-.2,1.52,white,4*(1-2*p));
  ctx.restore();ctx.save();ctx.translate(W/2,H*.425);ctx.scale(unit,unit);
  ctx.fillStyle='#271629ed';ctx.fillRect(-123,-21,246,42);
  ctx.fillStyle='#ff415a';ctx.fillRect(-123,-21,5,42);ctx.fillRect(118,-21,5,42);
  label(s.hit+'/6',-84,0,17,gold);label(questions[s.hit-1],19,0,24,white);
 }else if(s.kind==='tear'){
  ctx.fillStyle='#080f28db';ctx.fillRect(0,-ground/unit,span,H/unit);
  ctx.translate(cx,-ground/unit*.39);
  label(arts[exam][0],0,-119,32,gold,5);
  const u=sat((t-.88)/.96),k=ease(u);
  const tug=ease(sat((t-.55)/.34)),spread=44+3*tug+80*ease(sat(u*2.7));
  drawFighter(0,3,-8,79,1,164,-.035);
  for(const d of [-1,1]){
   sleeve(20*d,-6,spread*d,12-32*k,d<0);
   ctx.fillStyle='#ffce7b';
   for(let j=0;j<7;j++){
    const q=(j/7+t*.85)%1;ctx.globalAlpha=(1-q)*.55;
    ctx.fillRect(d*(58+q*163),-58+j*18,27*d,2)
   }
   ctx.globalAlpha=1
  }
  if(!u){
   ctx.save();ctx.scale(2.1,2.15);ctx.translate(-17,-1);examPaper(ctx);ctx.restore()
  }else for(let j=0;j<6;j++)for(let i=0;i<4;i++){
   const dx=i-1.5,dy=j-2.5;
   ctx.save();ctx.translate(dx*23+dx*(92+j*14)*k,dy*20+dy*47*k+80*k*k-34*Math.sin(u*Math.PI));
   ctx.rotate((i-j*.6)*k*3);ctx.globalAlpha=1-k*k;
   ctx.beginPath();ctx.rect(-11.6,-10.2,23.2,20.4);ctx.clip();
   ctx.scale(2.1,2.15);ctx.translate(-17-dx*11,-1-dy*9.3);examPaper(ctx);ctx.restore()
  }
  for(const d of [-1,1])knuckles(d*spread,12-32*k);
  if(t>.55&&t<1.12){
   ctx.fillStyle=white;
   for(let i=0;i<Math.min(14,(t-.55)*41);i++)ctx.fillRect(i%2?0:-4,-61+i*9,5,10)
  }
  ctx.globalAlpha=sat((t-1.62)/.3);ctx.fillStyle=white;ctx.fillRect(-span,-H/unit,2*span,2*H/unit)
 }else{
  ctx.fillStyle='rgba(228,255,252,'+(1-ease(sat(t/.55)))+')';ctx.fillRect(0,-ground/unit,span,H/unit);
  label('山巅  ·  另一个我',cx,-ground/unit*.56,26,aqua,5)
 }
 ctx.restore()
}
