import {bridgeGroveSites} from '../bridge-grove.js'
// Offline-only bridge between the actual renderer geometry and Blender
// ray queries. No game code calls or downloads these intermediate files.
import fs from 'node:fs'
import pathModule from 'node:path'
import {SPAN,STRIDE,closeDetail,DETAIL_SPAN,groundY} from '../world.js'
import {buildRouteTile} from '../route-mesh.js'
import {path as trailPath,floor} from '../trail.js'
import {decodeFlora,packFloraTile,FLORA_SPAN} from '../flora-fit.js'
import {livingSites,decodeLivingWood,placeLivingWood} from '../living-wood.js'
import {decodeMidstory,unpackMidstoryDetail,sites as lower,placeMidstory} from '../midstory.js'
import {evergreenSites,decodeEvergreen,placeEvergreen} from '../evergreen.js'
import {mossBoughSites,unpackMossBoughs,placeMossBough} from '../moss-bough.js'
import {unpackYakusugi} from '../yakusugi-history.js'
import {decodeSculptedRocks,rockSites,placeSculptedRock} from '../sculpted-rock.js'
import {deadwoodSites,decodeDeadwood,bedDeadwood} from '../deadwood.js'

import {decodeIkoiwa,ikoiwaSites,placeIkoiwa} from '../ikoiwa.js'
import {decodeHimeshara,himesharaSites,placeHimeshara} from '../himeshara.js'
import {creekWoodSites,decodeCreekWood,placeCreekWood} from '../creek-wood.js'
import {ravineBoughSites,decodeRavineBough,placeRavineBough} from '../ravine-bough.js'
import {understorySites,unpackUnderstory,placeUnderstory} from '../understory.js'
import {wetFernSites,decodeWetFern,placeWetFern} from '../wet-fern.js'
import {youngFernSites,decodeYoungFern,placeYoungFern} from '../young-fern.js'
import {windTreeSites,decodeWindTree,placeWindTree} from '../wind-tree.js'
import {HERO_Z,decodeHero} from '../hero-assets.js'
import {canopyBankSites,placeCanopyBank} from '../canopy-bank.js'
import {unpackNamedTrees} from '../named-trees.js'

