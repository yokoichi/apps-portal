// The bridge previously looked out over a blank fog-colored cutoff
// beyond its 5-tile walking window. Reuse the NEXT exact worker-built
// terrain, trunks and crowns, dropping close-only geometry and water.
// As the camera approaches, the actual full tile replaces this subset.
const kinds=new Set([0,2,6,25,36,40,73,47,44,79])
const STRIDE=10
export function farPreviewRange(z,center,direction){
 // The opening already preloads the next exact route tile in the
 // background. Use it after it is ready; no new request or startup wait.
 if(z<0||z>113||(z<20&&direction<0))return null
 const tile=center+(direction<0?-3:3)
 return tile>=-1&&tile<=7?tile:null
}
export function farPreviewMesh({solid,sides}){
 const v=[],faces=[]
 for(const [index,part] of [solid,...sides].entries()){
  const {vertices:a,indices:f}=part,mapped=new Int32Array(a.length/STRIDE).fill(-1)
  for(let i=0;i<f.length;i+=3){
   const ids=[f[i],f[i+1],f[i+2]],kind=a[ids[0]*STRIDE+6]
   if(!kinds.has(kind))continue
   // No small branch wood or near leaf details. The source crown
   // opacity and exact terrain already carry the distant silhouette.
   if(faces.length/3>=40000)break
   for(const id of ids){
    if(mapped[id]===-1){mapped[id]=v.length/STRIDE;const j=id*STRIDE;for(let k=0;k<STRIDE;k++)v.push(a[j+k])}
    faces.push(mapped[id])
   }
  }
 }
 return {vertices:new Float32Array(v),indices:new Uint32Array(faces)}
}
