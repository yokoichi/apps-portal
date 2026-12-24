import test from 'node:test'
import assert from 'node:assert/strict'
import {seatFallenTwig,slopeMossSite} from '../yakushima-walk/ground-twig-seat.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
test('fallen twig follows actual terrain hollows with partly buried bark and no floating tip',()=>{
 const z=346,x=path(z)+2.4,p=[x,0,z],r=[x-.26,0,z+.58],q=[x-.85,0,z+1.15]
 const g=(a,b)=>1-.19*Math.exp(-(((b-z-.64)/.21)**2))
 const t=seatFallenTwig([p,r,q],{groundY:g,path,floor:()=>1,limit:()=>.95})
 assert.equal(t.points.length,8)
 assert.deepEqual(t.points[0].filter((_,j)=>j!==1),p.filter((_,j)=>j!==1))
 assert.deepEqual(t.points.at(-1).filter((_,j)=>j!==1),q.filter((_,j)=>j!==1))
 for(let i=0;i<t.points.length;i++){
  const [x,y,z]=t.points[i]
  assert(y-t.radii[i]<=g(x,z)+.016)
  assert(y+t.radii[i]>=g(x,z)-.01)
 }
})
test('additional sloping moss contact is local to dry visible mature forest, leaving the early waterfalls unchanged',()=>{
 const z=346,x=path(z)+2.6
 assert(slopeMossSite([x,2,z],.17,path,(a,b)=>1.25*a))
 assert(!slopeMossSite([x,2,z],.17,path,()=>1))
 assert(!slopeMossSite([path(47)-4,2,47],.17,path,(a,b)=>a*2))
 assert(!slopeMossSite([path(346)+10,2,346],.17,path,(a,b)=>a*2))
})
import {closeDetail} from '../yakushima-walk/world.js'
import {createHash} from 'node:crypto'
test('the revised woodland twigs consume the same seeded sequence so neighboring stones retain seeded horizontal positions, shapes and textures',()=>{
 const {vertices:v,indices:f}=closeDetail(39),p=new Map()
 for(let i=0;i<f.length;i+=3){const ids=[f[i],f[i+1],f[i+2]];if(!ids.every(x=>v[x*10+6]===20))continue;for(const id of ids){let s=p.get(id)||new Set();for(const k of ids)s.add(k);p.set(id,s)}}
 let seen=new Set(),clusters=[]
 for(const id of p.keys()){if(seen.has(id))continue;let q=[id],r=[];seen.add(id);while(q.length){let a=q.pop();r.push(a);for(const b of p.get(a))if(!seen.has(b)){seen.add(b);q.push(b)}}if(r.length>=20)clusters.push(r.sort((a,b)=>a-b))}
 // The contact repair changes only height and normals of steep pebbles.
 // Their topology, original X/Z, material, tint and UV are unchanged.
 const h=createHash('sha256');for(const r of clusters)for(const i of r){const a=v.subarray(i*10,i*10+10);h.update(Buffer.from(new Float32Array([a[0],a[2],a[6],a[7],a[8],a[9]]).buffer))}
 assert.equal(clusters.length,17)
 assert.equal(h.digest('hex'),'f30c022dded3ad97c61de679991dfb0ce4b210111e62cb72f19072230eb182ca')
})
