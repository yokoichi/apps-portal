import {boundedLens,cameraRise,dragGain,lensFrame,lensLabel,nextLens,pinchLens,zoomAnchor} from './field-lens.js?v=20261219.2'
import {tuneDisplay} from './display-budget.js?v=20261219.2'
import {STOPS, END, advance, advanceManual, clamp, floor, path} from './trail.js?v=7'
import {createRenderer} from './renderer.js?v=20261219.3'
import {soundscape} from './sound.js?v=20261219.2'
import {stepContact} from './sound-field.js?v=20261219.2'
import {bootDevice,bootDrawing,bootFirstFrame,bootMaterials,bootSlides,paintOpportunity} from './loading.js?v=1'
import {terrainAttribution,withTerrainAttribution} from './terrain-credit.js?v=20261218.3'

const $=selector=>document.querySelector(selector)
for(const label of document.querySelectorAll('[data-terrain-credit]'))label.textContent=terrainAttribution
const canvas=$('#scene'),pad=$('#pad'),body=document.body,menuButton=$('#lookout')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const view={z:0,offset:0,yaw:0,pitch:0,step:0,zoom:1}
const keys=new Set(),lookPoints=new Map()
const moves=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
let renderer,started=false,slides=false,viewing=false,automatic=false,stage=-1,look=null,stick=null,pinch=null,targetLens=1
const paces=[1,2,4]
let pace=0
let along=0,side=0,clock=0,last=0,prevDraw=-1,phase=0,activeUntil=0
let sound=null,audible=false,requested=false,audioAttempt=0,photoUrl='',timer,quality=1,slowFrames=0,lateFrames=0,samples=0,settled=0

