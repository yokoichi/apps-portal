// Decode the authored original 3D bake without network fetches. A packed
// byte stores optical tissue (low nibble) and alpha (high nibble).
import {SUGI_SIZE,SUGI_RLE} from './sugi-baked-atlas.js?v=20261224.1'
export function decodeSugiStamp(encoded,size){
 const r=atob(encoded),rgba=new Uint8ClampedArray(size*size*4)
 if(r.length%2)throw Error('Cedar stamp RLE length')
 let p=0
 for(let j=0;j<r.length;j+=2){
  const count=r.charCodeAt(j),value=r.charCodeAt(j+1)
  if(!count||p+count*4>rgba.length)throw Error('Cedar stamp RLE run')
  const alpha=(value>>4)*17,light=(value&15)*17
  for(let i=0;i<count;i++,p+=4){
   rgba[p]=rgba[p+1]=255;rgba[p+2]=light;rgba[p+3]=alpha
  }
 }
 if(p!==rgba.length)throw Error('Cedar stamp RLE incomplete')
 return rgba
}
export function paintBakedSugi(g){
 const c=document.createElement('canvas');c.width=c.height=SUGI_SIZE
 const destination=c.getContext('2d')
 const image=destination.createImageData(SUGI_SIZE,SUGI_SIZE)
 image.data.set(decodeSugiStamp(SUGI_RLE,SUGI_SIZE))
 destination.putImageData(image,0,0)
 g.drawImage(c,0,0,512,512)
}
