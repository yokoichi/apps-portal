import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {decodeFlora} from '../yakushima-walk/flora-fit.js'
import assert from 'node:assert/strict'
import {Mesh,chunk,groundY,SPAN} from '../yakushima-walk/world.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {realFernCandidate,packRealFern} from '../yakushima-walk/real-fern.js'
test('actual close fern placements use curved individually rooted pinnae, remain outside the clear path',()=>{
  let count=0,tri=0,max=0
  const sites=[]
  const orig=Mesh.prototype.spray
  Mesh.prototype.spray=function(...args){
    const n=this.realFernCount||0,m=this.m
    const result=orig.apply(this,args)
    if((this.realFernCount||0)>n){
      const [p,angle,L,W,rise,kind,shade,bend]=args
      assert.ok(realFernCandidate(p,angle,L,W,kind,path,floor,limit))
      const tmp=new Mesh(241224,600)
      assert.ok(packRealFern(tmp,p,angle,L,W,rise,shade,bend,{path,limit,groundY,floor})>=26)
      for(let i=0;i<tmp.n*10;i+=10){
        const [x,y,z]=tmp.v.subarray(i,i+3)
        assert.ok(y>=groundY(x,z)-.035)
        assert.ok(abs(x-path(z))>limit(z)+.19||y<floor(z)+.18)
      }
      sites.push([p[2],p[0]-path(p[2]),angle,L])
      count++;tri+=(this.m-m)/3;max=Math.max(max,this.realFernCount)
    }
    return result
  }
  function abs(x){return Math.abs(x)}
  const bytes=readFileSync(new URL('../yakushima-walk/flora/understory.ylf',import.meta.url))
  const flora=decodeFlora(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
  try{for(let i=0;i<18;i++)chunk(i,flora)}finally{Mesh.prototype.spray=orig}
  console.log(JSON.stringify({count,tri,max,sites}))
  assert.ok(count>=15&&count<=144)
  assert.ok(max<=8)
  assert.ok(tri<=count*1700)
})
