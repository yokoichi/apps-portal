// Offline authored entrance distance LOD. The crown/trunk packets are
// actual, connected triangle islands from route tile 3, not a painted sky.
// At >60 scene metres a coarse terrain grid samples the exact ground.
import fs from 'node:fs'
import {deflateSync} from 'node:zlib'
import {buildRouteTile} from '../route-mesh.js'
import {groundY} from '../world.js?v=20261221.2'
import {path,floor} from '../trail.js'
import {decodeFlora} from '../flora-fit.js'
import {unpackYakusugi} from '../yakusugi-history.js'
import {unpackNamedTrees} from '../named-trees.js'
const read=f=>{const b=fs.readFileSync(new URL(f,import.meta.url));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
const flora=decodeFlora(read('../flora/understory.ylf')),history=await unpackYakusugi(read('../flora/yakusugi-history.ykz')),named=await unpackNamedTrees(read('../flora/named-yakusugi.ykz'))
const tile=buildRouteTile(3,flora,history,named),S=10,parts=[tile.solid,...tile.sides]
const leaf=new Set([6,25,40]),wood=new Set([2,14,37,38,44,47,79]),groups=[]
for(const part of parts){
 const {vertices:v,indices:f}=part,count=v.length/S,parent=new Int32Array(count).fill(-1)
 const find=i=>{let a=i;while(parent[a]!==a)a=parent[a];while(i!==a){const n=parent[i];parent[i]=a;i=n}return a}
 const join=(a,b)=>{if(parent[a]<0)parent[a]=a;if(parent[b]<0)parent[b]=b;parent[find(a)]=find(b)}
 const eligible=[]
 for(let j=0;j<f.length;j+=3){
  const a=f[j],b=f[j+1],c=f[j+2],ids=[a,b,c].map(i=>i*S),kind=v[ids[0]+6]
  if(!leaf.has(kind)&&!wood.has(kind))continue
  const x=ids.reduce((n,i)=>n+v[i]/3,0),z=ids.reduce((n,i)=>n+v[i+2]/3,0)
  if(Math.abs(x-path(z))>25||z<69||z>99)continue
  if(leaf.has(kind)&&ids.every(i=>v[i+1]<floor(v[i+2])+3.1))continue
  join(a,b);join(b,c);eligible.push([a,b,c])
 }
 const packed=new Map()
 for(const face of eligible){const key=find(face[0]),arr=packed.get(key)??[];arr.push(...face);packed.set(key,arr)}
 for(const f0 of packed.values()){
  const unique=[...new Set(f0)],kind=v[unique[0]*S+6],points=unique.map(i=>v.subarray(i*S,i*S+3))
  const lo=[0,1,2].map(k=>Math.min(...points.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...points.map(p=>p[k]))),size=lo.map((p,i)=>hi[i]-p),cx=(lo[0]+hi[0])/2,cz=(lo[2]+hi[2])/2
  const area=leaf.has(kind)?Math.max(size[0]*size[1],size[0]*size[2]*.57,size[1]*size[2]):Math.max(size[0],size[2])*(size[1]+.05)
  const score=area/(cz*cz+cx*cx)*(.95-.30*Math.min(1,Math.abs(cx)/24))
  if(area>.035)groups.push({v,faces:f0,kind,score,cx,cz,height:size[1]})
 }
}
const V=[],F=[],add=(p,n,k,l,u=0,v=0)=>{const i=V.length/S;V.push(...p,...n,k,l,u,v);return i}
const unit=(x,y,z)=>{const n=Math.hypot(x,y,z)||1;return [x/n,y/n,z/n]}
const rows=16,cols=25
for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
 const z=72+j*24/rows,d=-25+k*2,x=path(z)+d,y=groundY(x,z),n=unit(groundY(x-.15,z)-groundY(x+.15,z),.30,groundY(x,z-.15)-groundY(x,z+.15))
 const i=add([x,y,z],n,0,.92,d,0)
 if(j&&k)F.push(i-cols-2,i-cols-1,i-1,i-cols-1,i,i-1)
}
const stems=[]
for(const [filter,cap] of [[k=>wood.has(k),1500],[k=>leaf.has(k),2300]]){
 let tris=0
 for(const g of groups.filter(q=>filter(q.kind)).sort((a,b)=>b.score-a.score)){
  if(tris+g.faces.length/3>cap)continue
  if(leaf.has(g.kind)&&!stems.some(([x,z])=>Math.hypot(x-g.cx,z-g.cz)<5.4))continue
  if(wood.has(g.kind)&&g.height>1.4)stems.push([g.cx,g.cz])
  const indices=new Map()
  for(const f of g.faces){
   if(!indices.has(f)){indices.set(f,V.length/S);V.push(...g.v.subarray(f*S,f*S+S))}
   F.push(indices.get(f))
  }
  tris+=g.faces.length/3
 }
 console.log('selected',tris)
}
// Delta-coded component columns retain the exact same quantized
// geometry, but pack repeated normals, UVs and adjacent indices tightly.
const count=V.length/S,columns=Array.from({length:11},()=>[])
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
for(let i=0;i<count;i++){
 const v=V.slice(i*S,i*S+S),xyz=[v[0],v[1],v[2]-72]
 const q=[...xyz.map(x=>clamp(Math.round(x*100),-32767,32767)),
 ...v.slice(3,6).map(x=>clamp(Math.round(x*127),-127,127)),
 v[6],clamp(Math.round(v[7]*100),0,255),
 clamp(Math.round(v[8]*512),-32767,32767),clamp(Math.round(v[9]*512),-32767,32767)]
 for(let k=0;k<10;k++)columns[k].push(q[k])
}
columns[10]=F
const bytes=[]
function variable(v){let q=(v<<1)^(v>>31);while(q>=128){bytes.push((q&127)|128);q>>>=7}bytes.push(q)}
for(const column of columns){let prev=0;for(const v of column){variable(v-prev);prev=v}}
const head=Buffer.alloc(12);head.write('YEP2');head.writeUInt16LE(count,4)
head.writeUInt16LE(F.length,6);head.writeUInt32LE(bytes.length+12,8)
const raw=Buffer.concat([head,Buffer.from(bytes)])
const data=deflateSync(raw,{level:9})
const output=process.argv[2]||new URL('../entry-far-seed-data.js',import.meta.url)
fs.writeFileSync(output,'// Original far scene LOD from our actual route mesh; generated offline.\nexport const entryFarSeedData='+JSON.stringify(data.toString('base64'))+'\n')
console.log({vertices:count,triangles:F.length/3,raw:raw.length,compressed:data.length})
