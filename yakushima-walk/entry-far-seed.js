// Small original compressed silhouette embedded in the existing
// browser bundle, not another startup download. Decode in background.
import {entryFarSeedData} from './entry-far-seed-data.js?v=20261224.1'
export async function decodeEntryFarSeed(b64=entryFarSeedData){
 if(typeof DecompressionStream!=='function'||typeof b64!=='string'||b64.length>100000)throw Error('Entry distance bounds')
 const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
 const rd=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader()
 const chunks=[];let n=0
 try{
  for(;;){const {value,done}=await rd.read();if(done)break;n+=value.length;if(n>215000){await rd.cancel();throw Error('Entry distance overflow')}chunks.push(value)}
 }finally{rd.releaseLock()}
 const all=new Uint8Array(n);let at=0;for(const q of chunks){all.set(q,at);at+=q.length}
 const h=new DataView(all.buffer)
 if(n<12||h.getUint32(0)!==0x59455032||h.getUint32(8,true)!==n)throw Error('Entry distance header')
 const count=h.getUint16(4,true),indexCount=h.getUint16(6,true)
 if(count<10||count>10000||indexCount<30||indexCount>16000||indexCount%3)throw Error('Entry distance size')
 const vertices=new Float32Array(count*10),indices=new Uint32Array(indexCount)
 const valid=new Set([0,2,6,14,25,37,38,40,44,47,79])
 let p=12
 function column(length){
  const data=new Int32Array(length);let previous=0
  for(let i=0;i<length;i++){
   let q=0,bits=0
   for(;;){
    if(p>=all.length||bits>21)throw Error('Entry distance delta')
    const b=all[p++];q|=(b&127)<<bits;if(!(b&128))break;bits+=7
   }
   previous+=(q>>>1)^-(q&1);data[i]=previous
  }
  return data
 }
 const c=Array.from({length:10},()=>column(count)),order=column(indexCount)
 if(p!==all.length)throw Error('Entry distance trailing bytes')
 for(let i=0;i<count;i++){
  const x=c[0][i]*.01,y=c[1][i]*.01,z=72+c[2][i]*.01,nx=c[3][i],ny=c[4][i],nz=c[5][i],length=Math.hypot(nx,ny,nz),material=c[6][i]
  if(Math.abs(x)>50||Math.abs(y)>80||z<65||z>105||length<70||!valid.has(material))throw Error('Entry distance vertex')
  vertices.set([x,y,z,nx/length,ny/length,nz/length,material,c[7][i]*.01,c[8][i]/512,c[9][i]/512],i*10)
 }
 for(let i=0;i<indexCount;i++){
  const id=order[i];if(id<0||id>=count)throw Error('Entry distance index');indices[i]=id
 }
 return {vertices,indices}
}
