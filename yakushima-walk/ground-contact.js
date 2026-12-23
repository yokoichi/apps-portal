import {SKY_W,SKY_H,SKY_BYTES} from './diffuse-field.js?v=20261218.3'
export const GROUND_W=64,GROUND_H=521,GROUND_Z=210,GROUND_STEP=.25,GROUND_DX=.20
const GROUND_BYTES=GROUND_W*GROUND_H*4
export const groundContactNear=z=>z>203&&z<341
export const groundContactUV=(d,z)=>[(.5+(GROUND_W-1)/2+d/GROUND_DX)/GROUND_W,(SKY_H+.5+(z-GROUND_Z)/GROUND_STEP)/(SKY_H+GROUND_H)]
export function combineGroundContact(sky,ground){
 if(sky.length!==SKY_BYTES||ground.length!==GROUND_BYTES)throw Error('Contact atlas size')
 const out=new Uint8Array(sky.length+ground.length)
 out.set(sky);out.set(ground,sky.length);return out
}
export async function decodeGroundContact(buffer){
 if(buffer.byteLength<20||buffer.byteLength>150000||typeof DecompressionStream!=='function')throw Error('Contact field bounds')
 const h=new DataView(buffer)
 if(h.getUint32(0)!==0x59474331||h.getUint16(4)!==GROUND_W||h.getUint16(6)!==GROUND_H||h.getUint32(8)!==GROUND_BYTES)throw Error('Contact header')
 const reader=new Blob([new Uint8Array(buffer,12)]).stream().pipeThrough(new DecompressionStream('deflate')).getReader()
 const result=new Uint8Array(GROUND_BYTES);let off=0
 try{
   for(;;){const {value,done}=await reader.read();if(done)break
     if(off+value.length>result.length){await reader.cancel();throw Error('Contact overflow')}
     result.set(value,off);off+=value.length
   }
 }finally{reader.releaseLock()}
 if(off!==result.length)throw Error('Contact size')
 return result
}
export async function loadGroundContact(){
 try{
  const r=await fetch(new URL('./materials/forest-ground-contact.ygc?v=20261224.1',import.meta.url))
  return r.ok?await decodeGroundContact(await r.arrayBuffer()):null
 }catch{return null}
}
export const groundContactGLSL=`
uniform float contactMix;
vec2 groundContact(vec3 p,float offset){
 float w=contactMix*smoothstep(212.,220.,p.z)*(1.-smoothstep(330.,339.8,p.z))*(1.-smoothstep(5.1,6.25,abs(offset)));
 if(w<.003)return vec2(1.,0.);
 vec2 uv=vec2((32.+offset*5.)/64.,(277.5+(p.z-210.)*4.)/798.);
 vec4 baked=texture(skyAccess,uv);
 return vec2(mix(1.,baked.r,w),w*baked.g*(1.-baked.r));
}
`
