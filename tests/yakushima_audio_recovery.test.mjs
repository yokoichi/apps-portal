import assert from 'node:assert/strict'
import test from 'node:test'
import {soundscape} from '../yakushima-walk/sound.js'

const flush=()=>new Promise(setImmediate)
const param=()=>({value:0,setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}})

function exercise(t,{keepUnavailable=false}={}){
  let clock,rejectFirst,attempts=0
  const loops=[]
  const makeNode=()=>({
    connect(){},disconnect(){},stop(){},start(){
      if(this.loop&&this.buffer)loops.push(this.buffer.duration)
    },
    gain:param(),pan:param(),frequency:param(),Q:param(),threshold:param(),
    knee:param(),ratio:param(),attack:param(),release:param()
  })
  class AC{
    constructor(){clock=this}
    sampleRate=8000;state='suspended';currentTime=0;destination={}
    resume(){this.state='running';return Promise.resolve()}
    suspend(){this.state='suspended';return Promise.resolve()}
    addEventListener(){}
    createGain=makeNode;createDynamicsCompressor=makeNode;createBufferSource=makeNode;
    createBiquadFilter=makeNode;createStereoPanner=makeNode;
    createBuffer(n,length,sampleRate){
      const pcm=Array.from({length:n},()=>new Float32Array(length))
      return {numberOfChannels:n,sampleRate,length,duration:length/sampleRate,getChannelData:i=>pcm[i]}
    }
    decodeAudioData(bytes){return Promise.resolve(this.createBuffer(2,bytes.byteLength>3000?48_000:176_000,8000))}
  }
  const before=Object.getOwnPropertyDescriptor(globalThis,'window')
  Object.defineProperty(globalThis,'window',{value:{AudioContext:AC},writable:true,configurable:true})
  t.after(()=>{
    if(before)Object.defineProperty(globalThis,'window',before)
    else delete globalThis.window
  })
  t.mock.method(globalThis,'fetch',async ({pathname})=>{
    if(pathname.endsWith('/brook-start.m4a')){
      if(++attempts===1)return new Promise((_,reject)=>{rejectFirst=reject})
      if(keepUnavailable)throw new DOMException('still unavailable','TimeoutError')
    }
    return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1024)}
  })
  const audio=soundscape()
  t.after(()=>audio.stop(true))
  return {audio,clock,loops,attempts:()=>attempts,interrupt:()=>rejectFirst(new DOMException('interrupted','TimeoutError'))}
}

test('turning sound on again resumes the long brook after a timeout',async t=>{
  const s=exercise(t)
  await s.audio.play(3,0)
  assert(s.loops.some(n=>n>4&&n<6&&n!==5),'short field take starts immediately')
  s.clock.currentTime=14;s.interrupt();await flush()
  s.audio.stop(true)
  await s.audio.play(7,0);await flush()
  s.clock.currentTime=14.3;s.audio.update(7,0)
  assert.equal(s.attempts(),2)
  assert(s.loops.some(n=>n>20),'the genuine long brook replaces the short loop')
})

test('a single delayed recovery also works while continuing the walk',async t=>{
  const s=exercise(t)
  await s.audio.play(3,0)
  s.clock.currentTime=14;s.interrupt();await flush()
  s.clock.currentTime=19;s.audio.update(20,0);await flush()
  assert.equal(s.attempts(),1,'do not retry immediately')
  s.clock.currentTime=20.1;s.audio.update(176,0);await flush()
  assert.equal(s.attempts(),1,'do not fetch a brook outside its habitat')
  s.clock.currentTime=20.4;s.audio.update(26,0);await flush()
  s.clock.currentTime=20.7;s.audio.update(26.5,0)
  assert.equal(s.attempts(),2)
  assert(s.loops.some(n=>n>20))
})

test('a failing optional retry does not create a request loop',async t=>{
  const s=exercise(t,{keepUnavailable:true})
  await s.audio.play(3,0)
  s.clock.currentTime=14;s.interrupt();await flush()
  for(let time=20;time<56;time+=.5){
    s.clock.currentTime=time;s.audio.update(31,0);await flush()
  }
  assert.equal(s.attempts(),2)
})
