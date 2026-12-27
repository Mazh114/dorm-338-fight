'use strict';
// Name, effect, damage, reach, windup, recovery, color and move type.
const weapons=[
 ['徒手','重拳击退近敌',6,95,.075,.175,'#ffe18f','jab'],
 ['扫把','横扫两侧，击退近敌',9,142,.14,.26,'#ffb544','sweep'],
 ['钢琴','从上方砸落，直接击倒',16,215,.42,.52,'#ffd269','slam'],
 ['塑料饮料瓶','投出冰瓶，冻住目标',7,256,.16,.34,'#69dcff','ice'],
 ['咸鱼','两面拍击，叠加失衡',10,115,.12,.26,'#a4e3f9','fish'],
 ['流霞双刃枪','双头贯穿，向前突进',11,179,.19,.29,'#fc7961','lance'],
 ['琉光镜剑','闪到对手身后斩击',10,188,.15,.33,'#78f9df','blink'],
 ['暮雷阔剑','紫电重斩，消耗 2 点体力',15,140,.22,.34,'#d09aff','thunder']
];
// Slot 2 is reserved for Liang's piano sprite.
const playerGear=weapons.map((_,i)=>i).filter(i=>i!==2);
let inventory=[],weapon=0;
const gearIcons=[];
function gearShape(g,id){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function poly(c,...v){g.beginPath();g.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.strokeStyle=ink;g.lineWidth=2;g.stroke();g.fillStyle=c;g.fill()}
 const c=weapons[id][6];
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
  all('#catalog button').forEach((b,i)=>b.setAttribute('aria-pressed',playerGear[i]===id?'true':'false'));
  const [a,b]=moveset[id];
  $('#preview').innerHTML='<strong>'+weapons[id][0]+'</strong> · '+weapons[id][1]+'<br>前 '+a[0]+'　↑ '+skyNames[id]+'　↓ '+b[0]+'<br>消耗 30 能量 · 冷却 1.5 秒 · 必杀技 '+arts[id][0]
 }
 playerGear.forEach(i=>{
   const name=weapons[i][0];
   const b=document.createElement('button');b.disabled=!!(i&&mode!=='home'&&!inventory.includes(i));
   b.append(icon(i),name);b.onclick=()=>pick(i);catalog.append(b)
 });
 pick(weapon);$('#arsenal').showModal()
}
$('#selectGear').onclick=selectWeapon;
$('#confirm').onclick=()=>{weapon=selection;equipUI();$('#arsenal').close()};
function useItem(i){
 if(mode!=='play'||intro>0||!items[i]||!hero.hp||superMove)return;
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
  b.disabled=!!active;b.dataset.index=i;b.onclick=()=>useItem(i);bar.append(b)
 })
}
