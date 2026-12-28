ready=true;
const tick=n=>{for(let j=0;j<n;j++)update(1/120)};
const setup=(n=0,dist=75)=>{start(n);intro=0;hero.x=250;foe.x=250+dist;foe.delay=6;foe.cool=6};
for(const back of [false,true])for(const defender of [0,1])for(const action of ['guard','parry']){
 setup();const t=defender?foe:hero,f=defender?hero:foe;t.face=back?-t.face:t.face;
 if(action==='guard')t.guard=true;else t.parry=.16;
 const swing={fx:'jab',frame:1,dmg:10,type:'中',reach:110,dash:0};swing.wind=.25;if(action==='parry')t.counters=new Map([[swing,0]]);strike(f,t,swing);
 assert.equal(t.max-t.hp,back?10:action==='guard'?1:0);assert.equal(f.stun,(!back&&action==='parry')?.8:0)
}
for(const [side,i] of [[1,0],[-1,1]])for(const g of playerGear)for(const k of [0,1]){
 setup(1,side*76);weapon=g;hero.energy=30;if(k)press(1,'duck');press(2,'skill');tick(1);
 assert.equal(hero.attack.name,moveset[g][k][0]);assert.equal(hero.face,side);tick(85);
 assert(foe.hp<foe.max,'miss '+g+' '+k)
}
for(let n=0;n<4;n++)for(const action of ['idle','back','guard','jump','wrong']){
 setup(n,141);hero.x=span*.46;foe.x=hero.x+141;hero.face=action==='wrong'?-1:1;beginSuper(foe);
 if(action==='guard'||action==='wrong')press(1,'guard');
 if(action==='jump')press(2,'jump');
 if(action==='back'){while(!superMove.locked)tick(1);press(3,'left')}
 let count=0;while(superMove&&count++<600)tick(1);
 assert(!superMove);assert.equal(hero.hp===hero.max,action==='back'&&n<3,n+' '+action);
 if(action==='guard')assert(n===0?!hero.down&&hero.hp===hero.max-7:n===1?hero.frozen&&hero.hp===hero.max-16:!hero.down&&hero.hp>hero.max-15);
 if(action==='wrong')assert(n===1?hero.frozen:hero.down);
 const pos=foe.x;tick(1);assert(Math.abs(foe.x-pos)<4,'warp '+n)
}
setup(1,110);attack(foe,enemies[1][3][0],hero);foe.attack.t=foe.attack.wind-.05;press(2,'guard');release(2);tick(17);assert(!foe.stun&&returns.length===1);tick(75);assert.equal(foe.hp,foe.max-5);assert.equal(hero.hp,hero.max);
setup();foe.delay=0;foe.cool=1;hero.face=1;press(1,'guard');tick(2);assert(foe.x===325&&hero.face===1);
setup();press(1,'right');release(1);press(2,'right');tick(1);assert(!hero.evade);press(3,'dash');release(3);assert(hero.evade&&hero.dashCD>1.4);release(2);tick(39);assert(!hero.evade&&hero.dashCD>1);
setup();items=[true,true,true];useItem(0);useItem(1);hero.hp=30;useItem(2);assert(shield===5&&haste===10&&hero.hp===30+90);tick(120);assert(Math.abs(shield-4)<.01);
setup();press(2,'jump');tick(36);assert(hero.y>44&&hero.y<70);press(3,'kick');tick(1);assert(hero.attack.air);tick(27);assert(hero.y<2);
setup();foe.hp=0;resolve();tick(200);assert(won&&mode==='result'&&items[0]);assert.equal(weapon,gearStart);
console.log('Facing, 14 specials x both sides, supers, projectiles, no Zhao warp, dodge, items and jump PASS');
setup(0,75);weapon=3;hero.energy=30;useSkill(foe,0);tick(52);assert(foe.ice>0);tick(91);assert.equal(foe.ice,0);
setup(1,90);foe.cool=foe.delay=0;const oldRand=Math.random;Math.random=()=>0;ai(foe,1/120);Math.random=oldRand;assert(foe.prep>.2&&foe.parry===0);tick(31);assert(foe.parry>0);
for(const i of playerGear){
 setup(1,120);weapon=i;beginSuper(hero);superMove.plans.set(foe,'jump');while(superMove)tick(1);assert(foe.hp<foe.max&&foe.down);
}
for(let screen of [[640,360],[350,757],[710,320]]){
 [W,H]=screen;portraitMode=W<=H;scale=Math.min(W/500,H/360,1.24);
 for(let n=0;n<4;n++){
  weapon=playerGear[n+1];start(n);let steps=0;
  while(mode!=='result'&&steps++<46000){
   if(mode==='play'&&intro<=0){
    let t=nearest();
    if(superMove)held.set(5,'guard');
    else if(t){
     held.delete(5);
     dir=Math.abs(hero.x-t.x)>79?Math.sign(t.x-hero.x):0;
     let danger=squad.find(e=>e.hp&&e.attack&&!e.attack.fired&&e.attack.wind-e.attack.t<.15);
     if(danger&&!hero.parry){press(9,'guard');release(9)}
     else if(hero.energy===100&&!t.down&&!t.safe)queue={a:'ult',ttl:.2};
     else if(steps%15===0&&!t.down&&!t.safe&&!danger)queue={a:'kick',ttl:.2,duck:true};
    }
   }
   tick(1);assert(Number.isFinite(hero.x+hero.hp+foe.x+foe.hp))
  }
  console.log(W,n+1,mode,won,phase,round(clock));assert.equal(mode,'result');
 }
}

for(const kind of ['early','timed','behind']){
 setup(0,74);if(kind==='early')press(44,'guard');
 if(kind==='behind')hero.face=-1;
 attack(foe,enemies[0][3][0],hero);
 tick(26);if(kind==='behind')hero.face=-1;if(kind!=='early'){press(44,'guard');release(44)}
 tick(39);
 if(kind==='timed')assert(hero.hp===hero.max&&foe.stun>.65);
 if(kind==='early')assert(hero.hp===hero.max-1&&!foe.stun);
 if(kind==='behind')assert(hero.hp===hero.max-8&&!foe.stun)
}
console.log('One-button guard tests PASS')
for(const side of [-1,1])for(const cut of [true,false]){
 setup(2,side*125);hero.face=-side;const original=hero.x;
 beginSuper(foe);press(33,'guard');if(!cut)tick(110);
 press(34,side===1?'right':'left');tick(1);
 assert.equal(hero.face,side);release(34);assert.equal(hero.x,original);
 while(superMove&&!superMove.count)tick(1);assert(superMove.blocked.has(hero));
 press(35,side===1?'left':'right');tick(1);assert.equal(hero.face,side);
 while(superMove)tick(1);assert(!hero.down&&hero.hp>hero.max-15)
}
setup(0,-120);hero.face=1;beginSuper(foe);directionInput(-1);tick(5);assert.equal(hero.face,-1);
console.log('Super turn and guard PASS')
for(const hz of [30,60,90,120]){
 const frame=()=>{for(let left=1/hz;left>0;){const dt=Math.min(left,1/90);update(dt);left-=dt}}
 for(const side of [-1,1])for(const delay of [-.34,-.26,-.045,.032,.062]){
  setup(0,side*70);hero.face=side;attack(foe,enemies[0][3][0],hero);
  const duration=foe.attack.wind;
  let elapsed=0;
  while(elapsed+1e-7<duration+delay){frame();elapsed+=1/hz}
  press(103,'guard');release(103);for(let j=0;j<Math.ceil(hz*.38);j++)frame();
  if(delay<-.3||delay>0)assert(!foe.dizzy&&hero.hp<hero.max,[hz,side,delay,hero.hp]);
  else assert(hero.hp===hero.max&&foe.dizzy>0&&hero.energy===24,[hz,side,delay,hero.hp,foe.dizzy])
 }
}
setup(0);attack(foe,enemies[0][3][0],hero);foe.attack.t=foe.attack.wind-.015;attack(hero,['',1,5,99,.1,'中',6],foe);press(1,'guard');release(1);tick(12);assert(!hero.attack&&foe.dizzy&&hero.hp===hero.max);
setup(1,110);attack(foe,enemies[1][3][0],hero);foe.attack.t=foe.attack.wind-.01;press(1,'guard');release(1);tick(3);assert(!foe.stun&&returns.length===1&&hero.hp===hero.max);
setup(0);attack(foe,enemies[0][3][0],hero);foe.attack.t=foe.attack.wind-.008;tick(17);assert(hero.hp===hero.max-8);press(1,'guard');tick(8);assert(!foe.stun&&hero.hp===hero.max-8);
console.log('Timing / recovery / reflection / late tap PASS');
const beforeWins=honors.wins;
function winBoss(takeHit=false){
 setup(3);
 if(takeHit){loseHP(hero,3);hero.hp=hero.max}
 foe.hp=434;resolve();assert.equal(phase,2);foe.hp=80;resolve();assert.equal(phase,3);foe.hp=0;resolve();assert(mode==='play'&&reinforcements.every(f=>f.hp>0));for(const ally of reinforcements){ally.hp=0;resolve()}tick(180);assert(mode==='result'&&won)
}
winBoss(true);assert.equal(honors.wins,beforeWins);
winBoss();assert.equal(honors.wins,beforeWins+1);
winBoss(true);assert.equal(honors.wins,beforeWins+1);
setup(3);hero.face=1;hero.guard=true;strike(foe,hero,{fx:'jab',frame:1,dmg:10,type:'中',reach:110,dash:0});assert.equal(bossLoss,1);
console.log('Boss medal: no damage / healing / assist / retry / chip PASS')
for(const [n,hp] of [605,730,860,868].entries()){
 setup(n);assert.equal(hero.max,n===3?270:180);assert.equal(foe.max,hp);assert.equal(foe.hp,hp)
}
hero.hp=61;foe.hp=435;resolve();assert.equal(phase,1);foe.hp=434;resolve();assert.equal(phase,2);assert.equal(foe.hp,434);
assert.equal(hero.hp,61);hero.hp=22;foe.hp=218;resolve();assert.equal(phase,2);foe.hp=217;resolve();
assert.equal(phase,3);assert.equal(foe.hp,434);assert.equal(hero.hp,22);assert.deepEqual(reinforcements.map(e=>[e.id,e.hp]),[[1,170],[3,240],[2,205]]);assert.equal(hero.max,270);
console.log('Enemy health, phase thresholds and summon PASS')
for(const mobile of [true,false])for(const face of [-1,1])for(const form of [1,2,3])for(const corner of [true,false])for(const turn of [true,false]){
 W=mobile?390:720;H=mobile?844:360;scale=1;portraitMode=mobile;setup(3);
 if(form>1){foe.hp=434;resolve()}
 if(form>2){foe.hp=80;resolve()}
 intro=0;
 const lo=mobile?48:span*.187,hi=mobile?span-48:span*.735;
 hero.face=face;hero.x=corner?(face>0?lo:hi):(lo+hi)/2;foe.x=hero.x+face*90;
 const initial=foe.x;
 beginSuper(foe);assert.equal(superMove.name,form===1?'钢琴王子':'成都超人');press(12,'guard');
 tick(123);
 if(form!==1){assert.equal(Math.sign(hero.x-foe.x),face);if(turn)press(13,face===1?'left':'right')}
 while(superMove&&!superMove.count)tick(1);
 assert.equal(superMove.blocked.has(hero),form===1||turn);
 if(form!==1){
  while(superMove.count<3)tick(1);
  while(!superMove.returning)tick(1);
  assert.equal(foe.face,-face);
  if(turn){release(13);press(14,face===1?'right':'left')}
 }
 while(superMove)tick(1);
 assert.equal(hero.hp,hero.max-(turn||form===1?7:17));
 assert(foe.x>=lo-.001&&foe.x<=hi+.001);
 if(form===1)assert.equal(initial,foe.x);
 const finish=foe.x;tick(1);assert(Math.abs(foe.x-finish)<4)
}
console.log('Boss piano / rush from behind / turns / both corners / both layouts PASS')
for(const summoned of [true,false]){
 setup(summoned?3:0);
 if(summoned){foe.hp=434;resolve();foe.hp=80;resolve()}
 const z=summoned?reinforcements[0]:foe;
 hero.x=310;hero.face=1;z.x=455;z.delay=0;z.cool=2;
 if(!summoned){clock=4;ai(z,1/120);assert(z.attack?.fx==='counterBlink'&&z.x<hero.x&&z.attack.wind<=.4)}
 else{clock=4;z.nextLeap=0;groupReady=0;ai(z,1/120);assert(z.leap)}
}
console.log('Zhao blink and summoned leap PASS')
assert(!playerGear.includes(2)&&!moveList().includes('钢琴'));
inventory=[];drops=[];for(let n=0;n<150;n++)assert.notEqual(reward(),2);
assert.equal(inventory.length,6);
for(const id of [2,3]){
 setup(3,175);attack(foe,pianoMoves[id],hero);foe.attack.t=foe.attack.wind-.05;
 press(101,'guard');release(101);tick(10);assert(returns.length&&hero.hp===hero.max&&!foe.stun);
 tick(74);assert.equal(foe.hp,868-Math.round(Math.round(pianoMoves[id][2]*.9)/2))
}
setup(3);foe.hp=434;resolve();assert.equal(phase,2);tick(380);assert(intro>0&&clock===0);tick(65);assert.equal(intro,0);assert.equal(bossLoss,0);
console.log('Piano exclusivity, note reflection and transition clock PASS')
for(const delay of [3,34,45,69]){
 setup(0,140);press(1,'jump');tick(delay);assert(!hero.airSpent);release(1);
 press(2,'jump');release(2);tick(1);assert(hero.airSpent&&hero.vy>200);const speed=hero.vy;
 press(3,'jump');release(3);tick(1);assert(hero.vy<speed&&!queue);
 let maxY=hero.y;for(let n=0;n<135;n++){tick(1);maxY=Math.max(maxY,hero.y)}
 assert(hero.y===0&&maxY<146&&maxY>37);
 press(4,'jump');tick(2);assert(hero.y>0&&!hero.airSpent)
}
setup(0,180);press(3,'jump');tick(100);assert.equal(hero.y,0);release(3);
for(let action of ['kick','punch']){
 setup(0,100);press(1,'jump');release(1);tick(33);press(2,'jump');release(2);press(3,action);tick(1);
 assert(hero.airSpent&&hero.attack.air);tick(145);assert(!hero.y)
}
setup(3,150);beginSuper(foe);tick(90);press(1,'jump');release(1);tick(28);press(2,'jump');tick(2);assert(hero.airSpent);
console.log('Jump tap / second jump / no third / held / landing / air moves / ultimate PASS')
for(const [n,speed] of [258,264,270,276].entries()){
 setup(n,170);
 const x=foe.x;
 ai(foe,1/120);
 assert(Math.abs((x-foe.x)*120-speed)<.001)
}
setup(0,108);foe.delay=0;ai(foe,1/120);assert.equal(foe.attack.name,'回旋踢');
tick(84);assert.equal(hero.hp,hero.max-12);
setup(0,108);foe.delay=0;ai(foe,1/120);tick(58);press(40,'guard');release(40);tick(6);assert(foe.dizzy&&hero.hp===hero.max);
console.log('Pursuit speed and extended kick hit / timed defense PASS')
for(const n of [0,1,2,3])for(const side of [-1,1])for(const move of ['left','right']){
 setup(n,side*84);weapon=0;hero.energy=30;press(1,move);press(2,'skill');tick(1);
 assert.equal(hero.attack.fx,'heavyPunch');assert.equal(hero.face,side);tick(34);
 const heavyDamage=n===3?16:15;
 assert(!foe.down&&foe.hp===foe.max-heavyDamage&&foe.stagger===heavyDamage);release(1);release(2);
 tick(114);assert(!foe.safe&&!foe.down)
}
for(const defense of ['guard','parry','safe','armor']){
 setup(3,78);weapon=0;
 const hit={fx:'heavyPunch',dmg:14,reach:116,dash:32,frame:1,type:'中'};
 if(defense==='armor')foe.attack={wind:.5,t:.48};else foe[defense]=1;
 strike(hero,foe,hit);
 assert(!foe.down);
 assert.equal(foe.hp,868-(defense==='armor'?14:defense==='guard'?2:0));
}
setup(0);weapon=0;hero.energy=60;press(1,'punch');tick(3);press(2,'left');tick(1);assert.equal(hero.attack.fx,'jab');
setup(0);weapon=0;press(2,'left');press(1,'kick');tick(1);assert.equal(hero.attack.fx,'kick');
console.log('Heavy punch, both inputs, armor, guard, parry, wakeup PASS')

