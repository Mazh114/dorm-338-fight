'use strict';
const deckHeight=119;
function overDeck(x){return x>=span*.29&&x<=span*.64}
function altitude(f){return f.floor+f.y}
function dropFromDeck(f){
 f.floor=0;f.y+=deckHeight;f.vy=Math.min(f.vy,-70);f.ignoreDeck=true;f.airSpent=true;f.crouch=false
}
function verticalStep(f,dt){
 if(f.floor&&!overDeck(f.x))dropFromDeck(f);
 const from=f.y;
 f.y=Math.max(0,f.y+f.vy*dt);
 f.vy=f.y>0?f.vy-1050*dt:0;
 if(!f.floor&&!f.ignoreDeck&&from>=deckHeight&&f.y<=deckHeight&&overDeck(f.x)&&f.vy<0){
  f.floor=deckHeight;f.y=f.vy=0;f.airSpent=false;
  sparks(f.x,deckHeight,level===3&&phase>1?blue:gold,5)
 }
 if(!f.y){f.ignoreDeck=false;f.airSpent=false}
}
function changeFloor(e,dt){
 if(e.floor===hero.floor&&!e.y)return false;
 if(!e.y&&e.floor){dropFromDeck(e);return true}
 const goal=clamp(hero.x,span*.29+25,span*.64-25);
 const dx=goal-e.x;
 if(Math.abs(dx)>9){e.walk=Math.sign(dx);e.x+=e.walk*dt*(e.y?171:188)}
 if(!e.y&&Math.abs(dx)<82){e.vy=540;e.y=1}
 return true
}
// Render the pixel platform once per size / scene. Only its bob and sparks animate.
let deckCache;
function drawDeck(){
 const cloud=level===3&&phase>=2;
 const x=round(span*.29),w=round(span*.64)-x;
 if(!deckCache||deckCache.w!==w||deckCache.cloud!==cloud){
  const image=surface(w+64,108),g=image.getContext('2d');
  g.translate(32,38);paintDeck(g,w,cloud);deckCache={w,cloud,image}
 }
 const bob=cloud?Math.sin(time*1.45)*1.6:0;
 ctx.drawImage(deckCache.image,x-32,-deckHeight-38+round(bob));
 if(cloud){
  ctx.fillStyle='#fee4ebbd';
  for(let i=0;i<9;i++)ctx.fillRect(round(x+(i*59+time*14)%w),round(-deckHeight+24+Math.cos(i)*6),11+i%4,2)
 }
}
function paintDeck(ctx,w,cloud){
 const box=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(a),round(b))};
 if(cloud){
  const puffs=Math.ceil(w/29);
  for(let layer=0;layer<3;layer++){
   for(let i=0;i<=puffs;i++){
    const x=w*i/puffs,bob=Math.sin(i*.83)*1.6;
    const y=5+4*Math.cos(i*2.2)+bob+layer*3;
    const radius=13+6*Math.sin(i*1.6)+5*Math.cos(i*.77);
    const col=['#524e86','#a8b6ed','#fff1e8'][layer];
    for(let h=-radius;h<=radius;h+=2){
     const wide=Math.sqrt(Math.max(0,radius*radius-h*h))+6;
     box(x-wide,y+h+(2-layer)*8,wide*2,3,col)
    }
   }
  }
  box(0,0,w,6,'#fff6df');box(7,4,w-14,2,'#ffce9d');

 }else{
  // Blue dorm bunks, chrome rails and a folded quilt.
  for(const side of [0,w-58]){
   for(const x of [side,side+53]){box(x,-24,6,37,ink);box(x+2,-22,2,29,'#acc9d8')}
   box(side,-24,59,5,ink);box(side+2,-23,55,2,'#a4bad3')
  }
  box(0,-2,w,18,ink);box(3,0,w-6,9,'#dad8ea');box(3,5,w-6,4,'#8896bc');
  box(0,12,w,3,'#506187');box(7,0,w-14,2,'#fff2d8');
  box(11,-8,44,8,'#aaaed0');box(14,-10,38,5,'#fff3df');
  box(w-80,1,67,18,'#182e5a');box(w-77,1,61,13,'#3b5387');box(w-73,3,54,2,'#7584b8');
  for(let j=0;j<4;j++)box(8,19+12*j,26,3,'#8795ba');
  for(const x of [5,32]){box(x,12,5,53,ink);box(x+1,14,2,49,'#9facca')}
  for(const x of [6,w-11]){box(x,13,5,17,ink);box(x+1,15,2,12,'#9baec7')}
 }
}
function drawAtFloor(f){
 ctx.save();ctx.translate(0,-f.floor);
 if(f.prism>0&&f.hp){paintPrism(f);ctx.filter='hue-rotate('+round((time*490)%360)+'deg) saturate(2.1)'}
 if(f.assemble>0){
  const u=1-f.assemble/.19;
  pixelMask(f.x,-f.y,u,true)
 }
 if(f.mirror)ctx.filter='hue-rotate(185deg) saturate(1.25)';
 drawActor(f);ctx.restore()
}
function upperAttack(kick,t){
 const h=hero;
 if(!h.y)takeOff(h);
 resetChain();h.vy=kick?421:393;h.crouch=false;h.jumpAt=-1;
 attack(h,kick?['上挑踢',2,13,127,.195,'高',34,'upKick',.34]:['升龙拳',1,11,106,.15,'高',24,'upper',.29],t);
 h.attack.up=true;h.attack.base=h.floor;
 tone(160,650,.18,'triangle',.065)
}
function interruptHit(t,dir,stun,power=1){
 if(armoredCast(t))return;
 if(superMove?.f===t)breakCast(superMove);
 t.lastAttacker=null;t.leap=null;t.attack=null;t.guard=t.crouch=false;
 t.prep=t.parry=t.pass=t.brace=t.evade=t.walk=t.dizzy=0;
 t.impactDir=dir||-t.face;t.impactPower=power;t.impactTime=.19;
 t.stun=Math.max(t.stun,stun);
 if(t===hero){clearCounter();queue=null;resetChain()}
}
function fallStep(f,dt){
 const k=f.fall;
 if(!k)return;
 k.time=Math.min(.24,k.time+dt);
 const p=k.time/.24;
 const left=portraitMode?48:span*.187,right=portraitMode?span-48:span*.735;
 if(!f.id||!standingPractice())f.x=clamp(k.x+k.dir*(k.distance||39)*(1-(1-p)**2),left,right);
 f.y=(1-p)*k.start+4*24*p*(1-p);
 if(p>=1){
  f.fall=null;f.y=0;f.v=f.vy=0;
  sparks(f.x,f.floor+3,gold,8);tone(95,31,.12,'triangle',.13);
  if(f.hp)pop(f.x,82+f.floor,'虚弱',gold,14)
 }
}
function lunge(f,a){
 if(a.fixed||a.air||a.fx==='mirror'||a.fx==='blink'||!a.dash)return;
 const start=a.special?.39:.52,progress=ease(sat((a.t/a.wind-start)/(1-start)));
 const step=Math.min(a.dash-a.moved,Math.max(0,(a.target.x-f.x)*f.face-52),Math.max(0,a.dash*progress-a.moved));
 f.x+=step*f.face;a.moved+=step
}

