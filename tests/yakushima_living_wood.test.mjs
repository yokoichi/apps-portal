import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {groundY,wetBank} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {livingSites,livingNear,decodeLivingWood,placeLivingWood} from '../yakushima-walk/living-wood.js'
test('irregular old-growth sculptures stay anchored, preserve the walk and are fetched only later',async()=>{
  assert.ok(!livingNear(0))
  assert.ok(!livingNear(552))
  const bytes=Uint8Array.from(await readFile(new URL('../yakushima-walk/flora/living-wood.ykg',import.meta.url))).buffer
  assert.ok(bytes.byteLength<395000)
  const use=decodeLivingWood(bytes)
  assert.equal(use.length,2)
  assert.throws(()=>decodeLivingWood(bytes.slice(0,-37)))
  for(const s of livingSites) {
    assert.ok(livingNear(s.z))
    const {vertices,indices}=placeLivingWood(use,s,groundY)
    let foot=0,branch=0,moss=0
    for(let i=0;i<vertices.length;i+=10){
      const [x,y,z,,,,k]=vertices.subarray(i,i+7)
      const d=x-path(z),g=groundY(x,z)
      assert.ok(Math.abs(d)>limit(z)+.52||y>floor(z)+2.91||y<g-.02,JSON.stringify({s,z,d,y}))
      assert.ok(!wetBank(d,z,.19),JSON.stringify({s,z,d,y}))
      if(k===42&&y<g-.030)foot++
      if(k===42&&y>g+3.8)branch++
      if(k===43)moss++
    }
    assert.ok(foot>45&&branch>160&&moss>150,JSON.stringify({s,foot,branch,moss}))
    assert.ok(indices.length<22500)
  }
  assert.ok(livingSites.length>=5)
})

test('native cedar bake separates crevices and exposed timber rather than shading them uniformly',async()=>{
 const file=await readFile(new URL('../yakushima-walk/flora/living-wood.ykg',import.meta.url))
 assert.equal(file.toString('ascii',0,4),'YKG4', 'requires the occlusion-baked revision')
 const data=decodeLivingWood(Uint8Array.from(file).buffer)
 for(const {vertices} of data){
  const low=[],high=[]
  for(let j=0;j<vertices.length;j+=10)if(vertices[j+6]===42){
    if(vertices[j+1]<1.6)low.push(vertices[j+7])
    if(vertices[j+1]>2.7)high.push(vertices[j+7])
  }
  const variance=a=>{const avg=a.reduce((x,y)=>x+y,0)/a.length;return a.reduce((x,y)=>x+(y-avg)**2,0)/a.length}
  assert.ok(variance(low)>.004&&variance(high)>.0015,JSON.stringify({low:variance(low),high:variance(high)}))
 }
})
