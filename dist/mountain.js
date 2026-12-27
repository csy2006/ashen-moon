'use strict'
const $=s=>document.getElementById(s),c=$('world'),g=c.getContext('webgl',{antialias:true,alpha:true}),{sin,cos,sqrt,hypot,atan2,PI,max,min,random}=Math,T=PI*2
const program=g.createProgram()
function shader(type,src){let s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);g.attachShader(program,s)}
shader(g.VERTEX_SHADER,`attribute vec3 p,k;uniform vec3 eye,r,u,f;uniform float aspect,zoom;varying vec3 color,pos;varying float depth;void main(){
vec3 v=p-eye;float z=dot(v,f);gl_Position=vec4(dot(v,r)*zoom/aspect,dot(v,u)*zoom,z*1.002-0.16,z);
color=k;pos=p;depth=length(v);}`)
shader(g.FRAGMENT_SHADER,`precision highp float;
varying vec3 color,pos;varying float depth;
float hash(vec2 p){vec3 t=fract(vec3(p.xyx)*.1031);t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);}
float wash(vec2 p){vec2 h=floor(p),a=fract(p);a=a*a*(3.-2.*a);return mix(mix(hash(h),hash(h+vec2(1,0)),a.x),mix(hash(h+vec2(0,1)),hash(h+1.),a.x),a.y);}
void main(){
vec3 paper=vec3(.949,.916,.841),soot=vec3(.035,.041,.043);
vec2 uv=pos.xz+pos.y*vec2(.61,1.4);
float grain=hash(gl_FragCoord.xy)-.5;
float n=wash(uv*2.)*.55+wash(uv*vec2(7.,63.))*.3+wash(uv*125.)*.15;
float l=dot(color,vec3(.25,.65,.1));
float ink=smoothstep(.055,.62,l+.135*(n-.5));
vec3 tint=mix(soot,paper,.06*ink+.94*floor(ink*6.+.5)/6.);
if(pos.y<.015&&l>.29){float bleed=wash(uv*.48+n*.24);
tint=mix(soot,paper,clamp(.62+.31*bleed+.26*(n-.5)-.5*smoothstep(.68,.96,bleed),.18,1.));}
if(color.r>color.g*1.38)tint=mix(vec3(.28,.035,.026),vec3(.95,.135,.055),color.r*n*1.56);
if(color.r>.88&&color.g>.59)tint=color;
float fog=smoothstep(8.,25.,depth)*.72;
float fade=smoothstep(9.,14.,length(pos.xz)+n*.86)*float(pos.y<.04);
tint=mix(tint,paper,fog)+grain*.078;
gl_FragColor=vec4(tint*(1.-fade),1.-fade);}`)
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

for(let i=-11;i<=11;i++)for(let j=-11;j<=11;j++)if(hypot(i,j)<11.6)box(i*1.2,-.084+rand()*.007,j*1.2,1.197,.16,1.197,[0x74858a,0x839295,0x71838a,0x89999e][rand()*4|0])
for(let R of [4,4.12,9.9,10.15])for(let i=0;i<128;i++){let a=i*T/128,b=a+T/128,P=(t,r)=>V(sin(t)*r,.012,cos(t)*r);quad(P(a,R),P(b,R),P(b,R+.05),P(a,R+.05),0x544f46)}
// Pines on the rim, irregular ink fans and tapering branches
function pine(a,b,w,level){
rod(a,b,w,w*.54,0x222323,5)
if(!level){
for(let i=0;i<24;i++){
let x=rand()*2-1,y=rand()*.26,z=rand()*1.4-.7
let q=add(b,[x,y-.28*x*x,z])
tri(q,add(q,[rand()*.54,.09,-.15]),add(q,[-rand()*.48,.26,.3]),rand()<.75?0x252929:0x464943)}
return}
for(let i of [-1,1])pine(b,add(b,[i*(.17+rand())*level*.61,(.13+rand())*level*.56,rand()-.5]),w*.59,level-1)}
for(let j of [1,3,5,7,9,11]){
yaw=T*j/12;origin=[sin(yaw)*15,-1,cos(yaw)*15]
pine(V(0,0,0),V(rand()*1.8,3+rand()*2,0),.38,4)}
for(let i=0;i<16;i++){
yaw=T*(i+.5)/16;origin=[11.85*sin(yaw),0,11.85*cos(yaw)]
box(0,.23,0,.57,.6,.57,rock);pole(0,.5,0,.25,.86,ink,.15)
box(0,1.35,0,.74,.12,.74,ink);box(0,1.68,0,.44,.64,.44,0xba2314)
for(let x of [-1,1])for(let z of [-1,1])pole(x*.23,1.38,z*.23,.037,.62,ink)
pole(0,2,0,.78,.23,ink,.36,4);pole(0,2.22,0,.37,.3,ink,.05,4)
if(i%4===1){pole(.95,-.2,0,.06,5.7,ink);box(1.45,3.38,0,.87,3.55,.035,0x8e1d13)
for(let j=0;j<12;j++)tri(V(1+j*.074,1.62,0),V(1.076+j*.074,1.62,0),V(1+j*.074,1.54-rand()*.63,0),0x8e1d13)}
}
origin=[0,0,0];yaw=0
function upload(buf,mode){g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),mode);let n=data.length/6;data=[];return n}
let env=g.createBuffer(),dyn=g.createBuffer(),count=upload(env,g.STATIC_DRAW)
function render(eye,look,zoom){let scale=min(devicePixelRatio,1.6,1550/max(innerWidth,innerHeight)),w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale);if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.viewport(0,0,w,h);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
let f=unit(sub(look,eye)),r=unit(cross([0,1,0],f)),u=cross(f,r)
for(let [name,v] of Object.entries({eye,f,r,u}))g.uniform3fv(g.getUniformLocation(program,name),v)
g.uniform1f(g.getUniformLocation(program,'aspect'),w/h);g.uniform1f(g.getUniformLocation(program,'zoom'),zoom*min(1,w/h*1.36))
function draw(buf,n){g.bindBuffer(g.ARRAY_BUFFER,buf);for(let [i,key] of ['p','k'].entries()){let a=g.getAttribLocation(program,key);g.enableVertexAttribArray(a);g.vertexAttribPointer(a,3,g.FLOAT,false,24,i*12)}g.drawArrays(g.TRIANGLES,0,n)}
draw(env,count);draw(dyn,upload(dyn,g.DYNAMIC_DRAW));figures.draw(eye,r,u,f,zoom*min(1,w/h*1.36),w/h)}
