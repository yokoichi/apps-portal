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
export const surfaceSourceSize=672
export const surfaceAtlasSize=low=>low?384:768
export const surfaceLodLevels=low=>1+Math.floor(Math.log2(surfaceAtlasSize(low)))
export const surfaceDetailNear=z=>z>=21
const DETAILS=['surface-hd.webp','relief-hd.webp']
export function loadMaterials(gl,low) {
  const target=gl.TEXTURE_2D_ARRAY
  function reserve(tile,layers=LAYERS){
    return SHEETS.map((_,i)=>{
      const texture=gl.createTexture()
      gl.activeTexture(gl.TEXTURE0+6+i);gl.bindTexture(target,texture)
      gl.texStorage3D(target,1+Math.floor(Math.log2(tile)),gl.RGBA8,tile,tile,layers)
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.REPEAT)
      gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.REPEAT)
      const aniso=gl.getExtension('EXT_texture_filter_anisotropic')
      if(aniso)gl.texParameterf(target,aniso.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(low?2:6,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
      return {tex:texture,usable:!!texture&&gl.getError()===gl.NO_ERROR}
    })
  }
  const initial=low?256:512
  let textures=reserve(initial)
  function mount(img,id,group,tile,from){
    if(!group[id].usable||gl.isContextLost()||img.naturalWidth!==from*3||img.naturalHeight!==from*2)return false
    const scaling=document.createElement('canvas')
    scaling.width=scaling.height=tile
    const ctx=scaling.getContext('2d',{willReadFrequently:true})
    if(!ctx)return false
    ctx.globalCompositeOperation='copy'
    gl.activeTexture(gl.TEXTURE0+6+id);gl.bindTexture(target,group[id].tex)
    for(let i=0;i<LAYERS;i++){
      ctx.drawImage(img,(i%3)*from,Math.floor(i/3)*from,from,from,0,0,tile,tile)
      const data=ctx.getImageData(0,0,tile,tile).data
      gl.texSubImage3D(target,0,0,0,i,tile,tile,1,gl.RGBA,gl.UNSIGNED_BYTE,data)
    }
    gl.generateMipmap(target)
    return !gl.isContextLost()&&gl.getError()===gl.NO_ERROR
  }
  let enhanced=null,barkSlot=false,graniteSlot=false,boardSlot=false
  function details(){
    if(!enhanced)enhanced=Promise.all([surfaces,...DETAILS.map(n=>image('./materials/'+n+(n==='relief-hd.webp'?'?v=2':'?v=1')))]).then(result=>{
      if(!result[0]||gl.isContextLost()||result.slice(1).some(img=>img.naturalWidth!==3*surfaceSourceSize||
          img.naturalHeight!==2*surfaceSourceSize))return false
      const tile=surfaceAtlasSize(low)
      let next=reserve(tile,LAYERS+4),ok=false,withBark=true,withGranite=true,withBoard=true
      try{ok=next.every((_,i)=>mount(result[i+1],i,next,tile,surfaceSourceSize))}
      catch{/* Fall back to the original enhanced size if a device is constrained. */}
      if(!ok){
        for(const entry of next)gl.deleteTexture(entry.tex)
        next=reserve(tile,LAYERS+3);withBoard=false
        try{ok=next.every((_,i)=>mount(result[i+1],i,next,tile,surfaceSourceSize))}
        catch{/* Optional tenth slice may be absent; preserve other material tiers. */}
      }
      if(!ok){
        for(const entry of next)gl.deleteTexture(entry.tex)
        next=reserve(tile,LAYERS+2);withGranite=false
        try{ok=next.every((_,i)=>mount(result[i+1],i,next,tile,surfaceSourceSize))}
        catch{/* Keep the earlier detail array if the optional ninth slice does not fit. */}
      }
      if(!ok){
        for(const entry of next)gl.deleteTexture(entry.tex)
        next=reserve(tile,LAYERS+1);withBark=false
        try{ok=next.every((_,i)=>mount(result[i+1],i,next,tile,surfaceSourceSize))}
        catch{/* Keep the original on any partially allocated or failed upgrade. */}
      }
      if(ok){
        barkSlot=withBark;graniteSlot=withGranite;boardSlot=withBoard
        for(const entry of textures)gl.deleteTexture(entry.tex)
        textures=next
      }else {
        for(let i=0;i<textures.length;i++){
          gl.activeTexture(gl.TEXTURE0+6+i);gl.bindTexture(target,textures[i].tex)
        }
        for(const entry of next)gl.deleteTexture(entry.tex)
      }
      return ok
    }).catch(()=>false)
    return enhanced
  }
  let humusTask=null
  function humus(){
    if(!humusTask)humusTask=Promise.all([details(),image('./materials/humus-original.webp?v=20261224.1')]).then(([ok,img])=>{
      if(!ok||gl.isContextLost()||img.naturalWidth!==768||img.naturalHeight!==384)return false
      const tile=surfaceAtlasSize(low),c=document.createElement('canvas')
      c.width=c.height=tile
      const ctx=c.getContext('2d',{willReadFrequently:true})
      if(!ctx)return false
      ctx.globalCompositeOperation='copy'
      for(let i=0;i<2;i++){
        ctx.drawImage(img,i*384,0,384,384,0,0,tile,tile)
        gl.activeTexture(gl.TEXTURE0+6+i);gl.bindTexture(target,textures[i].tex)
        gl.texSubImage3D(target,0,0,0,LAYERS,tile,tile,1,gl.RGBA,gl.UNSIGNED_BYTE,ctx.getImageData(0,0,tile,tile).data)
        gl.generateMipmap(target)
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)return false
      }
      return true
    }).catch(()=>false)
    return humusTask
  }
  let barkTask=null
  function bark(){
    if(!barkTask)barkTask=Promise.all([details(),image('./materials/cedar-bark-original.webp?v=20261224.3')]).then(([ok,img])=>{
      if(!ok||!barkSlot||gl.isContextLost()||img.naturalWidth!==768||img.naturalHeight!==384)return false
      const tile=surfaceAtlasSize(low),c=document.createElement('canvas')
      c.width=c.height=tile
      const ctx=c.getContext('2d',{willReadFrequently:true})
      if(!ctx)return false
      ctx.globalCompositeOperation='copy'
      for(let i=0;i<2;i++){
        ctx.drawImage(img,i*384,0,384,384,0,0,tile,tile)
        gl.activeTexture(gl.TEXTURE0+6+i);gl.bindTexture(target,textures[i].tex)
        gl.texSubImage3D(target,0,0,0,LAYERS+1,tile,tile,1,gl.RGBA,gl.UNSIGNED_BYTE,ctx.getImageData(0,0,tile,tile).data)
        gl.generateMipmap(target)
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)return false
      }
      return true
    }).catch(()=>false)
    return barkTask
  }
  let graniteTask=null
  function granite(){
    if(!graniteTask)graniteTask=Promise.all([details(),image('./materials/yakushima-granite-original.webp?v=20261224.2')]).then(([ok,img])=>{
      if(!ok||!graniteSlot||gl.isContextLost()||img.naturalWidth!==768||img.naturalHeight!==384)return false
      const tile=surfaceAtlasSize(low),c=document.createElement('canvas')
      c.width=c.height=tile
      const ctx=c.getContext('2d',{willReadFrequently:true})
      if(!ctx)return false
      ctx.globalCompositeOperation='copy'
      for(let i=0;i<2;i++){
        ctx.drawImage(img,i*384,0,384,384,0,0,tile,tile)
        gl.activeTexture(gl.TEXTURE0+6+i);gl.bindTexture(target,textures[i].tex)
        gl.texSubImage3D(target,0,0,0,LAYERS+2,tile,tile,1,gl.RGBA,gl.UNSIGNED_BYTE,ctx.getImageData(0,0,tile,tile).data)
        gl.generateMipmap(target)
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)return false
      }
      return true
    }).catch(()=>false)
    return graniteTask
  }
  let boardTask=null
  function board(){
    if(!boardTask)boardTask=Promise.all([details(),image('./materials/bridge-cedar-original.webp?v=20261224.1')]).then(([ok,img])=>{
      if(!ok||!boardSlot||gl.isContextLost()||img.naturalWidth!==768||img.naturalHeight!==384)return false
      const tile=surfaceAtlasSize(low),c=document.createElement('canvas')
      c.width=c.height=tile
      const ctx=c.getContext('2d',{willReadFrequently:true})
      if(!ctx)return false
      ctx.globalCompositeOperation='copy'
      for(let i=0;i<2;i++){
        ctx.drawImage(img,i*384,0,384,384,0,0,tile,tile)
        gl.activeTexture(gl.TEXTURE0+6+i);gl.bindTexture(target,textures[i].tex)
        gl.texSubImage3D(target,0,0,0,LAYERS+3,tile,tile,1,gl.RGBA,gl.UNSIGNED_BYTE,ctx.getImageData(0,0,tile,tile).data)
        gl.generateMipmap(target)
        if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)return false
      }
      return true
    }).catch(()=>false)
    return boardTask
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
  const surfaces=Promise.all(SHEETS.map((name,i)=>image('./materials/'+name)
    .then(img=>mount(img,i,textures,initial,ATLAS_TILE)))).then(v=>v.every(Boolean),()=>false)
  return {surfaces,probe,details,humus,bark,granite,board}
}