// Render the actual lethal frames, not just the HP changes.
{
 const calls=[];
 globalThis.ctx=element().getContext();
 globalThis.drawFighter=(...args)=>calls.push(args);
 for(const attacker of ['hero','enemy'])for(const lethalBeat of [1,3,6]){
  setup(0,100);weapon=0;
  const [caster,target]=attacker==='hero'?[hero,foe]:[foe,hero];
  target.hp=1+(caster===hero?arts[0][2].slice(0,lethalBeat-1).reduce((a,b)=>a+b,0):(lethalBeat-1)*3);
  beginSuper(caster);superMove.plans.set(target,'stay');
  while(superMove&&target.hp)tick(1);
  assert(superMove&&superMove.count===lethalBeat);
  while(superMove){
   assert.equal(target.hp,0);assert(visibleOpponent(target));
   calls.length=0;drawActor(target);assert.equal(calls.length,1);
   assert.equal(calls[0][0],target.id);
   if(superMove.count===6&&!superMove.voidCast)assert(target.fall||calls[0][6]===-1.45);
   else assert(!target.fall&&calls[0][6]!==-1.45);
   tick(1)
  }
  assert.equal(mode,'ko');assert(visibleOpponent(target))
 }
 setup(3);nextPhase(3);intro=0;const assist=reinforcements[0];assist.hp=1;weapon=0;
 assist.x=hero.x+46;beginSuper(hero);for(const t of squad)superMove.plans.set(t,'stay');
 while(!superMove.count)tick(1);
 assert(!assist.hp&&visibleOpponent(assist));
 while(superMove)tick(1);
 assert(!visibleOpponent(assist)&&foe.hp);
 beginSuper(hero);assert(!visibleOpponent(assist));
 console.log('Lethal finisher sprite, either side, first/middle/last beat and summon PASS')
}

W=760;H=360;scale=1;portraitMode=false;
function tap(a,id=98){press(id,a);release(id)}
for(const hz of [30,60,90,120]){
 const frame=()=>{let t=1/hz;while(t>1e-7){const s=Math.min(1/90,t);update(s);t-=s}};
 for(const pattern of ['ppp','kkk','pkp','kpk']){
  setup(0,64);weapon=0;hero.x=.4*span;foe.x=hero.x+64;
  for(let j=0;j<3;j++){
   tap(pattern[j]==='p'?'punch':'kick');frame();
   assert.equal(hero.attack.step,j+1);
   while(!hero.attack.fired)frame();
   assert.equal(!!foe.down,j===2&&pattern[0]!==pattern[1]);
   if(j<2)while(hero.attack)frame()
  }
  if(foe.pendingFall)for(let j=0;j<hz&&!foe.down;j++)frame();
  const x=foe.x;for(let i=0;i<Math.ceil(hz*.18);i++)frame();
  assert(foe.x>x&&foe.y>0&&foe.down>0);
  for(let i=0;i<Math.ceil(hz*1.1);i++)frame();
  assert(!foe.down&&foe.safe>0&&!foe.y)
 }
}
for(const g of playerGear)for(const energy of [29,30])for(const type of ['punch','kick']){
 setup(0);hero.energy=energy;weapon=g;press(80,'right');tap(type);tick(1);
 assert(!hero.attack.special);assert.equal(hero.energy,energy);
 setup(0);hero.energy=energy;weapon=g;tap('skill');tick(1);
 assert.equal(!!hero.attack?.special,energy===30);
 assert.equal(hero.energy,energy===30?0:29)
}
for(const n of [0,1,2,3]){
 setup(n);foe.cool=3;foe.delay=0;weapon=0;playerAttack(false,foe);
 const prior=Math.random;Math.random=()=>dodgeChance[n+1]-.001;
 ai(foe,1/120);Math.random=prior;assert(foe.evade>0&&foe.dashCD>0)
}
for(const side of [1,-1]){
 setup(0,side*75);hero.face=side;foe.face=-side;weapon=0;
 for(const state of ['attack','stun','evade','air']){
  hero.guardCD=hero.stun=hero.y=hero.evade=0;
  if(state==='attack')playerAttack(false,foe);
  if(state==='stun')hero.stun=.3;
  if(state==='evade')hero.evade=.12;
  if(state==='air')hero.y=20;
  press(67,'guard');assert(hero.guard&&!hero.attack&&!hero.evade);
  const hp=hero.hp;strike(foe,hero,{type:'中',reach:106,dash:0,frame:1,dmg:10});
  assert.equal(hero.hp,hp-1);release(67)
 }
}
setup(3,100);foe.delay=0;foe.cool=2;foe.energy=100;clock=999;foe.readyAt=990;
assert(chooseSuper(foe,100)&&foe.warning===.425);tick(50);assert(!superMove);tick(2);assert(superMove);
while(!superMove.count)tick(1);
press(80,'guard');while(superMove)tick(1);assert(hero.hp===hero.max-10&&!hero.down);
setup(0,85);weapon=0;attack(foe,enemies[0][3][1],hero);foe.attack.t=.54;
strike(hero,foe,{type:'中',reach:110,dash:0,frame:1,dmg:6});assert(!foe.attack&&foe.impactTime);
tick(70);assert.equal(hero.hp,hero.max);
for(const type of ['punch','kick']){
 for(const order of [0,1,2]){
  setup(0,76);weapon=0;
  if(order===2){tap(type);tick(3);tap('jump')}else{tap('jump');tick(order*3);tap(type)}
  tick(1);assert(hero.attack.up);tick(25);assert(foe.y>0&&foe.stun)
 }
}
setup(0,85);hero.x=span*.44;foe.x=span*.57;weapon=0;
tap('jump');tick(39);tap('jump');tick(93);
assert.equal(hero.floor,deckHeight);
foe.floor=foe.vy=foe.y=0;const hp=foe.hp;strike(hero,foe,{type:'中',reach:200,dash:0,frame:1,dmg:6});assert.equal(foe.hp,hp);
foe.delay=5;tick(155);assert.equal(foe.floor,deckHeight);
press(70,'duck');tap('jump');tick(64);release(70);assert(!hero.floor&&!hero.y);
setup(3);clock=86400;tick(1);assert.equal(mode,'play');
console.log('V8 combo, knockback, specials, dodge, guard, interruption, upper attacks, platforms, untimed PASS')
stickBase.getBoundingClientRect=()=>({x:0,y:0,width:100,height:100});
stick.setPointerCapture=()=>{};
for(const rotated of [false,true])for(const n of [0,3]){
 window.matchMedia=()=>({matches:rotated});
 setup(n);if(n===3)phase=2;
 hero.x=span*.42;foe.x=span*.74;hero.floor=deckHeight;
 const center={pointerId:700,clientX:50,clientY:50};
 const down={pointerId:700,clientX:rotated?23:50,clientY:rotated?50:77};
 stick.onpointerdown(center);stick.onpointermove(down);tick(3);
 assert(stickDown&&!dir&&canDrop()&&hero.crouch);
 tap('jump');stick.onpointerup(down);assert(!stickDown);tick(1);
 assert(!hero.floor&&hero.ignoreDeck&&hero.vy<0);tick(65);assert(!hero.floor&&!hero.y);
 stick.onpointerdown(down);tick(2);assert(hero.crouch);
 stick.onpointermove(center);tick(2);assert(!hero.crouch);
 stick.onpointermove(down);tick(2);assert(hero.crouch);
 stick.onpointercancel(down);tick(2);assert(!hero.crouch);
 stick.onpointerdown(down);tap('jump');tick(2);assert(hero.vy>0&&!hero.crouch);
 stick.onpointercancel(down);assert(!stickDown);
 hero.floor=deckHeight;hero.y=hero.vy=0;
 stick.onpointerdown(down);stick.onpointermove(center);tap('jump');tick(2);
 assert(hero.floor&&hero.vy>0);stick.onlostpointercapture(center)
}
console.log('V8.8 joystick crouch, release, cancel, drop, rotated controls, neutral and ground jumps PASS')

