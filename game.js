'use strict';
const enemies=[
 ['赵逢奥',190,92,[['疾风拳',1,8,92,.48,'高',17],['回旋踢',2,12,114,.56,'中',29]]],
 ['贾子傲',230,102,[['赤焰球',1,10,148,.49,'高',0,'redOrb'],['冰蓝球',1,12,174,.59,'低',0,'blueOrb'],['双星合击',1,15,210,.69,'中',0,'twins']]],
 ['马峥恒',270,116,[['鱼缸撞击',1,12,100,.36,'高',20],['雨靴横扫',2,15,116,.49,'低',22],['凌空扑击',4,17,145,.6,'中',50],['钓竿连击',1,7,268,.77,'中',0,'hook',.76]]],
 ['梁楚桐',310,132,[['鹿角冲拳',1,14,107,.34,'高',25],['破阵扫腿',2,16,128,.46,'低',29],['踏星飞踢',2,19,158,.57,'中',60],['宿舍长重击',4,23,180,.76,'中',78],['全屏激光',1,21,2000,.87,'中',0,'laser',.57]]]
];
const pianoMoves=[
 ['琴键突击',1,14,113,.37,'中',22,'chord'],
 ['琴身重落',3,17,146,.56,'低',34,'pound'],
 ['高音飞奏',1,16,238,.57,'高',0,'treble'],
 ['低音回响',1,18,320,.7,'低',0,'bassNote'],
 enemies[3][3][4]
];
const isNote=fx=>fx==='treble'||fx==='bassNote';
const root=$('#game'),overlay=$('#overlay'),play=$('#play');
let soundOn=true,audioCtx,mode='home',level=0,ready=false,hero,foe,time=0,intro=0,stop=0,shake=0,
effects=[],combo=0,chain=0,record=0,clock=0,endTime=0,won=false,queue=null,dir=0,span=640,unit=1;
const held=new Map();
function unlock(){
 if(!window.AudioContext)return;
 audioCtx??=new AudioContext();
 if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{})
}
function tone(hz,to,dur=.08,type='square',power=.04,delay=0){
 if(!soundOn||!audioCtx)return;
 let o=audioCtx.createOscillator(),v=audioCtx.createGain(),t=audioCtx.currentTime+delay;
 o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);v.gain.setValueAtTime(power,t);
 v.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(v);v.connect(audioCtx.destination);o.start(t);o.stop(t+dur)
}
function melody(notes){notes.forEach((n,i)=>tone(n,n,.16,'square',.035,i*.095))}
function setMode(m){if(m!=='result')$('#box').classList.remove('bossResult');mode=m;root.dataset.mode=m;overlay.hidden=!['help','pause','result'].includes(m);clearControls()}
function panel(top,title,body,action,fn,extra){
 $('.eyebrow').textContent=top;$('#box h1').textContent=title;$('#details').innerHTML=body;
 $('#ok').textContent=action;$('#ok').onclick=()=>{unlock();tone(480,860);fn()};
 $('#more').hidden=!extra;$('#homeBtn').hidden=mode==='help';
 if(extra){$('#more').textContent=extra[0];$('#more').onclick=extra[1]}
}
function goHome(){contact=null;root.classList.remove('entering');level=0;inventory=[];weapon=0;items=[false,false,false];equipUI();hero=foe=null;setMode('home');effects=[];shake=0;stop=0}
$('#homeBtn').onclick=goHome;
function help(){
 let paused=mode==='pause';setMode('help');
 panel('HOW TO PLAY','操作说明','<div class="help"><b>移动</b>　左摇杆或 A / D，同向双击闪避，冷却 1.5 秒。贴身继续前进可换边，松开自动转身。W 起跳，空中再按一次可二段跳，落地重置。S 下蹲。<br><b>拳打 J · 脚踢 K</b>　拳拳脚可追加爆炎重踢。<br><b>蹲＋踢</b> 扫堂腿　<b>蹲＋拳</b> 寒冰刺<br><b>空中＋踢</b> 俯冲踢　<b>空中＋拳</b> 斜射激光<br><b>格挡 L</b>　大招命中后会连续受击，正面格挡可减伤，背后攻击无法格挡或招架。大招会追踪，移动能避开部分伤害。大招命中前可按方向转身，按住格挡时可原地转向。<br><b>招架</b>　朝向敌人，格挡键亮起时点一下。近战震晕 1.5 秒，飞行物半伤反弹。提前按住仅减伤，大招不可招架。<br><b>大招 U</b>　出招、受击、招架均可蓄能，满能量释放当前武器的必杀技。倒地后起身短暂无敌。<br><b>武器</b>　战前选择，开战后锁定。数字 1 / 2 / 3 分别使用赵逢奥的蛋（无敌 5 秒）、720bpm（加速 10 秒）、缓考成功（恢复一半体力）。Esc 暂停。<br><b>特殊攻击</b>　徒手左右移动时按拳打可出重拳，命中直接击倒。其他招式按住右方向再按拳或踢。</div>'+moveList()+'<div class="roster"></div>',paused?'返回暂停':'知道了',paused?pause:goHome);
 if(ready)enemies.forEach(([name],i)=>{let b=document.createElement('span'),c=surface(64,64);portrait(c,i+1,true);b.append(c,name);$('.roster').append(b)})
}
$('#how').onclick=help;
$('#sound').onclick=()=>{unlock();soundOn=!soundOn;$('#sound').setAttribute('aria-pressed',String(soundOn));tone(660,880)};
let full=$('#full');
if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)full.hidden=true;
full.onclick=async()=>{try{
 if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else{
  const page=document.documentElement;
  await (page.requestFullscreen||page.webkitRequestFullscreen).call(page);
  try{await screen.orientation?.lock?.('landscape')}catch{} // CSS also supports portrait-locked devices.
 }
}catch{full.hidden=true}};
function pause(){
 if(!['play','help'].includes(mode))return;
 setMode('pause');panel('STAGE 0'+(level+1)+' / 04','游戏暂停','对手 · '+enemies[level][0]+(level===3?(bossLoss?'　已损失 '+bossLoss+' 点体力':'　★ 无伤中'):'')+'<br>'+weapons[weapon][0]+' · <strong>'+arts[weapon][0]+'</strong>','继续战斗',resume,['操作说明',help])
}
function resume(){setMode('play')}
$('#pause').onclick=pause;
window.addEventListener('blur',()=>{clearControls();if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
const keyMap={KeyU:'ult',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',ArrowUp:'jump',Space:'jump',KeyS:'duck',ArrowDown:'duck',KeyJ:'punch',KeyK:'kick',KeyL:'guard'};
function has(a){for(const key of held.values())if(key===a)return true;return false}
// An impact is shown briefly before resolving damage, so taps on the contact frame count.
let contact=null;
const contactGrace=.085;
function openStrike(e){
 const m=e.attack;
 return e.hp&&m&&(!m.fired||contact?.attack===m)&&facing(hero,e)
}
function canDefend(){
 return !!hero&&!superMove&&!intro&&!hero.down&&!hero.evade&&!hero.y&&!hero.stun&&hero.hp>0
}
function tapGuard(){
 if(!canDefend())return;
 const threats=squad.filter(openStrike);
 if(!threats.length)return;
 // One tap covers one actual incoming hit. A shorter move that misses cannot steal it.
 hero.counters=new Set(threats.map(e=>e.attack));
 hero.parry=Math.max(...threats.map(e=>Math.max(0,e.attack.wind-e.attack.t)))+.035;
 hero.attack=null;hero.crouch=false;hero.guard=true;queue=null;
 tone(370,830,.09)
}
function armedAgainst(a){return hero.parry>0&&hero.counters?.has(a)}
function clearCounter(){
 if(!hero)return;
 hero.counters=null;hero.parry=0
}
let tapSide=0,tapAt=-Infinity,stickSide=0;
function directionInput(side,now=performance.now()){
 if(!side)return;
 if(superMove){
  if(superMove.f!==hero&&!superMove.count)hero.face=side;
  tapSide=0;return
 }
 if(side===tapSide&&now-tapAt<=310&&mode==='play'&&hero&&intro<=0&&!superMove&&!hero.dashCD&&!hero.stun&&!hero.attack&&!hero.down&&!hero.y&&!hero.guard){
  hero.evade=.24;hero.dashCD=1.5;hero.stepDir=side;hero.parry=0;queue=null;
  tapSide=0;tapAt=-Infinity;tone(420,110,.12,'triangle');return
 }
 tapSide=side;tapAt=now
}
function motion(){return (Number(has('right'))-Number(has('left')))||dir}
function specialInput(kick){
 const dx=motion();
 return dx>.25||(!weapon&&!kick&&dx<-.25)
}
function press(id,a){
 if(mode!=='play'||held.has(id))return;
 held.set(id,a);light();
 if(a==='left'||a==='right')directionInput(a==='right'?1:-1);

 if(a==='jump'&&hero.y&&hero.airSpent)return;
 if(a==='jump'&&queue&&['kick','punch'].includes(queue.a)){queue.jumpTap=true;return}
 if(a==='guard')tapGuard();
 if(['jump','kick','punch','ult'].includes(a))queue={a,ttl:.24,duck:has('duck'),jumpTap:queue?.a==='jump',special:specialInput(a==='kick')}
}
function light(){all('#keys button').forEach(b=>b.classList.toggle('down',has(b.dataset.a)))}
function release(id){if(held.delete(id)){light()}}
let stickPointer=null;
function clearControls(){tapSide=stickSide=0;tapAt=-Infinity;held.clear();queue=null;dir=0;stickPointer=null;$('#base i').style.transform='';light()}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if($('#arsenal').open||$('#honors').open)return;
 if(e.code==='Escape'){
  if(mode==='play')pause();else if(mode==='pause')resume();else if(mode==='help')$('#ok').click();return
 }
 if(e.code==='Enter'&&!e.repeat&&document.activeElement.tagName!=='BUTTON'){
   if(mode==='home')play.click();else if(!overlay.hidden)$('#ok').click();return
 }
 if(/^Digit[123]$/.test(e.code)&&!e.repeat)useItem(Number(e.code.slice(-1))-1);
 if(keyMap[e.code]&&mode==='play'){e.preventDefault();if(!e.repeat)press(e.code,keyMap[e.code])}
});
window.addEventListener('keyup',e=>release(e.code));
for(let [a,title,k,cls] of [['guard','格挡','L','guard'],['jump','起跳','W',''],['ult','大招','U','ult'],['duck','下蹲','S',''],['punch','拳打','J','power'],['kick','脚踢','K','heavy']]){
 let b=document.createElement('button');b.dataset.a=a;b.className=cls;b.innerHTML='<kbd>'+k+'</kbd><span>'+title+'</span>';
 b.onpointerdown=e=>{e.preventDefault();press(e.pointerId,a);if(b.hasPointerCapture?.(e.pointerId)===false&&e.isTrusted)b.setPointerCapture(e.pointerId)};
 b.onlostpointercapture=e=>release(e.pointerId);$('#keys').append(b)
}
const jumpLabel=$('#keys [data-a="jump"] span');
const punchLabel=$('#keys .power span'),kickLabel=$('#keys .heavy span');
const stick=$('#stick');
function moveStick(e){
 if(stickPointer!==e.pointerId)return;
 let r=$('#base').getBoundingClientRect(),dx=(e.clientX-r.x-r.width/2)/r.width,dy=(e.clientY-r.y-r.height/2)/r.height;
 // A clockwise quarter turn maps screen-down to arena-right.
 if(window.matchMedia('(orientation: portrait)').matches)[dx,dy]=[dy,-dx];
 dir=Math.abs(dx)<.075?0:clamp(dx*3.4,-1,1);
 const side=Math.abs(dir)>.46?Math.sign(dir):dir===0?0:stickSide;
 if(side!==stickSide){stickSide=side;directionInput(side)}
 let m=Math.max(1,Math.hypot(dx,dy)/.32);$('#base i').style.transform='translate('+dx*r.width/m+'px,'+dy*r.height/m+'px)'
}
stick.onpointerdown=e=>{if(stickPointer===null){stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e)}};
stick.onpointermove=moveStick;
stick.onlostpointercapture=e=>{if(stickPointer===e.pointerId){stickPointer=null;stickSide=0;directionInput(0);dir=0;$('#base i').style.transform=''}};
for(let evt of ['pointerup','pointercancel'])window.addEventListener(evt,e=>release(e.pointerId));
root.oncontextmenu=e=>e.preventDefault();
function pop(x,y,str,color,size=16){effects.push({x,y,str,color,size,life:.62,max:.62,dx:0,dy:-41})}
function sparks(x,y,color,n=14){
 for(let j=0;j<n;j++){const a=Math.random()*6.28,v=rnd(45,225),ttl=rnd(.12,.32);effects.push({x,y,dx:Math.cos(a)*v,dy:Math.sin(a)*v,life:ttl,max:ttl,color:j%2?color:white,size:rnd(2,5)})}
}
const skills=['收拾这几个区','虚式·茈','冰冰冰','轻松绷住','成都超人'];
const hues=[gold,'#ff6852','#83eaff','#ffe672','#ce8eff'];
let phase=1,assist=null,superMove=null,limit=180,drops=[],timer=-1,timeout=false,stageText='',phaseText='',squad=[],bagStart=[],gearStart=0;
const bars=all('.bar'),ultButton=$('#keys .ult'),guardButton=$('#keys .guard');
function finish(){
 if(!won){inventory=bagStart.slice();items=itemStart.slice();weapon=gearStart}
 setMode('result');
 const final=level===3;
 $('#box').classList.toggle('bossResult',final&&won);
 const body=won?(final?'338 全员认输！武器可带入下一轮。':'下一位 · '+enemies[level+1][0]):(timeout?'倒计时结束。':'对手剩余体力 '+squad.reduce((s,f)=>s+f.hp,0))+'<br>切换武器可以改变大招，招架成功可快速蓄能。';
 panel('STAGE 0'+(level+1)+' / 04',won?(final?'查寝成功！':'本关胜利！'):'挑战失败',body+'<br>最高连击 '+record+'　·　用时 '+Math.ceil(clock)+' 秒',won?(final?'带武器再战':'下一关'):'重试本关',()=>start(won?(level+1)%4:level),['选择武器 · '+weapons[weapon][0],selectWeapon]);
 if(won&&level<3){
  items[level]=true;
  const item=document.createElement('div');item.textContent='获得 '+consumables[level][0]+' · '+consumables[level][1];$('#details').append(item)
 }
 if(won&&final)$('#details').append(document.createElement('br'));
 if(won)for(let id of drops){
  const b=document.createElement('div');b.className='loot';b.innerHTML='<div><strong>获得 · '+weapons[id][0]+'</strong><br>'+weapons[id][1]+'<br>必杀 · '+arts[id][0]+'</div>';b.prepend(icon(id));$('#details').append(b)
 }
 awardBoss();
 melody(won?[392,494,587,784]:[294,247,196,147])
}
function fighter(id,x,hp,face){return {id,x,hp,max:hp,face,y:0,vy:0,airSpent:false,v:0,stun:0,flash:0,attack:null,guard:false,crouch:false,parry:0,cool:0,walk:0,delay:.42,last:-1,stagger:0,down:0,safe:0,energy:0,rest:0,brace:0,ice:0,seq:0,link:0,dizzy:0,warning:0,thinkAt:0,readyAt:0,evade:0,dashCD:0,prep:0,readAt:0,pass:0,stepAt:3+id*.35,running:false}}
function geometry(){unit=scale;span=W/unit}
function start(n){
 contact=null;
 if(!ready)return;
 bossLoss=0;unlock();geometry();level=n;phase=1;setMode('play');hero=fighter(0,span*.29,105,1);foe=fighter(n+1,span*.71,enemies[n][1],-1);
 if(n===0&&weapon&&!inventory.includes(weapon))inventory.push(weapon);
 if(n===0)items=[false,false,false];
 itemStart=items.slice();shield=haste=0;itemUI();returns=[];
 squad=[foe];assist=superMove=null;drops=[];bagStart=inventory.slice();gearStart=weapon;equipUI();
 effects=[];beginScene(1.95);clock=shake=combo=chain=record=stop=0;timer=-1;limit=n===3?360:180;timeout=false;
 phaseText='第 '+(n+1)+' 关';stageText=(n===3?'宿舍长 · ':'')+enemies[n][0];
 bars.forEach((b,i)=>portrait(b.querySelector('canvas'),i?n+1:0,!!i));hud();melody([330,495,660])
}
play.onclick=()=>start(0);
function updateTime(){
 const left=Math.max(0,Math.ceil(limit-clock));if(left===timer)return;
 timer=left;const tag=$('#stage');tag.style.color=left<=15?red:gold;
 tag.innerHTML=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+'<small>'+(level===3?'BOSS '+['','Ⅰ','Ⅱ','Ⅲ'][phase]:'0'+(level+1)+' / 04')+'</small>'
}
let lastHud='';
function hud(){
 updateTime();
 const state=[level,phase,hero.hp,hero.energy,foe.hp,foe.energy,weapon].join('/');
 if(lastHud===state)return;
 lastHud=state;
 $('#name').textContent=enemies[level][0]+(level===3?['',' Ⅰ',' Ⅱ',' Ⅲ'][phase]:'');
 bars.forEach((b,i)=>{let f=i?foe:hero;b.querySelector('em').textContent=f.hp;b.querySelector('.hp i').style.width=100*f.hp/f.max+'%';
 let m=b.querySelector('.energy i');m.style.width=f.energy+'%';m.classList.toggle('full',f.energy>=100)});
 ultButton.classList.toggle('full',hero.energy>=100);ultButton.title=arts[weapon][0]+' '+hero.energy+'%'
}
function charge(f,n){
 f.energy=Math.min(100,f.energy+n);
 if(f.id&&f.energy===100&&!f.readyAt)f.readyAt=clock+rnd(1.6,3.2)
}
function chooseSuper(e,gap){
 if(e.energy<100||e.delay||hero.safe||hero.down)return false;
 if(!e.readyAt)e.readyAt=clock+rnd(1.6,3.2);
 if(clock<e.readyAt||clock<e.thinkAt)return false;
 e.thinkAt=clock+.35;
 const waited=clock-e.readyAt;
 const opening=hero.stun||hero.attack?.fired||hero.y>0||hero.crouch;
 const goodRange=e.id===1?gap>130:e.id===3?gap<125:gap<220;
 if(waited<3.5&&(hero.guard||(!opening&&(!goodRange||Math.random()<.45))))return false;
 e.warning=.85;tone(460,830,.145,'triangle',.085);
 return true
}
function releaseSuper(e){
 if(!beginSuper(e)){e.readyAt=clock+.5;return}
 e.readyAt=0;
 for(const other of squad)if(other!==e&&other.energy===100)other.readyAt=Math.max(other.readyAt,clock+2.2);
 return true
}
function end(win){
 won=win;superMove=null;setMode('ko');endTime=1.05;stop=.08;shake=6;melody([220,164,110])
}
function nextPhase(n){
 contact=null;
 castFrom={x:foe.x,h:hero.x,dir:foe.face,hd:hero.face,y:hero.y};phase=n;superMove=null;beginScene(n===2?3.65:3.1);timer=-1;stop=shake=chain=combo=0;effects=[];queue=null;
 returns=[];const old=hero;
 hero=fighter(0,span*(n===2?.3:.49),105,1);
 hero.hp=Math.min(hero.max,old.hp+(n===2?40:25));hero.energy=old.energy;hero.dashCD=old.dashCD;
 const hp=foe.hp,energy=foe.energy;
 foe=fighter(4,span*.715,enemies[3][1],-1);squad=[foe];
 if(n===2){phaseText='第二形态 · 体力回满';stageText='山巅 · 肌肉宿舍长';portrait(bars[1].querySelector('canvas'),5,true)}
 else{
  foe.hp=Math.max(hp,1);foe.energy=energy;assist=fighter(1,span*.24,96,1);assist.delay=1.4;squad.push(assist);
  phaseText='第三形态 · 召唤赵逢奥';stageText='玩原神玩的'
 }
 melody([165,220,330,494,660]);hud()
}
function resolve(){
 if(!hero.hp){end(false);return}
 if(level===3&&phase===1&&!foe.hp){nextPhase(2);return}
 if(level===3&&phase===2&&foe.hp<=foe.max*.4){nextPhase(3);return}
 for(const f of squad)if(!f.hp&&!f.looted){
   f.looted=true;f.attack=null;f.energy=0;const id=reward();pop(hero.x,155,'获得 '+weapons[id][0],gold);hud()
 }
 if(squad.every(f=>!f.hp))end(true)
}
function nearest(){
 let other=null;
 for(const f of squad)if(f.hp&&(!other||Math.abs(hero.x-f.x)<Math.abs(hero.x-other.x)))other=f;
 return other
}
function knock(f,dir){
 f.pass=f.prep=f.parry=f.dizzy=0;f.down=.83;f.y=f.vy=f.stagger=f.stun=f.ice=f.brace=0;f.attack=null;f.guard=false;f.v=dir*185;f.delay=.2;
 pop(f.x,82,'虚弱',gold,14)
}
function beginSuper(f){
 let targets=f===hero?squad.filter(t=>t.hp&&!t.down&&!t.safe):[hero];
 if(!targets.length||targets[0].down||targets[0].safe)return false;
 clearCounter();f.pass=f.prep=0;
 f.attack=null;f.guard=false;f.energy=0;f.warning=0;f.seq=0;f.face=targets[0].x>=f.x?1:-1;
 const gear=f.id?0:weapon;
 // Aim follows with a short lag. Only the opening beats can be outrun.
 const marks=new Map(targets.map(t=>[t,t.x]));
 const piano=f.id===4&&phase===1,rush=f.id===4&&phase>1;
 const name=piano?'钢琴王子':f.id?skills[f.id]:arts[gear][0];
 const travel=piano?.76:rush?.78:f.id===1?clamp(Math.abs(f.x-hero.x)/210,.53,1.4):f.id===2?.64:f.id===3?.54:.47;
 const pattern=piano?[0,.16,.32,.48,.64,.9]:rush?[0,.075,.15,.225,.3,.4]:f.id?enemyBeats:arts[gear][1];
 const beats=pattern.map(t=>t+travel-pattern[0]);
 superMove={f,gear,name,piano,rush,beats,targets,marks,startX:f.x,t:0,count:0,blocked:new Set(),avoid:new Map(),plans:new Map(),travel};
 for(const t of targets)if(t.id){
   const r=Math.random(),chance=.09+t.id*.038;
   superMove.plans.set(t,r<chance*.5?'jump':r<chance?'step':'stay')
 }
 queue=null;melody([196,294,392,587,784]);hud();return true
}
function takeOff(f){
 if(f.y>0){
  if(f.airSpent)return;
  f.airSpent=true;
  // A quick second tap should never slow the ascent. Limit the combined peak.
  f.vy=Math.min(Math.sqrt(Math.max(0,2100*(98-f.y))),Math.max(252,f.vy+69));
  sparks(f.x,f.y,blue,10);
  tone(455,810,.12,'triangle',.08)
 }else{
  f.airSpent=false;f.vy=369;f.y=1;
  if(f===hero)tone(180,430,.13,'triangle')
 }
 f.crouch=f.guard=false
}
function dodgeDuringSuper(s,t,dt){
 const elapsed=s.t-1.03,plan=s.plans.get(t);
 t.flash=Math.max(0,t.flash-dt);t.stun=Math.max(0,t.stun-dt);t.dizzy=Math.max(0,t.dizzy-dt);
 t.walk=0;t.running=false;
 if(!t.stun&&!t.down){
   const user=t===hero;
   const jumping=user?queue?.a==='jump':plan==='jump'&&elapsed>.12;
   t.guard=user?has('guard')&&!t.y:t.guard;
   const moving=user?motion():plan==='step'&&elapsed>.11?Math.sign(t.x-s.f.x):0;
   if(jumping&&!t.guard){
    if(user||!t.y)takeOff(t);
    if(user)queue=null;
    else s.plans.set(t,'stay')
   }
   if(!t.guard&&moving){
    t.running=false;
    t.walk=moving;t.x+=moving*dt*(t.y?210:user?248*(haste?1.5:1):206)
   }
   if(t.guard||moving||jumping){t.attack=null;t.crouch=false;t.parry=0}
   t.x=clamp(t.x,portraitMode?48:span*.187,portraitMode?span-48:span*.735)
 }
 t.y=Math.max(0,t.y+t.vy*dt);t.vy=t.y>0?t.vy-1050*dt:0
}
// Choose the back side once at the flash. A turn after that can block the charge.
function updateRush(s,a){
 if(a<.16)return;
 const f=s.f,lo=portraitMode?48:span*.187,hi=portraitMode?span-48:span*.735;
 if(!s.launch){
  f.face=hero.face;
  s.launch=clamp(hero.x-f.face*135,19,span-19);
  f.x=s.launch;
  sparks(s.startX,66,violet,16);sparks(f.x,65,gold,12);
  tone(920,130,.17,'sawtooth',.055)
 }
 const d=f.face,progress=sat((a-.53)/(s.travel-.53));
 if(!s.count){
  const target=hero.x-d*55;
  const from=d>0?Math.min(s.launch,target):Math.max(s.launch,target);
  f.x=clamp(from+(target-from)*progress*progress,19,span-19);
  if(progress===1){s.impact=f.x;s.hitX=hero.x}
 }else{
  // Carry the target with the shoulder, then settle at the impact position.
  const finish=clamp(s.hitX-d*55+d*(s.blocked.has(hero)?8:38),lo,hi);
  f.x=s.impact+(finish-s.impact)*ease(sat((a-s.travel)/.39));
  if(!shield)hero.x=clamp(f.x+d*55,lo,hi)
 }
}
function burst(dt){
 const s=superMove,{f,targets}=s;s.t+=dt;
 if(f!==hero&&!s.count){
  if(Math.abs(motion())>.25)hero.face=Math.sign(motion());
  hero.guard=has('guard')&&!hero.y&&!hero.stun
 }
 if(s.t<1.03)return;
 const elapsed=s.t-1.03;
 for(const t of targets){
   if(!s.count)dodgeDuringSuper(s,t,dt);
   else t.flash=Math.max(0,t.flash-dt);
   const dx=t.x-s.marks.get(t);
   s.marks.set(t,s.marks.get(t)+dx*(1-Math.exp(-(s.count?17:4.4)*dt)))
 }
 if(f.id===3){
   const dest=clamp(s.marks.get(hero)-f.face*95,portraitMode?48:span*.187,portraitMode?span-48:span*.735);
   f.x=s.startX+(dest-s.startX)*ease(sat((elapsed/s.travel-.24)/.76))
 }
 if(s.rush)updateRush(s,elapsed);
 if(s.piano&&!s.count)f.face=hero.x>=f.x?1:-1;
 if(!s.count&&elapsed>=s.travel){
  for(const t of targets){
   if(t===hero&&shield){s.avoid.set(t,6);continue}
   const gap=Math.abs(t.x-s.marks.get(t));
   if(t.guard&&facing(t,f)){s.blocked.add(t);sparks(t.x,60,blue)}
   else if(gap>19||t.y>33){s.avoid.set(t,gap>36||t.y>52?2:1);pop(t.x,115+t.y,'擦身',blue,14)}
   t.guard=s.blocked.has(t);t.attack=null;t.crouch=false;t.parry=0;t.stun=1;t.dizzy=t.prep=t.warning=t.pass=t.evade=0;t.y=t.vy=t.v=t.walk=0
  }
 }
 if(s.count<6&&elapsed>=s.beats[s.count]){
  s.count++;
  shake=s.count===6?4:1;
  if(s.piano||s.gear===2){const hz=[262,330,392,523,659,784][s.count-1];tone(hz,hz,.28,'triangle',.13)}
  else if(s.rush)tone(s.count===6?170:95,33,.15,'triangle',.18);
  else tone(160+s.count*45,50,.09,'sawtooth');
  for(const t of targets){
   if(s.count<=(s.avoid.get(t)||0)||!t.hp||t===hero&&shield>0)continue;
   if(s.gear===3&&!s.blocked.has(t))t.ice=.62;
   const blocked=s.blocked.has(t);
   const full=f===hero?arts[s.gear][2][s.count-1]:(s.count===6?7+f.id:3+Math.floor(f.id/2));
   const dmg=blocked?Math.max(1,round(full*.2)):full;
   loseHP(t,dmg);t.flash=blocked?.026:.064;charge(t,blocked?1:3);
   sparks(t.x,50+6*(s.count%3),blocked?blue:f.id?hues[f.id]:weapons[s.gear][6],blocked?4:7);
   if(f===hero)countHit();else chain=combo=0;
   if(s.count===6){
    if(t.hp&&!blocked){knock(t,Math.sign(t.x-f.x));if(s.gear===3){t.down+=.33;t.ice=.62}if(s.gear===1||s.gear===4)t.v*=1.8}
    pop(t.x,140,blocked?'减伤':(6-(s.avoid.get(t)||0))+' 连击',blocked?blue:gold)
   }
  }
  hud()
 }
 if(elapsed>=s.beats[5]+.25){
  f.delay=.58;
  for(const t of targets)if(s.blocked.has(t)){t.guard=false;t.brace=t.stun=0;f.stun=.32}
  queue=null;superMove=null;resolve()
 }
}
function countHit(){combo=chain>0?combo+1:1;chain=1.12;record=Math.max(record,combo)}
function attack(f,move,target){
 const [name,frame,dmg,reach,wind,type,dash,fx='',recovery=.38]=move;
 f.attack={name,frame,dmg,reach,wind,type,dash,fx,recovery,target,t:0,fired:false,gear:f===hero?weapon:0,mark:target.x};
 f.guard=false;f.face=target.x>=f.x?1:-1;setFlight(f,f.attack)
}
function playerAttack(kick,t,right=false){
 let m;const h=hero;
 if(h.y>0)m=kick?['烈焰俯冲',2,13,175,.19,'中',105,'fire',.28]:['斜射激光',1,9,290,.135,'中',0,'beam',.3];
 else if(h.crouch)m=kick?['扫堂腿',2,9,122,.13,'低',18,'low',.36]:['寒冰刺',1,8,165,.18,'低',0,'frost',.4];
 else if(right)m=moveset[weapon][Number(kick)];
 else if(kick)m=h.seq===2&&h.link?['爆炎连踢',2,15,152,.105,'中',35,'fire',.3]:['',2,10,116,.14,'中',22,'kick',.28];
 else{
  const [name,,dmg,reach,wind,rec,,fx]=weapons[weapon];
  m=[weapon?name:'',1,dmg,reach,wind,'中',fx==='lance'?63:15,fx,rec]
 }
 attack(h,m,t);const a=h.attack;
 a.air=h.y>0;a.special=!!(right&&!a.air&&!h.crouch);
 if(a.air){a.startY=h.y;a.startV=h.vy;a.dropX=clamp(Math.abs(t.x-h.x)-58,0,a.dash);a.gear=0}
 h.crouch=false
}
function facing(t,f){return (f.x-t.x)*t.face>0}
function strike(f,t,a,allowGrace=false){
 if(!t.hp||t.down||t.safe||t.evade||t===hero&&shield>0)return;
 const d=(t.x-f.x)*f.face;
 if(a.fixed){if(Math.abs(t.x-a.mark)>(a.fx==='grand'?61:36))return}
 else if((!wideHits.has(a.fx)&&d< -10)||Math.abs(d)>a.reach-a.dash+6)return;
 if(t===hero&&((a.type==='高'&&t.crouch)||t.y>(a.type==='低'?12:a.type==='高'?82:65))){pop(t.x,110+t.y,'闪避',blue);return}
 if(allowGrace&&t===hero&&canDefend()&&facing(t,f)&&!armedAgainst(a)&&!has('guard')){
   contact={f,attack:a,left:contactGrace};return
 }
 const direction=t.x>f.x?1:-1,x=t.x-direction*22,y=t.y+(a.type==='低'?22:a.type==='高'?83:60);
 if(t.parry>0&&facing(t,f)&&(t!==hero||armedAgainst(a))){
   t.parry=0;if(t===hero)clearCounter();t.cool=t===hero?.13:3.6;
   if(isNote(a.fx)||['ice','burstIce','returnFish','redOrb','blueOrb','twins'].includes(a.fx)){
    a.reflected=true;reflectShot(f,t,a);charge(t,32);sparks(x,y,blue);pop(t.x,128,'反弹',blue,16);melody([810,1210]);hud();return
   }
   f.attack=null;f.stun=f.dizzy=1.5;f.seq=0;f.v=-direction*110;shake=4;stop=.075;
   sparks(x,y,blue,19);charge(t,32);pop(t.x,138,'完美招架',blue,18);melody([1000,1500]);hud();return
 }
 let dmg=a.dmg;
 if(t.guard&&facing(t,f)&&!(t.id&&a.type==='低')){
   dmg=Math.max(1,round(dmg*.18));sparks(x,y,blue,7);tone(580,250);pop(t.x,124,'格挡',blue,14);charge(t,3);t.v=direction*53
 }else{
   const freeze=['ice','frost','burstIce'].includes(a.fx);
   t.prep=t.parry=t.pass=0;t.guard=false;t.brace=0;t.flash=.08;shake=a.frame===1?2:4;stop=a.frame===1?.032:.052;
   sparks(x,y,freeze?blue:gold);tone(110,32,.135,'sawtooth',.07);
   t.stagger+=['slam','grand','quake'].includes(a.fx)?6:['low','fish','fire','thunder','slide','tide','bolt'].includes(a.fx)?3:a.frame===1?1:2;t.rest=2.1;
   if(a.fx==='hook'){a.caught=true;t.stun=.8;t.v=0;t.stagger=0;t.attack=null}
   if(f===hero){
     countHit();hLink(a);charge(f,7);charge(t,6);
     if(a.fx==='thunder')loseHP(f,2,1);
   }else{chain=combo=t.seq=0;queue=null;charge(t,12);charge(f,10)}
   const armored=t.id&&t.attack&&!t.attack.fired&&t.attack.t>=t.attack.wind*.48;
   if(!armored||freeze){
    t.stun=Math.max(t.stun,freeze?.62:t===hero?.34:a.frame===1?.22:.29);t.ice=freeze?.62:t.ice;t.attack=null;
   }
   t.v=direction*(['sweep','whirl','rush','tide','jet'].includes(a.fx)?305:a.fx==='pinwheel'?-150:a.frame===1?74:126);
   if(a.fx==='heavyPunch'){
    t.warning=0;knock(t,direction);t.v=direction*235;
    shake=5;stop=.064;sparks(x,y,gold,18);tone(98,32,.17,'triangle',.18)
   }
   if(a.fx==='bolt')t.stun=Math.max(t.stun,.69);
   if(a.fx==='bass')t.stun=Math.max(t.stun,.5);
   if(a.fx==='returnFish'||a.fx==='echo')a.second=t;
   if(a.fx!=='heavyPunch'&&t.stagger>=(t.id===4?6:4)&&(!armored||t===hero||a.fx==='slam'))knock(t,direction)
 }
 loseHP(t,dmg);pop(t.x+direction*20,100+t.y,'−'+dmg,t===hero?'#ff8065':white,17);hud()
}
function hLink(a){hero.seq=a.frame===1?Math.min(2,hero.seq+1):0;hero.link=.95}
const timers=['evade','dashCD','flash','stun','cool','parry','delay','down','safe','rest','brace','ice','link','dizzy'];
function tickFighter(f,dt){
 const down=f.down,ice=f.ice;
 for(const k of timers)f[k]=Math.max(0,f[k]-dt);
 if(ice&&!f.ice&&f.hp){sparks(f.x,51,aqua,10);tone(860,420,.09,'triangle',.025)}
 if(!f.link)f.seq=0;if(!f.rest)f.stagger=0;
 if(down&&!f.down){f.safe=f===hero?1.15:.82;pop(f.x,125,'起身无敌',blue,14)}
 f.x+=f.v*dt;f.v*=Math.exp(-9*dt);f.y=Math.max(0,f.y+f.vy*dt);f.vy=f.y>0?f.vy-1050*dt:0;
 f.running=false;f.walk=0;f.guard=f.brace>0;f.crouch=false
}
function advance(f,dt){
 const a=f.attack;if(!a||!f.hp)return;
 a.t+=dt;
 if(a.air&&a.frame===2&&!a.fired){
  const p=sat(a.t/a.wind);f.x=a.source+f.face*a.dropX*ease(p);
  f.y=(a.startY+9*p)*(1-p*p);f.vy=0
 }
 if(a.t>=a.wind&&!a.fired){
  a.fired=true;let t=a.target;
  const gap=(t.x-f.x)*f.face;
  if((a.fx==='blink'||a.fx==='mirror')&&gap>=0&&gap<=a.reach){
   sparks(f.x,64,blue);f.x=clamp(t.x+f.face*58,45,span-45);f.face=t.x>f.x?1:-1
  }else if(!a.air&&!a.fixed)f.x+=f.face*clamp(gap-56,0,a.dash);
  if(!a.fixed&&!a.air)a.mark=t.x;
  charge(f,f.id?12:3);
  if(f.id===4&&phase===1)melody(a.fx==='treble'?[784,988]:a.fx==='bassNote'?[196,294]:[262,330,392]);
  else tone(205,73,.085,'triangle',.065);
  if(f===hero){for(let other of squad){strike(f,other,a);if(!f.attack)break}}else strike(f,t,a,true);
  hud();resolve()
 }
 if(a.second&&a.t>=a.wind+.19){
   const t=a.second;a.second=null;
   if(t.hp&&!t.down&&!t.safe&&Math.abs(t.x-a.mark)<47){
    loseHP(t,5);t.flash=.07;countHit();sparks(t.x,50,blue,7);hud();resolve()
   }
 }
 if(a.caught&&hero.hp&&!hero.down&&!shield){
  const p=a.t-a.wind;
  hero.x+=(f.x+f.face*58-hero.x)*Math.min(1,dt*16);
  if(p>.25&&!a.follow||p>.49&&a.follow===1){
   a.follow=(a.follow||0)+1;loseHP(hero,5);hero.flash=.09;charge(hero,6);
   shake=3;sparks(hero.x,55,aqua,8);tone(120,38,.08);hud();resolve()
  }
 }
 if(a.t>a.wind+a.recovery){
  f.attack=null;
  if(f.id){f.delay=rnd(.25,.52)-f.id*.032;if(f===assist)f.delay+=.77;
   if(Math.random()<.14+f.id*.065)f.brace=f.delay+.12}
 }
}
function command(dt){
 const h=hero,t=nearest();
 if(h.counters&&!squad.some(e=>openStrike(e)&&h.counters.has(e.attack)))clearCounter();
 if(h.parry&&has('guard'))h.guard=true;
 if(!t)return;
 if(h.evade>0){
  h.walk=h.stepDir;h.x+=h.stepDir*(290+235*Math.sin(h.evade/.24*Math.PI))*dt;return
 }
 if(!h.attack&&!h.stun&&!h.down&&!h.parry&&!has('guard'))h.face=t.x>=h.x?1:-1;
 if(h.attack&&!h.attack.air&&!h.attack.special&&!h.attack.fired&&h.attack.t<.074&&specialInput(h.attack.frame===2)&&!h.y&&!has('duck')&&h.attack.type!=='低'){
   const elapsed=h.attack.t;playerAttack(h.attack.frame===2,t,true);h.attack.t=elapsed
 }
 if(h.attack&&!h.attack.air&&!h.attack.fired&&h.attack.t<.085&&has('duck')&&!h.y&&h.attack.type!=='低'){
   const elapsed=h.attack.t;h.crouch=true;playerAttack(h.attack.frame===2,t);h.attack.t=elapsed
 }
 if(!h.stun&&!h.down&&!h.attack&&!h.parry){
   h.crouch=has('duck')&&!h.y;h.guard=has('guard')&&!h.y;
   const a=queue?.a;
   if(a==='ult'&&h.energy>=100){if(beginSuper(h))return}
   else if(a==='jump'){takeOff(h);queue=null}
   else if(a==='kick'||a==='punch'){
    if(queue.jumpTap)takeOff(h);
    h.crouch=h.crouch||queue.duck;playerAttack(a==='kick',t,queue.special||specialInput(a==='kick'));queue=null
   }
   if(!h.guard&&!h.parry&&!h.crouch&&!h.attack){
     h.walk=motion();
     if(h.walk)h.face=Math.sign(h.walk);
     h.x+=h.walk*(h.y?210:248)*(haste?1.5:1)*dt
   }
 }
 if(queue&&(queue.ttl-=dt)<=0)queue=null
}
function ai(e,dt){
 if(!e.hp||e.down||e.stun)return;
 const direction=hero.x>=e.x?1:-1;
 if(!e.attack&&!e.prep&&!e.parry&&!e.brace||e.attack?.fired&&e.attack.t>e.attack.wind+e.attack.recovery*.72)e.face=direction;
 else if(e.attack&&!e.attack.fixed&&!e.attack.fired&&e.attack.t<e.attack.wind*.48)e.face=direction;
 if(e.prep>0){
   e.prep=Math.max(0,e.prep-dt);if(!e.prep)e.parry=.21;return
 }
 if(e.warning>0){
  if(!e.hp||e.stun||e.down||hero.down||hero.safe){e.warning=0;e.readyAt=clock+.65;return}
  e.warning=Math.max(0,e.warning-dt);
  if(!e.warning)releaseSuper(e);
  return
 }
 if(e.attack)return;
 const gap=Math.abs(hero.x-e.x),[,,baseSpeed,normalMoves]=enemies[e.id-1],speed=baseSpeed*(e===assist?.8:1);
 const moves=e.id===4&&phase===1?pianoMoves:normalMoves;
 if(e.pass){
   const sign=e.pass;
   if((e.x-hero.x)*sign<59&&e.delay>0){
    e.walk=sign;e.x+=sign*480*dt;return
   }
   e.pass=0
 }
 if(hero.down||e.brace||e.parry)return;
 e.face=e.x>=hero.x?-1:1;
 if(aiTricks(e,gap,dt))return;
 if(chooseSuper(e,gap))return;
 if(e!==assist&&clock>=e.stepAt&&!e.delay&&gap<100&&hero.y<20&&hero.x>span*.29&&hero.x<span*.63){
   e.stepAt=clock+rnd(3.8,6.5);
   if(Math.random()<.32){e.pass=e.face;e.delay=.26;return}
 }
 if(!e.delay&&gap<=moves[moves.length-1][3]-5&&hero.safe<.24){
   let choices=moves.filter(a=>a[3]>=gap+3&&moves.indexOf(a)!==e.last);
   if(!choices.length){
     if(e.last===moves.length-1&&gap>moves[e.last-1][3]){e.walk=e.face;e.x+=e.face*speed*1.23*dt;return}
     choices=moves.filter(a=>a[3]>=gap)
   }
   const move=choices[Math.floor(Math.random()*choices.length)].slice();e.last=moves.findIndex(m=>m[0]===move[0]);
   if(e.id===4&&phase>1){move[2]+=3;move[4]*=.88}
   if(e===assist){move[4]+=.17;move[2]=round(move[2]*.78)}
   attack(e,move,hero)
 }else if(gap>69){e.walk=e.face;e.x+=e.face*1.23*(speed+(e.id===4&&phase>1?18:0))*dt}
}
function bounds(){
 const lo=portraitMode?48:span*.187,hi=portraitMode?span-48:span*.735;
 for(const e of squad)if(e.hp&&!e.down&&!hero.down&&hero.y<58&&Math.abs(e.x-hero.x)<55){
   // Only separate stationary bodies. Voluntary movement can carry a fighter through.
   if((hero.walk&&hero.x>lo&&hero.x<hi)||e.pass||hero.evade)continue;
   const side=e.x>=hero.x?1:-1,mid=clamp((e.x+hero.x)/2,lo+27.5,hi-27.5);
   hero.x+=clamp(mid-27.5*side-hero.x,-3,3);e.x+=clamp(mid+27.5*side-e.x,-3,3)
 }
 if(assist?.hp&&foe.hp&&Math.abs(assist.x-foe.x)<54){
   const side=assist.x>foe.x?1:-1;
   const diff=Math.min(2,(54-Math.abs(assist.x-foe.x))/2);
   assist.x+=side*diff;foe.x-=side*diff
 }
 hero.x=clamp(hero.x,lo,hi);for(const e of squad)e.x=clamp(e.x,lo,hi)
}
function update(dt){
 if(mode!=='play'&&mode!=='ko')return;
 if(contact){
   contact.left-=dt;
   if(contact.left>0&&!armedAgainst(contact.attack))return;
   const {f,attack:a}=contact;contact=null;
   if(f.hp&&f.attack===a){strike(f,hero,a);hud();resolve()}
   return
 }
 if(stop>0){stop-=dt;return}
 shake=Math.max(0,shake-dt*32);
 for(let i=effects.length-1;i>=0;i--){const s=effects[i];s.x+=s.dx*dt;s.y-=s.dy*dt;if((s.life-=dt)<=0)effects.splice(i,1)}
 if(mode==='ko'){endTime-=dt;if(endTime<=0)finish();return}
 if(intro>0){
  const lastIntro=intro;intro=Math.max(0,intro-dt);
  if(phase===2){
   if(lastIntro>sceneDuration*.76&&intro<=sceneDuration*.76)tone(160,1150,.63,'triangle',.12);
   if(lastIntro>sceneDuration*.26&&intro<=sceneDuration*.26){tone(130,30,.27,'triangle',.24);shake=3}
  }
  if(!intro)root.classList.remove('entering');return}
 if(superMove){burst(dt);return}
 clock+=dt;updateTime();
 if(shield||haste){shield=Math.max(0,shield-dt);haste=Math.max(0,haste-dt);itemUI()}
 updateReturns(dt);if(mode!=='play'||intro>0)return;if(clock>=limit){timeout=true;end(false);return}
 chain=Math.max(0,chain-dt);if(!chain)combo=0;
 tickFighter(hero,dt);for(const e of squad)if(e.hp)tickFighter(e,dt);
 command(dt);if(superMove)return;
 for(const e of squad){ai(e,dt);if(superMove)return}
 advance(hero,dt);if(mode!=='play'||intro>0)return;
 for(const e of squad){advance(e,dt);if(contact||mode!=='play')return}
 bounds()
}
function drawGear(f,a,x,y){
 const id=a?a.gear:weapon;if(!id||!gearIcons[id])return;
 const p=a?clamp((a.t-a.wind)/a.recovery,0,1):0;
 ctx.save();ctx.translate(x,-y);ctx.scale(f.face,1);
 const wind=a?sat(a.t/a.wind):0;
 const reach=a?.frame===1;
 const swing=reach?ease(sat((wind-.35)/.65))*(1-ease(sat((p-.24)/.76))):0;
 if(reach&&(a.fx==='slam'||a.fx==='ice')){
   const slam=a.fx==='slam',target=a.fired?a.mark:a.target.x;
   const tx=clamp((target-x)*f.face,0,a.reach)-9;
   const travel=slam?ease(sat(wind*1.4)):wind;
   const arc=slam?140:55;
   ctx.translate(32+(tx-32)*travel,-48-arc*4*wind*(1-wind)-Math.sin(p*Math.PI)*12);
   ctx.rotate(slam?-.24*(1-wind):wind*6.28);
   const k=(.72+(slam?.57:.22)*wind)*(1-ease(sat((p-.22)/.55)));
   ctx.scale(k,k)
 }else{
  ctx.translate(32+28*swing,-43-19*swing);
  ctx.rotate(-.53+swing*(a?.fx==='lance'?.53:.76)-.52*Math.sin(wind*Math.PI));
  const k=.71+.29*swing;ctx.scale(k,k)
 }
 ctx.drawImage(gearIcons[id],id===5?-36:-32,-32);ctx.restore()
}
function accent(f,a){
 const x=f.x,p=clamp((a.t-a.wind)/a.recovery,0,1),col=a.fx==='fire'?'#ff7133':a.fx==='beam'||a.fx==='frost'?blue:weapons[a.gear][6];
 ctx.save();ctx.translate(x,-f.y);ctx.scale(f.face,1);ctx.globalAlpha=1-p;
 if(a.fx==='beam'){
   for(const [n,c] of [[19,'#2651be'],[11,blue],[4,white]]){ctx.fillStyle=c;ctx.fillRect(38,-68-n/2,a.reach-38,n)}
 }else if(a.fx==='frost'){
   for(let i=0;i<6;i++){
    const h=(28+i*9)*Math.sin(Math.PI*Math.min(1,p*1.45+.18));
    ctx.fillStyle=blue;ctx.beginPath();ctx.moveTo(28+i*24,0);ctx.lineTo(47+i*24,-h);ctx.lineTo(52+i*24,0);ctx.fill();ctx.fillStyle=white;ctx.fillRect(44+i*24,-h*.64,3,h*.5)
   }
 }else if(a.fx==='fire'||a.fx==='thunder'){
   for(let i=0;i<16;i++){ctx.fillStyle=[col,white,gold,col][i%4];ctx.fillRect(23+i*6,-46-22*Math.sin(i*3+p*8),10,8+12*Math.sin(i+p))}
 }else if(a.fx==='low'||a.fx==='sweep'||a.fx==='fish'){
   ctx.strokeStyle=col;ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(0,a.fx==='low'?-16:-51,a.reach*.8,16,0,p*5,p*5+4.4);ctx.stroke()
 }else{
  for(let i=0;i<3;i++){ctx.fillStyle=f.id?'#ff8654':col;ctx.fillRect(35+6*i,(a.type==='低'?-22:-62)+i*6,Math.min(62,a.reach-a.dash-33-i*4),2)}
 }
 ctx.restore()
}
// A lethal beat stops damage immediately. Keep its target on screen until
// the finisher resolves, without reviving a previous KO in a two-enemy fight.
function inFinisher(f){return !!superMove?.targets.includes(f)}
function visibleOpponent(f){return f.hp>0||mode==='ko'||inFinisher(f)}
function drawActor(f){
 const a=f.attack,wind=a&&!a.fired,active=a?.fired,hit=f.stun>.04,strong=f.id===4&&phase>=2,id=strong?5:f.id;
 let frame=f.guard||f.crouch||f.parry?3:f.y>0?4:0;
 let x=f.x,y=f.y,angle=0;
 const size=[110,110,111,106,125,139][id];
 if(superMove?.f===f&&f.id===3&&superMove.t>=1.03)return;
 if(!f.hp&&inFinisher(f)&&superMove.count<superMove.beats.length){
   const recoil=sat(f.flash/.08);
   drawFighter(id,3,x-f.face*5*recoil,-y,f.face,size,-.06-.09*recoil,f.flash>0,f.ice>0);
   return
 }
 if(!f.hp||f.down){
   if(f.hp)ctx.globalAlpha=.62+.36*Math.cos((.83-f.down)*Math.PI*5);
   drawFighter(id,3,x+f.face*37,-32,f.face,size*.85,-1.45,false,f.ice>0);
   ctx.globalAlpha=1;
   if(f.hp)label('✦  ✦  ✦',x,-64,14,gold);
   return
 }
 if(superMove?.f===f){
   const s=superMove,p=sat((s.t-1.03)/Math.max(.12,s.beats[0]));
   frame=p<.38?0:(s.gear||f.id)?1:s.count%2?2:1;
   angle=-.09+.16*ease(p);x+=f.face*(ease(p)*7-3);
   if(s.piano){frame=p<.18?0:1;angle=.045+.038*Math.sin((s.t-1.03)*39)}
   if(s.rush&&s.launch){
    const dash=ease(sat((s.t-1.56)/.25)),settle=ease(sat((s.t-1.03-s.beats[5])/.25));
    frame=settle>.75?0:3;angle=(-.08+.33*dash)*(1-settle);x=f.x+f.face*6*dash*(1-settle)
   }
 }else if(f.warning||f.prep){frame=3;angle=-.08}
 else if(wind){
   const u=a.t/a.wind,coil=Math.sin(u*Math.PI*.96);
   frame=u>.82?a.frame:f.id&&u>.18?3:0;
   const close=a.air||a.fixed?0:clamp((a.target.x-x)*f.face-56,0,a.dash);
   x+=f.face*((6+close)*ease(sat((u-.65)/.35))-7*coil);angle=-.12*coil+.05*u
 }
 else if(active){
   const progress=(a.t-a.wind)/a.recovery,recover=ease(sat((progress-.23)/.77));
   frame=progress>.76?0:a.frame;
   x+=f.face*(6+4*Math.sin(progress*Math.PI))*(1-recover);angle=.07*(1-recover);
   if(a.type==='低'&&f.id){angle=.1*(1-recover)}
   if(a.frame===4&&!f.y)y+=Math.sin(Math.PI*(a.t-a.wind)/a.recovery)*28;
   if(!a.special&&!a.air&&!noGenericEffect.has(a.fx))accent(f,a)
 }else if(f.ice){frame=0;angle=-.045}
 else if(hit&&!f.guard){
   const recoil=sat(f.flash/.08);
   angle=-.04-.075*recoil;frame=f.dizzy||f.stun>.14?3:0;x-=5*f.face*recoil
 }
 else if(f.walk&&!y){y+=Math.abs(Math.sin(clock*15))*5;angle=f.walk*f.face*.075}
 else if(!y)y+=Math.sin(time*4+f.id)*1.2;
 if(f.guard||f.parry||f.safe||f===hero&&shield){
   ctx.strokeStyle=f.parry?white:blue;ctx.lineWidth=f.parry?5:2;
   ctx.beginPath();const bubble=f.safe||f===hero&&shield;ctx.ellipse(x+(bubble?0:f.face*31),-50,bubble?55:17,bubble?63:42,0,0,Math.PI*2);ctx.stroke()
 }
 if(f.evade||f.pass){
   for(let i=0;i<3;i++){
    const d=(clock*4+i*.33)%1;
    ctx.globalAlpha=(1-d)*.68;ctx.fillStyle=white;
    ctx.fillRect(x-f.face*(28+43*d),-6-i*9, -f.face*16*d,2)
   }
   ctx.globalAlpha=1;angle=.16;y+=Math.abs(Math.sin(clock*18))*3
 }
 if(f.safe||f.evade)ctx.globalAlpha=f.evade?.55:.82;
 const usePose=f===hero&&!superMove&&!f.guard&&!f.crouch&&!f.stun&&!f.parry&&(a||f.y>0);
 if(usePose){
  const key=actionPose(a);
  if(key===5||a?.air||!a)angle=0;
  if(a?.fx==='heavyPunch')angle=active?.13*(1-sat((a.t-a.wind)/a.recovery)):-.16*Math.sin(Math.PI*a.t/a.wind);
  drawFighter(6,key,x,-y,f.face,size,angle)
 }else drawFighter(id,strong&&frame===4?1:frame,x,-y,f.face,size,angle,f.flash>0,f.ice>0);
 ctx.globalAlpha=1;
 if(f.id===4&&phase===1&&superMove?.f!==f)playPiano(f,x,y);
 if(f.id&&!superMove&&!f.stun)rivalWeapon(f,x,y);
 if(f===hero&&!f.stun&&!superMove&&!f.evade){
  if(a?.air)airAttack(f,a,x,y);
  else if(a?.special){
   if(['whirl','spear','mirror','bolt'].includes(a.fx))drawGear(f,a,x,y);
   if(!a.reflected)specialArt(f,a,x,y)
  }else if(a?.fixed){if(!a.reflected)drawThrow(f,a)}
  else drawGear(f,a,x,y)
 }
 if(f.ice){
   ctx.fillStyle='#defaff';
   for(let i=0;i<5;i++){
     const ix=round(x+(i%2?1:-1)*(35+i*2)),iy=round(-12-((time*35+23*i)%80));
     ctx.fillRect(ix-2,iy,5,1);ctx.fillRect(ix,iy-2,1,5)
   }
 }
 if(f===assist){
   label('赵逢奥',x,-size-42,13,white);
   ctx.fillStyle=ink;ctx.fillRect(x-37,-size-34,74,11);ctx.fillStyle=red;ctx.fillRect(x-35,-size-32,70*f.hp/f.max,4);ctx.fillStyle=blue;ctx.fillRect(x-35,-size-27,.7*f.energy,2)
 }
 if(f.prep>0){
  ctx.save();ctx.translate(x,-54);ctx.scale(f.face,1);sweepArc(2,0,48,-1.05,2.1,blue,4);
  ctx.restore();label('架势',x,-size-14,14,blue)
 }
 else if(f.warning>0)telegraph(f,x,-size-(f===assist?49:0));
 else if(f.id&&wind){
   const tx=clamp(x,68,span-68),ty=-size-16;
   label(a.name+' · '+a.type,tx,ty,14,'#fff2ce',4);
   ctx.fillStyle=ink;ctx.fillRect(tx-43,ty+10,86,8);ctx.fillStyle=red;ctx.fillRect(tx-41,ty+12,round(82*a.t/a.wind),4);
   ctx.fillStyle='#ff50388c';ctx.fillRect(x,-2,f.face*a.reach,3)
 }else if(f.dizzy>0)label('✦  ✦  ✦',x,-size-7,15,gold);
 if(f===hero&&a?.fired&&a.name&&a.name!==weapons[a.gear][0])label(a.name,clamp(x,62,span-62),-Math.min(y+124,ground/unit*.69),14,gold)
}
function cutIn(s){
 const {f,t}=s,c=f.id?hues[f.id]:weapons[s.gear][6];
 ctx.save();
 if(t<1.03){
  ctx.fillStyle='#100921a8';ctx.fillRect(0,0,W,H);
  ctx.translate(W/2,H*.48);ctx.scale(unit,unit);ctx.transform(1,-.035,-.075,1,0,0);
  ctx.fillStyle=c;ctx.fillRect(-span/2-10,-53,span+20,106);ctx.fillStyle='#130e27';ctx.fillRect(-span/2-10,-50,span+20,100);
  for(let j=0;j<27;j++){
    ctx.fillStyle=j%2?c:white;ctx.globalAlpha=.12+j%3*.09;
    ctx.fillRect((j*59+t*630)%span-span/2,-48+(j*37)%94,24+j*2,1+j%2)
  }
  ctx.globalAlpha=1;
  drawFighter(f.id===4&&phase>1?5:f.id,1,-171,45,1,90);
  if(s.gear)poseGear(s.gear,-137,-6,-.55,.8);
  label(s.name,20,-10,34,c,6);
  label((f.id?enemies[f.id-1][0]:weapons[s.gear][0])+'  ·  必杀技',20,26,16,white,4)
 }else{
  ctx.translate(0,ground);ctx.scale(unit,unit);
  if(!s.count){
   const progress=sat((s.t-1.03)/s.travel);
   for(const mark of s.marks.values()){
    ctx.strokeStyle=f.id?'#ff755c':gold;ctx.lineWidth=3;ctx.beginPath();
    ctx.ellipse(mark,-3,f.id===3?66:s.gear===2?57:49,9,0,-Math.PI/2,progress*6.283-Math.PI/2);ctx.stroke()
   }
  }
  if(f.id)superArt(s);else finishArt(s);
 }
 ctx.restore()
}
function fightScene(){
 if(intro>0){entrance();return}
 ctx.save();ctx.translate(0,ground);ctx.scale(unit,unit);
 for(let f of squad)if(visibleOpponent(f)&&!(superMove?.f===f&&f.id===3&&superMove.t>=1.03))shadow(f.x,0,51);
 shadow(hero.x,0,Math.max(33,51-hero.y*.14));
 for(let f of squad)if(visibleOpponent(f))drawActor(f);
 drawActor(hero);drawReturns();
 for(let s of effects){
   ctx.globalAlpha=Math.min(1,s.life*7);
   if(s.str)label(s.str,clamp(s.x,39,span-39),-s.y,s.size,s.color);
   else{ctx.fillStyle=s.color;ctx.fillRect(round(s.x),round(-s.y),s.size,s.size)}
 }
 ctx.globalAlpha=1;
 if(combo>=2&&chain>0)label(combo+' 连击',span*.17,-ground/unit*.66,20,gold,5);
 if(mode==='ko')label(timeout?'时间到':'K.O.',span/2,-ground/unit*.59,52,gold,8);
 ctx.restore();
 if(superMove)cutIn(superMove);
 const hint=$('#dashHint'),text=hero.dashCD?'闪避 '+hero.dashCD.toFixed(1)+'s':'双击闪避';
 if(hint.textContent!==text)hint.textContent=text;
 const cue=canDefend()&&!has('guard')&&squad.some(openStrike);
 guardButton.classList.toggle('armed',hero.parry>0);
 guardButton.classList.toggle('timing',!!cue);
 const jumpText=hero.y&&!hero.airSpent&&!hero.stun?'二段':'起跳';
 if(jumpLabel.textContent!==jumpText)jumpLabel.textContent=jumpText;
 const special=specialInput(false)&&!hero.y&&!has('duck')&&!superMove;
 const buttons=special?moveset[weapon]:null;
 const p=buttons?(weapon===1?'旋风扫':buttons[0][0]):'拳打',k=buttons&&specialInput(true)?buttons[1][0]:'脚踢';
 if(punchLabel.textContent!==p||kickLabel.textContent!==k){
   punchLabel.textContent=p;kickLabel.textContent=k;
   $('#keys').classList.toggle('special',!!buttons)
 }
}
let last=0,stillFrame='';
function loop(now){
 const still=mode==='pause'||mode==='help'||mode==='result';
 const stamp=still?mode+W+'x'+H:'';
 if(still&&stillFrame===stamp){last=now;requestAnimationFrame(loop);return}
 stillFrame=stamp;
 let dt=Math.min((now-last)*.001,.08);last=now;
 let title=mode==='home'||mode==='help'&&!hero;
 if(mode==='play'||mode==='ko'||mode==='home')time+=dt;
 if(mode==='play'||mode==='ko'){
  while(dt>0){let step=Math.min(dt,1/90);update(step);dt-=step;if(mode==='result')break}
 }
 ctx.save();
 if(shake>0)ctx.translate(round(rnd(-shake,shake)),round(rnd(-shake,shake)));
 stageBackdrop(time,title);
 if(title)homeScene(time);else fightScene();
 ctx.restore();requestAnimationFrame(loop)
}
const orientationQuery=window.matchMedia?.('(orientation: portrait)');
orientationQuery?.addEventListener?.('change',()=>{clearControls();if(mode==='play')pause()});
window.addEventListener('resize',()=>{
 if(!hero)return;
 let old=span;geometry();for(let f of [hero,...squad])f.x*=span/old;
 for(const f of [hero,...squad])if(f.attack){f.attack.mark*=span/old;f.attack.source*=span/old}
 for(const r of returns){r.x*=span/old;r.to*=span/old}
 if(castFrom&&intro&&phase>1){castFrom.x*=span/old;castFrom.h*=span/old}
 if(superMove){
  for(const [target,x] of superMove.marks)superMove.marks.set(target,x*span/old);
  for(const key of ['startX','launch','hitX','impact'])if(superMove[key]!=null)superMove[key]*=span/old
 }
});
function loadArt(img,path){return new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=path})}
Promise.all([loadArt(room,"room.png"),loadArt(atlas,"fighters.png"),loadArt(muscle,"muscle.png"),loadArt(actionsImage,"poses.png")]).then(()=>{
 makeSprites();makeSprites(true);loadActions();weapons.forEach((_,i)=>gearIcons.push(icon(i)));ready=true;play.disabled=false;play.querySelector('span').textContent='开始挑战';loop(performance.now())
}).catch(()=>{play.querySelector('span').textContent='重新加载';play.disabled=false;play.onclick=()=>location.reload()})
