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
  assert.equal(use.length,3)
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
      if((k===42||k===79)&&y<g-.030)foot++
      if((k===42||k===79)&&y>g+3.8)branch++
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
  for(let j=0;j<vertices.length;j+=10)if(vertices[j+6]===42||vertices[j+6]===79){
    if(vertices[j+1]<1.6)low.push(vertices[j+7])
    if(vertices[j+1]>2.7)high.push(vertices[j+7])
  }
  const variance=a=>{const avg=a.reduce((x,y)=>x+y,0)/a.length;return a.reduce((x,y)=>x+(y-avg)**2,0)/a.length}
  assert.ok(variance(low)>.004&&variance(high)>.0015,JSON.stringify({low:variance(low),high:variance(high)}))
 }
})

test('saddle hardwood keeps each modeled petiole on its actual twig surface',async()=>{
 const file=new URL('../yakushima-walk/flora/living-wood.ykg',import.meta.url)
 const {vertices,indices}=decodeLivingWood(Uint8Array.from(await readFile(file)).buffer)[2]
 const bark=[],roots=[]
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const near=(p,v)=>{
   const u=Math.min(1,Math.max(0,dot(p,v)/dot(v,v)))
   return (p[0]-u*v[0])**2+(p[1]-u*v[1])**2+(p[2]-u*v[2])**2
 }
 for(let i=0;i<vertices.length;i+=10)
   if(vertices[i+6]===54&&vertices[i+9]===0&&Math.abs(vertices[i+8]-.5)<.001)
     roots.push(vertices.subarray(i,i+3))
 for(let i=0;i<indices.length;i+=3){
   const [a,b,c]=[indices[i],indices[i+1],indices[i+2]].map(j=>j*10)
   if(vertices[a+6]!==79)continue
   const P=vertices.subarray(a,a+3),Q=vertices.subarray(b,b+3),R=vertices.subarray(c,c+3)
   const x=sub(Q,P),y=sub(R,P),z=sub(R,Q),D=dot(x,x),E=dot(y,y),C=dot(x,y)
   const det=D*E-C*C
   if(det>1e-12)bark.push({P,Q,x,y,z,C,D,E,det,
     low:P.map((v,i)=>Math.min(v,Q[i],R[i])),high:P.map((v,i)=>Math.max(v,Q[i],R[i]))})
 }
 assert.ok(roots.length>160)
 for(const p of roots){
   let best=1
   for(const {P,Q,x,y,z,C,D,E,det,low,high} of bark){
     if(p.some((v,i)=>v<low[i]-.03||v>high[i]+.03))continue
     const V=sub(p,P),A=dot(V,x),B=dot(V,y)
     const s=(E*A-C*B)/det,t=(D*B-C*A)/det
     const d=s>=0&&t>=0&&s+t<=1
       ?(V[0]-s*x[0]-t*y[0])**2+(V[1]-s*x[1]-t*y[1])**2+(V[2]-s*x[2]-t*y[2])**2
       :Math.min(near(V,x),near(V,y),near(sub(p,Q),z))
     best=Math.min(best,d)
   }
   assert.ok(best<.014**2)
 }
})
