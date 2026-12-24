import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {decodeDeadwood,bedDeadwood,deadwoodSites,deadwoodNear} from '../yakushima-walk/deadwood.js'
import {path,limit} from '../yakushima-walk/trail.js'
import {chunk,SPAN,STRIDE,groundY,wetBank} from '../yakushima-walk/world.js'
const file=new URL('../yakushima-walk/hero/deadwood.ykd',import.meta.url)
test('Blender mesh packs are validated and capped',async()=>{
 const bytes=await readFile(file)
 const ab=Uint8Array.from(bytes).buffer
 const copies=decodeDeadwood(ab)
 assert.equal(copies.length,4)
 assert(ab.byteLength<240000)
 assert.throws(()=>decodeDeadwood(ab.slice(0,-19)))
 for(const c of copies){assert(c.indices.length<15000);assert(c.indices.length%3===0)}
})
test('scoped terrain bakes retain trail clearance and connect at the base',async()=>{
 const bytes=await readFile(file)
 const geometry=decodeDeadwood(Uint8Array.from(bytes).buffer)
 assert(!deadwoodNear(0));assert(!deadwoodNear(552))
 for(const site of deadwoodSites){
  assert(deadwoodNear(site.z))
  const {vertices,indices}=bedDeadwood(geometry,site,groundY)
  let below=0,above=0
  for(let i=0;i<vertices.length;i+=10){
   const [x,y,z]=vertices.subarray(i,i+3)
   const d=Math.abs(x-path(z))
   assert(!wetBank(x-path(z),z,.14),'no added geometry over the main water')
   assert(d>limit(z)+.22,`trail obstruction at ${site.z}: ${d}`)
   if(y<groundY(x,z))below++
   if(y>groundY(x,z)+.18)above++
  }
  assert(below>10);assert(above>90);assert(indices.length>900)
 }
})

test('the fern nurse log has a real hollow instead of a cap painted black',async()=>{
 const bytes=await readFile(file)
 const geom=decodeDeadwood(Uint8Array.from(bytes).buffer)[1]
 let shell=0,shoots=0,lo=Infinity,hi=-Infinity,fill=0
 for(let i=0;i<geom.vertices.length;i+=10){
   const [x,y,z,,,,kind]=geom.vertices.subarray(i,i+7)
   if(kind===55){shell++;lo=Math.min(lo,z);hi=Math.max(hi,z)}
   if(kind===54)shoots++
   if((kind===42||kind===53)&&z< -1.2&&Math.hypot(x-.16,y-.47)<.17)fill++
 }
 assert.ok(shell>400&&shoots>80&&lo< -1.2&&hi> -.28)
 assert.ok(fill<6,'opening stays clear of a solid front cap')
})

