// Generated on demand. No microphone or media files.
import {smooth,band} from './trail.js'
export function soundscape(onInterrupted) {
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)throw Error('Web Audio')
  const ctx=new AC(),master=ctx.createGain(),limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-12
  limiter.knee.value=12
  limiter.ratio.value=5
  limiter.attack.value=.009
  limiter.release.value=.18
  limiter.connect(master)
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
  const creek=source(1240,.57),water=source(4200,.42),air=source(368,.64)
  const wood=source(772,1.1),leaves=source(1910,.84)
  let nextBird=ctx.currentTime+5,nextLayer=0,foot=0
  function chirp(t,f,length) {
    const note=ctx.createOscillator(),amp=ctx.createGain()
    note.frequency.setValueAtTime(f,t)
    note.frequency.exponentialRampToValueAtTime(f*1.31,t+length*.31)
    note.frequency.exponentialRampToValueAtTime(f*.91,t+length)
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(.017,t+.017)
    amp.gain.exponentialRampToValueAtTime(.0001,t+length)
    note.connect(amp);amp.connect(limiter)
    note.start(t);note.stop(t+length+.02)
  }
  function step(t,z) {
    const wave=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    wave.buffer=noise;filter.type='lowpass'
    filter.frequency.value=(z<17||z>54&&z<89?360:710)+Math.random()*160
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.linearRampToValueAtTime(.18,t+.014)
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
    update(z,yaw,0)
    let timer
    try{
      // Resume on the trusted click stack, not after a timer or a request.
      await Promise.race([ctx.resume(),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(new Error('Audio output not ready')),1700)
      })])
      if(token!==intent)return
      if(ctx.state!=='running')throw Error('Audio output not running')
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
    const width=1-smooth(84,148,z),bridge=band(44,68,80,98,z)
    const side=.62*(smooth(52,94,z)*2-1)*Math.cos(yaw)
    const summit=smooth(510,550,z)
    creek(.20*width*(1+.083*Math.sin(t*1.5)),side)
    water(.083*width+.023*bridge,side)
    air(.14+.024*Math.cos(t*.67)+.20*summit)
    wood(.036+.008*Math.sin(t*1.5))
    leaves((.19-.10*width-.11*summit)*(.91+.10*Math.sin(t*.84)),.25*Math.sin(t*.34-yaw))
    if(t>nextBird){
      const tone=1770+Math.random()*650
      chirp(t,tone,.21);chirp(t+.31,tone*1.13,.24)
      nextBird=t+11+Math.random()*23
    }
  }
  return {play,stop,update}
}
