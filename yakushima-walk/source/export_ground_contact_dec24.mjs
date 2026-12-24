// Offline only: export actual solid geometry and rendered heightfield
// samples for a fine, local diffuse contact map, not a navigation mesh.
import fs from 'node:fs'
import path from 'node:path'
import {closeDetail,groundY,SPAN,DETAIL_SPAN,STRIDE} from '../world.js?v=20261221.2'
import {buildRouteTile} from '../route-mesh.js'
import {path as trail,floor} from '../trail.js'
import {decodeFlora} from '../flora-fit.js'
import {livingSites,decodeLivingWood,placeLivingWood} from '../living-wood.js'
import {decodeSculptedRocks,rockSites,placeSculptedRock} from '../sculpted-rock.js'
import {deadwoodSites,decodeDeadwood,bedDeadwood} from '../deadwood.js'
import {unpackYakusugi} from '../yakusugi-history.js'
import {unpackNamedTrees} from '../named-trees.js'
import {creekWoodSites,decodeCreekWood,placeCreekWood} from '../creek-wood.js'
import {ikoiwaSites,decodeIkoiwa,placeIkoiwa} from '../ikoiwa.js'
import {himesharaSites,decodeHimeshara,placeHimeshara} from '../himeshara.js'
import {mossBoughSites,unpackMossBoughs,placeMossBough} from '../moss-bough.js'
import {HERO_Z,decodeHero} from '../hero-assets.js'
const dst=process.argv[2];if(!dst)throw Error('output required')
fs.mkdirSync(dst,{recursive:true})
const read=f=>{const b=fs.readFileSync(new URL(f,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
const flora=decodeFlora(read('../flora/understory.ylf')),history=await unpackYakusugi(read('../flora/yakusugi-history.ykz')),named=await unpackNamedTrees(read('../flora/named-yakusugi.ykz'))
const sets=[
 [livingSites,decodeLivingWood(read('../flora/living-wood.ykg')),placeLivingWood],
 [rockSites,decodeSculptedRocks(read('../flora/grounded-rocks.ykr')),placeSculptedRock],
 [deadwoodSites,decodeDeadwood(read('../hero/deadwood.ykd')),bedDeadwood],
 [creekWoodSites,decodeCreekWood(read('../flora/creek-wood.ykd')),placeCreekWood],
 [ikoiwaSites,decodeIkoiwa(read('../flora/ikoiwa.yki')),placeIkoiwa],
 [himesharaSites,decodeHimeshara(read('../flora/himeshara.ykh')),placeHimeshara],
 [mossBoughSites,await unpackMossBoughs(read('../flora/moss-boughs.ykz')),placeMossBough],
 [[{z:HERO_Z}],decodeHero(read('../hero/moss-roots.ykm')),x=>x]
]
const solid=new Set([0,1,2,3,7,8,10,11,12,14,15,16,18,20,22,23,26,29,30,31,32,35,36,37,38,41,42,43,44,45,47,52,53,59,60,61,62,63,64,66,69,70,71,72,73,76,77,78,79,80,81,84,91])
const W=64,H=1309,Z0=12,DX=.20,L=DX*(W-1)/2
const coords=Array.from({length:H},(_,j)=>j<396?12+j*.5:j<916?210+(j-396)*.25:340+(j-916)*.5)
for(let tile=0;tile<=22;tile++){
 const rendered=buildRouteTile(tile,flora,history,named)
 const extra=[[rendered.solid,false],...rendered.sides.map(x=>[x,false])]
 for(let d=Math.floor(tile*SPAN/DETAIL_SPAN);d<=Math.floor(((tile+1)*SPAN-.00001)/DETAIL_SPAN);d++)extra.push([closeDetail(d,false,flora),true])
 for(const [sites,asset,place] of sets)for(const p of sites)if(Math.floor(p.z/SPAN)===tile)extra.push([place(asset,p,groundY),false])
 const floats=[]
 for(const [{vertices:v,indices:f},detail] of extra)for(let j=0;j<f.length;j+=3){
  const ids=[f[j]*STRIDE,f[j+1]*STRIDE,f[j+2]*STRIDE],kind=v[ids[0]+6]
  if(!solid.has(kind))continue
  // Detail tiles are 10 m, chunk tiles 24 m. Keep each triangle once,
  // keyed by its centroid; adjacent soups are joined during BVH baking.
  if(detail&&Math.floor(ids.reduce((sum,i)=>sum+v[i+2],0)/3/SPAN)!==tile)continue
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
 const z=coords[j],x=trail(z)-L+k*DX,y=groundY(x,z),
    n=[groundY(x-.06,z)-groundY(x+.06,z),.12,groundY(x,z-.06)-groundY(x,z+.06)],h=Math.hypot(...n)
 rows.set([x,y,z,...n.map(v=>v/h)],(j*W+k)*6)
}
fs.writeFileSync(path.join(dst,'ground.f32'),Buffer.from(rows.buffer))
fs.writeFileSync(path.join(dst,'size.json'),JSON.stringify({W,H,Z0,DX,L,SPAN,coords,tileStart:0,tileEnd:22}))
