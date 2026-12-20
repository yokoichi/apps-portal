import test from 'node:test'
import assert from 'node:assert/strict'
import {bridgeStation} from '../yakushima-walk/bridge-rig.js'
import {path,floor} from '../yakushima-walk/trail.js'
import {groundY} from '../yakushima-walk/world.js'
const radius=(z,h)=>floor(z)+h
const near=(a,b)=>Math.abs(a-b)<1e-9
const env={path,floor,groundY}
function read(z){
  const runs=[],boxes=[]
  const m={R:()=>.451,
    tube:(points,r,kind)=>runs.push({points,r,kind}),
    box:(p,w,h,d,k)=>boxes.push({p,w,h,d,k})}
  bridgeStation(m,z,env)
  return {runs,boxes}
}
test('thin bridge hand wires sag between identical sockets and never cross the walking lane',()=>{
  for(let z=55;z<89;z++){
    const {runs,boxes}=read(z)
    for(const y of [.49,1.])for(const s of [-1,1]){
      const w=runs.find(q=>q.kind===7&&q.points.length===3&&near(q.points[0][1],radius(z,y))&&
        near(q.points[0][0],path(z)+s*.675))
      assert.ok(w);const [a,b,c]=w.points
      assert.ok(near(c[2],z+1)&&near(c[1],radius(z+1,y))&&w.r.every(r=>r>0&&r<.03))
      const t=b[2]-z
      assert.ok(b[1]<a[1]+(c[1]-a[1])*t&&t>.3&&t<.7)
      assert.ok(w.points.every(p=>Math.abs(p[0]-path(p[2]))>.65))
      if(z===55)assert.ok(boxes.some(q=>near(q.p[0],a[0])&&near(q.p[1],a[1])))
      if(z===88)assert.ok(read(89).boxes.some(q=>near(q.p[0],c[0])&&near(q.p[1],c[1])))
    }
  }
})
test('both main bridge wires, hangers and bank stays retain connected ends',()=>{
  for(let z=57;z<87;z++)for(const s of [-1,1]){
    const {runs}=read(z)
    const span=runs.find(q=>q.kind===7&&q.r[0]>.035&&q.points.length===3&&near(q.points[0][0],path(z)+s*.675))
    assert.ok(span&&span.r.every(r=>r<.041))
    const a=span.points[0],c=span.points.at(-1)
    assert.ok(runs.some(q=>q.kind===7&&q.r[0]<.012&&q.points.at(-1)===a))
    if(z<86){
      const next=read(z+1).runs.find(q=>q.kind===7&&q.points.length===3&&q.r[0]>.035&&near(q.points[0][0],c[0]))
      assert.deepEqual(next.points[0],c)
    }
  }
  for(const z of [57,87]){
    const {runs,boxes}=read(z)
    const stays=runs.filter(q=>q.kind===7&&q.points.length===5)
    assert.equal(stays.length,2)
    for(const stay of stays){
      const cap=stay.points[0],socket=stay.points.at(-1)
      assert.ok(boxes.some(b=>b.k===59&&b.p.every((v,i)=>near(v,cap[i]))))
      assert.ok(boxes.some(b=>b.k===59&&b.p.every((v,i)=>near(v,socket[i]))))
      assert.ok(groundY(socket[0],socket[2])<socket[1])
    }
  }
})

test('close bridge wires have bounded corrosion and reflected warmth without tinting distant scenery',async()=>{
 const {wireWeathering,bridgeWireGLSL}=await import('../yakushima-walk/bridge-wire-finish.js')
 const {fragment}=await import('../yakushima-walk/shaders.js')
 assert(fragment.includes(bridgeWireGLSL))
 assert(fragment.includes('weatherBridgeWire(roll,dist,'))
 for(const d of [7,18,40,100])assert.equal(wireWeathering(.17,74,d,.38,.78),0)
 const states=[.21,.27,.33,.39,.45,.51].map(s=>wireWeathering(s,72.7,.5,.67,.7))
 assert(states.every(v=>v>=0&&v<=1))
 assert(Math.max(...states)-Math.min(...states)>.12)
 assert(wireWeathering(.30,72.7,.7,.2,.2)<wireWeathering(.30,72.7,.7,.78,.9))
})

test('handwire collars fit both rails at interior posts without narrowing the deck',()=>{
  for(const z of [56,61,72,86,88])for(const s of [-1,1])for(const h of [.49,1]){
    const {runs}=read(z),x=path(z)+s*.675,y=floor(z)+h
    const q=runs.find(c=>c.kind===59&&c.points.length===4&&near(c.points[1][0],x)&&near(c.points[1][1],y)&&near(c.points[0][2],z-.062))
    assert.ok(q, `missing sleeve at ${z} side ${s} height ${h}`)
    assert.ok(q.r[0]<=.023&&q.r[1]>.029&&q.r[1]<.048&&near(q.points[3][2],z+.062))
    assert.ok(q.points.every((p,i)=>Math.abs(p[0]-path(p[2]))-q.r[i]>.61))
    assert.ok(runs.some(c=>c.kind===22&&c.r[0]===.012&&near(c.points[0][1],y-.019)&&near(c.points[0][0],x+s*.019)))
  }
})

test('close bridge dressing no longer adds a second box over the handwire collars',async()=>{
 const {closeDetail,STRIDE}=await import('../yakushima-walk/world.js')
 const V=closeDetail(6).vertices
 let legacy=0
 for(let j=0;j<V.length;j+=STRIDE){
  const [x,y,z,,,,kind]=V.subarray(j,j+7)
  if(kind!==22||z<=61||z>=69)continue
  const d=Math.abs(x-path(z)),h=y-floor(z)
  if(d>.60&&d<.78&&(Math.abs(h-.49)<.077||Math.abs(h-1)<.077))legacy++
 }
 assert.equal(legacy,0)
})
