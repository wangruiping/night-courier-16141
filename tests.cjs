const assert=require('node:assert/strict'),test=require('node:test'),{Tide:T}=require('./game/tide.js'),{NightArt:A}=require('./game/art.js')
const replays=['DDWDDDSDDWWW AAAWAWWDDDDD','D WWDWWAWWAADDSSDDWWDDSSDDWW','AAWWDASAAAWWWWDWD  DDDSDSDDSSWWWW']
const act=(s,k)=>T.move(s,T.names.indexOf(k)),run=(s,r)=>[...r].reduce(act,s)
for(let i=0;i<3;i++){
 let l=T.levels[i]
 test('公开操作序列逐步通关 '+l.title,()=>{
  let s=T.start(i),switchHit=false
  for(let k of replays[i]){
   assert(!s.caught&&!s.win)
   const n=act(s,k)
   assert.equal(n.turn,s.turn+1)
   if(n.gate&&!s.gate){assert.equal(l.tiles[n.p],'P');switchHit=true}
   if(l.tiles[n.p]==='=')assert(s.gate)
   s=n
  }
  assert(!s.caught&&s.win)
  assert.equal(s.mask,l.full);assert.equal(s.p,l.exit);assert.equal(s.turn,l.par)
  if(i>0)assert(switchHit)
  assert.equal(T.solve(T.start(i)).length,l.par)
  assert.equal(act(s,'W'),s)
 })
 test('独立枚举最短步数和防绕过检测 '+l.title,()=>{
  const index=s=>[s.p,s.mask,s.turn%8,+s.gate].join('/')
  const q=[T.start(i)],seen=new Set([index(q[0])]);let min=Infinity,wins=0
  for(const s of q){if(s.win){min=Math.min(min,s.turn);wins++;assert.equal(s.mask,l.full);if(i>0)assert(s.gate);continue}
   const red=T.threat(s)
   for(let k=0;k<5;k++){let p=T.neighbor(s.p,k),n=T.move(s,k)
    if(!T.can(s,p)){assert.equal(n,s);continue}
    assert.equal(n.p,p);assert.equal(n.caught,red.has(p));assert.equal(n.turn,s.turn+1)
    if(n.caught){assert.equal(n.mask,s.mask);assert(!n.win);continue}
    if(!seen.has(index(n))){seen.add(index(n));q.push(n)}
   }
  }
  assert(wins>0);assert.equal(min,l.par)
 })
 test('格子点击坐标往返 '+l.title,()=>{
  for(let p=0;p<63;p++){const [x,y]=A.place(p);assert.equal(A.pick(x,y,l),l.tiles[p]==='~'?-1:p)}
  assert.equal(A.pick(5,5,l),-1)
 })
}
test('失败冻结与撤回后的安全分支',()=>{
 const prev=run(T.start(),'DDDAD'),fail=act(prev,'A')
 assert(!prev.caught&&fail.caught);assert.equal(T.solve(fail),null);assert.equal(act(fail,' '),fail)
 const safe=run(T.start(),'DDWDDDSDDWWW')
 assert.equal(safe.mask,2);assert.equal(act(safe,' ').p,safe.p);assert(!act(safe,' ').caught);assert(T.solve(safe))
})
test('箱子能挡光，水闸先关后开，未集齐无法离港',()=>{
 const a=T.levels[0],s=T.start(1),b=T.levels[1]
 assert.equal(T.visible(a,29,11),true);assert.equal(T.visible(a,42,38),false)
 assert(!T.can(s,b.tiles.indexOf('=')));assert(T.can({...s,gate:true},b.tiles.indexOf('=')))
 assert(!T.can(s,b.exit));assert(T.can({...s,mask:b.full},b.exit))
})
test('被阻挡不推进时间，等待推进一拍，8 拍复位',()=>{
 let s=T.start();assert.equal(act(s,'A'),s);assert.equal(act(s,'S'),s)
 let a=act(s,' ');assert.equal(a.turn,1);assert.equal(a.p,s.p);assert.deepEqual(T.threat(s),T.threat({...s,turn:8}))
})