const antiSetup=(n,deck=true)=>{
 setup(Math.min(3,n),112);if(n===4)phase=2;
 hero.x=span*.42;foe.x=hero.x+112;foe.delay=0;
 if(deck)hero.floor=deckHeight;else tap('jump');
 tick(1);assert.equal(foe.attack?.fx,aerialCounters[n][4]);
 assert(foe.attack.fixed&&foe.attack.antiAir)
};
for(let n=0;n<5;n++){
 for(const deck of [true,false]){
  antiSetup(n,deck);tick(62);
  assert(hero.hp<hero.max&&hero.stun>0);
  assert(foe.antiAirAt>clock)
 }
 antiSetup(n);press(441,'left');tick(63);assert.equal(hero.hp,hero.max);release(441);
 antiSetup(n);press(441,'duck');tap('jump');release(441);tick(64);assert.equal(hero.hp,hero.max);
 antiSetup(n);tick(17);tap('guard');tick(37);assert(returns.length&&!foe.dizzy);
 tick(60);assert(foe.hp<foe.max&&hero.hp===hero.max&&!foe.dizzy);
 antiSetup(n);interruptHit(foe,1,.7);tick(65);assert.equal(hero.hp,hero.max);
 setup(Math.min(n,3));foe.delay=0;tick(1);assert(!foe.attack?.antiAir)
}
console.log('Anti-air: 5 moves / jump / deck / dodge / drop / reflect / interruption PASS')
for(const n of [1,2,3,4]){
 for(const exit of ['left','right','drop','double']){
  setup(Math.min(n,3));if(n===4)phase=2;
  hero.x=span*.46;foe.x=hero.x+126;
  if(exit==='drop')hero.floor=deckHeight;
  beginSuper(foe);while(!superMove.locked)tick(1);const center=superMove.zone.x;
  if(exit==='drop'){stickDown=true;tap('jump');stickDown=false}
  else if(exit==='double'){tap('jump');tick(26);tap('jump')}
  else press(502,exit);
  while(!superMove.count)tick(1);
  assert.equal(superMove.zone.x,center);
  if(n===2&&(exit==='drop'||exit==='double')||n>=3&&(exit==='left'||exit==='right')){
   assert(superMove.caught.has(hero));while(superMove)tick(1);
   assert(hero.hp<hero.max);continue
  }
  assert(!superMove.caught.has(hero),n+' '+exit);
  const escapedAt=hero.x;release(502);
  while(superMove)tick(1);
  assert.equal(hero.hp,hero.max);assert(!hero.down&&!hero.stun);
  assert.equal(hero.x,escapedAt)
 }
}
for(const g of playerGear){
 setup(3);nextPhase(3);intro=0;weapon=g;
 hero.x=span*.36;foe.x=hero.x+48;
 const [near,far,upper]=reinforcements;
 near.x=foe.x+70;far.x=foe.x+135;upper.x=foe.x;upper.floor=deckHeight;
 beginSuper(hero);for(const t of squad)superMove.plans.set(t,'stay');
 while(!superMove.count)tick(1);
 assert.deepEqual([...superMove.caught],[foe,near]);
 while(superMove)tick(1);
 assert(foe.hp<foe.max&&near.hp<near.max&&far.hp===far.max&&upper.hp===upper.max);
 setup(0,72);beginSuper(hero);superMove.plans.set(foe,'step');
 while(superMove)tick(1);assert.equal(foe.hp===foe.max,![3,4,5].includes(g));
 setup(0,72);beginSuper(hero);superMove.plans.set(foe,'dash');
 while(superMove)tick(1);assert.equal(foe.hp,foe.max)
}
console.log('Area supers: player and enemy escapes, locked center, multi-target, deck separation PASS')
for(const n of [0,3])for(const guard of ['early','late','never']){
 setup(n,160);
 if(n===3){nextPhase(3);intro=0}
 const z=n===3?reinforcements[0]:foe;
 if(n===3)z.x=hero.x-160; // Keep the summon within the unchanged void radius on the wider summit.
 hero.face=Math.sign(z.x-hero.x);
 if(guard==='early')press(777,'guard');
 assert(beginSuper(z));const s=superMove;
 assert(s.voidCast&&s.name==='无量空处'&&voidProgress(s)===0);
 while(superMove&&!s.count)tick(1);
 assert(s.caught.has(hero)&&voidProgress(s)===1);
 const x=hero.x,h=altitude(hero);
 if(guard==='late')press(777,'guard');
 press(778,z.x<hero.x?'left':'right');tap('jump');
 while(superMove){
  tick(1);assert.equal(s.blocked.has(hero),guard!=='never');
  assert.equal(hero.x,x);assert.equal(altitude(hero),h)
 }
 const damage=guard==='early'?(n===3?6:7):guard==='late'?(n===3?7:9):(n===3?16:23);
 assert.equal(hero.hp,hero.max-damage);
 assert(!!hero.down===(guard==='never')&&!voidProgress(s)&&level===n&&phase===(n?3:1))
}
setup(0,185);foe.delay=0;foe.energy=0;tick(1);
assert(foe.attack.name==='虚式·茈'&&!superMove);
const bolt=foe.attack;tick(45);const px=purpleX(bolt);tick(12);assert(purpleX(bolt)<px);
tick(5);tap('guard');tick(30);assert(returns.length&&hero.hp===hero.max);tick(83);assert.equal(foe.hp,foe.max-8);
setup(0,155);foe.delay=0;tick(106);assert.equal(hero.hp,hero.max-16);
console.log('Void: early / late guard, immobilization, return to dorm / summit, purple special and reflection PASS')
for(const guard of [true,false]){
 setup(1,155);beginSuper(foe);if(guard)press(31,'guard');
 const s=superMove;assert(s.name==='冰冰冰'&&s.travel<.64);
 while(!s.count)tick(1);
 assert(hero.frozen===2&&!hero.guard&&!s.blocked.has(hero)&&hero.hp===hero.max-16);
 const x=hero.x;foe.delay=10;press(32,'left');press(33,'guard');tap('jump');tap('punch');
 tick(50);foe.delay=10;tick(189);assert(hero.frozen>0&&!hero.guard&&hero.x===x&&!hero.attack);
 tick(1);assert(!hero.ice&&!hero.frozen);release(31);release(33);
 tick(2);assert(hero.x<x)
}
setup(1,145);hero.x=span*.45;beginSuper(foe);tick(106);tap('dash');assert(hero.evade>0);
while(superMove)tick(1);assert(!hero.frozen&&hero.hp===hero.max);
setup(1,145);attack(foe,enemies[1][3][2],hero);tick(148);assert.equal(hero.hp,hero.max-16);
console.log('Ice: two seconds, no block, thaw, dash and rotating orbs PASS')
for(const type of ['punch','kick'])for(const dy of [-1,1]){
 setup(0,82);weapon=0;hero.energy=100;window.matchMedia=()=>({matches:false});
 stick.onpointerdown({pointerId:15,clientX:50,clientY:50+dy*30});
 tap(type);stick.onpointerup({pointerId:15});tick(1);
 assert.equal(hero.attack.fx,dy<0?(type==='punch'?'upper':'upKick'):(type==='punch'?'frost':'low'));
 assert.equal(hero.energy,100)
}
for(const g of playerGear)for(const dirY of [-1,0,1]){
 setup(0,78);hero.x=span*.4;foe.x=hero.x+78;weapon=g;hero.energy=90;
 if(dirY<0)foe.floor=deckHeight;
 if(dirY>0)hero.floor=deckHeight;
 stick.onpointerdown({pointerId:15,clientX:50,clientY:50+dirY*30});
 tap('skill');stick.onpointerup({pointerId:15});tick(1);
 assert.equal(hero.attack.aim,dirY);assert.equal(hero.energy,60);assert.equal(hero.skillCD,1.5);
 tick(126);foe.delay=6;assert(foe.hp<foe.max,'direction '+dirY+' gear '+g);
 tap('skill');tick(1);assert(!hero.attack);
 tick(100);assert(!hero.skillCD);tap('skill');tick(1);assert(hero.attack?.special,JSON.stringify([g,dirY,hero.energy,hero.stun,hero.down,hero.frozen,hero.parry,mode,queue,hero.guard,hero.skillCD]))
}
console.log('Stick combinations, all 21 skill variants, platform reach, cost and cooldown PASS')
for(const side of [-1,1])for(const i of [0,1,2]){
 setup(1,side*145);hero.x=span*.43;foe.x=hero.x+side*145;
 attack(foe,enemies[1][3][i],hero);
 press(47,side>0?'right':'left');tick(38);release(47);tick(95);
 assert(hero.hp<hero.max,'orb lost crossing '+i+' '+side);
 setup(1,side*130);hero.x=span*.43;foe.x=hero.x+side*130;
 attack(foe,enemies[1][3][i],hero);hero.floor=deckHeight;tick(130);
 assert.equal(hero.hp,hero.max);
 setup(1,side*126);hero.x=span*.44;foe.x=hero.x+side*126;
 attack(foe,enemies[1][3][i],hero);press(48,side>0?'left':'right');tick(103);
 assert.equal(hero.hp,hero.max)
}
setup(1,120);attack(foe,enemies[1][3][0],hero);press(74,'duck');tick(90);assert.equal(hero.hp,hero.max);
setup(1,120);attack(foe,enemies[1][3][1],hero);tap('jump');tick(72);assert.equal(hero.hp,hero.max);
setup(1,140);weapon=0;tap('punch');tick(11);assert(hero.attack.fired&&foe.hp===foe.max);
foe.x=hero.x+67;tick(20);assert.equal(foe.hp,foe.max-7);
console.log('Jia: moving targets, both facings, deck, crouch, jump and single-contact melee PASS')
for(const g of playerGear.filter(Boolean))for(const action of ['punch','kick'])for(const side of [-1,1]){
 setup(1);weapon=g;hero.x=.442*span;foe.x=hero.x+side*70;
 for(let i=1;i<=3;i++){
  tap(action);tick(1);const a=hero.attack;
  assert(a&&a.step===i&&a.gear===g&&!a.special);
  assert.equal(a.name,weaponBasics[g][Number(action==='kick')][i-1]);
  const health=foe.hp;while(hero.attack)tick(1);
  if(i===3)for(let j=0;j<75&&!foe.down;j++)tick(1);
  assert.equal(health-foe.hp,a.dmg,[g,action,side,i]);assert.equal(!!foe.down,i===3)
 }
}
console.log('All six weapons: 36 distinct basic attacks in both directions PASS')
for(const [n,form,moves] of [[0,1,enemies[0][3]],[1,1,jiaMelee],[2,1,enemies[2][3].slice(0,2)],[3,1,[pianoMoves[0],pianoMoves[4]]],[3,2,enemies[3][3].slice(0,3)],[3,3,enemies[3][3].slice(0,3)]]){
 for(const m of moves){
  setup(n,68);phase=form;attack(foe,m,hero);
  let hits=0,lastHP=hero.hp;
  for(let j=0;j<420&&foe.attack;j++){
   tick(1);if(hero.hp<lastHP){hits++;lastHP=hero.hp}
  }
  assert.equal(hits,n===3?3:2,m[0]+' form '+form);
  setup(n,68);phase=form;attack(foe,m,hero);const wait=Math.ceil((m[4]-.19)*120);tick(wait);tap('guard');tick(91-wait);
  assert(!foe.attack&&foe.dizzy&&hero.hp===hero.max);
  setup(n,210);phase=form;attack(foe,m,hero);for(let j=0;j<145&&foe.attack;j++)tick(1);
  assert(!foe.attack&&hero.hp===hero.max)
 }
}
console.log('Two-hit rivals, three-hit boss, misses and parry interruption PASS')
for(const enemy of [false,true]){
 setup(1);const f=enemy?foe:hero;
 for(let i=0;i<4;i++)charge(f,7);assert.equal(f.energy,21);
 charge(f,120);assert.equal(f.energy,100);assert.equal(f.partialEnergy,0);
 beginSuper(f);const s=superMove;const t=s.focus;
 s.plans.set(t,'stay');s.t=castTitle;
 for(let i=1;i<=36;i++){
  t.x+=.5;tick(1);assert.equal(s.locked,i===36);
  assert.equal(s.zone.x,t.x)
 }
 const lockedX=s.zone.x;t.x+=30;tick(1);assert.equal(s.zone.x,lockedX);
 assert(castStart+s.travel<(enemy?1.8:1.5))
}
for(const g of playerGear){
 setup(1,70);weapon=g;tap('kick');tick(1);
 const a=hero.attack;assert(Math.abs(a.recovery-((g?weaponBasics[g][8]:.28)+.15)*(g?.9:1))<1e-6);
 while(!a.fired)tick(1);assert.equal(foe.stun,.17)
}
setup(1,70);weapon=0;tap('punch');tick(1);while(!hero.attack.fired)tick(1);assert.equal(foe.stun,.13)
console.log('300 ms lock on both sides, 75% charging, kick recovery and hitstun PASS')
for(const prefix of ['Digit','Numpad']){
 setup();items=[true,true,true];hero.hp=22;
 for(const i of [1,2,3]){
  const key={code:prefix+i,repeat:true,preventDefault:()=>{}};
  window.keydown(key);assert(items[i-1]);key.repeat=false;window.keydown(key);assert(!items[i-1])
 }
 assert.equal(shield,5);assert.equal(haste,10);assert.equal(hero.hp,22+90)
}
for(const g of playerGear)for(const frames of [0,10,25]){
 setup(1,64);weapon=g;hero.x=span*.41;foe.x=hero.x+64;
 tap('kick');tick(frames);tap('kick');tick(frames);tap('kick');
 const steps=new Set();
 for(let n=0;n<410&&!foe.down;n++){
  tick(1);if(hero.attack)steps.add(hero.attack.step)
 }
 assert.deepEqual([...steps],[1,2,3]);assert(foe.down&&foe.fall&&foe.fall.distance===57)
}
setup(1,200);weapon=0;tap('kick');tap('kick');tap('kick');tick(90);assert(!queue&&!hero.attack&&foe.hp===foe.max);
setup(1,70);tap('kick');tap('kick');tap('kick');tick(7);interruptHit(hero,-1,.3);tick(90);assert(!hero.attack&&foe.hp===foe.max);
setup(3);hero.hp=32;foe.hp=429;resolve();assert(phase===2&&foe.hp===429&&hero.hp===32);
foe.hp=204;resolve();assert(phase===3&&foe.hp===434&&hero.hp===32);
for(const form of [1,2,3]){
 setup(3);phase=form;beginSuper(foe);const s=superMove;
 hero.x=0;assert(insideSuperZone(s,hero));hero.x=span;assert(insideSuperZone(s,hero))
}
console.log('V8.5: quick triple kicks, drop on miss or stun, 868 / 434 / 217 / 434, piano range, Digit and Numpad PASS')
for(const summoned of [false,true])for(const side of [-1,1]){
 setup(2);hero.x=span*.46;foe.x=hero.x+side*173;foe.summoned=summoned;
 items=[true,true,true];attack(foe,enemies[2][3][3],hero);
 const a=foe.attack;tick(65);assert(isHooked()&&a.follow===0);
 press(91,'guard');press(92,'left');tap('dash');tap('jump');tap('punch');useItem(0);useItem(2);
 assert(!shield&&items[0]&&items[2]&&!hero.guard&&!hero.evade&&!hero.attack&&!queue);
 tick(36);assert(a.follow===1&&isHooked()&&!hero.guard);assert(Math.abs(foe.x-hero.x)<61);
 tick(43);assert(a.follow===2&&!isHooked());assert.equal(hero.hp,hero.max-6-(summoned?12:16));
 release(91);release(92);tick(24);assert(!hero.stun)
}
for(const defense of ['parry','guard','out']){
 setup(2,158);
 if(defense==='guard')press(81,'guard');
 attack(foe,enemies[2][3][3],hero);
 if(defense==='parry'){tick(32);tap('guard')}
 if(defense==='out')hero.x=span*.2,foe.x=span*.72;
 tick(defense==='parry'?75:150);assert(!isHooked()&&hero.hp===hero.max-(defense==='guard'?1:0));
 if(defense==='parry')assert(foe.dizzy)
}
setup(2);beginSuper(foe);
for(const h of [-119,0,78,119,195,10000]){
 superMove.zone.floor=h<0?119:0;hero.y=Math.max(0,h);
 for(const side of [-1,1]){
  hero.x=superMove.zone.x+side*108;assert(insideSuperZone(superMove,hero));
  hero.x=superMove.zone.x+side*109;assert(!insideSuperZone(superMove,hero))
 }
}
console.log('V8.6: Ma hook, two forced hits, pre-contact defenses and full-height X limits PASS')
for(const side of [-1,1])for(const action of ['escape','guard','shield','idle','toward']){
 setup(0);hero.x=span*.46;foe.x=hero.x+side*(action==='escape'?182:141);
 if(action==='shield')shield=5;
 if(action==='guard'){hero.face=side;press(900,'guard')}
 beginSuper(foe);const s=superMove;
 while(!s.locked)tick(1);
 assert.equal(s.zone.x,foe.x);assert.equal(s.travel,.46);
 if(action==='escape'||action==='toward')press(901,(action==='escape'?side:-side)===1?'left':'right');
 let previous=0;
 while(!s.escaped&&!s.caught.has(hero)&&s.t<castStart+.49){
  tick(1);assert.equal(s.zone.x,foe.x);assert(voidRadius(s)>=previous-.1);previous=voidRadius(s)
 }
 if(action==='escape')assert(s.escaped&&Math.abs(hero.x-foe.x)>s.zone.radius);
 else{
  assert(s.caught.has(hero)&&!s.count&&insideSuperZone(s,hero));
  const hitX=hero.x;tap('dash');press(902,'right');tick(10);assert.equal(hero.x,hitX)
 }
 while(superMove)tick(1);
 assert.equal(hero.hp,hero.max-(action==='escape'?0:action==='guard'?7:23));
 assert.equal(voidRadius(s),0)
}
setup(0);foe.floor=deckHeight;foe.x=span*.42;beginSuper(foe);
{
 const s=superMove;s.t=castStart+s.travel/2;
 const r=voidRadius(s);assert(Math.abs(r-s.zone.radius/2)<1e-6);
 hero.floor=foe.floor;hero.x=foe.x+r-.1;assert(insideSuperZone(s,hero));
 hero.y=20;assert(!insideSuperZone(s,hero));
 hero.x=foe.x;hero.y=r+1;assert(!insideSuperZone(s,hero));
 const arcs=[];globalThis.ctx=new Proxy({createRadialGradient:()=>({addColorStop:()=>{}}),arc:(...args)=>arcs.push(args)},{get:(o,key)=>o[key]||(()=>{})});
 globalThis.ground=300;drawCosmos(s);
 assert.equal(arcs[0][0],0);assert.equal(arcs[0][2],r*unit);
 assert(arcs.some(([x,y,rad])=>x===foe.x*unit&&y===ground-(deckHeight+55)*unit&&rad===r*unit))
}
setup(0);hero.x=span*.46;foe.x=hero.x+105;beginSuper(foe);
while(superMove.t<castTitle)tick(1);press(910,'left');tap('dash');assert(hero.evade&&hero.dashCD===3);
while(superMove)tick(1);assert.equal(hero.hp,hero.max);
setup(0);tap('dash');assert.equal(hero.dashCD,3);tick(359);tap('dash');assert(!hero.evade);
tick(1);assert.equal(hero.dashCD,0);tap('dash');assert(hero.evade);
console.log('V8.7: caster-centered expanding circle, live collision, escape, shield, dash and exact 3 s cooldown PASS')
for(const n of [0,1,2,3]){
 for(const a of ['punch','kick','skill']){
  setup(n,68);weapon=0;hero.energy=65;foe.energy=100;
  beginSuper(foe);tick(70);tap(a);tick(36);
  assert(superMove&&foe.hp<foe.max&&!foe.stun&&!foe.down,'enemy armor '+n+' '+a);
  assert(foe.energy<100&&!hero.down&&!hero.frozen)
 }
 setup(n,72);foe.delay=0;hero.energy=100;weapon=0;
 const old=Math.random;Math.random=()=>superDodgeChance[n+1]+.05;
 beginSuper(hero);Math.random=old;
 assert.equal(superMove.plans.get(foe),'attack');
 tick(150);assert(superMove&&hero.hp<hero.max&&foe.hp===foe.max&&hero.energy===0);
 for(const shouldDodge of [true,false]){
  setup(n,73);hero.x=span*.38;foe.x=hero.x+73;
  Math.random=()=>superDodgeChance[n+1]+(shouldDodge?-.001:.001);beginSuper(hero);Math.random=old;
  const s=superMove;assert.equal(s.plans.get(foe)==='dash',shouldDodge);
  tick(119);assert.equal(foe.evade>0,shouldDodge);
  while(superMove)tick(1);
  assert.equal(foe.hp===foe.max,shouldDodge,'dodge '+n)
 }
 setup(n,70);foe.dashCD=1;Math.random=()=>0;beginSuper(hero);Math.random=old;
 assert.notEqual(superMove.plans.get(foe),'dash')
}
setup(0,180);weapon=0;beginSuper(foe);tick(70);tap('punch');tick(48);assert(superMove&&foe.hp===foe.max);
while(superMove)tick(1);assert(hero.hp===hero.max-23);
setup(1,110);weapon=0;attack(foe,enemies[1][3][0],hero);beginSuper(hero);tick(140);
assert(!superMove&&hero.hp===hero.max-10&&foe.hp===foe.max&&hero.energy===70);
setup(3);nextPhase(3);intro=0;weapon=0;
hero.x=span*.39;foe.x=hero.x+68;const outside=reinforcements[0];outside.x=hero.x-85;reinforcements[1].x=foe.x+95;
beginSuper(hero);for(const t of squad)superMove.plans.set(t,'stay');
while(!superMove.count)tick(1);
assert(superMove.caught.has(foe)&&!superMove.caught.has(outside));
const firstHP=foe.hp;attack(outside,enemies[0][3][0],hero);outside.attack.t=.47;tick(3);
assert(superMove&&hero.hp===hero.max-7);tick(28);assert(foe.hp<firstHP);
console.log('V8.9: enemy armor and player special-only interruption, projectile, miss, late interrupt, dodge thresholds and cooldown PASS')

