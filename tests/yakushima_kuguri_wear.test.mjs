import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,groundY,STRIDE} from '../yakushima-walk/world.js'
import {path,floor} from '../yakushima-walk/trail.js'
import {rootedBoard,timberStations} from '../yakushima-walk/kuguri-timber.js'

test('weathered timber lips have continuous interpolated surface normals and remain buried',()=>{
 const m=new Mesh(13)
 for(const s of timberStations) rootedBoard(m,s,{path,floor,groundY})
 const {vertices:v}=m.pack()
 const byPoint=new Map()
 let lip=0,top=0,buried=0
 for(let i=0;i<v.length;i+=STRIDE){
   const [x,y,z,nx,ny,nz,k]=v.subarray(i,i+STRIDE)
   if(k===29){
      top++
      if(ny>.16&&ny<.88)lip++
      const key=[x,y,z].join(',')
      const old=byPoint.get(key)
      if(old)assert(nx*old[0]+ny*old[1]+nz*old[2]>.985,'same exposed vertex must retain the same normal')
      else byPoint.set(key,[nx,ny,nz])
      assert(y-floor(z)<.194)
   }
   if(y<groundY(x,z)-.025)buried++
 }
 assert(top>1000&&lip>130&&buried>400,JSON.stringify({top,lip,buried}))
})
