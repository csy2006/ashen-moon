'use strict';
const {sin,cos,abs,min,max,floor,round,atan2,hypot,sqrt}=Math,PI=Math.PI,T=PI*2,rand=(a,b)=>a+Math.random()*(b-a),mix=(a,b,k)=>a+(b-a)*k,clamp=(n,a=0,b=1)=>max(a,min(b,n)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>atan2(b.y-a.y,b.x-a.x),at=(p,r,d)=>({x:p.x+d*cos(r),y:p.y+d*sin(r)});
const chapters=['镜湖','枫隐','天阙'],maps=['lake','forest','summit'],waves=[['cc','ccc','cfcf','cfccc'],['fcf','accc','fcfac','acacf','ffcca'],['cafcf','acfaca']];
const arts=[['破军','剑路加宽，斩击多造成一点伤害','blade'],['惊雷','每出三剑，落雷追击一名敌人','bolt'],['回春','气血上限增加两格，立即回满','heart'],['归一','剑意只需六点即可蓄满，绝技威力提升','storm'],['霜华','凝时延长一倍，出剑后短暂无敌','ice'],['饮露','每命中六次，回复一格气血','drop']];
function proj(a,b,e){
 let x=b.x-a.x,y=b.y-a.y,f=clamp(((e.x-a.x)*x+(e.y-a.y)*y)/(x*x+y*y||1));
 return {e,f,d:hypot(e.x-a.x-x*f,e.y-a.y-y*f)}
}
class Battle{
 constructor(w,h,emit,endless=false){
  this.w=w;this.h=h;this.emit=emit;this.endless=endless;this.paths=[];
  this.s={hp:5,cap:5,score:0,chain:0,wide:0,hits:0,kills:0,parries:0,time:0,energy:0,skills:[],retries:0};
  this.begin(0)
 }
 get top(){return this.h*.157}
 get bottom(){return this.h-max(112,this.h*.13)}
 get guide(){return !this.endless&&!this.step&&!this.wave&&!this.trace.length&&this.phase==='fight'}
 get limit(){return this.has(3)?6:10}
 get width(){return this.has(0)?34:19}
 get focus(){return this.has(4)?3.6:1.8}
 get slow(){return this.aim&&this.hold<this.focus}
 get targets(){return this.enemies.filter(e=>!e.dead&&!e.guard)}
 has(i){return this.s.skills.includes(i)}
 pos(x,y){let m=min(63,this.w*.104);return {x:mix(m,this.w-m,x),y:mix(this.top,this.bottom,y)}}
 bound(p){return {x:clamp(p.x,35,this.w-35),y:clamp(p.y,this.top-22,this.bottom+24)}}
 resize(w,h){
  let sx=w/this.w,sy=h/this.h;this.w=w;this.h=h;
  for(let ob of [this.p,...this.enemies,...this.balls,...this.beams]){
   ob.x*=sx;ob.y*=sy;
   if(ob.origin){ob.origin.x*=sx;ob.origin.y*=sy}
   if(ob.tail)ob.tail=[]
  }
  this.cancel();this.dash=null;this.p={...this.p,...this.bound(this.p)};this.safe=.55
 }
 phaseTo(n){this.phase=n;this.age=0}
 begin(n){
  this.step=n;this.i=n%3;this.wave=-1;this.phaseTo('intro');
  this.p={...this.pos(.21,.63),face:1};
  this.enemies=[];this.balls=[];this.beams=[];this.boss=null;
  this.cancel();this.dash=null;this.wait=-1;
  this.storm=this.combo=this.chainTime=this.safe=this.freeze=this.after=this.cool=this.clock=this.t=this.hintTime=this.red=0;
  this.check=JSON.parse(JSON.stringify(this.s));
  this.paths=this.paths.filter(r=>r.step<n&&r.step>=n-2);this.trace=[];this.paths.push({step:n,points:this.trace});
  this.emit('start',{})
 }
 choose(k){
  if(arts[k]&&!this.has(k)){this.s.skills.push(k);if(k===2)this.s.hp=this.s.cap+=2}
  this.s.hp=min(this.s.cap,this.s.hp+1);this.s.energy=min(this.limit,this.s.energy);this.begin(this.step+1)
 }
 retry(){this.s=JSON.parse(JSON.stringify(this.check));this.s.retries++;this.s.hp=this.s.cap;this.begin(this.step)}
 say(msg,d=3){this.hint=msg;this.hintTime=d}
 spawn(kind,x,y,t=1){
  const p=this.pos(x,y);
  if(dist(p,this.p)<94&&kind!=='s')p.y=this.pos(x,y>.5?y-.32:y+.32).y;
  let e={...p,origin:{...p},kind,r:{c:27,f:30,a:36,l:24,s:26,d:56}[kind],hp:kind==='a'?2:1,wait:t,mode:'idle',age:0,hit:0,phi:rand(0,T),face:p.x>this.p.x?-1:1,turn:0};
  this.enemies.push(e);return e
 }
 next(){
  this.wait=-1;this.wave++;this.phaseTo('fight');
  let group=waves[this.i][this.wave];
  if(!group){
   if(this.boss){this.clear();return}
   this.enemies=[];this.cancel();this.hintTime=0;
   const d=this.boss=this.spawn(['c','f','d'][this.i],.72,.31,.76);
   d.hp=d.max=[7,12,30][this.i]+(this.endless?3*(1+floor(this.step/3)):0);d.r=56;d.phase=0;
   if(this.i===2){d.x=this.w+170;d.face=-1;d.tail=[];this.phaseTo('summon');this.emit('roar',d)}
   else{this.say(this.i?'九尾狐主　·　当心交错的火线':'鸦王现身　·　红羽可用剑刃击落');this.emit('break',d)}
   return
  }
  if(this.guide){this.spawn('c',.49,.44,2.5);this.spawn('c',.79,.236,3.5);return}
  if(this.endless)for(let j=0;j<min(4,1+floor(this.step/2));j++)group+='cfa'[floor(rand(0,3))];
  const layouts=[
   [[.12,.68],[.48,.45],[.84,.22],[.27,.13],[.73,.81],[.94,.61],[.3,.92],[.62,.12],[.04,.38],[.5,.73]],
   [[.37,.14],[.82,.71],[.12,.53],[.63,.42],[.91,.12],[.44,.84],[.12,.9],[.98,.45],[.02,.16],[.68,.99]],
   [[.84,.4],[.27,.22],[.2,.83],[.55,.7],[.62,.09],[.02,.5],[.93,.85],[.45,.35],[.07,.01],[.68,.97]]];
  [...group].forEach((type,j)=>{let [x,y]=layouts[(this.wave+this.i)%3][j];this.spawn(type,this.wave%2?x:1-x,y,(this.endless?.35:.64)+j*.28+rand(.04,.48))});
  if((this.wave===2||this.i===2&&this.wave===1)&&this.s.hp<this.s.cap){
   this.spawn('l',.5,.55);this.say('斩破红灯笼，回复一格气血')
  }else if(this.step===0&&this.wave===1)this.say('点按出剑　·　沿途的敌人都会被斩中');
  else if(this.step===0&&this.wave===2)this.say('红线预告突袭，出剑可斩落飞焰');
  else if(this.step===1&&this.wave===1)this.say('金角铁面需破甲，连出两剑')
 }
 clear(){this.cancel();this.phaseTo('clear');this.s.score+=this.s.hp*100;this.balls=[];this.beams=[];this.storm=0;this.emit('clear',{})}
 aimAt(q){
  if(this.phase==='intro'&&this.age>.24)this.next();
  if(this.phase==='fight'&&!this.storm){this.aim=q;this.hold=0}
 }
 cancel(){this.aim=null;this.queue=[];this.hold=0;this.pending=false}
 release(q){
  if(!this.aim||this.phase!=='fight')return;
  this.aim=null;
  if(this.cool||this.dash||this.queue.length||this.freeze)this.queue[min(1,this.queue.length)]=q;
  else this.strike(q)
 }
 path(q){
  const a={...this.p},list=this.targets;
  let near=list.reduce((o,e)=>!o||dist(q,e)<dist(q,o)?e:o,null);
  if(near&&dist(near,q)<near.r+(this.w<650?35:24))q=near;
  let b=this.bound(at(a,dist(a,q)<6?a.face<0?PI:0:angle(a,q),max(95,dist(a,q)+53)));
  const hits=[...list,...this.balls].filter(e=>!e.dead).map(e=>proj(a,b,e)).filter(z=>z.d<=z.e.r+this.width+(z.e.ball?7:0)).sort((i,j)=>i.f-j.f);
  return {a,b,hits,r:angle(a,b)}
 }
 strike(q){
  const z=this.path(q),data=[z.a.x/this.w,z.a.y/this.h,z.b.x/this.w,z.b.y/this.h,0,0];
  this.trace.push(data);if(this.trace.length>160)this.trace.shift();
  this.dash={...z,data,t:0,span:.085+min(.065,dist(z.a,z.b)*.000062)};
  this.p.face=z.b.x<z.a.x?-1:1;this.cool=.225;this.safe=max(this.safe,this.has(4)?.44:.175);this.emit('swing',z)
 }
 advance(dt){
  const d=this.dash;d.t+=dt;const f=1-(1-clamp(d.t/d.span))**2;
  this.p.x=mix(d.a.x,d.b.x,f);this.p.y=mix(d.a.y,d.b.y,f);
  for(let h of d.hits)if(!h.done&&!h.e.dead&&h.f<=f+.05){
   h.done=true;this.hit(h.e,this.has(0)?2:1,d.r);if(this.phase!=='fight')break
  }
  if(f===1){
   const n=d.data[4];this.s.wide=max(this.s.wide,n);this.dash=null;
   if(n>1)this.emit('multi',{n,x:this.w/2,y:this.top+66});
   if(n||d.data[5]){this.freeze=.045+min(.046,n*.014);this.after=.18}
   if(this.has(1)&&this.trace.length%3===0&&this.phase==='fight'){
    let e=this.targets.find(v=>v.kind!=='l');if(e){this.emit('zap',e);this.hit(e,1,PI/2)}
   }
  }
 }
 fill(n){
  if(this.storm)return;
  const s=this.s,was=s.energy;s.energy=min(this.limit,was+n);
  if(s.energy===this.limit&&was<s.energy){this.say('剑意已满　·　点右下角释放万剑归宗',3.5);this.emit('ready',this.p)}
 }
 heal(e){if(this.s.hp<this.s.cap){this.s.hp++;this.emit('heal',e)}else this.fill(2)}
 hit(e,n,r){
  if(e.dead||e.guard||this.phase!=='fight')return;
  const s=this.s;
  if(e.kind==='l'){this.heal(e);e.dead=true;return}
  this.combo++;this.chainTime=2.65;s.chain=max(s.chain,this.combo);this.fill(1);
  const value=round((e.ball?40:e.max?180:e.hp<=n?110:65)*(1+min(2,this.combo*.08)));s.score+=value;
  if(e.ball){e.dead=true;s.parries++;if(this.dash)this.dash.data[5]++;this.emit('parry',e);return}
  s.hits++;if(this.dash)this.dash.data[4]++;if(this.has(5)&&s.hits%6===0)this.heal(this.p);
  e.hp-=n;e.hit=.14;
  if(e.kind==='d'&&e.phase<2&&e.hp<=(2-e.phase)*e.max/3){
   e.phase++;e.hp=(3-e.phase)*e.max/3;e.guard=true;this.balls=[];this.beams=[];e.wait=.61;
   let coords=e.phase===1?[[.15,.27],[.52,.63],[.87,.29]]:[[.11,.42],[.52,.14],[.83,.66],[.35,.78]];
   for(let [x,y] of coords)this.spawn('s',x,y);
   this.say('斩碎金印，破开龙鳞',4);this.emit('break',e)
  }
  if(e.hp<=0){
   e.dead=true;s.kills++;
   if(e.kind==='s'&&!this.targets.some(z=>z.kind==='s')){
    this.boss.guard=false;this.boss.wait=.45;this.say('龙鳞已破，直取龙首',2);this.emit('break',this.boss)
   }
  }else if(!e.max){e.mode='idle';e.wait=1.55;e.origin={x:e.x,y:e.y}}
  this.emit('hit',{...e,radian:r,value});
  if(e.dead&&e.kind==='d'){
   this.phaseTo('fall');this.cancel();this.balls=[];this.beams=[];this.storm=0;s.score+=1800;this.emit('slay',e)
  }
 }
 ultimate(){
  if(this.phase!=='fight'||this.s.energy<this.limit||this.storm)return;
  if(this.dash){this.pending=true;return}
  this.cancel();this.storm=1.32;this.s.energy=0;this.safe=1.86;this.hintTime=0;this.emit('ultimate',this.p)
 }
 damage(){
  if(this.safe||this.dash||this.storm||this.phase!=='fight'||this.guide)return;
  this.s.hp--;this.safe=1.6;this.combo=0;this.red=.44;this.freeze=.075;this.after=.34;this.fill(1);this.emit('wound',this.p);
  if(this.s.hp<=0){this.cancel();this.phaseTo('lost')}
 }
 shoot(e,a,s){this.balls.push({x:e.x,y:e.y,ball:true,a,r:10,vx:s*cos(a),vy:s*sin(a),age:0})}
 follow(d){
  let last=d;
  for(let i=0;i<49;i++){
   const v=d.tail[i]||{x:last.x+12,y:last.y};d.tail[i]=at(last,angle(last,v),12);last=d.tail[i]
  }
 }
 move(e,dt){
  e.age+=dt;e.hit=max(0,e.hit-dt);e.wait-=dt;
  const k=e.kind,t=e.age;
  if(k==='l'||k==='s'){e.y=e.origin.y+sin(t*3+e.phi)*9;return}
  if(e.mode==='wind'){
   if(e.wait>0)return;
   if(k==='f'){
    for(let j=-1;j<=1;j++)this.shoot(e,e.ang+j*.27,246);
    e.mode='idle';e.wait=2.55;this.emit('shot',e);
   }else{e.mode='rush';e.wait=e.max?.76:1.36;this.emit('rush',e)}
   return
  }
  if(e.mode==='rush'){
   const speed=e.max?730:k==='a'?565:483;
   e.x+=cos(e.ang)*speed*dt;e.y+=sin(e.ang)*speed*dt;
   if(dist(e,this.p)<e.r+12)this.damage();
   if(e.x<42||e.x>this.w-42||e.y<this.top-10||e.y>this.bottom+16||e.wait<=0){
    e.origin={x:clamp(e.x,56,this.w-56),y:clamp(e.y,this.top,this.bottom)};
    if(k==='a')for(let j=0;j<6;j++)this.shoot(e,e.ang+j*T/6,172);
    e.wait=e.max?.6:1.28;e.mode='idle'
   }return
  }
  if(!e.max){
   e.x=e.origin.x+13*cos(t*1.26+e.phi);e.y=e.origin.y+14*sin(t*2.6+e.phi);e.face=e.x>this.p.x?-1:1;
   if(e.wait<=0){e.mode='wind';e.ang=angle(e,this.p);e.wait=e.full=k==='a'?1.15:.91}
   return
  }
  if(k==='d'){
   e.phi2=(e.phi2||0)+dt*(e.guard?.82:1+e.phase*.13);
   const u=e.phi2,pt=this.pos(.5+.368*cos(u*.89+1.09),.405+sin(u*1.73-.34)*.26);
   e.face=pt.x>e.x?1:-1;Object.assign(e,pt);this.follow(e)
  }else{
   const pt=this.pos(.5+.36*cos(t*1.2),.46+.32*sin(t*2.12));
   e.x=mix(e.x,pt.x,clamp(dt*5));e.y=mix(e.y,pt.y,clamp(dt*5));e.face=e.x>this.p.x?-1:1
  }
  if(e.wait>0)return;
  const a=angle(e,this.p),m=e.turn++%(k==='d'?3:2);
  if(!e.guard&&m===1){
   if(k==='c'){e.ang=a;e.mode='wind';e.wait=e.full=.91;return}
   for(let j=0;j<2+e.phase;j++)this.beams.push({x:this.p.x,y:this.p.y,a:a+PI*j/(2+e.phase),age:0});
   this.say('避开赤色雷阵',1.25);this.emit('warn',e)
  }else{
   let n=e.guard?3:k==='d'?m===2?12:5+2*e.phase:k==='f'?11:7;
   for(let j=0;j<n;j++)this.shoot(e,a+(j-(n-1)/2)*(n>9?T/n:.28),n>9?181:225);
   this.emit('shot',e)
  }
  e.wait=e.guard?1.92:1.52-.18*e.phase
 }
 tick(dt){
  this.age+=dt;this.t+=dt;this.red=max(0,this.red-dt);this.hintTime=max(0,this.hintTime-dt);
  if(this.phase!=='fight'){
   const age=this.age;
   switch(this.phase){
    case 'intro':if(age>1.78)this.next();break;
    case 'summon':{
     const d=this.boss,z=this.pos(.67,.32);
     d.x=mix(this.w+170,z.x,1-(1-clamp(age/2.35))**3);d.y=z.y+sin(age*PI/2.35)*72;this.follow(d);
     if(age>=2.35){this.phaseTo('fight');this.say('瞄准龙首　·　金印现身时先破印',3.6)}break}
    case 'fall':if(this.dash)this.advance(dt);if(age>2.28)this.clear();break;
    case 'clear':if(age>1.45){this.phaseTo('hold');this.emit(this.i===2&&!this.endless?'win':'choice',{})}break;
    case 'lost':if(age>1){this.phaseTo('hold');this.emit('defeat',{})}break;
   }return
  }
  this.s.time+=dt;if(this.aim)this.hold+=dt;
  this.freeze=max(0,this.freeze-dt);if(this.freeze)return;
  for(let k of ['cool','safe','after'])this[k]=max(0,this[k]-dt);
  if(this.storm){
   const old=this.storm;this.storm=max(0,this.storm-dt);
   if(old>.66&&this.storm<=.66){
    for(let e of [...this.balls,...this.targets])this.hit(e,this.has(3)?8:5,PI/2);
    this.balls=[];this.beams=[];this.emit('boom',this.p)
   }return
  }
  if(this.pending&&!this.dash){this.ultimate();return}
  if(this.queue.length&&!this.cool&&!this.dash)this.strike(this.queue.shift());
  if(this.dash)this.advance(dt);
  if(this.phase!=='fight')return;
  this.chainTime-=dt*(this.slow?.38:1);if(this.chainTime<=0)this.combo=0;
  const delta=dt*(this.dash?.035:this.slow?.14:this.after?.4:1)*(this.endless?1.12+min(1.4,this.step*.145):1+this.i*.065);
  this.clock+=delta;if(this.guide){for(let e of this.enemies)e.age+=dt;return}
  for(let e of this.enemies)if(!e.dead)this.move(e,delta);
  this.enemies=this.enemies.filter(e=>!e.dead);
  for(let b of this.balls)if(!b.dead){
   b.age+=delta;b.x+=b.vx*delta;b.y+=b.vy*delta;
   if(dist(this.p,b)<25&&b.age>.065){if(this.dash)this.hit(b,1,0);else{b.dead=true;this.damage()}}
  }
  this.balls=this.balls.filter(b=>!b.dead&&b.x>-30&&b.x<this.w+30&&b.y>-30&&b.y<this.h+30&&b.age<8);
  for(let l of this.beams){
   l.age+=delta;
   if(l.age>=1.17&&!l.fired){l.fired=true;this.emit('lightning',l);if(abs((this.p.x-l.x)*sin(l.a)-(this.p.y-l.y)*cos(l.a))<30)this.damage()}
  }
  this.beams=this.beams.filter(l=>l.age<1.55);
  if(this.phase==='fight'&&!this.dash&&!this.enemies.some(e=>e.kind!=='l')){
   if(this.wait<0){this.wait=.82;this.balls=[];this.beams=[]}
   this.wait-=dt;
   if(this.wait<=0){this.enemies=[];this.next()}
  }
 }
}
