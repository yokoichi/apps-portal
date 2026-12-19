import {test} from 'node:test'
import assert from 'node:assert/strict'
import {groundY,chunk,STRIDE} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'
import {seatedTreadLeaf} from '../yakushima-walk/moss-litter.js'
import {rainTrackBands} from '../yakushima-walk/moss-tread.js'

test('rain stain bands stay inside the old-growth dirt section with gaps between them',()=>{
 for(const z of [64,248,267,316,337,533])for(const d of [-.8,0,.8])assert.equal(rainTrackBands(d,z),0)
 let damp=0,dry=0
 for(let z=269;z<316;z+=.5){
   const values=Array.from({length:41},(_,i)=>rainTrackBands(i*.05-1,z))
   for(const v of values){
     assert.ok(v>=0&&v<=1)
     damp+=v>.6;dry+=v<.08
   }
   assert.equal(rainTrackBands(-1.15,z),0)
   assert.equal(rainTrackBands(1.15,z),0)
 }
 assert.ok(damp>200&&dry>1700,{damp,dry})
})
test('curled litter conforms to the actual terrain, even across coarse triangle seams',()=>{
 let leaves=0
 for(let z=273.2;z<319;z+=.09)for(const offset of [-1.3,-.97,-.68,.63,.94,1.28]){
   const x=path(z)+offset, q=seatedTreadLeaf(x,z,z*.45+offset,.116,(z*.71)%1,groundY)
   if(!q)continue;leaves++
   for(const [X,Y,Z] of q.points){
     const h=Y-groundY(X,Z)
     assert.ok(h>.002&&h<.023,[z,offset,h])
   }
   for(const f of q.faces){
     const v=f.map(i=>q.points[i])
     const [X,Y,Z]=v[0].map((a,j)=>(a+v[1][j]+v[2][j])/3)
     const h=Y-groundY(X,Z)
     assert.ok(h>=-.004&&h<=.027,[z,offset,h])
   }
 }
 assert.ok(leaves>2500,leaves)
})
test('the active old-growth terrain has seated wet leaves without any old hovering quad cards',()=>{
 let count=0
 for(const i of [11,12,13]){
   const {vertices:v}=chunk(i)
   for(let j=0;j<v.length;j+=STRIDE){
     const x=v[j],y=v[j+1],z=v[j+2],kind=v[j+6]
     if(z<=273.16||z>=318.84||Math.abs(x-path(z))>1.85)continue
     assert.notEqual(kind,17)
     if(kind!==56&&kind!==57)continue
     assert.ok(y-groundY(x,z)<.024)
     count++
   }
 }
 assert.ok(count>370,count)
})