function announce(name,note=''){
  clearTimeout(timer)
  const message=$('#notice')
  message.textContent=name
  if(note){
    const small=document.createElement('small')
    small.textContent=note;message.append(small)
  }
  message.classList.add('active')
  timer=setTimeout(()=>message.classList.remove('active'),3800)
}
function auto(on){
  automatic=on&&!slides&&view.z<END
  $('#auto').setAttribute('aria-pressed',String(automatic))
  $('#auto span').textContent=view.z>=END?'最初へ':automatic?'止まる':'自動歩行'
  $('#auto use').setAttribute('href',automatic?'#ic-pause':view.z>=END?'#ic-map':'#ic-play')
}
function stopStick() {
  along=side=0;stick=null
  $('#pad i').style.transform=''
}
function halt(){
  stopStick();keys.clear();look=null;pinch=null;lookPoints.clear();auto(false);view.step=0
}
function face(){
  view.yaw=view.pitch=0
  $('#compassNeedle').style.transform='rotate(0rad)'
  activeUntil=performance.now()+320
}
function aim(x,y){
  view.yaw=(view.yaw+x)%(2*Math.PI)
  view.pitch=clamp(view.pitch+y,-1.36,1.36)
  $('#compassNeedle').style.transform='rotate('+(-view.yaw)+'rad)'
  activeUntil=performance.now()+350
}
function updateStage(force=false){
  const i=STOPS.reduce((a,s,k)=>s.z<=view.z?k:a,0)
  $('#travel').value=view.z
  if(stage===i&&!force)return
  stage=i
  body.classList.toggle('summit',i===STOPS.length-1)
  const stop=STOPS[i]
  $('#route').dataset.stage=i
  $('#route').setAttribute('aria-label',stop.name+'・ルートを開く')
  $('#place').textContent=stop.name
  Array.from($('#stops').children).forEach((b,j)=>b.setAttribute('aria-current',String(i===j)))
  profileStops.forEach((dot,j)=>dot.classList.toggle('current',i===j))
  if(slides){
    $('#still').alt=stop.name+'の3D風景'
    $('#still').src='./views/'+i+'.jpg?v=20'
    $('#previous').disabled=i===0
    $('#next').textContent=i===STOPS.length-1?'最初へ':'次へ'
  }
  if(view.z===END)auto(false)
  else if($('#auto span').textContent==='最初へ')auto(false)
  if(started&&(stage>0||force))announce(stop.name,stop.note)
}
function jump(i){
  const stop=STOPS[i]
  halt();face();setLens(1,true)
  view.z=stop.z;view.offset=0
  if(stop.yaw||stop.pitch)aim(stop.yaw,stop.pitch)
  updateStage(true);prevDraw=-1
}
function showSlides() {
  if(slides)return
  slides=true;halt();setViewing(false)
  renderer=null
  body.classList.add('slides')
  canvas.hidden=true;$('#still').hidden=false;$('#fallback').hidden=false
  bootSlides()
  $('#helpTitle').textContent='静止画での散策'
  $('#helpDialog p').textContent='「次へ」「前へ」で'+STOPS.length+'地点を巡れます。地図から好きな地点へ移動できます。3Dで歩くにはWebGL 2対応のブラウザで開いてください。'
  muteSound(true)
  setVolumePanel(false)
  updateStage(true)
}
function switchAuto(){
  if(!canWalk())return
  if(view.z===END){jump(0);return}
  keys.clear();stopStick();auto(!automatic)
}
function openModal(id) {
  halt();setVolumePanel(false)
  $(id).showModal()
}
// A profile of this simulation (not a map or an elevation survey).
const svgNS='http://www.w3.org/2000/svg'
const xy=z=>[10+z/END*340,87-(floor(z)-floor(0))/(floor(END)-floor(0))*72]
const guide=$('#profile')
const coords=Array.from({length:93},(_,i)=>xy(i*END/92).join(',')).join(' ')
guide.querySelector('polyline').setAttribute('points',coords)
guide.querySelector('polygon').setAttribute('points','10,89 '+coords+' 350,89')
const profileStops=STOPS.map((s,i)=>{
  const dot=document.createElementNS(svgNS,'circle'),[x,y]=xy(s.z)
  dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r','3')
  if([1,2,4].includes(i))dot.classList.add('water-stop')
  guide.append(dot)
  return dot
})
for(const [i,stop] of STOPS.entries()){
  const b=document.createElement('button'),label=document.createElement('span')
  const name=document.createElement('b'),note=document.createElement('small')
  name.textContent=stop.name;note.textContent=stop.note
  label.append(name,note);b.append(label)
  b.addEventListener('click',()=>{
    $('#routeDialog').close();jump(i)
  })
  $('#stops').append(b)
}
for(const dialog of document.querySelectorAll('dialog')){
  dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close())
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect()
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
  })
  dialog.addEventListener('close',()=>{
    last=0;prevDraw=-1
    if(started&&!slides)(viewing?(dialog.id==='photoDialog'?$('#viewPhoto'):menuButton):canvas).focus({preventScroll:true})
  })
}
$('#start').addEventListener('click',()=>{
  started=true;body.classList.remove('cover')
  if(!slides)canvas.focus({preventScroll:true})
  setTimeout(()=>$('#hint').classList.add('faded'),6700)
  last=0;prevDraw=-1
})
$('#previous').addEventListener('click',()=>jump(Math.max(0,stage-1)))
$('#next').addEventListener('click',()=>jump((stage+1)%STOPS.length))
$('#help').addEventListener('click',()=>openModal('#helpDialog'))
$('#route').addEventListener('click',()=>openModal('#routeDialog'))
$('#auto').addEventListener('click',switchAuto)
$('#speed').addEventListener('click',()=>{
  pace=(pace+1)%paces.length
  $('#speed span').textContent=paces[pace]+'×'
  $('#speed').setAttribute('aria-label','自動歩行の速度：'+paces[pace]+'倍')
})
$('#center').addEventListener('click',face)
const lensButton=$('#lens'),lensValue=$('#lensValue')
function setLens(value,immediate=false){
  targetLens=boundedLens(value)
  if(immediate||reduced)view.zoom=targetLens
  const label=lensLabel(targetLens)
  if(lensValue.textContent!==label){
    lensValue.textContent=label
    lensButton.setAttribute('aria-label','画角 '+label+'。押すと切り替え')
  }
  activeUntil=performance.now()+360
  prevDraw=-1
}
lensButton.addEventListener('click',()=>setLens(nextLens(targetLens)))
const audioButton=$('#audio'),volumeSlider=$('#volume')
const volumeToggle=$('#volumeToggle'),volumePanel=$('#volumePanel')
const volumeKey='yakushima-walk.volume'
let volume=100
try {
  const saved=localStorage.getItem(volumeKey)
  if(saved!==null&&/^(?:[0-9]{1,2}|100)$/.test(saved))volume=Number(saved)
}catch{/* Storage can be unavailable in an embedded or private browser. */}
function displayVolume(){
  const percent=volume+'%'
  $('#volumeValue').textContent=percent
  volumeSlider.setAttribute('aria-valuetext',percent)
}
volumeSlider.value=volume
displayVolume()
function setVolumePanel(open){
  volumePanel.hidden=!open
  volumeToggle.setAttribute('aria-expanded',String(open))
}
volumeToggle.addEventListener('click',()=>setVolumePanel(volumePanel.hidden))
document.addEventListener('pointerdown',e=>{
  if(!volumePanel.hidden&&!volumePanel.contains(e.target)&&!volumeToggle.contains(e.target))setVolumePanel(false)
})
volumeSlider.addEventListener('input',()=>{
  volume=volumeSlider.valueAsNumber
  displayVolume()
  sound?.setVolume(volume)
})
volumeSlider.addEventListener('change',()=>{
  try {localStorage.setItem(volumeKey,String(volume))}catch{/* No storage needed for this visit. */}
})
function showAudio(on){
  audible=on
  audioButton.setAttribute('aria-pressed',String(on))
  audioButton.removeAttribute('aria-busy')
  audioButton.title='自然音のオン・オフ'
  $('#audio use').setAttribute('href',on?'#ic-volume':'#ic-muted')
}
function muteSound(immediately=false){
  audioAttempt++;requested=false
  sound?.stop(immediately)
  showAudio(false)
}
function interrupted(){
  audioAttempt++;requested=false
  showAudio(false)
  announce('自然音が止まりました','音のボタンを押すと、もう一度再生できます。')
}
audioButton.addEventListener('click',async()=>{
  if(requested){muteSound();return}
  requested=true
  const attempt=++audioAttempt
  audioButton.setAttribute('aria-busy','true')
  audioButton.title='自然音を準備中（もう一度押すと中止）'
  $('#audio use').setAttribute('href','#ic-audio-loading')
  try {
    sound??=soundscape(interrupted,volume)
    await sound.play(view.z,view.yaw,view.offset)
    if(attempt===audioAttempt)showAudio(true)
  }catch{
    if(attempt!==audioAttempt)return
    muteSound(true)
    announce('自然音を再生できません','もう一度タップしてみてください。')
  }
})
let photoPending=false
$('#photo').addEventListener('click',async()=>{
  if(!renderer||photoPending||slides)return
  halt()
  const imageView={...view,still:true},frameClock=clock,locationName=STOPS[stage]?.name||'白谷雲水峡'
  photoPending=true
  const photoButtons=[$('#photo'),$('#viewPhoto')]
  for(const button of photoButtons){
    button.setAttribute('aria-busy','true')
    button.title='風景を準備中'
    button.querySelector('use').setAttribute('href','#ic-audio-loading')
  }
  let timer
  try{
    if(renderer.preparePhoto){
      // Let the actual terrain and trees arrive on a direct jump to the
      // summit, without holding ordinary trail photos or the walk itself.
      const budget=imageView.z>525?2180:imageView.z>233&&imageView.z<389?1530:630
      await Promise.race([
        renderer.preparePhoto(imageView.z),
        new Promise(resolve=>{timer=setTimeout(resolve,budget)})
      ])
    }
    if(slides)return
    renderer.quality(1)
    try{
      try{renderer.draw({...imageView,capture:true},frameClock)}
      catch{renderer.draw(imageView,frameClock)}
    }finally{
      renderer.quality(quality)
      prevDraw=-1
    }
    const fromTerrain=renderer.showsRealSummit(imageView.z)
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95))
    if(!blob||slides){if(!slides)announce('撮影できませんでした');return}
    if(photoUrl)URL.revokeObjectURL(photoUrl)
    $('#photoTerrainCredit').hidden=!fromTerrain
    photoUrl=URL.createObjectURL(fromTerrain?withTerrainAttribution(blob):blob)
    $('#snapshot').src=photoUrl
    $('#save').href=photoUrl
    $('#save').download='屋久島-'+locationName+'-'+Date.now()+'.jpg'
    openModal('#photoDialog')
  }catch{announce('撮影できませんでした','景色が表示されてから、もう一度お試しください。')}
  finally{
    clearTimeout(timer)
    photoPending=false
    for(const button of photoButtons){
      button.removeAttribute('aria-busy')
      button.title='風景を撮る'
      button.querySelector('use').setAttribute('href','#ic-photo')
    }
  }
})

