'use strict';
// name, pose, power, distance, startup, height, step, effect, recovery
const moveset=[
 [['重拳',1,14,116,.25,'中',32,'heavyPunch',.43],['疾风侧踢',2,13,182,.21,'中',82,'rush',.38]],
 [['旋风大扫除',1,12,153,.23,'中',0,'whirl',.39],['扫帚滑铲',2,11,181,.19,'低',85,'slide',.37]],
 [['天降重音',1,18,236,.48,'中',0,'grand',.54],['低音震波',2,12,223,.29,'低',0,'bass',.44]],
 [['冰爆投掷',1,10,292,.36,'中',0,'burstIce',.39],['汽水喷射踢',2,13,191,.23,'中',91,'jet',.39]],
 [['回旋咸鱼',1,9,212,.32,'中',0,'returnFish',.48],['浪涛摆尾',2,13,139,.25,'低',0,'tide',.41]],
 [['流星穿刺',1,14,224,.24,'中',74,'spear',.41],['旋枪横踢',2,12,147,.22,'中',0,'pinwheel',.4]],
 [['镜闪背刺',1,13,208,.2,'中',0,'mirror',.38],['双影连踢',2,9,149,.19,'中',36,'echo',.43]],
 [['落雷重斩',1,17,185,.36,'中',0,'bolt',.53],['震地雷踏',2,14,126,.26,'低',0,'quake',.45]],
 [['六连掌掴',1,6,137,.18,'中',43,'examSlap',.29],['俯身批卷',1,6,124,.19,'低',0,'examSlap',.29]]
];
const wideHits=new Set(['laser','sweep','fish','low','slam','blink','whirl','tide','pinwheel','mirror','quake']);
const throwsAtMark=new Set(['ice','slam','grand','burstIce','returnFish','bolt','twins','blueOrb','redOrb','treble','bassNote']);
const noGenericEffect=new Set([...throwsAtMark,'hook','laser']);
const groundEffects=new Set(['slide','bass','tide','quake','low']);
function setFlight(f,a){
 a.source=f.x;a.dir=f.face;
 a.mark=f.x+f.face*Math.min(a.reach,Math.abs(a.target.x-f.x));
 a.fixed=throwsAtMark.has(a.fx);
 if(a.fx==='burstIce'){
  a.bottle=true;a.releaseAt=.105;a.speed=545*flightRate;a.distance=31;
  a.wind=a.releaseAt+(a.reach-a.distance)/a.speed;
  a.mark=a.source+a.dir*a.distance;
  a.shotFloor=altitude(f);
  return
 }
 if(a.fixed&&['ice','returnFish'].includes(a.fx))a.wind=Math.max(a.wind,.15+Math.abs(a.mark-f.x)/995)/flightRate
}
// Ease out of the hand and keep velocity through contact, with no end-of-flight stall.
function flightCurve(t){return t*(.67+t*(.66-.33*t))}
// Clip a flight segment against the target expanded by the projectile's footprint.
// Height is measured upward from the arena floor, including the second level.
function flightContact(from,to,t,half,edge){
 const x=from.x-t.x,y=from.h-altitude(t),dx=to.x-from.x,dy=to.h-from.h;
 let enter=0,exit=1;
 if(dx){
  const a=(-half-x)/dx,b=(half-x)/dx;
  enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b))
 }else if(Math.abs(x)>half)return null;
 if(enter>exit)return null;
 const low=3-edge,high=(t.crouch?58:103)+edge;
 if(dy){
  const a=(low-y)/dy,b=(high-y)/dy;
  enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b))
 }else if(y<low||y>high)return null;
 if(enter>exit)return null;
 return {x:from.x+dx*enter,h:from.h+dy*enter,part:enter}
}
function canIntercept(t){
 return t.hp&&!t.down&&!t.evade&&!t.safe&&!(t===hero&&shield)
}
function notePoint(a,p){
 const high=a.fx==='treble',start=a.source+a.dir*39;
 return {x:start+(a.mark-start)*p,h:45+((high?83:21)-45)*p+Math.sin(p*Math.PI)*(high?24:-13)}
}
function advanceNote(f,a){
 const u=sat((a.t/a.wind-.16)/.84),p=flightCurve(u);
 const point=notePoint(a,p),old=a.note||notePoint(a,0);
 a.note=point;a.progress=p;a.travelling=true;
 if(u<.14||!canIntercept(hero)||hero.crouch&&a.type==='高')return;
 const hit=flightContact({x:old.x,h:old.h+f.floor},{x:point.x,h:point.h+f.floor},hero,30,10);
 if(hit){a.contact=hit;a.wind=a.t}
}
function bottleHeight(a,d){
 return a.shotFloor+51+10*Math.sin(Math.PI*sat((d-31)/(a.reach-31)))
}
function advanceBottle(f,a){
 if(a.t<a.releaseAt)return;
 const start=a.distance,dist=Math.min(a.reach,31+(a.t-a.releaseAt)*a.speed);
 const from={x:a.source+a.dir*start,h:bottleHeight(a,start)};
 const to={x:a.source+a.dir*dist,h:bottleHeight(a,dist)};
 for(const t of squad){
  if(!canIntercept(t))continue;
  const hit=flightContact(from,to,t,26,9);
  if(hit&&(!a.contact||hit.part<a.contact.part)){a.contact=hit;a.victim=t}
 }
 a.distance=a.contact?start+(dist-start)*a.contact.part:dist;a.mark=a.source+a.dir*a.distance;
 if(a.victim){a.target=a.victim;a.wind=a.t}
}
function drawBottle(f,a){
 if(a.t<a.releaseAt)return;
 const p=sat((a.t-a.wind)/.2),y=f.floor-bottleHeight(a,a.distance);
 ctx.save();
 for(let j=1;j<=7;j++){
  const d=a.distance-j*6;if(d<31)break;
  ctx.globalAlpha=(1-p)*(8-j)*.10;ctx.fillStyle=j%2?aqua:white;
  ctx.fillRect(a.source+d*a.dir,f.floor-bottleHeight(a,d)+Math.sin(j*4+time*21)*5,7,3)
 }
 if(!a.fired){
  ctx.globalAlpha=1;ctx.translate(a.mark,y);ctx.scale(a.dir,1);ctx.rotate((a.t-a.releaseAt)*15);
  poseGear(3,-14,0,0,.75)
 }else if(a.victim){
  ctx.globalAlpha=1-p;
  for(let i=0;i<10;i++){
   ctx.fillStyle=i%2?white:aqua;
   ctx.fillRect(a.mark+Math.cos(i*.628)*p*46,y+Math.sin(i*.628)*p*46,4,7)
  }
 }
 ctx.restore()
}
// The returning fish turns at the follow-up beat, then flies back to the hand.
function fishReturn(a,p){
 const hold=.19/a.recovery;
 return ease(sat((p-hold)/(1-hold)))
}
function drawThrow(f,a){
 if(a.bottle){drawBottle(f,a);return}
 const id=a.gear,fall=id===2,u=sat(a.t/a.wind),p=sat((a.t-a.wind)/a.recovery);
 const origin=a.source+a.dir*31;
 const land=a.mark-a.dir*(fall?6:12);
 const back=a.fx==='returnFish'?fishReturn(a,p):0;
 const point=q=>{
  const v=flightCurve(q);
  const xx=origin+(land-origin)*(fall?ease(sat(q*1.44)):v);
  return [xx,-49-4*(fall?146:id===4?34:65)*q*(1-q)]
 };
 ctx.save();
 if(!a.fired){
  for(let i=5;i>0;i--){
   const [x,y]=point(sat(u-i*.04));ctx.fillStyle=weapons[id][6];ctx.globalAlpha=(6-i)*.12;
   ctx.fillRect(x-2,y-2,4,4)
  }
 }
 const [x,y]=point(u);
 ctx.globalAlpha=id===4?1:1-ease(sat((p-.16)/.44));
 poseGear(id,x+(origin-x)*back,y+16*Math.sin(back*Math.PI)-Math.sin(p*Math.PI)*7,fall?-.2*(1-u):u*6.28+(id===4?p:back)*6.28,.76+(fall?.68:.17)*u,a.dir);
 if(a.fired&&p<.43){
  ctx.globalAlpha=1-p/.43;
  if(fall){ctx.strokeStyle=gold;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,-4,20+p*145,5+p*23,0,0,Math.PI*2);ctx.stroke()}
  if(id===3)for(let i=0;i<9;i++){
   ctx.fillStyle=i%2?white:aqua;ctx.fillRect(x+Math.cos(i*.698)*p*104,y+Math.sin(i*.698)*p*105,4,7)
  }
 }
 ctx.restore()
}
function airAttack(f,a,x,y){
 const v=sat(a.t/a.wind),p=sat((a.t-a.wind)/a.recovery),kick=a.frame===2;
 if(v<.48)return;
 ctx.save();ctx.translate(x,-y);ctx.scale(f.face,1);
 const tx=Math.max(58,(a.mark-x)*f.face),ty=y+13;
 ctx.globalAlpha=sat((v-.48)*3)*(1-p);
 if(kick){
  for(let j=0;j<7;j++){
   ctx.fillStyle=j%2?'#ff7829':gold;
   ctx.fillRect(29-j*6,-14-j*8+Math.sin(j+time*28)*5,12-j,6)
  }
  if(a.fired){ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(tx,y,12+p*70,6+p*12,0,0,Math.PI*2);ctx.stroke()}
 }else{
  ctx.translate(53,-13);ctx.rotate(Math.atan2(ty,tx-53));
  const len=Math.hypot(tx-53,ty)*sat((v-.55)/.45);
  ray(0,0,len,8*(1-p),blue)
 }
 ctx.restore()
}
function specialArt(f,a,x,y){
 const u=sat(a.t/a.wind),p=sat((a.t-a.wind)/a.recovery),d=f.face;
 const color=a.gear?weapons[a.gear][6]:gold;
 if(a.fixed&&a.fx!=='bolt'){drawThrow(f,a);return}
 ctx.save();ctx.translate(x,-y);ctx.scale(d,1);
 const r=a.reach-a.dash,t=sat((u-.46)/.54),alpha=(1-p)*t;
 ctx.globalAlpha=alpha;
 switch(a.fx){
  case 'heavyPunch':{
   const front=22+46*ease(t),impact=sat(p*2.6);
   ctx.globalAlpha=alpha*(1-impact);
   for(let i=-2;i<=2;i++){
    ctx.fillStyle=i%2?white:gold;
    ctx.fillRect(front-38,-63+5*i,40-Math.abs(i)*7,3)
   }
   sweepArc(front-8,-59,13+impact*26,-1.42,2.84,white,4);
   if(a.fired)sweepArc(front,-59,8+impact*31,0,Math.PI*2,gold,3);
   break
  }
  case 'rush':case 'jet':case 'spear':
   for(let i=0;i<5;i++){
    const end=a.fx==='spear'?r:88;
    ctx.fillStyle=i%2?white:color;ctx.fillRect(end*t-8,-43-4*i,-Math.min(48+i*4,r*.46)*t,1+i%2)
   }
   if(a.fx==='jet')poseGear(3,-34,-43,-.35,.67,-1);
   break;
  case 'whirl':case 'pinwheel':case 'tide':{
   const angle=(u+p)*Math.PI*2;
   for(let j=0;j<2;j++){
    ctx.strokeStyle=j?white:color;ctx.lineWidth=j?2:5;ctx.beginPath();
    ctx.ellipse(0,a.fx==='tide'?-18:-48,r*.86,19+j*7,-.08,angle+j*2.9,angle+j*2.9+2.56);ctx.stroke()
   }
   if(a.fx==='pinwheel')poseGear(5,17,-58,angle,1.45);
   if(a.fx==='tide')poseGear(4,61,-24,angle,1.05);
   break
  }
  case 'slide':poseGear(1,46,-16,.08,1);ctx.fillStyle=gold;ctx.fillRect(-81,-6,140,3);break;
  case 'bass':
   for(let i=0;i<3;i++){ctx.strokeStyle=i%2?white:gold;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,-3,r*u*(1-i*.14),24+i*6,0,-1.57,0);ctx.stroke()}
   poseGear(2,30,-59,-.2,.84);break;
  case 'mirror':case 'echo':
   ctx.globalAlpha=alpha*.52;
   drawFighter(0,a.frame,(a.fx==='mirror'?a.source:a.mark)*d-x*d+(a.fx==='echo'?48:0),-4,-1,107);
   ctx.globalAlpha=alpha;sweepArc(48,-50,59,-1.7+p*2,2.7,color,5);break;
  case 'bolt':case 'quake':{
   const root=a.fx==='bolt'?(a.mark-x)*d:32;
   ctx.beginPath();ctx.moveTo(root,-185);
   for(let j=0;j<9;j++)ctx.lineTo(root+Math.sin(19*j+Math.floor(a.t*16))*15,-171+j*20);
   ctx.lineTo(root,0);ctx.strokeStyle=color;ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle=white;ctx.lineWidth=2;ctx.stroke();
   if(a.fx==='quake')for(let side of [-1,1])ray(0,-7,side*r*u,7,color);break
  }
 }
 ctx.restore()
}
function moveList(){
 return '<div class="moveList"><b>装备</b><b>特殊</b><b>↑ 特殊</b><b>↓ 特殊</b>'+catalogGear.map(i=>[weapons[i][0],moveset[i][0][0],skyNames[i],moveset[i][1][0]].map(name=>'<span>'+name+'</span>').join('')).join('')+'</div>'
}
let returns=[];
function reflectShot(f,t,a){
 const x=a.contact?.x??t.x,dist=Math.abs(f.x-x);
 const origin=a.contact?a.contact.h-56:altitude(t);
 returns.push({x,to:f.x,base:altitude(f),origin,from:t,target:f,fx:a.fx,id:a.gear,t:0,duration:(.18+dist/650)/flightRate,dmg:Math.max(1,round(a.dmg*.5))})
}
function returnPoint(r,u){
 return {x:r.x+(r.to-r.x)*u,h:r.origin+(r.base-r.origin)*u+56+22*Math.sin(u*Math.PI)}
}
function updateReturns(dt){
 for(let j=returns.length-1;j>=0;j--){
  const r=returns[j],f=r.target;
  const prev=returnPoint(r,flightCurve(sat(r.t/r.duration)));
  r.t+=dt;
  const point=returnPoint(r,flightCurve(sat(r.t/r.duration)));
  const hit=canIntercept(f)&&flightContact(prev,point,f,32,12);
  if(!hit&&r.t<r.duration)continue;
  returns.splice(j,1);
  if(!hit)continue;
  const dir=Math.sign(r.to-r.x)||1;
  interruptHit(f,dir,.18);if(f===hero)hero.lastAttacker=r.from;loseHP(f,r.dmg);f.flash=.055;
  burstFX(hit.x,hit.h,aqua,dir,.85);pop(f.x,altitude(f)+115,'−'+r.dmg,aqua);sparks(hit.x,hit.h,aqua);tone(440,190);
  hud();resolve();if(mode!=='play'||intro>0)return
 }
}
function drawReturns(){
 for(const r of returns){
  const p=sat(r.t/r.duration),u=flightCurve(p),{x,h}=returnPoint(r,u),y=-h;
  ctx.save();
  for(let i=1;i<=6;i++){
   const tail=returnPoint(r,flightCurve(sat(p-i*.014/r.duration)));
   ctx.globalAlpha=.7-i*.1;ctx.fillStyle=aqua;ctx.fillRect(tail.x-2,-tail.h-1,5,3)
  }
  ctx.globalAlpha=1;
  if(isNote(r.fx)||r.fx==='noteRise')musicGlyph(x,y,aqua,u*5);
  else if(r.id)poseGear(r.id,x,y,u*7,.78,Math.sign(r.to-r.x)||1);
  else orb(x,y,13,r.fx==='redOrb'?coral:aqua,u*8);
  ctx.restore()
 }
}
function actionPose(a){
 if(!a)return 6;
 const wind=sat(a.t/a.wind),p=sat((a.t-a.wind)/a.recovery);
 if(a.step&&a.frame===2){
  if(wind<.5||p>.68)return 3;
  if(a.step===3)return wind<.8||p>.44?6:8;
  if(a.step===2)return 4;
  return a.type==='低'?5:wind<.8?3:4
 }
 if(a.air)return wind<.36||p>.78?6:a.frame===1?7:8;
 if(a.frame===1)return wind<.68?0:p<.36?1:2;
 if(a.type==='低')return wind<.6||p>.7?3:5;
 return wind<.65||p>.62?3:4
}

