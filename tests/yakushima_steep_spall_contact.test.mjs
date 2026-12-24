import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY} from '../yakushima-walk/world.js?v=20261224.4'
import {buildRouteTile} from '../yakushima-walk/route-mesh.js'
const targets=[{z:90.8287,x:1.3892},{z:138.5619,x:4.086},{z:13.4612,x:-3.6453},{z:15.3157,x:-3.5278}]
test('loose granite spalls on steep banks have no hanging skirt and a shallow integrated crown',()=>{
 const found=[],old=Mesh.prototype.rock
 Mesh.prototype.rock=function(p,rx,ry,rz,k=1,shade=1,detail=7,rim=0,seat='ground'){
  const start=this.n,result=old.call(this,p,rx,ry,rz,k,shade,detail,rim,seat)
  if(k!==1||seat!=='ground'||!targets.some(t=>Math.abs(t.z-p[2])<.0002&&Math.abs(t.x-p[0])<.0002))return result
  const points=[]
  for(let i=start;i<this.n;i++)if(this.v[i*10+6]===1)points.push([...this.v.subarray(i*10,i*10+10)])
  assert(points.length>=20)
  const lower=points.filter(q=>q[9]<-.07),diff=q=>q[1]-groundY(q[0],q[2])
  found.push({z:p[2],rim:Math.max(...lower.map(diff)),crown:Math.max(...points.map(diff)),ry})
  return result
 }
 try{for(const i of [0,3,5])buildRouteTile(i)}finally{Mesh.prototype.rock=old}
 assert.equal(found.length,targets.length,JSON.stringify(found))
 for(const q of found){
  assert(q.rim<=.06,JSON.stringify(q))
  assert(q.crown<=.22+.55*q.ry,JSON.stringify(q))
 }
})
test('two visible uphill pebbles on the final ascent have grounded downhill rims',()=>{
 const samples=[[[2.6849392068313813,44.55096792938251,479.58665753999617],.2886812434306399,.3043348117327449,.38992197133433065,20,7],
 [[1.3897673283880914,43.89275895288053,480.82372704707086],.15555741556466252,.18984020790876124,.12817066749877167,1,5]]
 for(const [p,rx,ry,rz,k,n] of samples){
  const m=new Mesh(7282);m.rock(p,rx,ry,rz,k,1,n)
  const {vertices:v}=m.pack()
  let worst=-Infinity
  for(let i=0;i<v.length;i+=10)if(v[i+9]<-.07)worst=Math.max(worst,v[i+1]-groundY(v[i],v[i+2]))
  assert(worst<=.06,JSON.stringify({p,k,worst}))
 }
})
