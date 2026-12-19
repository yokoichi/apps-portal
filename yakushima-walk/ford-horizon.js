// In the view upstream the side of the compressed valley used to end
// in a sharp triangular line. Round the far boundary only; the stream,
// stones and all actual walking terrain stay exactly as authored.
import {band,smooth} from './trail.js?v=7'
export function roundFordHorizon(y,d,z,level){
 if(d>=-32||z<=121||z>=145)return y
 const s=smooth(32,44,-d)*band(121,126,135,145,z)
 const roll=1.54*Math.sin((z-126)*.25)+.49*Math.sin((z-124)*.49)
 const shoulder=level+7.36+roll
 const tip=Math.max(0,y-shoulder)
 return y-s*tip*smooth(0,1.03,tip)
}
