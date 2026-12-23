import test from 'node:test'
import assert from 'node:assert/strict'
import {cedarTrunkSite,cedarTrunkRefine} from '../yakushima-walk/cedar-trunk-rounding.js'
import {limit} from '../yakushima-walk/trail.js'
test('the close silhouette improvement extends only to mature trunks on dry walking sections with clearance',()=>{
 for(const z of [36,244])assert(cedarTrunkSite(z,4.5,.85,16,7),z)
 for(const z of [2,94,132,213,286,351,440,552])assert(!cedarTrunkSite(z,4.5,.85,16,7),z)
 assert(!cedarTrunkSite(36,limit(286)+.1,.85,16,7))
 assert(!cedarTrunkSite(36,4.5,.17,16,7))
 assert(!cedarTrunkSite(36,8,.85,16,7))
})