// Exact window, no impact grace and a single critical after a clean defense.
for(const remain of [.301,.3,.299,.008]){
 setup(0,68);weapon=0;attack(foe,enemies[0][3][0],hero);
 foe.attack.t=foe.attack.wind-remain;
 tap('guard');tick(41);
 if(remain>.3){assert(hero.hp<hero.max&&!hero.critical&&!foe.dizzy);continue}
 assert(hero.hp===hero.max&&hero.critical&&foe.dizzy>0&&foe.dizzy<=.8);
 const blow={frame:1,fx:'jab',type:'中',reach:150,dash:0,dmg:8};
 foe.guard=true;strike(hero,foe,blow);assert(hero.critical);
 foe.guard=false;const hp=foe.hp;strike(hero,foe,blow);assert(!hero.critical&&hp-foe.hp===12);
 strike(hero,foe,blow);assert.equal(hp-foe.hp,20)
}
setup();tap('guard');tick(29);tap('guard');assert(!hero.guard&&!has('guard'));tick(1);press(914,'guard');assert(hero.guard);release(914);
console.log('V8.9: 300ms parry boundary, 800ms stagger, single critical, guard recovery PASS')
for(const i of [0,1,2,3]){
 setup(i,67);weapon=0;foe.cool=0;
 const swing=()=>({frame:1,fx:'jab',type:'中',reach:105,dash:0,dmg:7});
 const rand=Math.random;
 try{
  Math.random=()=>0;strike(hero,foe,swing());assert.equal(foe.max-foe.hp,7);
  strike(hero,foe,swing());assert(foe.counterCD&&hero.dizzy&&foe.attack?.name==='防反追拳');
  assert.equal(foe.max-foe.hp,7);tick(40);assert(hero.hp<hero.max&&!foe.critical)
 }finally{Math.random=rand}
}
for(const [id,total] of [[0,55],[1,56],[3,55],[4,59],[5,57],[6,59],[7,62]]){
 setup(0,78);weapon=id;beginSuper(hero);superMove.plans.set(foe,'stay');
 while(superMove)tick(1);
 assert.equal(foe.max-foe.hp,Math.round(total*1.1),'ultimate '+id)
}
console.log('V8.9: four ripostes and seven increased ultimate damage totals PASS')
for(const id of playerGear)for(const high of [true,false])for(const delayed of [false,true])for(const side of [-1,1]){
 setup(0);weapon=id;hero.x=span*.46;foe.x=hero.x+side*67;
 const first=high?'punch':'kick',last=high?'kick':'punch';
 tap(first);tap(first);tap(first);
 if(delayed){for(let j=0;j<310&&!hero.finish;j++)tick(1);assert(hero.finish);tick(18)}
 tap(last);tap(last);
 for(let j=0;j<480&&record<5;j++){
  tick(1);if(record<5)assert(!foe.down&&!foe.fall,'early knockdown at '+record)
 }
 assert.equal(record,5,JSON.stringify([id,high,delayed,side,record,hero.attack?.name,hero.finish?.next]));
 assert(foe.down&&foe.fall&&foe.fall.distance===74)
}
console.log('V8.9: both five-hit routes, all gear, buffered and delayed, both directions PASS')
for(const side of [-1,1]){
 setup(3);nextPhase(3);intro=0;weapon=3;
 hero.x=span*.46;foe.x=hero.x+side*110;
 for(const e of squad){e.delay=e.cool=8;if(e!==foe)e.x=hero.x-side*100}
 const other=reinforcements[0];other.x=hero.x+side*180;
 hero.energy=100;useSkill(foe,0);const shot=hero.attack;
 tick(13);foe.x=hero.x-side*70;tick(40);
 assert(shot.victim===other&&other.hp===other.max-13&&foe.hp===foe.max/2);
 assert(other.ice>0&&other.ice<=.4);tick(60);assert(!other.ice);
 setup(0);weapon=3;hero.energy=100;hero.x=span*.45;foe.x=hero.x+side*115;useSkill(foe,0);
 const miss=hero.attack;foe.x=hero.x-side*100;
 tick(84);assert(!miss.victim&&miss.distance===292)
}
console.log('V8.9: forward bottle flight, first contact, miss, thaw and both directions PASS')
for(const high of [true,false])for(const rotated of [false,true]){
 setup(0,68);weapon=3;window.matchMedia=()=>({matches:rotated});
 const first=high?'punch':'kick',last=high?'kick':'punch';
 tap(first);tick(2);tap(first);tick(1);tap(first);
 const delta=high?-31:31;
 const stickEvent={pointerId:811,clientX:50-(rotated?delta:0),clientY:50+(rotated?0:delta)};
 stick.onpointerdown(stickEvent);tap(last);stick.onpointerup(stickEvent);
 for(let j=0;j<340&&hero.attack?.extra!==4;j++)tick(1);
 assert.equal(hero.attack?.extra,4);tap(last);tick(84);assert.equal(record,5);
 setup(0,64);weapon=3;tap(first);tap(first);tap(first);
 stick.onpointerdown(stickEvent);tap(last);tap(last);stick.onpointerup(stickEvent);
 tick(2);interruptHit(hero,-1,.18);tick(330);assert(!record&&!hero.finish&&!hero.attack)
}
window.matchMedia=()=>({matches:false});
for(const k of ['kick','punch']){
 setup(0);weapon=3;hero.energy=100;tap(k);tick(1);
 assert(!hero.attack.fixed&&!hero.attack.bottle&&hero.energy===100)
}
setup(3,72);weapon=3;hero.energy=100;foe.hp=435;beginSuper(foe);tick(68);tap('skill');tick(34);
assert(superMove&&phase===1&&foe.hp<=434&&!foe.ice&&!foe.stun);
while(superMove)tick(1);assert.equal(phase,2);
console.log('V8.9: touch routes, cancellation, no basic throws and armored phase boundary PASS')

