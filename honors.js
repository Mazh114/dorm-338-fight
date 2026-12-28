'use strict';
const honorsKey='dorm338.honors.1';
const titleReward='燕园不败宿管';
const insignia='<svg class="insignia" viewBox="0 0 32 38" aria-hidden="true"><path fill="#af253e" d="M5 18h22v19l-6-4-5 4-5-4-6 4z"/><path fill="#ff6543" d="M8 21h4v10H8zm12 0h4v10h-4z"/><path fill="#995024" d="M9 2h14v3h5v5h3v14h-4v4h-5v3H10v-3H5v-4H1V10h3V5h5z"/><path fill="#ffb229" d="M10 1h12v2h5v5h3v14h-4v4h-5v2H11v-2H6v-4H2V8h3V3h5z"/><path fill="#ffffad" d="M10 1h12v2H10zM5 3h5v3H5zM2 8h3v10H2z"/><path fill="#682d3f" d="M10 5h12v3h4v13h-4v3H10v-3H6V8h4z"/><path fill="#ffe36a" d="M14 7h4v5h6v3h-3v2h-2v3h-3v-2h-3v2h-2v-4H9v-2H8v-2h6z"/></svg>';
let honors={wins:0,best:0},canSave=true,bossLoss=0;
try{
 const data=JSON.parse(localStorage.getItem(honorsKey));
 if(data&&Number.isSafeInteger(data.wins)&&data.wins>0&&Number.isSafeInteger(data.best))honors=data
}catch{canSave=false}
function loseHP(f,n,minimum=0){
 if(f===hero&&sequence?.kind==='slaps')return;
 const after=Math.max(minimum,f.hp-n);
 if(f===hero&&after<f.hp&&!mirrorFight)runHurt=true;
 if(level===3&&f===hero)bossLoss+=f.hp-after;
 const loss=f.hp-after;f.hp=after;
 if(sequence?.kind!=='slaps'&&f.id===3&&f.prism>0&&!rainActive(f)&&loss>0&&hero.hp&&!shield&&!hero.safe&&!hero.evade){
  interruptHit(hero,Math.sign(hero.x-f.x),.14);hero.lastAttacker=f;
  loseHP(hero,loss);hero.flash=.08;shake=4;
  burstFX(hero.x,altitude(hero)+56,violet,-f.face,1.25);
  pop(hero.x,altitude(hero)+115,'反弹 −'+loss,violet,15);
  if(!hero.hp)knock(hero,-f.face)
 }
}
function honorUI(){
 const earned=honors.wins>0;
 $('#honorsOpen').innerHTML=insignia+'荣誉';
 $('#honorsOpen').classList.toggle('earned',earned);
 $('.bar strong').textContent=earned?titleReward:'宿管阿姨';
 $('#award').innerHTML='<div class="badgeArt">'+insignia+'</div><h2>无伤查寝</h2><p class="rank">称号 · '+titleReward+'</p>';
 $('#award').classList.toggle('locked',!earned);
 $('#honorStatus').textContent=earned?'已解锁　·　无伤通关 '+honors.wins+' 次　·　最快 '+honors.best+' 秒':'未解锁';
 $('#honorSave').textContent=canSave?'荣誉保存在当前浏览器':'仅本次打开期间保留荣誉'
}
function awardBoss(){
 if(!won||level!==3||phase!==3||completed||reinforcements.length!==3||squad.some(e=>e.hp))return;
 const card=document.createElement('div');card.className='earnedCard';
 if(bossLoss>0){
   card.textContent='本场损失 '+bossLoss+' 点体力，零损失可获得「无伤查寝」勋章。'
 }else{
   const secs=Math.max(1,Math.ceil(clock));
   honors.wins++;honors.best=honors.best?Math.min(honors.best,secs):secs;
   try{localStorage.setItem(honorsKey,JSON.stringify(honors));canSave=true}catch{canSave=false}
   honorUI();
   card.innerHTML=insignia+'<div><strong>'+(honors.wins===1?'荣誉解锁':'再次无伤')+' · 无伤查寝</strong><br>称号「'+titleReward+'」已佩戴'+(canSave?'':'<br>浏览器未能保存荣誉')+'</div>'
 }
 $('#details').prepend(card);recordClear()
}
$('#honorsOpen').onclick=()=>{readMerit();honorUI();$('#examStatus').textContent=examStatus()+' · 累计通关 '+merit.clears+' 次';$('#honors').showModal()};
$('#honorsClose').onclick=()=>$('#honors').close();
honorUI();
