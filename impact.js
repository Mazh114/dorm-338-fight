'use strict';
function upperArt(f,a,x,y){
 const u=sat(a.t/a.wind),fade=1-sat((a.t-a.wind)/a.recovery);
 const foot=a.frame===2,col=foot?'#fd8a49':'#76fcff';
 ctx.save();ctx.translate(x,-y);ctx.scale(f.face,1);ctx.globalAlpha=fade;
 const end=1.41-ease(u)*2.62;
 for(let j=0;j<3;j++)sweepArc(3,-52,66-j*7,end,1.95*u,j===1?white:col,5-j);
 for(let i=0;i<6;i++){
  ctx.fillStyle=i%2?white:col;ctx.fillRect(20+i*8,-75+12*Math.cos(i*7)+50*(1-u),2,36*fade)
 }
 ctx.restore()
}
// The first frame shows contact, then the camera settles along the line of the blow.
let impulseDir=1,impulseAge=1;
function contactPulse(dir,weight,guard=false){
 impulseDir=dir;impulseAge=0;
 shake=Math.max(shake,guard?1.7:3.2*weight);
 if(guard)return;
 const bass=weight>1.1?106:153;
 tone(bass,34,.083+.037*weight,'triangle',.093*weight);
 tone(560/weight,92,.035,'square',.021)
}
function shakeCamera(){
 const t=impulseAge;
 const x=t<.23?impulseDir*Math.cos(t*53):Math.cos(time*61);
 const y=t<.23?-.45*Math.cos(t*76):.57*Math.sin(time*83);
 ctx.translate(round(shake*x),round(shake*y))
}
// Short directional spokes expand from the actual point of contact.
function burstFX(x,y,color,direction,size=1,kind='hit'){
 const life=kind==='guard'?.21:.16;
 effects.push({x,y,color,direction,size,kind,life,max:life,dx:0,dy:0})
}
function drawBurst(s){
 const p=sat(1-s.life/s.max),q=1-(1-p)**3;
 ctx.save();ctx.translate(round(s.x),-round(s.y));ctx.scale(s.direction*s.size,s.size);
 ctx.globalAlpha=1-p*p;
 if(s.kind==='guard'){
  sweepArc(5,0,13+q*25,1.98,2.32,s.color,5*(1-p)+1);
  sweepArc(5,0,9+q*22,2,2.26,white,2)
 }else{
  // A compact white core reads even during hit stop, with longer rays on the exit side.
  ctx.fillStyle=white;
  const core=(1-p)**3;
  ctx.fillRect(-18*core,-2,42*core,4);ctx.fillRect(-2,-15*core,4,30*core);
  sweepArc(0,0,4+q*23,0,6.284,s.color,3*(1-p)+.5);
  for(let i=0;i<9;i++){
   const a=i*2.4,r=6+q*(13+(i*7)%19+12*Math.max(0,Math.cos(a)));
   ctx.save();ctx.rotate(a);ctx.fillStyle=i%2?s.color:white;
   ctx.beginPath();ctx.moveTo(r*.3,-3);ctx.lineTo(r+14*(1-p),0);ctx.lineTo(r*.3,3);ctx.closePath();ctx.fill();ctx.restore()
  }
  ctx.fillStyle=white;ctx.fillRect(-7*core,-7*core,14*core,14*core)
 }
 ctx.restore()
}
function bladeTrail(f,a){
 const id=a.gear,u=sat(a.t/a.wind),p=sat((a.t-a.wind)/a.recovery);
 if(!id||a.fixed||a.air||a.up||u<.4||p>.69||a.frame!==1)return;
 const d=f.face,r=a.reach-a.dash-14,c=weapons[id][6],s=ease(sat((u-.4)/.6));
 ctx.save();ctx.translate(f.x,-f.y-57);ctx.scale(d,1);ctx.globalAlpha=(1-p/.69)*s;
 if(id===5){
  for(let i=-2;i<=2;i++)ray(19,i*5,r*s,i===0?5:2,i?c:white)
 }else{
  const length=id===1||id===4?3.75:1.78;
  ctx.scale(1,id===4?.35:id===1?.43:.67);
  for(let i=0;i<3;i++){
   sweepArc(0,0,r-i*5,-length+.48*s,length*s,i===1?white:c,5-i)
  }
  if(id===7){
   ctx.beginPath();ctx.moveTo(27,-16);
   for(let i=1;i<=6;i++)ctx.lineTo(27+(r-27)*i*s/6,i%2?-20:7);
   ctx.strokeStyle=white;ctx.lineWidth=2;ctx.stroke()
  }
 }
 ctx.restore()
}
function afterimage(f,id,size,x,y){
 const d=f.stepDir,p=1-f.evade/.24;
 ctx.save();
 for(let i=2;i>0;i--){
  ctx.globalAlpha=(.34-i*.08)*Math.sin(Math.PI*p);
  drawFighter(id,3,x-i*d*21,-y,f.face,size,.08*d*f.face)
 }
 ctx.restore()
}
function drawHurt(f,id,size){
 const p=1-sat(f.impactTime/.19),kick=f.impactPower,dir=f.impactDir;
 const weight=(.58+.42*Math.sin(Math.PI*sat(p/.38)))*(1-ease(sat((p-.14)/.86)))*kick;
 const recoil=dir*weight;
 drawFighter(id,p<.63?3:0,f.x+recoil*6,-f.y-2*weight,f.face,size,.18*recoil*f.face,f.flash>0,f.ice>0);
 if(p<.65){
  ctx.save();ctx.globalAlpha=1-p/.65;ctx.fillStyle=white;
  for(let i=0;i<3;i++)ctx.fillRect(f.x+dir*(22+p*30),-f.y-size*.69+i*9,dir*(23-i*5),2);
  ctx.restore()
 }
}
function specialMotion(a){
 const u=sat(a.t/a.wind),r=sat((a.t-a.wind)/a.recovery);
 const coil=Math.sin(Math.PI*sat(u/.8)),release=ease(sat((u-.4)/.6));
 const hold=release*(1-ease(sat((r-.12)/.88)));
 const thrust=['spear','rush','jet','mirror','echo'].includes(a.fx);
 const spin=['whirl','pinwheel','tide'].includes(a.fx);
 const low=a.type==='低';
 return {x:hold*(thrust?11:6)-coil*(thrust?8:5),y:low?-5*hold:spin?5*Math.sin(Math.PI*(u+r)/2):0,
  angle:-.13*coil+hold*(low?.16:thrust?.115:.075)}
}