// V9.0: exact refunds, channel armor, ice and guard timing.
for(const ordinary of [true,false]){
 setup(0,70);weapon=0;hero.energy=100;beginSuper(hero);
 const s=superMove;s.plans.set(foe,'stay');s.t=castTitle;
 const hit={name:'测试',type:'中',frame:1,reach:155,dash:0,dmg:9,fx:ordinary?'chain':'laser'};
 strike(foe,hero,hit);
 assert.equal(hero.hp,hero.max-9);
 if(ordinary){assert.equal(superMove,s);while(superMove)tick(1);assert.equal(hero.energy,0)}
 else{assert(!superMove&&hero.energy===70);breakCast(s);assert.equal(hero.energy,70)}
}
for(const later of [false,true]){
 setup(1,70);weapon=0;foe.delay=0;
 if(!later)foe.ice=.35;
 const random=Math.random;Math.random=()=>0;
 beginSuper(hero);Math.random=random;
 if(later){assert.equal(superMove.plans.get(foe),'dash');foe.ice=.3}
 else assert.equal(superMove.plans.get(foe),'stay');
 const x=foe.x;while(!superMove.count)tick(1);
 assert(!foe.evade&&foe.x===x&&superMove.caught.has(foe))
}
setup();tap('guard');tick(23);press(1,'guard');tick(6);assert(!hero.guard);tick(1);assert(hero.guard&&!hero.parry);
strike(foe,hero,{fx:'jab',type:'中',frame:1,reach:110,dash:0,dmg:10});assert.equal(hero.energy,6);
console.log('V9: ordinary armor, 70% single refund, frozen dash prevention and guard buffer PASS')
for(const energy of [49,50,94])for(const side of [-1,1]){
 setup(0);weapon=0;hero.x=span*.46;foe.x=hero.x+side*184;hero.skillCD=1.2;
 strike(foe,hero,{name:'远击',fx:'purple',fixed:true,mark:hero.x,dmg:7,type:'中',frame:1,dash:0,reach:250});
 hero.energy=energy;assert(canRetaliate());tap('skill');
 if(energy===49){assert(hero.stun&&!hero.attack&&hero.energy===49);continue}
 assert(hero.attack?.reversal&&hero.energy===energy-50&&!hero.stun);
 tap('kick');tap('punch');tick(210);
 assert(foe.down||foe.safe);assert.equal(record,3)
}
setup(3);nextPhase(3);intro=0;weapon=0;const source=reinforcements[1];
 source.x=hero.x-155;foe.x=hero.x+60;
 strike(source,hero,{fx:'laser',reach:900,dmg:6,dash:0,type:'中',frame:1});
 hero.energy=50;tap('skill');assert.equal(hero.attack?.target,source);
