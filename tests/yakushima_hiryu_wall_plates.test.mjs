import test from 'node:test'
import assert from 'node:assert/strict'
import {hiryuWallPlates,wallPlateSites} from '../yakushima-walk/hiryu-wall-plates.js'
import {Mesh,groundY} from '../yakushima-walk/world.js'
import {path,floor,band,smooth} from '../yakushima-walk/trail.js'
const stream=z=>({h:floor(z)-1.08-band(47,66,78,98,z)*3.5-.23*Math.sin(z*.36)+.07*Math.sin(z*1.6)})
test('thin granite on the steep toe wall stays attached and well above all water',()=>{
 const m=new Mesh(3)
 let n=hiryuWallPlates(m,24,24,{path,groundY,stream})+hiryuWallPlates(m,48,24,{path,groundY,stream})
 assert(n>=3&&n<=wallPlateSites.length)
 const v=m.pack().vertices
 let buried=0,raised=0
 for(let i=0;i<v.length;i+=10){
  const [x,y,z]=v.subarray(i,i+3),land=groundY(x,z)
  assert(x-path(z)<-4.8&&z>43&&z<53)
  assert(y>stream(z).h+.70)
  assert(y<=land+.43)
  if(y<land-.02)buried++
  if(y>land+.09)raised++
 }
 assert(buried>20&&raised>20)
 assert(m.pack().indices.length/3<1800)
})

test('existing Hiryu water and foam vertex values are bit-identical after dry plates',async()=>{
 const {chunk}=await import('../yakushima-walk/world.js')
 const {createHash}=await import('node:crypto')
 for(const [i,hash] of [[1,'27ebdf3ce68aaebdd74c9d9deb4b07323c7b04e28c8e82b543b169b4ebd94f95'],[2,'3aaebbc2b1fe475e8542e48a50e549e753d31eccbbc15756c964c35c930c5584']]){
  const a=chunk(i).vertices,v=[]
  for(let j=0;j<a.length;j+=10)if([4,24,27].includes(a[j+6]))v.push(...a.subarray(j,j+10))
  assert.equal(createHash('sha256').update(Buffer.from(new Float32Array(v).buffer)).digest('hex'),hash)
 }
})
