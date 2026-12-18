import assert from 'node:assert/strict'
import test from 'node:test'
import {soundField,stitchLoop,footSurface,WATER_SECTIONS} from '../yakushima-walk/sound-field.js'

test('each recorded water layer belongs to the location it represents',()=>{
 const at=z=>soundField(z,0)
 assert(at(7).brook.gain>.43 && at(7).fall.gain===0)
 assert(at(35).fall.gain > at(35).brook.gain)
 assert(at(65).brook.gain > at(65).fall.gain)
 assert(at(87).brook.pan > .2 && at(8).brook.pan < -.2)
 assert(at(99).brook.gain > at(110).brook.gain)
 assert(at(134).ford.gain>.55 && at(134).seep.gain===0)
 assert(at(271).seep.gain>0 && at(274).seep.pan>.2)
 for(let i of [200,248,300,409,552]){
  const a=at(i)
  assert.equal(a.fall.gain+a.brook.gain+a.ford.gain+a.seep.gain,0)
 }
 assert(at(350).forest > at(552).forest && at(552).wind > at(270).wind)
})

test('sound rotates relative to the player and transitions do not jump',()=>{
 const y=soundField(273,0,0)
 const behind=soundField(273,Math.PI,0)
 assert(Math.abs(y.seep.pan+behind.seep.pan)<1e-6)
 const centre=soundField(267,0,0)
 const near=soundField(267,0,.65)
 assert(near.seep.gain>centre.seep.gain)
 for(let z=0;z<552;z+=.5){
  const a=soundField(z,.37),b=soundField(z+.5,.37)
  for(const name of ['brook','fall','ford','seep']){
   assert(Math.abs(a[name].gain-b[name].gain)<.09,[z,name,a,b])
   if(a[name].gain>.03&&b[name].gain>.03)
    assert(Math.abs(a[name].pan-b[name].pan)<.075,[z,name,a,b])
  }
 }
})

test('loop splice avoids encoder edges and joins adjacent samples',()=>{
 const f=Array.from({length:1000},(_,i)=>Math.sin(i*.111)+i*.001)
 const loop=stitchLoop(f,6,988,125)
 assert.equal(loop.length,857)
 assert.equal(loop[0],Math.fround(f[131]))
 assert.equal(loop.at(-1),Math.fround(f[130]))
 assert(Math.abs(loop[0]-loop.at(-1))<.113)
 assert.equal(stitchLoop(f,20,25,40).length,0)
 assert.equal(stitchLoop(f,-5,900,40).length,0)
})

test('steps match the wood, stone and soil surfaces',()=>{
 assert.equal(footSurface(5),'wood')
 assert.equal(footSurface(16.75),'wood')
 assert.equal(footSurface(17.4),'soil')
 assert.equal(footSurface(54.5),'soil')
 assert.equal(footSurface(55),'wood')
 assert.equal(footSurface(61),'wood')
 assert.equal(footSurface(89),'wood')
 assert.equal(footSurface(89.4),'soil')
 assert.equal(footSurface(94),'stone')
 assert.equal(footSurface(101),'soil')
 assert.equal(footSurface(112),'stone')
 assert.equal(footSurface(129),'soil')
 assert.equal(footSurface(138.2),'soil')
 assert.equal(footSurface(134),'stone')
 assert.equal(footSurface(281),'soil')
 assert.equal(footSurface(499),'soil')
 assert.equal(Object.keys(WATER_SECTIONS).length,3)
})

test('footfalls are short, vary by surface and end at zero without clipping',async()=>{
 const {buildFootstepSamples}=await import('../yakushima-walk/footsteps.js')
 for(const rate of [44100,48000]){
  const signatures=[]
  for(const s of ['wood','stone','soil']){
   const a=buildFootstepSamples(rate,s,1),b=buildFootstepSamples(rate,s,2)
   assert(a.length>rate*.14&&a.length<rate*.23)
   assert(a[0]===0&&a.at(-1)===0)
   assert(a.every(Number.isFinite))
   assert(Math.max(...a.map(Math.abs))<.12)
   assert.notDeepEqual(a,b)
   signatures.push(a.reduce((sum,v,i)=>sum+(i?Math.abs(a[i-1]-v):0),0))
  }
  assert(new Set(signatures.map(x=>x.toFixed(3))).size===3)
 }
})

