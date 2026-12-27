ready=true;
const tick=n=>{for(let j=0;j<n;j++)update(1/120)};
const setup=(n=0,dist=75)=>{start(n);intro=0;hero.x=250;foe.x=250+dist;foe.delay=6;foe.cool=6};
for(const back of [false,true])for(const defender of [0,1])for(const action of ['guard','parry']){
 setup();const t=defender?foe:hero,f=defender?hero:foe;t.face=back?-t.face:t.face;
 if(action==='guard')t.guard=true;else t.parry=.16;
 const swing={fx:'jab',frame:1,dmg:10,type:'中',reach:110,dash:0};t.counters=new Set([swing]);strike(f,t,swing);
 assert.equal(t.max-t.hp,back?10:action==='guard'?2:0);assert.equal(f.stun,(!back&&action==='parry')?1.5:0)
}
for(const [side,i] of [[1,0],[-1,1]])for(const g of playerGear)for(const k of [0,1]){
 setup(1,side*76);weapon=g;hero.energy=20;press(1,'right');press(2,k?'kick':'punch');tick(1);
 assert.equal(hero.attack.name,moveset[g][k][0]);assert.equal(hero.face,side);tick(85);
 assert(foe.hp<foe.max,'miss '+g+' '+k)
}
for(let n=0;n<4;n++)for(const action of ['idle','back','guard','jump','wrong']){
 setup(n,141);hero.face=action==='wrong'?-1:1;beginSuper(foe);
 if(action==='guard'||action==='wrong')press(1,'guard');
 if(action==='jump')press(2,'jump');
 if(action==='back')press(3,'left');
 let count=0;while(superMove&&count++<600)tick(1);
 assert(!superMove&&hero.hp<hero.max);
 if(action==='guard')assert(!hero.down&&hero.hp>90);
 if(action==='wrong')assert(hero.down);
 const pos=foe.x;tick(1);assert(Math.abs(foe.x-pos)<4,'warp '+n)
}
setup(1,110);attack(foe,enemies[1][3][0],hero);foe.attack.t=.4;press(2,'guard');release(2);tick(17);assert(!foe.stun&&returns.length===1);tick(75);assert.equal(foe.hp,foe.max-5);assert.equal(hero.hp,105);
setup();foe.delay=0;foe.cool=1;hero.face=1;press(1,'guard');tick(2);assert(foe.x===325&&hero.face===1);
setup();press(1,'right');release(1);press(2,'right');tick(1);assert(!hero.evade);press(3,'dash');release(3);assert(hero.evade&&hero.dashCD>1.4);release(2);tick(39);assert(!hero.evade&&hero.dashCD>1);
setup();items=[true,true,true];useItem(0);useItem(1);hero.hp=30;useItem(2);assert(shield===5&&haste===10&&hero.hp===83);tick(120);assert(Math.abs(shield-4)<.01);
setup();press(2,'jump');tick(36);assert(hero.y>44&&hero.y<70);press(3,'kick');tick(1);assert(hero.attack.air);tick(27);assert(hero.y<2);
setup();foe.hp=0;resolve();tick(200);assert(won&&mode==='result'&&items[0]);assert.equal(weapon,gearStart);
console.log('Facing, 14 specials x both sides, supers, projectiles, no Zhao warp, dodge, items and jump PASS');
setup(0,75);weapon=3;hero.energy=20;playerAttack(false,foe,true);tick(52);assert(foe.ice>0);tick(91);assert.equal(foe.ice,0);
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
 if(kind!=='early'){press(44,'guard');release(44)}
 tick(80);
 if(kind==='timed')assert(hero.hp===105&&foe.stun>1.4);
 if(kind==='early')assert(hero.hp===104&&!foe.stun);
 if(kind==='behind')assert(hero.hp===97&&!foe.stun)
}
console.log('One-button guard tests PASS')
for(const side of [-1,1])for(const cut of [true,false]){
 setup(1,side*125);hero.face=-side;const original=hero.x;
 beginSuper(foe);press(33,'guard');if(!cut)tick(132);
 press(34,side===1?'right':'left');tick(1);
 assert.equal(hero.face,side);release(34);assert.equal(hero.x,original);
 while(superMove&&!superMove.count)tick(1);assert(superMove.blocked.has(hero));
 press(35,side===1?'left':'right');tick(1);assert.equal(hero.face,side);
 while(superMove)tick(1);assert(!hero.down&&hero.hp>90)
}
setup(0,-120);hero.face=1;beginSuper(foe);directionInput(-1);tick(5);assert.equal(hero.face,-1);
console.log('Super turn and guard PASS')
for(const hz of [30,60,90,120]){
 const frame=()=>{for(let left=1/hz;left>0;){const dt=Math.min(left,1/90);update(dt);left-=dt}}
 for(const side of [-1,1])for(const delay of [-.045,0,.032,.062]){
  setup(0,side*70);hero.face=side;attack(foe,enemies[0][3][0],hero);
  const duration=foe.attack.wind;
  let elapsed=0;
  while(elapsed+1e-7<duration+delay){frame();elapsed+=1/hz}
  press(103,'guard');release(103);for(let j=0;j<12;j++)frame();
  assert(hero.hp===105&&foe.dizzy>0&&hero.energy===32,[hz,side,delay,hero.hp,foe.dizzy])
 }
}
setup(0);attack(foe,enemies[0][3][0],hero);foe.attack.t=.465;attack(hero,['',1,5,99,.1,'中',6],foe);press(1,'guard');release(1);tick(12);assert(!hero.attack&&foe.dizzy&&hero.hp===105);
setup(1,110);attack(foe,enemies[1][3][0],hero);foe.attack.t=.48;tick(6);assert(contact);press(1,'guard');release(1);tick(3);assert(!foe.stun&&returns.length===1&&hero.hp===105);
setup(0);attack(foe,enemies[0][3][0],hero);foe.attack.t=.472;tick(17);assert(hero.hp===97);press(1,'guard');tick(8);assert(!foe.stun&&hero.hp===97);
console.log('Timing / recovery / reflection / late tap PASS');
const beforeWins=honors.wins;
function winBoss(takeHit=false){
 setup(3);
 if(takeHit){loseHP(hero,3);hero.hp=hero.max}
 foe.hp=0;resolve();assert.equal(phase,2);foe.hp=80;resolve();assert.equal(phase,3);foe.hp=0;resolve();assert(mode==='play'&&reinforcements.every(f=>f.hp>0));for(const ally of reinforcements){ally.hp=0;resolve()}tick(180);assert(mode==='result'&&won)
}
winBoss(true);assert.equal(honors.wins,beforeWins);
winBoss();assert.equal(honors.wins,beforeWins+1);
winBoss(true);assert.equal(honors.wins,beforeWins+1);
setup(3);hero.face=1;hero.guard=true;strike(foe,hero,{fx:'jab',frame:1,dmg:10,type:'中',reach:110,dash:0});assert.equal(bossLoss,2);
console.log('Boss medal: no damage / healing / assist / retry / chip PASS')
for(const [n,hp] of [380,460,540,620].entries()){
 setup(n);assert.equal(hero.max,105);assert.equal(foe.max,hp);assert.equal(foe.hp,hp)
}
foe.hp=0;resolve();assert.equal(phase,2);assert.equal(foe.hp,620);
foe.hp=249;resolve();assert.equal(phase,2);foe.hp=248;resolve();
assert.equal(phase,3);assert.equal(foe.hp,248);assert.deepEqual(reinforcements.map(e=>[e.id,e.hp]),[[3,432],[1,304],[2,368]]);assert.equal(hero.max,105);
console.log('Enemy health, phase thresholds and summon PASS')
for(const mobile of [true,false])for(const face of [-1,1])for(const form of [1,2,3])for(const corner of [true,false])for(const turn of [true,false]){
 W=mobile?390:720;H=mobile?844:360;scale=1;portraitMode=mobile;setup(3);
 if(form>1){foe.hp=0;resolve()}
 if(form>2){foe.hp=80;resolve()}
 intro=0;
 const lo=mobile?48:span*.187,hi=mobile?span-48:span*.735;
 hero.face=face;hero.x=corner?(face>0?lo:hi):(lo+hi)/2;foe.x=hero.x+face*90;
 const initial=foe.x;
 beginSuper(foe);assert.equal(superMove.name,form===1?'钢琴王子':'成都超人');press(12,'guard');
 tick(150);
 if(form!==1){assert.equal(Math.sign(hero.x-foe.x),face);if(turn)press(13,face===1?'left':'right')}
 while(superMove&&!superMove.count)tick(1);
 assert.equal(superMove.blocked.has(hero),form===1||turn);
 while(superMove)tick(1);
 assert.equal(hero.hp,turn||form===1?98:69);
 assert(foe.x>=lo-.001&&foe.x<=hi+.001);
 if(form===1)assert.equal(initial,foe.x);
 const finish=foe.x;tick(1);assert(Math.abs(foe.x-finish)<4)
}
console.log('Boss piano / rush from behind / turns / both corners / both layouts PASS')
for(const summoned of [true,false]){
 setup(summoned?3:0);
 if(summoned){foe.hp=0;resolve();foe.hp=80;resolve()}
 const z=summoned?reinforcements[1]:foe;
 hero.x=310;hero.face=1;z.x=455;z.delay=0;z.cool=2;
 for(let n=0;n<120;n++){const before=z.x;ai(z,1/120);assert(Math.abs(z.x-before)<2.4)}
}
console.log('Zhao main and summoned walking only PASS')
assert(!playerGear.includes(2)&&!moveList().includes('钢琴'));
inventory=[];drops=[];for(let n=0;n<150;n++)assert.notEqual(reward(),2);
assert.equal(inventory.length,6);
for(const id of [2,3]){
 setup(3,175);attack(foe,pianoMoves[id],hero);foe.attack.t=foe.attack.wind-.05;
 press(101,'guard');release(101);tick(10);assert(returns.length&&hero.hp===105&&!foe.stun);
 tick(74);assert.equal(foe.hp,620-Math.round(pianoMoves[id][2]/2))
}
setup(3);foe.hp=0;resolve();assert.equal(phase,2);tick(380);assert(intro>0&&clock===0);tick(65);assert.equal(intro,0);assert.equal(bossLoss,0);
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
setup(3,150);beginSuper(foe);tick(130);press(1,'jump');release(1);tick(28);press(2,'jump');tick(2);assert(hero.airSpent);
console.log('Jump tap / second jump / no third / held / landing / air moves / ultimate PASS')
for(const [n,speed] of [258,264,270,276].entries()){
 setup(n,170);
 const x=foe.x;
 ai(foe,1/120);
 assert(Math.abs((x-foe.x)*120-speed)<.001)
}
setup(0,108);foe.delay=0;ai(foe,1/120);assert.equal(foe.attack.name,'回旋踢');
tick(84);assert.equal(hero.hp,93);
setup(0,108);foe.delay=0;ai(foe,1/120);tick(65);press(40,'guard');release(40);tick(6);assert(foe.dizzy&&hero.hp===105);
console.log('Pursuit speed and extended kick hit / timed defense PASS')
for(const n of [0,1,2,3])for(const side of [-1,1])for(const move of ['left','right']){
 setup(n,side*84);weapon=0;hero.energy=20;press(1,move);press(2,'punch');tick(1);
 assert.equal(hero.attack.fx,'heavyPunch');assert.equal(hero.face,side);tick(34);
 assert(!foe.down&&foe.hp===foe.max-14&&foe.stagger===1);release(1);release(2);
 tick(114);assert(!foe.safe&&!foe.down)
}
for(const defense of ['guard','parry','safe','armor']){
 setup(3,78);weapon=0;
 const hit={fx:'heavyPunch',dmg:14,reach:116,dash:32,frame:1,type:'中'};
 if(defense==='armor')foe.attack={wind:.5,t:.48};else foe[defense]=1;
 strike(hero,foe,hit);
 assert(!foe.down);
 assert.equal(foe.hp,620-(defense==='armor'?14:defense==='guard'?3:0));
}
setup(0);weapon=0;hero.energy=20;press(1,'punch');tick(3);press(2,'left');tick(1);assert.equal(hero.attack.fx,'heavyPunch');
setup(0);weapon=0;press(2,'left');press(1,'kick');tick(1);assert.equal(hero.attack.fx,'kick');
console.log('Heavy punch, both inputs, armor, guard, parry, wakeup PASS')

