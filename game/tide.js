/* Night Courier | 夜航信使. A turn is a move or a deliberate pause. */
(function(root){
'use strict'
const levels=[
{title:'旧灯港',en:'OLD LANTERN BAY',par:25, map:[
'~~..B...E','....#.##.','.#...#...','..T......','...##.T..','.#....#B~','S...#...~'],
lights:[{p:29,path:[0,0,1,1,2,3,3,0],r:4},{p:42,path:[2,3,3,0,0,1,1,2],r:4}]},
{title:'风琴水闸',en:'ORGAN LOCKS',par:28,map:[
'B..#...#E','.#.T.#.#=','.....#.B.','~##...T..','..P..#...','.#..T..#.','~S....#..'],
lights:[{p:12,path:[1,2,3,0,0,3,2,1],r:4},{p:33,path:[0,1,1,2,2,3,3,0],r:4},{p:49,path:[0,0,3,2,2,1,1,0],r:4}]},
{title:'潮眼哨所',en:'EYE OF THE TIDE',par:33,map:[
'~.B...##E','..#.T..#=','.#..#....','...T..#..','.#..P#T.B','B...#..#.','~~...S..~'],
lights:[{p:13,path:[3,2,2,1,0,1,2,2],r:4},{p:30,path:[1,2,3,0,1,2,3,0],r:4},{p:42,path:[2,3,0,0,1,1,2,2],r:3}]}
]
const N=9, dir=[1,N,-1,-N], names=['D','S','A','W',' '], keyOf=s=>[s.p,s.turn%8,s.mask,+s.gate].join(',')
const point=p=>[p%N,Math.floor(p/N)], calc=(x,y)=>x<0||y<0||x>=9||y>=7?-1:x+y*N
for(const [u,l] of levels.entries()){
 l.lights.forEach((t,i)=>{const n=[[4,7],[4,1,2],[0,3,0]][u][i]; t.path=t.path.slice(n).concat(t.path.slice(0,n))})
 l.tiles=l.map.join('');l.start=l.tiles.indexOf('S');l.exit=l.tiles.indexOf('E')
 l.buoys=Array.from(l.tiles).map((v,i)=>v==='B'?i:-1).filter(i=>i>=0)
 l.full=(1<<l.buoys.length)-1
 if(l.tiles.length!==63||l.map.some(r=>r.length!==9)||l.lights.some(t=>l.tiles[t.p]!=='T')||l.lights.length!==l.tiles.split('T').length-1) throw Error('Invalid map '+l.en)
}
const start=(i=0)=>({i,p:levels[i].start,turn:0,mask:0,gate:false,win:false,caught:false})
function neighbor(p,k){let [x,y]=point(p);return calc(x+[1,0,-1,0,0][k],y+[0,1,0,-1,0][k])}
function blocks(l,p){return '#T'.includes(l.tiles[p])}
function visible(l,p,q){
 const [x,y]=point(p),[a,b]=point(q), steps=Math.max(Math.abs(x-a),Math.abs(y-b))*12
 for(let i=1;i<steps;i++){const f=i/steps,k=calc(Math.round(x+(a-x)*f),Math.round(y+(b-y)*f));if(k!==p&&k!==q&&blocks(l,k))return false}
 return true
}
const cache=new Map()
function cone(l,t,turn){
 const phase=(turn+8)%8,idx=levels.indexOf(l)+'-'+t.p+'-'+phase
 if(cache.has(idx))return cache.get(idx)
 const d=t.path[phase], cells=[]
 for(let n=1;n<=t.r;n++)for(let m=-Math.floor(n*.49);m<=Math.floor(n*.49);m++){
  const [x,y]=point(t.p),v=calc(x+[n,-m,-n,m][d], y+[m,n,-m,-n][d])
  if(v>=0&&l.tiles[v]!=='~'&&!blocks(l,v)&&visible(l,t.p,v))cells.push(v)
 }
 cache.set(idx,cells);return cells
}
function threat(s){let l=levels[s.i];return new Set(l.lights.flatMap(t=>cone(l,t,s.turn+1)))}
function can(s,p){
 let l=levels[s.i], c=l.tiles[p]
 return p>=0&&p<l.tiles.length&&!['#','T','~'].includes(c)&&(c!=='E'||s.mask===l.full)&&(c!=='='||s.gate)
}
function move(s,k){
 if(s.caught||s.win||!Number.isInteger(k)||k<0||k>4)return s
 let p=neighbor(s.p,k),l=levels[s.i]
 if(!can(s,p))return s
 let o={...s,p,turn:s.turn+1,caught:threat(s).has(p)}
 if(o.caught)return o
 let i=l.buoys.indexOf(p)
 if(i>=0)o.mask|=1<<i
 if(l.tiles[p]==='P')o.gate=true
 o.win=p===l.exit
 return o
}
function solve(s){
 if(s.caught)return null
 const prev=new Map([[keyOf(s),'']]),queue=[s]
 for(let i=0;i<queue.length;i++){
  const a=queue[i],route=prev.get(keyOf(a));if(a.win)return route
  for(let k of [4,3,0,1,2]){let b=move(a,k),v=keyOf(b);if(b===a||b.caught||prev.has(v))continue
   prev.set(v,route+names[k]);queue.push(b)}
 }
 return null
}
root.Tide={clearCache:()=>cache.clear(),levels,dir,names,point,calc,start,neighbor,can,visible,cone,threat,move,solve}
})(typeof module==='object'?module.exports:window)
