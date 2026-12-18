// Correlated gusts through the narrow valley, with a smaller flutter at
// each blade. Every deformation goes exactly to zero at its petiole.
const {sin,cos}=Math
export function windAt(x,y,z,time){
  const distance=.51*x-.861*z
  const sweep=.56*sin(.67*time-distance*.13)+.28*sin(.31*time-distance*.072+.76)+
              .16*cos(1.21*time-distance*.42+y*.073)
  const shelter=.69+.31*sin(.031*z+1.43)**2
  const curl=.29*sin(time*.85+.40*x+z*.019)
  return [sweep*shelter,curl*shelter]
}
export function leafFlex(x,y,z,tip,time){
  if(tip<=0)return [0,0,0]
  const [flow,curl]=windAt(x,y,z,time),bow=tip*tip
  const flutter=.006*sin(2.04*time+x*.81-z*.519)
  return [bow*(.025*flow+.008*curl+flutter),
    bow*(.005*flow+.005*sin(1.64*time+x*.29+z*.41)),
    bow*(-.033*flow+.006*curl+.46*flutter)]
}
export const leafMotionGLSL=`
vec2 groveWind(vec3 p,float t){
  float across=dot(p.xz,vec2(.510,-.861));
  float wave=.56*sin(.67*t-across*.13)+.28*sin(.31*t-across*.072+.76)
             +.16*cos(1.21*t-across*.42+p.y*.073);
  float cover=sin(.031*p.z+1.43);
  float shelter=.69+.31*cover*cover;
  float curl=.29*sin(t*.85+.40*p.x+p.z*.019);
  return vec2(wave,curl)*shelter;
}
vec3 leafFlex(vec3 p,float tip,float t){
  vec2 w=groveWind(p,t);
  float bow=tip*tip,f=.006*sin(2.04*t+p.x*.81-p.z*.519);
  return bow*vec3(.025*w.x+.008*w.y+f,
    .005*w.x+.005*sin(1.64*t+p.x*.29+p.z*.41),
    -.033*w.x+.006*w.y+.46*f);
}
`;
