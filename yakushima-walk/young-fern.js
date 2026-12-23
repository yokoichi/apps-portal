// Fine pinnate ferns from an original Blender plant study. Four selected
// openings, not scattered over the world indiscriminately. Lazy on approach.
import {decodeWetFern,placeWetFern} from './wet-fern.js?v=20261219.2'
export const decodeYoungFern=decodeWetFern
export const youngFernSites=Object.freeze([
 [183.90,-2.55,.82,.41],[245.45,2.05,.82,-.82],
 [346.60,-2.05,.76,1.31],[369.50,2.05,.64,2.54],
].map(([z,d,scale,yaw])=>Object.freeze({z,d,scale,yaw})))
export const youngFernNear=z=>youngFernSites.some(s=>Math.abs(s.z-z)<24)
export const placeYoungFern=placeWetFern
export async function loadYoungFern(){
 try{
  const r=await fetch(new URL('./flora/young-fern.ykd?v=20261224.1',import.meta.url))
  return r.ok?decodeYoungFern(await r.arrayBuffer()):null
 }catch{return null}
}
