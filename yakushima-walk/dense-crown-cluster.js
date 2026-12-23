// Only a portion of large evergreen boughs in the ravine use the
// tightly stocked, author-baked 3D crown projection. UV flag retains
// the existing broadleaf fallback without an extra material or draw.
export const denseCrownSite=(p,length,phase,path,floor)=>p[2]>27&&p[2]<111&&
 Math.abs(p[0]-path(p[2]))>5.0&&Math.abs(p[0]-path(p[2]))<22&&
 p[1]>floor(p[2])+3.4&&length>.84&&Math.sin(phase*.71) > -.35
export const clusterUV=(u,flag)=>flag?1.25+u:u
export function clusterAtlasUV(u,v,available){
 const flag=u>1.125,x=flag?u-1.25:u
 return available?[x*.5+(flag?.5:0),v*.5]:[x,v]
}
export const crownClusterGLSL=`
vec2 crownClusterUV(vec2 uv,bool available){
 bool dense=uv.x>1.125;
 vec2 at=clamp(vec2(dense?uv.x-1.25:uv.x,uv.y),vec2(.004),vec2(.996));
 return available?at*.5+vec2(dense?.5:0.,0.):at;
}
`
