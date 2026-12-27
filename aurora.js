'use strict';
const farewell='别玩这个游戏了，也别管什么学分绩了，去码头搞点薯条吧';
let film,curtains;
function beginAurora(){
 sequence={kind:'aurora',t:0};effects=[];shake=stop=0;
 root.classList.add('cinema');melody([220,330,494,554])
}
function auroraStep(dt){
 const s=sequence,old=s.t;s.t+=dt;
 for(const [at,hz] of [[1.6,659],[2.4,554],[3.2,494],[4.2,330],[5,440],[6.6,330],[7.2,220]]){
  if(old<at&&s.t>=at)tone(hz,hz,1.7,'sine',.083)
 }
 if(s.t>=12.6){
  root.classList.remove('cinema');sequence=null;finishMirror()
 }
}
function lightStrip(colors){
 const c=surface(1,110),g=c.getContext('2d'),v=g.createLinearGradient(0,0,0,110);
 colors.forEach(([at,col])=>v.addColorStop(at,col));g.fillStyle=v;g.fillRect(0,0,1,110);return c
}
function winterScene(t){
 const w=round(216*W/H),h=216;
 if(!film||film.width!==w)film=surface(w,h);
 curtains??=[
  lightStrip([[0,'#2244aa00'],[.45,'#7261ed38'],[.77,'#ba64ea91'],[.92,'#ff97dfb8'],[1,'#ea60ea00']]),
  lightStrip([[0,'#122cbe00'],[.35,'#166cca37'],[.71,'#19cbb984'],[.9,'#28ed9fe5'],[.95,'#8cffd0e5'],[1,'#00ffc000']]),
  lightStrip([[0,'#1f90dc00'],[.7,'#15afc440'],[.92,'#3aefec91'],[1,'#60fff200']])
 ];
 const g=film.getContext('2d'),pi=Math.PI;
 const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(a),round(b))};
 const hash=i=>{const v=Math.sin(i*73.13+8)*48513;return v-Math.floor(v)};
 function grad(y1,y2,...colors){
  const v=g.createLinearGradient(0,y1,0,y2);
  colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v
 }
 box(0,0,w,h,grad(0,155,'#060d2d','#122556','#34427b','#9c76a7','#fac7bb'));
 for(let i=0;i<w*.82;i++){
  const x=hash(3*i)*w,y=hash(3*i+1)*133;
  g.globalAlpha=.34+.64*Math.sin(t*1.35+i)**2;
  if(i%29===0){box(x-1,y,3,1,'#aecaff');box(x,y-1,1,3,'#ace4fa')}
  box(x,y,1,1,'#ffffff')
 }
 g.globalCompositeOperation='screen';
 for(let j=0;j<3;j++)for(let x=0;x<w;x++){
  const u=x/w,angle=u*2*pi+.31*t+j*1.5;
  const fold=Math.sin(3.6*angle+Math.cos(angle*2.3+t*.4)*1.4);
  const y=56+j*20+25*Math.sin(angle)+8*fold+5*Math.sin(angle*6+.6*t);
  const len=68+25*Math.sin(angle*2.35+.36*t)+hash(x+j)*16;
  g.globalAlpha=(.64+.28*Math.sin(2*angle+.75*t)+.08*fold)*(.74+.26*hash(x+j*53));
  g.drawImage(curtains[j],x,round(y-len),1,round(len))
 }
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const star=sat((t-2.6)/1.32);
 if(star>0&&star<1)for(let i=0;i<31;i++){
  g.globalAlpha=(1-i/31)*Math.sin(pi*star);box(w*(.75-.36*star)+i*2,11+54*star-i*.8,3,1,'#fff8e2')
 }
 g.globalAlpha=1;
 for(let j=0;j<3;j++){
  for(let x=0;x<w;x++){
   const u=x/w;
   const y=127+13*j+9*Math.sin(12*u+j)+8*Math.cos(24*u+2*j)+4*Math.sin(61*u+j)+2*hash(x>>1);
   box(x,y,1,85,['#7776a2','#414e84','#273866'][j]);
   if(j<2)box(x,y,1,2+4*Math.sin(29*u)**2+3*hash(x),j?'#8699c8':'#c3bbd8')
  }
 }
 for(let i=0;i<w/2;i++){
  const x=hash(i+80)*w,base=162+5*Math.sin(x/54),height=6+hash(i)*16+Math.abs(x/w-.5)*31;
  for(let y=0;y<height;y+=2){
   const width=round(y*.13+(y%8)*.34);
   box(x-width,base-height+y,2*width+1,3,i%2?'#15294c':'#1c305a')
  }
 }
 const snow=grad(155,216,'#a0cedc','#d6dcff','#83a9da','#5371af');
 for(let x=0;x<w;x++){
  const y=161+4*Math.sin(x/43)+Math.sin(x/15);
  box(x,y,1,63,snow);box(x,y,1,2,'#edfaff')
 }
 for(let i=0;i<130;i++)box(hash(i*7)*w,166+hash(i+70)*50,1+hash(i+42)*7,1,i%2?'#cde8ff70':'#3a60a04a');
 // Back-facing silhouettes. Hair, coat hems, hat, ears, scarf and antlers are separate layers.
 const gap=Math.min(43,w/5.25);
 for(let i=0;i<4;i++){
  const c=round(w/2+(i-1.5)*gap),base=184+[1,0,2,-1][i];
  const line='#0c1835',coat=['#30345b','#a5b5e1','#d68619','#21355a'][i];
  const hair=['#b2bedb','#df95b0','#d7eaff','#253760'][i];
  const r=(x,y,a,b,k)=>box(c+x,base+y,a,b,k);
  r(-15,-2,33,4,'#42588f');r(-11,2,24,3,'#5e7eb9');
  r(-12,-17,24,18,line);r(-15,-10,30,10,line);r(-9,-20,18,15,line);
  r(-10,-16,20,15,coat);r(-13,-10,3,8,coat);r(10,-10,3,8,coat);
  r(-11,-16,3,6,'#8ddddc');r(8,-16,3,5,'#b8c8ef');
  r(-9,-33,18,16,line);r(-11,-30,22,11,line);r(-7,-35,14,4,line);
  r(-9,-29,18,10,hair);r(-7,-32,14,8,hair);r(-6,-33,12,2,'#c0fff1');
  if(i===0){
   for(let k=0;k<6;k++){const x=-9+k*3;r(x,-34-(k%3),3,7,'#bfcbe4');r(x,-35-(k%3),3,2,'#eefffc')}
   r(-11,-20,22,5,'#ab2348');r(-10,-20,18,1,'#fb6a76');
   for(let k=0;k<12;k++)r(-10-k,-18+Math.sin(t*3+k*.27)*1.5+k*.36,2,3,'#cb3153')
  }else if(i===1){
   r(-10,-28,20,18,hair);r(-8,-16,15,9,hair);
   for(let k=0;k<5;k++)r(-9+k*4,-20,2,10+k%3*2,k%2?'#faadc1':'#b96f9b');
   r(-17,-32,34,4,line);r(-15,-33,30,4,'#c0d8ec');r(-9,-38,18,6,'#bdd5f1');
   r(-6,-40,12,3,'#f3f5ff');r(-9,-35,18,2,'#6183bf');r(6,-37,4,4,'#f8afbf')
  }else if(i===2){
   for(const d of [-1,1])for(let k=0;k<8;k++)r(d*10-(d===1?k:0),-38+k,k+1,2,'#deeff9');
   r(-10,-19,20,6,'#fcbb43');r(-7,-13,14,3,'#b45e1a');r(-3,-10,1,8,'#f9c552');
   for(let k=0;k<11;k++)r(9+k,-4-k*k*.07+Math.sin(2*t+k*.2),3,3,'#57668f')
  }else{
   r(-10,-19,20,3,'#7ccdda');r(-5,-13,10,1,'#5d90aa');
   for(const d of [-1,1]){
    for(let k=0;k<11;k++)r(d*(5+k),-31-k,2,3,'#bde6fb');
    for(let k=0;k<3;k++)r(d*(8+3*k),-41-2*k,2,8-k,'#dcf7fc');
    r(d*7,-12,2,10,'#486288')
   }
  }
 }
 for(let i=0;i<84;i++){
  const y=(t*(5+i%12)+hash(i+232)*216)%216;
  g.globalAlpha=.38+.45*hash(i);box(hash(i+91)*w+Math.sin(.75*t+i)*6,y,i%8?1:2,1,'#ffffff')
 }
 g.globalAlpha=1;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(film,0,0,W,H);ctx.restore()
}
function drawAurora(t){
 if(t<8.8)winterScene(t);
 ctx.save();ctx.fillStyle='#000';
 ctx.globalAlpha=t<1?1-ease(t):ease(sat((t-7.35)/1.45));
 ctx.fillRect(0,0,W,H);
 if(t>9.05){
  ctx.globalAlpha=ease(sat((t-9.05)/.56))*(1-ease(sat((t-12)/.6)));
  const size=Math.min(H*.066,W/19);
  ctx.font='bold '+round(size)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=white;
  ctx.fillText(farewell.slice(0,18),W/2,H*.5-size*.96);
  ctx.fillText(farewell.slice(18),W/2,H*.5+size*.96)
 }
 ctx.restore()
}
