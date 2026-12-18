// The texture is a processed 2023 Sentinel-2 observation, not an extra
// terrain mesh. Axes and compression match the existing Copernicus mesh.
import {END} from './trail.js?v=7'
export const scanAttribution='Contains modified Copernicus Sentinel data 2023'
export const LAND_RADIUS=704
export const LAND_SIZE=1024
export const valleyLandNear=z=>z>=473
export const valleyLandUV=(x,z)=>[.5+x/(2*LAND_RADIUS),.5+(z-END)/(2*LAND_RADIUS)]
export const valleyLandGLSL=`
vec2 valleyLandUV(vec2 p){
  return .5+(p-vec2(0.,${END}.0))/${LAND_RADIUS*2}.0;
}
`
