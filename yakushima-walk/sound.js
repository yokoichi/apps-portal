// Generated on demand. No microphone or media files.
import {smooth,band} from './trail.js'
export function soundscape() {
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)throw Error('Web Audio')
  const ctx=new AC(),master=ctx.createGain()
  master.gain.value=.0001;master.connect(ctx.destination)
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
    if(ctx.createStereoPanner){panner=ctx.createStereoPanner();gain.connect(panner);panner.connect(master)}
    else gain.connect(master)
    wave.start(0,Math.random()*2.9)
    return (value,pan=0)=>{
      gain.gain.setTargetAtTime(value,ctx.currentTime,.26)
      if(panner)panner.pan.setTargetAtTime(pan,ctx.currentTime,.21)
    }
  }
  const creek=source(1240,.57),water=source(4200,.42),air=source(248,.64),wood=source(772,1.1)
  let nextBird=ctx.currentTime+5,nextLayer=0,foot=0
  function chirp(t,f,length) {
    const note=ctx.createOscillator(),amp=ctx.createGain()
    note.frequency.setValueAtTime(f,t)
    note.frequency.exponentialRampToValueAtTime(f*1.31,t+length*.31)
    note.frequency.exponentialRampToValueAtTime(f*.91,t+length)
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(.018,t+.017)
    amp.gain.exponentialRampToValueAtTime(.0001,t+length)
    note.connect(amp);amp.connect(master)
    note.start(t);note.stop(t+length+.02)
  }
  function step(t,z) {
    const wave=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
    wave.buffer=noise;filter.type='lowpass'
    filter.frequency.value=(z<17||z>54&&z<89?360:710)+Math.random()*160
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.linearRampToValueAtTime(.26,t+.014)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.16)
    wave.connect(filter);filter.connect(gain);gain.connect(master)
    wave.start(t,Math.random()*2);wave.stop(t+.17)
  }
  return {
    async toggle(on){
      if(on)await ctx.resume()
      master.gain.setTargetAtTime(on?.46:.0001,ctx.currentTime,.065)
    },
    update(z,yaw,moved){
      const t=ctx.currentTime
      foot+=moved
      if(foot>.82){step(t,z);foot=0}
      if(t<nextLayer)return
      nextLayer=t+.11
      const width=1-smooth(84,148,z),bridge=band(44,68,80,98,z)
      const side=.62*(smooth(52,94,z)*2-1)*Math.cos(yaw)
      creek(.147*width*(1+.083*Math.sin(t*1.5)),side)
      water(.048*width+.029*bridge,side)
      air(.083+.021*Math.cos(t*.67)+.18*smooth(510,550,z))
      wood(.016+.005*Math.sin(t*1.5))
      if(t>nextBird){
        const tone=1770+Math.random()*650
        chirp(t,tone,.21);chirp(t+.31,tone*1.13,.24)
        nextBird=t+11+Math.random()*23
      }
    }
  }
}
