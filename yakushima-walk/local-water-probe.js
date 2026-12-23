// These four original panoramas are renders of the actual scene from
// the water's surface, not photographs of an unrelated forest.
// Bound their approximation to the local river reach and use the
// original Poly Haven probe outside it, or if any load fails.
import {smooth} from './trail.js?v=7'
export const waterProbeSites=Object.freeze([
 {name:'hiryu',origin:[-2.835575,1.333534,37.333332],inner:3.8,outer:15.4,near:[18,52],parallax:5.3},
 {name:'bridge',origin:[2.154960,-2.466380,67.],inner:5.8,outer:21.0,near:[45,91],parallax:8.1},
 {name:'ford',origin:[-3.903986,6.338942,135.470200],inner:4.1,outer:13.5,near:[117,150],parallax:5.5},
 {name:'rill',origin:[6.206923,21.872179,270.107727],inner:1.9,outer:9.0,near:[249,287],parallax:3.5}
].map(Object.freeze))
export const waterProbeNear=z=>waterProbeSites.flatMap(({near},i)=>z>near[0]&&z<near[1]?[i]:[])
export const waterProbeWeight=(site,x,z)=>1-smooth(site.inner,site.outer,Math.hypot(x-site.origin[0],z-site.origin[2]))
export function localWaterProbes(gl){
 const T=gl.TEXTURE_2D_ARRAY,unit=13,tex=gl.createTexture(),W=512,H=256,D=waterProbeSites.length
 let allocated=false,mask=[0,0,0,0],jobs=new Map()
 const bind=()=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(T,tex)}
 bind()
 gl.texImage3D(T,0,gl.RGBA8,1,1,D,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(D*4))
 gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.REPEAT)
 gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 const ready=i=>{
  if(jobs.has(i))return jobs.get(i)
  const job=new Promise(resolve=>{
   const img=new Image()
   img.onerror=()=>resolve(null)
   img.onload=()=>resolve(img.naturalWidth===W&&img.naturalHeight===H?img:null)
   img.src=new URL('./materials/water-probe-'+waterProbeSites[i].name+'.webp?v=20261224.1',import.meta.url)
  }).then(img=>{
   if(!img||gl.isContextLost())return false
   bind()
   if(!allocated){
    gl.texImage3D(T,0,gl.RGBA8,W,H,D,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    if(gl.getError()!==gl.NO_ERROR)return false
    allocated=true
   }
   gl.texSubImage3D(T,0,0,0,i,W,H,1,gl.RGBA,gl.UNSIGNED_BYTE,img)
   if(gl.getError()!==gl.NO_ERROR)return false
   gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   gl.generateMipmap(T)
   if(gl.getError()!==gl.NO_ERROR)return false
   mask[i]=performance.now();return true
  }).catch(()=>false)
  jobs.set(i,job);return job
 }
 return {prepare:z=>waterProbeNear(z).forEach(ready),ready:z=>Promise.all(waterProbeNear(z).map(ready)),bind,
   weights:(still=false)=>mask.map(t=>Number.isFinite(t)&&t>0?(still?1:smooth(0,680,performance.now()-t)):0)}
}
const glVec=a=>'vec'+a.length+'('+a.map(x=>Number.isInteger(x)?x+'.0':String(x)).join(',')+')'
export const localWaterProbeGLSL=`
uniform highp sampler2DArray localWaterProbe;
uniform vec4 localWaterMix;
vec3 localReflection(vec3 p,vec3 ray,float lod,vec3 fallback){
 if(ray.y<.006)return fallback;
 float sum=0.;
 vec3 reflected=vec3(0.);
 ${waterProbeSites.map(({origin,inner,outer,parallax},i)=>`
 if(localWaterMix[${i}]>.006){
  vec3 centre=${glVec(origin)};
  float w=localWaterMix[${i}]*(1.-smoothstep(${inner.toFixed(3)},${outer.toFixed(3)},length(p.xz-centre.xz)));
  if(w>.008){
   // Modest position correction; no invented underwater surface, and
   // fade the cube's direction if the point leaves its sampled bank.
   vec3 direction=normalize(mix(ray,normalize(p+ray*${parallax.toFixed(2)}-centre),.53*w));
   vec2 uv=vec2(atan(direction.x,direction.z)/6.2831853+.5,acos(clamp(direction.y,-1.,1.))/3.14159265);
   vec3 pixel=textureLod(localWaterProbe,vec3(uv,${i}.0),lod+.25).rgb;
   reflected+=w*pixel*pixel;
   sum+=w;
  }
 }`).join('\n')}
 return sum>.003?mix(fallback,reflected/sum,clamp(sum*.86,0.,.90)):fallback;
}
`