// Render the actual lethal frames, not just the HP changes.
{
 const calls=[];
 globalThis.ctx={globalAlpha:1};
 globalThis.drawFighter=(...args)=>calls.push(args);
 for(const attacker of ['hero','enemy'])for(const lethalBeat of [1,3,6]){
  setup(0,100);weapon=0;
  const [caster,target]=attacker==='hero'?[hero,foe]:[foe,hero];
  target.hp=1+(lethalBeat-1)*(caster===hero?6:3);
  beginSuper(caster);superMove.plans.set(target,'stay');
  while(superMove&&target.hp)tick(1);
  assert(superMove&&superMove.count===lethalBeat);
  while(superMove){
   assert.equal(target.hp,0);assert(visibleOpponent(target));
   calls.length=0;drawActor(target);assert.equal(calls.length,1);
   assert.equal(calls[0][0],target.id);
   if(superMove.count===6)assert(target.fall||calls[0][6]===-1.45);
   else assert(!target.fall&&calls[0][6]!==-1.45);
   tick(1)
  }
  assert.equal(mode,'ko');assert(visibleOpponent(target))
 }
 setup(3);nextPhase(3);intro=0;const assist=reinforcements[1];assist.hp=1;weapon=0;
 beginSuper(hero);superMove.plans.set(assist,'stay');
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
   assert.equal(!!foe.down,j===2);
   if(j<2)while(hero.attack)frame()
  }
  const x=foe.x;for(let i=0;i<Math.ceil(hz*.18);i++)frame();
  assert(foe.x>x&&foe.y>0&&foe.down>0);
  for(let i=0;i<Math.ceil(hz*1.1);i++)frame();
  assert(!foe.down&&foe.safe>0&&!foe.y)
 }
}
for(const g of playerGear)for(const energy of [19,20])for(const type of ['punch','kick']){
 setup(0);hero.energy=energy;weapon=g;press(80,'right');tap(type);tick(1);
 assert.equal(hero.attack.special,energy===20);
 assert.equal(hero.energy,energy===20?0:19);
 tick(3);assert.equal(hero.energy,energy===20?0:19)
}
for(const n of [0,1,2,3]){
 setup(n);foe.cool=3;foe.delay=0;weapon=0;playerAttack(false,foe);
 const prior=Math.random;Math.random=()=>dodgeChance[n+1]-.001;
 ai(foe,1/120);Math.random=prior;assert(foe.evade>0&&foe.dashCD>0)
}
for(const side of [1,-1]){
 setup(0,side*75);hero.face=side;foe.face=-side;weapon=0;
 for(const state of ['attack','stun','evade','air']){
  hero.stun=hero.y=hero.evade=0;
  if(state==='attack')playerAttack(false,foe);
  if(state==='stun')hero.stun=.3;
  if(state==='evade')hero.evade=.12;
  if(state==='air')hero.y=20;
  press(67,'guard');assert(hero.guard&&!hero.attack&&!hero.evade);
  const hp=hero.hp;strike(foe,hero,{type:'中',reach:106,dash:0,frame:1,dmg:10});
  assert.equal(hero.hp,hp-2);release(67)
 }
}
setup(3,100);foe.delay=0;foe.cool=2;foe.energy=100;clock=999;foe.readyAt=990;
assert(chooseSuper(foe,100)&&foe.warning===.425);tick(50);assert(!superMove);tick(2);assert(superMove);
while(!superMove.count)tick(1);
press(80,'guard');while(superMove)tick(1);assert(hero.hp===94&&!hero.down);
setup(0,85);weapon=0;attack(foe,enemies[0][3][1],hero);foe.attack.t=.54;
strike(hero,foe,{type:'中',reach:110,dash:0,frame:1,dmg:6});assert(!foe.attack&&foe.impactTime);
tick(70);assert.equal(hero.hp,105);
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
