import {partitionSevenRoute} from './seven-route-bins.js?v=20261221.2'
import {chunk,SPAN,STRIDE} from './world.js?v=20261221.2'
import {satsukiCliff} from './satsuki-cliff.js?v=20261221.2'
import {hiryuBanks,satsukiBanks,mergeBanks} from './hiryu-banks.js?v=20261221.2'
import {canopyTile} from './forest-sides.js?v=20261221.2'

// Main thread and Worker deliberately compile identical geometry, including
// the light-only shadow batch. Delivery can never change how a tile looks.
export function buildRouteTile(i,flora=null,rooted=null,named=null){
 const original=chunk(i,flora,rooted,named)
 const solid=i===1?mergeBanks(original,hiryuBanks()):i>=2&&i<=3?
   mergeBanks(mergeBanks(original,satsukiBanks(i,SPAN)),satsukiCliff(i,SPAN,{shelfPlants:true})):(i===0||i===4)?mergeBanks(original,satsukiCliff(i,SPAN,{shelfPlants:true})):original
 const sides=[]
 for(const side of [-1,1]){
   const tile=canopyTile(i,side,solid.stems)
   if(tile)sides.push(tile)
 }
 return {solid:partitionSevenRoute(solid,i,SPAN,STRIDE),sides}
}
export function routeMeshBuffers({solid,sides}){
 return [solid.vertices.buffer,solid.indices.buffer,...sides.flatMap(p=>
   [p.vertices.buffer,p.indices.buffer,p.shadow.vertices.buffer,p.shadow.indices.buffer])]
}
export function preloadNext(center,z,previous,cache){
 const direction=previous===null||z>=previous?1:-1
 const forward=center+direction*3,other=center-direction*3
 return [forward,other].filter(i=>i>=-2&&i<=23&&!cache.has(i))
}
