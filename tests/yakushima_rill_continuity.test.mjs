import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildRouteTile} from '../yakushima-walk/route-mesh.js'
import {decodeFlora} from '../yakushima-walk/flora-fit.js'
import {unpackYakusugi} from '../yakushima-walk/yakusugi-history.js'
import {unpackNamedTrees} from '../yakushima-walk/named-trees.js'
const read=s=>{const b=readFileSync(new URL('../yakushima-walk/'+s,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
const host=new Set([0,1,18,20,23,26,30,36,41,52,73,76])
function terrainAndStone(meshes){
 const grid=new Map(),span=.45,key=(x,z)=>x+4096*z
 for(const {vertices:v,indices:f} of meshes)for(let j=0;j<f.length;j+=3){
  const a=f[j]*10,b=f[j+1]*10,c=f[j+2]*10,k=v[a+6]
  if(!host.has(k))continue
  const x=v[a],y=v[a+1],z=v[a+2],dx=v[b]-x,dz=v[b+2]-z,ex=v[c]-x,ez=v[c+2]-z,det=dx*ez-dz*ex
  if(Math.abs(det)<1e-9||Math.min(z,v[b+2],v[c+2])>285||Math.max(z,v[b+2],v[c+2])<262)continue
  const rec=[x,y,z,ez/det,ex/det,dz/det,dx/det,v[b+1]-y,v[c+1]-y,k]
  for(let Z=Math.floor(Math.min(z,v[b+2],v[c+2])/span);Z<=Math.floor(Math.max(z,v[b+2],v[c+2])/span);Z++)
  for(let X=Math.floor(Math.min(x,v[b],v[c])/span);X<=Math.floor(Math.max(x,v[b],v[c])/span);X++){
   const id=key(X,Z);if(!grid.has(id))grid.set(id,[]);grid.get(id).push(rec)
  }
 }
 return(x,z)=>{
  let y=-Infinity,soil=-Infinity
  for(const [X,Y,Z,ez,ex,dz,dx,dy,ey,k] of grid.get(key(Math.floor(x/span),Math.floor(z/span)))||[]){
   const p=x-X,q=z-Z,a=p*ez-q*ex,b=q*dx-p*dz
   if(a>=-1e-5&&b>=-1e-5&&a+b<=1.00001){const h=Y+a*dy+b*ey;y=Math.max(y,h);if(k===0)soil=Math.max(soil,h)}
  }
  return {y,soil}
 }
}
test('the actual rendered moss stream retains a continuous visible flow lane, not a sheet through solid soil or across a completely blocked channel',async()=>{
 const flora=decodeFlora(read('flora/understory.ylf')),famous=await unpackYakusugi(read('flora/yakusugi-history.ykz')),named=await unpackNamedTrees(read('flora/named-yakusugi.ykz'))
 const meshes=[10,11].map(i=>buildRouteTile(i,flora,famous,named).solid),surface=terrainAndStone(meshes)
 const rows=new Map(),soilBuried=[],rockBuried=[]
 let n=0
 for(const {vertices:v} of meshes)for(let i=0;i<v.length;i+=10){
  const [x,y,z,,,,k,l,u]=v.subarray(i,i+9)
  if(k!==75||l<.55||Math.abs(u)>.41)continue
  n++
  const h=surface(x,z),covered=h.y-y>.085,badSoil=h.soil-y>.045
  if(badSoil)soilBuried.push({z,u,gap:h.soil-y})
  if(covered)rockBuried.push({z,u,gap:h.y-y})
  const row=Math.floor(z*2)/2,p=rows.get(row)||[0,0]
  p[0]++;if(covered)p[1]++;rows.set(row,p)
 }
 assert(n>400,n)
 assert(soilBuried.length<=2,JSON.stringify(soilBuried.slice(0,12)))
 assert(rockBuried.length/n<.12,JSON.stringify({n,buried:rockBuried.length,example:rockBuried.slice(0,6)}))
 assert([...rows].every(([z,[n,b]])=>b<=n*.6),JSON.stringify([...rows].filter(([z,[n,b]])=>b>n*.6)))
})
