import test from 'node:test'
import assert from 'node:assert/strict'
import {scrambleRootSites,buriedRoots} from '../yakushima-walk/scramble-ribs.js'
import {groundY} from '../yakushima-walk/world.js'
import {path,limit,floor} from '../yakushima-walk/trail.js'

test('each exposed ascent root returns into the visible soil without obstructing the walker',()=>{
  assert.equal(scrambleRootSites.length,7)
  for(const site of scrambleRootSites){
    for(const strips of buriedRoots(site,{groundY,limit,floor,path})){
      assert(strips.length>=6)
      let shows=false
      for(let j=0;j<strips.length;j++){
        const row=strips[j]
        assert.equal(row.length,11)
        for(const [x,y,z] of row){
          const ground=groundY(x,z)
          if(j===0||j===strips.length-1)assert(y<ground-.006,'each end is underground')
          if(Math.abs(x-path(z))<limit(z)+.001)assert(y<floor(z)+.129,'root inside tread is low')
          if(y-ground>.047)shows=true
        }
        assert(row.some(([x,y,z])=>y<groundY(x,z)-.021),'the visible root has an embedded underside along its whole length')
      }
      assert(shows,'the detail is visible above the soil')
    }
  }
})
