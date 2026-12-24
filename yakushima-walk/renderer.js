import {wetGraniteNear} from './waterfall-mineral.js?v=20261224.1'
import {bridgeGroveSites,bridgeGroveNear,loadBridgeGrove} from './bridge-grove.js?v=20261224.1'
import {localGraniteNear} from './local-granite-forest.js?v=20261224.1'
import {decodeEntryFarSeed} from './entry-far-seed.js?v=20261224.1'
import {localWaterProbes} from './local-water-probe.js?v=20261224.1'
import {farPreviewRange,farPreviewMesh} from './ravine-far-preview.js?v=20261224.1'
import {GROUND_H,groundContactNear,loadGroundContact,combineGroundContact} from './ground-contact.js?v=20261224.2'
import {barkDetailNear} from './bark-detail.js?v=20261224.1'
import {loadYoungFern,placeYoungFern,youngFernNear,youngFernSites} from './young-fern.js?v=20261224.1'
import {shadowCutVisible} from './shadow-cut-bounds.js?v=20261224.1'
import {humusDetailNear} from './humus-detail.js?v=20261224.1'
import {paintBakedBroadleaf} from './broadleaf-baked-stamp.js?v=20261224.1'
import {paintFernFrond} from './fern-spray.js?v=20261224.1'
import {addPathLeafDrift} from './path-leaf-drift.js?v=20261224.4'
import {paintBroadleafCrown} from './broadleaf-crown.js?v=20261224.1'
import {paintBakedSugi} from './sugi-baked-stamp.js?v=20261224.1'
import {paintCedarNeedles} from './cedar-needles.js?v=20261220.1'
import {paintTreeSpray} from './tree-silhouettes.js?v=20261220.1'
import {loadSnag,snagNear,snagSites,placeSnag} from './taikoiwa-snag.js?v=20261219.3'
import {ravineBoughSites,ravineBoughNear,loadRavineBough,placeRavineBough} from './ravine-bough.js?v=20261219.3'
import {partitionRelief,visibleRelief} from './relief-clip.js?v=20261219.2'
import {readyRidge,fallbackRidge,ridgePrep} from './ridge-reveal.js?v=20261219.2'
import {windTreeSites,windTreeNear,loadWindTree,placeWindTree} from './wind-tree.js?v=20261219.2'
import {loadWetFern,placeWetFern,wetFernNear,wetFernSites} from './wet-fern.js?v=20261219.2'
import {cameraRise,focalFor} from './field-lens.js?v=20261219.2'
import {fullSampleSurface,photoSurface} from './display-budget.js?v=20261219.2'
import {buildRouteTile,preloadNext} from './route-mesh.js?v=20261224.4'
import {airRoomAt,packAir,airVertex,airFragment} from './forest-air.js?v=20261218.3'
import {canopyBankSites,canopyBankNear,loadCanopyBank,placeCanopyBank} from './canopy-bank.js?v=20261219.1'
import {himesharaSites,himesharaNear,loadHimeshara,placeHimeshara} from './himeshara.js?v=20261218.3'
import {loadNamedTrees,namedTreesNear,namedTreesChunk} from './named-trees.js?v=20261218.3'
import {creekWoodSites,creekWoodNear,loadCreekWood,placeCreekWood} from './creek-wood.js?v=20261219.2'
import {ikoiwaSites,ikoiwaNear,loadIkoiwa,placeIkoiwa} from './ikoiwa.js?v=20261219.2'
import {meshBounds,visibleBounds,indexedBounds} from './mesh-bounds.js?v=20261218.3'
import {SKY_W,SKY_H,diffuseNear,loadDiffuse} from './diffuse-field.js?v=20261218.3'
import {loadYakusugi,yakusugiNear,yakusugiChunk} from './yakusugi-history.js?v=20261224.2'
import {mossBoughSites,mossBoughNear,loadMossBoughs,placeMossBough} from './moss-bough.js?v=20261220.1'
import {evergreenSites,evergreenNear,loadEvergreen,placeEvergreen} from './evergreen.js?v=20261218.3'
import {rockSites,rockNear,loadSculptedRocks,placeSculptedRock} from './sculpted-rock.js?v=20261218.3'
import {alphaMipmaps} from './leaf-alpha.js?v=20261220.1'
import {MOSS_RES,mossBakeNear} from './moss-bake.js?v=20261224.2'
import {sprayFragment,sprayVertex,cascadeSprayWithVapour,nearCascadeSpray} from './fall-spray.js?v=20261224.4'
import {LAND_SIZE,valleyLandNear} from './valley-land.js?v=20261218.3'
import {addDuff} from './forest-duff.js?v=20261224.4'
import {livingSites,livingNear,loadLivingWood,placeLivingWood} from './living-wood.js?v=20261219.1'
import {loadMidstory,midstoryNear,sites as midstorySites,placeMidstory} from './midstory.js?v=20261219.1'
import {loadUnderstory,understoryNear,understorySites,placeUnderstory} from './understory.js?v=20261218.3'
import {bedDeadwood,deadwoodNear,deadwoodSites,loadDeadwood} from './deadwood.js?v=20261221.2'
import {canopyVisible} from './forest-sides.js?v=20261224.4'
import {path,floor,heading,mix,band,smooth} from './trail.js?v=7'
import {random,SPAN,STRIDE,landscape,closeDetail,detailWindow,DETAIL_SPAN,packLayers,groundY} from './world.js?v=20261224.4'
import {skyVertex,skyFragment,vertex,depthFragment,opaquePreFragment,fragment,waterFragment,finishFragment,forestVolumeFragment} from './shaders.js?v=20261221.2'
import {loadMaterials,surfaceDetailNear} from './materials.js?v=20261218.3'
import {mossMicroTile} from './micro-material.js?v=8'
import {HERO_Z,heroNear,loadHero} from './hero-assets.js?v=9'
import {floraNear,loadFlora,packFloraTile,FLORA_SPAN,bedding} from './flora-fit.js?v=1'
import {WIDTH as CURRENT_W,HEIGHT as CURRENT_H,loadCurrent} from './flow-grid.js?v=20261218.3'

function program(gl,vert,frag) {
  const p=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader))
    gl.attachShader(p,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p))
  const u={}
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
    const name=gl.getActiveUniform(p,i).name
    u[name]=gl.getUniformLocation(p,name)
  }
  return {p,u}
}