test('recorded foot contacts have AAC guards and no overlap',async()=>{
 const {recordedStepSpans}=await import('../yakushima-walk/footsteps.js')
 for(const rate of [32000,44100,48000]){
  const per=recordedStepSpans(rate,Math.floor(rate*6.9))
  assert.equal(per.length,18)
  assert.equal(per.filter(k=>k.surface==='wood').length,6)
  for(let i=1;i<per.length;i++)assert.ok((per[i].from-per[i-1].to)/rate>.088)
  assert.equal(recordedStepSpans(rate,0).length,0)
 }
})

test('one bird remains anchored across camera turns and walk movement',async()=>{
 const {birdAnchor,birdBalance}=await import('../yakushima-walk/sound-field.js')
 const bird=birdAnchor(278,0,-.87,11)
 assert(birdBalance(278,0,0,bird)<-.28)
 assert(birdBalance(278,0,Math.PI,bird)>.28)
 assert(Math.abs(birdBalance(278,0,-.87,bird))<.001)
 assert.notEqual(birdBalance(281,0,0,bird),birdBalance(278,0,0,bird))
})

test('the recorded canopy and ridge air have separate quiet territories',()=>{
 const far=soundField(552,0),wood=soundField(283,0),bridge=soundField(71,0)
 assert(far.ridge.gain>.15&&far.canopy.gain===0)
 assert(wood.canopy.gain>.13&&wood.ridge.gain===0)
 assert(bridge.ridge.gain+bridge.canopy.gain===0)
})

test('foley contacts coincide with the bottom of the camera gait, including after a pause',async()=>{
 const {stepContact}=await import('../yakushima-walk/sound-field.js')
 const contact=3*Math.PI/4
 assert.equal(stepContact(contact-.02,contact-.002),false)
 assert.equal(stepContact(contact-.02,contact+.002),true)
 assert.equal(stepContact(contact+.002,contact+.02),false)
 assert.equal(stepContact(contact,contact),false)
 assert.equal(stepContact(contact+.01,contact-.01),false)
 assert.equal(stepContact(.1,200),false)
 const seen=[]
 let prior=0
 for(let n=1;n<=240;n++){
   const current=n/60*1.5*3.86
   if(stepContact(prior,current)){
     seen.push(current)
     assert(Math.abs(Math.sin(2*current)+1)<.04)
   }
   prior=current
 }
 assert(seen.length===7)
 assert(seen.every((t,i)=>!i||Math.abs(t-seen[i-1]-Math.PI)<.12))
})

test('the two visible pool lips each lift the low nearby water sound a little',()=>{
 const spill=z=>soundField(z,0).seep
 assert(spill(270.53).gain>spill(264.5).gain)
 assert(spill(278.39).gain>spill(282).gain)
 assert(spill(270.53).hz>spill(264.5).hz)
 assert(spill(278.39).hz>spill(282).hz)
 assert(spill(270.53).pan>0&&spill(278.39).pan>0)
 assert(spill(278.39).gain<.33)
})

test('download only the nearest real water as the walker approaches',async()=>{
 const {upcomingWater}=await import('../yakushima-walk/sound-field.js')
 assert.equal(upcomingWater(0),'fall')
 assert.equal(upcomingWater(42),'fall')
 assert.equal(upcomingWater(101),'ford')
 assert.equal(upcomingWater(185),null)
 assert.equal(upcomingWater(225),'seep')
 assert.equal(upcomingWater(274),'seep')
 assert.equal(upcomingWater(414),null)
 assert.equal(upcomingWater(552),null)
})

test('ridge wind is prefetched separately instead of loading it at the entrance',async()=>{
 const {upcomingWind}=await import('../yakushima-walk/sound-field.js')
 assert.deepEqual(upcomingWind(50),[])
 assert.deepEqual(upcomingWind(230),['canopy'])
 assert.deepEqual(upcomingWind(475),['canopy','ridge'])
 assert.deepEqual(upcomingWind(552),['ridge'])
})

test('the grove after the bridge can have a faint call without adding birds to the loud water or the summit',()=>{
 const at=z=>soundField(z,0).birdCover
 assert.equal(at(36),0)
 assert.equal(at(76),0)
 assert(at(101)>.38&&at(101)<.61)
 assert.equal(at(133),0)
 assert(at(276)>.90)
 assert.equal(at(552),0)
})

test('footstep timber notes line up with the added treads under Kuguri, not nearby earth',()=>{
 assert.equal(footSurface(157.51,-.13),'wood')
 assert.equal(footSurface(159.30,-.10),'wood')
 assert.equal(footSurface(162.74,.01),'wood')
 assert.equal(footSurface(164.02,-.03),'wood')
 assert.equal(footSurface(162.74,.87),'soil')
 assert.equal(footSurface(157.73,0),'soil')
 assert.equal(footSurface(165.15,0),'soil')
})