console.log('V9: 50-energy retaliation, exact attacker and two buffered follow-ups PASS')
setup(3);foe.hp=652;resolve();assert(!reinforcements.length);
foe.hp=651;resolve();assert.equal(speech.line,'赵逢奥老师，我还记得你');assert.equal(reinforcements[0].id,1);
reinforcements[0].hp=0;resolve();foe.hp=434;resolve();
assert.equal(stageText,'愤怒的哈基米');assert.deepEqual(reinforcements.map(e=>e.hp),[0,240]);
reinforcements[1].hp=99;foe.hp=217;resolve();assert.equal(stageText,'冰冰冰冰冰');
assert.deepEqual(reinforcements.map(e=>e.hp),[0,99,205]);assert.equal(foe.hp,434);resolve();assert.equal(squad.length,4);
for(const side of [-1,1])for(const id of [1,2,3]){
 setup(3);nextPhase(3);intro=0;hero.face=side;
 const ally=squad.find(e=>e.id===id);ally.delay=groupReady=ally.nextLeap=0;
 for(let i=0;i<60&&!ally.attack;i++)ai(ally,1/120);
 assert(ally.attack?.fx==='ambush'&&Math.sign(hero.x-ally.x)===side)
}
console.log('V9: three threshold summons, retained injuries, no revivals, behind-player leaps PASS')
setup(1,170);foe.delay=0;clock=2;
assert(enemyTechnique(foe,170));tick(33);assert.equal(volleys.length,3);
assert.equal(new Set(volleys.map(a=>a.w)).size,3);assert(volleys.every(a=>a.vx<0));
tick(98);assert(hero.hp<hero.max);
setup(2,100);clock=10;foe.delay=0;foe.rainAt=15;enemyTechnique(foe,100);
assert.equal(foe.prism,2);assert.equal(volleys.length,0);
const hp0=foe.hp;loseHP(foe,7);assert.equal(foe.hp,hp0-7);assert.equal(hero.hp,hero.max-7);
for(let i=0;i<240;i++)tickFighter(foe,1/120);
assert.equal(foe.prism,0);loseHP(foe,10);assert.equal(hero.hp,hero.max-7);
hero.x=span*.46;foe.x=hero.x+100;const h0=hero.hp;
rainText(foe);assert.equal(volleys.length,11);for(let i=0;i<120;i++)updateVolleys(1/120);
assert(hero.hp<h0);
setup(2,72);weapon=0;foe.prism=2;beginSuper(hero);superMove.plans.set(foe,'stay');
tick(165);assert(!superMove&&hero.energy===70&&hero.hp<hero.max);
console.log('V9: three key blocks, rain, timed reflection including a player ultimate PASS')

merit={clears:0,owned:false,spent:false};writeMerit();
weapon=0;setup(0);foe.hp=0;resolve();tick(200);assert.equal(merit.clears,0);
winBoss(true);winBoss(true);assert.equal(merit.clears,2);assert(!merit.owned);
winBoss(true);assert.equal(merit.clears,3);assert(merit.owned);awardBoss();assert.equal(merit.clears,3);
merit.owned=false;readMerit();assert(merit.owned);
for(let i=0;i<100;i++)assert.notEqual(reward(),exam);
console.log('V9: boss clears, third-win unlock, persistent ownership, no random exam drop PASS');
for(const aim of [-1,0,1]){
 setup(2,74);weapon=exam;hero.energy=30;foe.prism=2;
 if(aim<0)foe.floor=deckHeight;if(aim>0)hero.floor=deckHeight;
 useSkill(foe,aim);tick(24);assert(sequence?.kind==='slaps');assert.equal(hero.energy,2);
 const seen=new Set();
 for(let i=0;i<400&&sequence;i++){
  seen.add(sequence.hit);loseHP(hero,100);press(130,'guard');tick(1)
 }
 assert.deepEqual([...seen],[1,2,3,4,5,6]);assert.equal(foe.max-foe.hp,42);
 assert.equal(hero.hp,hero.max);assert.equal(combo,6);assert(foe.down)
}
setup(0,70);weapon=exam;hero.energy=30;foe.hp=1;useSkill(foe,0);tick(50);
assert(foe.hp===0&&mode==='play'&&visibleOpponent(foe));tick(290);assert(mode==='ko'&&won&&combo===6);
setup(0,283);hero.energy=30;useSkill(foe,0);tick(60);assert(!sequence&&foe.hp===foe.max);
setup(0,70);hero.energy=30;foe.brace=5;foe.guard=true;useSkill(foe,0);tick(50);assert(!sequence);
console.log('V9: six forced slaps, all directions, immunity, lethal hit, guard and miss PASS');
setup(0);weapon=exam;hero.energy=100;tap('ult');tick(1);assert(sequence?.kind==='tear');tick(112);
assert(!weapon&&!merit.owned&&merit.spent);readMerit();assert(merit.spent&&!merit.owned);tick(300);
assert(mirrorFight&&level===3&&phase===3&&foe.mirror&&!sequence&&!weapon);
assert(foe.hp===enemies[3][1]&&squad.length===1&&reinforcements.length===0);
foe.hp=100;resolve();assert(foe.hp===100&&squad.length===1&&!intro);
hero.hp=0;resolve();tick(160);assert(!won&&mode==='result'&&!weapon);
startMirror();tick(180);assert(foe.mirror&&foe.hp===868&&weapon===0);
foe.hp=0;resolve();tick(150);assert(won&&sequence.kind==='aurora');
tick(1100);assert(sequence.t>9&&mode==='ko');tick(500);assert(mode==='result'&&!sequence);
assert(merit.clears===3&&!merit.owned);
setup(0);loseHP(hero,1);hero.hp=hero.max;winBoss();assert(!merit.owned&&merit.clears===4);
setup(0);winBoss();assert(merit.owned&&merit.clears===5&&!merit.spent);
console.log('V9: irreversible tear, mirror retry, aurora, black screen and flawless recovery PASS');
for(const side of [1,-1]){
 setup(0);hero.face=side;hero.x=edgeX(side===1?0:span);foe.x=hero.x+side*100;
 blinkCounter(foe);assert.equal(Math.sign(hero.x-foe.x),side);
 assert(foe.assemble>0&&effects.some(p=>p.ghost===1));tick(46);
 assert(hero.hp<hero.max&&!foe.assemble&&foe.attack.fired);
 for(const action of ['punch','kick']){
  setup(0,73*side);weapon=exam;tap(action);tap(action);tap(action);
  const names=new Set();
  for(let j=0;j<410&&!foe.down;j++){tick(1);if(hero.attack)names.add(hero.attack.name)}
  assert(foe.down);assert.equal(names.size,3)
 }
}
setup(0,120);beginSuper(foe);superMove.t=castStart+.01;
hero.x=foe.x-91;assert(!sweptVoid(superMove,hero));hero.x=foe.x+91;assert(sweptVoid(superMove,hero));
console.log('V9: corner teleport and pixels, three paper punches and kicks, swept void contact PASS');

for(const [n,rate] of [.03,.04,.05,.06].entries()){
 const saved=Math.random;
 try{
  setup(n,66);foe.cool=0;foe.pressure=1;
  Math.random=()=>rate-.0001;assert(canRiposte(foe,{}));
  Math.random=()=>rate;assert(!canRiposte(foe,{}));
  for(const offset of [.1399,.1401]){
   setup(n,66);foe.delay=0;weapon=0;
   Math.random=()=>superDodgeChance[n+1]+offset;beginSuper(hero);
   assert.equal(superMove.plans.get(foe),offset<.14?'attack':'stay')
  }
 }finally{Math.random=saved}
}
startMirror();assert(hero.hp===180&&hero.max===180&&foe.max===868);
setup(3);hero.hp=117;items[2]=true;useItem(2);assert.equal(hero.hp,252);
for(const side of [1,-1]){
 setup(0,side*92);hero.face=-side;press(101,'guard');beginSuper(foe);
 while(superMove)tick(1);assert(hero.hp===hero.max-23&&hero.down);
 setup(0,side*92);hero.face=side;hero.hp=6;press(101,'guard');beginSuper(foe);
 while(superMove)tick(1);assert(hero.hp===0&&mode==='ko'&&hero.down)
}
console.log('V9.1: counter thresholds, mirror HP, healing cap, rear and lethal void hits PASS')
for(const who of ['hero','enemy','boss']){
 setup(who==='boss'?3:0,68);
 const t=who==='hero'?hero:foe,f=t===hero?foe:hero,limit=who==='boss'?76:t===hero?60:54;
 const hit=dmg=>strike(f,t,{fx:'jab',frame:1,type:'中',dmg,reach:150,dash:0});
 hit(limit-1);assert(!t.down&&t.stagger===limit-1);
 hit(1);assert(t.down&&t.fall);
 while(t.down)tickFighter(t,1/120);
 const frames=t===hero?90:60;
 assert.equal(t.safe,frames/120);
 for(let i=1;i<frames;i++)tickFighter(t,1/120);
 assert(t.safe>0);tickFighter(t,1/120);assert.equal(t.safe,0);
 hit(7);assert.equal(t.stagger,7);for(let i=0;i<252;i++)tickFighter(t,1/120);
 assert.equal(t.stagger,0)
}
console.log('V9.2: damage thresholds, reset timer and exact wake-up invulnerability PASS');
for(const high of [true,false])for(const endAt of [3,4,5]){
 setup(0,67);weapon=exam;foe.stagger=53;foe.rest=2.1;
 const first=high?'punch':'kick',last=high?'kick':'punch';
 tap(first);tap(first);tap(first);
 for(let j=0;j<330&&record<3;j++)tick(1);
 assert(record===3&&!foe.down&&!foe.fall&&foe.pendingFall);
 if(endAt>=4){
  while(foe.pendingFall.left>.036)tick(1);
  tap(last);
  for(let i=0;i<60&&record<4;i++){tick(1);assert(!foe.down&&!foe.fall)}
  assert.equal(record,4);
  if(endAt===5){
   while(foe.pendingFall.left>.036)tick(1);
   tap(last);
   for(let i=0;i<62&&record<5;i++){tick(1);if(record<5)assert(!foe.down&&!foe.fall)}
  }
 }
 for(let i=0;i<100&&!foe.down;i++)tick(1);
 assert(foe.down&&!foe.pendingFall&&record===endAt);
 if(endAt===5)assert.equal(foe.fall.distance,74)
}
console.log('V9.2: three-hit and four-hit stops, near-deadline fifth input, no early falls at high accumulated damage PASS');

