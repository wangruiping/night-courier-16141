/* The Phaser scene owns input, audio cues, clock and movement tween. */
(() => {
'use strict'
const T=window.Tide,A=window.NightArt
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
class Harbor extends Phaser.Scene {
 constructor(){super('Harbor')}
 create(){
  this.state=T.start(0);this.history=[];this.ui={sound:false,hover:-1,face:1}
  this.live=document.getElementById('live')
  this.board=this.textures.createCanvas('board',A.W,A.H)
  this.add.image(0,0,'board').setOrigin(0)
  this.input.on('pointermove',p=>this.pointer(p,false))
  this.input.on('pointerdown',p=>this.pointer(p,true))
  this.input.on('gameout',()=>{this.ui.hover=-1;this.ui.over=null})
  this.input.keyboard.addCapture(['W','A','S','D','Z','R','H','M','UP','DOWN','LEFT','RIGHT','SPACE','ENTER'])
  // A Phaser keyboard queue may be read twice in the same frame. Consume each DOM event once.
  const consumed=new WeakSet()
  this.input.keyboard.on('keydown',ev=>{
   if(consumed.has(ev))return
   consumed.add(ev)
   if(ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return
   const k=ev.key.toLowerCase()
   this.act(({w:3,a:2,s:1,d:0,arrowup:3,arrowleft:2,arrowdown:1,arrowright:0,' ':'wait',z:'undo',r:'restart',h:'hint',enter:'continue',m:'sound'})[k])
  })
  this.sync()
 }
 sync(){
  const s=this.state,l=T.levels[s.i]
  this.live.textContent=l.title+'，第'+s.turn+'步，点亮'+s.mask.toString(2).replace(/0/g,'').length+'座。'+(s.win?'已过关，按回车继续。':s.caught?'被发现，按 Z 撤回。':this.ui.note||'')
  this.ui.dirty=true
 }
 note(str){
  this.ui.note=str;this.sync()
  this.noteTimer?.remove(false)
  this.noteTimer=this.time.delayedCall(2200,()=>{this.ui.note='';this.sync()})
 }
 tone(pitches){
  if(!this.ui.sound)return
  try{
   this.ac??=new (window.AudioContext||window.webkitAudioContext)()
   const ac=this.ac;if(ac.state!=='running')ac.resume()
   pitches.forEach((h,i)=>{
    const o=ac.createOscillator(),v=ac.createGain(),a=ac.currentTime+.085*i
    o.type='sine';o.frequency.value=h;o.connect(v);v.connect(ac.destination)
    v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(.053,a+.008);v.gain.exponentialRampToValueAtTime(.0001,a+.28)
    o.start(a);o.stop(a+.3)
   })
  }catch{this.ui.sound=false}
 }
 pointer(p,go){
  const s=this.state,u=this.ui,m=s.win||s.caught,n=A.pick(p.x,p.y,T.levels[s.i])
  u.hover=n;u.dirty=true;u.over=Object.keys(A.buttons).find(k=>m===['continue','again'].includes(k)&&A.hit(p.x,p.y,A.buttons[k]))
  let d=[0,1,2,3].find(k=>T.neighbor(s.p,k)===n)
  this.input.setDefaultCursor(u.over||(!m&&d!=null&&T.can(s,n))?'pointer':'default')
  if(!go)return
  if(u.over)return this.act(u.over)
  if(m||n<0)return
  if(d!=null)this.act(d)
  else this.note(n===s.p?'按空格或点“原地等待”让灯塔转向。':'每次只能走到相邻的一格。')
 }
 act(key){
  if(key==null)return
  const s=this.state,u=this.ui,l=T.levels[s.i]
  if(key==='sound'){u.sound=!u.sound;this.tone([523,784]);this.sync();return}
  if(key==='hint'&&!s.caught&&!s.win){
    let r=T.solve(s);u.hint=r?T.names.indexOf(r[0]):-1
    this.note(u.hint===4?'等一拍，探照灯会改变方向。':u.hint<0?'当前位置走不通，请撤回。':'下一步已高亮，按 '+r[0]+' 移动。');return
  }
  if(key==='continue'){if(s.caught)key='undo';else if(s.win)key='next';else return}
  if(key==='wait')key=4
  this.tweens.killTweensOf(u);u.lerp=1;u.hint=null;u.note=''
  if(key==='restart'||key==='again'||key==='next'){
    this.state=T.start(key==='next'?(s.i+1)%T.levels.length:s.i);this.history=[];u.face=1;this.tone([391,493,659]);this.sync();return
  }
  if(key==='undo'){
   if(this.history.length){this.state=this.history.pop();this.tone([349,261]);this.sync()}else this.note('已经在本关起点。')
   return
  }
  if(s.caught||s.win)return
  let next=T.move(s,key)
  if(next===s){
   const q=l.tiles[T.neighbor(s.p,key)]
   this.note(q==='E'?'先点亮所有金色航标。':q==='='?'水闸关闭，先踩亮青色机关。':'前方无法通行。');return
  }
  this.history.push(s);this.state=next
  u.face=key===4?u.face:[1,-1,-1,1][key];u.from=s.p;u.lerp=reduced?1:0
  if(!reduced)this.tweens.add({targets:u,lerp:1,duration:172,ease:'Sine.inOut'})
  if(next.caught)this.tone([311,196,130])
  else if(next.win)this.tone([392,523,659,784,1046])
  else if(next.mask!==s.mask){this.tone([523,659,784]);this.note(next.mask===l.full?'航标全部点亮，前往出口。':'航标点亮，继续寻找下一个。')}
  else if(!s.gate&&next.gate){this.tone([330,494,659]);this.note('水闸已升起。')}
  else this.tone(key===4?[392,330]:[245])
  this.sync()
 }
 update(ms){
  if(!this.ui.dirty&&((reduced&&this.ui.lerp!==0)||ms-this.lastDraw<32))return
  this.lastDraw=ms;this.ui.dirty=false
  A.draw(this.board.context,reduced?0:ms*.001,this.state,this.ui);this.board.refresh()
 }
}
const game=new Phaser.Game({type:Phaser.CANVAS,parent:'night',width:A.W,height:A.H,scene:Harbor,backgroundColor:'#071c2a',banner:false,
 fps:{target:30,forceSetTimeOut:true},audio:{noAudio:true},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH}})
})()