const dir=process.argv[2]
if(!dir)throw Error('Usage: node export_probe_geometry.mjs /tmp/probe-build')
fs.mkdirSync(dir,{recursive:true})
const read=f=>{
 const raw=fs.readFileSync(new URL(f,import.meta.url))
 return raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)
}
const flora=decodeFlora(read('../flora/understory.ylf'))
const famous=await unpackYakusugi(read('../flora/yakusugi-history.ykz'))
const named=await unpackNamedTrees(read('../flora/named-yakusugi.ykz'))
const hero=decodeHero(read('../hero/moss-roots.ykm'))
const bow=await unpackMossBoughs(read('../flora/moss-boughs.ykz'))
try{bow.pendant=await import('../pendant-moss.js')}catch{}
let midstory=decodeMidstory(read('../flora/midstory.ykm'))
try{midstory=await unpackMidstoryDetail(read('../flora/midstory-detail.ykz'))}catch{}
const extras=[
 [understorySites,unpackUnderstory(read('../flora/understory.yku')),placeUnderstory],
 [creekWoodSites,decodeCreekWood(read('../flora/creek-wood.ykd')),placeCreekWood],
 [ravineBoughSites,decodeRavineBough(read('../flora/ravine-bough.ykd')),placeRavineBough],
 [wetFernSites,decodeWetFern(read('../flora/wet-fern.ykd')),placeWetFern],
 [youngFernSites,decodeYoungFern(read('../flora/young-fern.ykd')),placeYoungFern],
 [windTreeSites,decodeWindTree(read('../flora/wind-tree.ykd')),placeWindTree],
 [[{z:HERO_Z}],hero,x=>x],
 [canopyBankSites,decodeMidstory(read('../flora/bank-canopy.ykm')),placeCanopyBank],
 [ikoiwaSites,decodeIkoiwa(read('../flora/ikoiwa.yki')),placeIkoiwa],
 [himesharaSites,decodeHimeshara(read('../flora/himeshara.ykh')),placeHimeshara],
 [livingSites,decodeLivingWood(read('../flora/living-wood.ykg')),placeLivingWood],
 [lower,midstory,placeMidstory],
 [bridgeGroveSites,decodeMidstory(read('../flora/midstory.ykm')),placeMidstory],
 [evergreenSites,decodeEvergreen(read('../flora/evergreen-shrubs.ykb')),placeEvergreen],
 [mossBoughSites,bow,placeMossBough],
 [rockSites,decodeSculptedRocks(read('../flora/grounded-rocks.ykr')),placeSculptedRock],
 [deadwoodSites,decodeDeadwood(read('../hero/deadwood.ykd')),bedDeadwood]
]
const alphas=new Set([5,6,13,25,40,74])
const leaves=new Set([19,33,49,50,54,58,86,87,88,89,90])
const earth=new Set([0,1,8,10,20,23,26,30,35,36,41,52,66,72,73,76,77,78,80,81])
const wood=new Set([2,3,12,14,29,31,37,38,42,44,47,53,61,64,70,71,79,84])
const fixed=new Set([7,11,15,16,22,59,60,62,63,91])
// Dense moss surfaces are genuinely opaque geometry. Low plants and
// wood stems are represented by the actual triangles, not leaf cards.
const moss=new Set([18,28,43,45,69])
const stems=new Set([51])
const map=m=>alphas.has(m)?4:leaves.has(m)?5:moss.has(m)?1:stems.has(m)?2:earth.has(m)?1:wood.has(m)?2:fixed.has(m)?3:0
const exported=[]
const only=process.argv[3]!==undefined?Number(process.argv[3]):null
for(let i=only??-1;i<=(only??23);i++){
 const z0=i*SPAN,{solid,sides}=buildRouteTile(i,flora,famous,named)
 const meshes=[solid,...sides]
 for(let d=Math.floor(z0/DETAIL_SPAN);d<=Math.floor((z0+SPAN-.00001)/DETAIL_SPAN);d++){
   if(d<0)continue
   const m=closeDetail(d,false,flora); const f=m.indices,v=m.vertices
   // Exactly one source tile owns each detail triangle.
   const keep=[];for(let j=0;j<f.length;j+=3){
     const q=(v[f[j]*STRIDE+2]+v[f[j+1]*STRIDE+2]+v[f[j+2]*STRIDE+2])/3
     if(Math.floor(q/SPAN)===i)keep.push(f[j],f[j+1],f[j+2])
   }
   meshes.push({vertices:v,indices:new Uint32Array(keep)})
 }
 for(let d=Math.floor(z0/FLORA_SPAN);d<=Math.floor((z0+SPAN-.00001)/FLORA_SPAN);d++){
   const shapes=packFloraTile(flora,d,false,groundY,hero)
   for(const m of [shapes]){
    const {vertices:v,indices:f}=m,keep=[]
    for(let j=0;j<f.length;j+=3){
      const q=(v[f[j]*STRIDE+2]+v[f[j+1]*STRIDE+2]+v[f[j+2]*STRIDE+2])/3
      if(Math.floor(q/SPAN)===i)keep.push(f[j],f[j+1],f[j+2])
    }
    meshes.push({vertices:v,indices:new Uint32Array(keep)})
   }
 }
 for(const [sites,data,place] of extras)for(const p of sites){
  if(Math.floor(p.z/SPAN)===i)meshes.push(place(data,p,groundY))
 }
 let total=0
 const limits=[]
 for(const {vertices:v,indices:f} of meshes){
  const selected=[]
  for(let j=0;j<f.length;j+=3){
   const a=f[j]*STRIDE,b=f[j+1]*STRIDE,c=f[j+2]*STRIDE
   const material=map(v[a+6]);if(material===0)continue
   if(Math.min(v[a],v[b],v[c])>32||Math.max(v[a],v[b],v[c])<-32)continue
   const ya=v[a+1],yb=v[b+1],yc=v[c+1]
   if(Math.min(ya,yb,yc)>floor(z0+12)+28)continue
   if(material===5&&Math.max(ya,yb,yc)<floor(z0+12)+.4&&Math.max(Math.abs(v[a]-v[b]),Math.abs(v[b]-v[c]),Math.abs(v[c]-v[a]),Math.abs(v[a+2]-v[b+2]),Math.abs(v[b+2]-v[c+2]),Math.abs(v[c+2]-v[a+2]))<.06)continue
   selected.push(j,material)
  }
  limits.push(selected)
  total+=selected.length/2
 }
 const buf=Buffer.allocUnsafe(8+total*40)
 buf.write('YPT1',0);buf.writeUInt32LE(total,4)
 let k=8
 for(let l=0;l<meshes.length;l++){
  const {vertices:v,indices:f}=meshes[l],a=limits[l]
  for(let i=0;i<a.length;i+=2){
   const q=a[i]
   for(let off=0;off<3;off++){
    const b=f[q+off]*STRIDE
    for(let j=0;j<3;j++,k+=4)buf.writeFloatLE(v[b+j],k)
   }
   buf.writeFloatLE(a[i+1],k);k+=4
  }
 }
 fs.writeFileSync(pathModule.join(dir,'tile_'+i+'.ypt'),buf)
 exported.push(total)
}
const N=64,M=277,anchors=Buffer.alloc(N*M*12)
for(let j=0,k=0;j<M;j++){
 const z=j*2
 for(let i=0;i<N;i++){
  const x=-26+i*52/(N-1),inPath=Math.abs(x-trailPath(z))<.85
  anchors.writeFloatLE(x,k);anchors.writeFloatLE(z,k+4)
  anchors.writeFloatLE(inPath?Math.max(groundY(x,z),floor(z)):groundY(x,z),k+8);k+=12
 }
}
fs.writeFileSync(pathModule.join(dir,'anchors.f32'),anchors)
fs.writeFileSync(pathModule.join(dir,'size.json'),JSON.stringify({width:N,height:M,span:SPAN,az:-26,bz:26}))
console.log('Distinct triangles for offline sky field:',exported.reduce((a,b)=>a+b,0))
