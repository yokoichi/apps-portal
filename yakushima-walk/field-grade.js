// Display-referred reference grade: restrained shadow toe, separation
// between dark moss and sunlit leaves, and a soft shoulder above diffuse
// white. It uses no pixels or photographs as game assets.
import {smooth,mix,clamp} from './trail.js?v=7'

export const fieldCurve=y=>{
  y=clamp(y,0,1)
  return .72*y+.56*smooth(.098,.37,y)*(1-y)**.92+.28*y*smooth(.48,1,y)
}
export function fieldGrade(c,amount,leaf){
  const y=.2126*c[0]+.7152*c[1]+.0722*c[2]
  const v=mix(y,fieldCurve(y),amount)/Math.max(.003,y)
  const mask=amount*smooth(.03,.34,leaf)*(1-smooth(.22,.49,y))
  return [clamp(c[0]*v*(1-.22*mask),0,1),clamp(c[1]*v*(1+.035*mask),0,1),
    clamp(c[2]*v*(1+.38*mask),0,1)]
}
export const fieldGradeGLSL=`
float fieldCurve(float y){
  y=clamp(y,0.,1.);
  return .72*y+.56*smoothstep(.098,.37,y)*pow(1.-y,.92)+.28*y*smoothstep(.48,1.,y);
}
vec3 fieldGrade(vec3 c,float amount){
  float y=dot(c,vec3(.2126,.7152,.0722));
  float value=mix(y,fieldCurve(y),amount)/max(.003,y);
  float foliage=clamp((c.g-c.r)/max(.09,y),0.,1.);
  float cool=amount*smoothstep(.03,.34,foliage)*(1.-smoothstep(.22,.49,y));
  return c*value*vec3(1.-.22*cool,1.+.035*cool,1.+.38*cool);
}
`
