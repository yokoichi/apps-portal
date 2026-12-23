import {decodeSugiStamp} from './sugi-baked-stamp.js?v=20261224.1'
import {BROAD_SIZE,BROAD_RLE} from './broadleaf-baked-atlas.js?v=20261224.1'
// Both original 3D branch atlases use the same tiny synchronous decoder.
// The previous tree stamp is retained as a fallback in the renderer.
export function paintBakedBroadleaf(g){
 const c=document.createElement('canvas');c.width=c.height=BROAD_SIZE
 const ctx=c.getContext('2d'),im=ctx.createImageData(BROAD_SIZE,BROAD_SIZE)
 im.data.set(decodeSugiStamp(BROAD_RLE,BROAD_SIZE));ctx.putImageData(im,0,0)
 g.drawImage(c,0,0,512,512)
}