function canLook(){return started&&!slides&&!document.querySelector('dialog[open]')}
function canWalk(){return canLook()&&!viewing}
function setViewing(next){
  if(next&&!canLook())return
  if(next===viewing)return
  halt()
  setVolumePanel(false)
  viewing=next
  body.classList.toggle('viewing',next)
  menuButton.setAttribute('aria-expanded',String(!next))
  menuButton.querySelector('use').setAttribute('href',next?'#ic-menu-show':'#ic-menu-hide')
  $('#menuLabel').textContent=next?'メニュー表示':'メニュー非表示'
  $('#observerControls').hidden=!next
  if(started&&!slides){
    const focused=document.activeElement
    if(menuButton===focused||focused?.closest('#fieldMenu,#hud,#observerControls,#helpDialog'))menuButton.focus({preventScroll:true})
    else canvas.focus({preventScroll:true})
  }
  prevDraw=-1
}
menuButton.addEventListener('click',()=>{setViewing(!viewing);menuButton.focus({preventScroll:true})})
$('#viewFromHelp').addEventListener('click',()=>{
  $('#helpDialog').close()
  setViewing(true);menuButton.focus({preventScroll:true})
})
$('#viewPhoto').addEventListener('click',()=>$('#photo').click())
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&!volumePanel.hidden){
    e.preventDefault();setVolumePanel(false);volumeToggle.focus();return
  }
  if(!canLook()||e.metaKey||e.altKey||e.ctrlKey||e.target===volumeSlider)return
  if(e.code==='KeyH'&&!e.repeat){e.preventDefault();setViewing(!viewing);return}
  if(viewing&&e.code==='Escape'){e.preventDefault();setViewing(false);return}
  if(viewing&&(moves.includes(e.code)||e.code==='Space'&&!e.target.closest('button'))){e.preventDefault();return}
  if(e.code==='Space'&&!e.target.closest('button')){
    e.preventDefault();if(!e.repeat)switchAuto()
  }else if(moves.includes(e.code)){
    e.preventDefault()
    if(automatic)auto(false)
    keys.add(e.code)
  }else if(e.code==='KeyQ'||e.code==='KeyE'){
    e.preventDefault();keys.add(e.code)
  }else if(e.code==='Escape')halt()
  else if(e.code==='KeyR')face()
  else if(e.code==='KeyZ'&&!e.repeat){e.preventDefault();setLens(nextLens(targetLens))}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',halt)
