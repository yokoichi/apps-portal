// Locally coherent breeze. The stem/mesh join has exactly zero motion,
// so glints may travel over the leaf but its base never pulls apart.
export function leafFlex(x,y,z,tip,time){
  if(tip<=0)return [0,0,0]
  const flow=Math.sin(.83*time+z*.195+x*.159), pulse=.58+.42*Math.sin(.41*time-x*.44+y*.063)
  const bow=tip*tip*pulse
  return [bow*(.025*flow+.006*Math.sin(2.3*time+x*.83)),bow*.009*Math.sin(1.53*time+x*.27+z*.41),
    bow*(.012*flow+.006*Math.sin(1.09*time+y*.32))]
}
export const leafMotionGLSL=`
vec3 leafFlex(vec3 p,float tip,float t){
  float flow=sin(.83*t+p.z*.195+p.x*.159),pulse=.58+.42*sin(.41*t-p.x*.44+p.y*.063);
  float bow=tip*tip*pulse;
  return bow*vec3(.025*flow+.006*sin(2.3*t+p.x*.83),.009*sin(1.53*t+p.x*.27+p.z*.41),
    .012*flow+.006*sin(1.09*t+p.y*.32));
}
`
