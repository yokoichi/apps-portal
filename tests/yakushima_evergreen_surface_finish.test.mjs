import test from 'node:test'
import assert from 'node:assert/strict'
import {canopyFinish} from '../yakushima-walk/evergreen-surface-finish.js'
import {fragment} from '../yakushima-walk/shaders.js'
test('older cedar is cooler than broad foliage; light draws out warm new growth without a blanket glow',()=>{
 const spruce=canopyFinish(25,.32,.29,false),broad=canopyFinish(40,.32,.29,false)
 assert.ok(spruce[2]>broad[2]&&spruce[0]<broad[0])
 const newGrowth=canopyFinish(25,.83,.61,false)
 assert.ok(newGrowth[0]>spruce[0]&&newGrowth[1]>spruce[1])
 const underside=canopyFinish(40,.62,.59,true)
 const top=canopyFinish(40,.62,.59,false)
 assert.ok(underside[2]>top[2]&&underside[0]<top[0])
 for(const m of [spruce,broad,newGrowth,underside,top])assert(m.every(n=>n>.64&&n<1.25))
 assert.match(fragment,/canopyFinish\(kind,skin\.x/)
})
