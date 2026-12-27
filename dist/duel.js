'use strict'
let p,b,mode='intro',cam=0,time=0,freeze=0,shake=0,flash=0,msgT=0,held=false,joy=[0,0],keys={},fx=[],hits=0,seconds=0
const clamp=(x,m=0,M=1)=>max(m,min(M,x)),dir=a=>[sin(a),0,cos(a)],angle=(a,b)=>atan2(b.x-a.x,b.z-a.z),dist=()=>hypot(p.x-b.x,p.z-b.z)
const music=new Audio('sound/dusk.mp3');music.loop=true;music.volume=.33
function sound(s,v=.55){let a=new Audio('sound/'+s+'.mp3');a.volume=v;a.play().catch(()=>{})}
function reset(){
p={x:0,z:-4,a:0,h:100,energy:100,qi:0,med:3,t:0,state:'',chain:0,last:-2,inv:0,step:0}
b={x:0,z:3,a:PI,h:620,po:0,t:1.2,state:'walk',turn:0,rage:false,step:0}
cam=hits=seconds=freeze=shake=flash=msgT=0;fx=[];$('msg').textContent='';held=false;keys={};joy=[0,0]}
reset()
function menu(title,desc,btn){$('hud').style.display='none';$('menu').style.display='flex';$('title').textContent=title;$('desc').innerHTML=desc;$('start').textContent=btn;music.pause()}
function pause(){if(mode!=='play')return;mode='pause';held=false;keys={};joy=[0,0];$('nub').style.transform='';menu('歇刀','闪避可以取消收招。架刀要赶在金光落下之前。<br>打满敌人的金色架势条，就能破防追击。','继续')}
$('pause').onclick=pause;document.onvisibilitychange=()=>{if(document.hidden)pause()}
$('start').onclick=()=>{if(mode!=='pause')reset();mode='play';$('menu').style.display='none';$('hud').style.display='block';music.play().catch(()=>{});sound('draw')}
function msg(s,t=.75){$('msg').textContent=s;msgT=t}
function move(o,a,v){o.x+=sin(a)*v;o.z+=cos(a)*v;let k=max(1,hypot(o.x,o.z)/(o===p?9.7:8.8));o.x/=k;o.z/=k}
function action(state,d){p.state=state;p.t=d;p.duration=d;p.sent=false}
function input(s){
if(mode!=='play'||p.state==='hurt'||p.state==='roll'||p.state==='ult')return
if(s==='roll'&&p.energy>=19){p.energy-=19;p.inv=.34;p.da=movement()??(p.a+PI);action(s,.43);sound('wind',.28);return}
if(p.t>0){if(s==='light'&&p.state==='light'&&p.t<.24)p.queue=true;return}
p.queue=false
if(s==='heal'&&p.med&&p.h<100){action(s,.82);return}
if(s==='ult'&&p.qi>=100){p.qi=0;p.inv=1.05;action(s,1);sound('roar');return}
if(s==='guard'&&p.energy>=8){p.energy-=8;action(s,.51);sound('draw',.32)}
if(s==='heavy'&&p.energy>=24){held=true;p.charge=0;action('charging',1.4)}
if(s==='light'&&p.energy>=9){p.energy-=9;p.chain=seconds-p.last<.88?p.chain%3+1:1;p.last=seconds;action(s,p.chain===3?.53:.36);sound('cut')}
}
const bindings={KeyJ:'light',KeyK:'heavy',KeyF:'guard',Space:'roll',KeyQ:'heal',KeyR:'ult'}
onkeydown=e=>{if(e.repeat)return;keys[e.code]=1;if(e.code==='Escape')pause();if(bindings[e.code])input(bindings[e.code])}
onkeyup=e=>{keys[e.code]=0;if(e.code==='KeyK')held=false}
oncontextmenu=e=>e.preventDefault()
c.onpointerdown=e=>{if(e.pointerType==='mouse')input(e.button===2?'heavy':'light')}
onpointerup=e=>{if(e.button===2)held=false}
for(let id of Object.values(bindings)){let el=$(id);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);input(id)};el.onpointerup=el.onpointercancel=()=>{if(id==='heavy')held=false}}
let pad=$('pad'),jid
pad.onpointerdown=e=>{jid=e.pointerId;pad.setPointerCapture(jid);pad.onpointermove(e)}
pad.onpointermove=e=>{if(e.pointerId!==jid)return;let r=$('stick').getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,k=max(40,hypot(x,y));joy=[x/k,-y/k];$('nub').style.transform='translate('+40*x/k+'px,'+40*y/k+'px)'}
pad.onpointercancel=pad.onpointerup=()=>{jid=null;joy=[0,0];$('nub').style.transform=''}
function movement(){let x=joy[0]+(keys.KeyD||0)-(keys.KeyA||0),z=joy[1]+(keys.KeyW||0)-(keys.KeyS||0);return hypot(x,z)>.15?cam+atan2(x,z):null}
function sparks(o,k,n=24){for(let i=0;i<n;i++)fx.push({v:[o.x,1.2,o.z],d:[random()*11-5.5,random()*8-2,random()*11-5.5],k,t:.22+random()*.34})}
function damage(d,po,q){
b.h-=d;p.qi=min(100,p.qi+q);sparks(b,fire);freeze=.064;shake=.12;hits++;sound('hit')
if(b.state==='broken')return
b.po+=po
if(b.po>=100){b.po=0;b.state='broken';b.t=2.45;msg('破 势　·　追 击',1.25);sound('roar')}
}
function player(dt){
p.inv-=dt;p.t-=dt;p.a=angle(p,b)
let a=movement(),s=p.state,t=p.duration-p.t
if(!s||s==='charging'){if(a!=null){move(p,a,dt*(s?1.7:4.9));p.step+=dt*12}else p.step=0}
if(!s)p.energy=min(100,p.energy+31*dt)
if(s==='charging'){p.charge=min(1,t/.95);if(!held||p.t<=0){p.energy-=24;action('heavy',.68);sound('cut');return}}
if(s==='roll')move(p,p.da,dt*9.3)
if(s==='heal'&&t>.55&&!p.sent){p.sent=true;p.med--;p.h=min(100,p.h+43);sparks(p,0x99ffbf);sound('wind')}
if(['light','heavy','ult'].includes(s)){
let ult=s==='ult',heavy=s==='heavy',delay=ult?.46:heavy?.3:.14
if(t<delay&&dist()>1.82)move(p,p.a,dt*(ult?20:6))
if(!p.sent&&t>=delay){p.sent=true;if(dist()<(ult?5:heavy?3.9:3.3)){
let d=ult?125:heavy?25+48*p.charge:p.chain===3?33:19
damage(Math.round(d*(b.state==='broken'?1.45:1)),ult?80:heavy?20+p.charge*42:11,ult?0:10)
if(ult){freeze=.17;shake=.34;sparks(b,0xfff8c8,66);msg('破 阵')}
}}}
if(p.t<=0&&s){p.state='';if(s==='light'&&p.queue){p.queue=false;input('light')}}
}
function enemy(dt){
b.t-=dt;let a=angle(b,p),rage=b.rage
if(!rage&&b.h<=310&&b.state==='walk'){b.rage=true;b.t=.45;msg('赤角焚身　·　连斩将至',1.3);sound('roar')}
if(b.state==='walk'){
b.a=a;if(dist()>2.7){move(b,a,(rage?3.7:2.6)*dt);b.step+=dt*7}
if(b.t<=0&&(dist()<3.5||dist()>5)){b.turn++;b.red=dist()>5||b.turn%3===0;b.double=rage&&!b.red;b.state='wind';b.span=b.t=b.red?1.25:rage?.77:1.02;sound('wind',.4)}
}else if(b.state==='wind'){
if(b.t>.36)b.a=a
if(b.red&&b.t<.49&&dist()>2.1)move(b,b.a,dt*13)
if(b.t<=0){
b.state='swing';b.t=.38;shake=.1;sound('cut')
if(dist()<(b.red?4.7:4.1)&&(b.red||cos(a-b.a)>-.25)){
if(p.inv>0){if(p.state==='roll'){msg('踏 雪');p.qi=min(100,p.qi+15);p.energy=min(100,p.energy+16);freeze=.09}}
else if(!b.red&&p.state==='guard'&&p.t>.2){msg('架 返');damage(12,52,26);sparks(p,0xffefae);freeze=.15;b.double=false}
else{p.h-=b.red?34:19;action('hurt',.31);p.inv=.51;move(p,a,1);sparks(p,0xed3914);shake=.31;flash=.45;sound('hit');if(b.red)msg('红光杀招需闪避')}
}}}else if(b.t<=0){
if(b.state==='swing'&&b.double){b.state='wind';b.double=false;b.span=b.t=.62;b.a=a}
else{b.t=b.state==='broken'?1.05:rage?.72:1.24;b.state='walk'}}
}
function update(dt){
seconds+=dt;player(dt);if(b.h>0)enemy(dt)
if(dist()<1.58){let a=angle(b,p),d=1.58-dist();move(p,a,d*.6);move(b,a+PI,d*.4)}
cam+=atan2(sin(p.a-cam),cos(p.a-cam))*min(1,dt*8)
if((msgT-=dt)<0)$('msg').textContent=p.qi>=100?'气 满　·　破 阵':p.state==='charging'&&p.charge>=1?'蓄 势 已 满':''
for(let [id,v] of Object.entries({hp:b.h/6.2,life:p.h,po:b.po,st:p.energy,qi:p.qi}))$(id).style.width=max(0,v)+'%'
$('info').textContent='药酒 × '+p.med+'　'+(p.energy<10?'力竭':'')
$('ename').textContent=b.rage?'焚身 · 赤角':'守山神 · 赤角'
$('ult').style.background=p.qi===100?'#af6314':'#11191dcc'
if(b.h<=0||p.h<=0){let win=b.h<=0;mode='end';menu(win?'山门已开':'魂归雪岭','交锋 '+seconds.toFixed(1)+' 秒　命中 '+hits+' 次　余药 '+p.med+' 口<br>'+(win?'赤角伏诛。雪尽处，山道初明。':'赤角剩余 '+Math.ceil(b.h/6.2)+'% 气血。'+(b.rage?'焚身后，留力躲第二刀。':'金光将落时架刀，可大幅削弱架势。')),'再 战')}
}
function ring(r,y,w,k,a=0,end=T){
for(let i=0;i<48;i++){let t=a+(end-a)*i/48,l=t+(end-a)/48
quad(V(r*sin(t),y,r*cos(t)),V(r*sin(l),y,r*cos(l)),V((r+w)*sin(l),y,(r+w)*cos(l)),V((r+w)*sin(t),y,(r+w)*cos(t)),k)}}
function actor(o,big){
origin=[o.x,0,o.z];yaw=o.a
const S=big?1.81:1,s=o.state,wind=s==='wind',strike=s==='swing',attack=['light','heavy','ult'].includes(s),warn=o.red?0xff3311:0xffdc6a
pole(0,.02,0,S*.55,.007,0x37444a,S*.58,20)
if(wind){ring(o.red?4.6:4,.045,.08,warn,o.red?0:-1.81,o.red?T:1.81);ring(1.1+o.t/o.span*2,.05,.055,warn)}
if(s==='guard')ring(.86,.85,.12,0xffd477,-1.55,1.55)
if(s==='charging')ring(.8,.07,.04+p.charge*.12,fire)
if(s==='ult')for(let i=0;i<9;i++){let a=T*i/9;pole(2*sin(a),.05,2*cos(a),.105,3.8*sin(PI*o.t),0xffde83,0)}
figures.model(o,big)
if(attack||strike){
let q=strike?1-o.t/.38:1-o.t/o.duration,a=1.82-clamp((q-.09)*2.4)*3.77
ring(big?3.35:2.02,1.02,.16,big?0xc62b18:0xffeca8,a-.85,a+.79)}
}
let flakes=Array.from({length:430},()=>[random()*26-13,random()*11,random()*26-13])
function scene(dt){
actor(b,true);actor(p,false);origin=[0,0,0];yaw=0
for(let [x,y,z] of flakes){let l=(y+11-time*1.13%11)%11,X=x+sin(time*.8+y)*1.8;if(y>9)tri([X,l,z],[X+.115*cos(time*3+x),l+.08,z+.044],[X-.05,l+.08,z],0xb62a16);else tri([X,l,z],[X+.036,l+.04,z],[X-.019,l+.049,z],0xffffff)}
for(let v of fx){v.t-=dt;v.d[1]-=14*dt;v.v=add(v.v,v.d,dt);rod(v.v,add(v.v,v.d,.049),.027,0,v.k,3)}
fx=fx.filter(v=>v.t>0)
let a=mode==='intro'?.32+.17*sin(time*.4):cam,r=dir(a+PI/2),f=dir(a),focus=[p.x,1.22,p.z],wide=innerWidth>innerHeight
let eye=add(add(focus,f,-(wide?3.95:4.45)),r,wide?1.15:.52);eye[1]=2.54+min(1.1,dist()*.1)
let look=add(focus,f,min(4,dist()*.47));look[1]=1.38
if(mode==='intro'){eye=add(add(focus,f,-3.4),r,1.36);eye[1]=1.84;look=[-1.3,1.43,.2]}
eye[1]+=shake*(random()-.5);eye[0]+=shake*(random()-.5)
document.body.style.backgroundPosition=(50+sin(cam)*24)+'% 0%'
render(eye,look,mode==='intro'?1.58:1.48)
$('glass').style.background='radial-gradient(ellipse,transparent 44%,rgba('+(flash>0?'185,26,9,'+flash:'4,8,11,.5')+'))'
}
let prev=performance.now()
function frame(now){let dt=min(.04,(now-prev)*.001);prev=now;if(mode==='study')portrait(dt)
if(mode==='play'){freeze-=dt;shake=max(0,shake-dt);flash=max(0,flash-dt);if(freeze<=0){time+=dt;if(mode==='play')update(dt);scene(dt)}}
requestAnimationFrame(frame)}
requestAnimationFrame(frame)

