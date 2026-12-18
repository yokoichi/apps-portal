// Original, scene-scale current atlas. Texel components are signed x/z
// velocity (encoded around 128), square-root depth and entrained air.
export const WIDTH=208,HEIGHT=641,BYTE_LENGTH=WIDTH*HEIGHT*4,MAX_SPEED=2.60
export const CURRENT_TILES=Object.freeze([
  {name:'creek', row:1, width:176,height:343,bounds:[-18,-14,18.6,124.5]},
  {name:'ford', row:346,width:208,height:144,bounds:[-27.0,122,21.0,148.6]},
  {name:'falls',row:492,width:152,height:148,bounds:[-15,31,4.7,51.7]}
].map(t=>Object.freeze({...t,bounds:Object.freeze(t.bounds)})))

export function tilePixel(tile,x,z){
  const [a,b,c,d]=tile.bounds
  if(x<a||x>c||z<b||z>d)return null
  return [ .5+(tile.width-1)*(x-a)/(c-a), tile.row+.5+(tile.height-1)*(z-b)/(d-b) ]
}

export async function decodeCurrent(input){
  if(!(input instanceof ArrayBuffer)||input.byteLength<21||input.byteLength>270000)
    throw Error('YWF1 bounds')
  const header=new DataView(input,0,12)
  if(header.getUint32(0)!==0x59574631||header.getUint16(4,true)!==WIDTH||
    header.getUint16(6,true)!==HEIGHT||header.getUint32(8,true)!==BYTE_LENGTH)
    throw Error('YWF1 signature')
  const out=new Uint8Array(BYTE_LENGTH)
  const stream=new Blob([new Uint8Array(input,12)]).stream().pipeThrough(new DecompressionStream('deflate'))
  const reader=stream.getReader()
  let size=0
  try{
    while(true){
      const {value,done}=await reader.read()
      if(done)break
      if(size+value.byteLength>out.length){
        await reader.cancel()
        throw Error('YWF1 oversized body')
      }
      out.set(value,size)
      size+=value.byteLength
    }
  }finally{reader.releaseLock()}
  if(size!==out.length)throw Error('YWF1 truncated body')
  return out
}

export async function loadCurrent(){
  if(typeof DecompressionStream!=='function')return null
  try{
    const response=await fetch(new URL('./materials/river-current.ywf?v=20261218.3',import.meta.url))
    if(response.ok)return await decodeCurrent(await response.arrayBuffer())
  }catch{/* The original procedural water remains playable offline. */}
  return null
}

const float=n=>(n.toFixed(4).replace(/0+$/,'').replace(/\.$/,'.0'))
const list=items=>items.map(float).join(',')
const shapes=CURRENT_TILES.map((t,i)=>
  `if(region==${i}){ domain=vec4(${list(t.bounds)}); rect=vec4(0.5,${float(t.row+.5)},${float(t.width-1)},${float(t.height-1)}); }`
).join('\n  ')
export const currentGLSL=`
uniform sampler2D motionMap;
uniform float motionMix;
vec4 currentAt(vec2 p,int region){
  vec4 domain=vec4(0.),rect=vec4(0.);
  ${shapes}
  vec2 q=(p-domain.xy)/(domain.zw-domain.xy);
  if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return vec4(0.);
  vec4 cell=texture(motionMap,(rect.xy+rect.zw*q)/vec2(${float(WIDTH)},${float(HEIGHT)}));
  return vec4((cell.rg*255.-128.)*(${float(MAX_SPEED)}/127.),cell.b*cell.b*2.8,cell.a);
}
`
