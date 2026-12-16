// Original, tileable orthographic stand of small tree crowns. Height and
// lateral relief come from overlapping lobes; the texture joins at wraps.
export function canopyTile(size=256){
  const cover=new Float32Array(size*size),hue=new Float32Array(cover.length)
  let seed=328061
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const cells=20,step=size/cells
  const put=(x,y,r,h,tint,phase)=>{
    const span=Math.ceil(r*1.29),cx=Math.floor(x),cy=Math.floor(y)
    for(let v=cy-span;v<=cy+span;v++)for(let u=cx-span;u<=cx+span;u++){
      const dx=u-x,dz=v-y,angle=Math.atan2(dz,dx)
      const lip=(.92+.13*Math.cos(angle*5.+phase)+.06*Math.cos(angle*8.-phase))*r
      const d=(dx*dx+dz*dz)/(lip*lip)
      if(d>=1)continue
      const q=((v%size+size)%size)*size+(u%size+size)%size
      const fissure=.095*Math.cos(dx*1.77+dz*.62+phase)*Math.cos(dz*1.30-dx*.59)
      const height=h*(.16+.83*(1-d)**.67)+fissure*(1-d)
      if(height>cover[q]){cover[q]=height;hue[q]=tint}
    }
  }
  for(let v=0;v<cells;v++)for(let u=0;u<cells;u++){
    const x=(u+.08+rand()*.96)*step,y=(v+.08+rand()*.96)*step
    const r=step*(.32+.48*rand()**1.3),h=.34+.62*rand(),tone=rand()
    const turn=rand()*6.284
    put(x,y,r,h,tone,turn)
    for(let k=0;k<3;k++){
      const a=turn+k*2.39+rand()*.47,b=r*(.26+.39*rand())
      put(x+Math.cos(a)*b,y+Math.sin(a)*b,r*(.40+.34*rand()),h*(.69+.22*rand()),tone*.67+.33*rand(),a)
    }
  }
  const rgba=new Uint8Array(cover.length*4)
  const height=(x,y)=>cover[((y%size+size)%size)*size+(x%size+size)%size]
  const byte=t=>Math.round(Math.min(1,Math.max(0,t))*255)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const p=y*size+x,i=p*4,c=cover[p]
    const dx=(height(x+1,y)-height(x-1,y))*.5,dz=(height(x,y+1)-height(x,y-1))*.5
    // Stands remain shadowed under taller crowns on the same relief tile.
    const shaded= Math.max(0,height(x-3,y-2)-c-.071)*.67+Math.max(0,height(x-5,y-4)-c-.113)*.32
    rgba[i]=byte(c);rgba[i+1]=byte(.5+dx*1.42);rgba[i+2]=byte(.5+dz*1.42)
    rgba[i+3]=byte(.36+.34*hue[p]+.29*c-shaded)
  }
  return rgba
}
