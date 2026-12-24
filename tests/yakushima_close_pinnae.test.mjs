import test from 'node:test'
import assert from 'node:assert/strict'
import {packClosePinna,closePinnaSite} from '../yakushima-walk/close-pinnae.js'
import {Mesh,wetBank,groundY} from '../yakushima-walk/world.js'
import {path} from '../yakushima-walk/trail.js'
test('larger close pinnae curve in three dimensions but retain the exact blade base and end',()=>{
 const z=287,p=[path(z)+2,groundY(path(z)+2,z)+.45,z],a=.72,L=.22,W=.055,rise=.031
 assert(closePinnaSite(p,L,W,path,wetBank))
 assert(!closePinnaSite([path(132)+1,0,132],L,W,path,wetBank))
 assert(!closePinnaSite([path(z)+5,p[1],z],L,W,path,wetBank))
 const m=new Mesh(719)
 const q=packClosePinna(m,p,a,L,W,rise,.9,.24)
 const {vertices:v,indices:f}=m.pack()
 assert(v.length/10===11&&f.length/3===12)
 const expect=[p[0]+Math.cos(a)*L,p[1]+rise,p[2]+Math.sin(a)*L]
 for(let j=0;j<3;j++){assert(Math.abs(v[q.root*10+j]-p[j])<4e-5);assert(Math.abs(v[q.tip*10+j]-expect[j])<4e-5)}
 for(let i=0;i<v.length;i+=10){assert.equal(v[i+6],87);assert(Math.abs(Math.hypot(...v.subarray(i+3,i+6))-1)<.001)}
 const middle=4*10+1,crest=5*10+1,other=6*10+1
 // Center ridge across an actual intermediate ring.
 assert(v[crest]>(v[middle]+v[other])*.5)
})

test('all actual pinna insertion sites lie on a stalk ring and diameter tapers smoothly',async()=>{
 const {closeStalkKnots,closeStalkSite}=await import('../yakushima-walk/close-pinnae.js')
 const f=t=>[2*t,.51*Math.sin(Math.PI*t)+.12*t,286+t]
 const {points,radii}=closeStalkKnots(f,10,.81)
 assert.equal(points.length,12)
 for(let k=0;k<=11;k++){assert.deepEqual(points[k],f(k/11));if(k)assert(radii[k]<radii[k-1])}
 assert(closeStalkSite([path(286)+2,22,286],.8,path,wetBank))
})