// A separate orbit view uses the same meshes without advancing combat.
let viewingBoss=false,closeup=false,rotation=PI+.38,dragX=null,previousMode
function labelModel(){
$('label').textContent=viewingBoss?'赤角':'行者'
$('near').textContent=closeup?'全身':'近观'
}
$('inspect').onclick=()=>{
previousMode=mode;mode='study';$('menu').style.display='none';$('study').hidden=false;labelModel()
}
$('leave').onclick=()=>{mode=previousMode;$('study').hidden=true;$('menu').style.display='flex';dragX=null}
$('swap').onclick=()=>{viewingBoss=!viewingBoss;rotation=viewingBoss?.3:PI+.38;labelModel()}
$('near').onclick=()=>{closeup=!closeup;labelModel()}
c.addEventListener('pointerdown',e=>{if(mode==='study'){c.setPointerCapture(e.pointerId);dragX=e.clientX}})
c.onpointermove=e=>{if(dragX!==null){rotation+=(e.clientX-dragX)*.014;dragX=e.clientX}}
c.onlostpointercapture=()=>{dragX=null}
function portrait(dt){
if(dragX===null)rotation+=dt*.21
time+=dt
let scale=viewingBoss?1.81:1
origin=[0,0,0];yaw=rotation
let obj={step:0,state:'',t:0,red:false}
figures.model(obj,viewingBoss)
pole(0,.018,0,.5*scale,.006,0x343637,.56*scale,32)
let center=(closeup?1.59:viewingBoss?1.23:1)*scale
let distance=scale*(closeup?1.59:viewingBoss?3.85:3.18)
render([0,center+.19*scale,-distance],[0,center,0],2.32)
}
