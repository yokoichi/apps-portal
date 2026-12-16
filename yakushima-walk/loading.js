// Boot is a status report, not a timer animation: every milestone follows
// a real signal from the entrance scene. The static link never needs JS.
const body=document.body
const entry=document.querySelector('#walkEntry')
const title=document.querySelector('#bootTitle')
const detail=document.querySelector('#bootDetail')
const start=document.querySelector('#start')
const startText=start.querySelector('span')
const retry=document.querySelector('#loadRetry')
const launch=document.querySelector('#launchActions')
const OPTIONAL_BUDGET=2600
let optionalClock=0
const copy={
  device:['3D表示を確認中','このブラウザで散策を始められるか確認しています。'],
  drawing:['白谷広場を描画中','まずは渓流沿いの入口を表示します。'],
  materials:['森の質感と光を読み込み中','素材がそろう前でも歩き始められます。'],
  ready:['散策の準備ができました','自然音は、歩きはじめてからでもオンにできます。'],
  basic:['基本の表示で歩けます','質感を読み込めたものから、散策中に反映します。'],
  slides:['静止画で散策できます','3Dを表示できない環境でも、11地点を巡れます。'],
  unavailable:['3Dを読み込めませんでした','ページを読み直すか、太鼓岩の静止画をご覧ください。']
}
let slowEntry=setTimeout(()=>{
  if(body.dataset.loading!=='network')return
  title.textContent='3Dの読み込みに時間がかかっています'
  detail.textContent='待っている間も、太鼓岩の静止画をご覧いただけます。'
  retry.hidden=false
},7000)
entry.addEventListener('error',()=>{
  if(body.dataset.loading==='network')stage('unavailable')
},{once:true})

function stage(next,extra){
  if(next!=='network'){clearTimeout(slowEntry);slowEntry=0}
  body.dataset.loading=next
  const [label,message]=copy[next]
  title.textContent=label
  detail.textContent=extra||message
  start.hidden=next==='unavailable'
  retry.hidden=next!=='unavailable'
  const open=['materials','ready','basic','slides'].includes(next)
  launch.setAttribute('aria-busy',String(!open&&next!=='unavailable'))
  start.disabled=!open
  startText.textContent=next==='slides'?'静止画で巡る':open?'歩きはじめる':
    next==='unavailable'?'3Dを開始できません':'準備しています'
}
function stopOptional(){
  clearTimeout(optionalClock)
  optionalClock=0
}
export function bootDevice(){stage('device')}
export function bootDrawing(){stage('drawing')}
export function bootFirstFrame(){body.dataset.firstFrame='true'}
// Two rAFs give the browser a paint opportunity between callbacks. They
// pause naturally if the page is hidden; no time-based splash delay.
export function paintOpportunity(){
  return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
}
export function bootSlides(){stopOptional();stage('slides')}
export function bootMaterials(readiness){
  let settled=false
  const finish=ok=>{
    settled=true
    stopOptional()
    if(!body.classList.contains('cover')||body.dataset.loading==='slides')return
    stage(ok?'ready':'basic',ok?null:'一部の素材を読み込めませんでした。散策は続けられます。')
  }
  Promise.resolve(readiness).then(value=>finish(value===true),()=>finish(false))
  queueMicrotask(()=>{
    if(settled||body.dataset.loading==='slides')return
    stage('materials')
    optionalClock=setTimeout(()=>stage('basic'),OPTIONAL_BUDGET)
  })
}
start.addEventListener('click',stopOptional)
