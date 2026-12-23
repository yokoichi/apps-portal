import test from 'node:test'
import assert from 'node:assert/strict'
import {seepRockAllowance, roundedRillBoulderWeight} from '../yakushima-walk/moss-rill-rock.js'
import {seepBed} from '../yakushima-walk/moss-seep.js'
test('rounded wet boulder shoulders stay on existing seep stones and do not vary under waterline',()=>{
 const z=269.7,{x,width,level}=seepBed(z)
 assert(seepRockAllowance(z,x,.55,10,'rockbank',1))
 assert(seepRockAllowance(z,x+width*.83,.33,10,'outcrop',.94))
 assert(!seepRockAllowance(135,4,.55,10,'rockbank',1))
 assert(!seepRockAllowance(z,x,.20,10,'rockbank',1))
 assert(!seepRockAllowance(z,x+width+1.5,.55,10,'rockbank',1))
 assert.equal(roundedRillBoulderWeight(z,level-.03),0)
 assert.equal(roundedRillBoulderWeight(z,level+.01),0)
 assert.equal(roundedRillBoulderWeight(z,level+.26),1)
})
