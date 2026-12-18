// World-space bounds for locally batched meshes. A small swept margin
// covers the full animation and keeps leaves on screen across rotations.
export function meshBounds(vertices,stride,pad=.21){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(let i=0;i<vertices.length;i+=stride){
    for(let a=0;a<3;a++){
      lo[a]=Math.min(lo[a],vertices[i+a])
      hi[a]=Math.max(hi[a],vertices[i+a])
    }
  }
  return vertices.length?lo.map((v,a)=>(v+hi[a])*.5)
                          .concat(lo.map((v,a)=>(hi[a]-v)*.5+pad)):null
}
export function visibleBounds(b,eye,F,R,U,lx,ly){
  if(!b)return true
  const [x,y,z]=[b[0]-eye[0],b[1]-eye[1],b[2]-eye[2]]
  const inside=(a,c,d)=>a*x+c*y+d*z+Math.abs(a)*b[3]+Math.abs(c)*b[4]+Math.abs(d)*b[5]>=-.12
  if(!inside(...F))return false
  for(const [side,lens] of [[R,lx],[U,ly]])for(const sign of [-1,1]){
    const m=lens*sign
    if(!inside(F[0]+side[0]*m,F[1]+side[1]*m,F[2]+side[2]*m))return false
  }
  return true
}

// Cull only the transparent portion. The opaque bank still catches
// shade, and includes every rock visible past the edge of the water.
export function indexedBounds(vertices,indices,from,stride,pad=.21){
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(let j=from;j<indices.length;j++){
    const p=indices[j]*stride
    for(let k=0;k<3;k++){
      const value=vertices[p+k]
      lo[k]=Math.min(lo[k],value);hi[k]=Math.max(hi[k],value)
    }
  }
  return from<indices.length?lo.map((v,i)=>(v+hi[i])*.5).concat(lo.map((v,i)=>(hi[i]-v)*.5+pad)):null
}
