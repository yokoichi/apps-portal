// Offline-only bridge between the actual renderer geometry and Blender
// ray queries. No game code calls or downloads these intermediate files.
import fs from 'node:fs'
import pathModule from 'node:path'
import {SPAN,STRIDE,chunk,groundY} from '../world.js'
import {path as trailPath,floor} from '../trail.js'
import {canopyTile} from '../forest-sides.js'
import {hiryuBanks,satsukiBanks} from '../hiryu-banks.js'
import {decodeFlora} from '../flora-fit.js'
import {livingSites,decodeLivingWood,placeLivingWood} from '../living-wood.js'
import {decodeMidstory,sites as lower,placeMidstory} from '../midstory.js'
import {evergreenSites,decodeEvergreen,placeEvergreen} from '../evergreen.js'
import {mossBoughSites,unpackMossBoughs,placeMossBough} from '../moss-bough.js'
import {unpackYakusugi} from '../yakusugi-history.js'
import {decodeSculptedRocks,rockSites,placeSculptedRock} from '../sculpted-rock.js'
import {deadwoodSites,decodeDeadwood,bedDeadwood} from '../deadwood.js'

import {decodeIkoiwa,ikoiwaSites,placeIkoiwa} from '../ikoiwa.js'
import {decodeHimeshara,himesharaSites,placeHimeshara} from '../himeshara.js'
import {satsukiCliff} from '../satsuki-cliff.js'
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
const extras=[
 [canopyBankSites,decodeMidstory(read('../flora/bank-canopy.ykm')),placeCanopyBank],
 [ikoiwaSites,decodeIkoiwa(read('../flora/ikoiwa.yki')),placeIkoiwa],
 [himesharaSites,decodeHimeshara(read('../flora/himeshara.ykh')),placeHimeshara],
 [livingSites,decodeLivingWood(read('../flora/living-wood.ykg')),placeLivingWood],
 [lower,decodeMidstory(read('../flora/midstory.ykm')),placeMidstory],
 [evergreenSites,decodeEvergreen(read('../flora/evergreen-shrubs.ykb')),placeEvergreen],
 [mossBoughSites,await unpackMossBoughs(read('../flora/moss-boughs.ykz')),placeMossBough],
 [rockSites,decodeSculptedRocks(read('../flora/grounded-rocks.ykr')),placeSculptedRock],
 [deadwoodSites,decodeDeadwood(read('../hero/deadwood.ykd')),bedDeadwood]
]
const alphas=new Set([5,6,13,19,25,40,49,50,54,58,74])
const earth=new Set([0,1,8,10,20,23,26,30,35,36,41,52,66,72,73])
const wood=new Set([2,3,12,14,29,31,37,38,42,44,47,53,61,64,69,70,71])
const fixed=new Set([7,11,22,59,60])
const map=m=>alphas.has(m)?(m===49||m===50||m===54||m===58?5:4):earth.has(m)?1:wood.has(m)?2:fixed.has(m)?3:0
const exported=[]
for(let i=-1;i<=23;i++){
 const z0=i*SPAN,m=chunk(i,flora,famous,named)
 const meshes=[m]
 for(const side of [-1,1]){
  const canopy=canopyTile(i,side,m.stems)
  if(canopy)meshes.push(canopy)
 }
 if(i===1)meshes.push(hiryuBanks())
 if(i>=2&&i<=3){const a=satsukiBanks(i,SPAN);if(a)meshes.push(a);meshes.push(satsukiCliff(i,SPAN))}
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
