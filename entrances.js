'use strict';
let sceneDuration=0,castFrom=null;
function beginScene(duration){
 intro=sceneDuration=duration;root.classList.add('entering')
}
function flareRing(x,y,p,color,r=80){
 ctx.save();ctx.globalAlpha=1-p;ctx.strokeStyle=color;ctx.lineWidth=3;
 ctx.beginPath();ctx.ellipse(x,y,10+r*p,4+p*16,0,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<14;i++){
  ctx.fillStyle=i%2?color:white;ctx.fillRect(x+Math.sin(i*7)*r*p,y-p*(27+i%5*19),3,6)
 }
 ctx.restore()
}
function entrance(){
 const sec=sceneDuration-intro,p=sat(sec/sceneDuration),u=ease(sat(sec/.71)),v=ease(sat((sec-.31)/.84));
 const f=foe,x=f.x,h=hero.x;
 ctx.save();worldCamera();ctx.translate(0,ground);ctx.scale(unit,unit);
 if(phase===1){
  const step=h-(1-u)*(h+55);
  shadow(step,0,48);
  drawFighter(0,u>=1&&sec<.98?1:0,step,-Math.abs(Math.sin(3*Math.PI*u))*5,1,110,u<1?.1:0);
  if(sec>.7&&sec<1.16)flareRing(h,0,sat((sec-.7)/.46),gold,54);
  if(v>0){
   shadow(x,0,50*v);
   if(f.id===1){
    ctx.save();ctx.globalAlpha=v;
    if(v<1)for(let j=1;j<4;j++){ctx.globalAlpha=v*.32;drawFighter(1,0,x+j*52*(1-v),0,-1,110)}
    ctx.globalAlpha=v;drawFighter(1,0,x+116*(1-v),0,-1,110,.08*(1-v));ctx.restore()
   }else if(f.id===2){
    const y=-(1-v)*175;
    drawFighter(2,v<1?4:0,x,y,-1,111);
    for(let j=0;j<2;j++){
     let a=v*6.283+j*Math.PI;orb(x-Math.cos(a)*(65-25*v),y-58+Math.sin(a)*35,10,j?coral:aqua,a)
    }
   }else if(f.id===3){
    const px=x+(1-v)*146,yy=-Math.sin(Math.PI*v)*94;
    drawFighter(3,v<1?4:sec<1.32?3:0,px,yy,-1,106);
    if(sec>=1.12)flareRing(x,0,sat((sec-1.12)/.42),aqua)
   }else{
    for(let i=-1;i<=1;i++)if(v<1){ctx.fillStyle='#9ffbffb0';ctx.fillRect(x+i*49,-260,4,260*v)}
    ctx.save();ctx.globalAlpha=v;drawFighter(4,v<.85?3:0,x,0,-1,125);poseGear(2,x-19,-44,0,1.04,-1);ctx.restore();
    flareRing(x,0,v,blue,89)
   }
  }
 }else if(phase===2){
  summitTransfer(p);
  if(p>.68)for(const e of reinforcements)if(e.hp){
   const k=ease(sat((p-.68)/.22));
   ctx.save();ctx.globalAlpha=k;drawFighter(e.id,k<.9?4:0,e.x,-90*(1-k),e.face,110);ctx.restore()
  }
 }else{
  const settle=ease(sat((p-.12)/.5)),actor=h+(castFrom.h-h)*(1-settle),boss=x+(castFrom.x-x)*(1-settle);
  ctx.fillStyle='rgba(19,10,37,'+(.4*Math.sin(p*Math.PI))+')';ctx.fillRect(0,-ground/unit,span,H/unit);
  shadow(actor,0,45);drawFighter(0,0,actor,0,1,110);
  shadow(boss,0,58);
   drawFighter(5,p<.6?1:0,boss,0,-1,139);
   reinforcements.forEach((e,i)=>{
    if(!e.hp)return;
    const summon=sat((p-.19-i*.14)/.28);if(!summon)return;
    const col=hues[e.id],height=e.id===3?106:110;
    if(summon<1)flareRing(e.x,0,summon,col,64);
    ctx.save();ctx.globalAlpha=summon;shadow(e.x,0,42);
    const y=94*(1-ease(summon));
    drawFighter(e.id,summon<.88?4:0,e.x,-y,e.face,height);
    if(summon>.83)rivalWeapon(e,e.x,y);
    ctx.restore()
   })

 }
 ctx.restore();ctx.save();ctx.translate(W/2,ground);ctx.scale(unit,unit);
 const textY=-ground/unit*(phase>1?.59:portraitMode?.68:.72);
 if(phase===2&&p<.735){ctx.restore();return}
 if(intro>.34){
  const title=stageText;
  if(phase!==1||v>.08){
   ctx.fillStyle='#17132de0';ctx.fillRect(-126,textY-23,252,50);
   label(title,0,textY-4,22,white,4);label(phaseText,0,textY+16,12,gold,2)
  }
 }else label('开打！',0,-ground/unit*.53,31,gold,6);
 ctx.restore()
}


// Both silhouettes leave together. Swap their facing and outfit only inside the cloud.
function summitTransfer(p){
 const up=ease(sat((p-.13)/.26)),land=ease(sat((p-.46)/.30));
 const change=ease(sat((p-.29)/.26)),left=p<.415;
 const height=Math.min(ground/unit*.49,155),float=height*(up-land);
 const cloud=1-ease(sat(Math.abs(p-.415)/.1));
 const slide=(a,b)=>a+(b-a)*change;
 const h=slide(castFrom.h,hero.x),x=slide(castFrom.x,foe.x);
 const hd=left?castFrom.hd:1,d=left?castFrom.dir:-1;
 const hy=-float-castFrom.y*(1-up);
 const bounce=Math.sin(Math.PI*sat((p-.71)/.09));
 for(const [pos,col] of [[h,aqua],[x,gold]]){
  shadow(pos,0,47*(1-.87*(up-land)));
  ctx.save();ctx.globalAlpha=(1-ease(sat((p-.65)/.15)))*ease(sat(p/.1));
  for(let k=0;k<3;k++){
   ctx.strokeStyle=k===1?white:col;ctx.lineWidth=2;
   const r=34+13*k;
   ctx.beginPath();ctx.ellipse(pos,-2-(k===1?float*.62:0),r,7+3*k,0,p*19+k,p*19+k+5.3);ctx.stroke()
  }
  for(let i=0;i<18;i++){
   const a=i*2.4+p*8,u=(i/18+p*3)%1;
   ctx.fillStyle=i%3?col:white;ctx.fillRect(round(pos+Math.cos(a)*54),round(-u*(135+float)),2,4+float*.09)
  }
  ctx.restore()
 }
 ctx.save();ctx.globalAlpha=1-cloud;
 drawFighter(0,up-land>.15?4:bounce>.2?3:0,h,hy,hd,110);
 if(left){
  drawFighter(4,3,x,-float,d,125);
  const size=1.04*(1-ease(sat((p-.06)/.19)));
  if(size>0)poseGear(2,x+19*d,-44-float,-up,size,d)
 }else drawFighter(5,p<.795?3:0,x,-float,-1,139);
 ctx.restore();
 if(p>.72){
  const k=sat((p-.72)/.22);flareRing(x,0,k,gold,105);flareRing(h,0,k,aqua,75)
 }
}
