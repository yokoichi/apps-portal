// User-triggered field recording mix. No audio payloads at launch.
import {smooth} from './trail.js?v=7'
import {WATER_SEED} from './sound-seed.js?v=20261219.1'
import {soundField,stitchLoop,footSurface,WATER_SECTIONS,WIND_SECTIONS,upcomingWater,upcomingWind,birdAnchor,birdBalance} from './sound-field.js?v=20261219.1'
import {buildFootstepSamples,footVariants,recordedStepSpans} from './footsteps.js?v=20261219.1'

// The local CC BY bank and CC0 fallback share protected slot boundaries.
// Both contain whole, unpitched phrases with quiet edges.
const CALLS=[
  [.20000,2.70000], [3.16499,3.19000], [6.61998,3.55000], [10.43497,3.14000],
  [13.83995,1.70000], [15.80494,1.70000]
]
const CALL_END=CALLS.at(-1)[0]+CALLS.at(-1)[1]
export function soundscape(onInterrupted,volume=100) {
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)throw Error('Web Audio')
  const ctx=new AC(),master=ctx.createGain(),level=ctx.createGain(),limiter=ctx.createDynamicsCompressor()
  const gainFor=percent=>(Math.min(100,Math.max(0,percent))/100)**1.6
  limiter.threshold.value=-12
  limiter.knee.value=12
  limiter.ratio.value=5
  limiter.attack.value=.009
  limiter.release.value=.18
  level.gain.value=gainFor(volume)
  limiter.connect(level);level.connect(master)
  master.gain.value=0;master.connect(ctx.destination)
  const goal=new WeakMap()
  function drive(parameter,value,at,constant,epsilon=.001){
    let previous=goal.get(parameter)
    if(previous===undefined||Math.abs(previous-value)>epsilon||(value===0&&previous!==0)){
      parameter.setTargetAtTime(value,at,constant)
      goal.set(parameter,value)
    }
  }
  const noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  function airBand(frequency,Q){
    const wave=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    wave.buffer=noise;wave.loop=true
    filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=Q
    gain.gain.value=0;wave.connect(filter);filter.connect(gain);gain.connect(limiter)
    wave.start(0,Math.random()*3.5)
    return (value,t)=>drive(gain.gain,value,t,.49,.00016)
  }
  const air=airBand(235,.91),leaves=airBand(470,.79)
  const birdsGain=ctx.createGain(),birdTone=ctx.createBiquadFilter()
  birdTone.type='highshelf';birdTone.frequency.value=3290;birdTone.gain.value=-2.4
  birdsGain.gain.value=.93;birdsGain.connect(birdTone);birdTone.connect(limiter)
  let nextBird=Infinity,nextLayer=0,birdCountry=false,lastPhrase=-1
  let riverBuffer,riverJob,birdBank,birdJob,activeBird,stepJob,realSteps
  const windJobs=new Map(),windBuffers=new Map(),windArrived=new Map()
  const closeBuffers=new Map(),closeJobs=new Map(),failedClose=new Set()
  const retryAt=new Map(),retries=new Set()
  function recoverable(error) {
    const status=error?.status
    return error instanceof TypeError||error?.name==='TimeoutError'||
      error?.name==='AbortError'||status===429||status>=500
  }
  function allowRetry(key,error) {
    // One opportunistic retry on a transient connection, not a new
    // request every audio tick or an endless retry for a missing asset.
    if(!retries.has(key)&&recoverable(error))retryAt.set(key,ctx.currentTime+5.8)
  }
  function takeRetry(key,t) {
    const after=retryAt.get(key)
    if(after===undefined||t<after)return false
    retryAt.delete(key);retries.add(key)
    return true
  }
  let seedJob,seedMain,seedFall
  let intent=0,started=false,fade,releaseRoute,activeTime=0,previousZ=null,jumpedAt=-Infinity
  const stepBanks=new Map(),recentSteps=new Set()
  async function read(name,revision='',priority='auto',timeout=7000){
    const file=new URL('./sound/'+name+'.m4a'+(revision?'?v='+revision:''),import.meta.url)
    const response=await fetch(file,{credentials:'omit',priority,signal:AbortSignal.timeout?.(timeout)})
    if(!response.ok)throw Object.assign(Error('Field recording unavailable'),{status:response.status})
    return ctx.decodeAudioData(await response.arrayBuffer())
  }
  function loopBuffer(raw,range,only){
    const r=raw.sampleRate
    const left=Math.round((range?.[0]??0)*r)+Math.round(.050*r)
    const right=Math.min(raw.length,Math.round((range?.[1]??raw.duration)*r))-Math.round(.062*r)
    const channels=only===undefined?Math.min(2,raw.numberOfChannels):1
    const out=Array.from({length:channels},(_,k)=>stitchLoop(raw.getChannelData(only??k),left,right,Math.round(.72*r)))
    if(!out[0].length)throw Error('Incomplete water recording')
    // Downmix these nearly coincident source tracks before positioning.
    // Otherwise a stereo panner partially sums both channels when turning.
    const buffer=ctx.createBuffer(1,out[0].length,r),y=buffer.getChannelData(0)
    for(let i=0;i<y.length;i++)y[i]=channels===2?.5*(out[0][i]+out[1][i]):out[0][i]
    return buffer
  }
  function prepareSeed(){
    if(!seedJob)seedJob=(async()=>{
      const packed=Uint8Array.from(atob(WATER_SEED),v=>v.charCodeAt(0))
      const raw=await ctx.decodeAudioData(packed.buffer)
      if(raw.numberOfChannels!==2||raw.duration<5)throw Error('Short water fallback unavailable')
      seedMain=loopBuffer(raw,undefined,0)
      seedFall=loopBuffer(raw,undefined,1)
      return true
    })()
    return seedJob
  }
  function getRiver(priority='high'){
    return riverJob??=read('brook-start','1',priority,13400).catch(error=>{
      // A working short clip is better than another large request on
      // a stalled link, but the fallback is not a successful download.
      // Keep it playing while allowing a long take on reconnect.
      if(seedMain&&(error?.name==='TimeoutError'||error?.name==='AbortError'))throw error
      return read('river','','low',8900)
    }).then(raw=>riverBuffer=loopBuffer(raw)).catch(error=>{
      riverJob=null
      if(seedMain)allowRetry('brook',error)
      throw error
    })
  }
  function prepareCloseWater(key){
    if(!key)return Promise.resolve(true)
    if(!closeJobs.has(key)){
      closeJobs.set(key,read(WATER_SECTIONS[key],'1','auto',9800).then(raw=>{
        closeBuffers.set(key,loopBuffer(raw))
        return true
      }).catch(error=>{
        failedClose.add(key);allowRetry('water/'+key,error)
        return false
      }))
    }
    return closeJobs.get(key)
  }
  function prepareWind(key){
    if(!windJobs.has(key))windJobs.set(key,read(WIND_SECTIONS[key],'1','low',12000).then(raw=>{
      windBuffers.set(key,loopBuffer(raw));windArrived.set(key,ctx.currentTime)
    }).catch(error=>{allowRetry('wind/'+key,error);return false}))
  }
  function prepareSteps(){
    if(!stepJob)stepJob=read('steps-field','2','low',11200).then(raw=>{
      const spans=recordedStepSpans(raw.sampleRate,raw.length)
      if(spans.length!==18)throw Error('Incomplete recorded footsteps')
      const next=new Map()
      const source=raw.getChannelData(0)
      for(const {surface,from,to} of spans){
        const b=ctx.createBuffer(1,to-from,raw.sampleRate),y=b.getChannelData(0)
        y.set(source.subarray(from,to))
        // Retain true silence immediately at the boundaries after AAC.
        for(let i=0;i<64;i++){y[i]*=i/64;y[y.length-1-i]*=i/64}
        if(!next.has(surface))next.set(surface,[])
        next.get(surface).push(b)
      }
      realSteps=next
    }).catch(()=>{stepJob=null})
  }
  function prepareBirds(){
    function complete(buffer) {
      if(buffer.duration<CALL_END-.004)throw Error('Incomplete bird recording')
      return buffer
    }
    if(!birdJob)birdJob=read('birds-yakushima','1','low',11000).then(complete)
      .catch(error=>{
        // Retry one interrupted transfer when still in bird habitat.
        // The older compatible recording can also cover a missing or
        // unsupported primary file, without truncating a phrase.
        if(recoverable(error)&&!retries.has('birds'))throw error
        return read('birds-phrases','','low',9400).then(complete)
      })
      .then(buffer=>{birdBank=buffer})
      .catch(error=>{allowRetry('birds',error);return false})
  }
  function fieldLayer(resolve){
    const filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.()
    filter.type='lowpass';filter.Q.value=.54
    filter.frequency.value=1950;gain.gain.value=0;filter.connect(gain)
    if(pan){gain.connect(pan);pan.connect(limiter)}
    else gain.connect(limiter)
    let active=null,quiet=Infinity
    function retire(entry,at){
      if(!entry)return
      entry.input.gain.setTargetAtTime(0,at,.17)
      entry.node.stop(at+.90)
    }
    function open(buffer,at){
      const node=ctx.createBufferSource(),input=ctx.createGain()
      node.buffer=buffer;node.loop=true;input.gain.value=0
      node.connect(input);input.connect(filter)
      node.onended=()=>{node.disconnect();input.disconnect()}
      node.start(at,Math.random()*buffer.duration)
      input.gain.setTargetAtTime(1,at,.19)
      const prev=active
      active={node,input,buffer}
      retire(prev,at)
    }
    return (mix,t,redirect=false)=>{
      if(mix.gain>.0015){
        quiet=t
        // Use the original recording as a soft provisional layer on a
        // slow connection, then blend without a hole or a hard swap.
        const buffer=resolve()
        if(buffer&&active?.buffer!==buffer)open(buffer,t)
      }else if(active&&t-quiet>3.45){retire(active,t);active=null}
      drive(filter.frequency,mix.hz,t,redirect?.22:.37,26)
      if(pan)drive(pan.pan,mix.pan,t,redirect?.18:.34,.012)
      const floor=mix.gain<.0015?0:mix.gain
      const fade=redirect?floor<.002?.18:.29:.49
      drive(gain.gain,floor,t,fade)
    }
  }
  const wet=Object.fromEntries(['brook','fall','ford','seep'].map(k=>[k,fieldLayer(()=>closeBuffers.get(k)||(k==='fall'?seedFall:null)||riverBuffer||seedMain)]))
  const breeze=Object.fromEntries(['canopy','ridge'].map(k=>[k,fieldLayer(()=>windBuffers.get(k))]))
  function birdCall(at,yaw,forest,z,position){
    const R=Math.random
    const i=lastPhrase<0?Math.floor(CALLS.length*R()):
      (lastPhrase+1+Math.floor((CALLS.length-1)*R()))%CALLS.length
    lastPhrase=i
    const [offset,length]=CALLS[i],end=at+length,first=at+.109
    const node=ctx.createBufferSource(),voice=ctx.createGain(),cut=ctx.createGain()
    const pan=ctx.createStereoPanner?.(),azimuth=(R()<.5?-1:1)*(.48+R()*.90)
    const anchor=birdAnchor(z,position,azimuth,10.5+R()*6.7)
    // Keep the call a little off centre without pushing it into one ear.
    // Its timing and gain stay intact as the walker leaves this habitat.
    const strength=(.62+.16*R())*(.49+.51*Math.sqrt(forest))*(z<122?.70:1)
    voice.gain.setValueAtTime(0,at)
    voice.gain.linearRampToValueAtTime(strength,first)
    voice.gain.setValueAtTime(strength,end-.225)
    voice.gain.linearRampToValueAtTime(0,end-.015)
    node.buffer=birdBank;node.connect(voice);voice.connect(cut)
    if(pan){pan.pan.value=birdBalance(z,position,yaw,anchor);cut.connect(pan);pan.connect(birdsGain)}
    else cut.connect(birdsGain)
    const call={node,cut,pan,anchor,until:end}
    activeBird=call
    node.onended=()=>{
      node.disconnect();voice.disconnect();cut.disconnect();pan?.disconnect()
      if(activeBird===call)activeBird=null
    }
    node.start(at,offset,length)
    return end+6.8+R()*6.75
  }
  function endBird(immediately){
    nextBird=Infinity;birdCountry=false
    const call=activeBird
    if(!call)return
    activeBird=null
    const now=ctx.currentTime
    // A separate cut gain fades from 1 even on browsers without
    // cancelAndHoldAtTime; the scheduled chirp shape is never rewritten.
    const v=call.cut.gain
    if(immediately)v.setValueAtTime(0,now)
    else v.setTargetAtTime(0,now,.012)
    call.node.stop(immediately?now:now+.094)
  }
  const lastStep=new Map()
  const stepGain=ctx.createGain()
  stepGain.gain.value=.32;stepGain.connect(limiter)
  let footCursor=0
  const footSides=[-.077,.077].map(p=>{
    const pan=ctx.createStereoPanner?.()
    if(!pan)return stepGain
    pan.pan.value=p;pan.connect(stepGain)
    return pan
  })
  function step(t,z,offset){
    const s=footSurface(z,offset),recorded=realSteps?.get(s),total=recorded?.length??footVariants[s]
    const previous=lastStep.get(s)
    const i=(previous===undefined?Math.floor(Math.random()*total):
      (previous+1+Math.floor(Math.random()*(total-1)))%total)
    lastStep.set(s,i)
    let buffer=recorded?.[i]
    if(!buffer){
      const key=s+i
      if(!stepBanks.has(key)){
        const samples=buildFootstepSamples(ctx.sampleRate,s,i),bank=ctx.createBuffer(1,samples.length,ctx.sampleRate)
        bank.getChannelData(0).set(samples);stepBanks.set(key,bank)
      }
      buffer=stepBanks.get(key)
    }
    const node=ctx.createBufferSource()
    node.buffer=buffer
    node.connect(footSides[footCursor]);recentSteps.add(node)
    footCursor^=1
    node.onended=()=>{node.disconnect();recentSteps.delete(node)}
    node.start(t+.008)
  }
  function useMediaRoute(){
    try {
      const route=navigator.audioSession
      if(!route||route.type==='playback')return
      const previous=route.type
      route.type='playback'
      releaseRoute=()=>{if(route.type==='playback')route.type=previous}
    }catch{/* Older browsers use their default audio route. */}
  }
  function release(){
    try{releaseRoute?.()}catch{/* A disappearing page can lose its session. */}
    releaseRoute=null
    if(ctx.state!=='closed')ctx.suspend().catch(()=>{})
  }
  function stop(immediately=false){
    intent++;started=false
    clearTimeout(fade)
    endBird(immediately||ctx.state!=='running')
    const now=ctx.currentTime
    for(const node of recentSteps)node.stop(immediately?now:now+.090)
    master.gain.cancelScheduledValues(now)
    if(immediately||ctx.state!=='running'){master.gain.setValueAtTime(0,now);release()}
    else{master.gain.setTargetAtTime(0,now,.026);fade=setTimeout(release,176)}
  }
  async function play(z,yaw,offset=0){
    const token=++intent
    clearTimeout(fade)
    useMediaRoute()
    let timer
    try{
      // Resume on the trusted click stack, not after a timer or request.
      await Promise.race([ctx.resume(),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(new Error('Audio output not ready')),1700)
      })])
      if(token!==intent)return
      if(ctx.state!=='running')throw Error('Audio output not running')
      clearTimeout(timer)
      for(const key of failedClose){
        closeJobs.delete(key);retryAt.delete('water/'+key)
      }
      failedClose.clear()
      const priorityWater=upcomingWater(z)??'ford'
      retryAt.delete('brook')
      const essential=getRiver()
      // The two short CC0 takes are decoded only on a trusted click.
      // They make the river and falls audible even if a low-bandwidth
      // tab is still downloading all the landscape. Longer takes blend
      // in on arrival without interrupting a playing loop.
      try{
        if(!riverBuffer&&!seedMain)await Promise.any([essential,prepareSeed()])
        else essential.catch(()=>{})
      }catch(error){
        if(token!==intent)return
        if(!await prepareCloseWater(priorityWater))throw error
        riverBuffer=closeBuffers.get(priorityWater)
      }
      if(token!==intent)return
      if(ctx.state!=='running')throw Error('Audio output interrupted')
      nextLayer=0;nextBird=Infinity;birdCountry=false;activeTime=ctx.currentTime;previousZ=z;jumpedAt=-Infinity
      update(z,yaw,offset)
      const now=ctx.currentTime
      master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(.84,now,.14)
      started=true
      // Put the nearby river first in the enhancement queue. Recorded
      // steps can catch up, since the quiet footsteps already work;
      // bird and wind recordings are requested on approach to the trees.
      prepareCloseWater(upcomingWater(z)).then(()=>{if(token===intent)prepareSteps()})
    }finally{clearTimeout(timer)}
  }
  ctx.addEventListener('statechange',()=>{
    if(started&&ctx.state!=='running'){stop(true);onInterrupted?.()}
  })
  function update(z,yaw,offset=0,contact=false){
    const t=ctx.currentTime
    if(contact)step(t,z,offset)
    if(t<nextLayer)return
    nextLayer=t+.11
    // Walking never covers this distance between sound updates. A
    // waypoint jump should lose the old bank fairly quickly, but an
    // ordinary turn or steps around a bend still get the longer fade.
    if(previousZ!==null&&Math.abs(z-previousZ)>11.0)jumpedAt=t
    previousZ=z
    const redirect=t-jumpedAt<.68
    const field=soundField(z,yaw,offset)
    for(const [name,driveLayer] of Object.entries(wet))driveLayer(field[name],t,redirect)
    if(z<104&&takeRetry('brook',t))getRiver('low').catch(()=>{})
    const nextWater=upcomingWater(z)
    if(nextWater){
      if(takeRetry('water/'+nextWater,t)){closeJobs.delete(nextWater);failedClose.delete(nextWater)}
      if(!closeJobs.has(nextWater))prepareCloseWater(nextWater)
    }
    for(const key of upcomingWind(z)){
      if(takeRetry('wind/'+key,t))windJobs.delete(key)
      if(!windJobs.has(key))prepareWind(key)
    }
    if(z>86&&z<520){
      if(takeRetry('birds',t))birdJob=null
      if(!birdJob)prepareBirds()
    }
    for(const [name,driveLayer] of Object.entries(breeze))driveLayer(field[name],t,redirect)
    const ridgeIn=smooth(0,2.1,t-(windArrived.get('ridge')??Infinity))
    const canopyIn=smooth(0,2.1,t-(windArrived.get('canopy')??Infinity))
    const textured=Math.max(canopyIn*field.forest,ridgeIn*field.exposed)
    const phase=t-activeTime,breath=.62+.23*Math.sin(phase*.51)+.105*Math.sin(phase*1.26+.4)+.045*Math.sin(phase*.127+1.5)
    air(field.wind*breath*(1-.61*textured),t)
    leaves((.0025+.0055*field.forest+.005*field.exposed)*(.61+.39*breath)*(1-.69*textured),t)
    if(activeBird&&t>=activeBird.until)activeBird=null
    if(activeBird?.pan)drive(activeBird.pan.pan,birdBalance(z,offset,yaw,activeBird.anchor),t,.33,.012)
    const was=birdCountry
    birdCountry=field.birdCover>(was?.22:.33)
    if(!birdCountry)nextBird=Infinity
    else if(!was)nextBird=t+1.55+1.45*Math.random()
    if(birdCountry&&t>=nextBird&&!activeBird&&birdBank)
      nextBird=birdCall(t+.047,yaw,field.birdCover,z,offset)
  }
  function setVolume(percent){level.gain.setTargetAtTime(gainFor(percent),ctx.currentTime,.052)}
  return {play,stop,update,setVolume}
}
