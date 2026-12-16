// User-triggered positional sound. Recorded water and birds, synthesized air and footfalls.
import {smooth,band,waterProximity} from './trail.js?v=4'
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
  const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  function source(frequency,Q,level=0) {
    const wave=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
    const gain=ctx.createGain()
    wave.buffer=noise;wave.loop=true
    filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=Q
    gain.gain.value=level
    wave.connect(filter);filter.connect(gain)
    let panner
    if(ctx.createStereoPanner){panner=ctx.createStereoPanner();gain.connect(panner);panner.connect(limiter)}
    else gain.connect(limiter)
    wave.start(0,Math.random()*2.9)
    return (value,pan=0)=>{
      gain.gain.setTargetAtTime(value,ctx.currentTime,.26)
      if(panner)panner.pan.setTargetAtTime(pan,ctx.currentTime,.21)
    }
  }
  const air=source(310,.85)
  const riverGain=ctx.createGain(),birdsGain=ctx.createGain()
  riverGain.gain.value=0;birdsGain.gain.value=0
  const riverPan=ctx.createStereoPanner?.()
  if(riverPan){riverGain.connect(riverPan);riverPan.connect(limiter)}
  else riverGain.connect(limiter)
  birdsGain.connect(limiter)
  let nextBird=Infinity,nextLayer=0,foot=0,lastNote=-1,lastZone=0
  let files,loading,riverLoop
  function getFiles(){
    if(loading)return loading
    const read=async name=>{
      const file=new URL('./sound/'+name+'.m4a',import.meta.url)
      const response=await fetch(file,{credentials:'omit',signal:AbortSignal.timeout?.(7000)})
      if(!response.ok)throw Error('Field recording unavailable')
      return ctx.decodeAudioData(await response.arrayBuffer())
    }
    loading=Promise.all([read('river'),read('birds')]).then(loaded=>files=loaded,e=>{
      loading=null
      throw e
    })
    return loading
  }
  function startRiver(){
    if(riverLoop)return
    riverLoop=ctx.createBufferSource()
    riverLoop.buffer=files[0];riverLoop.loop=true
    riverLoop.connect(riverGain)
    riverLoop.start(ctx.currentTime,Math.random()*riverLoop.buffer.duration)
  }
  function birdGroup(at,pan){
    const R=Math.random,count=2+Math.floor(R()*3),family=R()<.48?0:5
    for(let i=0;i<count;i++){
      let note=family+Math.floor(R()*5)
      if(note===lastNote)note=family+(note-family+1)%5
      lastNote=note
      const snd=ctx.createBufferSource(),voice=ctx.createGain()
      snd.buffer=files[1];snd.playbackRate.value=.96+R()*.095
      voice.gain.value=(.66+R()*.16)*(i===0?1:.93)
      snd.connect(voice)
      const panNode=ctx.createStereoPanner?.()
      if(panNode){
        panNode.pan.value=Math.max(-.88,Math.min(.88,pan+(R()-.5)*.21))
        voice.connect(panNode);panNode.connect(birdsGain)
      }else voice.connect(birdsGain)
      snd.start(at,note*1.25,.76)
      snd.onended=()=>{snd.disconnect();voice.disconnect();panNode?.disconnect()}
      at+=.46+R()*.26
    }
  }
  function step(t,z) {
    const wave=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    wave.buffer=noise;filter.type='lowpass'
    filter.frequency.value=(z<17||z>54&&z<89?360:710)+Math.random()*160
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.linearRampToValueAtTime(.085,t+.014)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.16)
    wave.connect(filter);filter.connect(gain);gain.connect(limiter)
    wave.start(t,Math.random()*2);wave.stop(t+.17)
  }
  let intent=0,started=false,fade,releaseRoute
  function useMediaRoute(){
    try {
      const route=navigator.audioSession
      if(!route||route.type==='playback')return
      // Ambient Web Audio can be silent under iOS's Ring/Silent switch.
      // Use the media route only after the user's explicit sound request.
      const previous=route.type
      route.type='playback'
      releaseRoute=()=>{if(route.type==='playback')route.type=previous}
    }catch{/* Older browsers use their default audio route. */}
  }
  function release(){
    try {releaseRoute?.()}catch{/* A disappearing page can lose its session. */}
    releaseRoute=null
    if(ctx.state!=='closed')ctx.suspend().catch(()=>{})
  }
  function stop(immediately=false){
    intent++
    started=false
    clearTimeout(fade)
    const now=ctx.currentTime
    master.gain.cancelScheduledValues(now)
    if(immediately||ctx.state!=='running'){
      master.gain.setValueAtTime(0,now);release()
    }else{
      master.gain.setTargetAtTime(0,now,.026)
      fade=setTimeout(release,176)
    }
  }
  async function play(z,yaw){
    const token=++intent
    clearTimeout(fade)
    useMediaRoute()
    let timer
    try{
      // Resume on the trusted click stack, not after a timer or a request.
      await Promise.race([ctx.resume(),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(new Error('Audio output not ready')),1700)
      })])
      if(token!==intent)return
      if(ctx.state!=='running')throw Error('Audio output not running')
      clearTimeout(timer)
      await getFiles()
      if(token!==intent)return
      if(ctx.state!=='running')throw Error('Audio output interrupted')
      startRiver()
      nextLayer=0;lastZone=0;foot=0
      update(z,yaw,0)
      const now=ctx.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.setTargetAtTime(.84,now,.14)
      started=true
    }finally{clearTimeout(timer)}
  }
  ctx.addEventListener('statechange',()=>{
    if(started&&ctx.state!=='running'){
      stop(true)
      onInterrupted?.()
    }
  })
  function update(z,yaw,moved){
    const t=ctx.currentTime
    foot+=moved
    if(foot>.82){step(t,z);foot=0}
    if(t<nextLayer)return
    nextLayer=t+.11
    const water=waterProximity(z),bridge=band(34,58,77,108,z)
    const main=(smooth(49,96,z)*2-1)
    const side=(main*(1-smooth(123,140,z))-.75*band(103,116,128,140,z))*Math.cos(yaw)
    const summit=smooth(506,548,z),forest=band(138,217,443,510,z)
    const airFlow=.72+.22*Math.sin(t*.67)+.05*Math.sin(t*1.93)
    riverGain.gain.setTargetAtTime(water*(.720+.118*bridge)*(.94+.06*Math.sin(t*.82)),t,.48)
    if(riverPan)riverPan.pan.setTargetAtTime(side*.59,t,.23)
    air((.017+.036*summit)*airFlow,.21*Math.sin(t*.22-yaw))
    birdsGain.gain.setTargetAtTime(forest,t,.19)
    if(forest>.39&&lastZone<=.39)nextBird=t+2.5+Math.random()*2
    if(forest>.39&&t>=nextBird&&files){
      const pan=(Math.random()<.5?-1:1)*(.19+.57*Math.random())*Math.cos(yaw*.52)
      birdGroup(t+.045,pan)
      nextBird=t+10+Math.random()*9
    }
    lastZone=forest
  }
  function setVolume(percent){
    level.gain.setTargetAtTime(gainFor(percent),ctx.currentTime,.052)
  }
  return {play,stop,update,setVolume}
}
