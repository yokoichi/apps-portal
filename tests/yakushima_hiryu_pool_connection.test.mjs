import test from 'node:test';import assert from 'node:assert/strict'
import {buildRouteTile} from '../yakushima-walk/route-mesh.js'
const rock=new Set([0,1,18,20,23,26,30,36,41,52,73,76])
function top(v,f,x,z){
 let y=-Infinity
 for(let j=0;j<f.length;j+=3){
  const [a,b,c]=[f[j]*10,f[j+1]*10,f[j+2]*10]
  if(!rock.has(v[a+6])||x<Math.min(v[a],v[b],v[c])||x>Math.max(v[a],v[b],v[c])||z<Math.min(v[a+2],v[b+2],v[c+2])||z>Math.max(v[a+2],v[b+2],v[c+2]))continue
  const dx=v[b]-v[a],dz=v[b+2]-v[a+2],ex=v[c]-v[a],ez=v[c+2]-v[a+2],det=dx*ez-dz*ex
  if(Math.abs(det)<1e-9)continue
  const u=((x-v[a])*ez-(z-v[a+2])*ex)/det,w=((z-v[a+2])*dx-(x-v[a])*dz)/det
  if(u>=-1e-5&&w>=-1e-5&&u+w<=1.00001)y=Math.max(y,v[a+1]+u*(v[b+1]-v[a+1])+w*(v[c+1]-v[a+1]))
 }
 return y
}
test('a visible creek lane connects both sides of the Hiryu pool even where the granite apron and foreground boulders overlap',()=>{
 const {solid:{vertices:v,indices:f}}=buildRouteTile(1),rows=new Map()
 for(let i=0;i<v.length;i+=10){
  const [x,y,z,,,,k,,u]=v.subarray(i,i+9)
  if(k!==4||z<39.3||z>40.7||u<.15||u>.85)continue
  const q=rows.get(z)||[];q.push({u,gap:top(v,f,x,z)-y});rows.set(z,q)
 }
 assert.equal(rows.size,5)
 for(const [z,q] of rows){
  q.sort((a,b)=>a.u-b.u)
  assert(q.some((p,i)=>i>0&&p.gap<.04&&q[i-1].gap<.04),JSON.stringify({z,q}))
 }
})
