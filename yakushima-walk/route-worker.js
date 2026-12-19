import {buildRouteTile,routeMeshBuffers} from './route-mesh.js?v=20261220.1'
let epoch=-1,flora=null,rooted=null,named=null
self.onmessage=({data})=>{
 if(data.type==='set'){
   ;({epoch,flora,rooted,named}=data)
   return
 }
 if(data.type!=='tile'||data.epoch!==epoch||!Number.isInteger(data.i)||data.i< -2||data.i>23)return
 const {i}=data
 try{
   const mesh=buildRouteTile(i,flora,rooted,named)
   self.postMessage({i,epoch,mesh},routeMeshBuffers(mesh))
 }catch{self.postMessage({i,epoch,mesh:null})}
}
