'use strict';
// Name, effect, damage, reach, windup, recovery, color and move type.
const weapons=[
 ['徒手','重拳击退近敌',6,95,.075,.175,'#ffe18f','jab'],
 ['扫把','横扫两侧，击退近敌',9,142,.14,.26,'#ffb544','sweep'],
 ['钢琴','从上方砸落，直接击倒',16,215,.42,.52,'#ffd269','slam'],
 ['塑料饮料瓶','普通攻击近身挥瓶，特殊技向前投出冰瓶',7,256,.16,.34,'#69dcff','ice'],
 ['咸鱼','两面拍击，叠加失衡',10,115,.12,.26,'#a4e3f9','fish'],
 ['流霞双刃枪','双头贯穿，向前突进',11,179,.19,.29,'#fc7961','lance'],
 ['琉光镜剑','闪到对手身后斩击',10,188,.15,.33,'#78f9df','blink'],
 ['暮雷阔剑','紫电重斩，消耗 2 点体力',15,140,.22,.34,'#d09aff','thunder'],
 ['优绩主义','挥卷命中后无敌连扇六次，必杀会撕碎试卷',9,119,.115,.22,'#ffce80','paper']
];
// Slot 2 is reserved for Liang's piano sprite.
const playerGear=weapons.map((_,i)=>i).filter(i=>i!==2&&i!==8);
const catalogGear=[...playerGear,8];
let inventory=[],weapon=0;
const gearIcons=[];
function gearShape(g,id){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function poly(c,...v){g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.strokeStyle=ink;g.lineWidth=2;g.stroke();g.fillStyle=c;g.fill()}
 const c=weapons[id][6];
 if(id===8){examPaper(g);return}
 if(id===1){
  rect(-15,-3,56,6,ink);rect(-14,-1,55,2,'#d18042');
  poly(c,34,-5,59,-12,59,12,34,5);rect(36,-6,4,12,'#e95137');
  for(let i=-1;i<=1;i++)rect(45,i*5,14,2,'#a95828')
 }else if(id===2){
  rect(-23,-27,64,47,ink);rect(-20,-24,58,29,'#543451');rect(-16,-20,50,19,'#291b3d');rect(-20,-6,58,2,c);
  for(let i=-19;i<37;i+=6){rect(i,4,5,12,white);rect(i+4,4,3,6,ink)}
  for(let x of [-21,32])rect(x,20,7,7,ink)
 }else if(id===3){
  poly('#baf6ff',-10,-5,1,-6,8,-12,36,-12,40,-9,40,9,36,12,8,12,1,6,-10,5);
  rect(-13,-7,7,14,'#e73745');rect(11,-12,16,24,'#2478dd');rect(16,-6,4,12,white);rect(5,-9,30,3,'#ffffffa8')
 }else if(id===4){
  poly('#5688b0',-10,-13,8,0,-10,13,-7,0);poly(c,2,0,18,-11,35,-11,47,0,35,11,18,11);
  rect(33,-6,5,5,ink);rect(13,3,18,4,white);rect(22,-3,4,5,'#4c74aa')
 }else if(id>=5){
  rect(-20,-3,66,6,ink);rect(-19,-1,65,2,gold);
  if(id===5)poly(c,-34,0,-16,-7,-19,0,-16,7);
  let h=id===7?14:8;
  poly(c,8,0,18,-h,44,-h,63,0,44,h,18,h);
  poly(white,17,0,38,-3,56,0,38,3);
  poly(gold,4,-15,18,-6,24,0,18,6,4,15,10,0);rect(12,-3,6,6,c)
 }else{
  rect(-8,-12,31,24,ink);rect(-5,-9,25,18,'#ff9b60');rect(-2,-8,20,6,'#ffe8ae');
  rect(-11,3,10,11,'#ba3431')
 }
}
function icon(id){
 const c=surface(100,64),g=c.getContext('2d');g.translate(id===5?36:32,32);gearShape(g,id);return c
}
function reward(){
 const pool=playerGear.filter(i=>i&&!inventory.includes(i));
 const id=pool.length?pool[Math.floor(Math.random()*pool.length)]:playerGear[1+Math.floor(Math.random()*(playerGear.length-1))];
 if(!inventory.includes(id))inventory.push(id);
 drops.push(id);return id
}
const consumables=[['赵逢奥的蛋','无敌 5 秒'],['720bpm','移速提高 50%，持续 10 秒'],['缓考成功','恢复 50% 最大体力']];
let items=[false,false,false],itemStart=[],shield=0,haste=0,selection=0;
function equipUI(){
 const b=$('#equip');b.textContent='';b.append(icon(weapon),weapons[weapon][0]);
 b.title=moveset[weapon].map(m=>m[0]).join(' / ');
 $('#selectGear').textContent=weapon?weapons[weapon][0]:'选择武器';
 if(mode==='result')$('#more').textContent='选择武器 · '+weapons[weapon][0]
}
function selectWeapon(){
 if(!['home','result'].includes(mode))return;
 const catalog=$('#catalog');catalog.textContent='';
 function pick(id){
  selection=id;
  all('#catalog button').forEach((b,i)=>b.setAttribute('aria-pressed',catalogGear[i]===id?'true':'false'));
  const [a,b]=moveset[id];
  $('#preview').innerHTML='<strong>'+weapons[id][0]+'</strong> · '+weapons[id][1]+'<br>前 '+a[0]+'　↑ '+skyNames[id]+'　↓ '+b[0]+'<br>消耗 30 能量 · 冷却 1.5 秒（梁楚桐战 1.4 秒） · 必杀技 '+arts[id][0]
 }
 readMerit();
 if(weapon===exam&&!merit.owned)weapon=0;
 catalogGear.forEach(i=>{
   const name=weapons[i][0];
   const b=document.createElement('button');b.disabled=i===exam?!merit.owned:!!(i&&mode!=='home'&&!inventory.includes(i));
   b.append(icon(i),i===exam&&!merit.owned?(merit.spent?'无伤取回':'优绩主义 '+merit.clears+'/3'):name);b.onclick=()=>pick(i);catalog.append(b)
 });
 pick(weapon);$('#arsenal').showModal()
}
$('#selectGear').onclick=selectWeapon;
$('#confirm').onclick=()=>{readMerit();weapon=selection===exam&&!merit.owned?0:selection;equipUI();$('#arsenal').close()};
function useItem(i){
 if(mode!=='play'||sequence||intro>0||isHooked()||!items[i]||!hero.hp||superMove)return;
 if(i===2&&hero.hp===hero.max){pop(hero.x,136,'体力已满',gold);return}
 items[i]=false;
 if(i===0)shield=5;
 if(i===1)haste=10;
 if(i===2){const old=hero.hp;hero.hp=Math.min(hero.max,old+Math.ceil(hero.max/2));pop(hero.x,142,consumables[i][0]+' +'+(hero.hp-old),'#5effb8',14);hud()}
 else pop(hero.x,143,consumables[i][0],blue);
 melody([550,880]);itemUI()
}
let itemStamp='';
function itemUI(){
 const stamp=items.join('')+'|'+Math.ceil(shield)+'|'+Math.ceil(haste);
 if(stamp===itemStamp)return;itemStamp=stamp;
 const bar=$('#items');bar.textContent='';
 consumables.forEach(([name,desc],i)=>{
  const active=i===0?shield:i===1?haste:0;
  if(!items[i]&&!active)return;
  const b=document.createElement('button');b.title=name+' · '+desc+' · '+(i+1);b.textContent=active?Math.ceil(active)+'s':name;b.setAttribute('aria-label',b.title);
  b.disabled=!!active;b.dataset.index=i;b.dataset.shortcut=i+1;b.setAttribute('aria-keyshortcuts',String(i+1));b.onclick=()=>useItem(i);bar.append(b)
 })
}

