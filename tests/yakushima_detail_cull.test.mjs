import test from 'node:test'
import assert from 'node:assert/strict'
import {meshBounds,visibleBounds} from '../yakushima-walk/mesh-bounds.js'
import {closeDetail,detailWindow,STRIDE} from '../yakushima-walk/world.js'
import {path,floor,heading} from '../yakushima-walk/trail.js'
import {cameraRise,focalFor} from '../yakushima-walk/field-lens.js'
import {leafFlex} from '../yakushima-walk/leaf-motion.js'

test('swept foliage bounds never cull an on-screen vertex as the visitor turns or zooms',()=>{
 const p=282.14,eye=[path(p),floor(p)+1.56,p],dot=(a,b)=>a.reduce((s,x,j)=>s+x*b[j],0)
 let elided=0,intersections=0
 for(const low of [false,true])for(const tile of detailWindow(p,low)){
   const {vertices}=closeDetail(tile,low),bounds=meshBounds(vertices,STRIDE,.64)
   for(const yaw of [0,.85,1.57,2.71,3.14,4.1,5.89])for(const pitch of [-.54,.10,.89]){
     const [w,h]=low?[390,844]:[1220,764]
     const t=heading(p)+yaw,s=Math.sin(t),c=Math.cos(t),a=Math.sin(pitch+cameraRise(p)),b=Math.cos(pitch+cameraRise(p))
     const F=[s*b,a,c*b],R=[c,0,-s],U=[-s*a,b,-c*a]
     for(const zoom of [.82,1.,2.35]){
       const fy=focalFor(w,h,zoom),fx=fy*h/w
       const visible=visibleBounds(bounds,eye,F,R,U,fx,fy)
       if(!visible){elided++}
       for(let i=0;i<vertices.length;i+=STRIDE*11){
         const X=[vertices[i],vertices[i+1],vertices[i+2]]
         const motion=leafFlex(...X,1.,yaw*3+pitch*4)
         const q=X.map((v,j)=>v+motion[j]-eye[j]),d=dot(q,F)
         if(d>.05&&Math.abs(dot(q,R)*fx)<=d&&Math.abs(dot(q,U)*fy)<=d){
           assert(visible,'an animated visible vertex must keep its detail tile')
           intersections++
           break
         }
       }
     }
   }
 }
 assert(intersections>60&&elided>15)
})
