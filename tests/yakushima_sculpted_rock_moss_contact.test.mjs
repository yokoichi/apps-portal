import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {decodeSculptedRocks} from '../yakushima-walk/sculpted-rock.js'
const raw=readFileSync(new URL('../yakushima-walk/flora/grounded-rocks.ykr',import.meta.url))
const hashExpected=['2a6b96dce96af545ff7fb1f20735bfd891bea8e546fa4a040f3e2cb3533db817','32fd','7e7ee12efed7db37dec659a138507e2e3cbd98120995b576c8833ac1b04deeab']
hashExpected[1]='32df306f3b1f8dd39613a5bfb1aafba6542f8e3911c658e915d53d8206bb44d1'
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),ax=(a,b,t)=>a.map((v,i)=>v+b[i]*t),dist=(a,b)=>Math.hypot(...sub(a,b))
function triDistance(p,a,b,c){
 const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap)
 if(d1<=0&&d2<=0)return dist(p,a)
 const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp)
 if(d3>=0&&d4<=d3)return dist(p,b)
 const vc=d1*d4-d3*d2
 if(vc<=0&&d1>=0&&d3<=0)return dist(p,ax(a,ab,d1/(d1-d3)))
 const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp)
 if(d6>=0&&d5<=d6)return dist(p,c)
 const vb=d5*d2-d1*d6
 if(vb<=0&&d2>=0&&d6<=0)return dist(p,ax(a,ac,d2/(d2-d6)))
 const va=d3*d6-d5*d4
 if(va<=0&&d4-d3>=0&&d5-d6>=0)return dist(p,ax(b,sub(c,b),(d4-d3)/(d4-d3+d5-d6)))
 const sum=va+vb+vc
 if(Math.abs(sum)<1e-10)return Math.min(dist(p,a),dist(p,b),dist(p,c))
 return dist(p,ax(ax(a,ab,vb/sum),ac,vc/sum))
}
test('the granite vertex/index packet remains byte-for-byte original in all three authored motifs',()=>{
 let p=8
 for(let j=0;j<3;j++){
  const n=raw.readUInt32LE(p),m=raw.readUInt32LE(p+4);p+=8
  const map=new Map(),h=createHash('sha256')
  for(let i=0;i<n;i++)if(raw[p+i*18+12]===41){map.set(i,map.size);h.update(raw.subarray(p+i*18,p+(i+1)*18))}
  p+=n*18
  for(let i=0;i<m;i+=3){const k=[0,1,2].map(a=>raw.readUInt16LE(p+(i+a)*2));if(k.every(x=>map.has(x))){
    const q=Buffer.alloc(6);k.forEach((v,a)=>q.writeUInt16LE(map.get(v),a*2));h.update(q)
  }}
  p+=m*2
  assert.equal(h.digest('hex'),hashExpected[j])
 }
})
test('all authored moss lobe rims seat against their actual underlying granite triangle rather than hanging beside it',()=>{
 const data=decodeSculptedRocks(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
 for(const {vertices:v,indices:f} of data){
  const pos=i=>Array.from(v.subarray(i*10,i*10+3)),kind=i=>v[i*10+6],graph=new Map(),tris=[]
  for(let i=0;i<f.length;i+=3){
   const ids=Array.from(f.subarray(i,i+3))
   if(ids.every(x=>kind(x)===41))tris.push(ids.map(pos))
   if(ids.every(x=>kind(x)===43))for(const a of ids){const b=graph.get(a)||new Set();ids.forEach(x=>b.add(x));graph.set(a,b)}
  }
  const seen=new Set();let count=0,worst=0
  for(const first of graph.keys()){
   if(seen.has(first))continue
   const q=[first],part=[];seen.add(first)
   while(q.length){const a=q.pop();part.push(a);for(const b of graph.get(a))if(!seen.has(b)){seen.add(b);q.push(b)}}
   if(part.length!==66)continue
   count++
   for(const i of part.sort((a,b)=>a-b).slice(0,11)){
    const d=Math.min(...tris.map(t=>triDistance(pos(i),...t)));worst=Math.max(worst,d)
   }
  }
  assert.ok(count>=11&&worst<.032,JSON.stringify({count,worst}))
 }
})
