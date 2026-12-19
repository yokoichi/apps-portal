// Coverage-corrected alpha mip levels keep slender needles at a distance.
// Each atlas quadrant is treated independently so cedar and fern masks
// cannot grow into a neighboring material as the resolution falls.
export function alphaMipmaps(rgba,size,grid=1,optics=false){
  if(size<2||(size&(size-1))!==0||rgba.length!==size*size*4||
      ![1,2].includes(grid))throw Error('Bad alpha atlas')
  const threshold=96,baseCounts=new Float32Array(grid*grid),initial=size/grid
  let raw=new Uint8Array(size*size)
  let tissue=optics?new Uint8Array(raw.length):null
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=y*size+x,v=rgba[i*4+3]
    raw[i]=v
    if(tissue)tissue[i]=rgba[i*4+2]
    if(v>=threshold)baseCounts[Math.floor(y/initial)*grid+Math.floor(x/initial)]++
  }
  for(let i=0;i<baseCounts.length;i++)baseCounts[i]/=initial*initial
  const levels=[{size,data:rgba}]
  let prev=size
  while(prev>1) {
    const n=prev>>1,smaller=new Uint8Array(n*n),corrected=new Uint8Array(n*n*4)
    const filtered=tissue?new Uint8Array(smaller.length):null
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=y*n+x,k=2*y*prev+2*x
      const a=raw[k],b=raw[k+1],c=raw[k+prev],d=raw[k+prev+1],sum=a+b+c+d
      smaller[i]=(sum+2)>>2
      if(filtered)filtered[i]=sum?Math.round(
        (a*tissue[k]+b*tissue[k+1]+c*tissue[k+prev]+d*tissue[k+prev+1])/sum):255
    }
    const g=Math.min(n,grid),side=n/g
    for(let j=0;j<g;j++)for(let i=0;i<g;i++){
      const span=new Uint32Array(256),from=j*side*n+i*side
      const reference=g===grid?baseCounts[j*grid+i]:baseCounts.reduce((a,b)=>a+b,0)/baseCounts.length
      for(let y=0;y<side;y++)for(let x=0;x<side;x++)span[smaller[from+y*n+x]]++
      let count=0,cut=threshold
      const target=.905*reference*side*side
      if(target>.03){
        for(let k=255;k>0;k--){
          count+=span[k]
          if(count>=target){cut=k;break}
        }
      }
      const boost=Math.min(1.97,Math.max(.88,1+1.045*(threshold/Math.max(23,cut)-1)))
      for(let y=0;y<side;y++)for(let x=0;x<side;x++){
        const k=from+y*n+x,f=255*Math.min(1,smaller[k]/255*boost)
        corrected[k*4]=corrected[k*4+1]=255
        corrected[k*4+2]=filtered?filtered[k]:255
        corrected[k*4+3]=Math.min(255,Math.round(f))
      }
    }
    levels.push({size:n,data:corrected})
    raw=smaller;tissue=filtered;prev=n
  }
  return levels
}
