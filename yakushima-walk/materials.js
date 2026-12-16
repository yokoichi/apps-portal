// A small locally hosted 3x2 tile sheet for each of color and relief.
// Native texture-array slices preserve wrap and mip continuity per material.
const ATLAS_TILE=448
const LAYERS=6
const SHEETS=['base.webp','relief.webp']
function image(url){
  return new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=new URL(url,import.meta.url).href
  })
}
export function loadMaterials(gl,low) {
  const target=gl.TEXTURE_2D_ARRAY,tile=low?256:512,levels=1+Math.log2(tile)
  const textures=SHEETS.map((_,i)=>{
    const tex=gl.createTexture()
    gl.activeTexture(gl.TEXTURE0+6+i);gl.bindTexture(target,tex)
    gl.texStorage3D(target,levels,gl.RGBA8,tile,tile,LAYERS)
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.REPEAT)
    gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.REPEAT)
    const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic')
    if(anisotropy)gl.texParameterf(target,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
      Math.min(low?2:4,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    return {tex,usable:!!tex&&gl.getError()===gl.NO_ERROR}
  })
  async function mount(name,id){
    if(!textures[id].usable)return false
    const img=await image('./materials/'+name)
    if(gl.isContextLost()||img.naturalWidth!==ATLAS_TILE*3||img.naturalHeight!==ATLAS_TILE*2)return false
    const scaling=document.createElement('canvas')
    scaling.width=scaling.height=tile
    const ctx=scaling.getContext('2d',{willReadFrequently:true})
    if(!ctx)return false
    gl.activeTexture(gl.TEXTURE0+6+id);gl.bindTexture(target,textures[id].tex)
    for(let i=0;i<LAYERS;i++){
      ctx.drawImage(img,(i%3)*ATLAS_TILE,Math.floor(i/3)*ATLAS_TILE,ATLAS_TILE,ATLAS_TILE,0,0,tile,tile)
      const data=ctx.getImageData(0,0,tile,tile).data
      gl.texSubImage3D(target,0,0,0,i,tile,tile,1,gl.RGBA,gl.UNSIGNED_BYTE,data)
    }
    gl.generateMipmap(target)
    return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR
  }
  const lighting=gl.createTexture()
  const target2=gl.TEXTURE_2D
  gl.activeTexture(gl.TEXTURE8);gl.bindTexture(target2,lighting)
  gl.texImage2D(target2,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]))
  gl.texParameteri(target2,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(target2,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  const lightingUsable=!!lighting&&gl.getError()===gl.NO_ERROR
  const probe=lightingUsable?image('./materials/forest-probe.webp').then(img=>{
    if(gl.isContextLost()||img.naturalWidth!==256||img.naturalHeight!==128)return false
    gl.activeTexture(gl.TEXTURE8);gl.bindTexture(target2,lighting)
    gl.texImage2D(target2,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
    gl.texParameteri(target2,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.generateMipmap(target2)
    return gl.getError()===gl.NO_ERROR
  }).catch(()=>false):Promise.resolve(false)
  const surfaces=Promise.all(SHEETS.map(mount)).then(v=>v.every(Boolean),()=>false)
  return {surfaces,probe}
}
