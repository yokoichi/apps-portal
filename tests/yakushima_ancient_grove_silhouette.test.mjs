import test from 'node:test'
import assert from 'node:assert/strict'
import {heroGroveAxis,roundedHeroBole,heroGroveSite} from '../yakushima-walk/ancient-grove-silhouette.js'
import {path,floor,limit} from '../yakushima-walk/trail.js'
test('hero grove deformation keeps the old buttress roots and visible branch joints, adds rounded bole centers and does not move the path',()=>{
 const z=286,p=[path(z)-5.88,floor(z),z]
 const axis=[-.8,.2,2.1,5.2,9.2,12.4,16.1].map((y,i)=>[p[0]+i*.31,p[1]+y,p[2]-i*.077]),width=[1.5,1.4,.95,.8,.6,.32,.066]
 const bent=heroGroveAxis(axis,p,z,16.1)
 assert.deepEqual(bent.slice(0,3),axis.slice(0,3))
 assert.notDeepEqual(bent[3],axis[3])
 const round=roundedHeroBole(bent,width,2.7)
 for(const [i,q] of bent.entries())assert(round.points.some(a=>a.every((v,j)=>v===q[j])),i)
 assert(round.points.length>=12)
 for(let i=0;i<round.points.length;i++){
  const [x,y,z]=round.points[i]
  if(y<floor(z)+2.3)assert(Math.abs(x-path(z))>limit(z)+round.radii[i]+.25)
 }
 assert(heroGroveSite(286)&&heroGroveSite(302.9)&&!heroGroveSite(265.7))
})
import {chunk} from '../yakushima-walk/world.js'
test('the actual curved old-growth stems and overhead branches leave the original walking eye-line clear',()=>{
 let spanning=0
 for(let tile=11;tile<=13;tile++){
  const {vertices:v}=chunk(tile)
  for(let j=0;j<v.length;j+=10){
   const [x,y,z,,,,kind]=v.subarray(j,j+7),h=y-floor(z)
   if(kind!==47||Math.abs(x-path(z))>limit(z)+.25||h<.5)continue
   assert(h>2.48,[x,y,z,h]);spanning++
  }
 }
 assert(spanning>450,spanning)
})