// Each pair shares the three-hit counter, but uses its own tempo and reach.
const weaponBasics={
 8:[['卷边点刺','反手批改','满绩重拍'],['夹卷前踢','抽卷侧踢','落笔回旋踢'],11,126,.153,'中',24,'examKick',.27],
 1:[['扫帚横抡','反手扫','大回旋'],['扫帚绊脚','低身回扫','卷尘踢'],10,144,.16,'低',27,'brushKick',.28],
 3:[['瓶身直击','反手横敲','高压喷击'],['汽水弹踢','瓶盖连射','高压爆踢'],9,162,.13,'中',24,'fizzKick',.23],
 4:[['咸鱼拍击','反手鱼拍','巨浪重拍'],['鱼尾踢','浪花踢','浪涌翻踢'],11,128,.17,'中',26,'tailKick',.28],
 5:[['直刺','回马枪','贯星刺'],['枪托横踢','旋杆踢','破阵飞踢'],12,166,.18,'中',42,'poleKick',.3],
 6:[['镜刃横切','折光上斩','残镜斩'],['镜影踢','折返踢','碎镜连踢'],10,149,.12,'中',46,'mirrorKick',.24],
 7:[['紫电斩','回身劈','落雷斩'],['震雷踏','电弧踢','裂地重踏'],14,143,.205,'低',26,'stormKick',.34]
};
function armedBasic(id,kick,step,base){
 const [punches,kicks,...params]=weaponBasics[id];
 let m=kick?['',2,...params]:base.slice();
 // Teleportation, freezing throws and returning projectiles belong to specials.
 if(!kick&&id===3)m=['',1,7,step===3?162:106,.13,'中',18,'bottleJab',.21];
 if(!kick&&id===6)m=['',1,10,133,.135,'中',28,'glassCut',.24];
 m[0]=(kick?kicks:punches)[step-1];
 return m
}
function weaponImpact(a,x,y,dir,color){
 const id=a.gear,heavy=a.step===3,kick=a.frame===2;
 const pitch=[0,360,260,1080,205,785,1260,475,815][id]*(kick?.79:1)*(heavy?.73:1);
 tone(pitch,pitch*.29,.106,id===4?'sine':'triangle',.077);
 tone(pitch*1.56,75,heavy?.19:.112,id===3||id===6?'sine':'square',.028,.024);
 stop=Math.max(stop,heavy?.084:kick?.058:.048);
 shake=Math.max(shake,heavy?5.7:3.4);
 for(let i=0;i<(heavy?10:6);i++){
  const life=.12+.03*(i%4),speed=96+25*i;
  effects.push({x,y,dx:dir*speed*(.5+.4*Math.cos(i)),dy:speed*Math.sin(i*2.4),size:i%3+2,color:i%2?color:white,life,max:life})
 }
}
// Local coordinates use the supporting foot as ground. Each pose sets the hand,
// shaft angle, weight transfer, hip drop and leading ankle. The off-hand follows the shaft.
const stances={
 8:{grip:[20,-45,-.18,1,0,24,-6],two:0,scale:.96,load:-1.7,
    fist:[[45,-60,-.11,12,2],[42,-62,.32,7,1],[49,-49,.54,16,8]],
    boot:[[5,-59,-.34,-5,4,58,-29],[3,-44,-1.02,-8,2,67,-43],[8,-66,-.71,-6,-4,67,-58]],cast:[48,-65,.08,12,3]},
 1:{grip:[12,-44,-1.04,2,1,29,-6],two:18,scale:1.18,load:-1.63,
    fist:[[35,-50,.05,11,4],[28,-43,-.46,6,6],[39,-33,.22,15,8]],
    boot:[[10,-48,-1.43,-4,5,61,-14],[2,-49,-1.85,-7,9,65,-20],[13,-56,-1.56,-8,3,68,-30]],cast:[25,-46,.16,8,6]},
 3:{grip:[28,-49,-1.27,-1,0,23,-6],two:0,scale:.68,load:-2.4,
    fist:[[48,-56,-.15,9,0],[35,-45,-.7,4,4],[47,-52,.06,14,6]],
    boot:[[2,-45,-1.1,-6,0,56,-44],[15,-57,-.32,-4,2,61,-35],[0,-57,-1.85,-10,-3,57,-65]],cast:[42,-55,-.32,13,4]},
 4:{grip:[19,-37,.31,4,3,32,-6],two:0,scale:1.02,load:-1.92,
    fist:[[42,-46,.27,12,6],[31,-54,-.42,7,0],[39,-42,.47,17,8]],
    boot:[[18,-54,-1.63,-5,2,57,-37],[0,-46,-2.56,-6,5,66,-26],[-8,-47,-2.85,-10,0,63,-52]],cast:[44,-47,-.24,11,2]},
 5:{grip:[9,-39,-.18,6,4,34,-6],two:23,scale:1.22,load:-.45,
    fist:[[32,-53,-.04,14,4],[23,-42,-.26,9,6],[42,-55,0,17,5]],
    boot:[[11,-50,-1.5,-3,2,62,-35],[0,-37,-2.87,-6,3,66,-41],[13,-57,-1.35,0,-6,72,-52]],cast:[44,-50,-.04,17,7]},
 6:{grip:[24,-43,-.73,0,0,26,-6],two:0,scale:.97,load:-2.12,
    fist:[[42,-50,-.05,10,1],[37,-53,-.77,7,0],[45,-39,.23,13,7]],
    boot:[[4,-48,-2.3,-6,1,62,-48],[-4,-43,-2.7,-8,0,59,-59],[9,-57,-1.8,-8,-5,72,-42]],cast:[40,-39,.37,16,10]},
 7:{grip:[26,-43,-1.12,4,6,35,-6],two:13,scale:1.08,load:-2.23,
    fist:[[34,-41,.21,14,7],[25,-47,-.43,8,5],[36,-30,.31,15,11]],
    boot:[[8,-56,-1.9,3,7,54,-10],[15,-46,-1.48,-6,6,59,-26],[2,-50,-2.01,6,12,63,-8]],cast:[34,-31,.43,14,10]}
};
const legColors=[
 ['#242340','#484c77','#da2639'],['#221932','#473148','#392339'],
 ['#ffe2d3','#fff2de','#76bade'],['#52332f','#996128','#f3aa20'],
 ['#162240','#315b82','#99e8ff'],['#151932','#485584','#d8eeff']
];
function jointLine(points,width,color){
 ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=width;
 ctx.beginPath();ctx.moveTo(round(points[0]),round(points[1]));
 for(let i=2;i<points.length;i+=2)ctx.lineTo(round(points[i]),round(points[i+1]));
 ctx.stroke()
}
function bootLeg(id,hx,hy,ax,ay,bend,tilt=0){
 const [dark,light,shoe]=legColors[id],w=id===2?10:id===3?12:16;
 const kx=(hx+ax)*.5+bend,ky=(hy+ay)*.5-Math.max(0,-ay-10)*.18;
 const path=[hx,hy,kx,ky,ax,ay];
 jointLine(path,w+5,ink);jointLine(path,w,dark);
 jointLine([hx,hy-4,kx+2,ky-3,ax+2,ay-2],w*.38,light);
 if(!id)jointLine([hx-4,hy-3,kx-5,ky,ax-4,ay],2.5,white);
 ctx.save();ctx.translate(round(ax),round(ay));ctx.rotate(tilt);
 ctx.fillStyle=ink;ctx.fillRect(-10,-6,20,11);ctx.fillRect(-10,-2,25,9);
 ctx.fillStyle=shoe;ctx.fillRect(-7,-4,15,8);ctx.fillRect(5,0,7,4);
 ctx.fillStyle=white;ctx.fillRect(-7,3,19,2);ctx.fillRect(1,-3,5,2);ctx.restore()
}
// Follow actual ground travel, including partial stick input and blocked movement.
function strideStep(f,from,dt){
 const travel=(f.x-from)*f.face;
 const moving=f.walk&&!f.y&&!f.down&&!f.stun&&!f.evade&&!f.attack&&!f.guard&&!f.pass&&Math.abs(travel)>.001;
 const pace=moving?Math.min(1,Math.abs(travel)/(dt*205)):0;
 f.gaitMix+= (pace-f.gaitMix)*(1-Math.exp(-dt*(moving?29:22)));
 if(f.gaitMix<.015)f.gaitMix=0;
 if(!moving)return;
 f.travelDir=Math.sign(travel);
 const length=f.id===4?92:f.id===3?68:80;
 f.stride=(f.stride+travel/length+1)%1
}
function gait(f,stance=23){
 const p=f.stride,m=f.gaitMix,front=p<.5;
 // The planted foot travels backward in local space while the other passes it.
 const u=(p%.5)*2,load=Math.sin(u*Math.PI);
 const swing=(ease(u)*2-1)*17*m,plant=(1-2*u)*17*m;
 const span=stance+(15-stance)*m;
 const lift=m*load*load;
 return {front:span+(front?swing:plant),rear:-span+(front?plant:swing),
  fy:-6-(front?12:0)*lift,ry:-6-(front?0:12)*lift,
  bob:3.2*lift,lean:m*f.travelDir,roll:Math.sin(2*Math.PI*p)*m,
  toe:(front?1:-1)*lift*(.28-.53*u)}
}
function drawStride(f,id,size,x){
 const s=sprites[id][0],w=round(s.w*size/224),h=round(s.h*size/224);
 const g=gait(f),hip=-h*(id===3?.19:.25)-g.bob;
 ctx.save();ctx.translate(round(x),-round(f.y));ctx.scale(f.face,1);
 const k=size/110;ctx.scale(k,k);
 bootLeg(id,-8,hip/k,g.rear,g.ry,3+(-g.ry-6)*.65,g.ry<-6?-g.toe:0);
 bootLeg(id,9,hip/k,g.front,g.fy,7+(-g.fy-6)*.65,g.fy<-6?g.toe:0);
 ctx.scale(1/k,1/k);
 const crop=id===3?.83:id===2?.79:.743;
 ctx.translate(0,-g.bob);ctx.rotate(.054*g.lean+.019*g.roll);
 ctx.drawImage(s.img,0,0,s.img.width,round(s.img.height*crop),-round(w/2),-h,w,round(h*crop));
 ctx.restore()
}
function armedPose(f,a,id){
 const spec=stances[id],v=spec.grip.slice(),walking=!a&&f.gaitMix&&!f.y&&!f.guard&&!f.parry&&!f.crouch;
 let load=0,drive=0,recover=0,rear=-v[5],ry=-6;
 if(walking){
  const g=gait(f,v[5]);v[5]=g.front;rear=g.rear;v[6]=g.fy;ry=g.ry;
  v[0]+=g.lean*3-g.roll*3;v[1]-=g.bob*.78+g.roll*2;
  v[3]+=g.lean*4+g.roll*1.5;v[4]-=g.bob;v[2]-=g.roll*.085
 }else if(f.guard||f.parry){v[0]=22;v[1]=-46;v[2]=-1.36;v[4]+=6}
 else if(f.crouch){v[4]=19;v[1]+=17;v[2]=-.38;v[5]+=5}
 else if(!a){v[1]+=Math.sin(time*4)*1.6;v[4]+=Math.sin(time*4)*1.1}
 if(f.y){ry=-17;rear=-19;v[5]=22;v[6]=-27}
 if(a){
  const u=sat(a.t/(a.bottle?a.releaseAt:a.wind)),p=sat((a.t-a.wind)/a.recovery),kick=a.frame===2;
  const back=a.step===2,heavy=a.step===3;
  recover=ease(sat((p-.11)/.89));
  load=Math.sin(Math.PI*sat(u/.68))*(1-recover);
  drive=ease(sat((u-.32)/.68))*(1-recover);
  let pose=a.special?spec.cast:kick?spec.boot[(a.step||1)-1]:spec.fist[(a.step||1)-1];
  if(a.aim<0||a.up)pose=[25,-72,-1.12,1,-3,31,-22];
  else if(a.aim>0)pose=[27,-30,.98,8,11,41,-13];
  else if(a.air)pose=kick?[5,-41,-2.1,-7,3,48,-4]:[39,-44,.67,12,2,26,-19];
  else if(!a.step&&!a.special&&a.type==='低')pose=kick?[8,-29,-1.88,-6,17,67,-8]:[31,-26,.29,13,16];
  if(a.extra)pose=a.route.branch.high?(a.extra===4?[10,-48,-1.38,-3,1,52,-50]:[20,-51,-1.28,-9,-6,63,-66]):(a.extra===4?[37,-30,.18,14,10]:[43,-23,.38,17,14]);
  for(let j=0;j<pose.length;j++)v[j]+=(pose[j]-v[j])*drive;
  v[0]-=load*(back?7:15);v[1]+=load*(kick?2:back?10:-9);
  v[2]+=load*((back&&!kick?.72:spec.load)-spec.grip[2]);
  v[3]-=load*(heavy?10:6);v[4]+=load*(heavy?8:4);
  if(kick){v[5]-=load*9;v[6]-=load*22;rear+=drive*14}
  if(a.flow){
   const mix=1-ease(sat(u/.78));
   v[0]+=mix*(a.flow===2?-7:11);v[1]-=mix*5;v[3]+=mix*(a.flow===2?-4:6);
   if(a.flow===2){v[6]-=mix*13;v[5]+=mix*8}
  }
  if(a.fx==='whirl')v[2]-=Math.PI*2*ease(sat((u+p*.65)/1.42));
  if(a.fx==='bolt')v[2]-=.66*load;
  if(a.bottle)v[0]-=10*drive
 }
 return {v,load,drive,recover,rear,ry}
}
function sleeve(sx,sy,hx,hy,near){
 const reach=Math.hypot(hx-sx,hy-sy),bend=Math.sqrt(Math.max(0,22*22-reach*reach*.25));
 const ex=(sx+hx)*.5-bend*.52,ey=(sy+hy)*.5+bend*.83;
 const path=[sx,sy,ex,ey,hx,hy];
 jointLine(path,20,ink);jointLine(path,15,near?'#be1729':'#881434');
 jointLine([sx,sy-4,ex,ey-4,hx,hy-4],5,near?'#fc4633':'#e02a32');
 jointLine([sx,sy-5,ex,ey-5,hx,hy-5],2,white)
}
function knuckles(x,y){
 x=round(x);y=round(y);
 ctx.fillStyle=ink;ctx.fillRect(x-8,y-7,16,15);ctx.fillRect(x-6,y-9,12,18);
 ctx.fillStyle='#ef854f';ctx.fillRect(x-6,y-5,12,11);
 ctx.fillStyle='#ffcca1';ctx.fillRect(x-5,y-6,10,8);
 ctx.fillStyle='#fff1bb';ctx.fillRect(x-4,y-5,6,2)
}
function drawEquipped(f,a,id){
 const spec=stances[id],{v,load,drive,recover,rear,ry}=armedPose(f,a,id);
 const [gx,gy,angle,lean,drop,foot,fy]=v,kick=a?.frame===2;
 const hip=lean*.42,hy=-32+drop,shoulder=lean,sy=hy-22;
 const two=spec.two&&!(a?.fixed&&id!==7),reach=two?spec.two*spec.scale:0;
 const ox=two?gx+Math.cos(angle)*reach:lean+17-drive*18;
 const oy=two?gy+Math.sin(angle)*reach:sy+4+load*5;
 const color=weapons[id][6],throwing=a?.special&&(a.fx==='burstIce'||a.fx==='returnFish');
 ctx.save();ctx.translate(round(f.x),-round(f.y));ctx.scale(f.face,1);
 if(a?.step&&drive>.04){
  ctx.save();ctx.globalAlpha*=drive*.81;
  const reach=a.reach-a.dash-10;
  if(!kick){
   if(id===5||id===3){
    const end=gx+Math.cos(angle)*32;
    for(let i=-2;i<=2;i++)ray(end,gy+i*4,end+(reach-end)*drive,2,i?color:white)
   }else{
    ctx.save();ctx.translate(gx,gy);ctx.scale(1,id===1?.48:.82);
    for(let j=0;j<3;j++)sweepArc(0,0,Math.max(15,reach-gx-j*5),angle-(a.step===2?.15:1.24),1.46*drive,j===1?white:color,4-j);
    ctx.restore()
   }
  }
  if(id===7)for(let j=0;j<7;j++){
   const x=22+j*11;ctx.fillStyle=j%2?white:color;ctx.fillRect(x,(kick?fy:gy)+Math.sin(28*time+7*j)*7,10,3)
  }
  if(id===1||id===4||id===3)for(let i=0;i<8;i++){
   ctx.fillStyle=i%2?color:white;ctx.fillRect(33+8*i,(kick?fy:gy)+Math.sin(i+drive*5)*14,3,3)
  }
  ctx.restore()
 }
 bootLeg(0,hip-7,hy,rear,ry,-6+Math.max(0,-ry-6)*.6);
 bootLeg(0,hip+7,hy,foot,fy,9+load*5-(kick?drive*8:0),kick?-.92*drive:0);
 sleeve(shoulder+10,sy,ox,oy,false);
 const body=[hip,hy-1,shoulder,sy];
 jointLine(body,39,ink);jointLine(body,34,'#9e1128');
 jointLine([hip,hy-5,shoulder,sy],29,'#df2128');
 jointLine([hip+5,hy+1,shoulder+7,sy],3,ink);
 jointLine([hip+6,hy-4,shoulder+8,sy],2,white);
 jointLine([hip-14,hy+1,hip+13,hy+1],5,ink);
 ctx.fillStyle='#ffab2e';ctx.fillRect(round(hip+3),round(hy-1),6,4);
 const keyX=hip-12+Math.sin(2*Math.PI*f.stride)*f.gaitMix*3+load*4;
 sweepArc(keyX,hy+7,4,0,6.284,gold,3);
 jointLine([keyX,hy+10,keyX+2,hy+19,keyX+5,hy+18],3,gold);
 // Keep the original face and hair. The torso, limbs, hands and weapon share one pose.
 const head=sprites[0][drive>.54?1:0].img;
 ctx.save();ctx.translate(round(shoulder-3),round(sy-1));ctx.rotate((lean-3)*.011);
 ctx.beginPath();ctx.moveTo(-31,-54);ctx.lineTo(31,-54);ctx.lineTo(31,-14);ctx.lineTo(19,1);ctx.lineTo(-16,1);ctx.lineTo(-31,-18);ctx.closePath();ctx.clip();
 ctx.drawImage(head,round(head.width*.115),0,round(head.width*.675),round(head.height*.475),-31,-54,62,55);
 ctx.restore();
 sleeve(shoulder-13,sy+2,gx,gy,true);
 if(!throwing||a.bottle&&a.t<a.releaseAt){
  ctx.save();ctx.translate(round(gx),round(gy));ctx.rotate(angle);
  ctx.scale(spec.scale,spec.scale);
  if(id===1||id===5)jointLine([-17,0,40,0],6,ink);
  if(id===5){
   jointLine([-27,0,41,0],4,gold);
   ctx.translate(25,0);ctx.scale(.65,.78)
  }
  if(id===8){
   // Flex about the grip during a swing. Flip the stamp back for left-facing poses.
   const bend=(load*.34-drive*.19)*(a?.step===2?-1:1);
   ctx.transform(1,bend,0,1,0,0);
   if(f.face<0){ctx.translate(34,0);ctx.scale(-1,1)}
  }
  gearShape(ctx,id);
  if(id===7){ctx.fillStyle='#6f43ab';ctx.fillRect(15,3,26,5);ctx.fillStyle='#fff3fe';ctx.fillRect(17,-7,23,2)}
  if(id===5||id===6){ctx.fillStyle=color;ctx.fillRect(-14,-4,9,8);ctx.fillStyle=white;ctx.fillRect(-12,-3,4,2)}
  ctx.restore()
 }
 knuckles(ox,oy);knuckles(gx,gy);
 ctx.restore()
}
