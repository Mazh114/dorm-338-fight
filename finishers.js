'use strict';
// Each strike is driven by the same timeline for sound, impact, and motion.
const arts=[
 ['收拾这几个区',[.08,.21,.34,.47,.60,.76],[6,6,6,6,6,12]],
 ['狂风大扫除',[.22,.36,.50,.64,.78,1.01],[5,5,5,5,6,17]],
 ['终曲重奏',[.36,.50,.64,.78,.92,1.23],[10,4,4,4,4,21]],
 ['极寒汽爆',[.34,.46,.59,.72,.85,1.06],[6,5,5,5,5,16]],
 ['咸鱼翻浪',[.24,.42,.60,.78,.96,1.18],[6,6,6,6,6,15]],
 ['霞光贯日',[.16,.26,.36,.46,.56,.85],[5,5,5,5,5,19]],
 ['镜影千斩',[.17,.32,.47,.62,.77,1.02],[7,6,6,6,6,14]],
 ['暮雷天坠',[.29,.43,.57,.71,.85,1.17],[5,5,5,5,5,23]],
 ['做题王，你输了',[],[]]
];
const playerDamage=base=>Math.round(base*1.1);
// Scale cumulative damage, so six rounds of rounding cannot distort a full combo.
for(const id of [0,1,3,4,5,6,7]){
 let total=0,paid=0;
 arts[id][2]=arts[id][2].map(hit=>{
  total+=hit;
  const next=playerDamage(Math.round(total*1.3)),damage=next-paid;
  paid=next;return damage
 })
}
const enemyBeats=[0,.13,.26,.39,.52,.65];
const sat=x=>clamp(x,0,1),ease=x=>x*x*(3-2*x);
function poseGear(id,x,y,angle,scale=1,face=1){
 ctx.save();ctx.translate(round(x),round(y));ctx.scale(face*scale,scale);ctx.rotate(angle);
 ctx.drawImage(gearIcons[id],id===5?-36:-32,-32);ctx.restore()
}
function sweepArc(x,y,r,start,len,color,width){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,r,start,start+len);ctx.stroke()
}
function finishArt(s){
 const id=s.gear,a=s.t-castStart,beats=s.beats,c=weapons[id][6],d=s.f.face;
 const k=s.count,after=k?a-beats[k-1]:0;
 const t=sat(a/beats[0]),fade=sat((beats[5]+.25-a)/.25);
 const hx=hero.x+36*d,hy=-59-hero.y-hero.floor;
 ctx.save();ctx.globalAlpha=fade;
 if(id===1||id===5||id===7){
   const swing=id===1?-1.6+2.3*ease(t):id===7?-1.85+1.98*ease(t):-.1;
   poseGear(id,hx,hy,swing,.96,d)
 }
 {
  const X=s.zone.x,Y=-54-s.zone.floor,sign=X>=hero.x?1:-1;
  ctx.save();ctx.translate(X,Y);ctx.scale(sign,1);
  const origin=(hx-X)*sign,dy=hy-Y;
  if(id===1){
   const cx=origin*(1-t);
   for(let i=0;i<7;i++){
    const p=(a*1.8+i/7)%1;
    ctx.strokeStyle=i%2?'#ffebad':c;ctx.lineWidth=2+2*p;
    ctx.beginPath();ctx.ellipse(cx,47-p*112,17+48*p,4+10*p,-.1,a*16+i,a*16+i+4.4);ctx.stroke()
   }
  }else if(id===2){
   const fall=1-t*t,hop=k===5?62:13;
   const v=k<6?sat(after/(beats[k]-beats[k-1])):0;
   poseGear(2,-11,-30-175*fall-hop*Math.sin(v*Math.PI),-.08*(1-t),1.45);
   for(let i=0;i<k;i++){
    const u=sat((a-beats[i])/.42);if(u>=1)continue;
    const xx=(i%2?1:-1)*(34+u*35),yy=-37-u*66;
    ctx.fillStyle=i%2?white:gold;ctx.fillRect(xx,yy,3,14);ctx.fillRect(xx-6,yy+11,8,6);ctx.fillRect(xx,yy,8,4)
   }
  }else if(id===3){
   if(!k)poseGear(3,origin*(1-t),dy*(1-t)-Math.sin(Math.PI*t)*69,t*7,.9);
   for(let i=0;i<k;i++){
    const q=sat((a-beats[i])/.14),ang=i*Math.PI/3;
    ctx.save();ctx.rotate(ang);ctx.translate(0,-14);
    ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(0,-64*q);ctx.lineTo(10,0);ctx.closePath();
    ctx.fillStyle='#59dfffbc';ctx.fill();ctx.strokeStyle=white;ctx.lineWidth=1.6;ctx.stroke();ctx.restore()
   }
  }else if(id===4){
   const u=k&&k<6?sat(after/(beats[k]-beats[k-1])):0;
   const bx=k?(k%2?1:-1)*Math.sin(u*Math.PI)*62:origin*(1-t);
   const by=k?-Math.sin(u*Math.PI)*53:dy*(1-t)-Math.sin(t*Math.PI)*32;
   poseGear(4,bx,by,a*15,1.23);
   for(let i=0;i<k;i++){
    const p=sat((a-beats[i])/.38);if(p>=1)continue;
    ctx.strokeStyle=i%2?white:aqua;ctx.lineWidth=4*(1-p);
    ctx.beginPath();ctx.ellipse(0,47,85*p,12*p,0,0,Math.PI*2);ctx.stroke()
   }
  }else if(id===5){
   const i=Math.min(5,k),u=sat((a-(beats[i-1]||0))/(beats[i]-(beats[i-1]||0)));
   const bx=origin*(1-ease(u)),by=(i%2?1:-1)*(i===5?0:14);
   ctx.save();ctx.globalAlpha*=.6;ray(origin,by,bx+20,5,c);ctx.restore();
   poseGear(5,bx-18,by,0,i===5?1.28:.83)
  }else if(id===6){
   const next=Math.min(5,k),u=sat((a-(beats[next-1]||0))/(beats[next]-(beats[next-1]||0)));
   const side=next%2?1:-1;
   ctx.save();ctx.globalAlpha*=.55;drawFighter(0,1,side*54,51,-side,97);ctx.restore();
   poseGear(6,side*24,0,-1.4+2.2*u,.92,-side);
   sweepArc(side*31,0,61,side>0?2.2:5.3,1.9*u,c,4)
  }else if(id===7){
   if(!k)orb(0,-85,15*t,violet,time*6);
   if(k){
    ctx.beginPath();ctx.moveTo(0,-ground/unit);
    for(let j=0;j<9;j++)ctx.lineTo(Math.sin(j*8.3+k*4)*18,-174+j*24);
    ctx.lineTo(0,47);ctx.strokeStyle='#a84cff';ctx.lineWidth=k===6?17:8;ctx.stroke();
    ctx.strokeStyle=white;ctx.lineWidth=k===6?6:3;ctx.stroke()
   }
  }else{
   for(let i=0;i<4;i++)sweepArc(0,0,38+8*i,i*1.57+a*9,1.1,gold,4)
  }
  if(k&&after<.14){
   const p=after/.14;ctx.globalAlpha*=1-p;
   sweepArc(0,0,6+p*46,0,Math.PI*2,white,3)
  }
  ctx.restore()
 }
 ctx.restore()
}
function telegraph(f,x,y){
 const p=1-f.warning/warningTime;
 const cx=clamp(x,69,span-69),cy=y-20;
 ctx.fillStyle=ink;ctx.beginPath();ctx.arc(cx,cy,15,0,Math.PI*2);ctx.fill();
 sweepArc(cx,cy,13,-Math.PI/2,Math.PI*2*p,p>.72?white:'#ff6746',3.5);
 label('!',cx,cy,18,gold,2);
}
function drawSuperImpact(s){
 const wave=sat((s.t-castStart-s.beats[s.count-1])/.15);
 if(wave>=1)return;
 ctx.save();ctx.globalAlpha=.7*(1-wave);ctx.lineWidth=3;
 ctx.strokeStyle=s.f.id?'#ff614e':'#ffcf55';
 ctx.beginPath();ctx.ellipse(s.zone.x,-s.zone.floor-48,Math.max(1,s.zone.radius*wave),wave*45,0,0,Math.PI*2);ctx.stroke();
 ctx.restore()
}
