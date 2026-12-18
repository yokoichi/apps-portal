// Wet cedar at the entrance uses the baked plank UVs and the existing
// reflection probe. No extra geometry, material fetch, or gameplay effect.
const zMin=-4.85,zMax=16.82
export const entranceDeckFilm=(z,up)=>z>zMin&&z<zMax&&up>.68
export const entryDeckRainGLSL=`
vec3 entryDeckRain(vec3 p,vec2 uv,float up,float dist){
  if(up<.68||p.z<${zMin}||p.z>${zMax}||dist>15.8)return vec3(0.);
  float board=floor(p.z*4.+.48);
  float seed=fract(sin(board*26.319+13.442)*15719.316);
  float slot=fract(sin(board*.865+1.77)*1931.42);
  float visible=(1.-smoothstep(11.,15.8,dist))*smoothstep(.68,.91,up);
  float border=smoothstep(.03,.21,uv.x)*(1.-smoothstep(.80,.99,uv.x))*
    smoothstep(.05,.20,uv.y)*(1.-smoothstep(.79,.98,uv.y));
  float stain=.53*n(vec2(p.x*.98,p.z*.73))+.47*n(vec2(p.x*3.34+board*.31,uv.y*2.4));
  float soaked=smoothstep(.39,.85,stain+(slot-.50)*.20);
  float into=.23+.54*seed,lo=.26+.42*slot;
  vec2 at=vec2((uv.x-into)*(3.67+1.41*slot),(uv.y-lo)*(4.09+1.83*seed));
  at.y+=.29*sin(uv.x*5.13+board*.671);
  float dent=.069*sin(uv.x*34.4+board*2.1)+.045*sin(uv.y*32.2-uv.x*21.7);
  float spread=(1.-smoothstep(.41,.98,sqrt(dot(at,at))+dent))*border;
  float streak=n(vec2(uv.x*4.5+(board*.65),uv.y*11.9));
  float erosion=smoothstep(.18,.56,.62*streak+.38*stain);
  float pooled=spread*smoothstep(.29,.68,slot)*(.45+.55*erosion);
  float dryness=1.-smoothstep(.03,.21,abs(uv.y-.093))*.13;
  return vec3(soaked*visible*dryness,pooled*visible,
      smoothstep(.47,.74,streak)*visible*spread*erosion);
}
`
