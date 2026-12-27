'use strict';
const imgs={},sheet={hero:[0,0,744,601],lean:[0,604,977,420],d:[697,9,839,765],c:[14,0,608,600],f:[633,0,607,591],a:[27,601,586,640],l:[779,600,303,654]};
const red='#ee391d',gold='#ffcb64',ink='#0c1625',paper='#fff3ce';
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
async function preload(){
 await Promise.all(['cast','fiends',...maps,...maps.map(k=>k+'-v')].map(async k=>{
  let i=new Image;i.src='art/'+k+'.webp';await i.decode();imgs[k]=i
 }));
 for(let [k,[x,y,w,h]] of Object.entries(sheet)){
  const c=canvas(390,round(h*390/w)),g=c.getContext('2d');
  g.scale(c.width/w,c.height/h);g.imageSmoothingQuality='high';
  if(k==='hero')g.clip(new Path2D('M0 0H744V264L665 475V601H0Z'));
  if(k==='d')g.clip(new Path2D('M151 0H839V765H296L0 612V278H118Z'));
  if(k==='lean')g.clip(new Path2D('M0 0H721L905 157H977V420H0Z'));
  g.drawImage(['hero','lean','d'].includes(k)?imgs.cast:imgs.fiends,x,y,w,h,0,0,w,h);imgs[k]=c
 }
 delete imgs.cast;delete imgs.fiends
}
const leaf=new Path2D('M-1 1 Q-8 0 -13 -6 L-8 -6 L-12 -13 L-4 -9 L-5 -14 L0 -10 L3 -22 L6 -12 L10 -16 L9 -8 L17 -11 L14 -5 L18 -6 Q10 2 2 1 L-2 8 L-3 8Z');
function textures(){
 let c=imgs.moon=canvas(450,450),g=c.getContext('2d');
 g.beginPath();g.arc(225,225,223,0,T);g.clip();
 let f=g.createLinearGradient(0,0,20,455);f.addColorStop(0,'#b4231b');f.addColorStop(.53,'#e34628');f.addColorStop(1,'#ff9266');g.fillStyle=f;g.fillRect(0,0,450,450);
 for(let i=0;i<33000;i++){g.fillStyle=Math.random()>.45?'#ffeadb12':'#4310100e';g.fillRect(rand(0,450),rand(0,450),rand(1,3),rand(1,3))}
 c=imgs.light=canvas(160,160);g=c.getContext('2d');f=g.createRadialGradient(80,80,0,80,80,80);
 f.addColorStop(0,'#fff7d2');f.addColorStop(.27,'#fff2c2b0');f.addColorStop(1,'#ffe49e00');g.fillStyle=f;g.fillRect(0,0,160,160);
 c=imgs.brush=canvas(850,140);g=c.getContext('2d');g.translate(425,70);g.rotate(-.017);
 for(let i=0;i<1350;i++){
  let y=rand(-53,53),r=abs(y)/53;g.globalAlpha=rand(.12,.9);g.fillStyle='#07101b';g.fillRect(rand(-425,-294)+r*r*62,y,rand(644,763)-r*r*89,rand(.3,2.9))
 }
}
class Painter{
 constructor(c){
  this.c=c;this.g=c.getContext('2d');this.fx=[];this.bits=[];this.flash=this.shake=this.dim=this.t=0;
  this.low=matchMedia('(prefers-reduced-motion: reduce)').matches;
  textures();
  this.dust=Array.from({length:134},(_,i)=>({x:Math.random(),y:Math.random(),a:rand(0,T),s:rand(.12,.8),z:rand(.52,1.3),id:i}))
 }
 size(w,h,r){
  this.w=w;this.h=h;this.c.width=round(w*r);this.c.height=round(h*r);this.g.setTransform(r,0,0,r,0,0);this.fx=[];this.bits=[]
 }
 sprite(k,x,y,w,dir=1,r=0,alpha=1){
  let g=this.g,i=imgs[k],h=w*i.height/i.width;g.save();g.translate(x,y);g.rotate(r);g.scale(dir,1);g.globalAlpha*=clamp(alpha);g.drawImage(i,-w/2,-h/2,w,h);g.restore()
 }
 line(x,y,u,v,c,l=1){let g=this.g;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=l;g.stroke()}
 circle(x,y,r,c,l=0,a=0,b=T){
  let g=this.g;g.beginPath();g.arc(x,y,max(0,r),a,b);if(l){g.strokeStyle=c;g.lineWidth=l;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 word(s,x,y,size,c,edge=0){
  let g=this.g;g.save();g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font=size+'px Yue,"Songti SC",serif';
  if(edge){g.strokeStyle='#10131be0';g.lineJoin='round';g.lineWidth=edge;g.strokeText(s,x,y)}
  g.fillText(s,x,y);g.restore()
 }
 star(x,y,r,a,c){
  let g=this.g;g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);g.fillStyle=c;
  g.fill(new Path2D('M1 0 .105 .07 0 .55 -.1 .08 -1 0 -.1 -.07 0 -.6 .105 -.06Z'));g.restore()
 }
 ring(x,y,r,a,c){
  for(let i=0;i<4;i++){let q=a+i*PI/2;this.circle(x,y,r,c,2,q+.13,q+1.43);this.star(x+cos(q)*r,y+sin(q)*r,6,q,c)}
 }
 motes(menu,win){
  const g=this.g,t=this.t,w=this.w,h=this.h;g.save();
  for(let p of this.dust){
   let fl=p.id<43;
   if(fl&&(!menu&&p.s>.55||this.low&&p.s>.3))continue;
   let x=(p.x*(w+90)+(fl?26+p.s*64:11)*t*p.z+42*sin(t*.69+p.a))%(w+90)-45;
   let y=(p.y*(h+90)+(fl?22+p.z*p.s*33:7)*t+32*cos(t*p.z+p.a))%(h+90)-45;
   if(!fl){g.globalAlpha=.35+.34*sin(t*1.65+p.a);this.circle(x,y,p.s*2,p.a>3?'#fffbe1':'#ffd585');continue}
   let s=p.s*(menu?.88:.68);
   g.save();g.translate(x,y);g.rotate(t*p.z+p.a+sin(t*1.6+p.a));g.scale(s*(.1+sin(p.a+t*2.1)*.86),s);
   g.globalAlpha=menu?.84:.59;
   if(win){g.fillStyle=p.id%3?'#eea0ac':'#fff3ec';g.beginPath();g.ellipse(0,0,7,12,0,0,T);g.fill()}
   else{g.fillStyle=['#9b1c17','#b52a19','#ee3e1f','#661112'][p.id%4];g.fill(leaf);this.line(-2,8,4,-17,'#541514',.9)}
   g.restore()
  }g.restore()
 }
 scene(b){
  let g=this.g,w=this.w,h=this.h,t=this.t,i=imgs[maps[b.i]+(w<h*.96?'-v':'')];
  g.drawImage(i,-7,-7,w+14,h+14);
  let x=w*(b.i===0?.62:.51),y=h*.28,r=min(w*.159,h*.132)*(b.i===2?1.39:.9);
  if(b.i!==1){
   g.save();g.globalAlpha=b.i?.85:.69;g.globalCompositeOperation='multiply';
   if(b.phase==='fall'||b.i===2&&b.phase==='clear'){
    let z=b.phase==='fall'?clamp((b.age-.18)/1.98):1;g.globalAlpha*=1-z;
    for(let s of [-1,1]){
     g.save();g.translate(x,y);g.rotate(-.56);g.beginPath();g.rect(-2*r,0,4*r,2*r*s);g.clip();
     g.translate(-s*r*.72*z*z,s*r*.38*z);g.rotate(.56);g.drawImage(imgs.moon,-r,-r,2*r,2*r);g.restore()
    }
   }else g.drawImage(imgs.moon,x-r,y-r,2*r,2*r);
   g.restore();
   for(let k=0;k<8;k++){
    let u=x+sin(t*.077+2*k)*r*.89,v=y+r*(.31+k*.075),q=g.createLinearGradient(u-r*1.45,0,u+r*1.45,0);
    q.addColorStop(0,'#fff4e700');q.addColorStop(.57,'#fff4e768');q.addColorStop(1,'#fff4e700');this.line(u-r*1.45,v,u+r*1.45,v-r*.04,q,k*1.17+.1)
   }
  }
  if(!b.i){
   g.save();g.globalAlpha=.49;
   for(let j=0;j<35;j++){let sy=.878+j*.0035;g.drawImage(i,0,i.height*sy,i.width,2,sin(j*1.2+t*1.7)*6,h*sy,w,h*.0023)}
   for(let j=0;j<45;j++){
    g.globalAlpha=.26+.2*sin(t*2+j);let u=x+sin(j*8.818)*r*(.14+j*.018),v=h*(.88+.12*((.618*j+t*.021)%1));this.line(u,v,u+5+j%20,v,paper,1.42)
   }g.restore()
  }
  for(let j=0;j<7;j++){
   let u=(w*.29+t*11+j*19)%(w*1.18)-w*.09,v=.26*h-abs(j-4)*7+6*cos(t*.58+j),z=sin(t*3.8+j*.8)*4;
   g.beginPath();g.moveTo(u-7,v-z);g.quadraticCurveTo(u-2,v-z-1,u,v+1);g.quadraticCurveTo(u+3,v-z-3,u+8,v-z);g.lineTo(u,v+2);g.fillStyle='#172330a9';g.fill()
  }
  this.motes(false);this.dim=mix(this.dim,b.aim?.53:0,.2);
  if(this.dim>.01){g.fillStyle='rgba(7,20,44,'+this.dim+')';g.fillRect(-14,-14,w+28,h+28)}
 }
 threat(x,y,a,t,len){
  let g=this.g;g.save();g.translate(x,y);g.rotate(a);
  let c=g.createLinearGradient(0,0,len,0);c.addColorStop(0,'#ff290f');c.addColorStop(1,'#af181318');
  g.globalAlpha=.1+.28*t;this.line(0,0,len,0,c,16+4*t);g.globalAlpha=.95;this.line(0,0,len,0,c,2);this.line(0,0,len*t,0,'#ff6024',2.6);g.restore()
 }
 dragon(d,b){
  let g=this.g,x=d.x,y=d.y,t=b.clock,last=d.tail.length-1;g.save();
  if(b.phase==='fall')g.globalAlpha=clamp(1-b.age*.68);
  for(let i=last;i>=0;i--){
   const p=d.tail[i],v=i?d.tail[i-1]:d,r=44*(1-i/(last+2))**.62,a=angle(p,v);
   g.save();g.translate(p.x,p.y);g.rotate(a);g.scale(1,cos(a)<0?1:-1);
   if(i===last)for(let j=-5;j<=5;j++){
    let l=88+sin(1.2*j)*38,z=sin(j*.7+t*4)*21;
    g.beginPath();g.moveTo(14,j*.7);g.bezierCurveTo(-33,z-5,-l*.68,j*8-z,-l,j*5+z*.61);
    g.bezierCurveTo(-l*.68,j*10-z,-32,z+14,15,j*1.1+2);g.fillStyle=j%4?'#151e31':'#971b15';g.fill()
   }
   if(i===12||i===31){
    g.save();g.scale(r/37,r/37);g.rotate(.16*cos(t*3.3+i));g.fillStyle='#141b2b';
    g.fill(new Path2D('M9 -13 Q-13 -41 -38 -46 L-30 -49 -44 -58 Q-22 -55 -21 -64 L2 -85 13 -79 Q-1 -50 -11 -48 Q13 -44 24 -16 Z'));
    for(let j=0;j<4;j++){
     g.save();g.translate(6,-81);g.rotate(-.45-j*.61+.17*sin(t*3+j));g.fill(new Path2D('M-4 4Q20 4 19 -11Q13 -6 -4 -6Z'));
     g.fillStyle='#e0bd77';g.fill(new Path2D('M15 -6 Q26 -7 27 4Q23 -3 15 -1Z'));g.restore()
    }this.line(-3,-68,12,-77,'#b2924c',4);g.restore()
   }
   g.beginPath();g.moveTo(-r*.3,r*.67);g.quadraticCurveTo(-r*.19,r,-r*1.42,r*(1.44+.25*sin(t*6+i*1.7)));g.lineTo(r*.45,.79*r);g.fillStyle=i%4?'#141d2a':'#952b21';g.fill();
   let q=g.createLinearGradient(0,-r,0,r);
   for(let [v,col] of [[0,ink],[.08,'#957b52'],[.16,'#493d32'],[.27,'#0b1321'],[.63,'#24334d'],[1,'#060c16']])q.addColorStop(v,col);
   g.fillStyle=q;g.beginPath();g.ellipse(0,0,r*.65+5,r,0,0,T);g.fill();
   for(let j=-1;j<=1;j++){
    g.strokeStyle=(i*31+j*17)%5?'#988470bd':'#d1a15a';g.lineWidth=1.1;g.beginPath();g.moveTo(-r*.25,(j-.5)*r*.5);g.quadraticCurveTo(-r*.94,j*r*.47,-r*.24,(j+.5)*r*.5);g.stroke()
   }g.restore()
  }
  let sz=min(219,this.w*.343);
  if(d.guard){this.circle(x,y,sz*.45,'#ffb63726');this.ring(x,y,sz*.46,t,gold);this.circle(x,y,sz*.49,'#d49837',2)}
  let tilt=d.tail[4]?atan2(y-d.tail[4].y,abs(x-d.tail[4].x))*d.face*.47:0;
  this.sprite('d',x,y,sz,-d.face,tilt,d.guard?.65:1);
  if(d.hit)this.star(x,y,d.hit*540,.5,paper);
  if(!d.guard&&b.phase==='fight'){this.ring(x,y,54+sin(t*4)*4,-t*.93,'#f04b24');this.star(x,y,14,t,paper)}
  g.restore()
 }
 foe(e,b){
  let g=this.g,a=e.age,k=e.kind,sz=(k==='l'?43:k==='a'?90:k==='c'?82:73)*(e.max?1.77:1),dir=k==='c'?-e.face:1;
  g.save();g.translate(e.x,e.y);let s=clamp(a*4.8);g.scale(s,s);
  if(k==='s'){
   this.sprite('light',0,0,118);this.circle(0,0,28,'#281c1a');this.circle(0,0,28,'#fff2ad',2);
   this.ring(0,0,36,b.clock,'#ac5a19');this.ring(0,0,40,-b.clock,gold);this.word('封',0,0,34,'#ffda80');g.restore();return
  }
  this.sprite('light',0,0,sz*1.85,1,0,.72);
  if(e.max){
   this.ring(0,0,sz*.64,b.clock*.67,'#ba2416');this.circle(0,0,sz*.59,'#ba2416',1.5);
   for(let i=0;i<19;i++){let q=i/19*T+b.clock*.6,r=sz*.61,v=r+sz*(.12+.065*cos(i*3));this.line(cos(q)*r,sin(q)*r,cos(q+.11)*v,sin(q+.11)*v,'#a81b27',2)}
  }
  if(e.mode==='rush')for(let j=3;j>0;j--)this.sprite(k,-cos(e.ang)*j*19,-sin(e.ang)*j*19,sz,dir,0,.13);
  if(e.mode==='wind'){
   this.circle(0,0,sz*.64,'#ba1d1b6e',2);this.circle(0,0,sz*.64,red,4,-PI/2,-PI/2+clamp(1-e.wait/e.full)*T);this.star(0,-sz*.63,10,0,red)
  }
  this.sprite(k,0,0,sz,dir,k==='c'?sin(a*6)*.13:sin(a*2.7)*.06);
  if(e.hit)this.star(0,0,e.hit*390,.63,gold);
  if(k==='a')for(let i=0;i<e.hp;i++)this.star((i-(e.hp-1)/2)*17,sz*.57,11,PI*.5,'#fcad32');
  g.restore()
 }
 player(b){
  let g=this.g,p=b.p,d=b.dash,x=p.x,y=p.y+(d?0:sin(b.t*3.1)*4),dir=p.face,t=b.t;
  g.save();if(b.phase==='lost'){g.globalAlpha=clamp(1-b.age*1.38);g.translate(0,b.age*b.age*124)}
  if(b.safe&&!d&&!b.storm){this.ring(x,y,54+cos(t*6)*3,t*1.53,paper);g.globalAlpha=.87+.13*cos(t*22)}
  this.sprite('light',x,y,174);
  if(d){
   this.sprite('lean',x,y,147,dir,d.r-(dir<0?PI:0));this.star(x+cos(d.r)*64,y+sin(d.r)*64,32,d.r,paper)
  }else{
   this.circle(x,y,51,'#f6ffffa8',1.3);g.save();g.translate(x,y);g.scale(dir,1);
   for(let j=0;j<2;j++){
    g.beginPath();g.moveTo(5,-19);let v=sin(t*4+j*2);
    g.bezierCurveTo(-50,-42+v*17,-52,6-v*26,-99-j*14,-23+v*27+j*10);
    g.bezierCurveTo(-56,12-v*26,-43,-31+v*17,5,-16);g.fillStyle=j?'#9b1715':'#e22e21';g.fill()
   }
   g.restore();this.sprite('hero',x,y,121,dir,sin(t*2.8)*.036);this.star(x+dir*57,y-39,11+sin(t*6)*5,.57,'#fffefd')
  }g.restore()
 }
 aim(b){
  const g=this.g,guide=b.guide&&!b.aim,t=this.t,q=guide?b.enemies[1]:b.aim;
  if(!q)return;
  const {a,b:end,hits,r}=b.path(q),d=dist(a,end);
  if(guide)this.circle(q.x,q.y,53+9*cos(t*4),'#ce241cdd',2.4);
  g.save();g.translate(a.x,a.y);g.rotate(r);
  this.line(0,0,d,0,guide?'#a22a2233':'#ffe37c44',b.width*2);
  g.setLineDash(guide?[9,10]:[16,5]);g.lineDashOffset=-(t*46%38);
  this.line(0,0,d,0,guide?'#bb291d':'#fffbd7',2.4);g.setLineDash([]);
  if(!guide){
   for(let s of [-1,1])this.line(0,s*b.width,d,s*b.width,'#ffebae90',1);
   this.star(d,0,21,0,'#ffffef');this.circle(d,0,13,'#ffe2a2',1.9)
  }g.restore();
  if(!guide){
   for(let {e} of hits){this.ring(e.x,e.y,e.r+14,t*1.2,paper);this.ring(e.x,e.y,e.r+18,t*1.2,gold)}
   this.circle(a.x,a.y,60,'#ffe9a2',3,-PI/2,-PI/2+clamp(1-b.hold/b.focus)*T);
   if(hits.length>1)this.word(hits.length+' 连击',clamp(q.x,64,this.w-64),max(b.top,q.y-72),25,paper,5)
  }
 }

 event(k,e){
  if(k==='start'){this.fx=[];this.bits=[];this.flash=this.shake=this.dim=0;return}
  if(['swing','hit','parry','multi','heal','zap','lightning','break','wound'].includes(k))
   this.fx.push({...e,k,t:0,len:k==='swing'?.44:k==='lightning'||k==='zap'?.32:.74});
  let n={hit:46,parry:14,wound:34,break:70,slay:210,boom:70}[k];
  if(n){
   this.shake=this.low?0:n>=70?15:k==='hit'?5:k==='parry'?2:11;
   if(n>=70&&!this.low)this.flash=.52;
   for(let j=0;j<n*(this.low?.25:1);j++){
    let a=rand(0,T),v=rand(56,580)*(k==='slay'?2:1);
    this.bits.push({x:e.x,y:e.y,vx:cos(a)*v,vy:sin(a)*v,c:[ink,ink,ink,'#381824',red,'#e54619',gold,paper][j%8],r:rand(1,6),t:0,len:rand(.29,.9),spark:j%8>4})
   }
   if(this.bits.length>420)this.bits.splice(0,this.bits.length-420)
  }
 }
 ribbon(f,v){
  let g=this.g,{a,b,r}=f,k=1-(1-clamp(f.t/.134))**2,d=dist(a,b)*k;
  g.save();g.translate(a.x,a.y);g.rotate(r);g.globalAlpha=v;
  for(let j=1;j<5;j++)this.sprite('lean',d*j*.168,0,129,1,0,v*.24);
  g.beginPath();g.moveTo(-25,4);g.quadraticCurveTo(.4*d,-39*v,d+45,-1);g.quadraticCurveTo(.4*d,16*v,-25,4);g.fillStyle=ink;g.fill();
  g.beginPath();g.moveTo(-37,5);g.quadraticCurveTo(.31*d,29*v,d+55,-4);g.quadraticCurveTo(.38*d,13*v,-37,5);g.fillStyle='#d52618';g.fill();
  this.line(-12,2,d+10,-2,'#ff6b29',9*v);this.line(-8,2,d+56,-3,'#fffdea',4.1*v);this.line(d*.19,-19*v,d+19,-4,'#fcfdff',1.2);this.star(d,0,41,-.17,paper);g.restore()
 }
 effects(dt){
  let g=this.g;
  for(let p of this.bits){
   p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*3.9;p.vy+=(255-p.vy*3.2)*dt;
   g.globalAlpha=clamp((1-p.t/p.len)*2);
   if(p.spark)this.line(p.x,p.y,p.x-p.vx*.052,p.y-p.vy*.052,p.c,p.r*.59);else this.circle(p.x,p.y,p.r*(1-p.t/p.len),p.c)
  }
  this.bits=this.bits.filter(p=>p.t<p.len);g.globalAlpha=1;
  for(let f of this.fx){
   f.t+=dt;let t=clamp(f.t/f.len),v=1-t,{x,y,k}=f;if(!v)continue;g.save();
   if(k==='swing')this.ribbon(f,v);
   else if(k==='lightning'||k==='zap'){
    g.translate(x,y);g.rotate(k==='zap'?PI/2:f.a);g.globalAlpha=v;
    this.line(-2000,0,2000,0,'#ff612c66',36*v);this.line(-2000,0,2000,0,paper,12*v);
    for(let j=0;j<3;j++){
     g.beginPath();g.moveTo(-1650,0);for(let u=-1600;u<1690;u+=29)g.lineTo(u,rand(-19,19));g.strokeStyle=j?paper:gold;g.lineWidth=3*v;g.stroke()
    }
   }else{
    if(k==='hit'&&f.dead&&t<.56&&['c','a','f'].includes(f.kind)){
     for(let m of [-1,1]){
      let r=f.radian;g.save();g.translate(x-m*sin(r)*t*92,y+m*cos(r)*t*92+t*t*235);g.rotate(r+m*t);g.beginPath();g.rect(-140,0,280,146*m);g.clip();g.globalAlpha=.7*(1-t/.56);
      this.sprite(f.kind,0,0,f.max?128:74,f.kind==='c'?-f.face:1,-r);g.restore()
     }
    }
    if(t<.52&&k!=='multi'){
     let z=1-t/.52;g.globalAlpha=z;this.circle(x,y,17+(1-z*z)*95,'#fff4b1',4*z);this.star(x,y,127*z,f.radian||0,'#fffbd8');this.star(x,y,106*z,(f.radian||0)+.4,gold)
    }
    let label=k==='hit'?'+'+f.value:k==='multi'?'一剑 '+f.n+' 斩':k==='heal'?'气血 +1':'';
    g.globalAlpha=clamp(v*2.7);
    if(label)this.word(label,clamp(x,75,this.w-75),max(85,y-43-t*68),k==='multi'?29:21,k==='multi'?gold:paper,4)
   }g.restore()
  }
  this.fx=this.fx.filter(f=>f.t<f.len)
 }
 sword(x,y,r,l){
  let g=this.g;g.save();g.translate(x,y);g.rotate(r);g.scale(l/115,l/115);
  let path=new Path2D('M-5 -75 -3 -13 0 0 3 -13 5 -75Z');g.fillStyle=paper;g.fill(path);g.strokeStyle=gold;g.lineWidth=1.1;g.stroke(path);
  this.line(0,-75,0,-106,gold,5);this.line(-14,-77,14,-77,gold,4);this.star(0,-77,13,0,'white');g.restore()
 }
 storm(b){
  const g=this.g,w=this.w,h=this.h,f=1.32-b.storm,t=clamp(f/.66),x=w/2,y=h*.46,r=min(w*.37,270);
  g.save();g.globalAlpha=clamp(b.storm/.45);g.fillStyle='#060e1d99';g.fillRect(0,0,w,h);
  if(t<.98){
   this.ring(x,y,r,t*1.86,gold);this.circle(x,y,r*.83,'#ffd86a',1.7);this.ring(x,y,r*.66,-t*2,paper);
   for(let j=0;j<22;j++){let a=j*PI/11+t*1.8;this.sword(x+r*cos(a),y+r*sin(a),a+PI*.5,95)}
  }
  for(let j=0;j<30;j++){
   let z=clamp((f-.22-j%6*.056)/.23),v=mix(-100,h*1.54,z*z),u=(j*.618%1)*w+(h*.52-v)*.32;
   this.sword(u,v,.31,200);if(z>0)this.line(u,v,u+164,v-530,'#fff2b4aa',1.8)
  }
  this.word('万 剑 归 宗',x,y,min(w*.091,59),paper,5);g.restore()
 }
 title(b){
  let g=this.g,w=this.w,h=this.h,t=b.age,incoming=b.phase==='intro',sum=b.phase==='summon',span=incoming?1.78:sum?2.35:1.45;
  let x=w/2,y=h*(sum?.53:.47),width=min(w*.98,670)*(1+.04*t);
  g.save();g.globalAlpha=clamp(min(t*5,(span-t)*3.3));g.drawImage(imgs.brush,x-width*.5,y-82,width,166);
  let cap=b.endless?'无 尽 · '+(b.step+1):sum?'终 局':'第 '+'壹贰叁'[b.i]+' 章';
  this.word(cap,x,y-35,19,'#ffcf88');
  this.word(incoming?chapters[b.i].split('').join('  '):sum?'蚀 月 玄 龙':b.i===2?'长 夜 破 晓':'破  境',x,y+15,49,paper);
  for(let s of [-1,1]){this.line(x+s*57,y-36,x+s*104,y-36,'#d9ae67');this.star(x+s*109,y-36,5,0,'#d9ae67')}
  if(incoming&&t<.45){g.globalAlpha=clamp(1-t/.45);g.fillStyle=ink;g.fillRect(0,0,w,h*.54*(1-t/.45));g.fillRect(0,h*(.46+.54*t/.45),w,h*.55)}
  g.restore()
 }
 render(b,dt,win){
  const g=this.g,w=this.w,h=this.h;g.clearRect(0,0,w,h);
  this.t+=dt*(b?.slow?.16:1)*(this.low?.22:1);
  if(!b||win){this.motes(true,win);return}
  const q=this.shake;this.shake*=Math.exp(-12*dt);this.flash=max(0,this.flash-dt*3);g.save();
  if(q>.2)g.translate(rand(-q,q),rand(-q,q));
  this.scene(b);
  for(let e of b.enemies)if(e.mode==='wind'){
   const f=1-e.wait/e.full;
   if(e.kind==='f')for(let i=-1;i<=1;i++)this.threat(e.x,e.y,e.ang+i*.27,f,655);
   else this.threat(e.x,e.y,e.ang,f,695)
  }
  for(let l of b.beams)if(!l.fired)for(let r of [l.a,l.a+PI])this.threat(l.x,l.y,r,l.age/1.17,1490);
  if(b.boss?.kind==='d'&&(!b.boss.dead||b.phase==='fall')){
   if(b.boss.guard)for(let z of b.enemies)if(z.kind==='s')this.line(b.boss.x,b.boss.y,z.x,z.y,'#f18f0cbb',2);
   this.dragon(b.boss,b)
  }
  for(let e of b.enemies)if(!e.dead&&e.kind!=='d')this.foe(e,b);
  for(let p of b.balls)if(!p.dead){
   g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle='#b41c12aa';g.fill(new Path2D('M-46 0Q5 -23 10 0 Q4 19 -46 0'));
   this.circle(0,0,12,'#821515');this.circle(0,0,9,'#ff451b');this.circle(1,0,5,'#ffe698');this.star(0,0,13,0,paper);g.restore()
  }
  this.aim(b);this.player(b);this.effects(b.freeze?0:dt);
  if(b.storm)this.storm(b);
  if(b.phase==='fall'){
   let u=clamp(b.age/.33),z=clamp((2.28-b.age)*.85),span=hypot(w,h);
   g.save();g.globalAlpha=z;g.translate(w/2,h/2);g.rotate(-.56);
   for(let [color,l] of [[ink,37],[red,22],[paper,9]])this.line(-span,0,mix(-span,span,u),0,color,l*z);g.restore()
  }
  g.restore();
  if(b.red){g.save();g.globalAlpha=b.red*1.4;let gradient=g.createRadialGradient(w/2,h/2,0,w/2,h/2,hypot(w,h)/2);gradient.addColorStop(.3,'#ce1e0700');gradient.addColorStop(1,'#d61c03');g.fillStyle=gradient;g.fillRect(0,0,w,h);g.restore()}
  if(this.flash>.01){g.fillStyle='rgba(255,241,206,'+this.flash+')';g.fillRect(0,0,w,h)}
  if(['intro','summon','clear'].includes(b.phase))this.title(b)
 }
}
