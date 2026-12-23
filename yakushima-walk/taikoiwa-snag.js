import {decodeWindTree,placeWindTree} from './wind-tree.js?v=20261219.2'

// One sheltered side of the clearing. The original wood stays below
// the open skyline in the forward look and outside the walkable strip.
export const snagSites=Object.freeze([Object.freeze({z:561.7,d:-8.66,scale:1.0,yaw:.112})])
export const snagNear=z=>z>531
export const decodeSnag=decodeWindTree
export const placeSnag=placeWindTree
export async function loadSnag(){
  try{
    const r=await fetch(new URL('./flora/taikoiwa-snag.ykd?v=20261224.1',import.meta.url))
    return r.ok?decodeSnag(await r.arrayBuffer()):null
  }catch{return null}
}
