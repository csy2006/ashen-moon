// Articulated, indexed surfaces. Each ring sews directly to its neighbours.
const figures=(()=>{
const mat=g.createProgram(),vb=g.createBuffer(),ib=g.createBuffer()
function stage(kind,code){const sh=g.createShader(kind);g.shaderSource(sh,code);g.compileShader(sh);g.attachShader(mat,sh)}
stage(g.VERTEX_SHADER,`attribute vec3 point,normal,dye;
attribute float gloss;
uniform vec3 eye,r,u,f;uniform float aspect,zoom;
varying vec3 N,E,C;varying float G;
void main(){
vec3 v=point-eye;float z=dot(v,f);
gl_Position=vec4(dot(v,r)*zoom/aspect,dot(v,u)*zoom,z*1.002-.16,z);
E=-v;N=normal;C=dye;G=gloss;
}`)
stage(g.FRAGMENT_SHADER,`precision highp float;
varying vec3 N,E,C;varying float G;
void main(){
vec3 e=normalize(E),n=normalize(N);if(dot(n,e)<0.)n=-n;
vec3 light=normalize(vec3(-.68,.85,.35));
float a=dot(n,light), rim=1.-max(0.,dot(n,e));
float key=.38+.49*smoothstep(-.36,.18,a)+.33*max(a,0.);
float glint=pow(max(0.,dot(n,normalize(light+e))),19.);
vec3 paper=vec3(1.,.89,.7);
vec3 c=C*key+paper*(G*glint*.7+(.18+.28*G)*pow(rim,3.)*smoothstep(-.4,.6,n.y));
c=mix(c,vec3(.048,.039,.033),.82*smoothstep(.87,.99,rim));
if(G>1.5)c=C;
float speck=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);
gl_FragColor=vec4(mix(c,paper,smoothstep(9.,24.,length(E))*.48)+(speck-.5)*.04,1.);
}`)
g.linkProgram(mat)
const verts=new Float32Array(65535*10),idx=new Uint16Array(390000)
let v=0,h=0
function draw(eye,r,u,f,zoom,aspect){
g.useProgram(mat)
for(const [k,val] of Object.entries({eye,r,u,f}))g.uniform3fv(g.getUniformLocation(mat,k),val)
g.uniform1f(g.getUniformLocation(mat,'zoom'),zoom);g.uniform1f(g.getUniformLocation(mat,'aspect'),aspect)
g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,verts.subarray(0,v*10),g.DYNAMIC_DRAW)
g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,idx.subarray(0,h),g.DYNAMIC_DRAW)
for(const [i,name] of ['point','normal','dye','gloss'].entries()){
let a=g.getAttribLocation(mat,name);g.enableVertexAttribArray(a);g.vertexAttribPointer(a,i===3?1:3,g.FLOAT,false,40,i*12)}
g.drawElements(g.TRIANGLES,h,g.UNSIGNED_SHORT,0)
for(const name of ['point','normal','dye','gloss'])g.disableVertexAttribArray(g.getAttribLocation(mat,name))
v=h=0;g.useProgram(program)
}
function patch(n,m,fn,k,shine=.05,loop=false){
const base=v,row=loop?n:n+1
for(let j=0;j<=m;j++)for(let i=0;i<row;i++){
const pt=fn(i/n,j/m,i,j),c=typeof k==='function'?k(i,j):k,l=v++*10
verts[l]=pt[0];verts[l+1]=pt[1];verts[l+2]=pt[2]
verts[l+6]=(c>>16)/255;verts[l+7]=(c>>8&255)/255;verts[l+8]=(c&255)/255;verts[l+9]=shine
}
for(let j=0;j<=m;j++)for(let i=0;i<row;i++){
let q=base+j*row+i,l=q*10,x=(q+(i===row-1?loop?1-row:0:1))*10,y=(q-(i===0?loop?1-row:0:1))*10,z=(q+(j<m?row:0))*10,w=(q-(j?row:0))*10
let a=verts[x]-verts[y],b=verts[x+1]-verts[y+1],c=verts[x+2]-verts[y+2],d=verts[z]-verts[w],e=verts[z+1]-verts[w+1],f=verts[z+2]-verts[w+2]
let X=b*f-c*e,Y=c*d-a*f,Z=a*e-b*d,s=1/(hypot(X,Y,Z)||1)
verts[l+3]=X*s;verts[l+4]=Y*s;verts[l+5]=Z*s
if(i<n&&j<m){let k=q+(i===n-1&&loop?1-n:1)
idx[h++]=q;idx[h++]=k;idx[h++]=q+row;idx[h++]=k;idx[h++]=k+row;idx[h++]=q+row}
}}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
function model(o,B){
const S=B?1.81:1,s=o.state,wind=s==='wind',swing=s==='swing',hit=['light','heavy','ult'].includes(s),rolling=s==='roll',charge=s==='charging',block=s==='guard'
const t=time,phase=wind?clamp(1-o.t/o.span):swing?clamp(1-o.t/.38):hit?clamp(1-o.t/o.duration):0
const cut=clamp((phase-.09)*2.4),follow=sin(PI*phase),reverse=s==='light'&&o.chain===2?-1:1
const bend=s==='broken'?.57:s==='hurt'?.24:rolling?.51:hit?.19*follow:swing?.28*follow:0
const lean=B?.135:.044,twist=wind?.88*phase:swing?.88-1.87*cut:hit?reverse*1.02*sin(phase*T+.1):charge?.54:block?-.38:-.18
let stride=wind||swing||hit?0:sin(o.step),breath=.012*sin(t*3),bob=breath-.044*Math.abs(stride)
const W=(x,y,z)=>V(x*S,y*S,z*S)
function P(x,y,z){
let a=twist*clamp((y-.82)*2),dy=clamp(y/.94)
return W(x*cos(a)+z*sin(a),y+(bob-bend)*dy, z*cos(a)-x*sin(a)+(lean+bend*.66)*(y-.88))}
const black=0x19191b,steel=0x424448,iron=0x25272a,bronze=0xb78748,gilt=0xeac57b,red=0xbe2015,bone=0xdbc5a0,robe=B?0x392424:0x262b30
function profile(rows,k,shine=.05,n=18,detail=null){
patch(n,rows.length-1,(a,q,i,j)=>{
let [y,w,d,z=0,x=0]=rows[j],l=a*T,f=detail?detail(l,q):1
return P(x+sin(l)*w*f,y,z+cos(l)*d*f)
},k,shine,true)}
function pipe(path,width,k,shine=.1,n=7,flat=1){
let axis=unit(sub(path.at(-1),path[0])),right=unit(cross(axis,Math.abs(axis[1])>.85?[0,0,1]:[0,1,0])),up=cross(axis,right)
patch(n,path.length-1,(u,q,i,j)=>{
let a=u*T,w=S*(Array.isArray(width)?width[j]:width)
return add(add(path[j],right,w*cos(a)),up,w*flat*sin(a))
},k,shine,true)}
function sleeve(a,b,rows,k,shine=.06,n=12){
pipe(rows.map(r=>mix(a,b,r[0])),rows.map(r=>r[1]),k,shine,n)}
function bead(a,r,k,shine=.24){
let y=dir(yaw),x=dir(yaw+PI/2)
patch(9,6,(u,q)=>{let h=PI*(q-.5)*.99,w=S*r*cos(h)
return add(add(add(a,[0,1,0],S*r*sin(h)),x,w*sin(T*u)),y,w*cos(T*u))},k,shine,true)}
const sides=[-1,1]
for(let i of sides){
let step=i*stride,lift=.155*max(0,step),foot=W(i*(B?.295:.205),.105+lift,i*.13+step*.32)
let knee=W(i*(B?.31:.214),.51-bend*.47+lift,.16+step*.16+bend*.31)
let hip=P(i*.13,.91,0)
sleeve(hip,knee,[[-.09,.115],[.22,.157],[.62,.154],[.89,.133],[1.12,.092]],robe)
sleeve(knee,foot,[[-.14,.085],[0,.113],[.24,.112],[.69,.068],[1.1,.074]],iron,.18)
for(let j=0;j<3;j++)sleeve(knee,foot,[[.08+j*.15,.12-j*.011],[.125+j*.15,.12-j*.011]],j?steel:bronze,.46)
pipe([add(foot,dir(yaw),-.095*S),foot,add(foot,dir(yaw),.15*S),add(foot,dir(yaw),.25*S)],[.052,.105,.085,.019],black,.1,10,.82)
}
profile([[.78,.19,.125],[.93,.222,.153],[1.05,.182,.142],[1.21,.205,.151],[1.37,.275,.174],[1.46,.284,.133],[1.53,.115,.094],[1.57,.09,.085]].map(([y,x,z])=>[y,x*(B?1.52:1),z*(B?1.42:1)]),robe,.09,32,(a,q)=>1+.031*sin(13*a+5*q))
const waist=B?.307:.203
for(let j=0;j<3;j++){let y=.925+.053*j
profile([[y,waist+.008,.014+waist*.73],[y+.044,waist+.005,.016+waist*.73],[y+.05,waist,.01+waist*.73]],j===1?0x6a311e:black,.2)}
for(let i of sides){
function skirt(u,q){
let a=i*(.13+.24*q+u*3),back=.5-.5*cos(a),r=waist+.008+q*(.195+back*.095)+.02*q*sin(a*14+q*3)
return P(sin(a)*r+q*q*.075*sin(t*4+u),.95-q*(.52+.25*back+.052*sin(a*4))+.18*q*bend,cos(a)*r*.84+stride*q*i*.138-.2*back*q*q)}
patch(32,8,skirt,(x,y)=>y===8?0x806349:B?0x48201b:0x303439)
patch(1,12,(u,q)=>skirt(u*.015,q),bronze,.31)
}
// Raised collars and overlapping lapels
profile([[1.41,.17,.14],[1.51,.137,.124],[1.64,.091,.088]],black)
for(let i of sides){
pipe([P(i*.12,1.51,0),P(i*.118,1.45,.147),P(-i*.03,1.26,.178),P(-i*.14,1.06,.108)],[.048,.056,.046,.016],B?bronze:steel,.21,8,.45)}
const bladeYaw=B?wind?1.13+.9*phase:swing?2.03-3.96*cut:1.13:hit?reverse*(1.79-3.77*cut):block?-.97:charge?1.75:1.29
const pitch=wind?-.26+phase*1.55:swing?1.29-1.62*cut:charge?1.24:block?1.05:hit?.56-.9*cut:-.36
const head=add(dir(yaw+bladeYaw).map(x=>x*cos(pitch)),[0,1,0],sin(pitch))
let grip=W(.31+sin(bladeYaw)*.18,1.01+sin(pitch)*.62+follow*.12-bend,.35+cos(bladeYaw)*.22+follow*.23)
const at=d=>add(grip,head,d*S)
for(let i of sides){
let shoulder=P(i*(B?.389:.251),1.407,0),hand=i===1?grip:charge||block||wind||swing||s==='heavy'?at(-.19):P(-.393,.94+.18*follow,.029-.24*follow)
let elbow=add(mix(shoulder,hand,.49),dir(yaw+i*2.12),.16*S)
elbow[1]-=.13*S
let w=B?.179:.113
sleeve(shoulder,elbow,[[-.22,w*.5],[.06,w],[.5,w*1.04],[.81,w*1.26],[1.18,w*.99]],robe)
sleeve(elbow,hand,[[-.19,w*.76],[.11,w*.98],[.3,w*.92],[.85,w*.54],[1,w*.46]],iron,.37)
for(let j=0;j<4;j++){let q=.19+j*.17,r=w*(1.05-j*.122)
sleeve(elbow,hand,[[q,r],[q+.049,r*.99]],j===0||j===3?bronze:steel,.52)}
bead(hand,B?.091:.068,black)
for(let j=0;j<3;j++){
let a=B?.194:.119,mid=B?.374:.245
patch(14,5,(u,q)=>{let l=(u-.5)*3.96,r=a*(.72+.37*q+.11*j)
return P(i*(mid+cos(l)*r+.024*j),1.55-j*.067-q*.094+.047*cos(l)-.036*q*q,sin(l)*r)},(x,y)=>y===5?bronze:j===0?steel:iron,.46)
}
}
// The blade has a raised spine, a curved bevel and a swept tip.
pipe([at(-.43),at(-.39),at(.155)],[.012,.033,.028],black,.18,10)
for(let j=0;j<7;j++)pipe([at(-.39+j*.076),at(-.373+j*.076)],.034,j?0x79341e:bronze,.25)
pipe([at(.12),at(.155),at(.195)],[.052,.13,.05],gilt,.67,14,.54)
let side=dir(yaw+bladeYaw+PI/2),edge=unit(cross(side,head))
for(let i of sides)patch(3,14,(u,q,j)=>{
let w=B?.142:.061,tip=clamp((q-.79)/.21)
return add(add(at(.17+q*(B?1.65:1.48)),edge,w*([-.74,-.33,.76,.87][j]*(1-tip)+tip*1.5+q*q*.69)),side,i*[0,.023,.009,0][j]*(1-tip)*S)
},j=>wind&&o.t<.32?(o.red?0xff3311:0xffdf7e):j===0?0xfff8df:j===1?B?0x494348:0x9ba5a5:0x313438,wind&&o.t<.32?2:.9)
if(!B){
// Pleated travelling mantle, edged with a pair of embroidered flying wings.
function cape(u,q,lift=0){
let x=2*u-1,fold=.036*sin(x*17+t*2-q*5)+.022*cos(31*x-4*q)
return P(x*(.302+.208*q)+q*q*(.12*sin(t*3-q*3)+.25*twist),1.49-q*(1.13-.38*x*x+.055*sin(11*x))+.135*q*follow,-.186-.39*q-.28*q*q+.114*x*x+fold-lift)}
patch(48,15,(u,q)=>cape(u,q),(x,y)=>y===15?0x846642:x%11===0?0x343638:0x22262b,.085)
for(let i of sides){
for(let j=0;j<6;j++)patch(1,9,(u,q)=>cape(.5+i*(.024+q*(.366-.038*j)),.29+.031*j+q*(.15-.033*j)-.157*q*q+.013*u*(1-q),.012),j%2?0xa9956b:0xd3bb89,.22)
patch(1,14,(u,q)=>cape(.5+i*(.006*q+.055*sin(PI*q)+.008*u),.295+.31*q,.013),gilt,.2)}
profile([[1.51,.079,.08],[1.58,.106,.11],[1.7,.121,.126],[1.82,.112,.094],[1.86,.01,.01]],black)
profile([[1.45,.188,.19],[1.495,.204,.209],[1.527,.172,.17],[1.56,.164,.143],[1.586,.104,.117]],red,.08,26,(a,q)=>1+.065*sin(a*6+q*4))
for(let i of sides){
patch(5,24,(u,q)=>{
let w=(u-.5)*(.134-.066*q)
return P(i*.105+q*(i*.27+.74)+q*.23*sin(t*4-q*5+i)+w*cos(6*q),1.49-.27*q+.19*q*sin(t*4-q*6+i)+w*sin(6*q+i)-q*q*.096*u,-.169-q*(i*.17+1.28)+w*sin(7*q))},i>0?0xdc2514:0x93130f)
}
// Woven conical hat with a turned lip and crown knot
function hat(u,q,rise=0){
let a=T*u,r=.015+q*.399
return P(sin(a)*r,2.016-.234*Math.pow(q,.72)+.014*q**8-.092*r*cos(a)+rise,cos(a)*r)}
patch(72,10,(u,q)=>hat(u,q),(i,j)=>j===10?0x36251d:i%3?0x795433:0x9a7142,.13,true)
for(let j=0;j<36;j++)patch(1,7,(u,q)=>hat((j+u*.11)/36,q,.004),0x47301e,.13)
for(let r of [.24,.67,.91,.98])patch(72,1,(u,q)=>hat(u,r+.016*q,.005),r>.95?0xd5ad68:0x453727,.27,true)
profile([[1.997,.065,.065],[2.038,.045,.045],[2.056,.008,.008]],black,.23)
for(let i of sides)for(let j=0;j<4;j++){
let x=i*(.074+.019*j)
pipe([P(x,1.79,-.071),P(x*1.4,1.54,-.17),P(x*1.65+.038*sin(t*4+j),1.31+j*.027,-.36),P(x*1.88+.103*sin(t*4+j),1.15+j*.08,-.5)],[.024,.021,.015,.001],black,.14,5)}
}else{
// Guardian: an ivory face set into a radial mane and paired swept horns.
const ember=o.rage?0xff4920:0xcb3519
profile([[1.37,.09,.12,.14],[1.53,.198,.177,.059],[1.78,.228,.188,.044],[1.95,.177,.149,.023],[2,.045,.04]],black)
for(let i of sides){
for(let j=0;j<29;j++){
let a=j*.103,r=.36+.102*sin(j*17),x=i*(.15+.064*cos(j)),y=1.69+.204*cos(a),z=-.04+.09*sin(2*a)
pipe([P(x,y,z),P(x+i*.158,y+.113,z-.054),P(x+i*r*.87,y+.082+.137*cos(a),z-.144),P(x+i*r*1.11,y-.072+.235*cos(a),z-.21),P(x+i*(r*1.25+.04*sin(t*3+j)),y-.19+.333*cos(a)+.04*sin(t*4+j),z-.22)],[.058,.093,.074,.045,.001],o.rage&&j%4===1?ember:[0x18161a,0x322729,0x501e16,0x262124][j%4],.14,6,.58)}
function horn(q){
return P(i*(.145+.465*sin(q*1.98)+.083*sin(q*5.33)),1.79+.24*q+.534*q*q,.111-.238*sin(q*PI)+.088*q)}
let path=[],width=[]
for(let j=0;j<=24;j++){let q=j/24;path.push(horn(q));width.push(.128*(1-q)**.79*(1+.064*cos(j*PI)))}
pipe(path,width,jPalette(),.49,14)
function jPalette(){return (k,j)=>j<3?bronze:j>19?0xf2bf78:j>13?0xb83217:0x601c15}
for(let q of [.18,.26,.32])pipe([horn(q),horn(q+.024)],.143*(1-q)**.79,gilt,.61,14)
pipe([horn(.42),P(i*.68,2.08,-.122),P(i*.819,2.33,-.13)],[.05,.041,.001],ember,.44,8)
for(let j=0;j<3;j++)pipe([P(i*(.38+j*.031),1.46,-.06+j*.054),P(i*(.58+j*.051),1.55-j*.067,.04),P(i*(.72+j*.076),1.73-j*.064,.097)],[.081,.055,0],j===0?bronze:iron,.48,8)
}
profile([[1.451,.046,.04,.236],[1.507,.102,.078,.217],[1.59,.122,.077,.19],[1.67,.162,.118,.14],[1.798,.186,.121,.11],[1.912,.135,.108,.084],[1.978,.037,.071,.06]],bone,.17,22)
for(let i of sides){
function face(points,widths,col,shine=.24){pipe(points.map(([x,y,z])=>P(i*x,y,z)),widths,col,shine,8,.79)}
face([[.016,1.715,.257],[.087,1.743,.256],[.189,1.813,.19]],[.035,.061,.009],black)
face([[.029,1.709,.29],[.091,1.736,.292],[.15,1.771,.24]],[.003,.019,.001],0xff3811,2)
face([[.006,1.742,.268],[.083,1.807,.247],[.175,1.853,.181],[.244,1.951,.12]],[.021,.049,.039,.003],gilt,.56)
face([[.039,1.636,.265],[.159,1.692,.224],[.224,1.786,.151]],[.028,.049,.001],bone)
face([[.033,1.531,.283],[.121,1.617,.262],[.201,1.666,.181]],[.027,.032,.001],0x842819)
face([[.084,1.565,.261],[.128,1.593,.319],[.175,1.691,.336]],[.031,.025,0],0xffedc1)
face([[.027,1.498,.25],[.074,1.418,.289],[.107,1.231+.04*sin(t*4),.316]],[.05,.051,.001],black)
for(let j=0;j<7;j++)bead(P(i*(.041+j*.048),1.196+j*j*.0066,.255-j*.016),.044,j===0?gilt:0x59241b,.52)
}
pipe([P(0,1.862,.197),P(0,1.734,.259),P(0,1.631,.33),P(0,1.597,.29)],[.027,.024,.06,.026],bronze,.59,5)
pipe([P(0,1.79,.26),P(0,1.872,.214),P(0,1.965,.144)],[.003,.033,0],ember,2,4)
bead(P(0,1.085,.243),.095,bronze,.62);bead(P(0,1.085,.311),.049,ember,2)
}
if(wind&&o.t<.32)bead(at(1.69),.15,o.red?0xff3811:0xffe787,2)
}
return {model,draw}
})()
