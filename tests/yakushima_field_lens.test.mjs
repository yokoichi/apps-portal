import assert from 'node:assert/strict'
import {test} from 'node:test'
const load=()=>import('../yakushima-walk/field-lens.js')

test('walking keeps the original focal length; presets and zoom are bounded',async()=>{
  const {focalFor,nextLens,pinchLens}=await load()
  assert.equal(focalFor(900,620,1),1.54)
  assert.equal(focalFor(390,844,1),1.08)
  assert.equal(nextLens(1),1.6)
  assert.equal(nextLens(1.6),2.35)
  assert.equal(nextLens(2.35),.82)
  assert.equal(nextLens(.82),1)
  assert.equal(pinchLens(1,120,240),2)
  assert.equal(pinchLens(1,120,480),2.5)
  assert.equal(pinchLens(1,120,45),.82)
  assert.equal(pinchLens(1.6,0,45),1.6)
})

test('an off-centre subject stays under the fingers throughout focal changes',async()=>{
  const {focalFor,zoomAnchor}=await load()
  const old={x:.66,y:.31}, now={x:.71,y:.35}, w=390,h=844
  const ray=(p,yaw,pitch,f)=>{
    const [sa,ca,st,ct]=[Math.sin(yaw),Math.cos(yaw),Math.sin(pitch),Math.cos(pitch)]
    const x=(p.x*2-1)/(f*h/w), y=(1-p.y*2)/f
    const v=[sa*ct+ca*x-sa*st*y,st+ct*y,ca*ct-sa*x-ca*st*y]
    const d=Math.hypot(...v)
    return v.map(n=>n/d)
  }
  for(const t of [-.52,-.18,.31,.59]){
    const z=zoomAnchor(old,now,1,2.28,t,w,h)
    const a=ray(old,0,t,focalFor(w,h,1))
    const b=ray(now,z.yaw,t+z.pitch,focalFor(w,h,2.28))
    a.forEach((n,i)=>assert(Math.abs(n-b[i])<1e-9,[a,b]))
  }
})

test('button zoom settles monotonically while pinch and reduced motion can jump',async()=>{
  const {lensFrame,dragGain,lensLabel}=await load()
  let x=1
  for(let i=0;i<120;i++){
    const next=lensFrame(x,2.35,.016,false)
    assert(next>=x&&next<=2.35)
    x=next
  }
  assert.equal(x,2.35)
  assert.equal(lensFrame(1,2.35,.016,true),2.35)
  assert(dragGain(2.35)<dragGain(1))
  assert.equal(lensLabel(1.6),'1.6×')
  assert.equal(lensLabel(1),'1×')
})