for(const side of [-1,1]){
 setup(0,side*100);hero.x=span*.45;hero.face=side;
 const origin=hero.x;tap('dash');assert.equal(hero.stepDir,side);
 press(921,side>0?'left':'right');tick(18);
 assert((hero.x-origin)*side>45&&hero.face===side);release(921);
 for(const hz of [30,60,90,120])for(const remaining of [.31,.30,.14,.005]){
  setup(1);hero.face=side;hero.x=edgeX(side>0?span:0);foe.x=hero.x-side*54;
  beginSuper(foe);const s=superMove;
  assert.equal(s.travel,.4);assert.equal(s.zone.radius,92);
  const when=castStart+s.travel-remaining;
  while(s.t<when-1e-9)update(Math.min(1/hz,when-s.t));
  tap('dash');assert.equal(hero.stepDir,side);assert(hero.evade>0);
  while(!s.count)update(1/hz);
  assert.equal(s.caught.has(hero),remaining>.30,[side,hz,remaining]);
  assert.equal(hero.hp,remaining>.30?164:180);
  assert.equal(!!hero.frozen,remaining>.30)
 }
}
setup(1,70);beginSuper(foe);tick(125);
attack(hero,['收招',1,1,70,.1,'中',0],foe);hero.attack.fired=true;
tap('dash');assert(!hero.attack&&hero.evade);while(superMove)tick(1);assert(!hero.frozen);
setup(1,70);hero.dashCD=2;beginSuper(foe);tick(125);tap('dash');
assert(!hero.evade);while(superMove)tick(1);assert(hero.frozen);
console.log('V9.3: forward roll, both walls, 30/60/90/120 Hz, snow grace, recovery cancel, cooldown PASS');
for(const n of [0,1,2,3]){
 setup(n,130);attack(foe,['测试',1,6,100,.2,'中',0],hero);
 foe.attack.fired=true;foe.attack.t=1;advance(foe,1/120);
 const expected=.255-(n+1)*.025+(n===1?.26:n===2?.14:n===3?.15:0);
 assert(Math.abs(foe.delay-expected)<1e-8);
}
setup(1,140);foe.delay=0;clock=3;assert(enemyTechnique(foe,140));
assert(Math.abs(foe.keysAt-clock-6.45)<1e-8);
attack(foe,enemies[1][3][0],hero);assert(Math.abs(foe.attack.wind-.49/1.12)<1e-8);
console.log('V9.3: attack intervals, key cooldown and reduced projectile speed PASS');
setup(2,72);
assert.equal(foe.max,860);
for(const [i,dmg] of [11,14,15,6].entries()){
 attack(foe,enemies[2][3][i],hero);assert.equal(foe.attack.dmg,dmg)
}
foe.attack=null;foe.delay=0;clock=6;enemyTechnique(foe,72);
assert.equal(volleys.length,11);assert(volleys.every(v=>v.dmg===4));
assert(Math.abs(foe.rainAt-clock-8.6)<1e-8);assert.equal(foe.prism,0);
setup(2,72);beginSuper(foe);while(superMove)tick(1);
assert.equal(hero.max-hero.hp,27);assert(Math.abs(foe.delay-.72)<1e-8);
console.log('V9.4: Ma attack damage, rain strength and cooldown, full ultimate and recovery PASS');

setup(2);hero.hp=9;start(3);assert(hero.max===270&&hero.hp===270&&finalStage());
intro=0;loseHP(hero,31);foe.hp=434;resolve();
assert(phase===2&&hero.hp===239&&hero.max===270&&bossLoss===31);
foe.hp=217;resolve();assert(phase===3&&hero.hp===239&&hero.max===270&&bossLoss===31);
intro=0;items[2]=true;useItem(2);assert.equal(hero.hp,270);assert.equal(bossLoss,31);
for(const ally of reinforcements){
 ally.delay=ally.nextLeap=groupReady=0;
 ai(ally,1/120);assert(ally.leap);
 for(let i=0;i<60&&!ally.attack;i++)ai(ally,1/120);
 assert.equal(ally.attack.dmg,[0,6,7,7][ally.id]);
 assert(ally.nextLeap-clock>=2.52);ally.attack=null
}
hero.hp=0;resolve();tick(160);assert(!won&&mode==='result');start(3);
assert(hero.max===270&&hero.hp===270&&phase===1&&bossLoss===0);
for(const form of [1,2,3]){
 setup(3,70);phase=form;beginSuper(foe);
 while(superMove)tick(1);
 assert.equal(hero.hp,270-32);assert.equal(bossLoss,32);
 assert(Math.abs(foe.delay-.73)<1e-8)
}
startMirror();tick(175);assert(!finalStage()&&hero.hp===180&&hero.max===180);
attack(foe,enemies[3][3][0],hero);assert.equal(foe.attack.dmg,14);
beginSuper(foe);while(superMove)tick(1);assert.equal(hero.hp,180-36);
setup(0);assert(!mirrorFight&&!finalStage()&&hero.hp===180);
console.log('V9.10: 270 HP on entry and retry, 135 healing, no phase heal, all assists and boss forms, mirror isolation PASS');

for(const [w,h] of [[844,390],[640,360],[1024,768],[390,844]]){
 W=w;H=h;portraitMode=w<=h;scale=Math.min(w/500,h/360,1.24);
 setup(3);const baseSpan=span,original=edgeX(span)-edgeX(0);
 for(const form of [2,3]){
  foe.hp=foe.max/(form===2?2:4);resolve();assert.equal(phase,form);
  assert(Math.abs(edgeX(span)-edgeX(0)-original*1.5)<1e-7);
  const expanded=span;
  for(const p of [0,.15,.4,.8,1]){
   intro=sceneDuration*(1-p);trackSummit(1/60);
   assert(camera.width>=baseSpan-1e-6&&camera.width<=expanded+1e-6)
  }
  for(const side of [-1,1]){
   hero.x=edgeX(side>0?span:0);foe.x=edgeX(side>0?0:span);
   for(let j=0;j<120;j++)trackSummit(1/60);
   const visible=f=>f.x>=camera.left&&f.x<=camera.left+camera.width;
   assert(visible(hero)&&squad.every(visible));
   for(const e of squad)e.x=hero.x-side*62;
   for(let j=0;j<120;j++)trackSummit(1/60);
   assert(visible(hero)&&squad.every(visible)&&camera.width<expanded*.93);
   assert.equal(expanded,span)
  }
  hero.x=.48*span;hero.floor=0;hero.y=deckHeight+2;hero.vy=-330;
  verticalStep(hero,.01);assert.equal(hero.floor,deckHeight);
  dropFromDeck(hero);assert.equal(hero.floor,0);hero.y=0;
  assert(!overDeck(.28*span)&&overDeck(.29*span)&&overDeck(.64*span)&&!overDeck(.65*span));
  beginSuper(foe);assert(insideSuperZone(superMove,{x:edgeX(0),floor:0,y:0}));
  assert(insideSuperZone(superMove,{x:edgeX(span),floor:0,y:0}));superMove=null
 }
 startMirror();assert.equal(span,baseSpan);assert(!wideSummit());
 for(const n of [0,1,2,3]){start(n);assert.equal(span,baseSpan);assert(!wideSummit())}
}
console.log('V9.6: 1.5x playable width, both phases, camera framing, cloud collision, rush reach, retry and mirror isolation PASS');