document.addEventListener('visibilitychange',()=>{
  halt();last=0
  if(document.hidden&&sound)muteSound(true)
})
window.addEventListener('pagehide',()=>{if(sound)muteSound(true)})
const touchGeometry=pts=>({
  x:(pts[0].x+pts[1].x)*.5,y:(pts[0].y+pts[1].y)*.5,
  span:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)
})
const normalizedPoint=(p,r)=>({x:(p.x-r.left)/r.width,y:(p.y-r.top)/r.height})
function zoomFromPoint(before,after,to,r){
  const t=clamp(view.pitch+cameraRise(view.z),-1.42,1.42)
  const delta=zoomAnchor(normalizedPoint(before,r),normalizedPoint(after,r),view.zoom,to,t,r.width,r.height)
  aim(delta.yaw,delta.pitch)
  setLens(to,true)
}
canvas.addEventListener('pointerdown',e=>{
  if(!canLook()||e.button!==0||lookPoints.size>=2)return
  if(lookPoints.size&&(e.pointerType!=='touch'||look?.type!=='touch'))return
  canvas.setPointerCapture(e.pointerId)
  canvas.focus({preventScroll:true})
  const p={id:e.pointerId,type:e.pointerType,x:e.clientX,y:e.clientY}
  lookPoints.set(e.pointerId,p)
  if(lookPoints.size===1){look=p;return}
  const shape=touchGeometry([...lookPoints.values()])
  setLens(view.zoom,true)
  pinch={...shape,initial:shape.span,zoom:view.zoom}
})
canvas.addEventListener('pointermove',e=>{
  const p=lookPoints.get(e.pointerId)
  if(!p)return
  if(pinch){
    p.x=e.clientX;p.y=e.clientY
    const next=touchGeometry([...lookPoints.values()])
    if(pinch.initial<12&&next.span>=12){
      pinch={...next,initial:next.span,zoom:view.zoom}
      return
    }
    const to=pinchLens(pinch.zoom,pinch.initial,next.span)
    zoomFromPoint(pinch,next,to,canvas.getBoundingClientRect())
    pinch={...pinch,...next}
    return
  }
  const scale=Math.min(.008,3.28/Math.min(innerWidth,innerHeight))*dragGain(view.zoom)
  aim((p.x-e.clientX)*scale,(e.clientY-p.y)*scale)
  p.x=e.clientX;p.y=e.clientY
})
canvas.addEventListener('wheel',e=>{
  if(!canLook()||e.ctrlKey||e.metaKey||pinch||!e.deltaY)return
  e.preventDefault()
  const point={x:e.clientX,y:e.clientY}
  const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  zoomFromPoint(point,point,boundedLens(view.zoom*Math.exp(clamp(-pixels*.00165,-.28,.28))),canvas.getBoundingClientRect())
},{passive:false})
pad.addEventListener('pointerdown',e=>{
  if(!canWalk()||stick!==null)return
  auto(false)
  pad.setPointerCapture(e.pointerId)
  stick=e.pointerId
  steer(e)
})
function steer(e){
  if(stick!==e.pointerId)return
  const b=pad.getBoundingClientRect(),r=b.width*.32
  const dx=(e.clientX-b.left-b.width*.5)/r,dy=(e.clientY-b.top-b.height*.5)/r
  const f=Math.max(1,Math.hypot(dx,dy))
  side=Math.abs(dx/f)<.14?0:dx/f
  along=Math.abs(dy/f)<.1?0:-dy/f
  $('#pad i').style.transform='translate('+side*r+'px,'+(-along*r)+'px)'
}
pad.addEventListener('pointermove',steer)
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  pad.addEventListener(type,e=>{if(stick===e.pointerId)stopStick()})
  canvas.addEventListener(type,e=>{
    if(!lookPoints.delete(e.pointerId))return
    pinch=null;look=lookPoints.values().next().value??null
  })
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();showSlides()})
window.addEventListener('resize',()=>{prevDraw=-1;activeUntil=performance.now()+400})

