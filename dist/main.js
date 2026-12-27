'use strict';
const $=id=>document.getElementById(id),app=$('app'),surface=$('game'),panel=$('panel'),veil=$('veil'),painter=new Painter(surface);
const paths={
 book:'M8 5h17a2 2 0 0 1 2 2v16H11a3 3 0 0 0 0 6h13V7M8 26V5a3 3 0 0 0-6 0v4h6m14 20h3m-11-13 6-6m-8 4 4 4',
 medal:'M6 6h20m-18 0 2 20h12l2-20M16 2v4m0 20v4M3 4v4M29 4v4m-18 8 5-6 5 6-5 6z',
 blade:'M11 23 27 7 28 3 24 4 8 20m-2-4 10 10m-5-4-6 6-1-1 6-6M4 29l-1-1m13-13 8-8',
 bolt:'M22 2 7 18l8-1-4 14 15-18-9 2z',
 heart:'M16 29C-6 17 17 11 16 3c17 15 1 22 0 26ZM16 27Q1 27 2 12q4 1 8 5m6 10q14-1 14-15-6 2-8 5M16 28V16',
 ice:'M16 2v28M4 23 28 9M4 9l24 14M11 5l5 5 5-5M11 27l5-5 5 5M4 16l6-3-1-6m19 9-6 3 1 6M4 16l6 3-1 6m19-9-6-3 1-6',
 drop:'M16 2C10 12 6 13 6 20a10 10 0 1 0 20 0C26 13 21 12 16 2Zm-5 17q0 6 6 6',
 storm:'M16 2v23m-3-5h6m-3 5v5M5 6l6 20M21 26l6-20M5 22l6-2m10 0 6 2',
 pause:'M10 7v18h2V7zM20 7v18h2V7z',full:'M5 12V5h7m8 0h7v7m0 8v7h-7M5 20v7h7',close:'M7 7l18 18M7 25 25 7',
 sound:'M5 12h5l7-6v20l-7-6H5zm16-2a8 8 0 0 1 0 12m3-16a13 13 0 0 1 0 20',
 mute:'M4 12h5l7-6v20l-7-6H4zm17 1 7 7m-7 0 7-7'
};
const icon=k=>'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon));
const key='ashen-moon.1',data={best:0,endless:0,far:0,combo:0,wide:0,parries:0,clean:false,win:0,sound:true,traces:[]};
try{Object.assign(data,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
let world=null,modal='',prev='',ptr=null,ready=false,pending='',last=performance.now(),cache={},reel=null,cursor,keyboard=false;
const music=new Audio('sound/dusk.mp3');music.loop=true;music.preload='auto';music.volume=.43;
let audioCtx=null;
const samples={};
for(const k of ['draw','wind','hit','roar','cut'])fetch('sound/'+k+'.mp3').then(r=>r.arrayBuffer()).then(b=>{samples[k]=b;if(audioCtx)decode(k)}).catch(()=>{});
function decode(k){
 const b=samples[k];if(!(b instanceof ArrayBuffer))return;
 samples[k]=null;audioCtx.decodeAudioData(b,s=>samples[k]=s,()=>{})
}
function unlock(){
 if(!data.sound)return;
 try{
  if(!audioCtx){audioCtx=new(window.AudioContext||window.webkitAudioContext)();for(let k in samples)decode(k)}
  if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{})
 }catch{}
}
const timers={};
function fx(k,v=1,speed=1,delay=0){
 const c=audioCtx;if(!data.sound||!c||!samples[k]||samples[k] instanceof ArrayBuffer||document.hidden)return;
 if(!delay&&c.currentTime-(timers[k]??-1)<.066)return;
 timers[k]=c.currentTime;const s=c.createBufferSource(),g=c.createGain();
 s.buffer=samples[k];s.playbackRate.value=speed;g.gain.value=v*.76;s.connect(g);g.connect(c.destination);s.start(c.currentTime+delay)
}
function soundLabel(){
 $('sound').innerHTML=icon(data.sound?'sound':'mute');$('sound').setAttribute('aria-label',data.sound?'静音':'开启声音')
}
function playMusic(){if(data.sound&&!document.hidden&&app.dataset.mode!=='home')music.play().catch(()=>{})}
function soundEvent(k,e){
 switch(k){
  case 'start':fx('draw',.94);break;
  case 'swing':fx('wind',.69,rand(.86,1.23));break;
  case 'hit':fx('cut',.54,rand(.96,1.37));fx('hit',e.max?.65:.35,rand(1.04,1.32));break;
  case 'rush':fx('wind',.45,.75);break;
  case 'shot':fx('wind',.42,1.52);break;
  case 'parry':fx('draw',.45,1.66);break;
  case 'heal':case 'ready':fx('draw',.48,1.3);break;
  case 'roar':fx('roar',1.22,.93);fx('hit',.7,.63);break;
  case 'warn':fx('wind',.51,.59);break;
  case 'zap':case 'lightning':fx('hit',.63,.92);break;
  case 'slay':fx('roar',1.05,1.18);fx('cut',1,.68);fx('hit',.85,.63,.14);break;
  case 'wound':case 'break':fx('hit',.94,.67);break;
  case 'ultimate':fx('draw',1,.72);fx('wind',1,.71,.34);break;
  case 'boom':fx('hit',1,.67);fx('cut',.89,.8,.09);break;
  case 'choice':case 'win':fx('draw',.7,.81)
 }
}
function resize(){
 const w=app.clientWidth,h=app.clientHeight;if(!w||!h)return;
 const u=min(w/520,h/710),W=w/u,H=h/u,dpi=min(2,window.devicePixelRatio||1,sqrt(3700000/(w*h)));
 painter.size(W,H,u*dpi);
 if(world&&(world.w!==W||world.h!==H)){cancel();world.resize(W,H)}
 cursor={x:W*.68,y:H*.39}
}
function cancel(){ptr=null;keyboard=false;world?.cancel()}
const traces=()=> (world?.paths||data.traces||[]).filter(r=>r.points.length);
function record(){
 if(!world)return;
 const s=world.s;
 if(world.endless){data.endless=max(data.endless,s.score);data.far=max(data.far,world.step+1)}
 else data.best=max(data.best,s.score);
 data.combo=max(data.combo,s.chain);data.wide=max(data.wide,s.wide);data.parries=max(data.parries,s.parries);
 if(traces().length)data.traces=traces();save()
}
const pad=(n,l=6)=>String(n).padStart(l,'0'),button=(act,name,cls='plain')=>'<button data-act="'+act+'" class="'+cls+'">'+name+'</button>',primary=(act,name)=>button(act,name,'primary');
const title=(top,h)=>'<div class="kicker">'+top+'</div><h2 id="title">'+h+'</h2>';
const closeBtn='<button class="close" data-act="back" aria-label="关闭">'+icon('close')+'</button>';
const stats=list=>'<div class="stats">'+list.map(([n,h])=>'<div><em>'+n+'</em>'+h+'</div>').join('')+'</div>',foot=s=>'<footer>'+s+'</footer>';
const note=(i,h,p)=>'<div class="note">'+icon(i)+'<div><h3>'+h+'</h3><p>'+p+'</p></div></div>';
const review=()=>traces().length?button('trace','剑路回放'):'';
function gameEvent(k,e){
 painter.event(k,e);soundEvent(k,e);
 if(k==='start'){ptr=null;cache={}}
 if(k==='choice'||k==='defeat'){record();show(k)}
 if(k==='win'){
  const s=world.s;data.win++;if(!s.retries)data.clean=true;record();cancel();
  app.dataset.mode='win';
  $('ending').innerHTML='<section>'+title('终章 · 归途','春山')+'<div class="poem">剑归鞘时，人间已是春。</div>'+
  stats([[s.score,'总分'],[s.chain,'最高连击'],[pad(floor(s.time/60),2)+'′'+pad(floor(s.time)%60,2)+'″','交锋用时']])+
  foot(primary('endless','无尽试炼')+'<div>'+review()+button('home','收剑归隐')+'</div>')+'</section>'
 }
}
function hide(){
 modal='';reel=null;veil.hidden=true;panel.replaceChildren();last=performance.now();
 for(let el of app.children)if(el!==veil)el.inert=false
}
function home(){
 record();cancel();world=null;hide();app.dataset.mode='home';$('ending').replaceChildren();
 music.pause();music.currentTime=0;$('endless').hidden=!data.win
}
function start(mode){
 app.dataset.mode='play';playMusic();
 if(!ready){app.dataset.mode='home';pending=mode;$('load').hidden=false;$('start').disabled=true;return}
 record();cancel();hide();$('ending').replaceChildren();
 world=new Battle(painter.w,painter.h,gameEvent,mode==='endless');hud()
}
function show(name){
 prev=modal;modal=name;cancel();let b=world,s=b?.s,h='';
 if(name==='guide'){
  h=closeBtn+title('烬月','剑谱')+
   note('blade','凝时 · 出剑','按住画面，时间放慢。拖动瞄准，松手飞斩。也可直接点按目标，剑锋贯穿整条路径。')+
   note('bolt','破招 · 连击','红线出现后移开，或抢先出剑。飞焰也能斩落。连续命中、一次斩中多个敌人，可积累连击。')+
   note('storm','绝技 · 万剑归宗','右下角剑意蓄满后，点按剑印或按空格，斩击全场。斩破红灯笼能回血。')+
   note('medal','三境 · 试炼','击败守将后选取剑诀。斩龙后解锁无尽试炼。电脑可用鼠标，按 Esc 暂停。')+foot(primary('back','合上剑谱'))
 }else if(name==='records'){
  const trophy=(a,t,x)=>'<div class="trophy"><b>'+t+'</b><span>'+x+'</span>'+(a?'已达成':'未达成')+'</div>';
  h=closeBtn+title('本机战绩','剑痕')+stats([[data.best,'最高得分'],[data.combo,'连击'],[data.win,'通关']])+
   trophy(data.wide>=3,'穿云','一剑斩中三个目标')+trophy(data.parries>=10,'听雨','单局斩落十枚飞焰')+
   trophy(data.combo>=25,'流影','打出二十五连击')+trophy(data.clean,'破晓','不重试，击败玄龙')+
   '<p>'+(data.win?'无尽最高分 '+data.endless+'　最远第 '+data.far+' 境':'斩龙后解锁无尽试炼')+'</p>'+
   foot((data.win?primary('endless','无尽试炼'):primary('back','返回'))+review())
 }else if(name==='pause'){
  h=title(b.endless?'无尽 · '+(b.step+1):chapters[b.i],'暂歇')+stats([[s.score,'得分'],[s.kills,'击破'],[s.chain,'最高连击']])+
   '<p>'+s.skills.map(i=>arts[i][0]).join(' · ')+'</p>'+foot(primary('resume','继续战斗')+
   '<div>'+button('guide','剑谱')+button('sound',data.sound?'静音':'开声音')+($('full').hidden?'':button('full','全屏'))+'</div><div>'+review()+button('quit','返回主画面')+'</div>')
 }else if(name==='quit'){
  h=title('返回主画面','收剑？')+'<p>本局将结束，战绩会保留在此设备。</p>'+foot(primary('resume','继续战斗')+button('home','结束本局'))
 }else if(name==='choice'){
  let list=b.step===0?[0,1,2]:b.step===1?[3,4,5]:arts.map((_,i)=>i).filter(i=>!b.has(i)).slice(0,3);
  h=title(chapters[b.i]+' · 已破',list.length?'择一剑诀':'再入一境')+'<p>'+(list.length?'剑诀本局有效，':'')+'下一境回复一格气血。</p>'+
   (list.length?'<div class="cards">'+list.map(i=>button('art'+i,'<i>'+icon(arts[i][2])+'</i><div><b>'+arts[i][0]+'</b><small>'+arts[i][1]+'</small></div>','card')).join('')+'</div>':foot(primary('art9','踏入下一境')))
 }else if(name==='defeat'){
  h=title(b.endless?'无尽 · '+(b.step+1):chapters[b.i],'剑折')+'<div class="total">'+pad(s.score)+'</div>'+
   stats([[s.kills,'击破'],[s.chain,'最高连击'],[s.parries,'截焰']])+'<p>'+(b.endless?'无尽试炼只能从头再战。':'重试将回到本章开头，气血回满，保留此前剑诀。')+'</p>'+
   foot((b.endless?primary('endless','重新试炼'):primary('retry','重试本章'))+'<div>'+review()+button('home','返回主画面')+'</div>')
 }else if(name==='trace'){
  const list=traces();reel={list,i:list.length-1,k:0,play:true};
  h=closeBtn+title('逐剑回望','剑路')+list.map((r,i)=>button('path'+i,chapters[r.step%3])).join('')+
   '<canvas id="path" width="1056" height="624" aria-label="按顺序重绘的剑路轨迹"></canvas><div id="reviewInfo"></div>'+
   '<button class="plain" id="toggle" data-act="toggle">暂停</button><input id="scrub" type="range" min="0" step=".01" value="0" aria-label="拖动查看剑路"><p>按出剑顺序回放，每境最多保留最近 160 剑。</p>'
 }
 panel.className=name;panel.innerHTML=h;veil.hidden=false;panel.scrollTop=0;
 for(let el of app.children)if(el!==veil)el.inert=true;
 if(name==='trace'){
  $('scrub').oninput=e=>{reel.k=+e.target.value;reel.play=false;drawTrace()};
  selectTrace(reel.i)
 }
 panel.querySelector('.primary,.card')?.focus({preventScroll:true})
}
function selectTrace(i){
 reel.i=i;reel.k=0;reel.play=true;$('scrub').max=reel.list[i].points.length;
 panel.querySelectorAll('[data-act^=path]').forEach((x,j)=>x.classList.toggle('selected',i===j));drawTrace()
}
function drawTrace(){
 if(!ready||!reel)return;
 let row=reel.list[reel.i],arr=row.points,n=arr.length,c=$('path'),g=c.getContext('2d'),w=c.width,h=c.height;
 let pos=clamp(reel.k,0,n),num=min(n-1,floor(pos)),hx,hy;
 g.fillStyle='#eee9df';g.fillRect(0,0,w,h);g.globalAlpha=.58;g.drawImage(imgs[maps[row.step%3]],0,0,w,h);g.globalAlpha=.68;g.drawImage(imgs.moon,w*.69,h*.092,172,172);g.globalAlpha=1;
 for(let i=0;i<=num;i++){
  let [a,b,u,v,hits,stops]=arr[i],f=i===num?pos-num:1,x=mix(40,w-40,a),y=b*h;
  hx=mix(x,mix(40,w-40,u),f);hy=mix(y,h*v,f);let len=hypot(hx-x,hy-y);
  g.save();g.globalAlpha=i===num?1:clamp(.91-(num-i)*.075,.19,.8);
  g.translate(x,y);g.rotate(atan2(hy-y,hx-x));g.beginPath();g.moveTo(0,0);g.lineTo(len*.12,-3.6);g.lineTo(len,0);g.lineTo(len*.38,1.6);g.closePath();
  g.fillStyle=stops?'#945410':hits?'#a0281d':'#1c3041';g.fill();g.beginPath();g.arc(len,0,4+min(hits+stops,5)*1.5,0,T);g.fill();g.restore()
 }
 let [a,b,u,v,hits,stops]=arr[num];g.save();g.translate(hx,hy);g.rotate(atan2((v-b)*h,(u-a)*w)-(u<a?PI:0));g.scale(u<a?-1:1,1);
 g.drawImage(imgs.light,-88,-88,176,176);g.drawImage(imgs.lean,-84,-36,168,72);g.restore();
 $('reviewInfo').textContent='第 '+(num+1)+' / '+n+' 剑　·　命中 '+hits+'　截焰 '+stops;
 $('scrub').value=pos;if(pos>=n)reel.play=false;$('toggle').textContent=reel.play?'暂停':pos>=n?'重放':'继续'
}
function hud(){
 const b=world,s=b.s;
 const change=(k,v,fn)=>{if(cache[k]!==v){cache[k]=v;fn()}};
 change('hp',s.hp+':'+s.cap,()=>{
  $('hearts').innerHTML=Array.from({length:s.cap},(_,i)=>'<svg class="'+(i>=s.hp?'empty':'')+'" viewBox="0 0 22 28"><path d="M11 1 20 14 11 27 2 14Z" fill="currentColor" stroke="#ffe6b5" stroke-width="1.2"/><path d="M5 14 11 6l-1 8 1 6Z" stroke="none" fill="#fff" opacity=".68"/></svg>').join('');
  $('hearts').setAttribute('aria-label','气血 '+s.hp+' / '+s.cap)
 });
 let boss=b.boss&&!b.boss.dead?b.boss:null;
 change('stage',b.wave+':'+!!boss,()=>{
  $('stage').textContent=boss?['鸦王','狐主','蚀月玄龙'][b.i]:b.endless?'无尽 '+(b.step+1):'壹贰叁'[b.i]+' · '+chapters[b.i];
  $('track').className=boss?'boss':'';
  $('track').innerHTML=boss?'<i></i>':Array.from({length:waves[b.i].length+1},(_,i)=>'<i class="'+(i<=b.wave?'on':'')+'"></i>').join('')
 });
 if(boss){let bar=$('track').firstChild;bar.style.width=clamp(boss.hp/boss.max)*100+'%';bar.className=boss.guard?'on':''}
 change('score',s.score,()=>$('score').textContent=pad(s.score));
 change('combo',b.combo,()=>{$('combo').style.opacity=b.combo>=2?1:0;$('chain').textContent=b.combo});
 if(b.combo>1)$('combo').lastElementChild.style.transform='scaleX('+clamp(b.chainTime/2.65)+')';
 change('energy',[s.energy,b.limit,b.phase,!!b.storm].join(),()=>{
  $('ring').setAttribute('stroke-dashoffset',100*(1-s.energy/b.limit));
  $('ult').disabled=s.energy<b.limit||b.phase!=='fight'||!!b.storm;
  $('energy').textContent=s.energy>=b.limit?'万剑':s.energy+' / '+b.limit
 });
 let line=b.phase!=='fight'||b.storm?'':b.guide?(b.aim?'松手出剑，斩穿两只墨鸦':'按住远处的墨鸦瞄准，松手出剑'):b.aim&&!b.slow?'凝时已尽　·　松手出剑':b.hintTime>0?b.hint:b.boss?.guard?'先斩金印，再攻龙首':'';
 change('hint',line,()=>$('tips').textContent=line)
}
function pause(){if(world&&!modal&&['intro','fight','summon'].includes(world.phase))show('pause')}
function back(){
 if(modal==='trace'&&prev){let p=prev;reel=null;show(p)}
 else if(modal==='guide'&&prev==='pause'||modal==='quit')show('pause');
 else if(['pause','guide','records','trace'].includes(modal))hide()
}
async function full(){
 try{if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else await(app.requestFullscreen||app.webkitRequestFullscreen).call(app)}catch{}
}
function action(k){
 unlock();
 if(k==='start'||k==='endless')start(k);
 else if(k==='home')home();
 else if(k==='full')full();
 else if(k==='sound'){
  data.sound=!data.sound;save();soundLabel();
  if(data.sound){unlock();playMusic();fx('draw',.38,1.4)}else music.pause();
  if(modal==='pause')show('pause')
 }else if(k==='pause')pause();
 else if(k==='resume')hide();
 else if(k==='back')back();
 else if(k==='retry'){hide();world.retry();hud()}
 else if(k==='ult')world?.ultimate();
 else if(k.startsWith('art')&&modal==='choice'){hide();world.choose(+k.slice(3));hud()}
 else if(k.startsWith('path'))selectTrace(+k.slice(4));
 else if(k==='toggle'){if(reel.k>=reel.list[reel.i].points.length)reel.k=0;reel.play=!reel.play;drawTrace()}
 else if(['guide','records','trace','quit'].includes(k)){fx('wind',.34,1.17);show(k)}
}
app.addEventListener('click',e=>{
 const q=e.target.closest('button');
 if(q&&!q.disabled&&q.dataset.act)action(q.dataset.act);
 else if(e.target===veil&&modal!=='pause')back()
});
const loc=e=>{let r=surface.getBoundingClientRect();return {x:(e.clientX-r.left)*painter.w/r.width,y:(e.clientY-r.top)*painter.h/r.height}};
surface.onpointerdown=e=>{
 if(!world||modal||ptr!==null||e.button!==0)return;
 unlock();ptr=e.pointerId;surface.setPointerCapture?.(ptr);cursor=loc(e);world.aimAt(cursor);e.preventDefault()
};
surface.onpointermove=e=>{
 if(!world||modal)return;
 if(ptr===null||ptr===e.pointerId)cursor=loc(e);
 if((ptr===e.pointerId||keyboard)&&world.aim)world.aim=cursor
};
surface.onpointerup=e=>{
 if(e.pointerId!==ptr||!world||modal)return;
 ptr=null;cursor=loc(e);world.release(cursor);e.preventDefault()
};
surface.onpointercancel=surface.onlostpointercapture=e=>{if(ptr===e.pointerId)cancel()};
app.oncontextmenu=e=>e.preventDefault();
window.onkeydown=e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 let k=e.code;
 if(k==='Escape'||k==='KeyP'){if(modal)back();else pause();e.preventDefault();return}
 if(modal)return;
 if(k==='KeyM')action('sound');
 if(k==='KeyF'&&!$('full').hidden)action('full');
 if(k==='Enter'&&!world&&document.activeElement.tagName!=='BUTTON')action('start');
 if(!world||app.dataset.mode!=='play')return;
 if(k==='Space'){e.preventDefault();action('ult')}
 if(k==='KeyJ'&&ptr===null){keyboard=true;world.aimAt(cursor)}
};
window.onkeyup=e=>{if(e.code==='KeyJ'&&keyboard&&world&&!modal){world.release(cursor);keyboard=false}};
window.onblur=()=>{cancel();pause()};
document.onvisibilitychange=()=>{if(document.hidden){pause();music.pause()}else{last=performance.now();playMusic()}};
function frame(now){
 let dt=clamp((now-last)/1000,0,.055);last=now;
 if(modal==='trace'&&reel.play&&ready){reel.k+=dt*(reel.list[reel.i].points.length<9?1.4:2.75);drawTrace()}
 if(world&&!modal&&app.dataset.mode==='play'){
  for(let left=dt;left>.00001&&!modal;){let d=min(left,.01);world.tick(d);left-=d}
  hud()
 }
 if(!modal)painter.render(world,dt,app.dataset.mode==='win');
 let vol=modal?.13:world?.slow||app.dataset.mode==='win'?.24:.45;
 if(abs(music.volume-vol)>.015)music.volume=mix(music.volume,vol,.1);
 requestAnimationFrame(frame)
}
$('full').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
resize();new ResizeObserver(resize).observe(app);window.addEventListener('resize',resize);
soundLabel();home();requestAnimationFrame(frame);
preload().then(()=>{
 ready=true;$('load').hidden=true;$('start').disabled=false;
 if(pending){let mode=pending;pending='';start(mode)}
}).catch(()=>{$('load').hidden=false;$('load').textContent='画卷未能载入，请刷新重试';$('start').disabled=true});
