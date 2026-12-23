// Offline only: export actual solid geometry and rendered heightfield
// samples for a fine, local diffuse contact map, not a navigation mesh.
import fs from 'node:fs'
import path from 'node:path'
import {chunk,closeDetail,groundY,SPAN,STRIDE} from '../world.js'
import {path as trail,floor} from '../trail.js'
import {decodeFlora} from '../flora-fit.js'
import {livingSites,decodeLivingWood,placeLivingWood} from '../living-wood.js'
import {decodeSculptedRocks,rockSites,placeSculptedRock} from '../sculpted-rock.js'
import {deadwoodSites,decodeDeadwood,bedDeadwood} from '../deadwood.js'
import {unpackYakusugi} from '../yakusugi-history.js'
import {unpackNamedTrees} from '../named-trees.js'
const dst=process.argv[2];if(!dst)throw Error('output required')
fs.mkdirSync(dst,{recursive:true})
const read=f=>{const b=fs.readFileSync(new URL(f,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
const flora=decodeFlora(read('../flora/understory.ylf')),history=await unpackYakusugi(read('../flora/yakusugi-history.ykz')),named=await unpackNamedTrees(read('../flora/named-yakusugi.ykz'))
const sets=[
 [livingSites,decodeLivingWood(read('../flora/living-wood.ykg')),placeLivingWood],
 [rockSites,decodeSculptedRocks(read('../flora/grounded-rocks.ykr')),placeSculptedRock],
 [deadwoodSites,decodeDeadwood(read('../hero/deadwood.ykd')),bedDeadwood]
]
const solid=new Set([0,1,2,3,8,10,12,14,18,20,23,26,29,30,31,35,36,37,38,41,42,43,44,45,47,52,53,61,64,66,69,70,71,72,73,76,79,80])
const W=64,H=521,Z0=210,STEP=.25,DX=.20,L=DX*(W-1)/2
for(let tile=8;tile<=14;tile++){
 const m=chunk(tile,flora,history,named),extra=[m]
 for(let d=tile*2;d<tile*2+2;d++)extra.push(closeDetail(d,false,flora))
 for(const [sites,asset,place] of sets)for(const p of sites)if(Math.floor(p.z/SPAN)===tile)extra.push(place(asset,p,groundY))
 const floats=[]
 for(const {vertices:v,indices:f} of extra)for(let j=0;j<f.length;j+=3){
  const ids=[f[j]*STRIDE,f[j+1]*STRIDE,f[j+2]*STRIDE],kind=v[ids[0]+6]
  if(!solid.has(kind))continue
  if(ids.every(i=>Math.abs(v[i]-trail(v[i+2]))>L+2.5&&Math.sign(v[i]-trail(v[i+2]))===Math.sign(v[ids[0]]-trail(v[ids[0]+2]))))continue
  if(ids.every(i=>v[i+1]>floor(v[i+2])+3.8))continue
  for(const i of ids)floats.push(v[i],v[i+1],v[i+2])
  floats.push(kind)
 }
 fs.writeFileSync(path.join(dst,'tile-'+tile+'.f32'),Buffer.from(new Float32Array(floats).buffer))
 console.log('tile',tile,floats.length/10)
}
const rows=new Float32Array(W*H*6)
for(let j=0;j<H;j++)for(let k=0;k<W;k++){
 const z=Z0+j*STEP,x=trail(z)-L+k*DX,y=groundY(x,z),
    n=[groundY(x-.06,z)-groundY(x+.06,z),.12,groundY(x,z-.06)-groundY(x,z+.06)],h=Math.hypot(...n)
 rows.set([x,y,z,...n.map(v=>v/h)],(j*W+k)*6)
}
fs.writeFileSync(path.join(dst,'ground.f32'),Buffer.from(rows.buffer))
fs.writeFileSync(path.join(dst,'size.json'),JSON.stringify({W,H,Z0,STEP,DX,L,SPAN}))