// Training is a separate loop, even at a phase boundary or after simultaneous KOs.
{
 const before=new Map(stored),random=Math.random;
 weapon=0;
 for(let i=0;i<4;i++){
  start(i,false,true);assert(standingPractice()&&!intro&&foe.id===i+1);
  const x=foe.x;foe.energy=100;foe.pressure=4;Math.random=()=>0;
  assert(!canRiposte(foe,{}));tick(1200);
  assert(!foe.attack&&!foe.guard&&!foe.parry&&!foe.evade&&!foe.warning&&!superMove);
  assert.equal(hero.hp,hero.max);assert.equal(foe.x,x);
  tap('punch');tick(70);assert(foe.hp<foe.max&&foe.x===x);
  const alive=foe.hp;knock(foe,1);tick(205);assert.equal(foe.hp,alive);assert.equal(foe.x,x);
  foe.hp=1;hero.energy=100;beginSuper(hero);assert.equal(superMove.plans.get(foe),'stay');
  for(let j=0;j<700&&superMove;j++)tick(1);
  assert(!foe.hp&&foe.down&&visibleOpponent(foe));assert.equal(phase,1);assert(!reinforcements.length);
  tick(75);assert(!foe.hp&&foe.down);tick(65);assert(foe.hp===foe.max&&foe.safe);assert.equal(foe.x,x);
  assert(!drops.length&&mode==='play');Math.random=random;
  toggleTraining();assert(training.combat);
  let fighting=false;for(let j=0;j<900;j++){tick(1);if(foe.attack||superMove||hero.hp<hero.max){fighting=true;break}}
  assert(fighting,'sparring '+i);toggleTraining();
  const hp=hero.hp;tick(480);assert(standingPractice()&&!superMove&&!foe.attack&&hero.hp===hp);
  hero.hp=0;foe.hp=0;resolve();tick(75);assert(!hero.hp&&!foe.hp&&hero.down&&foe.down);
  tick(60);assert(hero.hp===hero.max&&foe.hp===foe.max&&mode==='play');
 }
 start(3,false,true);foe.hp=foe.max/2;resolve();assert(phase===1&&!reinforcements.length);
 toggleTraining();assert(phase===2&&reinforcements.length===2);intro=0;
 foe.hp=foe.max/4;resolve();intro=0;assert(phase===3&&reinforcements.length===3);
 hero.hp=101;for(const f of squad)f.hp=0;resolve();tick(132);
 assert(squad.every(f=>f.hp===f.max)&&hero.hp===101&&mode==='play'&&!drops.length);
 toggleTraining();tick(400);assert(!squad.some(e=>e.attack||e.leap||e.warning));
 assert.deepEqual(stored,before);goHome();start(0);assert(!training&&intro>0);
 foe.hp=0;resolve();assert(mode==='ko'&&won);
}
console.log('V9.7: four stationary partners, live sparring, KOs, boss forms, campaign isolation PASS');
{
 const oldMerit={...merit},before=new Map(stored);
 for(const g of catalogGear){
  start(0,false,true);weapon=g;
  const rec=g===3?.21:g===6?.24:weapons[g][5];
  playerAttack(false,foe);assert(Math.abs(hero.attack.recovery-rec*(g?.9:1))<1e-6);
  playerAttack(true,foe);assert(Math.abs(hero.attack.recovery-((g?weaponBasics[g][8]:.28)+.15)*(g?.9:1))<1e-6)
 }
 const previous=stored.get(meritKey);merit.owned=true;writeMerit();const saved=stored.get(meritKey);
 weapon=exam;hero.energy=100;beginSuper(hero);tick(250);
 assert(weapon===exam&&!mirrorFight&&!sequence&&standingPractice()&&stored.get(meritKey)===saved);
 if(previous==null)stored.delete(meritKey);else stored.set(meritKey,previous);merit=oldMerit;goHome();assert.deepEqual(stored,before)
}
console.log('V9.7: armed recovery, unchanged unarmed attacks, training exam ownership PASS');
{
 for(let n=0;n<4;n++){
  start(n,false,true);toggleTraining();hero.hp=1;beginSuper(foe);
  for(let j=0;j<700&&superMove;j++)tick(1);
  assert(!hero.hp&&hero.down&&mode==='play','lethal ultimate '+n);
  tick(135);assert(hero.hp===hero.max&&hero.safe&&!hero.frozen);
  hero.safe=0;beginSuper(foe);tick(85);assert(superMove);
  toggleTraining();assert(!superMove&&standingPractice());tick(360);assert.equal(hero.hp,hero.max)
 }
 start(2,false,true);toggleTraining();rainText(foe);assert(volleys.length);
 toggleTraining();assert(!volleys.length);toggleTraining();foe.prism=2;
 attack(foe,enemies[2][3][3],hero);tick(62);assert(foe.attack?.caught);
 toggleTraining();const hp=hero.hp;assert(!isHooked()&&!volleys.length&&!foe.prism);tick(420);assert.equal(hero.hp,hp);
 start(3,false,true);toggleTraining();foe.hp=600;resolve();reinforcements[0].hp=0;resolve();
 foe.hp=420;resolve();assert(phase===2&&reinforcements[0].down);intro=0;toggleTraining();tick(136);
 assert(reinforcements.every(f=>f.hp===f.max));goHome()
}
console.log('V9.7: lethal enemy supers, live toggle during casts, hook and rain cancellation, fallen assist transfer PASS');
{
 // The rain starts at melee range: no same-frame follow-up, even with the hook available.
 for(const practice of [false,true]){
  start(2,false,practice);intro=0;if(practice)toggleTraining();
  clock=6;hero.x=span*.46;foe.x=hero.x+75;foe.cool=8;foe.delay=0;foe.prismAt=7;
  ai(foe,1/120);
  assert(rainActive(foe)&&!foe.attack&&!foe.warning);
  const x=foe.x;hero.x-=115;foe.energy=100;foe.readyAt=1;shield=5;
  tick(16);assert(foe.x<x&&!foe.attack&&!foe.warning);
  hero.floor=deckHeight;tick(18);assert(!foe.attack&&!foe.warning);
  hero.floor=0;foe.y=foe.vy=0;foe.x=hero.x+75;
  let frames=0;
  while(rainActive(foe)&&frames++<600){
   assert(!foe.attack&&!foe.warning&&!superMove&&!foe.prism);
   tick(1)
  }
  assert(frames>200&&frames<600&&!rainActive(foe));
  assert(foe.warning>0,'ready ultimate resumes after the post-rain opening')
 }
 const rand=Math.random;
 try{
  setup(2,72);weapon=0;clock=9.99;foe.delay=foe.cool=0;foe.rainAt=Infinity;
  enemyTechnique(foe,72);assert(!foe.prism);
  clock=10;enemyTechnique(foe,72);assert.equal(foe.prism,2);assert.equal(foe.prismAt,28);
  foe.prism=0;clock=27.99;enemyTechnique(foe,72);assert(!foe.prism);
  clock=28;enemyTechnique(foe,72);assert.equal(foe.prism,2);
  rainText(foe);foe.pressure=1;Math.random=()=>0;assert(!canRiposte(foe,{}));
  Math.random=()=>superDodgeChance[3]+.05;
  beginSuper(hero);assert.equal(superMove.plans.get(foe),'stay');
  superMove=null;volleys.length=0;assert(!rainActive(foe));
  beginSuper(hero);assert.equal(superMove.plans.get(foe),'attack');
  setup(2,72);foe.delay=0;clock=6;foe.prismAt=Infinity;ai(foe,1/120);
  assert(!foe.attack&&rainActive(foe));volleys.splice(0,10);
  assert(volleys[0].delay>0);ai(foe,1/120);assert(!foe.attack);
  volleys.length=0;ai(foe,1/120);assert(foe.attack);
 }finally{Math.random=rand}
}
console.log('V9.8: Ma rain movement, attack lock, defensive reactions, last-drop release and slower reflection PASS');
{
 // Reproduce both timers expiring during stagger or a long stationary practice.
 for(const practice of [false,true]){
  start(2,false,practice);intro=0;clock=31;
  if(practice){
   toggleTraining();assert(foe.prismAt>=41&&foe.rainAt>=36.7);
   clock=45
  }
  foe.cool=foe.delay=0;foe.prismAt=foe.rainAt=clock;
  assert(enemyTechnique(foe,80));assert(volleys.length===11&&!foe.prism);
  const hp=hero.hp;loseHP(foe,9);assert.equal(hero.hp,hp);
  assert(!beginSuper(foe));assert(!foe.attack&&!foe.warning&&!foe.prep);
  // Contact with the last drop and a missed last drop both start the same recovery.
  volleys.splice(0,10);
  const drop=volleys[0];drop.delay=0;drop.x=hero.x;drop.h=practice?74:-18;
  updateVolleys(1/120);
  assert(!volleys.length&&rainActive(foe)&&!foe.prism);
  assert.equal(hp-hero.hp,practice?4:0);
  stop=0;hero.stun=0;foe.energy=100;foe.readyAt=1;foe.cool=0;
  foe.x=hero.x+80;
  tick(59);assert(!foe.attack&&!foe.warning&&!foe.prism&&!foe.prep&&!foe.parry&&rainActive(foe));
  foe.cool=1;tick(3);assert(!rainActive(foe)&&foe.warning>0)
 }
 // A reflection about to collide with a scheduled wave must wait.
 setup(2,70);foe.delay=0;clock=10;foe.rainAt=11.9;
 enemyTechnique(foe,70);assert(!foe.prism);clock=12;enemyTechnique(foe,70);
 assert(!foe.prism&&rainActive(foe));
}
console.log('V9.9: Ma simultaneous timers, no rain reflection, last drop hit/miss, 500 ms rest and idle training PASS');
{
 for(const hz of [30,60,90,120]){
  const frame=()=>{for(let left=1/hz;left>1e-8;){const dt=Math.min(left,1/90);update(dt);left-=dt}};
  for(const side of [-1,1]){
   weapon=0;start(0,false,true);hero.x=span*.46;foe.x=hero.x+side*164;
   press(71,side>0?'right':'left');for(let j=0;j<hz/5;j++)frame();
   assert(hero.gaitMix>.9&&hero.stride>0&&hero.stride<1);
   hero.x=edgeX(side>0?span:0);const phaseBefore=hero.stride;
   for(let j=0;j<hz*.35;j++)frame();
   assert(!hero.gaitMix&&hero.stride===phaseBefore);release(71);
   for(const high of [false,true]){
    setup(3);hero.x=span*.46;foe.x=hero.x+side*188;
    attack(foe,pianoMoves[high?2:3],hero);const note=foe.attack;
    hero.x+=side*76;
    for(let j=0;j<hz&&!note.fired;j++)frame();
    assert(note.contact&&hero.hp<hero.max&&Math.abs(note.contact.x-hero.x)<=30.01);
    assert(Math.abs(note.mark-hero.x)>50);
    setup(3);hero.x=span*.46;foe.x=hero.x+side*188;attack(foe,pianoMoves[high?2:3],hero);
    if(high)press(47,'duck');else hero.floor=deckHeight;
    for(let j=0;j<hz*.82;j++)frame();assert.equal(hero.hp,hero.max)
   }
   start(0,false,true);hero.x=span*.46;foe.x=hero.x+side*160;hero.energy=100;
   useSkill(foe,0);const a=hero.attack;
   while(!a.fired)frame();assert.equal(foe.hp,foe.max);
   foe.x=hero.x+side*63;frame();
   assert.equal(foe.max-foe.hp,a.dmg);assert.equal(impulseDir,side);
   for(let j=0;j<hz*.25;j++)frame();assert.equal(foe.max-foe.hp,a.dmg)
  }
 }
 setup(0,75);const h=altitude(hero)+54;
 const a={x:hero.x-150,h},b={x:hero.x+150,h};
 assert.equal(flightContact(a,b,hero,23,9).x,hero.x-23);
 assert.equal(flightContact(b,a,hero,23,9).x,hero.x+23);
 hero.floor=deckHeight;assert(!flightContact(a,b,hero,23,9));
}
console.log('V9.9: grounded stride, walls, note flight, crouch, decks, late melee contact, single damage, 30–120 Hz PASS');
{
 // Observe real AI choices over repeated waves without forcing the two timers.
 const oldRandom=Math.random;
 let seed=123456;
 try{
  Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  for(const practice of [true,false]){
   weapon=0;start(2,false,practice);intro=0;
   if(practice){tick(1800);toggleTraining()}
   const startTime=clock;
   let waves=0,reflections=0,lastPrism=-Infinity,active=false,prism=false;
   for(let i=0;i<18000&&clock-startTime<90;i++){
    hero.hp=hero.max;tick(1);
    const rain=rainActive(foe);
    if(rain&&!active)waves++;
    if(rain)assert(!foe.attack&&!foe.warning&&!superMove&&!foe.prism&&!foe.parry);
    if(foe.prism&&!prism){
     assert(clock-startTime>=10&&clock-lastPrism>=16);
     lastPrism=clock;reflections++
    }
    active=rain;prism=!!foe.prism
   }
   assert(clock-startTime>=90&&waves>=5&&reflections>=2&&reflections<=6);
   console.log('Ma 90s',practice?'practice':'campaign',waves,'waves',reflections,'reflections')
  }
 }finally{Math.random=oldRandom}
}
console.log('V9.9: repeated live AI cycles without concurrent rain, reflection or attacks PASS');
{
 weapon=0;
 for(const n of [3,0,1,2,3]){
  setup(n);
  const boss=n===3;
  const x=hero.x;press(55,'right');command(.05);release(55);
  assert(Math.abs(hero.x-x-248*.05*(boss?1.05:1))<1e-8);
  charge(hero,100);charge(foe,100);
  assert.equal(hero.energy,boss?81:75);assert.equal(foe.energy,75);
  playerAttack(false,foe);
  assert.equal(hero.attack.dmg,boss?8:7);
  assert(Math.abs(hero.attack.recovery-.175*(boss?.95:1))<1e-8);
  hero.attack=null;useSkill(foe,0);
  assert.equal(hero.skillCD,boss?1.4:1.5);assert.equal(hero.attack.dmg,boss?16:15);
  hero.attack=null;tap('guard');assert.equal(hero.guardCD,boss?.23:.25);
  assert(startDodge(hero));assert.equal(hero.dashCD,boss?2.8:3)
 }
 const saved=[hero.hp,hero.energy,hero.guardCD,hero.dashCD,hero.skillCD];
 for(const form of [2,3]){
  nextPhase(form);intro=0;
  assert.deepEqual([hero.hp,hero.energy,hero.guardCD,hero.dashCD,hero.skillCD],saved);
  playerAttack(false,foe);assert.equal(hero.attack.dmg,8)
 }
 startMirror();assert.equal(attackDamage(6),7);assert.equal(hero.max,180);
 for(const g of playerGear)for(const n of [3,0]){
  weapon=g;start(n,false,true);assert.equal(hero.max,n===3?270:180);
  assert(beginSuper(hero));while(superMove)tick(1);
  const damage=arts[g][2].reduce((a,b)=>a+b,0);
  assert.equal(foe.max-foe.hp,n===3?Math.round(damage*1.08):damage)
 }
 weapon=0;setup(3,70);
 const hit=dmg=>strike(foe,hero,{fx:'jab',frame:1,type:'中',dmg,reach:150,dash:0});
 hit(63);assert(!hero.down);hit(1);assert(hero.down)
}
console.log('V9.10: Liang-only speed, damage, recovery, charge, cooldowns, transitions, training supers and knockdown PASS');
