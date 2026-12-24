// The old generic UV projected cosine across the whole bole, folding at
// its side. Only the actual close upright forest trunks need a proper
// seam duplicated ring. Position, radial normals, growth and bark height
// UV stay as before; the texture repeats exactly across the circumference.
export const BARK_U_SCALE=1.52
export function trunkBarkUV(points,radii,sides,rooted,path){
 if(!rooted||sides<16||points.length<7||radii[0]<.52)return false
 const [x,,z]=points[0]
 return z>146&&z<425&&Math.abs(x-path(z))<8.4
}
export function periodicBarkU(offset,j,sides,radius){
 const count=Math.max(2,Math.round(Math.PI*2*radius*BARK_U_SCALE))
 return offset+count*j/(sides*BARK_U_SCALE)
}