test('the snapped stump exposes endgrain normals facing the open air, not chalky backfaces',async()=>{
 const fs=await import('node:fs')
 const b=fs.readFileSync(new URL('../yakushima-walk/hero/deadwood.ykd',import.meta.url))
 const {decodeDeadwood}=await import('../yakushima-walk/deadwood.js')
 const [model]=decodeDeadwood(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
 let votes=0,vertical=0
 for(let i=0;i<model.vertices.length;i+=10){
  const [,y,,,ny,,k]=model.vertices.subarray(i,i+7)
  if(k===53&&y>.82){vertical+=ny;votes++}
 }
 assert.ok(votes>44&&vertical/votes>.21,JSON.stringify({votes,vertical}))
})


test('windthrow shows distinct above-ground roots and leaflets along its own safe shoulder',async()=>{
 const bytes=await readFile(file),geometry=decodeDeadwood(Uint8Array.from(bytes).buffer)
 const site=deadwoodSites.find(s=>s.kind===3)
 assert(site&&site.z>486&&site.z<529)
 const {vertices}=bedDeadwood(geometry,site,groundY)
 let rooted=0,rootWood=0,earthen=0,live=0,lift=0
 for(let i=0;i<vertices.length;i+=10){
   const [x,y,z,,,,kind]=vertices.subarray(i,i+7),h=y-groundY(x,z)
   if(kind===42){
     if(h<-.12)rooted++
     if(h>.27)rootWood++
   }
   if(kind===77)earthen++
   if(kind===54)live++
   lift=Math.max(lift,h)
 }
 assert(rooted>60&&rootWood>350)
 assert(earthen>150&&live>150)
 assert(lift>1.70&&lift<2.05, String(lift))
})

test('the old cedar break has asymmetric splinters without filling its hollow',async()=>{
 const bytes=await readFile(file)
 const {vertices}=decodeDeadwood(Uint8Array.from(bytes).buffer)[1]
 let tips=0, centre=0, upper=0, lower=0
 for(let i=0;i<vertices.length;i+=10){
  const [x,y,z,,,,kind]=vertices.subarray(i,i+7)
  if(kind!==53||z>=-1.56) continue
  tips++
  if(y>.67)upper++
  if(y<.40)lower++
  if(Math.hypot(x-.14,y-.47)<.18)centre++
 }
 assert(tips>=10&&upper>=3&&lower>=2,`tips=${tips} above=${upper} below=${lower}`)
 assert.equal(centre,0)
})

test('boulders no longer fill the open mouth of the near-trail nurse log',()=>{
 const site=deadwoodSites.find(s=>s.kind===1&&s.z>290&&s.z<303)
 const t=Math.floor(site.z/SPAN), mes=chunk(t)
 // Sample rays through the open lower arc of the cedar on the same
 // rendered triangles (not merely the walking collision heightfield).
 const solid=new Set([0,1,8,10,20,23,26,30,35,36,41,43,52,66])
 const samples=[]
 for(const z of [-1.39,-1.10,-.75]) for(const u of [-.13,0,.13]){
  const x=.14-.33*Math.sin(((z+1.42)/2.91)*Math.PI*.92)+u
  const a=path(site.z)+site.d+(Math.cos(site.a)*x-Math.sin(site.a)*z)*site.s
  const b=site.z+(Math.sin(site.a)*x+Math.cos(site.a)*z)*site.s
  samples.push({x:a,z:b,rise:0})
 }
 const {vertices:V,indices:F}=mes
 for(let q=0;q<F.length;q+=3){
  const i=F[q]*STRIDE,j=F[q+1]*STRIDE,k=F[q+2]*STRIDE
  if(!solid.has(V[i+6])) continue
  const [a,b,c]=V.subarray(i,i+3),[e,f,g]=V.subarray(j,j+3),[h,m,n]=V.subarray(k,k+3)
  const den=(e-a)*(n-c)-(g-c)*(h-a)
  if(Math.abs(den)<1e-7) continue
  for(const s of samples){
   const u=((s.x-a)*(n-c)-(s.z-c)*(h-a))/den,v=((e-a)*(s.z-c)-(g-c)*(s.x-a))/den
   if(u>=0&&v>=0&&u+v<=1)s.rise=Math.max(s.rise,b+u*(f-b)+v*(m-b)-groundY(s.x,s.z))
  }
 }
 assert.ok(samples.every(s=>s.rise<.18),JSON.stringify(samples))
})

test('log seedlings have a fine petiole, curved shade leaves and subdued vertex tint',async()=>{
 const bytes=await readFile(file)
 const {vertices:V}=decodeDeadwood(Uint8Array.from(bytes).buffer)[1]
 const v=[]
 for(let i=0;i<V.length;i+=10)if(V[i+6]===54)v.push(V.subarray(i,i+10))
 assert.equal(v.length,240)
 assert.ok(v.every(q=>q[7]<.76))
 for(let i=0;i<v.length;i+=24){
  const width=(a,b)=>Math.hypot(...Array.from(v[i+a].subarray(0,3),(x,j)=>x-v[i+b][j]))
  assert.ok(width(3,5)<.42*width(12,14),'base narrows to a real petiole')
  assert.ok(v[i+13][1]>(v[i+12][1]+v[i+14][1])*.5+.002,'blade curls along both edges')
 }
})

test('the two other hollow nurse logs clear actual rock and woody faces across their whole open mouths', async()=>{
 const fs=await import('node:fs')
 const {decodeFlora}=await import('../yakushima-walk/flora-fit.js')
 const {unpackYakusugi}=await import('../yakushima-walk/yakusugi-history.js')
 const {unpackNamedTrees}=await import('../yakushima-walk/named-trees.js')
 const read=n=>{const b=fs.readFileSync(new URL('../yakushima-walk/'+n,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
 const natives=decodeFlora(read('flora/understory.ylf')),roots=await unpackYakusugi(read('flora/yakusugi-history.ykz')),named=await unpackNamedTrees(read('flora/named-yakusugi.ykz'))
 const solids=new Set([0,1,2,8,10,14,20,23,26,30,31,35,36,37,38,41,42,43,44,47,52,66,73,76,79])
 const targets=deadwoodSites.filter(s=>s.kind===1&&s.z>=308)
 assert.equal(targets.length,2)
 for(const s of targets){
  const samples=[]
  for(const z of [-1.39,-1.10,-.75])for(const u of [-.13,0,.13]){
   const x=.14-.33*Math.sin(((z+1.42)/2.91)*Math.PI*.92)+u
   const xx=path(s.z)+s.d+(Math.cos(s.a)*x-Math.sin(s.a)*z)*s.s
   const zz=s.z+(Math.sin(s.a)*x+Math.cos(s.a)*z)*s.s
   samples.push({x:xx,z:zz,rise:0})
  }
  const i=Math.floor(s.z/SPAN)
  for(const j of [i-1,i,i+1]){
   const {vertices:v,indices:f}=chunk(j,natives,roots,named)
   for(let k=0;k<f.length;k+=3){
    const a=f[k]*STRIDE,b=f[k+1]*STRIDE,c=f[k+2]*STRIDE
    if(!solids.has(v[a+6]))continue
    const [x,y,z]=v.subarray(a,a+3),[r,t,u]=v.subarray(b,b+3),[p,q,w]=v.subarray(c,c+3)
    const den=(r-x)*(w-z)-(u-z)*(p-x)
    if(Math.abs(den)<1e-7)continue
    for(const a of samples){
     const b=((a.x-x)*(w-z)-(a.z-z)*(p-x))/den,c=((r-x)*(a.z-z)-(u-z)*(a.x-x))/den
     if(b>=0&&c>=0&&b+c<=1)a.rise=Math.max(a.rise,y+b*(t-y)+c*(q-y)-groundY(a.x,a.z))
    }
   }
  }
  assert(samples.every(q=>q.rise<.18),JSON.stringify({site:s,samples}))
 }
})
