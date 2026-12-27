'use strict'
const $=s=>document.getElementById(s),c=$('world'),g=c.getContext('webgl',{antialias:true,alpha:false}),{sin,cos,sqrt,hypot,atan2,PI,max,min,random}=Math,T=PI*2
const program=g.createProgram()
function shader(type,src){let s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);g.attachShader(program,s)}
shader(g.VERTEX_SHADER,`attribute vec3 p,k;uniform vec3 eye,r,u,f;uniform float aspect,zoom;varying vec3 color;void main(){
vec3 v=p-eye;float z=dot(v,f);gl_Position=vec4(dot(v,r)*zoom/aspect,dot(v,u)*zoom,z*1.002-0.16,z);
float fog=smoothstep(6.,52.,length(v));color=mix(k,vec3(.53,.62,.66),fog*.94);}`)
shader(g.FRAGMENT_SHADER,`precision mediump float;varying vec3 color;void main(){gl_FragColor=vec4(color,1.);}`)
g.linkProgram(program);g.useProgram(program);g.enable(g.DEPTH_TEST)
let data=[],origin=[0,0,0],yaw=0
const V=(x,y,z)=>[origin[0]+x*cos(yaw)+z*sin(yaw),origin[1]+y,origin[2]+z*cos(yaw)-x*sin(yaw)],add=(a,b,s=1)=>a.map((x,i)=>x+b[i]*s),sub=(a,b)=>add(a,b,-1),unit=a=>a.map(x=>x/(hypot(...a)||1)),cross=([x,y,z],[a,b,d])=>[y*d-z*b,z*a-x*d,x*b-y*a]
function tri(a,b,d,k,l=1){let R=(k>>16)*l/255,G=(k>>8&255)*l/255,B=(k&255)*l/255;data.push(...a,R,G,B,...b,R,G,B,...d,R,G,B)}
function quad(a,b,d,e,k,l){tri(a,b,d,k,l);tri(a,d,e,k,l)}
function rod(a,b,w,h,k,n=7){let axis=unit(sub(b,a)),x=unit(cross(axis,Math.abs(axis[1])>.95?[1,0,0]:[0,1,0])),z=cross(axis,x),A,B
for(let i=0;i<=n;i++){let t=T*i/n,v=add(x.map(j=>j*cos(t)),z,sin(t)),C=add(a,v,w),D=add(b,v,h)
if(i){quad(A,B,D,C,k,.76+.28*cos(t+1)+.08*sin(i*9));tri(a,A,C,k,.65);tri(b,B,D,k,1.08)}A=C;B=D}}
function box(x,y,z,w,h,d,k){let p=[];for(let i=0;i<8;i++)p.push(V(x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2))
;[[0,1,3,2],[4,5,7,6],[0,4,6,2],[1,5,7,3],[2,3,7,6],[0,1,5,4]].forEach(([a,b,c,d],i)=>quad(p[a],p[b],p[c],p[d],k,[.85,.72,.59,.94,1.08,.45][i]))}
function pole(x,y,z,r,h,k,s=r,n=8){rod(V(x,y,z),V(x,y+h,z),r,s,k,n)}
const gold=0xd69a4b,rock=0x45535a,wood=0x692d24,ink=0x18232a,snow=0xc6d7d8,fire=0xffb642
let seed=57;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
box(0,-.35,0,125,.4,125,0x738891)
for(let i=-11;i<=11;i++)for(let j=-11;j<=11;j++)if(hypot(i,j)<11.6)box(i*1.2,-.084+rand()*.007,j*1.2,1.185,.16,1.185,[0x74858a,0x839295,0x71838a,0x89999e][rand()*4|0])
for(let R of [4,4.12,9.9,10.15])for(let i=0;i<128;i++){let a=i*T/128,b=a+T/128,P=(t,r)=>V(sin(t)*r,.012,cos(t)*r);quad(P(a,R),P(b,R),P(b,R+.05),P(a,R+.05),0xbfa77c)}
for(let i=0;i<80;i++){let a=rand()*T,r=27+rand()*28;pole(r*sin(a),-5,r*cos(a),5+rand()*7,9+rand()*24,0x344553,rand()*3,6)}
function roof(y,w,d){for(let s of [-1,1])for(let j=-6;j<6;j++){
let P=(i,t)=>V(i*w/12*(.85+t*.15),y+1.65*(1-t)**2+.85*(i/6)**6*t,s*t*d/2)
for(let m=0;m<4;m++)quad(P(j,m/4),P(j+1,m/4),P(j+1,(m+1)/4),P(j,(m+1)/4),snow,.84+rand()*.15)
rod(P(j,1),P(j+1,1),.21,.21,ink);rod(P(j,0),P(j,1),.055,.06,rock,4)}
rod(V(-w*.48,y+1.7,0),V(w*.48,y+1.7,0),.16,.16,ink)}
for(let j=0;j<8;j++){yaw=T*j/8;origin=[sin(yaw)*17,0,cos(yaw)*17];let high=j%2===0
box(0,1,0,14.2,2,1.4,rock);box(0,3,0,14,2.3,1,wood);roof(4.3,15,4)
if(high){for(let i=-2;i<=2;i++){pole(i*2.2,0,-1,.32,6.5,wood);pole(i*2.2,0,-1,.47,.55,rock);pole(i*2.2,5.3,-1,.39,.22,gold)}
box(0,5.8,0,11,.65,4,wood);roof(6.6,13,6);box(0,7.6,0,6,3,3,ink);roof(9,9,5)
for(let i=-2;i<=2;i++)box(i,7.95,-1.52,.65,.85,.08,fire)}
for(let s of [-1,1]){let x=s*4.8;pole(x,3.2,-2,.36,.77,0xff4216,.36);pole(x,3,-2,.05,.25,fire)
for(let i=0;i<4;i++){let X=s*(5+rand()*4),Z=rand()*4-4,H=3+rand()*7;pole(X,0,Z,.2,H,ink,.07);for(let l=0;l<5;l++){let h=H-l*H*.13;pole(X,h-1,Z,.76+l*.29,2.3,0x20373a,.05);pole(X,h-.7,Z,.7+l*.25,2.1,snow,.04)}}
}}
for(let i=0;i<32;i++){yaw=T*i/32;origin=[12*sin(yaw),0,12*cos(yaw)];box(0,.36,0,.45,.84,.45,rock);box(0,.82,0,.58,.1,.58,snow);box(1.18,.5,-.115,2.35,.18,.21,wood)
if(i%4===2){pole(0,0,-.45,.21,5.5,wood);pole(0,5.4,-.45,.26,.75,gold,0);box(.6,3.6,-.45,1.14,3,.055,0x9d2117);box(.6,4,-.5,.5,.53,.06,gold)}
if(i%2===1){pole(0,0,-.9,.48,.9,ink,.28);pole(0,.9,-.9,.38,.63,fire);pole(0,1.53,-.9,.67,.48,ink,.1);pole(0,1.7,-.9,.55,.39,snow,0)}}
origin=[0,0,0];yaw=0
function upload(buf,mode){g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),mode);let n=data.length/6;data=[];return n}
let env=g.createBuffer(),dyn=g.createBuffer(),count=upload(env,g.STATIC_DRAW)
function render(eye,look,zoom){let scale=min(devicePixelRatio,1.6,1550/max(innerWidth,innerHeight)),w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale);if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.viewport(0,0,w,h);g.clearColor(.53,.62,.66,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
let f=unit(sub(look,eye)),r=unit(cross([0,1,0],f)),u=cross(f,r)
for(let [name,v] of Object.entries({eye,f,r,u}))g.uniform3fv(g.getUniformLocation(program,name),v)
g.uniform1f(g.getUniformLocation(program,'aspect'),w/h);g.uniform1f(g.getUniformLocation(program,'zoom'),zoom*min(1,w/h*1.36))
function draw(buf,n){g.bindBuffer(g.ARRAY_BUFFER,buf);for(let [i,key] of ['p','k'].entries()){let a=g.getAttribLocation(program,key);g.enableVertexAttribArray(a);g.vertexAttribPointer(a,3,g.FLOAT,false,24,i*12)}g.drawArrays(g.TRIANGLES,0,n)}
draw(env,count);draw(dyn,upload(dyn,g.DYNAMIC_DRAW))}