const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
test('R1 起始工程与成品三关的地形、灯塔、初始相位完全一致',()=>{
 const input=JSON.parse(read('starter/maps.js').replace(/^window\.maps\s*=\s*/,'').replace(/;\s*$/,''))
 const actual=T.levels.map(({title,en,map,lights})=>({title,en,map,lights}))
 assert.deepEqual(input,actual)
 assert.equal(input.length,3)
 for(const l of input){
  assert.equal(l.map.length,7)
  assert(l.map.every(row=>row.length===9))
  for(const t of l.lights){assert.equal(t.path.length,8);assert(t.path.every(d=>Number.isInteger(d)&&d>=0&&d<4))}
 }
})
test('R4 R6 说明书的路线、等待和中途状态均可复现',()=>{
 const rows=read('acceptance/replay.md').split('\n').filter(s=>/^[123]\. /.test(s))
 const routes=rows.map(s=>s.split('`')[1])
 assert.deepEqual(routes,replays)
 const expected=[[10,21,25],[4,12,25,27,28],[5,10,17,29,32,33]]
 for(let i=0;i<3;i++){
  let s=T.start(i),changed=[]
  for(const k of routes[i]){
   const n=act(s,k)
   if(s.mask!==n.mask||s.gate!==n.gate||T.levels[i].tiles[n.p]==='='||n.win)changed.push(n.turn)
   s=n
  }
  assert.deepEqual(changed,expected[i])
 }
})
// Execute the shipped scene methods, replacing only Phaser's display, timer and input services.
function makeScene(reduced){
 const listeners={},live={},tweens=[]
 const env={
  window:{Tide:T,NightArt:A,matchMedia:()=>({matches:reduced})},
  document:{getElementById:()=>live},
  Phaser:{Scene:class{},Scale:{},Game:class{constructor(cfg){env.Harbor=cfg.scene}}}
 }
 vm.runInNewContext(read('game/play.js'),env,{filename:'game/play.js'})
 const h=new env.Harbor()
 Object.assign(h,{
  input:{on(){},keyboard:{addCapture(){},on(k,handler){listeners[k]=handler}}},
  textures:{createCanvas:()=>({})},add:{image:()=>({setOrigin(){}})},
  time:{delayedCall:()=>({remove(){}})},tweens:{killTweensOf(){},add(t){tweens.push(t)}}
 })
 h.create()
 const press=key=>listeners.keydown({key})
 return {h,live,tweens,press,dispatch:listeners.keydown}
}
test('R2 R3 R5 同一事件只走一步，失败冻结，撤回恢复完整状态',()=>{
 const {h,live,press,dispatch}=makeScene(false)
 press('a');press('s');assert.equal(h.history.length,0)
 const e={key:'d'};dispatch(e);dispatch(e);dispatch({key:'d',repeat:true})
 assert.equal(h.state.turn,1)
 for(const k of 'DDAD')press(k)
 const prev={...h.state};assert.equal(prev.turn,5)
 press('a');assert(h.state.caught);assert.equal(h.state.turn,6)
 press('w');assert.equal(h.state.turn,6)
 press('z');assert.deepEqual(h.state,prev);assert.equal(h.history.length,5)
 press('r');press('h');assert.match(live.textContent,/按 D 移动/)
 assert.deepEqual(h.state,T.start());assert.equal(h.history.length,0)
})
test('R4 R5 撤回压板、收集与通关，重玩和三关循环',()=>{
 const {h,press}=makeScene(false)
 for(let i=0;i<3;i++){
  assert.deepEqual(h.state,T.start(i))
  for(const k of replays[i]){
   const prev={...h.state};press(k)
   const next={...h.state}
   if(next.mask!==prev.mask||next.gate!==prev.gate||next.win){
    press('z');assert.deepEqual(h.state,prev);press(k);assert.deepEqual(h.state,next)
   }
  }
  assert(h.state.win)
  press('Enter');assert.equal(h.history.length,0)
 }
 assert.deepEqual(h.state,T.start())
})
test('R5 减少动态效果时不创建移动补间，规则结果保持一致',()=>{
 const a=makeScene(false),b=makeScene(true)
 for(const k of 'DDW'){a.press(k);b.press(k);assert.deepEqual(a.h.state,b.h.state)}
 assert.equal(a.tweens.length,3);assert.equal(b.tweens.length,0);assert.equal(b.h.ui.lerp,1)
})