const skyNames=['破空拳','扫帚卷云','高音升阶','冰泉喷发','跃浪飞鱼','挑星枪','映月斩','引雷升刃','挑卷上击'];
function useSkill(t,aim){
 const h=hero;
 if(h.skillCD||h.energy<specialCost)return;
 let m=moveset[weapon][aim>0?1:0];
 if(aim<0)m=[skyNames[weapon],1,13+(weapon%3),134,.22,'高',0,weapon===3?'frost':'rising',.38];
 if(aim>0)m=[m[0],2,m[2],Math.max(131,m[3]-m[6]),m[4],'低',0,m[7],m[8]];
 if(weapon===exam)m=[aim<0?skyNames[exam]:m[0],1,6,aim?132:137,.18,aim>0?'低':'中',aim?0:43,'examSlap',.29];
 else if(weapon){m=m.slice();m[2]=round(m[2]*1.1)}
 resetChain();h.crouch=false;
 attack(h,m,t);const a=h.attack;
 a.aim=aim;a.special=true;a.step=0;
 h.skillCD=playerStats().skill;h.energy-=specialCost;hud();
 tone(aim<0?180:380,aim<0?595:135,.16,'triangle',.06)
}
function directionalArt(f,a,x,y){
 const up=a.aim<0,c=weapons[a.gear][6],u=sat(a.t/a.wind),fade=1-sat((a.t-a.wind)/a.recovery);
 const target=a.target,delta=altitude(target)-altitude(f);
 const end=up?-Math.max(136,Math.min(196,delta)):Math.max(45,Math.min(205,-delta));
 const dx=clamp((target.x-x)*f.face,20,a.reach),k=ease(sat((u-.26)/.74));
 ctx.save();ctx.translate(x,-y-52);ctx.scale(f.face,1);
 for(let j=6;j>=0;j--){
  const q=sat(k-j*.067),px=24+(dx-24)*q+Math.sin(q*Math.PI)*18,py=end*q;
  ctx.globalAlpha=fade*(1-j*.125);
  if(j===0&&a.gear)orb(px,py,16,c,time*7);
  else if(j===0)orb(px,py,11,c,time*8);
  else{ctx.fillStyle=j%2?c:white;ctx.fillRect(px-6,py-6,14-j,16-j)}
 }
 if(a.fired){
  ctx.globalAlpha=fade;
  sweepArc(dx,end,12+(1-fade)*50,0,6.284,c,4*fade+.1)
 }
 ctx.restore()
}

function kickTrail(f,a,x,y){
 const u=sat(a.t/a.wind),p=sat((a.t-a.wind)/a.recovery);
 if(u<.44||p>.55)return;
 const progress=ease(sat((u-.44)/.56)),power=a.step===3,c=a.gear?weapons[a.gear][6]:gold;
 const r=a.reach-a.dash-13,low=a.type==='低';
 ctx.save();ctx.translate(x,-y-(low?20:46));ctx.scale(f.face,1);
 ctx.globalAlpha=progress*(1-p/.55);
 if(a.step===1){
  for(let j=-1;j<=1;j++)ray(32,j*6,32+(r-32)*progress,2,j?c:white)
 }else{
  ctx.scale(1,power?.83:.47);
  for(let i=0;i<(power?4:2);i++){
   const length=progress*(power?1.64:1.2);
   sweepArc(0,0,r-i*5,power?-1.24:.3-length,length,i%2?white:c,power?5-i:3-i)
  }
 }
 ctx.restore()
}
