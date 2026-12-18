import test from 'node:test'
import assert from 'node:assert/strict'
import {summitShoulder} from '../yakushima-walk/taikoiwa-slab.js'
import {floor,END,limit,path} from '../yakushima-walk/trail.js'

test('the exposed right shoulder widens into buried rock without covering the summit path',()=>{
 const pts=[]
 const groundY=(x,z)=>floor(END)-.94+.059*x-.03*(z-END)
 const shelfTop=(x,z)=>floor(END)-.21-.024*x+.058*Math.sin(z)
 summitShoulder({point(p){pts.push(p);return pts.length-1},cell(){}},{floor,groundY,shelfTop,END})
 const ring=n=>pts.slice(35*n,35*(n+1)),low=ring(0),crown=[...ring(5),...ring(6),...ring(7)]
 assert.equal(pts.length,420)
 for(let r=0;r<2;r++)for(const [x,y,z] of ring(r))assert(y<Math.max(groundY(x,z),shelfTop(x,z))-.083)
 assert(Math.min(...low.map(p=>p[0]))+.11<Math.min(...crown.map(p=>p[0])))
 for(const [x,,z] of pts)assert(x-path(z)>limit(z)+.37)
})
