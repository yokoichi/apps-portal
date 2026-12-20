import {smooth} from './trail.js?v=7'

// Dry contact and aerated whitewater keep their original response. The
// wet, clear shelf reveals the colour of its actual refracted stone bed.
const curve=(name,a,b,x)=>`${name}(${a.toFixed(3)},${b.toFixed(3)},${x})`
const near=[8,23],dry=[.019,.102],ledge=[.33,.72],deep=[.27,.97],foam=[.29,.72]
export function streamFinish(thickness,aeration,distance,accepted,shadow){
  const fade=1-smooth(...near,distance)
  return {
    granite:fade*smooth(...dry,thickness)*(1-smooth(...ledge,thickness))*(1-smooth(...foam,aeration))*accepted*(.46+.54*shadow),
    band:fade*smooth(...deep,thickness)*(1-.63*smooth(...foam,aeration)),
  }
}
const gl=(range,x)=>curve('smoothstep',...range,x)
export const streamFinishGLSL=`
vec2 streamFinish(float depth,float bubbles,float distanceToWater,float accepted,float shadeValue){
  float fade=1.-${gl(near,'distanceToWater')};
  float granite=fade*${gl(dry,'depth')}*(1.-${gl(ledge,'depth')})
    *(1.-${gl(foam,'bubbles')})*accepted*(.46+.54*shadeValue);
  float band=fade*${gl(deep,'depth')}*(1.-.63*${gl(foam,'bubbles')});
  return vec2(granite,band);
}
`;
