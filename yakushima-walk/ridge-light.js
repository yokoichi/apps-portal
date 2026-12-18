// Room for a few bright slopes between broken clouds. Centres share
// the mountain model's coordinates and don't move with the camera.
import {smooth} from './trail.js?v=7'
export const ridgeWindows=Object.freeze([
  [-197,935,127,116,.89],
  [-323,1084,126,172,.68],
  [152,845,94,101,.56],
  [308,1168,164,141,.77]
].map(Object.freeze))
export function ridgeWindow(x,z,distance){
  const fade=smooth(95,180,distance)*(1-smooth(965,1415,distance))
  return fade*Math.max(...ridgeWindows.map(([cx,cz,sx,sz,w])=>
    w*Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2))))
}

export const ridgeLightGLSL=`
float ridgeWindow(vec3 p,float distance){
  float fade=smoothstep(95.,180.,distance)*(1.-smoothstep(965.,1415.,distance));
  float window=0.;
  ${ridgeWindows.map(([x,z,rx,rz,k])=>`
    {vec2 s=(p.xz-vec2(${x}.0+time*.075,${z}.0))/vec2(${rx}.0,${rz}.0);
     window=max(window,${k}*exp(-dot(s,s)));}
  `).join('')}
  return fade*window;
}
`
