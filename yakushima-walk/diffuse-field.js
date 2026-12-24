// Baked relative sky and bounce from the actual forest geometry. Fields
// use model coordinates, deliberately independent of time and camera.
export const SKY_W=64,SKY_H=277,SKY_BYTES=SKY_W*SKY_H*4
export const diffuseNear=z=>z>19&&z<535
export const diffuseUV=(x,z)=>[(.5+(SKY_W-1)*(x+26)/52)/SKY_W,(.5+.5*z)/SKY_H]
export async function decodeDiffuse(buffer){
  if(buffer.byteLength<21||buffer.byteLength>115000||typeof DecompressionStream!=='function')throw Error('Diffuse field bounds')
  const h=new DataView(buffer)
  if(h.getUint32(0)!==0x59494c31||h.getUint16(4,true)!==SKY_W||
    h.getUint16(6,true)!==SKY_H||h.getUint32(8,true)!==SKY_BYTES)throw Error('Diffuse field header')
  const io=new Blob([new Uint8Array(buffer,12)]).stream().pipeThrough(new DecompressionStream('deflate'))
  const rd=io.getReader(),result=new Uint8Array(SKY_BYTES)
  let off=0
  try{
    while(true){
      const {value,done}=await rd.read()
      if(done)break
      if(off+value.byteLength>result.length){
        await rd.cancel()
        throw Error('Diffuse field overflow')
      }
      result.set(value,off)
      off+=value.byteLength
    }
  }finally{rd.releaseLock()}
  if(off!==result.length)throw Error('Diffuse field length')
  return result
}
export async function loadDiffuse(){
  try{
    if(typeof DecompressionStream!=='function')return null
    const r=await fetch(new URL('./materials/forest-irradiance.yil?v=20261224.2',import.meta.url))
    return r.ok?await decodeDiffuse(await r.arrayBuffer()):null
  }catch{return null}
}
export const diffuseGLSL=`
uniform sampler2D skyAccess;
uniform float diffuseMix;
vec3 diffuseField(vec3 p,vec3 N,float age){
  vec2 st=vec2(clamp((.5+63.*(p.x+26.)/52.)/64.,.006,.994),clamp((.5+.5*p.z)/277.,.006,.994)*277./float(textureSize(skyAccess,0).y));
  vec4 shade=texture(skyAccess,st);
  float upper=mix(shade.r,shade.g,age);
  float west=(shade.a-.5)*(N.x*.20+.09);
  float view=sqrt(clamp(upper+west,0.,1.));
  vec3 warmth=mix(vec3(1.05,1.035,.93),vec3(.78,1.03,.93),shade.b);
  vec3 fill=warmth*(.66+.54*view);
  return mix(vec3(1.),fill,diffuseMix);
}
`;