function frame(now) {
  if(slides)return
  if(document.hidden||document.querySelector('dialog[open]')){
    last=0;requestAnimationFrame(frame);return
  }
  const dt=last?Math.min((now-last)/1000,.25):0
  last=now;clock+=dt
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  const direction=automatic?1:clamp(along+axis('KeyW','KeyS')+axis('ArrowUp','ArrowDown'),-1,1)
  const across=automatic?0:clamp(side+axis('KeyD','KeyA')+axis('ArrowRight','ArrowLeft'),-1,1)
  const turn=axis('KeyE','KeyQ')
  if(turn)aim(dt*turn*1.64*dragGain(view.zoom),0)
  const walking=started&&!!(direction||across)
  const nextZoom=lensFrame(view.zoom,targetLens,dt,reduced)
  const moving=walking||turn||look||nextZoom!==view.zoom||now<activeUntil
  view.zoom=nextZoom
  if(walking){
    const z=view.z,offset=view.offset
    const rate=automatic?paces[pace]:1
    if(automatic)advance(view,dt,1,0,rate)
    else advanceManual(view,dt,direction,across)
    const lateral=automatic?view.offset-offset:path(view.z)+view.offset-path(z)-offset
    const distance=Math.hypot((view.z-z)/rate,lateral)
    const previousPhase=phase
    phase+=distance*3.86
    if(!reduced)view.step=Math.sin(phase*2)*.024
    if(audible)sound.update(view.z,view.yaw,view.offset,stepContact(previousPhase,phase))
    updateStage()
  }else{
    view.step*=.76
    if(audible)sound.update(view.z,view.yaw,view.offset)
  }
  if(moving&&dt>0&&dt<.245){
    samples++
    if(dt>.043)slowFrames++
    if(dt>.031)lateFrames++
    if(samples>=55){
      const retina=devicePixelRatio>1.5&&canvas.width*canvas.height>1_245_000&&matchMedia('(pointer: fine)').matches
      const revised=tuneDisplay(quality,settled,samples,slowFrames,lateFrames,retina)
      if(revised.scale!==quality){quality=revised.scale;renderer.quality(quality)}
      settled=revised.settled;samples=slowFrames=lateFrames=0
    }
  }
  const interval=moving?0:reduced?1000:renderer?.activeRill?.()?42:view.z<132?58:121
  if(prevDraw<0||now-prevDraw>=interval){
    try { renderer.draw(view,clock);prevDraw=now }
    catch(error){console.warn(error);showSlides();return}
  }
  requestAnimationFrame(frame)
}

async function enterForest(){
  bootDevice()
  try{
    // Paint the cover before synchronous WebGL setup and initial geometry.
    await paintOpportunity()
    renderer=createRenderer(canvas)
    bootDrawing()
    await paintOpportunity()
    if(slides)return
    updateStage();face()
    renderer.draw(view,0)
    if(canvas.getContext('webgl2')?.isContextLost())throw Error('WebGL context lost')
    bootFirstFrame()
    await paintOpportunity()
    if(slides)return
    bootMaterials(renderer.ready)
    requestAnimationFrame(frame)
  }catch(error){
    console.warn(error);showSlides()
  }
}
enterForest()
