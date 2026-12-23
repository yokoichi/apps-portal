import test from 'node:test'
import assert from 'node:assert/strict'
import {gravelSites,packTreadGravel} from '../yakushima-walk/tread-gravel.js'
import {Mesh,random,groundY} from '../yakushima-walk/world.js'
import {path,limit,floor} from '../yakushima-walk/trail.js'
const env={random,path,limit,floor,groundY,wetBank:(d,z)=>z>263&&z<275}
test('gravel makes compact local pockets, excludes wet stream / structures, and only adds tiny seated fragments',()=>{
 let count=0
 for(let z=0;z<550;z+=10){
  const sites=gravelSites(z,10,env,false)
  assert.ok(sites.length<=42)
  if(z<150||z>=420)assert.equal(sites.length,0)
  for(const s of sites){
   assert.ok(Math.abs(s.x-path(s.z))<limit(s.z)+.03)
   assert.ok(!(s.z>=262&&s.z<=275));assert.ok(s.rx>=.016&&s.rx<.085)
  }
  const m=new Mesh(43),before=m.R()
  const n=packTreadGravel(m,z,10,env,false)
  assert.equal(n,sites.length)
  assert.equal(m.R(),randomAfter(43,2))
  const {vertices:v,indices:f}=m.pack()
  assert.equal(f.length,n*35*3)
  for(let i=0;i<v.length;i+=10){
   const gap=v[i+1]-groundY(v[i],v[i+2])
   assert.ok(gap<=.043&&gap>=-.028,`${gap} @ ${v[i+2]}`)
   assert.equal(v[i+6],52)
  }
  count+=n
 }
 assert.ok(count>200&&count<1900,count)
})
function randomAfter(seed,n){const r=random(seed);let v;while(n--)v=r();return v}
