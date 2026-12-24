import {SKY_W,SKY_H,SKY_BYTES} from './diffuse-field.js?v=20261218.3'
export const GROUND_W=64,GROUND_H=1309,GROUND_Z=12,GROUND_STEP=.25,GROUND_DX=.20
const GROUND_BYTES=GROUND_W*GROUND_H*4
// A half-metre field follows the full walk, retaining quarter-metre
// samples through the moss forest. No request at the opening screen.
export const groundContactNear=z=>z>5&&z<541
export const groundContactRow=z=>z<210?(z-12)*2:z<340?396+(z-210)*4:916+(z-340)*2
export const groundContactUV=(d,z)=>[(.5+(GROUND_W-1)/2+d/GROUND_DX)/GROUND_W,(SKY_H+.5+groundContactRow(z))/(SKY_H+GROUND_H)]
export function combineGroundContact(sky,ground){
 if(sky.length!==SKY_BYTES||ground.length!==GROUND_BYTES)throw Error('Contact atlas size')
 const out=new Uint8Array(sky.length+ground.length)
 out.set(sky);out.set(ground,sky.length);return out
}
export async function decodeGroundContact(buffer){
 if(buffer.byteLength<20||buffer.byteLength>390000||typeof DecompressionStream!=='function')throw Error('Contact field bounds')
 const h=new DataView(buffer)
 if(h.getUint32(0)!==0x59474332||h.getUint16(4)!==GROUND_W||h.getUint16(6)!==GROUND_H||h.getUint32(8)!==GROUND_BYTES)throw Error('Contact header')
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
  const r=await fetch(new URL('./materials/forest-ground-contact.ygc?v=20261224.5',import.meta.url))
  return r.ok?await decodeGroundContact(await r.arrayBuffer()):null
 }catch{return null}
}
export const groundContactGLSL=`
uniform float contactMix;
vec2 groundContact(vec3 p,float offset){
 float w=contactMix*smoothstep(12.,20.,p.z)*(1.-smoothstep(529.,536.,p.z))*(1.-smoothstep(5.1,6.25,abs(offset)));
 if(w<.003)return vec2(1.,0.);
 float row=p.z<210.?(p.z-12.)*2.:p.z<340.?396.+(p.z-210.)*4.:916.+(p.z-340.)*2.;
 vec2 uv=vec2((32.+offset*5.)/64.,(277.5+row)/float(textureSize(skyAccess,0).y));
 vec4 baked=texture(skyAccess,uv);
 return vec2(mix(1.,baked.r,w),w*baked.g*(1.-baked.r));
}
// Same broad datum as the offline quantizer; the decoded height is
// the sampled actual ground, not this analytic approximation.
float contactDatum(float z){
 return z<425.?z*.084:z<479.?36.+(z-425.)*.115:z<516.?42.2+(z-479.)*.54:62.18+(z-516.)*.233;
}
vec2 objectContact(vec3 p,float offset,float dist){
  float w=contactMix*smoothstep(12.,20.,p.z)*(1.-smoothstep(529.,536.,p.z))
    *(1.-smoothstep(5.1,6.25,abs(offset)))*(1.-smoothstep(12.,24.,dist));
  if(w<.003)return vec2(1.,0.);
  float row=p.z<210.?(p.z-12.)*2.:p.z<340.?396.+(p.z-210.)*4.:916.+(p.z-340.)*2.;
  vec2 uv=vec2((32.+offset*5.)/64.,(277.5+row)/float(textureSize(skyAccess,0).y));
  vec4 baked=texture(skyAccess,uv);
  float available=smoothstep(.006,.026,baked.b)*(1.-smoothstep(.974,.994,baked.b));
  float height=contactDatum(p.z)+18.*baked.b-9.;
  float reach=1.-smoothstep(.12,.92,p.y-height);
  w*=reach*available;
  return vec2(mix(1.,baked.r,w),w*baked.g*(1.-baked.r));
}
// Elevation-based finish on low shoulders of actual ground-bound
// rocks. Missing height data disables it rather than staining air.
float groundSkirt(vec3 p,float offset){
  if(contactMix<.003||abs(offset)>3.)return 0.;
  float row=p.z<210.?(p.z-12.)*2.:p.z<340.?396.+(p.z-210.)*4.:916.+(p.z-340.)*2.;
  vec2 st=vec2((32.+offset*5.)/64.,(277.5+row)/float(textureSize(skyAccess,0).y));
  float code=texture(skyAccess,st).b;
  float known=smoothstep(.006,.026,code)*(1.-smoothstep(.974,.994,code));
  float h=p.y-(contactDatum(p.z)+18.*code-9.);
  return contactMix*known*(1.-smoothstep(.26,.66,h));
}
float contactMoisture(vec3 p,float offset,float dist){
  float w=contactMix*(1.-smoothstep(1.10,1.42,abs(offset)))*(1.-smoothstep(16.,29.,dist));
  if(w<.003||p.z<145.||p.z>411.)return 0.;
  float row=p.z<210.?(p.z-12.)*2.:p.z<340.?396.+(p.z-210.)*4.:916.+(p.z-340.)*2.;
  vec2 uv=vec2((32.+offset*5.)/64.,(277.5+row)/float(textureSize(skyAccess,0).y));
  return (1.-texture(skyAccess,uv).a)*w;
}
`
