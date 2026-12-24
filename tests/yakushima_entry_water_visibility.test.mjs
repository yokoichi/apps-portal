import test from 'node:test'
import assert from 'node:assert/strict'
import {buildRouteTile} from '../yakushima-walk/route-mesh.js'
import {rainMark} from '../yakushima-walk/entry-raincourse.js'
const hosts=new Set([0,1,18,20,23,26,30,36,41,52,73,76])
function bankSurface(v,f){
 const bins=new Map(),span=.4,key=(x,z)=>x+z*4096
 for(let j=0;j<f.length;j+=3){
  const a=f[j]*10,b=f[j+1]*10,c=f[j+2]*10,k=v[a+6]
  if(!hosts.has(k))continue
  const x=v[a],y=v[a+1],z=v[a+2],dx=v[b]-x,dz=v[b+2]-z,ex=v[c]-x,ez=v[c+2]-z,det=dx*ez-dz*ex
  if(Math.abs(det)<1e-10||Math.min(z,v[b+2],v[c+2])>13||Math.max(z,v[b+2],v[c+2])<7||Math.max(x,v[b],v[c])< -12||Math.min(x,v[b],v[c])> -3)continue
  const rec=[x,y,z,ez/det,ex/det,dz/det,dx/det,v[b+1]-y,v[c+1]-y,k]
  for(let Z=Math.floor(Math.min(z,v[b+2],v[c+2])/span);Z<=Math.floor(Math.max(z,v[b+2],v[c+2])/span);Z++)
  for(let X=Math.floor(Math.min(x,v[b],v[c])/span);X<=Math.floor(Math.max(x,v[b],v[c])/span);X++){
   const id=key(X,Z);if(!bins.has(id))bins.set(id,[]);bins.get(id).push(rec)
  }
 }
 return(x,z)=>{
  let y=-Infinity,kind=-1
  for(const [X,Y,Z,ez,ex,dz,dx,dy,ey,k] of bins.get(key(Math.floor(x/span),Math.floor(z/span)))||[]){
   const p=x-X,q=z-Z,u=p*ez-q*ex,w=q*dx-p*dz
   if(u>=-1e-5&&w>=-1e-5&&u+w<=1.00001){const h=Y+u*dy+w*ey;if(h>y){y=h;kind=k}}
  }
  return {y,kind}
 }
}
test('the entrance rainwater core is continuous over the final rendered bank, including the cliff merged outside the original chunk',()=>{
 const {solid:{vertices:v,indices:f}}=buildRouteTile(0)
 const surface=bankSurface(v,f),buried=[],disconnected=[]
 let sampled=0
 const film=i=>v[i+6]===24&&Math.abs(v[i+7]-rainMark)<.001
 const inspect=(x,y,z,u,t)=>{
  if(Math.abs(u)>.5||t<.15)return
  sampled++
  const h=surface(x,z),gap=h.y-y
  if(gap>.025)buried.push({x,y,z,u,t,gap,kind:h.kind})
  // At abrupt cliff edges the water may legitimately become a free fall,
  // but ordinary film must not be uniformly lifted away from its bank.
  if(gap<-.28&&t>.9)disconnected.push({x,y,z,t,gap})
 }
 for(let i=0;i<v.length;i+=10)if(film(i))inspect(v[i],v[i+1],v[i+2],v[i+8],v[i+9])
 for(let j=0;j<f.length;j+=3){
  const a=f[j]*10,b=f[j+1]*10,c=f[j+2]*10
  if(!film(a)||!film(b)||!film(c))continue
  for(const [A,B,C] of [[1/3,1/3,1/3],[.50,.25,.25],[.25,.50,.25],[.25,.25,.50]]){
   const value=k=>v[a+k]*A+v[b+k]*B+v[c+k]*C
   inspect(value(0),value(1),value(2),value(8),value(9))
  }
 }
 assert(sampled>8000,sampled)
 assert.equal(buried.length,0,JSON.stringify(buried.slice(0,12)))
 assert(disconnected.length<sampled*.012,JSON.stringify(disconnected.slice(0,8)))
})
