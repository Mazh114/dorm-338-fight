'use strict';
const violet='#cc79ff',aqua='#66edff',coral='#ff7254';
function orb(x,y,r,color,spin=0){
 ctx.save();const opacity=ctx.globalAlpha;ctx.translate(x,y);ctx.rotate(spin);
 for(let i=0;i<5;i++){
  const a=i*1.257,rad=r*(1.37+.14*Math.sin(spin*2+i));
  ctx.fillStyle=i%2?color:white;ctx.fillRect(Math.cos(a)*rad-1,Math.sin(a)*rad-1,2.5,2.5)
 }
 for(let i=3;i>0;i--){
  ctx.globalAlpha=opacity*(i===1?1:i===2?.33:.15);ctx.fillStyle=color;
  ctx.beginPath();ctx.arc(0,0,r*(.64+i*.36),0,Math.PI*2);ctx.fill()
 }
 ctx.strokeStyle=white;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,0,r,-1.6,2.9);ctx.stroke();
 ctx.fillStyle=white;ctx.fillRect(-r*.55,-r*.55,r*.5,r*.38);
 ctx.rotate(-spin*2);ctx.strokeStyle=color;ctx.beginPath();ctx.ellipse(0,0,r*1.55,r*.58,0,0,Math.PI*2);ctx.stroke();ctx.restore()
}
function ray(x,y,to,width,c){
 ctx.save();ctx.globalAlpha*=.3;ctx.fillStyle=c;ctx.fillRect(x,y-width*.84,to-x,width*1.68);ctx.restore();
 ctx.fillStyle=c;ctx.fillRect(x,y-width/2,to-x,width);
 ctx.fillStyle=white;ctx.fillRect(x,y-width*.18,to-x,width*.36)
}
function trail(x,y,c){
 for(let i=0;i<11;i++){ctx.fillStyle=i%2?white:c;ctx.fillRect(x+Math.sin(i*13+time)*30,y-5-((i*9+time*145)%97),2,10)}
}
function rivalWeapon(f,x,y){
 const a=f.attack,dx=(hero.x-x)*f.face,u=a?clamp(a.t/a.wind,0,1):0;
 ctx.save();ctx.translate(x,-y);ctx.scale(f.face,1);
 if(f.id===2){
  for(let j=0;j<2;j++){
   const active=a&&(a.fx==='twins'||a.fx===(j?'redOrb':'blueOrb'));
   const q=active?flightCurve(sat((u-.27)/.73)):0;
   const start=j?47:-23,sy=(j?-65:-58)+Math.sin(time*5+j*3)*4;
   if(active&&a.reflected)continue;
   const tx=active?(a.mark-x)*f.face:0,ty=a?.type==='低'?-19:a?.type==='高'?-82:-54;
   const bx=start+(tx-start)*q,by=sy+(ty-sy)*q-Math.sin(q*Math.PI)*(j?25:-15);
   ctx.save();
   const fade=active&&a.fired?1-ease(sat((a.t-a.wind)/.24)):1;
   for(let k=5;k&&active;k--){
    const v=Math.max(0,q-k*.032);ctx.globalAlpha=(6-k)*.088*fade;
    ctx.fillStyle=j?coral:aqua;ctx.beginPath();
    ctx.arc(start+(tx-start)*v,sy+(ty-sy)*v-Math.sin(v*Math.PI)*(j?25:-15),10-k,0,6.283);ctx.fill()
   }
   ctx.globalAlpha=fade;orb(bx,by,active?14:10,j?coral:aqua,time*4+j);ctx.restore()
  }
 }else if(f.id===3){
  const cast=a?.fx==='hook';
  ctx.save();ctx.translate(cast?-23:27,cast?-44:-46);if(a&&!cast)ctx.translate(30*u,-14*u);
  ctx.fillStyle='#151536';ctx.fillRect(-23,-19,46,37);ctx.fillStyle='#9ce9ffd9';ctx.fillRect(-20,-16,40,31);
  ctx.fillStyle='#278bda';ctx.fillRect(-19,-8,38,22);ctx.fillStyle=white;ctx.fillRect(-19,-10,38,2);ctx.fillRect(11,-6,3,3);
  ctx.fillStyle='#ff9c35';ctx.fillRect(-8,0,17,8);ctx.fillRect(-13,-2,5,12);ctx.fillStyle=ink;ctx.fillRect(4,1,3,3);ctx.restore();
  if(cast){
   ctx.strokeStyle='#ffcc74';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(17,-48);ctx.lineTo(63,-126);ctx.stroke();
   const end=a.fired?dx:45+(Math.min(dx,a.reach)-45)*u;
   ctx.lineWidth=1.6;ctx.strokeStyle=white;ctx.beginPath();ctx.moveTo(63,-126);ctx.quadraticCurveTo(end,-111,end,-53);ctx.arc(end-6,-53,6,0,Math.PI);ctx.stroke();
   if(a.fired&&a.caught)orb(end,-50,7,gold,time*4)
  }
 }else if(a?.fx==='laser'){
   const p=a.t-a.wind;
   if(!a.fired){ctx.globalAlpha=.45+.3*Math.sin(time*35);ray(-span,-61,span,2,red);orb(35,-61,5+u*14,red,time*6)}
   else if(p<.37){ray(-span,-61,span,Math.max(1,32*(1-p/.37)),'#f94660');orb(35,-61,21,gold,time*9)}
 }
 ctx.restore()
}
const dodgeChance=[0,.10,.17,.24,.32];
function aiTricks(e,gap){
 if(e.parry)return true;
 const a=hero.attack;
 if(a&&!a.fired&&e.delay<.31&&!e.safe&&!e.dashCD&&a.wind-a.t<=.155){
  const projected=a.fixed?Math.abs(a.mark-e.x)<39:gap<=a.reach+6&&((e.x-hero.x)*hero.face>0||wideHits.has(a.fx));
  // One roll per genuine threat, never once per animation frame.
  const bit=1<<e.id;
  if(projected&&!(a.readBy&bit)){
   a.readBy=(a.readBy||0)|bit;
   if(Math.random()<dodgeChance[e.id]*(e.summoned?.72:1)){
    const away=e.x<hero.x?-1:1,room=away<0?e.x-(portraitMode?48:span*.187):(portraitMode?span-48:span*.735)-e.x;
    if(startDodge(e,room>58?away:-away))return true
   }
  }
 }
 const early=a&&!a.fired&&a.target===e&&a.wind-a.t>.255;
 if(!e.cool&&!e.delay&&gap<145&&(!a||early)&&clock>=e.readAt){
  e.readAt=clock+.74;
  if(Math.random()<(early?.55:.09+e.id*.034)*(e.summoned?.5:1)){
    e.prep=.24;e.cool=3.2;e.delay=.53;return true
  }
 }
 return false
}
function superArt(s){
 const f=s.f,elapsed=s.t-1.03,p=sat(elapsed/s.travel),after=Math.max(0,elapsed-s.travel);
 const x=s.marks.get(hero),sign=f.face,source=f.x+sign*26;
 const shot=source+(x-source)*flightCurve(p),y=-56;
 ctx.save();
 if(f.id===1){
   for(let i=6;i>=1;i--){ctx.globalAlpha=.66-i*.09;orb(shot-i*8*sign,y,20-i*2,'#ab56ff',time*4)}
   ctx.globalAlpha=1;orb(shot,y,24+Math.sin(time*21)*2,'#a440ff',time*6);orb(shot,y,12,'#eabaff',-time*5)
 }else if(f.id===2){
   const angle=p*Math.PI*2+after*28,radius=17+9*p;
   ctx.translate(shot,y-13*Math.sin(p*Math.PI));ctx.rotate(angle*sign);
   for(let j=0;j<2;j++){
    ctx.rotate(Math.PI);
    const color=j?coral:aqua;
    for(let k=0;k<9;k++){
     const v=k/9;ctx.globalAlpha=.83-v*.64;
     ctx.fillStyle=color;ctx.beginPath();ctx.arc(Math.cos(v*2.8)*radius,-Math.sin(v*2.8)*radius,16*(1-v)+2,0,Math.PI*2);ctx.fill()
    }
    ctx.globalAlpha=1;orb(radius,0,15,color,angle);ctx.fillStyle=j?aqua:coral;ctx.fillRect(radius-4,-4,8,8)
   }
   if(s.count){sweepArc(0,0,44,0,2.7,aqua,3);sweepArc(0,0,44,Math.PI,2.7,coral,3)}
 }else if(f.id===3){
   const grow=ease(sat(p*1.8));
   const px=f.x;
   const height=106+108*grow*(1-ease(sat((after-.65)/.25)));
   const u=s.count?sat((elapsed-s.beats[s.count-1])/.13):0;
   const swipe=Math.sin(u*Math.PI);
   shadow(px,0,48+grow*44);
   drawFighter(3,s.count&&u<.69?1:0,px+sign*9*swipe,-13*Math.sin(Math.PI*p),sign,height,.07*swipe-.05*Math.sin(p*Math.PI));
   if(s.count){
    ctx.translate(x,-56);ctx.scale(sign,s.count%2?1:-1);
    for(let i=-1;i<=1;i++){
     ctx.beginPath();ctx.moveTo(-40+i*13,-45);ctx.quadraticCurveTo(11+i*13,-33,30+i*13,43);
     ctx.strokeStyle='#ff982b';ctx.lineWidth=Math.max(.2,8*(1-u));ctx.stroke();
     ctx.strokeStyle=white;ctx.lineWidth=Math.max(.1,3*(1-u));ctx.stroke()
    }
   }
 }else if(s.piano)concertArt(s,elapsed,x);
 else if(s.rush)rushArt(s,elapsed);
 ctx.restore()
}
// Each note reaches the tracked target on its own damage beat.
function concertArt(s,a,x){
 const d=s.f.face,show=ease(sat(a/.18))*ease(sat((s.beats[5]+.25-a)/.24));
 const px=s.f.x+d*20,py=-44+6*show;
 poseGear(2,px,py,0,1.04+show*.28,d);
 const from=px+d*16;
 for(let j=0;j<6;j++){
  const u=(a-s.beats[j]+.53)/.53;
  if(u<0||u>1.23)continue;
  const c=j%2?aqua:gold,h=28+(j%3)*19;
  const tx=x-(s.blocked.has(hero)?d*25:0),ty=-53-(j%3)*6;
  if(u>=1){
   const k=(u-1)/.23;ctx.save();ctx.globalAlpha=1-k;
   sweepArc(tx,ty,8+32*k,0,6.283,c,3);ctx.restore();continue
  }
  const point=v=>[from+(tx-from)*v,py-8+(ty-py+8)*v-h*Math.sin(Math.PI*v)];
  const [nx,ny]=point(u);
  ctx.save();
  for(let l=1;l<=3;l++){
   ctx.beginPath();ctx.moveTo(nx,ny+(l-2)*4);
   for(let k=1;k<=8;k++){const [xx,yy]=point(Math.max(0,u-k*.028));ctx.lineTo(xx,yy+(l-2)*4)}
   ctx.strokeStyle=l===2?white:c;ctx.lineWidth=l===2?2:1;ctx.globalAlpha=.64;ctx.stroke()
  }
  ctx.globalAlpha=1;musicGlyph(nx,ny,c,u*6+j,j===5?1.35:1);ctx.restore()
 }
}
function musicGlyph(x,y,c,angle,size=1){
  ctx.save();ctx.translate(x,y);ctx.rotate(.12*Math.sin(angle));ctx.scale(size,size);
  for(const pad of [2,0]){
   ctx.fillStyle=pad?ink:c;
   for(const [xx,yy,w,h] of [[-9,4,10,7],[-7,2,8,10],[-2,-13,4,21],[1,-13,6,4],[5,-10,4,6]])
    ctx.fillRect(xx-pad,yy-pad,w+pad*2,h+pad*2)
  }
  ctx.fillStyle=white;ctx.fillRect(-6,4,4,2);ctx.restore()
}
function playPiano(f,x,y){
 const a=f.attack,u=a?sat(a.t/a.wind):0,v=a?sat((a.t-a.wind)/a.recovery):0;
 const wind=ease(u),strike=ease(sat((u-.66)/.34))*(1-ease(sat(v*1.5)));
 const slam=a?.fx==='pound',chord=a?.fx==='chord',d=f.face;
 const px=x+d*(19+(slam?31:chord?42:4)*strike-9*Math.sin(Math.PI*u));
 const py=-y-44-(slam?49:8)*Math.sin(Math.PI*wind)+(slam?19:0)*strike;
 poseGear(2,px,py,(slam?-.32:chord?-.19:0)*Math.sin(Math.PI*u),1.04,d);
 if(slam&&a.fired&&v<.6)flareRing(px,-2,v/.6,gold,65);
 if(!a||!isNote(a.fx)||a.reflected||a.fired)return;
 const t=flightCurve(sat((u-.16)/.84)),high=a.fx==='treble',c=high?gold:aqua;
 const ox=a.source+d*39,tx=a.mark,ty=high?-83:-21;
 for(let i=5;i>=0;i--){
  const k=sat(t-i*.042),xx=ox+(tx-ox)*k,yy=-45+(ty+45)*k-Math.sin(k*Math.PI)*(high?24:-13);
  if(!i)musicGlyph(xx,yy,c,t*6,1.16);
  else{ctx.fillStyle=i%2?c:white;ctx.fillRect(xx,yy,7-i,3)}
 }
}
function rushArt(s,a){
 const f=s.f,d=f.face,after=a-s.travel;
 if(a<.43){
  ctx.save();ctx.globalAlpha=1-sat((a-.16)/.27);
  trail(s.startX,0,violet);
  if(s.launch){
   trail(s.launch,0,gold);
   for(const x of [s.startX,s.launch]){
    ctx.beginPath();ctx.ellipse(x,-65,10+22*sat(a/.4),72,0,0,Math.PI*2);
    ctx.lineWidth=3;ctx.strokeStyle=x===s.launch?gold:violet;ctx.stroke()
   }
  }
  ctx.restore()
 }
 if(!s.launch)return;
 ctx.translate(f.x,-64);ctx.scale(d,1);
 const fade=1-ease(sat((a-s.beats[5])/.22));
 const speed=sat((a-.48)/.24);
 ctx.globalAlpha=fade;
 for(let i=0;i<13;i++){
  const k=(a*4+i*.317)%1;
  ctx.fillStyle=i%3?gold:white;
  ctx.fillRect(-12-k*(26+100*speed),-46+i*8,6+speed*(16+20*k),i%3?2:3)
 }
 sweepArc(14,1,35+speed*7,-1.18,2.36,gold,5);
 sweepArc(14,1,31+speed*7,-1.01,2.02,white,2);
 if(after>=0){
  const k=sat((a-s.beats[s.count-1])/.13);
  ctx.globalAlpha*=1-k;
  sweepArc(53,3,8+k*42,0,6.283,white,4)
 }
}