// Each shot aims once. Moving after the windup starts can evade it.
const aerialCounters=[
 ['紫星升空',10,184,.40,'violetRise'],
 ['双星螺旋',12,218,.38,'twinRise'],
 ['飞爪破空',14,238,.36,'clawRise'],
 ['高音跃奏',16,264,.34,'noteRise'],
 ['破云光矛',18,288,.32,'skyLance']
];
function tryAntiAir(e,gap){
 if(e.y||e.delay||clock<e.antiAirAt||hero.safe||hero.ignoreDeck)return false;
 const height=altitude(hero)-e.floor;
 if(height<=0||height<30&&hero.vy<=0)return false;
 const [name,power,reach,start,fx]=aerialCounters[e.id===4&&phase>1?4:e.id-1];
 if(gap>reach)return false;
 const wind=(start+(e.summoned?.09:0))/flightRate;
 const projected=hero.y?height+hero.vy*wind-525*wind*wind:height;
 // Ignore a player about to land below the shot, but allow a landing on the deck.
 const landing=Math.max(0,hero.floor-e.floor);
 if(Math.max(landing,projected)<19&&height<deckHeight)return false;
 attack(e,[name,1,e.summoned?round(power*.8):power,reach,wind,'对空',0,fx,.39],hero);
 const a=e.attack;
 a.antiAir=a.fixed=true;
 a.aimHeight=clamp(Math.max(landing,projected),46,deckHeight+82);
 a.mark+=clamp(hero.walk*wind*100,-32,32);
 a.mark=clamp(a.mark,e.x-reach,e.x+reach);
 e.antiAirAt=clock+3.25-e.id*.24+(e.summoned?1.4:0);
 if(phase===3)groupReady=clock+wind+.34;
 tone(225,540,.12,'triangle',.048);
 return true
}
