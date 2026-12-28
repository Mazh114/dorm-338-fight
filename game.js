'use strict';
const normalStats={hp:180,power:1,speed:1,energy:.75,recovery:1,stagger:60,dodge:3,skill:1.5,guard:.25};
const liangStats={hp:270,power:1.08,speed:1.05,energy:.81,recovery:.95,stagger:64,dodge:2.8,skill:1.4,guard:.23};
function playerStats(){return finalStage()?liangStats:normalStats}
function attackDamage(base){return round(playerDamage(base)*playerStats().power)}
// Round once per cumulative total, so the six hits share the same boost on every target.
const liangSupers=arts.map(([, ,hits])=>{
 let total=0,paid=0;
 return hits.map(hit=>{
  total+=hit;
  const next=round(total*liangStats.power),damage=next-paid;
  paid=next;return damage
 })
});
const finalRecovery=.15,finalSuperDamage=[4,5,4,5,4,10];
function finalStage(){return level===3&&!mirrorFight}
const maRecovery=.14,maClawDamage=[4,3,4,3,4,9];
const enemies=[
 ['赵逢奥',605,258,[['疾风拳',1,8,92,.48,'高',17],['回旋踢',2,12,114,.56,'中',29]]],
 ['贾子傲',730,264,[['赤焰球',1,10,148,.49,'高',0,'redOrb'],['冰蓝球',1,12,174,.59,'低',0,'blueOrb'],['两仪回旋',1,7,248,.61,'中',0,'twins',.58]]],
 ['马峥恒',860,270,[['猫爪直拳',1,12,100,.36,'高',20],['雨靴横扫',2,15,116,.49,'低',22],['凌空扑击',4,17,145,.6,'中',50],['钓竿连击',1,7,268,.47,'中',0,'hook',.76]]],
 ['梁楚桐',868,276,[['鹿角冲拳',1,14,107,.34,'高',25],['破阵扫腿',2,16,128,.46,'低',29],['踏星飞踢',2,19,158,.57,'中',60],['宿舍长重击',4,23,180,.76,'中',78],['全屏激光',1,21,2000,.87,'中',0,'laser',.57]]]
];
const jiaMoves=[...jiaMelee,...enemies[1][3]];
const assistHP={1:170,2:205,3:240};
const pianoMoves=[
 ['琴键突击',1,14,113,.37,'中',22,'chord'],
 ['琴身重落',3,17,146,.56,'低',34,'pound'],
 ['高音飞奏',1,16,238,.57,'高',0,'treble'],
 ['低音回响',1,18,320,.7,'低',0,'bassNote'],
 ['踏板踢',2,13,120,.38,'中',24,'pedal'],
 enemies[3][3][4]
];
const isNote=fx=>fx==='treble'||fx==='bassNote';
const root=$('#game'),overlay=$('#overlay'),play=$('#play');
let soundOn=true,audioCtx,mode='home',level=0,ready=false,hero,foe,time=0,intro=0,stop=0,shake=0,
effects=[],combo=0,chain=0,record=0,clock=0,endTime=0,won=false,queue=null,dir=0,span=640,unit=1;
const held=new Map();
let training=null;
function standingPractice(){return training!==null&&!training.combat}
const camp=$('#camp'),trainToggle=$('#trainToggle');
function trainingUI(){
 trainToggle.hidden=!training;
 root.classList.toggle('training',!!training);
 if(!training)return;
 const active=training.combat;
 trainToggle.setAttribute('aria-pressed',String(active));
 trainToggle.setAttribute('aria-label',active?'实战中，切换为站桩':'站桩中，开启实战');
 trainToggle.innerHTML=active?'实战中<small>切回站桩</small>':'站桩中<small>开启实战</small>'
}
function openCamp(){
 if(!ready||!['home','pause'].includes(mode))return;
 const list=$('#partners');list.textContent='';
 enemies.forEach(([name,hp],i)=>{
  const b=document.createElement('button'),c=surface(72,72),life=document.createElement('small');
  portrait(c,i+1,true);life.textContent=hp+' HP';b.append(c,name,life);
  b.onclick=()=>{camp.close();start(i,false,true)};list.append(b)
 });
 $('#campGear').textContent='当前武器 · '+weapons[weapon][0];camp.showModal()
}
$('#trainOpen').onclick=openCamp;
$('#campClose').onclick=()=>camp.close();
function toggleTraining(){
 if(!training||mode!=='play'||intro||sequence?.kind==='tear')return;
 training.combat=!training.combat;trainingUI();tone(training.combat?350:640,training.combat?740:300);
 if(training.combat){
  // Time spent with a passive target must not charge both Ma skills.
  if(foe.id===3){
   foe.prismAt=Math.max(foe.prismAt,clock+10);foe.rainAt=Math.max(foe.rainAt,clock+5.7)
  }
  if(!sequence&&!superMove)resolve();
  return
 }
 // Stop every source of hostile action, including detached shots and pending counters.
 if(superMove?.f.id)breakCast(superMove);
 volleys=[];returns=[];speech=null;clearCounter();
 for(const e of squad){
  e.attack=e.leap=null;e.guard=e.crouch=false;
  e.x=edgeX(e.x);e.v=e.walk=e.prep=e.parry=e.evade=e.warning=e.pass=e.prism=e.assemble=e.brace=0;
  if(superMove)superMove.plans.set(e,'stay');
  e.delay=.35;e.rainRestUntil=0;e.nextLeap=clock+.5
 }
 if(!sequence&&!superMove)resolve()
}
trainToggle.onclick=toggleTraining;
function reviveTraining(f){
 f.hp=f.max;f.ice=f.frozen=f.flash=f.stun=f.pressure=f.prism=f.assemble=f.stagger=0;
 f.guard=f.critical=false;f.attack=f.lastAttacker=null;f.delay=.42;
 if(f.summoned)f.nextLeap=clock+.58;
 if(f===hero){queue=null;clearCounter();resetChain()}
 if(hero.chainTarget===f)resetChain();
 pop(f.x,125+f.floor,'满血起身',aqua,15);sparks(f.x,48+f.floor,aqua,12);hud()
}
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
function setMode(m){if(m!=='result')$('#box').classList.remove('auroraEnd');if(m!=='result')$('#box').classList.remove('bossResult');mode=m;root.dataset.mode=m;overlay.hidden=!['help','pause','result'].includes(m);clearControls()}
function panel(top,title,body,action,fn,extra){
 $('.eyebrow').textContent=top;$('#box h1').textContent=title;$('#details').innerHTML=body;
 $('#ok').textContent=action;$('#ok').onclick=()=>{unlock();tone(480,860);fn()};
 $('#more').hidden=!extra;$('#homeBtn').hidden=mode==='help';
 if(extra){$('#more').textContent=extra[0];$('#more').onclick=extra[1]}
}
function goHome(){training=null;trainingUI();root.classList.remove('cinema');sequence=null;mirrorFight=false;root.classList.remove('entering');level=0;inventory=[];weapon=0;items=[false,false,false];equipUI();hero=foe=null;setMode('home');effects=[];shake=0;stop=0}
$('#homeBtn').onclick=goHome;
function help(){
 let paused=mode==='pause';setMode('help');
 panel('HOW TO PLAY','操作说明','<div class="help"><b>移动</b>　左摇杆或 A / D，点闪避键或按 Shift 向面朝的方向闪避，冷却 3 秒。贴身继续前进可换边，松开自动转身。W 起跳，空中再按一次可二段跳，落地重置。下推摇杆或按住 S / ↓ 下蹲，松开站起。二段跳登上床铺或云台。下推摇杆再点起跳，或按 S ＋ W，即可跳下平台。敌人会对空攻击，留意瞄准圈，及时移开。<br><b>拳打 J · 脚踢 K</b>　装备不同武器会改变普通拳脚。饮料瓶普攻近身挥击，点特殊向前投瓶，命中首个敌人。拳脚可混接三段，三连拳或三连踢命中后可追击，不续招则击倒。可连点或混接，打空或受击会中断。<br><b>五连击</b>　拳拳拳踢踢，或踢踢踢拳拳。无需方向，可提前输入。第三击后 0.55 秒内接第四击，再于 0.46 秒内接第五击，最后一击击飞倒地。<br><b>下推＋踢</b> 扫堂腿　<b>下推＋拳</b> 寒冰刺<br><b>上推或跳＋拳 / 踢</b> 同时按出升龙拳或上挑踢。<br><b>空中＋踢</b> 俯冲踢　<b>空中＋拳</b> 斜射激光<br><b>格挡 L</b>　大招命中后会连续受击，随时按住格挡可减免后续正面伤害，背后攻击无法格挡或招架。松开后 0.25 秒可再次格挡。离开锁定区域可以避开大招。大招命中前可按方向转身，按住格挡时可原地转向。<br><b>招架</b>　朝向敌人，仅在命中前 0.3 秒内点按格挡。近战震晕 0.8 秒，飞行物半伤反弹。招架后首次未被格挡的命中造成 1.5 倍伤害。敌人连续挨打时可能防反。提前按住仅减伤，大招不可招架。「无量空处」从赵逢奥向外扩散，逃出边界可避开。面朝赵逢奥按住格挡可减伤并免于倒地，无敌道具无效。「冰冰冰」无法格挡，锁定后可跑出范围，或在雪花命中前闪避穿过。雪花命中会冻结 2 秒，普通冰冻持续 0.4 秒。鱼钩命中后会强制追击两次。「轻松绷住」覆盖所有高度，需横向移开。<br><b>大招 U</b>　出招、受击、招架均可蓄能，满能量释放当前武器的必杀技。普通攻击只扣血，敌方特殊攻击打断你的大招会返还 70 点能量。冰冻中的敌人无法闪避大招。敌方开大后仍会受伤，但不会被打断。大招不显示预警区。标题消失 0.3 秒后锁定位置，首击前移出范围即可避开。起身后玩家无敌 0.75 秒，敌人无敌 0.5 秒。<br><b>武器</b>　战前选择，开战后锁定。主键盘或小键盘 1 / 2 / 3 分别使用赵逢奥的蛋（无敌 5 秒）、720bpm（加速 10 秒）、缓考成功（恢复一半体力）。Esc 暂停。<br><b>对战梁楚桐</b>　体力 270，转阶段不回血。伤害与蓄能提高约 8%，移速提高 5%，普通拳脚收招缩短 5%，更难被击倒。闪避、特殊技、格挡冷却分别为 2.8、1.4、0.23 秒。<br><b>特殊攻击</b>　点特殊键或按 I，消耗 30 能量，冷却 1.5 秒。摇杆上推、下推或按 ↑、↓ 可改变方向。能量不足时改为普通拳击。左右移动＋拳脚仍为普通攻击。<br><b>受击还击</b>　普通受击时按 I 或点「还击」，消耗 50 能量抢回先手，接拳脚连招。<br><b>优绩主义</b>　当前浏览器累计通关三次解锁。命中后无敌掌掴六次。大招撕碎试卷并进入镜像战，之后需四关全程无伤才能取回。</div>'+moveList()+'<div class="roster"></div>','退出说明',paused?pause:goHome);
 $('#box').scrollTop=$('#details').scrollTop=0;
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
 setMode('pause');
 if(training){
  panel('训练营 · '+(training.combat?'实战':'站桩'),'训练暂停',enemies[level][0]+'　·　'+weapons[weapon][0]+'<br>最高连击 '+record+'　·　训练不计入通关和荣誉','继续训练',resume,['更换对手',openCamp]);return
 }
 panel('STAGE 0'+(level+1)+' / 04','游戏暂停','对手 · '+(mirrorFight?'另一个我':enemies[level][0])+(level===3?(bossLoss?'　已损失 '+bossLoss+' 点体力':'　★ 无伤中'):'')+'<br>'+weapons[weapon][0]+' · <strong>'+arts[weapon][0]+'</strong>','继续战斗',resume,['操作说明',help])
}
function resume(){setMode('play')}
$('#pause').onclick=pause;
window.addEventListener('blur',()=>{clearControls();if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
const keyMap={ShiftLeft:'dash',ShiftRight:'dash',KeyI:'skill',KeyU:'ult',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'jump',ArrowUp:'up',Space:'jump',KeyS:'duck',ArrowDown:'duck',KeyJ:'punch',KeyK:'kick',KeyL:'guard'};
function has(a){for(const key of held.values())if(key===a)return true;return false}
const parryWindow=.30,parryStun=.8;
function openStrike(e){
 return e.hp&&e.attack&&!e.attack.fired&&facing(hero,e)
}
function isHooked(){
 return squad.some(f=>f.hp&&f.attack?.caught&&f.attack.follow<2)
}
function canDefend(){
 return !!hero&&!isHooked()&&!superMove&&!intro&&!hero.down&&!hero.evade&&!hero.y&&!hero.stun&&hero.hp>0
}
function tapGuard(){
 if(!canDefend())return;
 const threats=squad.filter(openStrike);
 const shots=volleys.filter(a=>a.delay<=0&&facing(hero,a.owner));
 if(!threats.length&&!shots.length)return;
 // Record each live move's clock. An orb can make contact before its nominal windup.
 hero.counters=new Map(threats.map(e=>[e.attack,e.attack.t]));
 for(const a of shots)hero.counters.set(a,a.t);
 hero.parry=parryWindow;
 hero.attack=null;hero.crouch=false;hero.guard=true;queue=null
}
function armedAgainst(a){
 const at=hero.counters?.get(a);
 return at!=null&&a.wind>at&&a.wind-at<=parryWindow+1e-9
}
function clearCounter(){
 if(!hero)return;
 hero.counters=null;hero.parry=0
}
let stickSide=0,stickDown=false,stickUp=false;
function duckHeld(){return stickDown||has('duck')}
function canDrop(){return hero.floor&&!hero.y&&duckHeld()}
function directionInput(side){
 if(side&&!hero.evade&&superMove?.f&&superMove.f!==hero&&!superMove.count)hero.face=side
}
function startDodge(f,d){
 const snowDodge=f===hero&&superMove?.snow;
 if(f===hero)d=f.face;
 const cancelRecovery=snowDodge&&f.attack?.fired;
 if(!d||intro||f.leap||f.ice||f.frozen||f.dashCD||f.evade||f.stun||(f.attack&&!cancelRecovery)||f.down||f.y||f.parry||f.prep||f.warning)return false;
 if(superMove){
  const s=superMove;
  if(f===s.f||s.caught.has(f)||s.count||s.t<castTitle)return false;
 }
 if(cancelRecovery)f.attack=null;
 if(snowDodge)superMove.evadeUntil=superMove.t+.30;
 f.stepDir=d;f.evade=.24;f.dashCD=f===hero?playerStats().dodge:2.65-f.id*.18;
 f.guard=f.crouch=false;f.pass=f.brace=0;
 if(f===hero){clearCounter();queue=null;resetChain()}else f.delay=.29;
 tone(440,98,.13,'triangle',.065);return true
}
function dodgeStep(f,dt){
 f.walk=f.stepDir;f.x+=f.stepDir*(290+235*Math.sin(f.evade/.24*Math.PI))*dt
}
function motion(){return (Number(has('right'))-Number(has('left')))||dir}
function aimInput(){return duckHeld()?1:stickUp||has('up')?-1:0}
// Read the full string even when all five presses arrive before the next frame.
// Keep the branch on this attack string, so a miss or interruption drops all buffered inputs.
function captureBranch(input){
 const h=hero;
 if(!h||h.stun||h.down||h.y||superMove)return false;
 const a=h.finish||h.attack?.route||h.attack||queue;
 if(!a)return false;
 const prefix=a===queue&&h.link?h.pattern:'';
 const pattern=(a.pattern||prefix+(a.a==='punch'?'P':a.a==='kick'?'K':''))+(a.pending||[]).map(v=>v==='punch'?'P':'K').join('');
 if(pattern!=='PPP'&&pattern!=='KKK')return false;
 const high=pattern==='PPP';
 if(input!==(high?'kick':'punch'))return false;
 a.branch??={high,presses:0};
 a.branch.presses=Math.min(2,a.branch.presses+1);return true
}
function continueBranch(){
 const h=hero,b=h.finish;
 if(!b)return false;
 const t=b.target;
 if(!t.pendingFall||!t.hp||!squad.includes(t)||h.stun||h.down||h.y||h.evade||has('guard')||h.floor!==t.floor||Math.abs(t.x-h.x)>218){
  h.finish=null;return false
 }
 const n=b.next;
 if(!b.branch||b.branch.presses<n-3||h.attack&&(!h.attack.fired||h.attack.t<h.attack.wind+.115))return false;
 const high=b.branch.high,final=n===5;
 const name=high?(final?'凌空双踢':'挑空踢'):(final?'震地双拳':'俯身追拳');
 const move=[name,high?2:1,final?16:9,225,final?.17:.13,'中',117,high?'skyPair':'groundPair',final?.37:.28];
 attack(h,move,t);
 // An accepted input may land after the original follow-up window closes.
 t.pendingFall.left=h.attack.wind+.04;t.stun=t.pendingFall.left+.02;
 h.attack.extra=n;h.attack.route=b;h.crouch=false;queue=null;h.finish=null;
 return true
}
function press(id,a){
 if(mode!=='play'||sequence||held.has(id))return;
 if(a==='guard'&&has('guard'))return;
 if(a==='guard'&&hero.guardCD>0){
  if(hero.guardCD<=.09)hero.bufferGuard=id;
  return
 }
 held.set(id,a);light();
 if(hero?.frozen||isHooked())return;
 if(a==='skill'&&canRetaliate()){retaliate();return}
 if(captureBranch(a))return;
 if(a==='guard'||a==='dash'||a==='jump'||a==='skill'||a==='ult')hero.finish=null;
 if(a==='left'||a==='right')directionInput(a==='right'?1:-1);

 if(a==='dash'){
  startDodge(hero);return
 }
 if(a==='jump'&&hero.y&&hero.airSpent)return;
 if(a==='jump'&&queue&&['kick','punch'].includes(queue.a)){queue.jumpTap=true;return}
 if(a==='guard'){
  if(superMove?.unblockable&&superMove.caught.has(hero))return;
  // Blocking is an immediate input. Only a clean, timed press may also parry.
  if(!hero.hp||intro||hero.down||superMove?.f===hero)return;
  if(Math.abs(motion())>.25)hero.face=Math.sign(motion());
  tapGuard();hero.attack=null;hero.guard=true;hero.crouch=false;hero.evade=0;queue=null;
  return
 }
 // Buffer a three-hit string, including rapid mixed inputs.
 if((a==='kick'||a==='punch')&&!aimInput()&&!hero.y&&!superMove&&!hero.stun&&!hero.down){
  const current=hero.attack;
  if(current?.step&&!queue){
   const pending=current.pending??=[];
   if(pending.length<3-current.step)pending.push(a);
   return
  }
  if((queue?.a==='kick'||queue?.a==='punch')&&!queue.aim&&!queue.jumpTap){
   const pending=queue.pending??=[];
   if(pending.length<2)pending.push(a);
   return
  }
 }
 if(a==='skill'&&!hero.skillCD&&hero.energy<specialCost)a='punch';
 if(a==='skill'&&hero.skillCD){
  if(!superMove)pop(hero.x,altitude(hero)+118,'冷却中',aqua,13);
  return
 }
 if(['jump','kick','punch','ult','skill'].includes(a))queue={a,ttl:.24,duck:duckHeld(),drop:a==='jump'&&canDrop(),jumpTap:queue?.a==='jump',aim:aimInput()}
}
function light(){all('#keys button').forEach(b=>b.classList.toggle('down',has(b.dataset.a)))}
function release(id){
 if(hero?.bufferGuard===id)hero.bufferGuard=null;
 const wasGuard=held.get(id)==='guard';
 if(held.delete(id))light();
 if(wasGuard&&hero&&!has('guard')){
  hero.guardCD=playerStats().guard;
  if(!hero.parry&&!superMove)hero.guard=false
 }
}
let stickPointer=null;
function clearControls(){if(hero)hero.bufferGuard=null;stickSide=0;stickUp=stickDown=false;held.clear();queue=null;dir=0;stickPointer=null;$('#base i').style.transform='';light()}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(camp.open||$('#arsenal').open||$('#honors').open)return;
 if(e.code==='Escape'){
  if(mode==='play')pause();else if(mode==='pause')resume();else if(mode==='help')$('#ok').click();return
 }
 if(e.code==='Enter'&&!e.repeat&&document.activeElement.tagName!=='BUTTON'){
   if(mode==='home')play.click();else if(!overlay.hidden)$('#ok').click();return
 }
 if(/^(Digit|Numpad)[123]$/.test(e.code)&&mode==='play'){
  e.preventDefault();if(!e.repeat)useItem(Number(e.code.slice(-1))-1);return
 }
 if(keyMap[e.code]&&mode==='play'){e.preventDefault();if(!e.repeat)press(e.code,keyMap[e.code])}
});
window.addEventListener('keyup',e=>release(e.code));
for(let [a,title,k,cls] of [['guard','格挡','L','guard'],['jump','起跳','W',''],['ult','大招','U','ult'],['punch','拳打','J','power'],['kick','脚踢','K','heavy'],['dash','闪避','Shift','dodge'],['skill','特殊','I','skill']]){
 let b=document.createElement('button');b.dataset.a=a;b.className=cls;b.innerHTML='<kbd>'+k+'</kbd><span>'+title+'</span>';
 b.onpointerdown=e=>{e.preventDefault();press(e.pointerId,a);if(b.hasPointerCapture?.(e.pointerId)===false&&e.isTrusted)b.setPointerCapture(e.pointerId)};
 b.onlostpointercapture=e=>release(e.pointerId);$('#keys').append(b)
}
const guardButton=$('#keys .guard'),skillButton=$('#keys .skill'),skillLabel=skillButton.querySelector('span');
const dodgeButton=$('#keys .dodge'),dodgeLabel=$('#keys .dodge span');
const jumpLabel=$('#keys [data-a="jump"] span');
const punchLabel=$('#keys .power span'),kickLabel=$('#keys .heavy span');
const stick=$('#stick'),stickBase=$('#base');
function moveStick(e){
 if(stickPointer!==e.pointerId)return;
 let r=stickBase.getBoundingClientRect(),dx=(e.clientX-r.x-r.width/2)/r.width,dy=(e.clientY-r.y-r.height/2)/r.height;
 // A clockwise quarter turn maps screen-down to arena-right.
 if(window.matchMedia('(orientation: portrait)').matches)[dx,dy]=[dy,-dx];
 // Keep a small dead zone for thumb drift when pulling straight down.
 stickDown=dy>=(stickDown ? .10 : .16)&&dy>=Math.abs(dx)*.85;
 stickUp=-dy>=(stickUp ? .10 : .16)&&-dy>=Math.abs(dx)*.85;
 dir=Math.abs(dx)<.075||((stickUp||stickDown)&&Math.abs(dx)<Math.abs(dy)*.55)?0:clamp(dx*3.4,-1,1);
 const side=Math.abs(dir)>.46?Math.sign(dir):dir===0?0:stickSide;
 if(side!==stickSide){stickSide=side;directionInput(side)}
 let m=Math.max(1,Math.hypot(dx,dy)/.32);$('#base i').style.transform='translate('+dx*r.width/m+'px,'+dy*r.height/m+'px)'
}
stick.onpointerdown=e=>{if(stickPointer===null){stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e)}};
stick.onpointermove=moveStick;
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(stickPointer===e.pointerId){stickPointer=null;stickSide=0;stickUp=stickDown=false;directionInput(0);dir=0;$('#base i').style.transform=''}};
for(let evt of ['pointerup','pointercancel'])window.addEventListener(evt,e=>release(e.pointerId));
root.oncontextmenu=e=>e.preventDefault();
function pop(x,y,str,color,size=16){effects.push({x,y,str,color,size,life:.62,max:.62,dx:0,dy:-41})}
function sparks(x,y,color,n=14){
 for(let j=0;j<n;j++){const a=Math.random()*6.28,v=rnd(45,225),ttl=rnd(.12,.32);effects.push({x,y,dx:Math.cos(a)*v,dy:Math.sin(a)*v,life:ttl,max:ttl,color:j%2?color:white,size:rnd(2,5)})}
}
const skills=['收拾这几个区','无量空处','冰冰冰','轻松绷住','成都超人'];
const hues=[gold,'#ff6852','#83eaff','#ffe672','#ce8eff'];
const specialCost=30,warningTime=.425;
let phase=1,reinforcements=[],groupReady=0,superMove=null,drops=[],stageText='',phaseText='',squad=[],bagStart=[],gearStart=0;
const bars=all('.bar'),ultButton=$('#keys .ult');
function finish(){
 if(mirrorFight){if(won)beginAurora();else finishMirror();return}
 if(!won){inventory=bagStart.slice();items=itemStart.slice();weapon=gearStart}
 setMode('result');
 const final=level===3;
 $('#box').classList.toggle('bossResult',final&&won);
 const body=won?(final?'338 全员认输！武器可带入下一轮。':'下一位 · '+enemies[level+1][0]):('对手剩余体力 '+squad.reduce((s,f)=>s+f.hp,0))+'<br>切换武器可以改变大招，招架成功可快速蓄能。';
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
function fighter(id,x,hp,face){return {id,x,hp,max:hp,face,floor:0,jumpAt:-1,y:0,vy:0,airSpent:false,v:0,stun:0,flash:0,attack:null,guard:false,crouch:false,parry:0,cool:0,walk:0,delay:.42,last:-1,stagger:0,down:0,safe:0,energy:0,rest:0,brace:0,ice:0,blinkAt:3.1,keysAt:1.85,prismAt:10,rainAt:5.7,rainRestUntil:0,prism:0,assemble:0,frozen:0,critical:false,guardCD:0,stride:0,gaitMix:0,travelDir:1,pressure:0,counterCD:0,seq:0,link:0,dizzy:0,warning:0,thinkAt:0,purpleAt:0,antiAirAt:0,readyAt:0,impactTime:0,evade:0,dashCD:0,skillCD:0,prep:0,readAt:0,pass:0,stepAt:3+id*.35,running:false}}
// Combat uses arena coordinates. The camera never changes speed, reach or jump physics.
const camera={left:0,width:0};
function wideSummit(){return finalStage()&&phase>=2}
function geometry(){
 unit=scale*.79;
 const normal=W/unit,margin=portraitMode?96:0;
 // Portrait bounds reserve 48 units at either end. Only the playable distance grows.
 span=wideSummit()?margin+1.5*(normal-margin):normal;
 camera.left=0;camera.width=span
}
function trackSummit(dt){
 if(!wideSummit())return;
 const normal=W/unit;
 if(intro>0&&castFrom){
  const p=1-intro/sceneDuration;
  const u=ease(sat((p-.16)/(phase===2?.54:.46)));
  camera.left=castFrom.left*(1-u);
  camera.width=castFrom.width+(span-castFrom.width)*u;
  return
 }
 if(mode!=='play'||sequence)return;
 let left=hero.x,right=hero.x;
 for(const e of squad)if(e.hp){
  left=Math.min(left,e.x);right=Math.max(right,e.x)
 }
 // Keep the fighters between the two touch control groups. Pull back during the rush title.
 const rush=superMove?.rush;
 const width=rush?span:clamp((right-left)/(portraitMode?.78:.55),normal,span);
 const x=clamp((left+right)/2-width*(portraitMode?.5:.461),0,span-width);
 const blend=1-Math.exp(-dt*(rush?12:width>camera.width?9:5));
 camera.width+=(width-camera.width)*blend;
 camera.left=clamp(camera.left+(x-camera.left)*blend,0,span-camera.width)
}
// At long range lift the terrace clear of the lower row of touch controls.
function summitLift(){
 if(!wideSummit()||portraitMode)return 0;
 const zoomOut=sat((camera.width-W/unit)/(span-W/unit));
 const open=phase===2&&intro?ease(sat((1-intro/sceneDuration-.32)/.17)):1;
 return round(H*.11*zoomOut*open)
}
function worldCamera(){
 if(!wideSummit())return;
 const z=W/(camera.width*unit);
 ctx.translate(-camera.left*unit*z,ground*(1-z)-summitLift());ctx.scale(z,z)
}
function start(n,mirror=false,practice=false){
 if(!ready)return;
 training=practice?{combat:false}:null;trainingUI();
 root.classList.remove('cinema');sequence=null;mirrorFight=mirror;completed=false;
 if(n===0){runHurt=false;readMerit()}
 if(weapon===exam&&!merit.owned)weapon=0;
 volleys=[];speech=null;bossLoss=0;unlock();level=n;phase=1;geometry();setMode('play');hero=fighter(0,span*.29,playerStats().hp,1);foe=fighter(n+1,span*.71,enemies[n][1],-1);
 if(!training&&n===0&&weapon&&!inventory.includes(weapon))inventory.push(weapon);
 if(training||n===0)items=[false,false,false];
 itemStart=items.slice();shield=haste=0;itemUI();returns=[];
 squad=[foe];reinforcements=[];groupReady=0;superMove=null;drops=[];bagStart=inventory.slice();gearStart=weapon;equipUI();
 effects=[];
 if(training){
  intro=0;root.classList.remove('entering');hero.x=span*.46-40;foe.x=hero.x+80
 }else beginScene(1.95);
 impulseAge=1;clock=shake=combo=chain=record=stop=0;
 phaseText='第 '+(n+1)+' 关';stageText=(n===3?'宿舍长 · ':'')+enemies[n][0];
 bars.forEach((b,i)=>portrait(b.querySelector('canvas'),i?n+1:0,!!i));hud();melody([330,495,660])
}
play.onclick=()=>start(0);
let lastHud='',lastTeam='',lastStage='';
function hud(){
 const state=[level,phase,mirrorFight,hero.hp,hero.energy,foe.hp,foe.energy,weapon,...reinforcements.map(f=>f.hp+'/'+f.energy)].join('/');
 if(lastHud===state)return;
 lastHud=state;
 const stage=level+'-'+phase+'-'+mirrorFight;
 if(lastStage!==stage){
  lastStage=stage;
  $('#stage').innerHTML='∞<small>'+(level===3?'BOSS '+['','Ⅰ','Ⅱ','Ⅲ'][phase]:'0'+(level+1)+' / 04')+'</small>';
  $('#name').textContent=mirrorFight?'另一个我':enemies[level][0]+(level===3?['',' Ⅰ',' Ⅱ',' Ⅲ'][phase]:'')
 }
 $('#powerCount').textContent=hero.energy+' / 100';
 const team=reinforcements.map(f=>f.id+'-'+f.hp+'/'+f.energy).join('|');
 if(team!==lastTeam){
  lastTeam=team;
  $('#team').innerHTML=reinforcements.map(f=>'<div class="'+(f.hp?'':'out')+'">'+enemies[f.id-1][0]+' '+(f.hp||'KO')+'<i style="width:'+100*f.hp/f.max+'%"></i><i style="width:'+f.energy+'%"></i></div>').join('')
 }
 bars.forEach((b,i)=>{let f=i?foe:hero;b.querySelector('em').textContent=f.hp;b.querySelector('.hp i').style.width=100*f.hp/f.max+'%';
 let m=b.querySelector('.energy i');m.style.width=f.energy+'%';m.classList.toggle('full',f.energy>=100)});
 ultButton.classList.toggle('full',hero.energy>=100);ultButton.title=arts[weapon][0]+' '+hero.energy+'%'
}
function charge(f,n){
 const gain=n*(f===hero?playerStats().energy:.75)+(f.partialEnergy||0);
 f.energy=Math.min(100,f.energy+Math.floor(gain));
 f.partialEnergy=f.energy===100?0:gain%1;
 if(f.id&&f.energy===100&&!f.readyAt)f.readyAt=clock+rnd(1.6,3.2)
}
function chooseSuper(e,gap){
 if(e.energy<100||e.delay||hero.safe||hero.down||hero.frozen)return false;
 if(!e.readyAt)e.readyAt=clock+rnd(1.6,3.2);
 if(clock<e.readyAt||clock<e.thinkAt)return false;
 e.thinkAt=clock+.35;
 const waited=clock-e.readyAt;
 const opening=hero.stun||hero.attack?.fired||hero.y>0||hero.crouch;
 const goodRange=e.id===1?gap<voidReach()*.76:e.id===3?gap<125:gap<220;
 if(waited<3.5&&(hero.guard||(!opening&&(!goodRange||Math.random()<.45))))return false;
 e.warning=warningTime;tone(460,830,.145,'triangle',.085);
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

 castFrom={x:foe.x,h:hero.x,dir:foe.face,hd:hero.face,y:hero.y,left:camera.left,width:camera.width};phase=n;geometry();superMove=null;beginScene(n===2?3.65:3.6);stop=shake=chain=combo=0;effects=[];queue=null;
 returns=[];volleys=[];speech=null;const old=hero;
 hero=fighter(0,span*(n===2?.3:.46),old.max,1);
 hero.hp=old.hp;hero.critical=old.critical;hero.guardCD=old.guardCD;hero.energy=old.energy;hero.partialEnergy=old.partialEnergy;hero.dashCD=old.dashCD;hero.skillCD=old.skillCD;
 const hp=foe.hp,energy=foe.energy,partial=foe.partialEnergy;
 foe=fighter(4,span*.715,enemies[3][1],-1);squad=[foe];
 if(n===2){foe.hp=Math.max(1,Math.min(hp,foe.max/2));phaseText='第二形态 · 肌肉宿舍长';stageText='山巅 · 肌肉宿舍长';portrait(bars[1].querySelector('canvas'),5,true)}
 else{
  foe.hp=foe.max/2;foe.energy=energy;foe.partialEnergy=partial;
  phaseText='第三形态 · 恢复半血'
 }
 transferTeam(n);
 // Transfer recreates the squad. A fallen training partner still needs a wake-up timer.
 if(training)for(const e of reinforcements)if(!e.hp)knock(e,-e.face);
 stageText=summonLines[n-1];
 melody([165,220,330,494,660]);hud()
}
function resolve(){
 if(training){
  if(superMove&&(!hero.hp||!superMove.f.hp))breakCast(superMove);
  for(const f of [hero,...squad])if(!f.hp&&!f.down)knock(f,-f.face);
  // Only live sparring advances the boss encounter. Neither mode drops loot or ends the run.
  if(standingPractice()||!hero.hp||!foe.hp||superMove)return
 }
 else if(!hero.hp){end(false);return}
 if(mirrorFight){if(!foe.hp){foe.finalBlow=true;end(true)}return}
 if(superMove?.f.id){
  if(superMove.f.hp)return;
  breakCast(superMove)
 }
 if(level===3&&phase===1&&foe.hp<=foe.max/2){nextPhase(2);return}
 if(level===3&&phase===2&&foe.hp<=foe.max/4){nextPhase(3);return}
 if(level===3&&phase===1&&!reinforcements.length&&foe.hp<=foe.max*.75)addReinforcements(1);
 if(training)return;
 const finalBlow=squad.every(f=>!f.hp);
 for(const f of squad)if(!f.hp&&!f.looted){
   f.finalBlow=finalBlow;
   f.looted=true;f.attack=null;f.energy=0;const id=reward();pop(hero.x,155,'获得 '+weapons[id][0],gold);hud()
 }
 if(finalBlow)end(true)
}
function nearest(){
 let other=null,best=Infinity;
 for(const f of squad)if(f.hp){
  const distance=Math.abs(hero.x-f.x)+(f.floor===hero.floor?0:118);
  if(distance<best){best=distance;other=f}
 }
 return other
}
// A three-hit finisher stays upright while the next input is still possible.
function deferKnock(t,a,dir,left){
 t.pendingFall={dir,left,distance:a.frame===2?57:a.gear?51:45};
 t.stun=left+.02;t.v=0
}
function finishKnock(t,dir,distance){
 knock(t,dir);
 if(t.fall)t.fall.distance=distance
}
function knock(f,dir){
 f.pendingFall=null;
 if(f.fall)return;
 if(f.frozen&&f.hp){f.stagger=0;return}
 f.face=-(dir||-f.face);
 f.leap=null;f.fall={x:f.x,start:f.y,time:0,dir:dir||-f.face};
 f.pass=f.prep=f.parry=f.dizzy=f.warning=f.evade=f.impactTime=0;
 f.down=1.07;f.v=f.vy=f.stagger=f.stun=f.ice=f.brace=0;f.attack=null;f.guard=false;f.delay=.2;
 if(f===hero){resetChain();clearCounter();queue=null}
}
const castTitle=.55,lockDelay=.3,castStart=castTitle+lockDelay;
const superDodgeChance=[0,.18,.25,.32,.39];
function breakCast(s){
 if(s!==superMove)return;
 if(s.f===hero){hero.energy=70;hero.partialEnergy=0;hud()}
 superMove=null;queue=null;
 for(const t of s.caught){
  if(!t.hp&&!t.down)knock(t,Math.sign(t.x-s.f.x));
  if(!t.down&&!t.frozen){t.stun=Math.min(.16,t.stun);t.guard=false;t.brace=0}
 }
 s.f.delay=.45;
 if(reinforcements.length)groupReady=clock+.4;
 pop(s.f.x,altitude(s.f)+121,s.f===hero?'大招中断 · 返还 70':'大招中断',gold,16);
 tone(280,53,.13,'triangle',.085)
}
function beginSuper(f){
 if(rainActive(f))return false;
 if(f===hero&&weapon===exam)return tearPaper();
 let targets=f===hero?squad.filter(t=>t.hp&&!t.down&&!t.safe):[hero];
 if(!targets.length||targets[0].down||targets[0].safe)return false;
 clearCounter();f.pass=f.prep=0;
 f.attack=null;f.guard=false;f.energy=0;f.partialEnergy=0;f.warning=0;f.seq=0;const distance=t=>Math.abs(t.x-f.x)+Math.abs(t.floor-f.floor);
 const focus=targets.reduce((best,t)=>distance(t)<distance(best)?t:best);
 f.face=focus.x>=f.x?1:-1;
 const gear=f.id?0:weapon;
 // One cast, one stationary zone shared by every opposing fighter.
 const voidCast=f.id===1,snow=f.id===2,piano=f.id===4&&phase===1,rush=f.id===4&&phase>1;
 const zone=voidCast?{x:f.x,floor:altitude(f),radius:voidReach()}:
  {x:focus.x,floor:focus.floor,radius:f.id===4?span:f.id?[0,0,92,108][f.id]:100,height:snow?88:78,fullWidth:f.id===4,fullHeight:f.id===3};
 const name=f.mirror?'收拾这几个区':piano?'钢琴王子':f.id?skills[f.id]:arts[gear][0];
 const travel=piano?.435:rush?.38:voidCast?.46:snow?.40:f.id===3?.49:[3,4,5].includes(gear)?.445/flightRate:.445;
 const pattern=voidCast?[0,.19,.38,.57,.76,1.03]:piano?[0,.12,.24,.36,.48,.68]:rush?[0,.055,.11,.42,.475,.53]:f.id?enemyBeats:arts[gear][1];
 const beats=pattern.map(t=>t+travel-pattern[0]);
 superMove={f,gear,name,voidCast,snow,unblockable:snow,piano,rush,beats,targets,focus,zone,iced:new Set(targets.filter(t=>t.id&&(t.ice||t.frozen))),locked:false,startX:f.x,t:0,count:0,blocked:new Set(),caught:new Set(),plans:new Map(),travel};
 let counterChosen=false;
 for(const t of targets)if(t.id){
   if(standingPractice()){superMove.plans.set(t,'stay');continue}
   const r=Math.random(),chance=superDodgeChance[t.id]*(t.summoned?.65:1);
   const dodge=!t.ice&&!t.frozen&&!t.stun&&!t.dashCD&&!t.attack&&!t.y&&insideSuperZone(superMove,t)&&r<chance;
   const counter=!rainActive(t)&&!t.ice&&!t.frozen&&!t.stun&&!counterChosen&&!dodge&&!t.attack&&!t.delay&&Math.abs(t.x-f.x)<97&&Math.abs(altitude(t)-altitude(f))<54&&r>=chance&&r<chance+.14;
   if(counter)counterChosen=true;
   superMove.plans.set(t,dodge?'dash':counter?'attack':'stay')
 }
 queue=null;
 if(voidCast)tone(220,42,.94,'sine',.145);
 else melody([196,294,392,587,784]);
 hud();return true
}
function takeOff(f){
 if(f.y>0){
  if(f.airSpent)return;
  f.airSpent=true;
  // A quick second tap should never slow the ascent. Limit the combined peak.
  f.vy=Math.min(Math.sqrt(Math.max(0,2100*((f.floor?82:141)-f.y))),Math.max(f.floor?175:390,f.vy+69));
  sparks(f.x,altitude(f),blue,10);f.jumpAt=-1;
  tone(455,810,.12,'triangle',.08)
 }else{
  f.airSpent=false;f.vy=f.floor?319:369;f.y=1;f.jumpAt=clock;
  if(f===hero)tone(180,430,.13,'triangle')
 }
 f.crouch=f.guard=false
}
// Uncaught fighters can finish a live attack or start a counter after the title.
function counterDuringSuper(s,t,dt){
 if(t.down||t.frozen||t.stun||t.evade||t.parry||t.prep||!t.hp)return false;
 if(!t.attack&&t===hero&&!has('guard')&&['punch','kick','skill'].includes(queue?.a)){
  const input=queue,kick=input.a==='kick',aim=input.aim||aimInput();queue=null;
  if(input.a==='skill')useSkill(s.f,aim);
  else if(!t.y&&(aim<0||input.jumpTap))upperAttack(kick,s.f);
  else{t.crouch=aim>0&&!t.y;playerAttack(kick,s.f)}
 }else if(!t.attack&&s.plans.get(t)==='attack'&&s.t>=castTitle+.11){
  s.plans.set(t,'stay');
  if(t.id===1&&!t.summoned&&clock>=t.blinkAt){blinkCounter(t);return true}
  const moves=t.id===2?jiaMelee:t.id===4&&phase===1?pianoMoves:enemies[t.id-1][3];
  const move=moves[0].slice();
  if(t.summoned){move[2]=round(move[2]*.8);move[4]+=.1}
  attack(t,move,s.f)
 }
 if(!t.attack)return false;
 verticalStep(t,dt);advance(t,dt);return true
}
function dodgeDuringSuper(s,t,dt){
 const elapsed=s.t-castStart,plan=s.plans.get(t);
 t.flash=Math.max(0,t.flash-dt);t.stun=Math.max(0,t.stun-dt);t.dizzy=Math.max(0,t.dizzy-dt);
 t.walk=0;t.running=false;
 if(t.id&&(t.ice||t.frozen||s.iced.has(t))){
  s.iced.add(t);s.plans.set(t,'stay');t.evade=t.walk=0;return
 }
 if(t.id&&plan==='dash'&&elapsed>=.015){
  const lo=portraitMode?48:span*.187,hi=portraitMode?span-48:span*.735;
  let side=Math.sign(t.x-s.zone.x)||Math.sign(t.x-s.f.x)||1;
  if(s.zone.x+side*s.zone.radius<=lo||s.zone.x+side*s.zone.radius>=hi)side=-side;
  s.plans.set(t,startDodge(t,side)?'step':'stay')
 }
 if(counterDuringSuper(s,t,dt))return;
 if(t.evade){
  dodgeStep(t,dt);t.evade=Math.max(0,t.evade-dt);
  t.x=clamp(t.x,portraitMode?48:span*.187,portraitMode?span-48:span*.735);
  verticalStep(t,dt);return
 }
 if(!t.stun&&!t.down){
   const user=t===hero;
   const jumping=user?queue?.a==='jump':plan==='jump'&&elapsed>.12;
   t.guard=user?!s.unblockable&&has('guard'):t.guard;
   const lo=portraitMode?48:span*.187,hi=portraitMode?span-48:span*.735;
   let escape=t.x>=s.zone.x?1:-1;
   if(s.zone.x+escape*s.zone.radius<=lo||s.zone.x+escape*s.zone.radius>=hi)escape=-escape;
   const moving=user?motion():plan==='step'&&elapsed>.035&&Math.abs(t.x-s.zone.x)<s.zone.radius+12?escape:0;
   if(jumping&&!t.guard){
    if(user&&t.floor&&!t.y&&(queue.drop||queue.duck||canDrop()))dropFromDeck(t);
    else if(user||!t.y)takeOff(t);
    if(user)queue=null;
    else s.plans.set(t,'stay')
   }
   if(!t.guard&&moving){
    t.running=false;
    const speed=t.y?210:user?248*(haste?1.5:1):enemies[t.id-1][2];
    t.walk=moving;t.x+=moving*dt*speed*(user?playerStats().speed:1)
   }
   if(t.guard||moving||jumping){t.attack=null;t.crouch=false;t.parry=0}
   t.x=clamp(t.x,portraitMode?48:span*.187,portraitMode?span-48:span*.735)
 }
 verticalStep(t,dt)
}
// Two opposite passes across the locked height, with a second defense check.
function updateRush(s,a){
 if(a<.09)return;
 const f=s.f;
 if(s.launch==null){
  warpPixels(f,f.x,altitude(f),false);
  s.rushDir=hero.face;f.face=s.rushDir;f.floor=s.zone.floor;
  s.launch=f.face>0?18:span-18;f.x=s.launch;
  warpPixels(f,f.x,f.floor,true);tone(920,130,.17,'sawtooth',.055)
 }
 const d=s.rushDir,turn=s.beats[2]+.10,far=span-s.launch;
 const hit=clamp(hero.x-d*44,18,span-18);
 if(a<s.travel)f.x=s.launch+(hit-s.launch)*ease(sat((a-.13)/(s.travel-.13)));
 else if(a<turn){
  s.impact??=hit;f.x=s.impact+(far-s.impact)*ease((a-s.travel)/(turn-s.travel))
 }else{
  f.face=-d;
  const back=edgeX(hero.x+d*55);
  f.x=far+(back-far)*ease(sat((a-turn)/(s.beats[3]-turn)));
  if(!s.returning){
   s.returning=true;s.blocked.delete(hero);hero.guard=has('guard');tone(314,91,.15,'triangle',.13)
  }
 }
}
function insideSuperZone(s,t){
 const z=s.zone,dy=altitude(t)-z.floor;
 if(s.voidCast)return Math.hypot(t.x-z.x,dy)<=voidRadius(s);
 return (z.fullWidth||Math.abs(t.x-z.x)<=z.radius)&&(z.fullHeight||dy>=-18&&dy<=z.height)
}
function burst(dt){
 const s=superMove,{f,targets}=s;s.t+=dt;
 if(s.unblockable&&s.caught.has(hero)){
  hero.guard=false;hero.walk=0;queue=null
 }else if(f!==hero){
  if(!hero.evade&&(s.rush||!s.count||!s.blocked.has(hero))&&Math.abs(motion())>.25)hero.face=Math.sign(motion());
  hero.guard=!s.unblockable&&(has('guard')||s.blocked.has(hero));
  if(s.caught.has(hero)&&(!s.voidCast||s.count<6)&&hero.guard&&(s.rush?hero.face===-f.face:facing(hero,f)))s.blocked.add(hero)
 }
 if(s.t<castTitle)return;
 if(returns.length){updateReturns(dt);if(superMove!==s)return}
 if(f===hero&&volleys.length){updateVolleys(dt);if(superMove!==s)return}
 f.assemble=Math.max(0,f.assemble-dt);
 for(const e of squad)if(e.prism)e.prism=Math.max(0,e.prism-dt);
 // Once the title clears, fighters can move and cooldowns advance normally.
 for(const actor of [hero,...squad]){
  for(const k of ['guardCD','dashCD','skillCD'])actor[k]=actor[k]<=dt+1e-9?0:actor[k]-dt
 }
 const elapsed=s.t-castStart;
 if(s.snow&&s.count){
  if(!s.caught.has(hero))dodgeDuringSuper(s,hero,dt);
  else if(hero.fall)fallStep(hero,dt);
  else tickFreeze(hero,dt);
  if(superMove!==s)return;
  if(elapsed>=s.travel+.34){
   f.delay=.82;if(reinforcements.length)groupReady=clock+.55;
   queue=null;superMove=null;resolve()
  }
  return
 }
 for(const t of targets){
   if(!s.caught.has(t)){dodgeDuringSuper(s,t,dt);if(sequence||superMove!==s)return}
   else{t.flash=Math.max(0,t.flash-dt);t.impactTime=Math.max(0,t.impactTime-dt);if(t.fall)fallStep(t,dt)}
 }
 if(!s.locked){
  if(!s.voidCast){s.zone.x=s.focus.x;s.zone.floor=s.focus.floor}
  if(elapsed< -1e-8)return;
  s.locked=true;
  tone(620,880,.055,'triangle',.035)
 }
 if(f.id===3){
   f.floor=s.zone.floor;
   const dest=clamp(s.zone.x-f.face*95,portraitMode?48:span*.187,portraitMode?span-48:span*.735);
   f.x=s.startX+(dest-s.startX)*ease(sat((elapsed/s.travel-.24)/.76))
 }
 if(s.rush&&s.count<6)updateRush(s,elapsed);
 if(s.piano&&!s.count)f.face=hero.x>=f.x?1:-1;
 if(s.voidCast&&s.escaped){
  if(elapsed>=s.travel+.34){f.delay=.58;queue=null;superMove=null;resolve()}
  return
 }
 const returnHit=s.rush&&s.count===3&&elapsed>=s.beats[3];
 if(returnHit&&s.caught.has(hero)){
  s.blocked.delete(hero);
  if(has('guard')&&hero.face===-f.face)s.blocked.add(hero)
 }
 if(returnHit||!s.count&&(s.voidCast||elapsed>=s.travel)){
  for(const t of targets){
   if(s.caught.has(t))continue;
   // The last 60 ms cover the end of the roll even at a wall. No other super inherits this grace.
   if(s.snow&&t===hero&&(t.evade>0||castStart+s.travel<=(s.evadeUntil||0)+1e-9)){
    pop(t.x,111+altitude(t),'闪避',aqua,16);sparks(t.x,altitude(t)+51,aqua,10);continue
   }
   if(!(s.voidCast?sweptVoid(s,t):insideSuperZone(s,t))||t===hero&&shield&&!s.voidCast){
    if(s.voidCast){
     if(elapsed<s.travel)continue;
     s.escaped=true;pop(t.x,111+altitude(t),'逃脱',blue,14);tone(750,330,.16);return
    }
    pop(t.x,111+altitude(t),'避开',blue,14);continue
   }
   s.caught.add(t);
   if(s.voidCast){
    queue=null;clearCounter();burstFX(t.x,altitude(t)+54,violet,1,1.15);tone(320,44,.18,'sine',.09)
   }
   if(!s.unblockable&&t.guard&&(s.rush?t.face===-f.face:facing(t,f))){s.blocked.add(t);sparks(t.x,t.floor+60,blue)}
   t.guard=s.blocked.has(t);t.attack=null;t.crouch=false;t.parry=0;t.stun=1;t.dizzy=t.prep=t.warning=t.pass=t.evade=0;t.vy=t.v=t.walk=0;if(!s.voidCast)t.y=0
  }
 }
 if(s.snow&&elapsed>=s.travel){
  s.count=1;
  if(s.caught.has(hero)){
   interruptHit(hero,-hero.face,0);
   hero.impactTime=hero.stun=hero.evade=0;
   hero.frozen=hero.ice=2;
   const dmg=outgoing(f,hero,f.summoned?12:16);
   loseHP(hero,dmg);charge(hero,12);chain=combo=0;
   pop(hero.x,129+altitude(hero),'−'+dmg,aqua);
   if(!hero.hp)knock(hero,Math.sign(hero.x-f.x));
   hud()
  }
  shake=3;melody([1318,987,784]);return
 }
 if(s.count<6&&elapsed>=s.beats[s.count]){
  s.count++;
  shake=s.voidCast?0:s.count===6?4:1;
  if(s.voidCast)tone(680-s.count*65,55,.24,'sine',.09);
  else if(s.piano||s.gear===2){const hz=[262,330,392,523,659,784][s.count-1];tone(hz,hz,.28,'triangle',.13)}
  else if(s.rush)tone(s.count===6?170:95,33,.15,'triangle',.18);
  else tone(160+s.count*45,50,.09,'sawtooth');
  for(const t of s.caught){
   if(!t.hp){
    if(!s.voidCast&&s.count===6&&!t.fall)knock(t,Math.sign(t.x-f.x));
    continue
   }
   if(t===hero&&shield>0&&!s.voidCast)continue;
   if(s.gear===3&&!s.blocked.has(t))t.ice=.40;
   const blocked=s.blocked.has(t);
   const full=f===hero?(finalStage()?liangSupers[s.gear]:arts[s.gear][2])[s.count-1]:
    f.id===4&&finalStage()?finalSuperDamage[s.count-1]:
    f.id===3?maClawDamage[s.count-1]:(s.count===6?7+f.id:3+Math.floor(f.id/2));
   const base=Math.max(1,round(full*(blocked?.2:1)*(f.summoned?.8:1)));
   const dmg=blocked?base:outgoing(f,t,base);
   if(!blocked)interruptHit(t,Math.sign(t.x-f.x),1,s.count===6?1.35:.84);
   loseHP(t,dmg);if(superMove!==s){hud();resolve();return}t.flash=blocked?.026:.064;charge(t,blocked?1:3);
   if(s.voidCast){
    t.impactTime=0;t.flash=0;
    pop(t.x+32,101+altitude(t),(blocked?'格挡 −':'−')+dmg,blocked?blue:'#e2ccff',16);
    chain=combo=0;continue
   }
   burstFX(t.x,t.floor+58,blocked?blue:f.id?hues[f.id]:weapons[s.gear][6],Math.sign(t.x-f.x)||1,s.count===6?1.36:.77,blocked?'guard':'hit');
   sparks(t.x,t.floor+50+6*(s.count%3),blocked?blue:f.id?hues[f.id]:weapons[s.gear][6],blocked?4:7);
   if(f===hero)countHit();else chain=combo=0;
   if(s.count===6){
    if(!blocked||!t.hp){knock(t,Math.sign(t.x-f.x));if(s.gear===3){t.down+=.2;t.ice=.40}if(s.gear===1||s.gear===4)t.fall.distance=53}
    pop(t.x,t.floor+140,blocked?'减伤':'6 连击',blocked?blue:gold)
   }
  }
  hud()
 }
 if(elapsed>=s.beats[5]+(s.voidCast?.84:.25)){
  if(s.voidCast&&s.caught.has(hero)&&(!s.blocked.has(hero)||!hero.hp)){
   knock(hero,Math.sign(hero.x-f.x));hero.fall.distance=.01
  }
  f.delay=.58+(f.id===3?maRecovery:0)+(finalStage()&&f!==hero?finalRecovery:0);
  if(reinforcements.length)groupReady=clock+.55;
  for(const t of targets)if(s.blocked.has(t)){t.guard=false;t.brace=t.stun=0;f.stun=.32}
  queue=null;superMove=null;resolve()
 }
}
function countHit(){combo=chain>0?combo+1:1;chain=1.12;record=Math.max(record,combo)}
function attack(f,move,target){
 const [name,frame,dmg,reach,wind,type,dash,fx='',recovery=.38]=move;
 f.attack={name,frame,dmg:f===hero?attackDamage(dmg):f.id===3?round(dmg*.9):dmg,reach,wind,type,dash,fx,recovery,target,moved:0,t:0,fired:false,gear:f===hero?weapon:0,mark:target.x};
 if(f!==hero&&finalStage())f.attack.dmg=round(f.attack.dmg*.9);
 if(['redOrb','blueOrb','twins','treble','bassNote'].includes(fx))f.attack.wind/=flightRate;
 if(f.mirror)f.attack.mirrorHeavy=name==='宿舍长重击';
 if(f.mirror)f.attack.name=({'鹿角冲拳':'破阵拳','破阵扫腿':'扫堂腿','踏星飞踢':'腾空重踢','宿舍长重击':'重拳','全屏激光':'镜像激光','破云光矛':'升龙拳'})[name]||name;
 if(f.id&&chainOpeners.has(name)){
  f.attack.chainStep=1;
  if(f.id<=3){f.attack.wind*=.91;f.attack.recovery*=.82}
 }
 f.guard=false;f.face=target.x>=f.x?1:-1;setFlight(f,f.attack)
}
function playerAttack(kick,t){
 let m;const h=hero;
 if(h.y>0)m=kick?['烈焰俯冲',2,13,175,.19,'中',105,'fire',.28]:['斜射激光',1,9,290,.135,'中',0,'beam',.3];
 else if(h.crouch)m=kick?['扫堂腿',2,9,122,.13,'低',18,'low',.36]:['寒冰刺',1,8,165,.18,'低',0,'frost',.4];
 else if(kick)m=['前踢',2,10,116,.14,'中',22,'kick',.28];
 else{
  const [name,,dmg,reach,wind,rec,,fx]=weapons[weapon];
  m=[weapon?name:'',1,dmg,reach,wind,'中',fx==='lance'?63:15,fx,rec]
 }
 const basic=!h.y&&!h.crouch;
 const step=basic&&h.chainTarget===t&&h.link?h.seq+1:1;
 if(basic&&weapon)m=armedBasic(weapon,kick,step,m);
 if(basic&&step>1){
   m=m.slice();
   if(!weapon)m[0]=kick?(step===2?'侧踢':'破风踢'):(step===2?'追击':'破阵拳');
   m[2]+=step===2?2:6;m[3]+=step===2?6:16;
   m[4]*=step===2?.82:1.08;m[8]=step===2?m[8]*.78:m[8]+.07;
   if(!throwsAtMark.has(m[7]))m[6]+=step===2?6:16
 }
 attack(h,m,t);const a=h.attack;
 if(basic&&kick){
  a.recovery+=.15;
  if(!weapon&&step===3){a.name='腾空重踢';a.reach+=14;a.dash+=8}
 }
 if(basic)a.recovery*=(weapon?.90:1)*playerStats().recovery;
 a.step=basic?step:0;
 if(basic)a.pattern=(step>1?h.pattern:'')+(kick?'K':'P');
 if(!basic)resetChain();
 a.air=h.y>0;a.special=false;
 if(a.air){a.startY=h.y;a.startV=h.vy;a.dropX=clamp(Math.abs(t.x-h.x)-58,0,a.dash);a.gear=0}
 h.crouch=false
}
// The warning and cast resist control effects, but take normal damage.
function armoredCast(f){return f!==hero&&(f.warning>0||superMove?.f===f)}
function outgoing(f,t,damage){
 if(!f.critical)return damage;
 f.critical=false;
 pop(t.x,altitude(t)+135,'暴击',gold,19);
 burstFX(t.x,altitude(t)+53,gold,Math.sign(t.x-f.x)||1,1.28);
 tone(870,175,.11,'triangle',.12);
 return round(damage*1.5)
}
function facing(t,f){return (f.x-t.x)*t.face>0}
function strike(f,t,a){
 if(sequence||a.fx==='examSlap'&&a.target!==t)return;
 if(a.extra&&a.target!==t||a.bottle&&a.victim!==t)return;
 if(!t.hp||t.down||t.safe||t.evade||t===hero&&shield>0||a.hitTargets?.has(t))return;
 const d=(t.x-f.x)*f.face;
 if(a.travelling&&!a.contact)return;
 if(a.hazard||a.travelling){/* Contact was swept in arena coordinates. */}
 else if(a.antiAir){
   if(Math.abs(t.x-a.mark)>36||Math.abs(altitude(t)-f.floor-a.aimHeight)>38)return
 }
 else if(a.bottle){/* The swept flight already selected a single target. */}
 else if(a.fixed){
   const radius=a.fx==='grand'?61:a.fx==='twins'||a.fx==='bolt'?40:32;
   if(Math.abs(t.x-a.mark)>radius)return
 }
 else if((!wideHits.has(a.fx)&&d< -10)||Math.abs(d)>a.reach-a.dash+6)return;
 const dy=altitude(t)-(a.up?a.base:altitude(f));
 if(a.aim){
  if(a.aim<0?(dy< -18||dy>196):(dy>28||dy< -209))return
 }
 else if(a.antiAir){if(dy<=0)return}
 else if(a.up){if(dy< -18||dy>166)return}
 else if(a.air){if(dy>43||dy< -205)return}
 else if(!a.hazard&&!a.travelling&&!a.ball&&!a.bottle&&(dy< -54||dy>(a.type==='低'?16:a.type==='高'?84:65)||a.type==='高'&&t.crouch)){
   if(t===hero)pop(t.x,100+altitude(t),'闪避',blue);return
 }
 if(a.activeWindow||a.step)(a.hitTargets??=new Set()).add(t);
 const direction=Math.sign(t.x-f.x)||f.face;
 const height=a.type==='低'?22:a.type==='高'?83:a.frame===2?48:60;
 const x=clamp(a.contact?.x??(t.x-direction*22),t.x-23,t.x+23);
 const y=clamp(a.contact?.h??(a.air||a.up||a.aim||a.antiAir?altitude(t):altitude(f))+height,
  altitude(t)+7,altitude(t)+(t.crouch?52:96));
 const playerCast=t===hero&&superMove?.f===hero;
 const riposte=f===hero&&!a.extra&&canRiposte(t,a);
 if(facing(t,f)&&(t===hero?armedAgainst(a):t.parry>0||riposte)){
   contactPulse(-direction,1,true);t.critical=true;t.pressure=0;
   if(riposte){t.stun=t.impactTime=t.brace=t.prep=0;t.counterCD=3;t.v=0}
   burstFX(x,y,blue,direction,1.3,'guard');t.parry=0;if(t===hero)clearCounter();t.cool=t===hero?.13:2.6;
   if(a.hazard||a.antiAir||a.fx==='purple'||isNote(a.fx)||['ice','burstIce','returnFish','redOrb','blueOrb','twins'].includes(a.fx)){
    a.reflected=true;reflectShot(f,t,a);charge(t,32);sparks(x,y,blue);pop(t.x,t.floor+128,'反弹',blue,16);melody([810,1210]);hud();return
   }
   interruptHit(f,-direction,parryStun);f.stun=f.dizzy=parryStun;f.seq=0;f.v=-direction*92;shake=4;stop=.06;
   if(riposte)counterStrike(t);
   sparks(x,y,blue,19);charge(t,32);pop(t.x,t.floor+138,riposte?'防反':'完美招架',blue,18);melody([1000,1500]);hud();return
 }
 if(a.chainStep)a.connected=true;
 let dmg=a.dmg;
 if(t.guard&&facing(t,f)&&!(t.id&&a.type==='低')){
   contactPulse(direction,1,true);burstFX(x,y,blue,direction,.9,'guard');dmg=Math.max(1,round(dmg*.14));sparks(x,y,blue,7);tone(580,250);pop(t.x,t.floor+124,'格挡',blue,14);charge(t,t===hero?8:3);t.v=direction*36
 }else{
   if(a.fx==='examSlap'){startSlaps(t,a);return}
   if(a.extra===4){
    t.vy=0;
    hero.finish={...a.route,next:5}
   }
   dmg=outgoing(f,t,dmg);
   const freeze=['ice','frost','burstIce'].includes(a.fx);
   t.flash=.08;stop=Math.max(stop,a.frame===1?.032:.052);
   const color=freeze?blue:f===hero?weapons[a.gear||0][6]:hues[f.id];
   const weight=a.step===3||a.extra===5?1.34:a.up||a.fx==='heavyPunch'||a.dmg>=14?1.22:a.dmg>=9?1:.76;
   if(playerCast&&!specialStrike(a)){
    loseHP(t,dmg);burstFX(x,y,color,direction,.8);pop(t.x,altitude(t)+105,'−'+dmg,red);hud();return
   }
   if(!armoredCast(t)){
    interruptHit(t,direction,freeze?.40:t===hero?.34:a.frame===1?.13:.17,weight);
    if(t.id)t.pressure=1.25;else t.lastAttacker=f;
    if(freeze)t.ice=.40
   }
   burstFX(x,y,color,direction,weight);sparks(x,y,color,round(weight*10));
   stop=Math.max(stop,.042*weight);contactPulse(direction,weight);
   if(a.gear)weaponImpact(a,x,y,direction,color);
   if(a.flow||a.reversal){
    burstFX(x,y,white,direction,1.12);
    tone(a.flow===2?440:322,55,.08,'triangle',.09);
    stop=Math.max(stop,.052)
   }
   if(armoredCast(t)){
    charge(f,7);charge(t,6);countHit();hLink(a,t);
    if(a.fx==='thunder'&&!a.paid){a.paid=true;loseHP(f,2,1)}
    loseHP(t,dmg);pop(t.x+direction*20,100+altitude(t),'−'+dmg,white,17);hud();return
   }
   t.stagger+=dmg;t.rest=2.1;
   if(a.reversal){t.stun=Math.max(t.stun,.34);t.stagger=0;shake=5;stop=.064;burstFX(x,y,aqua,direction,1.45)}
   if(a.fx==='twins'){a.spinHits=0;t.stun=.42}
   if(a.fx==='hook'){
    a.caught=true;a.follow=0;a.pullFrom=t.x;
    a.pullY=altitude(t);t.floor=0;t.y=a.pullY;
    t.stun=.54;t.v=t.vy=t.stagger=0;t.attack=null;
    if(reinforcements.length)groupReady=clock+.9
   }
   if(f===hero){
     countHit();hLink(a,t);charge(f,7);charge(t,6);
     if(a.fx==='thunder'&&!a.paid){a.paid=true;loseHP(f,2,1)}
   }else{chain=combo=t.seq=0;queue=null;if(!playerCast)charge(t,12);charge(f,10)}
   t.v=a.fx==='twins'||a.caught?0:direction*(['sweep','whirl','rush','tide','jet'].includes(a.fx)?305:a.fx==='pinwheel'?-150:a.frame===1?74:126);
   if(a.aim>0&&t.y)t.vy=-340;
   if(a.up||a.aim<0){t.vy=(a.frame===2?305:259);t.y=Math.max(1,t.y);t.stun=Math.max(t.stun,t.id?.22:.30)}
   if(a.extra===4){
    deferKnock(t,a,direction,.46);t.y=a.route.branch.high?Math.max(1,t.y):0;t.vy=a.route.branch.high?238:0;
    pop(t.x,altitude(t)+137,a.name,gold,15)
   }
   if(a.step===3&&hero.finish?.target===t&&a.target===t){
    deferKnock(t,a,direction,.55)
   }else if((a.step===3||a.extra===5)&&a.target===t){
    finishKnock(t,direction,a.extra===5?74:a.frame===2?57:a.gear?51:45);shake=Math.max(shake,5);stop=Math.max(stop,.068);
    burstFX(x,y,gold,direction,1.5);tone(152,28,.18,'triangle',.17)
   }
   if(a.fx==='heavyPunch'){
    t.v=direction*210;t.stun=Math.max(t.stun,.20);
    shake=5;stop=.064;sparks(x,y,gold,18);tone(98,32,.17,'triangle',.18)
   }
   if(a.fx==='bolt')t.stun=Math.max(t.stun,.42);
   if(a.fx==='bass')t.stun=Math.max(t.stun,.4);
   if(a.fx==='returnFish'||a.fx==='echo')(a.followUps??=[]).push(t);
   if(!t.down&&!t.pendingFall&&(!a.step||t!==a.target)&&t.stagger>=(t.id===4?76:t===hero?playerStats().stagger:54))knock(t,direction)
 }
 loseHP(t,dmg);if(!t.hp&&!t.down)knock(t,direction);pop(t.x+direction*20,100+altitude(t),'−'+dmg,t===hero?'#ff8065':white,17);hud()
}
function resetChain(){hero.seq=hero.link=0;hero.chainTarget=null;hero.pattern='';hero.finish=null}
function hLink(a,t){
 if(!a.step||a.target!==t)return;
 if(a.step===3){
  resetChain();
  if(!armoredCast(t)&&(a.pattern==='PPP'||a.pattern==='KKK')){
   hero.finish={target:t,pattern:a.pattern,branch:a.branch,next:4}
  }
  return
 }
 hero.pattern=a.pattern;hero.seq=a.step;hero.chainTarget=t;hero.link=1.25
}
const timers=['assemble','prism','guardCD','pressure','counterCD','impactTime','evade','dashCD','skillCD','flash','stun','cool','parry','delay','down','safe','rest','brace','ice','link','dizzy'];
function tickFighter(f,dt){
 const down=f.down,ice=f.ice;
 for(const k of timers)f[k]=f[k]<=dt+1e-9?0:f[k]-dt;
 if(f.frozen)tickFreeze(f,dt);
 if(ice&&!f.ice&&f.hp){sparks(f.x,51,aqua,10);tone(860,420,.09,'triangle',.025)}
 if(!f.link)f.seq=0;if(!f.rest)f.stagger=0;
 if(f.pendingFall&&(f.pendingFall.left-=dt)<=1e-9){
  const {dir,distance}=f.pendingFall;
  if(hero.finish?.target===f)hero.finish=null;
  finishKnock(f,dir,distance);return
 }
 if(down&&!f.down){
  f.safe=f===hero?.75:.5;
  if(training&&!f.hp)reviveTraining(f);
  else pop(f.x,125+f.floor,'起身无敌',blue,14)
 }
 if(f.id&&standingPractice())f.v=0;
 if(f.leap||f.attack?.fx==='counterBlink'||f.attack?.fx==='ambush'||f===hero&&isHooked()){f.v=f.vy=0}
 else if(f.frozen&&f.hp){f.v=f.vy=0}
 else if(f.fall)fallStep(f,dt);else{f.x+=f.v*dt;f.v*=Math.exp(-9*dt);verticalStep(f,dt)}
 f.running=false;f.walk=0;f.guard=f.brace>0;f.crouch=false
}
function advance(f,dt){
 const a=f.attack;if(!a||!f.hp)return;
 if(rainActive(f)){f.attack=null;return}
 a.t+=dt;if(!a.fired)lunge(f,a);
 if(a.reversal&&!a.fired)reversalStep(f,a);
 if(a.bottle&&!a.fired)advanceBottle(f,a);
 if(a.fx==='purple'&&!a.fired)advancePurple(f,a);
 if(isNote(a.fx)&&!a.fired)advanceNote(f,a);
 if(f.id===2&&!a.fired&&(a.fx==='twins'||a.fx==='redOrb'||a.fx==='blueOrb'))advanceBalls(f,a);
 if(a.air&&a.frame===2&&!a.fired){
  const p=sat(a.t/a.wind);f.x=a.source+f.face*a.dropX*ease(p);
  f.y=(a.startY+9*p)*(1-p*p);f.vy=0
 }
 if(a.t+1e-9>=a.wind&&!a.fired){
  a.fired=true;let t=a.target;
  const gap=(t.x-f.x)*f.face;
  if((a.fx==='blink'||a.fx==='mirror')&&gap>=0&&gap<=a.reach){
   warpPixels(f,f.x,altitude(f),false);
   const lo=portraitMode?48:span*.187,hi=portraitMode?span-48:span*.735;
   const behind=t.x+f.face*58;
   f.x=clamp(behind>hi||behind<lo?t.x-f.face*55:behind,lo,hi);f.face=t.x>f.x?1:-1;warpPixels(f,f.x,altitude(f),true)
  }
  if(!a.fixed&&!a.air)a.mark=t.x;
  if(a.air&&a.frame===2)f.y=f.vy=0;
  charge(f,f.id?12:3);
  if(f.id===4&&phase===1)melody(a.fx==='treble'?[784,988]:a.fx==='bassNote'?[196,294]:[262,330,392]);
  else tone(205,73,.085,'triangle',.065);
  if(a.fx==='keys'){sendKeys(f);hud();return}
  if(f===hero){
   resetChain();
   // Follow the visible swing through its first frames of recovery. Projectiles,
   // scripted multi-hits, teleport strikes and ground effects resolve separately.
   const swing=a.up||a.fx==='low'||a.fx==='fire'||a.special&&!a.aim&&!a.fixed&&
     !['mirror','echo','examSlap','quake'].includes(a.fx);
   a.activeWindow=a.step ? .075 : swing ? .065 : 0;
   // The intended opponent is resolved first. A parry interrupts the rest of a sweep.
   strike(f,t,a);if(sequence)return;
   for(const other of squad){if(!f.attack)break;if(other!==t)strike(f,other,a)}
  }else strike(f,t,a);
  hud();resolve();if(mode!=='play'||intro||f.attack!==a)return
 }
 if(f===hero&&a.activeWindow&&a.fired&&a.t-a.wind<=a.activeWindow){
  for(const target of squad){
   if(a.hitTargets?.has(target)||target.evade||target.safe)continue;
   strike(f,target,a);
   if(a.hitTargets?.has(target)){hud();resolve();if(mode!=='play'||intro||f.attack!==a)return}
  }
 }
 if(a.followUps&&a.t>=a.wind+.19){
   const targets=a.followUps;a.followUps=null;
   for(const t of targets){
    if(!t.hp||t.down||t.safe||t.evade||Math.abs(altitude(t)-altitude(f))>65||Math.abs(t.x-a.mark)>=47)continue;
    const defended=t.guard&&facing(t,f);
    if(!defended)interruptHit(t,Math.sign(t.x-f.x),.21);
    loseHP(t,defended?1:attackDamage(5));t.flash=.07;countHit();
    const side=Math.sign(t.x-f.x)||f.face;
    burstFX(t.x-side*15,altitude(t)+50,blue,side,.77,defended?'guard':'hit');
    contactPulse(side,.77,defended);sparks(t.x,altitude(t)+50,blue,7);hud();resolve();
    if(mode!=='play'||intro)return
   }
 }
 if(a.spinHits!=null&&a.spinHits<3&&a.t>=a.wind+.12*(a.spinHits+1)){
  a.spinHits++;
  if(hero.hp&&!hero.down&&!hero.safe&&!hero.evade&&!shield&&ballOverlaps(f,a,hero,a.ball)){
   const blocked=hero.guard&&facing(hero,f);
   if(!blocked){interruptHit(hero,f.face,.17);hero.lastAttacker=f}
   loseHP(hero,blocked?1:f.summoned?2:3);hero.flash=.052;
   burstFX(hero.x,altitude(hero)+52,a.spinHits%2?aqua:coral,f.face,.7);
   tone(340+a.spinHits*100,100,.09);hud();
   if(!hero.hp){knock(hero,f.face);resolve();return}
  }
 }
 if(a.caught&&a.follow<2&&hero.hp&&!hero.down){
  const p=a.t-a.wind;
  const pull=ease(sat(p/.16));
  hero.x=a.pullFrom+(edgeX(f.x+f.face*55)-a.pullFrom)*pull;
  if(p<.16){hero.floor=0;hero.y=a.pullY+(f.floor-a.pullY)*pull}
  else{hero.floor=f.floor;hero.y=0}
  hero.vy=0;
  hero.guard=false;hero.v=0;queue=null;
  if(p>=(a.follow===0?.25:.49)){
   const last=++a.follow===2,damage=round((last?9:7)*(f.summoned?.75:1));
   interruptHit(hero,f.face,last?.23:.28,last?1.3:1);
   loseHP(hero,damage);hero.flash=.07;charge(hero,6);
   const y=altitude(hero)+(last?38:68);
   burstFX(hero.x-f.face*19,y,gold,f.face,last?1.3:1);
   sparks(hero.x,y,aqua,9);pop(hero.x,altitude(hero)+112,'−'+damage,red);
   shake=last?5:3;stop=last?.064:.045;tone(last?146:225,36,.12,'triangle',.12);
   if(last)hero.v=f.face*210;
   if(!hero.hp)knock(hero,f.face);
   hud();resolve();if(mode!=='play'||intro)return
  }
 }
 if(a.connected&&a.t>=a.wind+.115&&!a.linkChecked){
  a.linkChecked=true;
  if(linkEnemyStrike(f,a))return
 }
 const alternate=f===hero&&a.pending?.length&&a.step===f.seq&&f.link&&((a.frame===2)!==(a.pending[0]==='kick'));
 if(a.t>a.wind+a.recovery*(alternate?.70:1)){
  if(f===hero&&a.pending?.length&&!queue&&a.step===f.seq&&f.link&&f.chainTarget===a.target&&a.target.hp&&!a.target.down){
   queue={a:a.pending.shift(),ttl:.2,aim:0,pending:a.pending,branch:a.branch,buffered:true,flow:alternate?a.frame:0}
  }
  f.attack=null;
  if(f.id){
   f.delay=rnd(.16,.35)-f.id*.025+(f.summoned?.43:0);
   if(Math.random()<.24+f.id*.07)f.brace=f.delay+.12;
   if(f.id===2)f.delay+=.26;
   if(f.id===3)f.delay+=maRecovery;
   if(finalStage())f.delay+=finalRecovery
  }
 }
}
function command(dt){
 const h=hero,t=nearest()||(training?foe:null);
 if(h.bufferGuard!=null&&!h.guardCD){const id=h.bufferGuard;h.bufferGuard=null;held.set(id,'guard');light()}
 if(h.frozen||isHooked()){h.guard=false;queue=null;return}
 if(h.counters&&!volleys.some(a=>h.counters.has(a)&&a.t-h.counters.get(a)<parryWindow)&&!squad.some(e=>openStrike(e)&&h.counters.has(e.attack)&&e.attack.t-h.counters.get(e.attack)<parryWindow-1e-9))clearCounter();
 if(has('guard')&&!h.down&&!h.attack?.reversal){
   h.guard=true;h.crouch=false;h.attack=null;
   if(Math.abs(motion())>.25)h.face=Math.sign(motion());
   queue=null;return
 }
 if(!t)return;
 if(h.finish&&continueBranch())return;
 if(h.evade>0){
  dodgeStep(h,dt);return
 }
 if(queue?.a==='jump'&&h.attack&&!h.attack.reversal&&!h.attack.fired&&!h.attack.up&&!h.attack.air&&!h.attack.special&&h.attack.t<=.075&&!h.y&&!h.stun){
   upperAttack(h.attack.frame===2,t);queue=null
 }
 if(!h.attack&&!h.stun&&!h.down&&!h.parry&&!has('guard'))h.face=t.x>=h.x?1:-1;
 if(h.attack&&!h.attack.reversal&&!h.attack.extra&&!h.attack.branch&&!h.attack.up&&!h.attack.air&&!h.attack.special&&!h.attack.fired&&h.attack.t<.085&&!h.y&&h.attack.type!=='低'){
   const elapsed=h.attack.t,kick=h.attack.frame===2;
   if(aimInput()<0)upperAttack(kick,t);
   else if(aimInput()>0){h.crouch=true;playerAttack(kick,t);h.attack.t=elapsed}
 }
 if(!h.stun&&!h.down&&!h.attack&&!h.parry){
   h.crouch=duckHeld()&&!h.y;h.guard=has('guard')&&!h.y;
   const a=queue?.a;
   if(a==='ult'&&h.energy>=100){if(beginSuper(h))return}
   else if(a==='jump'){
    if(h.floor&&!h.y&&(queue.drop||queue.duck||canDrop()))dropFromDeck(h);else takeOff(h);
    queue=null
   }
   else if(a==='skill'){
    useSkill(t,queue.aim||aimInput());queue=null
   }
   else if(a==='kick'||a==='punch'){
    const aim=queue.branch||queue.buffered?0:queue.aim||aimInput();
    if(((queue.jumpTap||aim<0)&&!h.y)||(h.y&&clock-h.jumpAt<=.085))upperAttack(a==='kick',t);
    else{
     if(queue.jumpTap)takeOff(h);
     h.crouch=!queue.branch&&!queue.buffered&&(h.crouch||queue.duck||aim>0);playerAttack(a==='kick',t);
     if(h.attack?.step){
      h.attack.pending=queue.pending;h.attack.branch=queue.branch;h.attack.flow=queue.flow
     }
    }
    queue=null
   }
   if(!h.guard&&!h.parry&&!h.crouch&&!h.attack){
     h.walk=motion();
     if(h.walk)h.face=Math.sign(h.walk);
     h.x+=h.walk*(h.y?210:248)*playerStats().speed*(haste?1.5:1)*dt
   }
 }
 if(queue&&(queue.ttl-=dt)<=0)queue=null
}
function ai(e,dt){
 if(standingPractice()||training&&!hero.hp)return;
 if(!e.hp||e.down||e.stun||e.ice)return;
 if(e.evade){dodgeStep(e,dt);return}
 const direction=hero.x>=e.x?1:-1;
 if(!e.attack&&!e.prep&&!e.parry&&!e.brace||e.attack?.fired&&e.attack.t>e.attack.wind+e.attack.recovery*.72)e.face=direction;
 else if(e.attack&&!e.attack.fixed&&!e.attack.fired&&e.attack.t<e.attack.wind*.48)e.face=direction;
 if(rainActive(e)){
  if(hero.down||e.brace||changeFloor(e,dt))return;
  const gap=Math.abs(hero.x-e.x);
  if(!aiTricks(e,gap)&&gap>144){e.walk=direction;e.x+=direction*enemies[2][2]*dt}
  return
 }
 if(e.prep>0){
   e.prep=Math.max(0,e.prep-dt);if(!e.prep)e.parry=parryWindow;return
 }
 if(e.warning>0){
  if(!e.hp||e.stun||e.down||hero.down||hero.safe){e.warning=0;e.readyAt=clock+.65;return}
  e.warning=Math.max(0,e.warning-dt);
  if(!e.warning)releaseSuper(e);
  return
 }
 if(e.attack)return;
 if(e.summoned){allyStep(e,dt);return}
 const gap=Math.abs(hero.x-e.x),[,,baseSpeed,normalMoves]=enemies[e.id-1],speed=baseSpeed-(e.summoned?7:0);
 const moves=e.id===4&&phase===1?pianoMoves:e.id===2?jiaMoves:normalMoves;
 if(e.pass){
   const sign=e.pass;
   if((e.x-hero.x)*sign<59&&e.delay>0){
    e.walk=sign;e.x+=sign*480*dt;return
   }
   e.pass=0
 }
 if(hero.down||e.brace||e.parry)return;
 const grouped=reinforcements.length>0&&squad.some(other=>other!==e&&other.hp);
 const busy=grouped&&(clock<groupReady||squad.some(o=>o!==e&&o.hp&&(o.warning||o.attack&&!o.attack.fired)));
 if(!busy&&tryAntiAir(e,gap))return;
 if(changeFloor(e,dt))return;
 e.face=e.x>=hero.x?-1:1;
 if(aiTricks(e,gap))return;
 if(busy){
   const zone=e.id===1?86:e.id===2?164:e.id===3?130:103;
   if(gap>zone+14){e.walk=e.face;e.x+=e.face*speed*dt}
   else if(gap<zone-18&&e.summoned){e.walk=-e.face;e.x-=e.face*speed*.56*dt}
   return
 }
 if(chooseSuper(e,gap))return;
 if(enemyTechnique(e,gap))return;
 if(e.id===1&&tryPurple(e,gap))return;
 if(!e.summoned&&clock>=e.stepAt&&!e.delay&&gap<100&&hero.y<20&&hero.x>span*.29&&hero.x<span*.63){
   e.stepAt=clock+rnd(3.8,6.5);
   if(Math.random()<.32){e.pass=e.face;e.delay=.26;return}
 }
 if(!e.delay&&gap<=moves[moves.length-1][3]-5&&hero.safe<.24){
   let choices=moves.filter(a=>a[3]>=gap+3&&moves.indexOf(a)!==e.last);
   if(!choices.length){
     if(e.last===moves.length-1&&gap>moves[e.last-1][3]){e.walk=e.face;e.x+=e.face*speed*dt;return}
     choices=moves.filter(a=>a[3]>=gap)
   }
   // Mix highs and lows intelligently and punish a missed swing with a quick move.
   if(e.id===2&&gap<94){
    const melee=choices.filter(m=>chainOpeners.has(m[0]));
    if(melee.length)choices=melee
   }
   const practical=choices.filter(m=>!(hero.crouch&&m[5]==='高')&&!(hero.y>14&&m[5]==='低'));
   if(practical.length)choices=practical;
   // Prefer a quick punish after a miss and reach far enough to catch a retreat.
   const retreat=hero.walk*e.face>.3&&gap>82;
   if(retreat){
    const chase=choices.filter(m=>m[3]>=gap+Math.min(50,m[4]*110));
    if(chase.length)choices=chase
   }
   const punish=(hero.attack?.fired||hero.stun||hero.skillCD>1.25)&&Math.random()<.88;
   const move=(punish?choices.reduce((a,b)=>a[4]<b[4]?a:b):choices[Math.floor(Math.random()*choices.length)]).slice();e.last=moves.findIndex(m=>m[0]===move[0]);
   if(e.id===4&&phase>1){move[2]+=3;move[4]*=.88}
   if(e.summoned){move[4]+=.1;move[2]=round(move[2]*.8)}
   attack(e,move,hero);
   if(reinforcements.length)groupReady=clock+move[4]+.25+finalRecovery
 }else if(gap>69){e.walk=e.face;e.x+=e.face*(speed+(e.id===4&&phase>1?6:0))*dt}
}
function bounds(){
 if(standingPractice()){hero.x=edgeX(hero.x);return}
 const lo=portraitMode?48:span*.187,hi=portraitMode?span-48:span*.735;
 for(const e of squad)if(e.hp&&!e.down&&!e.leap&&!['counterBlink','ambush'].includes(e.attack?.fx)&&!hero.down&&!isHooked()&&Math.abs(altitude(e)-altitude(hero))<58&&Math.abs(e.x-hero.x)<55){
   // Only separate stationary bodies. Voluntary movement can carry a fighter through.
   if((hero.walk&&hero.x>lo&&hero.x<hi)||e.pass||e.evade||hero.evade)continue;
   const side=e.x>=hero.x?1:-1,mid=clamp((e.x+hero.x)/2,lo+27.5,hi-27.5);
   hero.x+=clamp(mid-27.5*side-hero.x,-3,3);e.x+=clamp(mid+27.5*side-e.x,-3,3)
 }
 // Separate opponents as a group, without moving a fallen body or trapping the player.
 if(reinforcements.length){
  const live=squad.filter(e=>e.hp&&!e.down&&!e.leap).sort((a,b)=>a.x-b.x);
  const spacing=Math.min(62,(hi-lo)/5);
  for(let i=1;i<live.length;i++){
   const a=live[i-1],b=live[i];if(a.floor!==b.floor)continue;
   const push=clamp((spacing-(b.x-a.x))*.5,0,3.5);
   a.x-=push;b.x+=push
  }
 }
 hero.x=clamp(hero.x,lo,hi);
 for(const e of squad){
  if(e.leap||e.attack?.fx==='counterBlink'||e.attack?.fx==='ambush')continue;
  e.x+=clamp(clamp(e.x,lo,hi)-e.x,-4,4)
 }
}
function update(dt){
 if(mode!=='play'&&mode!=='ko')return;
 if(mode==='ko'&&sequence?.kind==='aurora'){auroraStep(dt);return}
 if(stop>0){stop-=dt;return}
 impulseAge+=dt;shake=Math.max(0,shake-dt*32);
 let liveEffects=0;
 for(const s of effects){
  if((s.life-=dt)<=0)continue;
  s.x+=s.dx*dt;s.y-=s.dy*dt;effects[liveEffects++]=s
 }
 effects.length=liveEffects;
 if(sequence){sequenceStep(dt);return}
 if(mode==='ko'){for(const f of [hero,...squad])if(f.fall)fallStep(f,dt);endTime-=dt;if(endTime<=0)finish();return}
 if(intro>0){
  const lastIntro=intro;intro=Math.max(0,intro-dt);
  if(phase===2){
   if(lastIntro>sceneDuration*.76&&intro<=sceneDuration*.76)tone(160,1150,.63,'triangle',.12);
   if(lastIntro>sceneDuration*.26&&intro<=sceneDuration*.26){tone(130,30,.27,'triangle',.24);shake=3}
  }
  if(!intro)root.classList.remove('entering');return}
 if(superMove){
  const s=superMove;
  for(const t of s.targets)t.stepFrom=t.x;
  burst(dt);
  if(superMove===s&&s.t>=castTitle)for(const t of s.targets)strideStep(t,t.stepFrom,dt);
  return
 }
 clock+=dt;
 if(shield||haste){shield=Math.max(0,shield-dt);haste=Math.max(0,haste-dt);itemUI()}
 updateReturns(dt);if(mode!=='play'||intro>0)return;
 chain=Math.max(0,chain-dt);if(!chain)combo=0;
 tickFighter(hero,dt);for(const e of squad)if(e.hp||training&&e.down)tickFighter(e,dt);
 hero.stepFrom=hero.x;
 for(const e of squad)e.stepFrom=e.x;
 command(dt);if(superMove||sequence)return;
 if(volleys.length||speech){updateVolleys(dt);if(mode!=='play'||intro)return}
 for(const e of squad){ai(e,dt);if(superMove)return}
 advance(hero,dt);if(sequence||mode!=='play'||intro>0)return;
 for(const e of squad){advance(e,dt);if(mode!=='play')return}
 bounds();
 strideStep(hero,hero.stepFrom,dt);
 for(const e of squad)strideStep(e,e.stepFrom,dt)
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
function visibleOpponent(f){return f===hero||f.hp>0||!!(training&&f.down)||sequence?.target===f||mode==='ko'&&f.finalBlow||inFinisher(f)}
function drawActor(f){
 const a=f.attack,wind=a&&!a.fired,active=a?.fired,hit=f.stun>.04,strong=!f.mirror&&f.id===4&&phase>=2,id=f.mirror?0:strong?5:f.id;
 let frame=f.guard||f.crouch||f.parry?3:f.y>0?4:0;
 let x=f.x,y=f.y,angle=0;
 const size=[110,110,111,106,125,139][id];
 if(superMove?.f===f&&f.id===3&&superMove.t>=castStart)return;
 if(superMove?.voidCast&&(f===superMove.f||superMove.caught.has(f))){
  drawVoidActor(superMove,f);return
 }
 if(!f.hp&&inFinisher(f)&&superMove.count<superMove.beats.length){
   const recoil=sat(f.flash/.08);
   drawFighter(id,3,x-f.face*5*recoil,-y,f.face,size,-.06-.09*recoil,f.flash>0,f.ice>0);
   return
 }
 if(f.fall){
   const u=f.fall.time/.24,k=ease(u),dir=f.fall.dir;
   drawFighter(id,3,x-dir*37*k,-y-32*k,-dir,size*(1-.15*k),-.09-1.36*k,f.flash>0,f.ice>0);
   return
 }
 if(!f.hp&&sequence?.target!==f||f.down){
   if(f.hp)ctx.globalAlpha=.62+.36*Math.cos((.83-f.down)*Math.PI*5);
   drawFighter(id,3,x+f.face*37,-32,f.face,size*.85,-1.45,false,f.ice>0);
   ctx.globalAlpha=1;
   if(f.hp)label('✦  ✦  ✦',x,-64,14,gold);
   return
 }
 if(f.frozen&&f.hp){drawFrozen(f);return}
 if(f.impactTime>0&&!f.attack&&!f.guard&&!f.ice){drawHurt(f,id,size);return}
 if(superMove?.f===f){
   const s=superMove,p=sat((s.t-castStart)/Math.max(.12,s.beats[0]));
   frame=p<.38?0:(s.gear||f.id)?1:s.count%2?2:1;
   angle=-.09+.16*ease(p);x+=f.face*(ease(p)*7-3);
   if(s.piano){frame=p<.18?0:1;angle=.045+.038*Math.sin((s.t-castStart)*39)}
   if(s.rush&&s.launch){
    const dash=ease(sat((s.t-castStart-.13)/.25)),settle=ease(sat((s.t-castStart-s.beats[5])/.25));
    frame=settle>.75?0:3;angle=(-.08+.33*dash)*(1-settle);x=f.x+f.face*6*dash*(1-settle)
   }
 }else if(f.warning||f.prep){frame=3;angle=-.08}
 else if(wind){
   const u=sat(a.t/a.wind),coil=Math.sin(u*Math.PI);
   frame=u>.82?a.frame:f.id&&u>.18?3:0;
   const drive=ease(sat((u-.52)/.48));
   x+=f.face*(6*drive-(a.frame===2?10:7)*coil);
   angle=-.115*coil+.07*drive;y-=3*coil
 }
 else if(active){
   const progress=(a.t-a.wind)/a.recovery,recover=ease(sat((progress-.23)/.77));
   frame=progress>.76?0:a.frame;
   x+=f.face*(6+4*Math.sin(progress*Math.PI))*(1-recover);angle=.07*(1-recover);
   if(a.type==='低'&&f.id){angle=.1*(1-recover)}
   if(a.frame===4&&!f.y)y+=Math.sin(Math.PI*sat((a.t-a.wind)/a.recovery))*23;
   if(!(a.gear&&a.step)&&a.fx!=='purple'&&!a.antiAir&&!a.up&&!a.special&&!a.air&&!noGenericEffect.has(a.fx))accent(f,a)
 }else if(f.ice){frame=0;angle=-.045}
 else if(hit&&!f.guard){
   const recoil=sat(f.flash/.08);
   angle=-.04-.075*recoil;frame=f.dizzy||f.stun>.14?3:0;x-=5*f.face*recoil
 }
 else if(f.gaitMix&&!y)y+=gait(f).bob;
 else if(!y)y+=Math.sin(time*4+f.id)*1.2;

 if(f.guard||f.parry||f.safe||f===hero&&shield){
   ctx.strokeStyle=f.parry?white:blue;ctx.lineWidth=f.parry?5:2;
   ctx.beginPath();const bubble=f.safe||f===hero&&shield;ctx.ellipse(x+(bubble?0:f.face*31),-50-y,bubble?55:17,bubble?63:42,0,0,Math.PI*2);ctx.stroke()
 }
 if(a?.special){
  const pose=specialMotion(a);x=f.x+pose.x*f.face;y=f.y+pose.y;angle=pose.angle;
  if(a.fx==='mirror'&&wind&&a.t/a.wind>.6)ctx.globalAlpha=1-.76*ease(sat((a.t/a.wind-.6)/.4))
 }
 if(a?.gear&&a.step){
  const u=sat(a.t/a.wind),p=sat((a.t-a.wind)/a.recovery),load=Math.sin(Math.PI*sat(u/.83));
  const drive=ease(sat((u-.38)/.62))*(1-ease(sat((p-.12)/.88)));
  const weight=a.gear===7?1.3:a.gear===6?.78:1;
  x=f.x+f.face*(drive*(a.step===3?13:8)-load*7)*weight;
  angle=(-load*.13+drive*(a.type==='低'?.16:.075))*weight;
  y=f.y-load*4+(a.frame===2&&a.type!=='低'?drive*5:0)
 }
 if(a?.flow&&!a.fired){
  const link=1-ease(sat(a.t/a.wind));
  x+=f.face*link*6;angle+=link*(a.flow===2?-.08:.08)
 }
 if(a?.reversal){
  const p=sat(a.t/a.wind);
  ctx.save();ctx.globalAlpha=(1-sat((a.t-a.wind)/.18))*.88;
  for(let k=-2;k<=2;k++)ray(a.source,-a.originY-55+k*6,x+f.face*p*48,2,k?aqua:white);
  ctx.restore()
 }
 if(a?.extra){
  const drive=ease(sat(a.t/a.wind))*(1-ease(sat((a.t-a.wind)/a.recovery)));
  const high=a.route.branch.high;
  if(high)y+=drive*(a.extra===4?12:24);else y-=drive*8;
  angle=drive*(high?-.19:.23);
  ctx.save();ctx.translate(f.x,-f.y-(high?54:20));ctx.scale(f.face,high?1:.52);
  ctx.globalAlpha=drive;
  for(let i=0;i<3;i++)sweepArc(0,0,78+8*i,high?-1.3:-.76,drive*1.66,i===1?white:high?aqua:gold,5-i);
  ctx.restore()
 }
 if(a?.caught){
  const p=a.t-a.wind,kick=p>.365;
  const thrust=1-sat(Math.abs(p-(kick?.49:.25))/.112);
  frame=thrust>.24?(kick?2:1):p<.59?3:0;
  angle=(kick?-.12:.15)*thrust;x=f.x+f.face*11*thrust
 }
 if(a?.chainStep>1){
  const flow=Math.sin(Math.PI*sat(a.t/(a.wind+a.recovery)));
  angle+=(a.chainStep===3?.17:-.09)*flow;
  x+=f.face*flow*(a.chainStep===3?12:6)
 }
 if(a?.antiAir){
  const lift=ease(sat(a.t/a.wind))*(1-ease(sat((a.t-a.wind)/a.recovery)));
  angle=-.28*lift;y+=lift*6
 }
 if(f.evade){afterimage(f,id,size,x,y);frame=3}
 if(f.evade||f.pass){
   for(let i=0;i<3;i++){
    const d=(clock*4+i*.33)%1;
    ctx.globalAlpha=(1-d)*.68;ctx.fillStyle=white;
    ctx.fillRect(x-(f.evade?f.stepDir:f.face)*(28+43*d),-y-6-i*9, -(f.evade?f.stepDir:f.face)*16*d,2)
   }
   ctx.globalAlpha=1;angle=f.evade?.13*f.stepDir*f.face:.13;y+=Math.abs(Math.sin(clock*18))*3
 }
 if(f.safe||f.evade)ctx.globalAlpha=f.evade?.55:.82;
 const armed=f===hero&&weapon&&superMove?.f!==f&&!f.stun&&!f.evade;
 const walking=f.gaitMix&&!f.y&&!a&&!f.crouch&&!f.guard&&!f.parry&&!f.evade&&!f.stun&&!f.pass&&!f.warning&&!f.prep&&superMove?.f!==f;
 const usePose=f===hero&&superMove?.f!==f&&!f.guard&&(!f.crouch||a)&&!f.stun&&!f.parry&&(a||f.y>0);
 if(armed)drawEquipped(f,a,weapon);
 else if(walking)drawStride(f,id,size,x);
 else if(usePose){
  const key=actionPose(a);
  if(a?.frame===2&&a.step===3){
   const rise=ease(sat(a.t/a.wind))*(1-ease(sat((a.t-a.wind)/a.recovery)));
   y+=rise*24;x+=f.face*rise*6
  }
  if(key===5||a?.air||!a)angle=0;
  if(a?.step===2)angle-=.105*Math.sin(Math.PI*sat(a.t/(a.wind+a.recovery)));
  if(a?.step===3)angle+=.095*Math.sin(Math.PI*sat(a.t/(a.wind+a.recovery)));
  if(a?.up)angle=-.32*Math.sin(Math.PI*sat(a.t/(a.wind+a.recovery)));
  if(a?.fx==='heavyPunch')angle=active?.13*(1-sat((a.t-a.wind)/a.recovery)):-.16*Math.sin(Math.PI*a.t/a.wind);
  drawFighter(6,key,x,-y,f.face,size,angle)
 }else drawFighter(id,strong&&frame===4?1:frame,x,-y,f.face,size,angle,f.flash>0,f.ice>0);
 ctx.globalAlpha=1;
 if(f.id===4&&phase===1&&!f.evade&&superMove?.f!==f)playPiano(f,x,y);
 if(f.id&&superMove?.f!==f&&!f.stun&&!f.evade)rivalWeapon(f,x,y);
 if(a?.fx==='purple'&&!a.reflected&&superMove?.f!==f)drawPurple(a);
 if(f===hero&&!f.stun&&superMove?.f!==f&&!f.evade){
  if(a?.step&&a.frame===2)kickTrail(f,a,x,y);
  if(a?.up)upperArt(f,a,x,y);
  else if(a?.air)airAttack(f,a,x,y);
  else if(a?.special&&a.aim)directionalArt(f,a,x,y);
  else if(a?.special){
   if(!a.reflected)specialArt(f,a,x,y)
  }else if(a?.fixed){if(!a.reflected)drawThrow(f,a)}

 }
 if(f.ice){
   ctx.fillStyle='#defaff';
   for(let i=0;i<5;i++){
     const ix=round(x+(i%2?1:-1)*(35+i*2)),iy=round(-12-((time*35+23*i)%80));
     ctx.fillRect(ix-2,iy,5,1);ctx.fillRect(ix,iy-2,1,5)
   }
 }
 if(f.warning>0)telegraph(f,x,-size-(f.summoned?6:0));
 else if(f.id&&wind){
   const tx=clamp(x,68,span-68),ty=-size-16;
   label(a.name+' · '+a.type,tx,ty,14,'#fff2ce',4);
   if(!a.antiAir){ctx.fillStyle='#ff50388c';ctx.fillRect(x,-2,f.face*a.reach,3)}
 }else if(f.dizzy>0)label('✦  ✦  ✦',x,-size-7,15,gold);
 if(f===hero&&a?.fired&&a.name&&a.name!==weapons[a.gear][0])label(a.name,clamp(x,62,span-62),-Math.min(y+124,ground/unit*.69),14,gold)
}
function cutIn(s){
 const {f,t}=s,c=s.voidCast?'#9a92ff':f.id?hues[f.id]:weapons[s.gear][6];
 ctx.save();
 if(t<castTitle){
  ctx.fillStyle='#100921a8';ctx.fillRect(0,0,W,H);
  ctx.translate(W/2,H*.48);ctx.scale(unit,unit);ctx.transform(1,-.035,-.075,1,0,0);
  ctx.fillStyle=c;ctx.fillRect(-span/2-10,-53,span+20,106);ctx.fillStyle='#130e27';ctx.fillRect(-span/2-10,-50,span+20,100);
  for(let j=0;j<27;j++){
    ctx.fillStyle=j%2?c:white;ctx.globalAlpha=.12+j%3*.09;
    ctx.fillRect((j*59+t*630)%span-span/2,-48+(j*37)%94,24+j*2,1+j%2)
  }
  ctx.globalAlpha=1;
  if(s.voidCast)drawSeal(-144,13,2.45,ease(sat(t/.42)));
  else drawFighter(f.mirror?0:f.id===4&&phase>1?5:f.id,1,-171,45,1,90);
  if(s.gear)poseGear(s.gear,-137,-6,-.55,.8);
  label(s.name,20,-10,34,c,6);
  label((f.mirror?'另一个我':f.id?enemies[f.id-1][0]:weapons[s.gear][0])+'  ·  必杀技',20,26,16,white,4)
 }else{
  ctx.translate(0,ground);ctx.scale(unit,unit);
  if(!s.locked||s.voidCast){ctx.restore();return}
  if(s.count&&!s.snow)drawSuperImpact(s);
  if(f.id){ctx.translate(0,-s.zone.floor);superArt(s)}else finishArt(s);
 }
 ctx.restore()
}
function fightScene(){
 if(sequence?.kind==='aurora'){drawAurora(sequence.t);return}
 if(mirrorFight&&mode==='result'&&won){winterScene(5.8);return}
 ctx.save();worldCamera();
 if(!intro||phase!==2||intro<sceneDuration*.59){
  ctx.save();ctx.translate(0,ground);ctx.scale(unit,unit);drawDeck();ctx.restore()
 }
 if(superMove?.voidCast)drawCosmos(superMove);
 if(intro>0){ctx.restore();entrance();return}
 ctx.save();ctx.translate(0,ground);ctx.scale(unit,unit);
 const showFoe=f=>visibleOpponent(f)&&(!superMove?.voidCast||superMove.f===f||voidProgress(superMove)<.9);
 for(let f of squad)if(showFoe(f)&&!(superMove?.f===f&&f.id===3&&superMove.t>=castStart))shadow(f.x,-f.floor,51);
 shadow(hero.x,-hero.floor,Math.max(33,51-hero.y*.14));
 for(let f of squad)if(showFoe(f))drawAtFloor(f);
 if(sequence?.kind!=='slaps'&&sequence?.kind!=='tear')drawAtFloor(hero);
 for(const e of squad)if(e.hp&&e.attack?.antiAir&&superMove?.f!==e)drawAntiAir(e);
 drawReturns();if((!superMove||superMove.f===hero)&&(volleys.length||speech))drawVolleys();
 for(let s of effects){
   ctx.globalAlpha=Math.min(1,s.life*7);
   if(s.ghost!=null)pixelGhost(s);
   else if(s.kind)drawBurst(s);
   else if(s.str)label(s.str,clamp(s.x,39,span-39),-s.y,s.size,s.color);
   else{ctx.fillStyle=s.color;ctx.fillRect(round(s.x),round(-s.y),s.size,s.size)}
 }
 ctx.restore();
 if(superMove&&superMove.t>=castTitle)cutIn(superMove);
 ctx.restore();
 ctx.save();ctx.translate(0,ground);ctx.scale(unit,unit);
 if(combo>=2&&chain>0)label(combo+' 连击',W/unit*.17,-ground/unit*.66,20,gold,5);
 if(mode==='ko')label('K.O.',W/unit/2,-ground/unit*.59,52,gold,8);
 ctx.restore();
 if(sequence)drawSequence();else if(superMove&&superMove.t<castTitle)cutIn(superMove);
 guardButton.classList.toggle('cooling',hero.guardCD>0);
 const dashText=hero.dashCD?(Math.ceil(hero.dashCD*10)/10).toFixed(1)+'s':'闪避';
 if(dodgeLabel.textContent!==dashText)dodgeLabel.textContent=dashText;
 dodgeButton.classList.toggle('cooling',hero.dashCD>0);
 const jumpText=canDrop()?'下落':hero.y&&!hero.airSpent&&!hero.stun?'二段':'起跳';
 if(jumpLabel.textContent!==jumpText)jumpLabel.textContent=jumpText;
 const aim=aimInput();
 const counterReady=canRetaliate();
 const text=counterReady?'还击':hero.skillCD?hero.skillCD.toFixed(1)+'s':aim<0?'上击':aim>0?'下击':'特殊';
 if(skillLabel.textContent!==text)skillLabel.textContent=text;
 skillButton.classList.toggle('counterReady',counterReady&&hero.energy>=50);
 skillButton.classList.toggle('cooling',counterReady?hero.energy<50:hero.skillCD>0||hero.energy<specialCost);
 const step=hero.seq&&hero.chainTarget===nearest()&&!hero.y&&!aim&&!superMove?hero.seq+1:1;
 const branch=hero.finish?.branch||hero.attack?.route?.branch||(hero.finish?{high:hero.finish.pattern==='PPP'}:null);
 const p=branch&&!branch.high?'追拳':aim<0?'升龙':aim>0?'冰刺':['','拳打','二拳','三拳'][step];
 const k=branch?.high?'追踢':aim<0?'上挑':aim>0?'扫腿':['','脚踢','二踢','三踢'][step];
 if(punchLabel.textContent!==p)punchLabel.textContent=p;
 if(kickLabel.textContent!==k)kickLabel.textContent=k;
}
let last=0,stillFrame='';
function loop(now){
 const still=mode==='pause'||mode==='help'||mode==='result';
 const stamp=still?mode+W+'x'+H:'';
 if(still&&stillFrame===stamp){last=now;requestAnimationFrame(loop);return}
 stillFrame=stamp;
 const frameDt=clamp((now-last)*.001,0,.08);let dt=frameDt;last=now;
 let title=mode==='home'||mode==='help'&&!hero;
 if(mode==='play'||mode==='ko'||mode==='home')time+=dt;
 if(mode==='play'||mode==='ko'){
  while(dt>0){let step=Math.min(dt,1/90);update(step);dt-=step;if(mode==='result')break}
 }
 ctx.save();
 if(shake>0)shakeCamera();
 if(!title)trackSummit(frameDt);
 stageBackdrop(time,title);
 if(title)homeScene(time);else fightScene();
 ctx.restore();requestAnimationFrame(loop)
}
const orientationQuery=window.matchMedia?.('(orientation: portrait)');
orientationQuery?.addEventListener?.('change',()=>{clearControls();if(mode==='play')pause()});
window.addEventListener('resize',()=>{
 if(!hero)return;
 const old=span,oldLeft=camera.left,oldWidth=camera.width;
 geometry();
 if(wideSummit()){
  camera.width=clamp(oldWidth*span/old,W/unit,span);
  camera.left=clamp(oldLeft*span/old,0,span-camera.width)
 }
 for(let f of [hero,...squad]){f.x*=span/old;if(f.fall)f.fall.x*=span/old}
 for(const f of [hero,...squad])if(f.attack){f.attack.mark*=span/old;f.attack.source*=span/old;if(f.attack.pullFrom!=null)f.attack.pullFrom*=span/old;if(f.attack.origin!=null)f.attack.origin*=span/old;if(f.attack.destination!=null)f.attack.destination*=span/old;if(f.attack.lastX!=null)f.attack.lastX*=span/old;for(const point of [f.attack.ball,f.attack.note,f.attack.contact])if(point)point.x*=span/old}
 for(const a of volleys)a.x*=span/old;
 for(const f of squad)if(f.leap){f.leap.from*=span/old;f.leap.to*=span/old}
 for(const r of returns){r.x*=span/old;r.to*=span/old}
 if(castFrom&&intro&&phase>1){
  const ratio=phase===2?(W/unit)/castFrom.width:span/old;
  for(const field of ['x','h','left','width'])castFrom[field]*=ratio
 }
 if(superMove){
  superMove.zone.x*=span/old;
  if(superMove.voidCast){superMove.zone.radius=voidReach();superMove.edge=null}
  if(superMove.zone.fullWidth)superMove.zone.radius=span
  for(const key of ['startX','launch','hitX','impact'])if(superMove[key]!=null)superMove[key]*=span/old
 }
});
function loadArt(img,path){return new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=path})}
Promise.all([loadArt(room,"room.png"),loadArt(atlas,"fighters.png"),loadArt(muscle,"muscle.png"),loadArt(actionsImage,"poses.png")]).then(()=>{
 makeSprites();makeSprites(true);loadActions();weapons.forEach((_,i)=>gearIcons.push(icon(i)));ready=true;$('#trainOpen').disabled=false;play.disabled=false;play.querySelector('span').textContent='开始挑战';loop(performance.now())
}).catch(()=>{play.querySelector('span').textContent='重新加载';play.disabled=false;play.onclick=()=>location.reload()})
