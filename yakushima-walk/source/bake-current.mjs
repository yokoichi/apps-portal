import {readFileSync,writeFileSync} from 'node:fs'
import {deflateSync,inflateSync} from 'node:zlib'
import {path,band,smooth,mix} from '../trail.js'
import {chunk,SPAN,STRIDE} from '../world.js'
import {CURRENT_TILES,WIDTH,HEIGHT,MAX_SPEED} from '../flow-grid.js'
import {rasterizeWater,projectCurrent} from './field-math.mjs'

const {abs,max,min,sin,cos,hypot,sqrt}=Math
const clamp=(a,b,x)=>max(a,min(b,x))
const kindSet=new Set([0,1,4,8,18,20,23,24,26,28,30,31,36,41,42,43,44,45,47,52])
const groundAndWater=[]
for(let i=-1;i<=6;i++){
  const {vertices:v,indices:f}=chunk(i)
  for(let j=0;j<f.length;j+=3){
    const a=f[j]*STRIDE,b=f[j+1]*STRIDE,c=f[j+2]*STRIDE,k=v[a+6]
    if(!kindSet.has(k))continue
    const [ax,az]=[v[a],v[a+2]],[bx,bz]=[v[b],v[b+2]],[cx,cz]=[v[c],v[c+2]]
    if(max(ax,bx,cx)<-27||min(ax,bx,cx)>21||max(az,bz,cz)<-14||min(az,bz,cz)>148.6)continue
    groundAndWater.push([ax,v[a+1],az,bx,v[b+1],bz,cx,v[c+1],cz,k])
  }
}
const center=z=>path(z)+mix(-4.75,5.9,smooth(48,94,z))+.75*sin(z*.17-1)
const drivers={
 creek(x,z,d){
  const v=(center(z+.78)-center(z-.78))/1.56
  const width=3.16+band(47,66,78,98,z)*4.8
  const side=clamp(-1.2,1.2,(x-center(z))/width)
  const run=(.65+.30*sin(z*.11+1.2)**2)*(.87+.28*(1-abs(side)))
  const gain=run/max(1.0,hypot(v,1))
  return [-v*gain,-gain]
 },
 ford(x,z,d){
  const s=x-path(z)
  const v=.133+.276*cos(.206*s)+.219*cos(s*.73)
  const xAxis=1+v*(path(z+.61)-path(z-.61))/1.22
  const drift=.77+.35*smooth(.095,.56,d)+.15*cos(x*.38-z*.13)
  const a=drift/hypot(xAxis,v)
  return [a*xAxis,a*v]
 }
}
drivers.falls=(x,z,d,ny,gx,gz)=>{
  const grade=1-ny,m=hypot(gx,gz)
  const canFall=clamp(0,1,(-gx*.754+gz*.657)/max(.01,m))
  const bias=.73*smooth(.18,.68,grade)*smooth(.19,.76,canFall)
  const vX=mix(.743,-gx/max(.08,m),bias),vZ=mix(-.669,-gz/max(.08,m),bias)
  const velocity=.98+.89*smooth(.065,.74,grade)+.14*sin(.8*x+z*.22)
  const norm=velocity/max(.35,hypot(vX,vZ))
  return [norm*vX,norm*vZ]
}
const donor=process.argv[3]
const atlas=donor?new Uint8Array(inflateSync(readFileSync(donor).subarray(12))):
  new Uint8Array(WIDTH*HEIGHT*4)
if(atlas.length!==WIDTH*HEIGHT*4)throw Error('Wrong existing atlas')
if(!donor)for(let i=0;i<atlas.length;i+=4)atlas[i]=atlas[i+1]=128
function metrics(name,grid,flow){
 let water=0,wet=0,foam=0,moving=0,fast=0,air=0,right=0,left=0,dep=0,mag=0,maxFoam=0
 for(let k=0;k<grid.depth.length;k++){
  const d=grid.depth[k],a=flow.foam[k],vX=flow.vx[k],vZ=flow.vz[k]
  if(Number.isFinite(grid.level[k]))water++
  if(d){wet++;dep+=d}
  if(d>.24)air++
  if(a>.268)foam++
  if(a>maxFoam)maxFoam=a
  const speed=hypot(vX,vZ)
  mag+=speed
  if(speed>.25)moving++
  if(speed>1.2)fast++
  if(vX>.06)right++;else if(vX<-.06)left++
 }
 console.log(name,{water,wet,foam,moving,fast,air,right,left,averageDepth:dep/wet,averageSpeed:mag/wet,maxFoam})
}
const diagnostic=[]
for(const tile of CURRENT_TILES){
  if(donor&&tile.name==='ford')continue
  const data=rasterizeWater(tile,groundAndWater,tile.name==='creek'?4:24)
  const flow=projectCurrent(data,drivers[tile.name],{openX:tile.name!=='creek',openZ:tile.name!=='ford',
    passes:tile.name==='falls'?48:161})
  metrics(tile.name,data,flow)
  for(let j=0;j<tile.height;j++)for(let i=0;i<tile.width;i++){
    const p=j*tile.width+i,id=((tile.row+j)*WIDTH+i)*4
    // Preserve downstream and upstream creek bytes outside the small
    // new art region. Blend solver differences at its boundaries.
    let w=1
    if(donor&&tile.name==='creek'){
      const z=tile.bounds[1]+(tile.bounds[3]-tile.bounds[1])*j/(tile.height-1)
      w=band(31.5,36.0,54.5,64.0,z)
      if(w===0)continue
    }
    const B=(r,value)=>atlas[id+r]=Math.round(mix(atlas[id+r],value,w))
    if(!data.depth[p]){
      B(0,128);B(1,128);B(2,0);B(3,0);continue
    }
    B(0,128+clamp(-1,1,flow.vx[p]/MAX_SPEED)*127)
    B(1,128+clamp(-1,1,flow.vz[p]/MAX_SPEED)*127)
    B(2,sqrt(clamp(0,1,data.depth[p]/2.8))*255)
    B(3,clamp(0,1,flow.foam[p])*255)
  }
  diagnostic.push([tile,data,flow])
}
const bytes=Buffer.alloc(12)
bytes.write('YWF1',0)
bytes.writeUInt16LE(WIDTH,4);bytes.writeUInt16LE(HEIGHT,6);bytes.writeUInt32LE(atlas.length,8)
const result=Buffer.concat([bytes,deflateSync(atlas,{level:9})])
const dest=process.argv[2]||'yakushima-walk/materials/river-current.ywf'
writeFileSync(dest,result)
console.log(dest,result.length,'compressed bytes;',groundAndWater.length,'triangle inputs')

