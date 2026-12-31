/* All illustrations are drawn from geometry at run time. No remote assets. */
(function(root){
'use strict'
const T=root.Tide||(require('./tide.js').Tide)
const W=1280,H=800,dx=51,dy=29.5,bx=755,by=189,tau=Math.PI*2
const ink='#071c2a',paper='#fff4d8',aqua='#61f4d3',coral='#ff735e',light='#b3cdd0',gold='#ffca5f'
const face='"PingFang SC","Hiragino Sans GB","Avenir Next","Microsoft YaHei",Arial,sans-serif', mono='"SFMono-Regular",Menlo,"Courier New",monospace'
function place(n){let [i,j]=T.point(n);return [bx+(i-j)*dx,by+(i+j)*dy]}
const buttons={wait:[60,548,245,53], undo:[60,614,116,48],restart:[189,614,116,48],hint:[60,676,245,42],sound:[1176,46,50,45],continue:[517,465,246,57],again:[517,540,246,50]}
function hit(x,y,b){return x>=b[0]&&x<=b[0]+b[2]&&y>=b[1]&&y<=b[1]+b[3]}
function pick(x,y,l){
 let a=(x-bx)/dx,b=(y-by)/dy,p=T.calc(Math.round((b+a)/2),Math.round((b-a)/2))
 return p>=0&&l.tiles[p]!=='~'?p:-1
}
function pen(g){
 const line=(pts,c,w=1)=>{g.beginPath();for(let i=0;i<pts.length;i+=2)i?g.lineTo(pts[i],pts[i+1]):g.moveTo(...pts.slice(0,2));g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 const poly=(pts,c,edge,w=1)=>{g.beginPath();for(let i=0;i<pts.length;i+=2)i?g.lineTo(pts[i],pts[i+1]):g.moveTo(pts[i],pts[i+1]);g.closePath();g.fillStyle=c;g.fill();if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}}
 const circle=(x,y,r,c,h=r)=>{g.beginPath();g.ellipse(x,y,r,h,0,0,tau);g.fillStyle=c;g.fill()}
 const arc=(x,y,r,a,b,c,w)=>{g.beginPath();g.arc(x,y,r,a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const box=(x,y,w,h,r,c,e,sw=1)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();if(e){g.strokeStyle=e;g.lineWidth=sw;g.stroke()}}
 const glow=(x,y,r,color)=>{let tr=g.createRadialGradient(x,y,0,x,y,r);tr.addColorStop(0,color);tr.addColorStop(1,color.slice(0,7)+'00');circle(x,y,r,tr)}
 const grad=(x,y,X,Y,stops)=>{let a=g.createLinearGradient(x,y,X,Y);for(let [p,c]of stops)a.addColorStop(+p,c);return a}
 const text=(s,x,y,size,c=paper,weight=500,align='left',font=face)=>{g.font=weight+' '+size+'px '+(/[^\x00-\x7F]/.test(s)&&typeof window==="undefined"?'"Hiragino Sans GB"':font);g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)}
 const diamond=(x,y,r,c,e,w=1)=>poly([x,y-r*dy/dx,x+r,y,x,y+r*dy/dx,x-r,y],c,e,w)
 const spark=(x,y,r,c)=>poly([x,y-r,x+1.5,y-1.5,x+r*.6,y,x+1.5,y+1.5,x,y+r,x-1.5,y+1.5,x-r*.6,y,x-1.5,y-1.5],c)
 return {line,poly,circle,arc,rect,box,glow,grad,text,diamond,spark}
}
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function paintSea(g,t){
 const {line,poly,circle,rect,glow,grad,spark}=pen(g),rnd=random(8491)
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#0c1931'],[.13,'#254464'],[.21,'#33778a'],[.215,'#16506b'],[.6,'#0b3850'],[1,'#061d32']]))
 glow(1046,92,169,'#ffcf9755')
 circle(1046,90,40,'#ffe4ae')
 for(let i=0;i<87;i++){
  const x=350+rnd()*935,y=10+rnd()*115
  if(Math.hypot(x-1046,y-90)<44)continue
  circle(x,y,.3+1.1*rnd(),'#eaf7ef98')
  if(i%16===0)spark(x,y,4+2*Math.sin(t*2+i),'#fff3cd')
 }
 for(let i=0;i<17;i++){
  let x=320+rnd()*920,y=65+rnd()*95
  rect(x,y,42+rnd()*156,1+rnd()*4,'#d3e5e516')
 }
 for(let i=0;i<3;i++){
  let points=[0,173];for(let x=0;x<=1320;x+=18)points.push(x,165-(2-i)*11-rnd()*(13-i*3)+Math.sin(x/58+i)*9)
  poly([...points,1320,178,0,178],['#2b506d94','#1c4461','#153650'][i])
 }
 for(let j=0;j<39;j++){
  let x=370+Math.floor(rnd()*787),h=5+rnd()*23
  if(x>956&&x<1120)continue
  rect(x,176-h,18+rnd()*32,h+1,'#14334b')
  if(j%2===0)rect(x+7,179-h,5,3,'#f8bc72a1')
 }
 for(let [x,y,s] of [[482,174,1.1],[1154,175,.74]]){
  poly([x-13*s,y,x-6*s,y-60*s,x+6*s,y-60*s,x+12*s,y],'#0b2c44')
  rect(x-10*s,y-70*s,20*s,12*s,'#122d45')
  rect(x-6*s,y-68*s,12*s,8*s,'#ffd693')
  poly([x-16*s,y-70*s,x,y-81*s,x+16*s,y-70*s],'#09283e')
  line([x,y-78*s,x,y-92*s],'#0a3049',2);glow(x,y-64*s,28*s,'#ffbd6949')
 }
 for(let j=0;j<830;j++){
  const x=rnd()*1320-12,y=184+rnd()*620, a=8+rnd()*28,off=4*Math.sin(j+t*.8)
  let c=Math.abs(x-1046)<rnd()*(y-142)*.52&&y<352?'#ffd6924e':j%3===0?'#6fb1bc26':'#071f3c42'
  line([x+off,y,x+a*.42+off,y-1.3,x+a+off,y],c,1+rnd()*1.3)
 }
 for(let i=0;i<14;i++){
  let y=181+i*7,x=1009+rnd()*47+Math.sin(i+2*t)*7
  rect(x,y,8+40*rnd(),2,'#f8daac96')
 }
 for(let [cx,cy,s] of [[400,525,.74],[1162,581,.9],[605,207,.45],[557,668,.66]]){
  const z=Math.sin(t*1.4+cx)*1.6
  line([cx-19*s,cy+6,cx,cy+8,cx+19*s,cy+6],'#8ad8d555',2)
  circle(cx,cy+2+z,10*s,'#08293f',4*s)
  poly([cx-8*s,cy+z,cx+8*s,cy+z,cx+5*s,cy-8*s+z,cx-5*s,cy-8*s+z],'#d96755')
  line([cx,cy-5*s+z,cx,cy-21*s+z],ink,2);circle(cx,cy-22*s+z,2.5,gold);glow(cx,cy-22*s,13,'#ff8d5355')
 }
 rect(0,0,570,H,grad(0,0,570,0,[[0,'#051929'],[.56,'#061c2ef7'],[1,'#0a223500']]))
 rect(0,590,W,210,grad(0,590,0,800,[[0,'#05182900'],[1,'#041423b0']]))
}
function drawTile(g,n,code,gate){
 const {poly,diamond,line,circle}=pen(g),[x,y]=place(n),rnd=random(n+5)
 if(code==='='&&!gate){
  diamond(x,y+13,47,'#092e4355','#6fded6aa',2)
  for(let j=-1;j<=1;j++)line([x-19+j*10,y+4+j*6,x+19+j*10,y+24+j*6],'#59e3ce99',3)
  return
 }
 poly([x-dx,y,x,y+dy,x,y+dy+20,x-dx,y+21],'#183549','#0b293b',1)
 poly([x+dx,y,x,y+dy,x,y+dy+20,x+dx,y+21],'#10283b','#0b2437',1)
 diamond(x,y,dx,'#2a4457','#0b2335',2)
 diamond(x,y-2,dx-1,['#4c7283','#476b7e','#446a7a','#547989'][n%4])
 for(let j=0;j<4;j++){
  const a=-.8+j*.40,b=a+.36
  function xy(u,v){return [x+(u-v)*25.5,y-2+(u+v)*14.75]}
  poly([...xy(-.92,a),...xy(.92,a),...xy(.92,b),...xy(-.92,b)],j%2===0?'#b9dcda16':'#192c3b12')
  line([...xy(-.97,a),...xy(.97,a)],'#283f526e',1)
  if(rnd()>.4)circle(...xy(.83,a+.16),1,'#283845')
 }
 line([x-48,y-2,x,y-29,x+47,y-2],'#8ca9b9a6',1.6)
 line([x-49,y,x,y+27,x+49,y],'#112b3c9c',2)
 if(code==='='&&gate)diamond(x,y-2,41,'#60f0c541',aqua,2)
}
function prop(g,l,n,s,t){
 const {line,poly,circle,diamond,glow,arc,box,rect,text,spark}=pen(g),[x,y0]=place(n),y=y0-4,c=l.tiles[n],type=c
 if(c==='#'){
  const a=37,b=22,h=n%3===0?43:35
  circle(x+3,y+4,43,'#06162466',17)
  for(const d of [-1,1]){
   const pt=(u,v)=>[x+d*a*u,y+b-b*u-h*v]
   poly([...pt(0,0),...pt(1,0),...pt(1,1),...pt(0,1)],d<0?'#986143':'#683e37',ink,2)
   for(const [u,v,r,q] of [[.1,.1,.9,.1],[.1,.1,.1,.88],[.9,.1,.9,.9],[.1,.91,.9,.91],[.1,.1,.9,.89],[.1,.89,.9,.1]]){
    line([...pt(u,v),...pt(r,q)],'#472c2a',6);line([...pt(u,v),...pt(r,q)],d<0?'#dda06c':'#ab684b',3.4)
   }
  }
  diamond(x,y-h,a,'#d79b63','#452d2b',2)
  for(let j=-2;j<=2;j++)line([x-14+j*7.4,y-h-9-j*4.3,x+14+j*7.4,y-h+9-j*4.3],'#754938bc',1.6)
  line([x-a+3,y-h,x,y-h-19,x+a-3,y-h],'#ffce87',2)
  diamond(x-3,y-h+2,10,'#f6ce83')
 }else if(c==='T'){
  let tower=l.lights.find(v=>v.p===n),k=tower.path[(s.turn+1)%8],v=[1,-1,-1,1][k],w=[1,1,-1,-1][k]
  circle(x,y+4,26,'#05172780',13)
  circle(x,y+1,21,'#1d3040',11);circle(x,y-3,21,'#8a9390',10)
  poly([x-16,y-4,x-10,y-43,x+10,y-43,x+16,y-4,x,y+2],'#e5d2a7',ink,2)
  poly([x,y+1,x,y-44,x+10,y-44,x+15,y-4],'#a77f69')
  poly([x-14,y-11,x-13,y-22,x+13,y-22,x+14,y-11,x,y-7],'#d85349')
  circle(x,y-38,19,ink,9);circle(x,y-42,19,'#415263',8)
  box(x-11,y-63,22,22,3,'#c83339',ink,3)
  circle(x,y-62,14,'#102a3e',6)
  poly([x-13,y-63,x,y-74,x+13,y-63],'#b64d43')
  circle(x,y-75,2.2,paper)
  glow(x+v*7,y-51,31,'#ff63499c')
  circle(x+v*9,y-51+w*3,6,'#fff2bb');circle(x+v*10,y-51+w*3,3,'#ffedcf')
  poly([x+v*10,y-51+w*3,x+v*36,y-11+w*20,x+v*9,y-3+w*22],'#ff8a6840')
 }else if(c==='B'){
  const on=(s.mask&(1<<l.buoys.indexOf(n)))!==0,cl=on?aqua:gold
  circle(x,y+2,25,'#071b2b85',12)
  circle(x,y,21,'#152c3a',11);circle(x,y-4,21,cl,9);circle(x,y-5,15,'#222f3d',6)
  rect(x-3,y-30,6,25,'#182d3c')
  const a=y-32+2*Math.sin(3*t+n)
  glow(x,a,36,on?'#51ffd4a2':'#ffd14aa1')
  if(on){
   circle(x,a,14,aqua);line([x-7,a,x-2,a+5,x+8,a-6],ink,3.2)
  }else{
   poly([x,a-20,x+13,a,x,a+18,x-13,a],gold,'#fff3ba',2)
   poly([x,a-18,x,a+17,x-12,a],'#fff3b7')
   spark(x+14,a-14,6,'#fff4ca')
  }
 }else if(c==='P'){
  diamond(x,y,38,ink,aqua,2);diamond(x,y-3,29,s.gate?aqua:'#1b5870',aqua,2)
  line([x-14,y-6,x-8,y+1,x,y-6,x+7,y+1,x+14,y-6],s.gate?ink:aqua,3)
 }else if(c==='E'){
  let ok=s.mask===l.full,cl=ok?aqua:'#c1d3d5'
  diamond(x,y,43,ok?'#0a7166':'#183f4c',cl,2)
  line([x-25,y+8,x-25,y-40,x+9,y-55,x+9,y-7],ink,7)
  line([x-25,y+7,x-25,y-40,x+9,y-55,x+9,y-7],cl,3)
  box(x-26,y-72,54,25,5,ink,cl,2);text(ok?'登船':'出口',x+1,y-59,15,cl,700,'center')
  if(ok)glow(x,y-25,50,'#58ffd244')
  else{arc(x,y-9,5,Math.PI,2*Math.PI,cl,2);box(x-8,y-8,16,12,3,cl)}
 }
}
function courier(g,x,y,t,hop=0,facing=1,hurt=false){
 const {poly,circle,box,glow,line,arc}=pen(g)
 circle(x,y-1,18,'#051320af',8);circle(x,y-3,13,'#142539',6)
 g.save();g.translate(x,y-3-hop*10);g.scale(facing,1)
 const b=Math.sin(t*3)*1.4,F=hurt?coral:'#ffb627'
 for(let r of [-1,1]){let a=r*(7+hop*3);box(a-4,-13,8,13,3,'#17212e');box(a-5,-7,13,7,3,'#332932',ink,1)}
 g.translate(0,b)
 poly([-10,-37,-24,-39,-32,-31,-21,-32,-22,-24,-8,-29],'#f5754c',ink,2)
 box(-17,-30,19,20,5,'#964437',ink,2)
 poly([-9,-33,10,-31,15,-10,0,-6,-13,-10],F,ink,2.5)
 line([7,-28,9,-13],'#f87b25',1.6)
 circle(-8,-22,5,'#f8d16c');circle(-8,-19,4,ink)
 circle(0,-43,19,ink,21);circle(-.5,-44,17.5,F,18)
 arc(-1,-43,14,3.45,4.97,'#ffe89c',3.8)
 circle(5,-41,15,ink,12);circle(5,-41,13,'#1e3e50',10)
 box(1,-45,3.5,8,1.7,paper);box(11,-45,3.5,8,1.7,paper)
 line([-8,-29,1,-27,13,-30],'#e65b3a',4)
 line([12,-22,19,-21],ink,5)
 box(16,-23,8,12,3,'#ffe699',ink,2);glow(20,-17,15,'#ffe68994');g.restore()
}
function drawBoard(g,t,s,ui){
 const {line,poly,circle,diamond,glow,grad,text,box,rect,spark}=pen(g)
 const l=T.levels[s.i], sorted=Array.from({length:63},(_,i)=>i).filter(n=>l.tiles[n]!=='~').sort((a,b)=>place(a)[1]-place(b)[1])
 const danger=T.threat(s)
 for(let n of sorted){let [x,y]=place(n);diamond(x,y+25,57,'#041c32aa')}
 for(let n of sorted)drawTile(g,n,l.tiles[n],s.gate)
 for(const n of danger){
  let [x,y]=place(n)
  diamond(x,y-2,47,'#e75548b0','#ff9680bd',2)
  for(let i=-2;i<=2;i++){
   let h=23-Math.abs(i)*8
   line([x+16*i-h,y-2,x+16*i,y-2-h*.57,x+16*i+h,y-2],'#ffd2bb38',1.6)
  }
  circle(x,y-2,3.5,'#ffc6a5')
 }
 for(const tower of l.lights){
  const cells=T.cone(l,tower,s.turn+1)
  if(!cells.length)continue
  const [x,y]=place(tower.p),k=tower.path[(s.turn+1)%8],d=T.dir[k]
  let n=1;while(n<=tower.r&&cells.includes(tower.p+n*d))n++
  let [a,b]=place(tower.p+(n-1)*d),rx=(b-y)*.29,ry=(a-x)*.13
  poly([x,y-52,a+rx,b-ry,a-rx,b+ry],grad(x,y-52,a,b,[[0,'#ff8655bb'],[1,'#ff5a4035']]))
 }
 if(!s.caught&&!s.win)for(let d=0;d<4;d++){
  let n=T.neighbor(s.p,d);if(!T.can(s,n))continue
  let [x,y]=place(n),f=ui.hover===n||ui.hint===d,c=danger.has(n)?'#ffe2bc':aqua
  diamond(x,y-2,46,f?'#88ffdb65':'#68eddd19',f?paper:c,f?3:1.8)
  if(!'BP'.includes(l.tiles[n])){
   let a=[1,-1,-1,1][d],b=[1,1,-1,-1][d]
   line([x-a*9,y+b*4-2,x+a*8,y+b*5-2,x+a*5,y-b*8-2],c,3)
  }
 }
 let [cx,cy]=place(s.p)
 if(ui.lerp!=null&&ui.lerp<1&&ui.from!=null){
  let [a,b]=place(ui.from);cx=a+(cx-a)*ui.lerp;cy=b+(cy-b)*ui.lerp
 }
 for(let n of sorted){
  prop(g,l,n,s,t)
  if(n===s.p)courier(g,cx,cy,t,Math.sin(Math.PI*(ui.lerp??1)),ui.face||1,s.caught)
 }
}
function drawHUD(g,t,s,ui){
 const {line,poly,circle,glow,grad,arc,text,rect,box,diamond,spark}=pen(g),l=T.levels[s.i]
 const cnt=s.mask.toString(2).split('1').length-1
 function ico(x,y,c){
  g.save();g.translate(x,y)
  poly([-17,4,-6,-14,15,-8,18,5,1,16],c);poly([-11,2,-4,-8,12,-5,5,1],ink)
  spark(5,-3,5,c);line([-19,7,-9,11,0,9,10,12,18,9],ink,2.5);g.restore()
 }
 ico(76,66,gold);text('N I G H T   C O U R I E R',108,67,14,'#c6dfe4',700,'left',mono)
 text('夜航信使',56,132,59,paper,900)
 text('0'+(s.i+1)+'  /  03',60,205,18,aqua,700,'left',mono)
 text(l.title,192,204,24,paper,800)
 for(let j=0;j<3;j++)box(60+84*j,231,77,4,2,j<=s.i?aqua:'#294755')
 text('点亮全部航标，抵达出口。',60,274,19,paper,600)
 text('红格会在这一步被照亮。',60,308,18,light)
 text(s.i?(s.gate?'水闸已升起，前往出口。':'踩亮青色机关，升起水闸。'):'木箱可以挡光，原地等可避开。',60,338,17,light)
 for(let [j,name,v]of [[0,'航标',cnt+' / '+l.buoys.length],[1,'步数',String(s.turn).padStart(2,'0')]]){
  let x=60+j*132
  text(name,x,395,16,light,600);text(v,x,435,34,j?paper:gold,700,'left',mono)
 }
 line([60,471,305,471],'#28485b',1.5)
 text('灯塔周期',60,505,16,light,600)
 for(let j=0;j<8;j++){
  let x=160+j*19
  if(s.turn%8===j){glow(x,505,16,'#fb875a60');diamond(x,505,8,coral)}
  else circle(x,505,3.3,'#4e7080')
 }
 function btn(k,label,key,strong=false){
  const [x,y,w,h]=buttons[k],over=ui.over===k||ui.hint===4&&k==='wait'
  box(x,y,w,h,12,strong?(over?'#abffe9':aqua):over?'#204557':'#102e42',strong?null:'#365668',1.2)
  const c=strong?ink:paper
  if(key){
   text(label,x+19,y+h/2+1,19,c,700)
   box(x+w-69,y+h/2-13,53,26,6,strong?'#2dd2b4':'#224254')
   text(key,x+w-42,y+h/2+1,13,c,700,'center',mono)
  }else text(label,x+w/2,y+h/2+1,17,c,700,'center')
 }
 btn('wait','原地等待','SPACE',true)
 btn('undo','撤回  Z');btn('restart','重来  R')
 const hn=ui.hint===4?'等一拍':ui.hint!=null?['往右下','往左下','往左上','往右上'][ui.hint]:''
 btn('hint',ui.hint===-1?'请先撤回一步':hn?'建议'+hn:'提示下一步','H')
 box(1176,46,50,45,14,'#0a2437a0','#8db1c366')
 poly([1189,66,1194,66,1201,60,1201,77,1194,72,1189,72],paper)
 if(ui.sound){arc(1200,68.5,7,-1,1,paper,2);arc(1200,68.5,12,-1,1,paper,2)}
 else{line([1207,65,1214,72],paper,2);line([1207,72,1214,65],paper,2)}
 const foot=ui.note||(ui.hover!=null&&ui.hover>=0&&T.threat(s).has(ui.hover)?'此处会被照亮，选择其他格或等待。':'点击相邻格移动   ·   W A S D  对应  ↗  ↖  ↙  ↘')
 box(520,703,566,48,24,'#071e31cb','#4f819366')
 text(foot,803,728,17,ui.note?gold:'#bed4da',600,'center')
 if(s.win||s.caught){
  const last=s.i===T.levels.length-1,head=s.caught?'被探照灯发现了':last?'平安返航':'航标已点亮'
  rect(0,0,W,H,'#03141fc2')
  box(412,208,456,421,28,'#0b283b','#447480',2)
  let cl=s.caught?coral:gold
  glow(640,273,61,cl+'35');spark(640,273,30,cl)
  text(head,640,342,36,paper,800,'center')
  text(s.caught?'红格表示落脚时的照明范围。':l.title+'    ·    '+s.turn+' 步    /    最短 '+l.par+' 步',640,402,20,light,500,'center')
  btn('continue',s.caught?'撤回上一步':last?'从头再来':'下一关',null,true);btn('again','重玩本关')
 }
}
function draw(g,t,s,ui={}){
 g.save();g.lineCap='round';g.lineJoin='round'
 paintSea(g,t);drawBoard(g,t,s,ui);drawHUD(g,t,s,ui);g.restore()
}
root.NightArt={W,H,place,buttons,hit,pick,draw}
})(typeof module==='object'?module.exports:window)
