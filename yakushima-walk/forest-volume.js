// Depth-aware reconstruction of small-pixel scattered light. Ray
// integration shares the actual shadow map with the leaves and the ground.
export const forestVolumeGLSL=`
vec3 forestVolume(vec3 ray,float z,float jitter,float low,bool refined){
  if(openness>.997)return vec3(0.);
  float reach=refined?22.7:17.;
  float d=min(z/max(.291,dot(ray,forward)),reach);
  float scatter=0.,weight=0.;
  int probes=refined?(low>.5?12:23):(low>.5?4:7);
  float core=smoothstep(246.,273.,eye.z)*(1.-smoothstep(312.,343.,eye.z));
  for(int k=0;k<23;k++){
    if(k>=probes)break;
    float along=(float(k)+.35+jitter*.30)/float(probes);
    vec3 p=eye+ray*d*along;
    float density=.49+.46*smoothstep(-1.2,2.8,4.5-abs(p.y-eye.y+.8));
    float channel=refined?lightPools(p.xz):0.;
    density*=1.+(core*.81+.18)*channel;
    vec3 at=lightSpace(p)*.5+.5;
    float cover=1.-smoothstep(.419,.496,max(abs(at.x-.5),abs(at.y-.5)));
    float sunlit=texture(shade,at-vec3(0.,0.,.00017))*cover;
    float fade=(.85+.15*along)*density;
    scatter+=sunlit*fade;
    weight+=fade;
  }
  float facing=max(.0,dot(ray,sun));
  float field=(1.-exp(-d*(refined?.056:.071)));
  float vol=field*(.056+.45*pow(facing,4.7))*(1.-.15*core);
  vec3 shaft=mix(vec3(.995,.861,.625),vec3(.992,.928,.758),core);
  float opening=lightPools((eye+ray*min(11.,d*.69)).xz);
  vec3 c=shaft*(scatter/max(.1,weight))*vol*(1.-openness)*(1.+forestMood*.22+opening*.75);
  float veil=opening*(1.-exp(-d*.058))*(1.-openness)*smoothstep(-.20,.32,ray.y);
  c+=vec3(.010,.024,.026)*veil;
  float local=1.-exp(-integratedShafts(ray,d,low)*(.137+.189*core));
  vec3 airborne=mix(vec3(.497,.576,.471),vec3(.824,.749,.542),.37+.63*pow(facing,2.34));
  c+=airborne*local*(1.-openness)*(.54+core*.49);
  c+=garden*vec3(.007,.012,.009)*smoothstep(5.,32.,z);
  float humid=riverAir*smoothstep(8.,32.,z)*(1.-smoothstep(.025,.235,ray.y));
  c+=vec3(.019,.029,.023)*humid;
  return c;
}
float volumeDepth(float z){ return log2(1.+min(z,128.))/7.012; }
`
export const volumeUpsampleGLSL=`
uniform sampler2D volumeMap;
uniform vec2 volumeSize;
uniform float volumeAvailable;
vec3 sampleVolume(vec2 uv,float z){
  vec2 relative=uv*volumeSize-.5, cell=floor(relative),bary=fract(relative);
  float guide=volumeDepth(z),total=.0;
  vec3 c=vec3(0.);
  for(int j=0;j<4;j++){
    vec2 d=vec2(float(j&1),float(j>>1));
    vec2 s=(clamp(cell+d,vec2(0.),volumeSize-1.)+.5)/volumeSize;
    vec4 data=texture(volumeMap,s);
    vec2 area=mix(1.-bary,bary,d);
    float weight=area.x*area.y/(.0025+pow(1.7*abs(data.a-guide),2.));
    total+=weight;c+=data.rgb*weight;
  }
  return c/max(total,.001);
}
`