// Optional programs enqueue before their locations, without synchronous
// compile-status waits on the walking frame when the driver can parallelize.
function deferredProgram(gl,extension,vert,frag){
  let queued=false,temp=null,value=null,done=false
  function start(){
    if(queued||done||gl.isContextLost())return
    queued=true
    if(!extension){
      try{value=program(gl,vert,frag)}catch{/* optional */}
      done=true
      return
    }
    temp=gl.createProgram()
    if(!temp){done=true;return}
    for(const [type,source] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const shader=gl.createShader(type)
      if(!shader){gl.deleteProgram(temp);temp=null;done=true;return}
      gl.shaderSource(shader,source)
      gl.compileShader(shader)
      gl.attachShader(temp,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(temp)
  }
  function get(){
    if(!queued&&!done)start()
    if(done)return value
    if(!temp||!gl.getProgramParameter(temp,extension.COMPLETION_STATUS_KHR))return null
    done=true
    if(!gl.getProgramParameter(temp,gl.LINK_STATUS)){gl.deleteProgram(temp);temp=null;return null}
    const u={}
    for(let i=0;i<gl.getProgramParameter(temp,gl.ACTIVE_UNIFORMS);i++){
      const key=gl.getActiveUniform(temp,i).name
      u[key]=gl.getUniformLocation(temp,key)
    }
    value={p:temp,u};temp=null
    return value
  }
  return {start,get}
}

function texels(n) {
  // Seamless, octave-blended noise. All channels share a 1x1 tile.
  const rgba=new Uint8Array(n*n*4),R=random(93931)
  const sum=new Float32Array(n*n)
  for(let cells=8;cells<=n;cells*=2){
    const LUT=Float32Array.from({length:cells*cells},()=>R()-.5)
    const mask=cells-1,weight=.96/(cells/8)**.53
    for(let j=0;j<n;j++){
      const y=j*cells/n,i=Math.floor(y),a=i*cells,b=((i+1)&mask)*cells
      const t=smooth(0,1,y-i)
      for(let x=0;x<n;x++){
        const q=x*cells/n,l=Math.floor(q),r=(l+1)&mask
        const k=j*n+x,f=smooth(0,1,q-l)
        const value=mix(mix(LUT[a+l],LUT[a+r],f),mix(LUT[b+l],LUT[b+r],f),t)
        sum[k]+=value*weight
        if(cells===128)rgba[k*4+2]=(value+.5)*255
      }
    }
  }
  for(let i=0;i<n*n;i++){
    rgba[i*4]=Math.min(255,Math.max(0,127+sum[i]*133))
    rgba[i*4+1]=255*R();rgba[i*4+3]=255
  }
  return rgba
}
function plants() {
  const c=document.createElement('canvas')
  c.width=1024;c.height=1024
  const ctx=c.getContext('2d'),R=random(304)
  ctx.fillStyle=ctx.strokeStyle='white'
  ctx.lineCap='round'
  function stroke(x,y,a,b,w) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.stroke()
  }
  function petal(x,y,a,b,w) {
    const dx=a-x,dy=b-y
    ctx.beginPath();ctx.moveTo(x,y)
    ctx.quadraticCurveTo(x+dx*.54-w*dy,y+dy*.54+w*dx,a,b)
    ctx.quadraticCurveTo(x+dx*.38+w*dy,y+dy*.38-w*dx,x,y)
    ctx.fill()
  }
  // Fewer, shaped pinnae replace the repeated net-like old stamp.
  paintFernFrond(ctx,304)
  for(let i=0;i<50;i++)R()
  ctx.save();ctx.translate(512,0)
  try{paintBakedSugi(ctx)}catch{paintCedarNeedles(ctx,73819,.79)}
  ctx.restore()
  // Broadleaf understory cutout. Give branches individual paired leaves
  // instead of a nearly solid fern slab with pinholes between the lobes.
  // The other species retain their prior seeded draws.
  for(let i=0;i<12*29;i++)R()
  const shrub=random(17411)
  ctx.save();ctx.translate(6,518);ctx.scale(500/512,500/512)
  stroke(255,0,254,485,5.3)
  const limb=(x,y,dx,dy,t)=>[x+dx*t,y+dy*(.42*t+.58*t*t)]
  for(let j=0;j<9;j++){
    const y=27+41.9*j+(shrub()-.5)*13,s=j%2?1:-1
    const dx=s*(126+107*shrub())*(.76+.24*Math.sin((j+.2)*Math.PI/9.4))
    const dy=39+shrub()*49
    const end=limb(255,y,dx,dy,1.)
    ctx.beginPath();ctx.moveTo(255,y)
    ctx.quadraticCurveTo(255+dx*.50,y+dy*.29,...end)
    ctx.lineWidth=4.5-.24*j;ctx.stroke()
    for(let i=0;i<7;i++){
      const t=(i+.68)/7.55,[x,y0]=limb(255,y,dx,dy,t)
      const side=i%2?-1:1
      const L=(42+29*shrub())*(.67+.36*Math.sin(t*Math.PI))
      const bend=.43+shrub()*.60
      const u=x+s*L*.143,v=y0+side*L*.255
      stroke(x,y0,u,v,2.1)
      petal(u,v,Math.max(9,Math.min(501,u+s*L*bend)),Math.max(8,Math.min(505,v+side*L*(.78-bend*.36))),
        .21+shrub()*.077)
    }
    petal(end[0],end[1],Math.max(8,Math.min(501,end[0]+s*31)),Math.min(503,end[1]+24),.31)
  }
  petal(254,435,251,505,.25)
  ctx.restore()
  ctx.save();ctx.translate(512,512)
  try{paintBakedBroadleaf(ctx)}catch{paintTreeSpray(ctx,48317,.68)}
  ctx.restore()
  return c
}

function crownPattern(){
  const c=document.createElement('canvas')
  c.width=c.height=256
  const g=c.getContext('2d')
  g.fillStyle=g.strokeStyle='#fff'
  g.lineCap='round'
  paintBroadleafCrown(g,798152,1)
  return c
}

export function createRenderer(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
  if(!gl)throw Error('WebGL 2')
  const sky=program(gl,skyVertex,skyFragment)
  const terrain=program(gl,vertex(),fragment)
  const depth=program(gl,vertex(true),depthFragment)
  const finish=program(gl,skyVertex,finishFragment)
  let optics=null,spray=null,drops=null,coatTier=null,warmStep=false
  const parallelShaders=gl.getExtension('KHR_parallel_shader_compile')
  const opaquePrePipeline=deferredProgram(gl,parallelShaders,vertex(),opaquePreFragment)
  let opaquePre=null,opaquePreQueued=false

  const volumePipeline=deferredProgram(gl,parallelShaders,skyVertex,forestVolumeFragment)
  const airPipeline=deferredProgram(gl,parallelShaders,airVertex,airFragment)
  const sprayPipeline=deferredProgram(gl,parallelShaders,sprayVertex,sprayFragment)
  try{optics=program(gl,vertex(),waterFragment)}catch{/* Keep the original transparent-water pass. */}
  const phone=matchMedia('(pointer: coarse)').matches||innerWidth<700
  const edge=phone?1024:2048
  const maxArea=phone?960000:1980000
  const textureLimit=gl.getParameter(gl.MAX_TEXTURE_SIZE)
  let developed=Infinity,lit=Infinity,surfaceDetailed=Infinity,detailJob=null,humusAt=Infinity,humusJob=null,barkAt=Infinity,barkJob=null,graniteAt=Infinity,graniteJob=null
  const loaded=loadMaterials(gl,phone)
  const localProbes=localWaterProbes(gl)
  const surfaces=loaded.surfaces.then(ok=>{
    if(ok)developed=performance.now()
    return ok
  })
  const env=loaded.probe.then(ok=>{
    if(ok)lit=performance.now()
    return ok
  })
  const T=gl.TEXTURE_2D
  const texture=unit=>{
    gl.activeTexture(gl.TEXTURE0+unit)
    const t=gl.createTexture()
    gl.bindTexture(T,t)
    return t
  }
  const motion=texture(15)
  const clockGL=()=>performance.now()
  let riverAt=Infinity
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texImage2D(T,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,0,0]))
  const currentReady=optics?loadCurrent().then(data=>{
    if(!data||gl.isContextLost())return false
    gl.activeTexture(gl.TEXTURE0+15);gl.bindTexture(T,motion)
    gl.texImage2D(T,0,gl.RGBA,CURRENT_W,CURRENT_H,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
    if(gl.getError()!==gl.NO_ERROR)return false
    riverAt=clockGL()
    return true
  }).catch(()=>false):Promise.resolve(false)
  const ready=Promise.all([surfaces,env,currentReady]).then(args=>args.every(Boolean))
  texture(0)
  gl.texImage2D(T,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,texels(512))
  gl.generateMipmap(T)
  let mossMap=texture(11),mossJob=null,mossAt=Infinity
  const mossSize=128
  gl.texImage2D(T,0,gl.RGBA,mossSize,mossSize,0,gl.RGBA,gl.UNSIGNED_BYTE,mossMicroTile(mossSize))
  gl.generateMipmap(T)
  function uploadFoliage(unit,canvas,grid,optics=unit===1){
    const tex=texture(unit)
    try{
      const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
      const levels=alphaMipmaps(pixels,canvas.width,grid,optics)
      for(const [level,{size,data}] of levels.entries())
        gl.texImage2D(T,level,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
      if(gl.getError()!==gl.NO_ERROR)throw Error('Canopy mips')
    }catch{
      gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas)
      gl.generateMipmap(T)
    }
    gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    return tex
  }
  uploadFoliage(1,plants(),2)
  const oldCrown=crownPattern()
  let crownMask=uploadFoliage(12,oldCrown,1),denseCrownTask=null
  function denseCrownReady(){
    if(!denseCrownTask)denseCrownTask=Promise.all(
      ['ravine-crown-cluster.webp?v=20261224.1','ravine-needle-cluster.webp?v=20261224.1'].map(name=>new Promise(resolve=>{
        const img=new Image();img.onerror=()=>resolve(null)
        img.onload=()=>resolve(img.naturalWidth===256&&img.naturalHeight===256?img:null)
        img.src=new URL('./flora/'+name,import.meta.url)
      }))
    ).then(([broad,needle])=>{
      if(!broad||!needle||gl.isContextLost()||textureLimit<512)return false
      const c=document.createElement('canvas');c.width=c.height=512
      const g=c.getContext('2d')
      g.drawImage(oldCrown,0,0);g.drawImage(broad,256,0);g.drawImage(needle,0,256);g.drawImage(needle,256,256)
      const next=uploadFoliage(12,c,2,true)
      if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(next);gl.activeTexture(gl.TEXTURE12);gl.bindTexture(T,crownMask);return false}
      const previous=crownMask;crownMask=next;gl.deleteTexture(previous)
      return true
    }).catch(()=>false)
    return denseCrownTask
  }
  texture(3)
  const sign=document.createElement('canvas');sign.width=512;sign.height=1024
  const s=sign.getContext('2d')
  s.fillStyle='white';s.textAlign='center';s.textBaseline='middle'
  s.font='600 76px serif'
  s.fillText('太 鼓 岩 →',256,66);s.fillText('← 白谷小屋',256,194)
  s.font='600 68px serif'
  s.fillText('白谷小屋',256,322)
  s.font='600 67px serif'
  s.fillText('辻 峠',256,434)
  s.font='600 22px sans-serif'
  s.fillText('TSUJI PASS',256,474)
  s.font='600 68px serif'
  s.font='600 64px serif'
  s.fillText('武家杉・公家杉',256,578)
  s.fillText('かみなりおんじ',256,706)
  s.save()
  s.textAlign='left';s.font='bold 30px sans-serif'
  s.fillText('太鼓岩への散策案内',22,796)
  s.font='20px sans-serif'
  s.fillText('山道は譲り合いながら',23,842)
  s.fillText('足元に気をつけて',23,871)
  s.fillText('現地の標識に従ってください',23,900)
  s.lineWidth=5;s.lineJoin='round';s.strokeStyle='white'
  s.beginPath();s.moveTo(359,995);s.bezierCurveTo(327,961,361,940,357,916)
  s.bezierCurveTo(351,874,403,858,413,826)
  s.bezierCurveTo(463,839,469,884,431,908)
  s.bezierCurveTo(408,925,419,961,359,995);s.stroke()
  s.beginPath();s.moveTo(358,914);s.lineTo(349,929);s.lineTo(368,928);s.stroke()
  s.beginPath();s.moveTo(433,904);s.lineTo(450,901);s.lineTo(445,884);s.stroke()
  s.font='bold 18px sans-serif';s.fillText('太鼓岩',386,814);s.fillText('辻峠',329,1009)
  s.font='15px sans-serif';s.fillText('散策イメージ',24,1009)
  s.restore()
  gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sign)
  gl.generateMipmap(T)
  const shadow=texture(2)
  gl.texImage2D(T,0,gl.DEPTH_COMPONENT24,edge,edge,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
  gl.texParameteri(T,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL)
  const target=gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,target)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,T,shadow,0)
  gl.drawBuffers([gl.NONE])
  gl.readBuffer(gl.NONE)
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Depth texture')
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)

  const scene=gl.createFramebuffer()
  const colors=texture(4),distances=texture(5)
  let prevW=0,prevH=0
  function frame(w,h){
    gl.bindFramebuffer(gl.FRAMEBUFFER,scene)
    if(prevW===w&&prevH===h)return
    for(let n=0;n<2;n++){
      const id=n?distances:colors
      gl.activeTexture(gl.TEXTURE4+n);gl.bindTexture(T,id)
      if(n)gl.texImage2D(T,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
      else gl.texImage2D(T,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,n?gl.NEAREST:gl.LINEAR)
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,n?gl.NEAREST:gl.LINEAR)
      gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,n?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,T,id,0)
    }
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){prevW=prevH=0;throw Error('Scene buffer')}
    prevW=w;prevH=h
  }

  // Resolve the opaque multisampled surface once before copying
  // depth to the water shader. Keep this free of changes to pass order.
  let ms=null,blockedMS=false
  const formats=[gl.RGBA8,gl.DEPTH_COMPONENT24]
  function dropMS(){
    if(!ms)return
    gl.deleteFramebuffer(ms.target)
    for(const it of ms.buffers)gl.deleteRenderbuffer(it)
    ms=null
  }
  function beginMS(w,h,low){
    if(blockedMS||!fullSampleSurface(w,h,low,scale)){
      dropMS()
      return false
    }
    if(ms?.w===w&&ms?.h===h){
      gl.bindFramebuffer(gl.FRAMEBUFFER,ms.target);return true
    }
    dropMS()
    try{
      const supported=formats.map(f=>gl.getInternalformatParameter(gl.RENDERBUFFER,f,gl.SAMPLES))
      const count=supported.every(a=>Array.from(a).includes(2))?2:0
      if(!count)throw Error('No supported sample count')
      ms={target:gl.createFramebuffer(),buffers:[],w,h,checked:false}
      gl.bindFramebuffer(gl.FRAMEBUFFER,ms.target)
      for(let i=0;i<formats.length;i++){
        const b=gl.createRenderbuffer();ms.buffers.push(b)
        gl.bindRenderbuffer(gl.RENDERBUFFER,b)
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER,count,formats[i],w,h)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,i===0?gl.COLOR_ATTACHMENT0:gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,b)
      }
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE||gl.getError())throw Error('Multisample unavailable')
      return true
    }catch{
      blockedMS=true
      dropMS();gl.bindFramebuffer(gl.FRAMEBUFFER,scene)
      return false
    }
  }
  function resolveMS(w,h){
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,ms.target)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,scene)
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,scene)
    if(!ms.checked){
      if(gl.getError()){
        blockedMS=true
        dropMS()
        return false
      }
      ms.checked=true
    }
    return true
  }

  // This pair only exists while the player can see water. Using a separate
  // framebuffer avoids a texture/render-target feedback loop.
  let backdrop=null,lastWaterAt=-Infinity,rillInView=false
  function releaseBackdrop(){
    if(!backdrop)return
    gl.deleteFramebuffer(backdrop.buffer)
    gl.deleteTexture(backdrop.base)
    gl.deleteTexture(backdrop.depth)
    backdrop=null
  }
  function captureWater(w,h){
    if(!optics)return false
    try{
      const resize=!backdrop||backdrop.w!==w||backdrop.h!==h
      if(resize){
        releaseBackdrop()
        const buffer=gl.createFramebuffer(),base=texture(9),depth=texture(10)
        backdrop={buffer,base,depth,w,h}
        gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
        for(const [unit,id,format,storage,kind,filter] of [
          [9,base,gl.RGBA,gl.RGBA8,gl.UNSIGNED_BYTE,gl.LINEAR],
          [10,depth,gl.DEPTH_COMPONENT,gl.DEPTH_COMPONENT24,gl.UNSIGNED_INT,gl.NEAREST]
        ]){
          gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(T,id)
          gl.texImage2D(T,0,storage,w,h,0,format,kind,null)
          gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,filter)
          gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
          gl.framebufferTexture2D(gl.FRAMEBUFFER,unit===9?gl.COLOR_ATTACHMENT0:gl.DEPTH_ATTACHMENT,T,id,0)
        }
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Water capture unavailable')
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,scene)
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,backdrop.buffer)
      gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)
      if(resize&&gl.getError()!==gl.NO_ERROR)throw Error('Water capture unsupported')
      return true
    }catch{
      releaseBackdrop()
      optics=null
      return false
    }finally{gl.bindFramebuffer(gl.FRAMEBUFFER,scene)}
  }

  function upload({vertices,indices,sections,opaqueCuts,cutOpaque}) {
    const {ordered,opaque}=opaqueCuts?{ordered:indices,opaque:cutOpaque}:packLayers(vertices,indices)
    const vao=gl.createVertexArray(),v=gl.createBuffer(),e=gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,v)
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ordered,gl.STATIC_DRAW)
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,STRIDE*4,i*12)
    }
    const water=indices.length-opaque
    return {vao,v,e,opaque,water,sections,opaqueCuts,waterBounds:water?indexedBounds(vertices,ordered,opaque,STRIDE,.24):null}
  }
  function paint(mesh,water=false) {
    const length=water?mesh.water:mesh.opaque
    if(!length)return
    gl.bindVertexArray(mesh.vao)
    gl.drawElements(gl.TRIANGLES,length,gl.UNSIGNED_INT,water?mesh.opaque*4:0)
  }
  function paintVisibleTerrain(mesh,eye,F,R,U,lx,ly){
    if(!mesh.opaqueCuts){paint(mesh);return}
    gl.bindVertexArray(mesh.vao)
    let first=0,count=0
    for(const cut of mesh.opaqueCuts){
      if(!visibleBounds(cut.bounds,eye,F,R,U,lx,ly))continue
      if(count&&cut.first===first+count){count+=cut.count;continue}
      if(count)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,4*first)
      first=cut.first;count=cut.count
    }
    if(count)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,4*first)
  }
  function paintShadowTerrain(mesh){
    if(!mesh.opaqueCuts){paint(mesh);return}
    gl.bindVertexArray(mesh.vao)
    let first=0,count=0
    for(const cut of mesh.opaqueCuts){
      if(!shadowCutVisible(cut.bounds,anchor))continue
      if(count&&cut.first===first+count){count+=cut.count;continue}
      if(count)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,4*first)
      first=cut.first;count=cut.count
    }
    if(count)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,4*first)
  }
  const cache=new Map(),detail=new Map(),forest=new Map(),farPreviews=new Map()
  let entryFarSeedMesh=null,entryFarSeedJob=null
  function warmEntryFarSeed(){
    if(!entryFarSeedJob)entryFarSeedJob=decodeEntryFarSeed().then(mesh=>{
      if(!mesh||gl.isContextLost())return false
      entryFarSeedMesh=upload(mesh)
      return true
    }).catch(()=>false)
    return entryFarSeedJob
  }
  let mountains=null,anchor=null,scale=1,lowest=null
  let summitTask=null,summitData=null,summitIsTerrain=false,canopyTexture=null
  let summitCrownData=null,summitTrees=null
  let diffuseTexture=null,diffuseTask=null,diffuseAt=Infinity,diffuseBytes=null,contactTask=null,contactAt=Infinity
  function diffuseReady(){
    if(!diffuseTask)diffuseTask=loadDiffuse().then(data=>{
      if(!data||gl.isContextLost())return false
      const id=texture(15)
      gl.texImage2D(T,0,gl.RGBA8,SKY_W,SKY_H,0,gl.RGBA,gl.UNSIGNED_BYTE,data)
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(id);return false}
      diffuseTexture=id;diffuseBytes=data;diffuseAt=performance.now()
      return true
    })
    return diffuseTask
  }
  function groundContactReady(){
    if(!contactTask)contactTask=Promise.all([diffuseReady(),loadGroundContact()]).then(([sky,data])=>{
      if(!sky||!diffuseBytes||!data||gl.isContextLost()||textureLimit<SKY_H+GROUND_H)return false
      const merged=combineGroundContact(diffuseBytes,data),id=texture(15)
      gl.texImage2D(T,0,gl.RGBA8,SKY_W,SKY_H+GROUND_H,0,gl.RGBA,gl.UNSIGNED_BYTE,merged)
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(id);return false}
      const prev=diffuseTexture;diffuseTexture=id;contactAt=performance.now()
      if(prev)gl.deleteTexture(prev)
      return true
    }).catch(()=>false)
    return contactTask
  }
  let scanTexture=null,scanTask=null,scanAt=Infinity
  function valleyReady(){
    if(!scanTask)scanTask=new Promise(resolve=>{
      const img=new Image()
      img.onerror=()=>resolve(false)
      img.onload=()=>{
        if(img.naturalWidth!==LAND_SIZE||img.naturalHeight!==LAND_SIZE||gl.isContextLost())return resolve(false)
        let tex=null
        try{
          // Unit 10 is the water depth in the separate optics program,
          // rebound below. A view at the summit needs no extra sampler slot.
          tex=texture(10)
          const colour=gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL)
          const premul=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL)
          try{
            gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
            gl.texImage2D(T,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,img)
          }finally{
            gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,colour)
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,premul)
          }
          gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
          gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
          gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
          gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
          gl.generateMipmap(T)
          if(gl.getError()!==gl.NO_ERROR)throw Error('Summit color upload failed')
          scanTexture=tex;scanAt=performance.now();resolve(true)
        }catch{if(tex)gl.deleteTexture(tex);resolve(false)}
      }
      img.src=new URL('./terrain/valley-land-scan.webp?v=20261218.3',import.meta.url)
    })
    return scanTask
  }
  const putCanopy=pixels=>{
    const mode=gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL)
    const last=canopyTexture
    canopyTexture=texture(13)
    try{
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
      if(pixels instanceof Uint8Array)gl.texImage2D(T,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      else gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.generateMipmap(T)
      if(gl.getError()!==gl.NO_ERROR)throw Error('Canopy texture upload')
      if(last)gl.deleteTexture(last)
      return true
    }catch{
      gl.deleteTexture(canopyTexture)
      canopyTexture=last
      gl.bindTexture(T,last)
      return false
    }finally{gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,mode)}
  }
  let crownsTask=null
  function summitReady(){
    if(!summitTask){
      // Real terrain first. A slow or unsupported optional forest
      // material should not keep the true Taikoiwa skyline off screen.
      summitTask=import('./real-summit.js?v=20261219.1')
        .then(api=>api.loadRealSummit())
        .then(data=>{summitData=data;return !!data},()=>false)
      crownsTask=summitTask.then(ok=>{
        if(!ok)return false
        const mesh=summitData
        const texture=new Promise(resolve=>{
          const baked=new Image()
          const fallback=()=>import('./canopy-field.js?v=1')
            .then(api=>gl.isContextLost()?false:putCanopy(api.canopyTile(256)))
            .then(resolve,()=>resolve(false))
          baked.onerror=fallback
          baked.onload=()=>{
            if(baked.width!==576||baked.height!==576||gl.isContextLost())return fallback()
            if(putCanopy(baked))resolve(true)
            else fallback()
          }
          baked.fetchPriority='low'
          baked.src=new URL('./terrain/summit-crowns.webp?v=20261218.3',import.meta.url)
        })
        const relief=import('./summit-canopy.js?v=20261219.3')
          .then(api=>{summitCrownData=api.summitCanopyDetail(mesh);return true},()=>false)
          .catch(()=>false)
        return Promise.all([texture,relief])
      })
    }
    return summitTask
  }
  let horizonWorker=null,horizonData=null,requestedHorizon=false
  let hero=null,heroData=null,heroSupport=null,wantHero=null
  function heroReady(){
    if(!wantHero)wantHero=loadHero().then(data=>{
      heroData=data;heroSupport=data
      if(data&&flora.has(28)){dispose(flora.get(28)?.mesh);flora.delete(28);anchor=null}
      return !!data
    })
    return wantHero
  }
  const flora=new Map()
  let floraPack=null,floraTask=null,floraApplied=false,leafTexture=null,leafBuildAt=Infinity
  let cuticleTexture=null,cuticleAt=Infinity,cuticleTask=null
  function cuticleReady(){
    if(!cuticleTask)cuticleTask=new Promise(resolve=>{
      const image=new Image()
      image.onerror=()=>resolve(false)
      image.onload=()=>{
        if(image.width!==512||image.height!==256||gl.isContextLost())return resolve(false)
        const tmp=texture(9),flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL),
          conversion=gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL)
        try{
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
          gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
          gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
          gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
          gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
          gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
          gl.generateMipmap(T)
          cuticleTexture=tmp;cuticleAt=performance.now()
          resolve(true)
        }catch{gl.deleteTexture(tmp);resolve(false)}
        finally{
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip)
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,conversion)
        }
      }
      image.src=new URL('./flora/evergreen-cuticle.webp?v=20261220.1',import.meta.url)
    })
    return cuticleTask
  }
  function loadLeafAtlas(){
    return new Promise(resolve=>{
      const img=new Image()
      img.onload=()=>{
        if(img.width!==768||img.height!==768){resolve(false);return}
        const flip=gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL)
        const colour=gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL)
        try{
          leafTexture=texture(14)
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
          gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
          gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
          gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
          gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
          gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
          gl.generateMipmap(T)
          leafBuildAt=performance.now()
          resolve(true)
        }catch{leafTexture=null;resolve(false)}
        finally{
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip)
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,colour)
        }
      }
      img.onerror=()=>resolve(false)
      img.src=new URL('./flora/leaf-relief.webp?v=1',import.meta.url)
    })
  }
  function floraReady(){
    if(!floraTask)floraTask=Promise.all([loadFlora(),loadLeafAtlas()]).then(([pack,atlas])=>{
      if(!pack||!atlas)return false
      floraPack=pack
      return true
    }).catch(()=>false)
    return floraTask
  }
  function prepareFlora(z,low){
    if(floraNear(z)){floraReady();cuticleReady()}
    if(floraPack&&!floraApplied){
      // Refresh only the moss chunks containing replaced fallback plants
      // and current detail tiles. Do it once, with or without a hero rock.
      for(const [i,m] of cache)if(bedding(i*SPAN+.001)||bedding(i*SPAN+SPAN-.001)||bedding(i*SPAN+SPAN*.5)){dispose(m);cache.delete(i)}
      for(const m of detail.values())dispose(m)
      detail.clear();anchor=null;floraApplied=true
    }
    const k=Math.floor(z/FLORA_SPAN)
    const see=floraApplied&&floraNear(z)
    const margin=low?2:3
    for(const [i,o] of flora)if(!see||Math.abs(i-k)>margin){
      dispose(o.mesh);flora.delete(i)
    }
    if(!see)return
    for(let i=k-margin;i<=k+margin;i++){
      const cheap=Math.abs(i-k)>(low?1:2)
      let entry=flora.get(i)
      if(entry?.coarse===cheap)continue
      if(entry){dispose(entry.mesh);flora.delete(i)}
      const shapes=packFloraTile(floraPack,i,cheap,groundY,heroSupport)
      flora.set(i,{coarse:cheap,mesh:shapes.indices.length?upload(shapes):null})
      anchor=null
    }
  }
  function dispose(mesh){
    if(!mesh)return
    gl.deleteVertexArray(mesh.vao);gl.deleteBuffer(mesh.v);gl.deleteBuffer(mesh.e)
  }
  function prefetchHorizon(){
    if(requestedHorizon||typeof Worker!=='function')return
    requestedHorizon=true
    try{
      const worker=new Worker(new URL('./horizon-worker.js?v=20261224.4',import.meta.url),{type:'module'})
      horizonWorker=worker
      const finish=()=>{worker.terminate();if(horizonWorker===worker)horizonWorker=null}
      worker.onmessage=e=>{if(!mountains)horizonData=e.data;finish()}
      worker.onerror=finish
      worker.onmessageerror=finish
    }catch{/* Older browsers can still build it directly when required. */}
  }

  let deadwoodTask=null,deadwoodData=null
  const deadwood=new Map()
  function deadwoodReady(){
    if(!deadwoodTask)deadwoodTask=loadDeadwood().then(data=>{
      deadwoodData=data
      return !!data
    })
    return deadwoodTask
  }
  function prepareDeadwood(z){
    if(deadwoodNear(z))deadwoodReady()
    if(!deadwoodData)return
    for(const [site,part] of deadwood)if(Math.abs(site.z-z)>31){
      dispose(part);deadwood.delete(site);anchor=null
    }
    for(const site of deadwoodSites)if(Math.abs(site.z-z)<29&&!deadwood.has(site)){
      const mesh=bedDeadwood(deadwoodData,site,groundY)
      deadwood.set(site,upload(mesh));anchor=null
    }
  }
  // Nearby authored meshes share lazy, bounded rendering and shadow tiles.
  function plantLayer(sites,near,load,place,span) {
    let task=null,geometry=null
    const tiles=new Map()
    function ready(){
      if(!task)task=load().then(data=>{geometry=data;return !!data})
      return task
    }
    function prepare(z){
      if(near(z))ready()
      if(!geometry)return
      const center=Math.floor(z/span)
      for(const [tile,parts] of tiles)if(Math.abs(tile-center)>3){
        for(const part of parts)dispose(part)
        tiles.delete(tile);anchor=null
      }
      for(let tile=center-2;tile<=center+2;tile++){
        if(tiles.has(tile))continue
        const tagged=sites.filter(site=>Math.floor(site.z/span)===tile),parts=[]
        for(const side of [-1,1]){
          const shapes=tagged.filter(site=>Math.sign(site.d)===side)
            .map(site=>place(geometry,site,groundY))
          if(!shapes.length)continue
          const vertices=new Float32Array(shapes.reduce((a,b)=>a+b.vertices.length,0))
          const indices=new Uint32Array(shapes.reduce((a,b)=>a+b.indices.length,0))
          let v=0,i=0
          for(const part of shapes){
            vertices.set(part.vertices,v)
            for(const index of part.indices)indices[i++]=index+v/STRIDE
            v+=part.vertices.length
          }
          parts.push({...upload({vertices,indices}),bounds:meshBounds(vertices,STRIDE,.28)})
        }
        tiles.set(tile,parts)
        if(parts.length)anchor=null
      }
    }
    return {tiles,ready,prepare,span}
  }
  const understory=plantLayer(understorySites,understoryNear,loadUnderstory,placeUnderstory,8)
  const midstory=plantLayer(midstorySites,midstoryNear,loadMidstory,placeMidstory,11)
  const bridgeGrove=plantLayer(bridgeGroveSites,bridgeGroveNear,loadBridgeGrove,placeMidstory,11)
  bridgeGrove.castShadow=false
  const living=plantLayer(livingSites,livingNear,loadLivingWood,placeLivingWood,12)
  const stone=plantLayer(rockSites,rockNear,loadSculptedRocks,placeSculptedRock,9)
  const evergreen=plantLayer(evergreenSites,evergreenNear,loadEvergreen,placeEvergreen,8)
  const arches=plantLayer(mossBoughSites,mossBoughNear,loadMossBoughs,placeMossBough,14)
  const firstGranite=plantLayer(ikoiwaSites,ikoiwaNear,loadIkoiwa,placeIkoiwa,14)
  const copperTree=plantLayer(himesharaSites,himesharaNear,loadHimeshara,placeHimeshara,13)
  const shelves=plantLayer(canopyBankSites,canopyBankNear,loadCanopyBank,placeCanopyBank,11)
  const wetFerns=plantLayer(wetFernSites,wetFernNear,loadWetFern,placeWetFern,9)
  const youngFerns=plantLayer(youngFernSites,youngFernNear,loadYoungFern,placeYoungFern,9)
  const creekWood=plantLayer(creekWoodSites,creekWoodNear,loadCreekWood,placeCreekWood,12)
  const windTree=plantLayer(windTreeSites,windTreeNear,loadWindTree,placeWindTree,14)
  const summitSnag=plantLayer(snagSites,snagNear,loadSnag,placeSnag,14)
  const ravineBough=plantLayer(ravineBoughSites,ravineBoughNear,loadRavineBough,placeRavineBough,13)
  const plantLayers=[understory,midstory,bridgeGrove,living,stone,evergreen,arches,firstGranite,copperTree,shelves,wetFerns,youngFerns,creekWood,windTree,summitSnag,ravineBough]
  let rootedTrees=null,treeTask=null
  function landmarkTreesReady(){
    if(!treeTask)treeTask=loadYakusugi().then(p=>{
      if(p){
        rootedTrees=p
        for(const [i,m] of cache)if(yakusugiChunk(i,SPAN)){
          dispose(m);cache.delete(i)
          const tiles=forest.get(i)||[]
          for(const {mesh,shadow} of tiles){dispose(mesh);if(shadow)dispose(shadow)}
          forest.delete(i)
        }
        anchor=null
      }
      return !!p
    })
    return treeTask
  }
  let lateTrees=null,lateTask=null
  function namedTreesReady(){
    if(!lateTask)lateTask=loadNamedTrees().then(p=>{
      if(p){
        lateTrees=p
        for(const [i,m] of cache)if(namedTreesChunk(i,SPAN)){
          dispose(m);cache.delete(i)
          for(const {mesh,shadow} of forest.get(i)||[]){dispose(mesh);if(shadow)dispose(shadow)}
          forest.delete(i)
        }
        anchor=null
      }
      return !!p
    })
    return lateTask
  }
  const queuedTiles=new Map()
  let worker=null,workerTried=false,pendingTile=null,walkZ=null,epoch=0,workerEpoch=-1
  let readyConfig=[null,null,null]
  function prebuild(z,center){
    if(z<17||z>=543||typeof Worker!=='function')return
    if(!workerTried){
      workerTried=true
      try{
        worker=new Worker(new URL('./route-worker.js?v=20261224.4',import.meta.url),{type:'module'})
        worker.onmessage=({data})=>{
          if(pendingTile?.i===data.i&&pendingTile?.epoch===data.epoch)pendingTile=null
          if(!data.mesh||data.epoch!==epoch||cache.has(data.i)||walkZ===null||
             Math.abs(data.i-Math.floor(walkZ/SPAN))>3)return
          for(const i of queuedTiles.keys())if(Math.abs(i-Math.floor(walkZ/SPAN))>3)queuedTiles.delete(i)
          if(queuedTiles.size>=2)queuedTiles.delete(queuedTiles.keys().next().value)
          queuedTiles.set(data.i,data.mesh)
        }
        worker.onerror=()=>{worker?.terminate();worker=null;pendingTile=null;queuedTiles.clear()}
      }catch{worker=null}
    }
    if(!worker)return
    const config=[floraPack,rootedTrees,lateTrees]
    if(config.some((it,i)=>it!==readyConfig[i])){
      readyConfig=config;epoch++;queuedTiles.clear();pendingTile=null
    }
    if(workerEpoch!==epoch){
      worker.postMessage({type:'set',epoch,flora:config[0],rooted:config[1],named:config[2]})
      workerEpoch=epoch
    }
    if(!pendingTile){
      const next=preloadNext(center,z,walkZ,cache).find(i=>!queuedTiles.has(i))
      if(next!==undefined){
        pendingTile={i:next,epoch}
        worker.postMessage({type:'tile',...pendingTile})
      }
    }
    walkZ=z
  }
  function prepareFarPreview(z,center){
    if(z<20)warmEntryFarSeed()
    const wanted=[farPreviewRange(z,center,1),farPreviewRange(z,center,-1)].filter(i=>i!==null&&!cache.has(i))
    for(const [i,preview] of farPreviews)if(!wanted.includes(i)||preview.epoch!==epoch){
      dispose(preview.mesh);farPreviews.delete(i)
    }
    for(const i of wanted){
      const ticket=queuedTiles.get(i)
      if(farPreviews.has(i)||!ticket)continue
      const mesh=farPreviewMesh(ticket)
      if(mesh.indices.length)farPreviews.set(i,{mesh:upload(mesh),epoch})
      // Stagger GPU upload: only one new silhouette packet in a frame.
      break
    }
  }
  function prepare(z,low){
    if(yakusugiNear(z))landmarkTreesReady()
    if(namedTreesNear(z))namedTreesReady()
    prepareDeadwood(z)
    for(const layer of plantLayers)layer.prepare(z)
    if(heroNear(z))heroReady()
    if(!hero&&heroData&&heroNear(z)){
      hero=upload(heroData)
      heroData=null
      anchor=null
    }
    prepareFlora(z,low)
    const center=Math.floor(z/SPAN)
    for(const [i,mesh] of cache)if(Math.abs(i-center)>2){
      dispose(mesh);cache.delete(i)
    }
    for(const [i,tiles] of forest)if(!cache.has(i)||Math.abs(i-center)>2){
      for(const {mesh,shadow} of tiles){dispose(mesh);if(shadow)dispose(shadow)}
      forest.delete(i)
    }
    prebuild(z,center)
    for(let i=center-2;i<=Math.min(23,center+2);i++)if(!cache.has(i)){
      const tile=queuedTiles.get(i)||buildRouteTile(i,floraPack,rootedTrees,lateTrees)
      queuedTiles.delete(i)
      cache.set(i,upload(tile.solid))
      const sides=[]
      for(const side of tile.sides)sides.push({bounds:side.bounds,mesh:upload(side),
        shadow:side.shadow.indices.length?upload(side.shadow):null})
      forest.set(i,sides)
    }
    prepareFarPreview(z,center)
    // No summit network or terrain allocation during the forest walk.
    // Preload after the saddle; retain the former vista for offline visits.
    if(z>450&&!summitIsTerrain)summitReady()
    if(ridgePrep(z)&&!mountains&&!summitData)prefetchHorizon()
    const realPreview=readyRidge(z)&&summitData
    if((realPreview||fallbackRidge(z))&&(!mountains||realPreview&&!summitIsTerrain)){
      if(horizonWorker){horizonWorker.terminate();horizonWorker=null}
      const detail=summitData
      dispose(mountains)
      mountains=upload(detail?partitionRelief(detail):(horizonData||landscape()))
      summitIsTerrain=!!detail
      horizonData=null;summitData=null
    }
    if(readyRidge(z)&&summitIsTerrain&&summitCrownData){
      if(summitTrees)dispose(summitTrees)
      summitTrees=upload(summitCrownData);summitCrownData=null
    }
    if(low!==lowest){
      for(const mesh of detail.values())dispose(mesh)
      detail.clear();lowest=low
    }
    const tiles=detailWindow(z,low)
    for(const [i,mesh] of detail)if(!tiles.includes(i)){
      dispose(mesh);detail.delete(i)
    }
    for(const i of tiles)if(!detail.has(i)){
      const shapes=addPathLeafDrift(addDuff(closeDetail(i,low,floraPack),i,low),i,low)
      if(shapes.indices.length){
        const mesh=upload(shapes)
        // Exact swept triangle bounds allow the close floor packets to
        // stay dense without painting rows entirely behind the player.
        mesh.bounds=meshBounds(shapes.vertices,STRIDE,.64)
        detail.set(i,mesh)
      }else detail.set(i,null)
    }
  }
  // Texture objects and framebuffers can change, but their sampler
  // units are fixed for the life of each linked WebGL program.
  const wired=new WeakSet()
  const samplerLayout=[
    ['grain',0],['foliage',1],['shade',2],['lettering',3],
    ['colorBuffer',4],['zBuffer',5],['surfaceColor',6],['surfaceRelief',7],
    ['probeMap',8],['beforeColor',9],['cuticleMap',9],['volumeMap',9],
    ['beforeDepth',10],['valleyLand',10],['mossMicro',11],
    ['crownAlpha',12],['canopyMap',13],['localWaterProbe',13],['leafAtlas',14],
    ['skyAccess',15],['motionMap',15]
  ]
  function use({p,u},time,still=false) {
    gl.useProgram(p)
    if(!wired.has(p)){
      for(const [name,unit] of samplerLayout)if(u[name])gl.uniform1i(u[name],unit)
      wired.add(p)
    }
    if(u.time)gl.uniform1f(u.time,time)
    if(u.canopyAvailable)gl.uniform1f(u.canopyAvailable,canopyTexture?1:0)
    if(u.leafInk)gl.uniform1f(u.leafInk,leafTexture?(still?1:smooth(0,230,performance.now()-leafBuildAt)):0)
    if(u.anchor)gl.uniform3fv(u.anchor,anchor)
  }
  function shadows(z,time) {
    const local=Math.round(z/6)*6
    if(anchor&&anchor[2]===local)return
    anchor=[path(local),floor(local)+3,local]
    gl.bindFramebuffer(gl.FRAMEBUFFER,target)
    gl.viewport(0,0,edge,edge)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    use(depth,time)
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.1,2)
    for(const [i,mesh] of cache)if(Math.abs(i*SPAN+SPAN/2-local)<46)paintShadowTerrain(mesh)
    for(const [i,tiles] of forest)if(Math.abs(i*SPAN+SPAN/2-local)<32)
      for(const {shadow} of tiles)if(shadow)paint(shadow)
    for(const [i,mesh] of detail)if(mesh&&Math.abs(DETAIL_SPAN*(i+.5)-local)<(lowest?10:17))paint(mesh)
    if(hero&&Math.abs(HERO_Z-local)<31)paint(hero)
    for(const layer of plantLayers)if(layer.castShadow!==false)for(const [tile,parts] of layer.tiles)
      if(Math.abs(layer.span*(tile+.5)-local)<18)for(const mesh of parts)paint(mesh)
    for(const [site,mesh] of deadwood)if(Math.abs(site.z-local)<28)paint(mesh)
    for(const [i,o] of flora)if(o.mesh&&Math.abs(FLORA_SPAN*(i+.5)-local)<(lowest?16:24))paint(o.mesh)
    gl.disable(gl.POLYGON_OFFSET_FILL)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  function mossReady(){
    if(!mossJob)mossJob=new Promise(resolve=>{
      const img=new Image()
      img.onerror=()=>resolve(false)
      img.onload=()=>{
        if(img.naturalWidth!==MOSS_RES||img.naturalHeight!==MOSS_RES||gl.isContextLost())return resolve(false)
        const last=mossMap
        const mode=gl.getParameter(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL)
        const next=texture(11)
        try{
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
          gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
          gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
          gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
          gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.REPEAT)
          gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.REPEAT)
          gl.generateMipmap(T)
          if(gl.getError()!==gl.NO_ERROR)throw Error('Moss texture decode')
          mossMap=next;gl.deleteTexture(last);mossAt=performance.now()
          resolve(true)
        }catch{gl.deleteTexture(next);gl.bindTexture(T,last);resolve(false)}
        finally{gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,mode)}
      }
      img.src=new URL('./materials/moss-stems.png?v=20261224.2',import.meta.url)
    })
    return mossJob
  }
  function detailsReady(){
    if(!detailJob)detailJob=loaded.details().then(ok=>{
      if(ok)surfaceDetailed=performance.now()
      return ok
    })
    return detailJob
  }
  function barkReady(){
    if(!barkJob)barkJob=loaded.bark().then(ok=>{if(ok)barkAt=performance.now();return ok})
    return barkJob
  }
  let boardJob=null,boardAt=Infinity
  function boardReady(){
    if(!boardJob)boardJob=loaded.board().then(ok=>{if(ok)boardAt=performance.now();return ok})
    return boardJob
  }
  function graniteReady(){
    if(!graniteJob)graniteJob=loaded.granite().then(ok=>{if(ok)graniteAt=performance.now();return ok})
    return graniteJob
  }
  function humusReady(){
    if(!humusJob)humusJob=loaded.humus().then(ok=>{if(ok)humusAt=performance.now();return ok})
    return humusJob
  }
  let air=null,airMesh=null,airKey=''
  function drawForestAir(z,eye,low,uniforms){
    const rooms=airRoomAt(z)
    if(!rooms.length){if(airMesh)dispose(airMesh);airMesh=null;airKey='';return}
    if(!air)air=airPipeline.get()
    if(!air)return
    const key=rooms.map(r=>r[0]).join(':')+(low?'L':'H')
    if(key!==airKey){
      if(airMesh)dispose(airMesh)
      airMesh=upload(packAir(rooms,groundY,random,!low))
      airKey=key
    }
    uniforms(air)
    gl.uniform3fv(air.u.eye,eye)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(false)
    paint(airMesh)
    gl.depthMask(true)
    gl.disable(gl.BLEND)
  }
  let volumeRenderer=null,volumeSurface=null,volumeTried=false
  function drawVolume(z,eye,low,opened,w,h,moss,applyView){
    const visible=z>21&&z<533&&opened<.99
    if(!visible)return null
    if(!volumeTried&&!volumeRenderer)volumeRenderer=volumePipeline.get()
    if(!volumeRenderer)return null
    const ratio=low?.42:.51,W=Math.max(2,Math.floor(w*ratio)),H=Math.max(2,Math.floor(h*ratio))
    if(!volumeSurface||volumeSurface.w!==W||volumeSurface.h!==H){
      if(volumeSurface){
        gl.deleteFramebuffer(volumeSurface.buffer)
        gl.deleteTexture(volumeSurface.image)
      }
      const image=texture(9),buffer=gl.createFramebuffer()
      volumeSurface={buffer,image,w:W,h:H}
      gl.texImage2D(T,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
      gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T,image,0)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
        gl.bindFramebuffer(gl.FRAMEBUFFER,null)
        gl.deleteFramebuffer(buffer)
        gl.deleteTexture(image)
        volumeSurface=null;volumeRenderer=null;volumeTried=true
        return null
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,volumeSurface.buffer)
    gl.bindVertexArray(null)
    gl.viewport(0,0,W,H)
    gl.disable(gl.DEPTH_TEST)
    applyView(volumeRenderer)
    gl.uniform3fv(volumeRenderer.u.eye,eye)
    gl.uniform1f(volumeRenderer.u.garden,moss)
    gl.uniform1f(volumeRenderer.u.lowCost,low?1:0)
    gl.drawArrays(gl.TRIANGLES,0,3)
    return volumeSurface
  }
  function draw(view,time) {
    const {z,offset,step,yaw,pitch,still=false}=view
    const assetFade=(at,duration,now=performance.now())=>
      Number.isFinite(at)?(still?1:smooth(0,duration,now-at)):0
    if(!warmStep&&time>0&&z>=.08){
      warmStep=true
      const jobs=[airPipeline,sprayPipeline,volumePipeline]
      const idle=fn=>typeof requestIdleCallback==='function'?requestIdleCallback(fn,{timeout:620}):setTimeout(fn,120)
      if(parallelShaders)for(const job of jobs)job.start()
      else jobs.forEach((job,i)=>setTimeout(()=>idle(job.start),i*180))
    }
    if(!opaquePreQueued&&!phone&&z>211&&z<410){
      opaquePreQueued=true
      if(parallelShaders)opaquePrePipeline.start()
      else if(typeof requestIdleCallback==='function')requestIdleCallback(opaquePrePipeline.start,{timeout:620})
      else setTimeout(opaquePrePipeline.start,120)
    }
    if(surfaceDetailNear(z))detailsReady()
    if(z>45&&z<94)boardReady()
    localProbes.prepare(z)
    if(humusDetailNear(z))humusReady()
    if(barkDetailNear(z))barkReady()
    if(localGraniteNear(z))graniteReady()
    if(wetGraniteNear(z))graniteReady()
    if(diffuseNear(z))diffuseReady()
    if(z>22&&z<115)denseCrownReady()
    if(groundContactNear(z))groundContactReady()
    if(mossBakeNear(z))mossReady()
    if(valleyLandNear(z)&&(summitData||summitIsTerrain))valleyReady()
    const low=phone||scale<.735
    prepare(z,low)
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight)
    const d=Math.min(devicePixelRatio,Math.sqrt(maxArea/(w*h)))*scale
    const {width,height}=view.capture?photoSurface(w,h,phone,textureLimit):
      {width:Math.max(1,Math.round(w*d)),height:Math.max(1,Math.round(h*d))}
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    gl.enable(gl.DEPTH_TEST)
    shadows(z,time)
    frame(width,height)
    const msaa=beginMS(width,height,low)
    if(msaa)gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE)
    gl.viewport(0,0,width,height)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    const opened=smooth(534,550,z),moss=band(246,282,365,405,z)
    const a=heading(z)+yaw
    const tilt=Math.max(-1.42,Math.min(1.42,pitch+cameraRise(z)))
    const [sa,ca,st,ct]=[Math.sin(a),Math.cos(a),Math.sin(tilt),Math.cos(tilt)]
    const F=[sa*ct,st,ca*ct],R=[ca,0,-sa],U=[-sa*st,ct,-ca*st]
    const eye=[path(z)+offset,floor(z)+1.56+step,z]
    const focal=focalFor(w,h,view.zoom)
    function viewUniforms(shader){
      use(shader,time,still)
      const u=shader.u
      gl.uniform3fv(u.forward,F);gl.uniform3fv(u.rightDir,R);gl.uniform3fv(u.upDir,U)
      gl.uniform2f(u.lens,focal*h/w,focal)
      gl.uniform1f(u.openness,opened)
      if(u.forestMood)gl.uniform1f(u.forestMood,band(239,269,326,391,z))
      if(u.riverAir)gl.uniform1f(u.riverAir,band(14,29,77,114,z))
    }
    gl.bindVertexArray(null)
    viewUniforms(terrain)
    gl.uniform3fv(terrain.u.eye,eye)
    gl.uniform1f(terrain.u.cuticleMix,cuticleTexture?assetFade(cuticleAt,360):0)
    gl.activeTexture(gl.TEXTURE9);gl.bindTexture(T,cuticleTexture)
    gl.uniform1f(terrain.u.coverageAA,msaa?1:0)
    gl.uniform1f(terrain.u.diffuseMix,diffuseTexture?assetFade(diffuseAt,780):0)
    gl.uniform1f(terrain.u.contactMix,Number.isFinite(contactAt)?assetFade(contactAt,650):0)
    gl.activeTexture(gl.TEXTURE15);gl.bindTexture(T,diffuseTexture||motion)
    gl.uniform1f(terrain.u.valleyMix,summitIsTerrain&&scanTexture?assetFade(scanAt,620):0)
    if(scanTexture){gl.activeTexture(gl.TEXTURE10);gl.bindTexture(T,scanTexture)}
    gl.uniform1f(terrain.u.shadowStep,1/edge);gl.uniform1f(terrain.u.garden,moss)
    gl.uniform2f(terrain.u.detailFade,low?7:11,low?10:20)
    gl.uniform1f(terrain.u.materialMix,assetFade(developed,410))
    gl.uniform1f(terrain.u.fineTier,low?0:1)
    gl.uniform1f(terrain.u.bakedMoss,assetFade(mossAt,630))
    gl.uniform1f(terrain.u.surfaceDetail,assetFade(surfaceDetailed,510))
    gl.uniform1f(terrain.u.humusMix,assetFade(humusAt,620))
    gl.uniform1f(terrain.u.barkMix,assetFade(barkAt,680))
    gl.uniform1f(terrain.u.graniteMix,assetFade(graniteAt,700))
    gl.uniform1f(terrain.u.boardMix,assetFade(boardAt,600))
    gl.uniform1f(terrain.u.probeMix,assetFade(lit,410))
    const water=[]
    const submitOpaque=(shader,collectWater)=>{
      const sorted=[...cache.keys()].sort((x,y)=>Math.abs(SPAN*x+SPAN/2-z)-Math.abs(SPAN*y+SPAN/2-z))
      for(const i of sorted) {
        const dz=i*SPAN+SPAN*.5-z
        if(Math.abs(dz)>61 || dz*ca < -19-Math.abs(sa)*34)continue
        const m=cache.get(i)
        if(m.opaqueCuts)paintVisibleTerrain(m,eye,F,R,U,focal*h/w,focal)
        else paint(m)
        if(collectWater&&m.water&&visibleBounds(m.waterBounds,eye,F,R,U,focal*h/w,focal))water.push(m)
        for(const tile of forest.get(i)??[])
          if(canopyVisible(tile.bounds,eye,F,R,U,focal*h/w,focal))paint(tile.mesh)
      }
      const seedVisible=entryFarSeedMesh&&z<20&&!cache.has(3)&&!farPreviews.has(3)&&
        (84-z)*ca>36-Math.abs(sa)*14
      if(farPreviews.size||seedVisible){
        gl.uniform1f(shader.u.farPreview,1)
        if(seedVisible)paint(entryFarSeedMesh)
        for(const [i,preview] of farPreviews){
          const dz=(i+.5)*SPAN-z
          if(dz*ca>36-Math.abs(sa)*14&&Math.abs(dz)<92)paint(preview.mesh)
        }
        gl.uniform1f(shader.u.farPreview,0)
      }
      const nearest=[...detail.keys()].sort((x,y)=>Math.abs(DETAIL_SPAN*(x+.5)-z)-Math.abs(DETAIL_SPAN*(y+.5)-z))
      for(const i of nearest){
        const dz=DETAIL_SPAN*(i+.5)-z
        if(dz*ca < -8-Math.abs(sa)*11)continue
        const near=detail.get(i)
        if(near&&visibleBounds(near.bounds,eye,F,R,U,focal*h/w,focal))paint(near)
      }
      for(const layer of plantLayers)for(const parts of layer.tiles.values())for(const mesh of parts)
        if(visibleBounds(mesh.bounds,eye,F,R,U,focal*h/w,focal))paint(mesh)
      if(hero&&Math.abs(HERO_Z-z)<29&&(HERO_Z-z)*ca>-9-Math.abs(sa)*6)paint(hero)
      for(const [site,mesh] of deadwood)if((site.z-z)*ca>-6-Math.abs(sa)*5)paint(mesh)
      for(const [i,o] of flora)if(o.mesh&&(FLORA_SPAN*(i+.5)-z)*ca>-9-Math.abs(sa)*12)paint(o.mesh)
      if(mountains&&(summitIsTerrain?readyRidge(z):fallbackRidge(z))){
        if(mountains.sections){
          gl.bindVertexArray(mountains.vao)
          let start=0,count=0
          for(const range of mountains.sections){
            if(!visibleRelief(range,eye,F,R,U,focal*h/w,focal))continue
            if(count&&range.first===start+count){count+=range.count;continue}
            if(count)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,4*start)
            start=range.first;count=range.count
          }
          if(count)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,4*start)
        }else paint(mountains)
        if(summitTrees)paint(summitTrees)
      }
    }
    // Dense moss woodland only: prefill conservatively biased depth for
    // actual solid surfaces, not cutout/dithered leaves. The regular
    // shade pass still uses its ordinary LESS depth and original order.
    if(!low&&z>240&&z<410&&!view.capture){
      if(!opaquePre)opaquePre=opaquePrePipeline.get()
      if(opaquePre){
        viewUniforms(opaquePre);gl.uniform3fv(opaquePre.u.eye,eye)
        gl.colorMask(false,false,false,false)
        gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(0,2)
        submitOpaque(opaquePre,false)
        gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true)
        // All other uniforms and texture bindings remain attached to
        // the original program. The bias preserves previous tie ordering.
        viewUniforms(terrain)
      }
    }
    submitOpaque(terrain,true)
    // Late sky means the volume shader shades only background pixels.
    // Run it before copying the opaque buffers for the stream optics.
    gl.bindVertexArray(null)
    gl.depthFunc(gl.LEQUAL);gl.depthMask(false)
    viewUniforms(sky)
    gl.uniform3fv(sky.u.eye,eye)
    gl.uniform1f(sky.u.lowSky,low?1:0)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.depthMask(true);gl.depthFunc(gl.LESS)
    if(msaa){
      gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)
      if(!resolveMS(width,height)){
        draw(view,time)
        return
      }
    }
    rillInView=z>256&&z<294&&water.length>0
    if(water.length){
      lastWaterAt=performance.now()
      if(captureWater(width,height)){
        gl.activeTexture(gl.TEXTURE9);gl.bindTexture(T,backdrop.base)
        gl.activeTexture(gl.TEXTURE10);gl.bindTexture(T,backdrop.depth)
        viewUniforms(optics)
        gl.uniform3fv(optics.u.eye,eye)
        gl.uniform1f(optics.u.reflectionTier,low?0:1)
        gl.activeTexture(gl.TEXTURE15);gl.bindTexture(T,motion)
        gl.uniform1f(optics.u.motionMix,assetFade(riverAt,220,clockGL()))
        gl.uniform1f(optics.u.probeMix,assetFade(lit,410))
        localProbes.bind();gl.uniform4fv(optics.u.localWaterMix,localProbes.weights(still))
      }else {gl.useProgram(terrain.p);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(T,cuticleTexture)}
      gl.enable(gl.BLEND)
      gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
      gl.depthMask(false)
      for(let i=water.length-1;i>=0;i--)paint(water[i],true)
      gl.depthMask(true)
      gl.disable(gl.BLEND)
    }else if(z>182&&backdrop&&performance.now()-lastWaterAt>10500)releaseBackdrop()
    if(nearCascadeSpray(z)){
      if(!spray)spray=sprayPipeline.get()
      if(spray){
        if(!drops||coatTier!==low){
          if(drops)dispose(drops)
          drops=upload(cascadeSprayWithVapour(!low));coatTier=low
        }
        viewUniforms(spray);gl.uniform3fv(spray.u.eye,eye)
        gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
        gl.depthMask(false);paint(drops);gl.depthMask(true);gl.disable(gl.BLEND)
      }
    }else if(drops){dispose(drops);drops=null}
    drawForestAir(z,eye,low,viewUniforms)
    const volume=drawVolume(z,eye,low,opened,width,height,moss,viewUniforms)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.bindVertexArray(null)
    gl.disable(gl.DEPTH_TEST)
    gl.viewport(0,0,width,height)
    viewUniforms(finish)
    gl.uniform3fv(finish.u.eye,eye)
    gl.uniform2f(finish.u.texel,1/width,1/height)
    gl.uniform1f(finish.u.garden,moss)
    gl.uniform1f(finish.u.lowCost,low?1:0)
    gl.uniform1f(finish.u.volumeAvailable,volume?1:0)
    gl.uniform2f(finish.u.volumeSize,volume?.w??1,volume?.h??1)
    gl.activeTexture(gl.TEXTURE9);gl.bindTexture(T,volume?.image??null)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  function preparePhoto(z){
    // Optional visual assets are normally ready before the walker
    // reaches them. A direct route jump can still make the first
    // photograph race their network fetch, so give them one bounded
    // opportunity. The original playable fallback may still be saved.
    const tasks=[localProbes.ready(z)]
    if(z>21)tasks.push(detailsReady())
    if(z>45&&z<94)tasks.push(boardReady())
    if(humusDetailNear(z))tasks.push(humusReady())
    if(barkDetailNear(z))tasks.push(barkReady())
    if(localGraniteNear(z))tasks.push(graniteReady())
    if(wetGraniteNear(z))tasks.push(graniteReady())
    if(diffuseNear(z))tasks.push(diffuseReady())
    if(z>22&&z<115)tasks.push(denseCrownReady())
    if(groundContactNear(z))tasks.push(groundContactReady())
    if(readyRidge(z)){
      tasks.push(summitReady().then(ok=>ok?valleyReady():false),crownsTask)
    }
    if(heroNear(z))tasks.push(heroReady())
    if(floraNear(z)||evergreenNear(z))tasks.push(floraReady(),cuticleReady())
    if(mossBakeNear(z))tasks.push(mossReady())
    if(yakusugiNear(z))tasks.push(landmarkTreesReady())
    if(namedTreesNear(z))tasks.push(namedTreesReady())
    if(deadwoodNear(z))tasks.push(deadwoodReady())
    for(const [near,part] of [[understoryNear,understory],[midstoryNear,midstory],[bridgeGroveNear,bridgeGrove],
      [livingNear,living],[rockNear,stone],[evergreenNear,evergreen],
      [mossBoughNear,arches],[ikoiwaNear,firstGranite],[himesharaNear,copperTree],[canopyBankNear,shelves],
      [wetFernNear,wetFerns],[youngFernNear,youngFerns],[creekWoodNear,creekWood],[windTreeNear,windTree],[snagNear,summitSnag],[ravineBoughNear,ravineBough]])
      if(near(z))tasks.push(part.ready())
    return Promise.allSettled(tasks)
  }
  return {draw,ready,preparePhoto,entryFarSeedReady:warmEntryFarSeed,localWaterReady:localProbes.ready,farPreviewTiles:()=>[...farPreviews.keys()],activeRill:()=>rillInView,waterOptics:()=>!!(optics&&backdrop),volumeLight:()=>!!(volumeRenderer&&volumeSurface),antialiasSamples:()=>ms?.checked?2:0,detailsReady,humusReady,barkReady,graniteReady,boardReady,mossReady,youngFernReady:youngFerns.ready,diffuseReady,groundContactReady,denseCrownReady,currentReady,heroReady,deadwoodReady,understoryReady:understory.ready,midstoryReady:midstory.ready,bridgeGroveReady:bridgeGrove.ready,livingReady:living.ready,stoneReady:stone.ready,evergreenReady:evergreen.ready,mossBoughReady:arches.ready,cuticleReady,ikoiwaReady:firstGranite.ready,creekWoodReady:creekWood.ready,ravineBoughReady:ravineBough.ready,himesharaReady:copperTree.ready,canopyBankReady:shelves.ready,landmarkTreesReady,namedTreesReady,summitReady,valleyReady,floraReady,showsRealSummit:z=>readyRidge(z)&&summitIsTerrain,
    quality(factor){scale=factor}}
}
