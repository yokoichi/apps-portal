import test from 'node:test'
import assert from 'node:assert/strict'
import {entryRailEnd,entryRailCap} from '../yakushima-walk/entry-rail.js'

test('plain trailhead rail ends cut off only where a grounded post carries them',()=>{
  for(const direction of [-1,1])for(const station of [-5,17]){
    const height=2.4,grade=(x,z)=>2.36+direction*.045*x+.032*z
    const end=entryRailEnd(station,direction,{path:z=>.04*z,floor:()=>height,groundY:grade})
    assert.equal(end.postTop[2],station)
    assert.ok(direction*(end.postTop[0]-.04*station)>.85)
    assert.ok(end.postFoot[1]<grade(end.postFoot[0],station)-.12)
    for(let i=0;i<3;i++){
      const c=end.beamCenters[i]
      assert.equal(c[2],station)
      assert.ok(c[1]>end.postFoot[1]&&c[1]<end.postTop[1])
    }
    assert.equal(end.outersign,Math.sign(station))
  }
})

test('rail ends have finite woodgrain UVs and outward normals on an unchanged rail radius',()=>{
  for(const k of [-1,1]){
    const pts=[],faces=[],m={point(...p){pts.push(p);return pts.length-1},tri(...f){faces.push(f)}}
    entryRailCap(m,[.8,.9,4],[0,0,k],.074,7,.9)
    assert.equal(faces.length,7)
    assert.equal(pts.length,8)
    for(const [p,n,kind,_l,u,v] of pts){
      assert.ok(p.concat(n).every(Number.isFinite))
      assert.equal(kind,80)
      assert.equal(n[2],k)
      assert.ok(Math.hypot(p[0]-.8,p[1]-.9)<.076)
      assert.ok(u>=0&&u<=1&&v>=0&&v<=1)
    }
  }
})
