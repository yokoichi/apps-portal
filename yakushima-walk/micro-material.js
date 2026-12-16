// Original repeating moss micro-relief, generated in a few kilobytes of
// code instead of using a new photograph. R/G = surface slope, B = pigment
// shade and local thickness, A = occasional water held at a leaf tip.
export function mossMicroTile(n=128){
  const cells=16,mask=cells-1
  let s=5421371
  const R=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s*2.3283064365e-10}
  const sites=Array.from({length:cells*cells},()=>[
    .14+.72*R(),.14+.72*R(),.39+.48*R(),Math.PI*2*R(),.72+.56*R(),.3+.7*R(),R()
  ])
  const heights=new Float32Array(n*n),colour=new Float32Array(n*n),water=new Uint8Array(n*n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const sx=(x+.5)*cells/n,sy=(y+.5)*cells/n,ix=Math.floor(sx),iy=Math.floor(sy)
    let relief=0,hue=.153,w=0
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
      const k=sites[((iy+j)&mask)*cells+((ix+i)&mask)]
      const a=(sx-ix-i-k[0])*k[4],b=(sy-iy-j-k[1])/k[4]
      const r=Math.hypot(a,b)/k[2]
      if(r>1.075)continue
      const theta=Math.atan2(b,a)+k[3]
      const arc=.86+.173*Math.cos(7*theta+4.41*r)+.085*Math.sin(11*theta-r*4.1)
      const q=Math.max(0,1.-r/arc),h=q**.62*(.73+.24*Math.cos(theta*3.-r*13.9))
      if(h>relief){
        relief=h
        hue=.205+k[5]*.28+h*.44+.16*Math.cos(theta*7+r*16.)*q
        w=(k[6]>.55&&q>.27&&q<.87&&Math.cos(theta*13.7+r*16.4)>.72)?(.28+.72*k[6])*h:0
      }
    }
    const p=y*n+x
    const fine=(Math.sin(x/n*113.0973+y/n*169.646)+Math.cos(x/n*188.496-y/n*144.513))*.016
    heights[p]=relief+fine
    colour[p]=hue+fine
    water[p]=Math.min(255,w*255)
  }
  const a=new Uint8Array(n*n*4)
  const byte=v=>Math.max(0,Math.min(255,Math.round(v)))
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const p=y*n+x
    const dx=heights[y*n+(x+n-1)%n]-heights[y*n+(x+1)%n]
    const dy=heights[((y+n-1)%n)*n+x]-heights[((y+1)%n)*n+x]
    a[p*4]=byte(127+dx*99);a[p*4+1]=byte(127+dy*99)
    a[p*4+2]=byte(colour[p]*255);a[p*4+3]=water[p]
  }
  return a
}
