'use strict';
// A travelling special with its own cooldown, independent of the ultimate meter.
function tryPurple(e,gap){
 if(e.delay||e.y||hero.y||hero.safe||clock<e.purpleAt||gap<115||gap>337)return false;
 const wind=.26+(gap-30)/(286*flightRate)+(e.summoned?.12:0);
 attack(e,['虚式·茈',1,e.summoned?12:16,337,wind,'中',0,'purple',.38],hero);
 const a=e.attack;
 a.fixed=true;a.flight=wind;a.origin=e.x+e.face*30;
 e.purpleAt=clock+(e.summoned?7:4.6);
 if(phase===3)groupReady=clock+wind+.34;
 return true
}
function purpleX(a){
 return a.contact?.x??(a.origin+(a.mark-a.origin)*sat((a.t-.26)/(a.flight-.26)))
}
function advancePurple(e,a){
 a.travelling=true;
 if(a.t<.26)return;
 const x=purpleX(a),h=e.floor+58,prev=a.lastX??a.origin;
 a.lastX=x;
 if(!canIntercept(hero))return;
 const hit=flightContact({x:prev,h},{x,h},hero,28,16);
 if(hit){a.contact=hit;a.wind=a.t}
}
function drawPurple(a){
 const fade=1-sat((a.t-a.wind)/.19),p=sat(a.t/.26);
 if(!fade)return;
 const x=purpleX(a),y=-58;
 ctx.save();
 for(let j=6;j>0;j--){
  ctx.globalAlpha=fade*(7-j)*.088;
  const offset=Math.min(Math.abs(x-a.origin),j*8);
  orb(x-offset*a.dir,y,Math.max(.1,(19-j*2)*p),violet,time*5+j*.3)
 }
 ctx.globalAlpha=fade;
 if(p<1)for(const d of [-1,1]){
  const r=32*(1-p);orb(x+Math.cos(p*5)*d*r,y+d*r*Math.sin(p*5),8,d>0?coral:aqua,time*4)
 }
 orb(x,y,(18+2*Math.sin(time*16))*p,'#a440ff',time*6);
 orb(x,y,9*p,'#edcaff',-time*5);ctx.restore()
}
// Use fighter midpoints and the same world-space radius for collision and paint.
function voidReach(){
 const width=portraitMode?span-96:span*(.735-.187);
 return Math.min(279,width*.515)
}
function voidProgress(s){
 const elapsed=s.t-castStart;
 const close=s.escaped?s.travel:s.beats[5]+.11;
 return sat(elapsed/s.travel)*(1-ease(sat((elapsed-close)/(s.escaped?.33:.7))))
}
function voidRadius(s){return s.zone.radius*voidProgress(s)}
// Pixel hand: closed palm, dark sleeve and two separately animated fingers.
function drawSeal(x,y,k,p){
 ctx.save();ctx.translate(round(x),round(y));ctx.scale(k,k);
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const edge='#261731',skin='#ffbd92',light='#ffebbf',shade='#c36d65';
 box(-9,-8,19,19,edge);box(-7,-8,15,18,skin);box(-6,4,13,6,shade);
 for(const d of [-1,1]){
  ctx.save();ctx.translate(4*d,-6);ctx.rotate(-d*(.06+.43*p));
  box(-3,-21,7,23,edge);box(-2,-23,5,3,edge);box(-2,-20,5,21,skin);
  box(-1,-22,3,2,skin);box(-2,-19,2,16,light);box(2,-16,1,15,shade);box(0,-12,2,1,shade);
  ctx.restore()
 }
 for(let i=0;i<2;i++){
  box(2+i*4,-8+i,6,11,edge);box(3+i*4,-7+i,4,8,skin);box(3+i*4,-7+i,3,2,light)
 }
 box(-10,-3,13,7,edge);box(-9,-2,11,5,skin);box(-8,-2,9,2,light);
 box(-9,8,18,11,ink);box(-7,9,14,3,'#524171');box(-7,13,4,5,'#302547');
 ctx.restore()
}
const voidStars=Array.from({length:155},(_,i)=>[Math.cos(i*2.39996),Math.sin(i*2.39996),i*.75487766%1,1+i%3]);
function drawCosmos(s){
 const open=voidProgress(s);if(open<=0)return;
 const t=s.t,closing=s.escaped||t>castStart+s.beats[5];
 const cx=s.zone.x*unit,cy=ground-(s.zone.floor+55)*unit;
 const radius=voidRadius(s)*unit,reach=s.zone.radius*unit;
 ctx.save();ctx.translate(cx,cy);
 ctx.beginPath();ctx.arc(0,0,radius,0,6.284);ctx.clip();
 const haze=ctx.createRadialGradient(0,0,1,0,0,reach);
 haze.addColorStop(0,'#152848');haze.addColorStop(.23,'#171046');haze.addColorStop(.54,'#090b22');haze.addColorStop(1,'#010311');
 ctx.fillStyle=haze;ctx.fillRect(-W,-H,2*W,2*H);
 const flash=4*open*(1-open);
 for(const [dx,dy,z,k] of voidStars){
  const u=(z+t*.095)%1,r=reach*u*u;
  const len=(4+flash*87)*u;
  ctx.strokeStyle=k===3?'#f9f8ff':k===2?'#86dfff':'#9883fb';
  ctx.globalAlpha=.36+.5*u;ctx.lineWidth=k*.55;
  ctx.beginPath();ctx.moveTo(r*dx,r*dy);ctx.lineTo(dx*(r+len),dy*(r+len));ctx.stroke()
 }
 ctx.globalAlpha=1;
 const core=reach*(.28+.015*Math.sin(4*t)+.02*flash);
 ctx.save();ctx.rotate(-.19);
 for(let i=0;i<10;i++){
  ctx.strokeStyle=i%3?'#8a6aff':'#75eaff';ctx.globalAlpha=.19+i*.056;
  ctx.lineWidth=i%3?1:3;ctx.beginPath();
  ctx.ellipse(0,0,core*(2.1+i*.21),core*(.19+i*.018),0,t*.7+i,t*.7+i+4.9);ctx.stroke()
 }
 ctx.globalAlpha=1;ctx.fillStyle='#020212';
 ctx.beginPath();ctx.arc(0,0,core,0,6.284);ctx.fill();
 for(const [width,c] of [[13,'#503ac866'],[6,'#797bff'],[2,'#edffff']])sweepArc(0,0,core,0,6.284,c,width);
 for(let i=0;i<4;i++)sweepArc(0,0,core+5+i*3,t*2.1+i*1.6,1.34,i%2?aqua:white,1.4);
 ctx.beginPath();ctx.ellipse(0,0,core*3.34,core*.23,0,0,Math.PI);ctx.strokeStyle='#cef8ff';ctx.lineWidth=3;ctx.stroke();
 ctx.restore();
 if(flash>.02){
  ctx.globalAlpha=flash*.24;ctx.fillStyle=closing?'#e6cbff':'#95dfff';ctx.fillRect(-W,-H,W*2,H*2);
  ctx.globalAlpha=1
 }
 ctx.restore();
 ctx.save();
 sweepArc(cx,cy,radius,0,6.284,'#7559ff80',9);
 sweepArc(cx,cy,radius,0,6.284,'#c8faff',2.5);
 for(let i=0;i<6;i++)sweepArc(cx,cy,radius+2,i*1.047+t*4,.46,i%2?violet:white,2);
 ctx.restore()
}
function drawVoidActor(s,f){
 const p=voidProgress(s),x=f.x,y=-f.y;
 if(f===s.f){
  drawFighter(1,0,x,y,f.face,110);
  ctx.save();ctx.translate(x,y);ctx.scale(f.face,1);
  ctx.globalAlpha=ease(sat(s.t/.55))*(s.t<castStart?1:s.t<castStart+s.travel?1:sat(p*3));
  ctx.strokeStyle=ink;ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(11,-42);ctx.lineTo(26,-37);ctx.lineTo(31,-54);ctx.stroke();
  drawSeal(32,-63,1.02,ease(sat(s.t/.65)));ctx.restore();return
 }
 // Preserve the victim's exact in-air position and silhouette through the last beat.
 if(s.blocked.has(f)){
  drawFighter(0,3,x,y,f.face,110);
  ctx.save();ctx.translate(x,y-52);ctx.scale(f.face,1);
  sweepArc(0,0,50,-1.15,2.3,aqua,4);sweepArc(0,0,54,-1,2,white,1.5);
  ctx.restore();return
 }
 drawFighter(0,0,x,y,f.face,110);
 const beat=s.t-castStart-s.beats[Math.max(0,s.count-1)],pulse=1-sat(beat/.2);
 ctx.save();ctx.translate(x,y-86);ctx.globalAlpha=p;
 for(let i=0;i<3;i++)sweepArc(0,0,21+i*3+8*pulse,s.t*5+i*2.1,1.52,i===1?'#ff87d7':aqua,2);
 for(let i=0;i<9;i++){
  const yy=-16+i*4;
  ctx.fillStyle=i%2?'#fa8deb':'#91faff';ctx.globalAlpha=p*(.22+pulse*.52);
  ctx.fillRect(-17+Math.sin(i*19+s.t*32)*6,yy,32+8*Math.cos(yy),2)
 }
 ctx.globalAlpha=p;ctx.strokeStyle=white;ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(-27,0);
 for(let i=-5;i<=5;i++)ctx.lineTo(i*5,i%2*12*pulse);
 ctx.stroke();ctx.restore()
}

// Check the swept interval as well as the final frame, including a fast crossing
// between floors or the last fractional frame of expansion.
function sweptVoid(s,t){
 const x=t.x-s.zone.x,y=altitude(t)-s.zone.floor,r=voidRadius(s);
 const last=s.edge;
 s.edge={x,y,r};
 if(x*x+y*y<=r*r)return true;
 if(!last)return false;
 const dx=x-last.x,dy=y-last.y,dr=r-last.r;
 const den=dx*dx+dy*dy-dr*dr;
 if(den<=0)return false;
 const u=sat((last.r*dr-last.x*dx-last.y*dy)/den);
 return (last.x+dx*u)**2+(last.y+dy*u)**2<=(last.r+dr*u)**2
}
