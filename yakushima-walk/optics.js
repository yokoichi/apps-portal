import {causticFocusGLSL} from './caustic-focus.js?v=20261224.1'
import {localWaterProbeGLSL} from './local-water-probe.js?v=20261224.1'
import {rillWhitewaterGLSL} from './rill-whitewater.js?v=20261224.1'
import {hiryuWhiteCoreGLSL} from './hiryu-white-core.js?v=20261224.1'
import {streamClearwaterGLSL} from './stream-clearwater.js?v=20261224.1'
import {streamReflectionGLSL} from './stream-reflection-finish.js?v=20261224.1'
import {laceGLSL} from './cascade-lace.js?v=20261221.0'
import {streamFinishGLSL} from './stream-finish.js?v=20261221.0'
import {rillDropGLSL} from './rill-drops.js?v=20261219.2'
import {hiryuPlungeGLSL} from './hiryu-plunge-water.js?v=20261219.2'
import {seepOpticsGLSL} from './moss-seep.js?v=20261224.2'
import {rippleFieldGLSL} from './ripple-field.js?v=20261218.3'
import {bedLightGLSL} from './bed-light.js?v=20261218.3'
import {currentGLSL} from './flow-grid.js?v=20261218.3'
// Water reads copies of opaque colour and depth; it never samples from the
// framebuffer it writes to. Coordinates share the renderer's camera basis.
export const waterOptics=`
uniform sampler2D beforeColor;
uniform highp sampler2D beforeDepth;
uniform sampler2D probeMap;
uniform highp sampler2DShadow shade;
uniform float probeMix, reflectionTier;
${localWaterProbeGLSL}
${currentGLSL}
${hiryuWhiteCoreGLSL}
${bedLightGLSL}
${causticFocusGLSL}
${streamFinishGLSL}
${streamReflectionGLSL}
${streamClearwaterGLSL}
${laceGLSL}
${rippleFieldGLSL}
${seepOpticsGLSL}
${rillWhitewaterGLSL}
${rillDropGLSL}
${hiryuPlungeGLSL}
float sceneDepth(vec2 p){return .059995/max(.000021,1.000021-texture(beforeDepth,p).r);}
vec3 eyeRay(vec2 p){
  vec2 ndc=p*2.-1.;
  return forward+rightDir*ndc.x/lens.x+upDir*ndc.y/lens.y;
}
vec3 screen(vec3 p){
  vec3 v=p-eye;
  float z=dot(v,forward);
  return vec3(.5+.5*vec2(dot(v,rightDir),dot(v,upDir))*lens/max(.013,z),z);
}
float margin(vec2 p){return min(min(p.x,p.y),min(1.-p.x,1.-p.y));}
vec3 linear(vec3 c){return c*c;}
vec3 encoded(vec3 c){return sqrt(max(c,vec3(0.)));}
vec3 reflectionProbe(vec3 ray,float lod){
  vec3 sky=linear(skyColor(ray))*.48;
  if(probeMix<.016)return sky;
  vec2 p=vec2(atan(ray.x,ray.z)/6.2831853+.5,acos(clamp(ray.y,-1.,1.))/3.14159265);
  vec3 light=exp2(textureLod(probeMap,p,lod).rgb*4.)-1.;
  return mix(sky,light/(1.+light*.66)*.45,probeMix*.89);
}
float sunlight(vec3 p,vec3 nor){
  vec3 q=lightSpace(p+nor*.032)*.5+.5;
  float fade=1.-smoothstep(.405,.496,max(abs(q.x-.5),abs(q.y-.5)));
  return mix(.48,texture(shade,q-vec3(0.,0.,.00038)),fade);
}
// Near, upward rays can reflect the actual bank or a cedar trunk. Misses
// and screen edges fade to the directional probe, not to black.
vec3 geometryReflection(vec3 p,vec3 r,vec3 normal,vec3 fallback){
  float t=.29,lastT=.06,lastDiff=-1.;
  vec3 best=fallback;
  for(int i=0;i<9;i++){
    vec3 q=screen(p+t*r);
    if(q.z<.09||margin(q.xy)<.009)break;
    float d=sceneDepth(q.xy);
    float diff=q.z-d;
    if(diff>.0&&lastDiff<.0&&diff<max(.46,t*.54)){
      float a=lastT,b=t;
      for(int j=0;j<3;j++){
        float h=.5*(a+b);
        vec3 uv=screen(p+h*r);
        if(uv.z>sceneDepth(uv.xy))b=h;else a=h;
      }
      vec3 uv=screen(p+(.5*(a+b))*r);
      float at=sceneDepth(uv.xy);
      vec3 hit=eye+eyeRay(uv.xy)*at;
      float away=dot(hit-p,normal);
      float weight=smoothstep(.026,.095,margin(uv.xy))*(1.-smoothstep(7.,16.,t))
                   *smoothstep(.035,.18,away)*.91;
      if(dot(hit-p,r)>.17){
        best=mix(fallback,linear(texture(beforeColor,uv.xy).rgb),weight);
        if(weight>.015)break;
      }
    }
    lastT=t;lastDiff=diff;
    t=t*1.41+.16;
  }
  return best;
}
float delta(vec2 s,vec2 di){return n(s+di)-n(s-di);}

// Push the two decorrelated films through the same solved world-space
// velocity. The slower reset is cross-faded: there is no backwards sweep
// and a slipstream does not teleport through the boulder it wraps around.
vec2 streamCoordinates(vec2 q,int region){
  if(region==1)return vec2(q.y-q.x*.18,q.x)*vec2(1.93,.87);
  if(region==2)return vec2(q.x*.67+q.y*.74,q.x*.74-q.y*.67)*vec2(2.22,1.18);
  return vec2(q.x,q.y)*vec2(1.39,.71);
}
vec2 trailSample(vec2 p,vec2 velocity,float phase,int region,float high){
  vec2 q=p-velocity*phase;
  if(high>.5&&phase>.09){
    vec4 mid=currentAt(p-velocity*phase*.5,region);
    if(mid.b>.019)q=p-mix(velocity,mid.rg,.61)*phase;
  }
  return streamCoordinates(q,region);
}
vec2 filmGradient(vec2 p){
  return vec2(delta(p,vec2(.016,.0)),delta(p,vec2(.0,.022)));
}
void main(){
  vec3 normal0=normalize(normal);
  vec3 ray=world-eye;float distanceToWater=length(ray);
  vec3 dir=ray/max(.002,distanceToWater);
  bool seep=kind==75;
  float rillStill=seep?rillPause(world.z):0.;
  bool cascade=kind==24&&world.z<61.;
  bool ford=kind==24&&!cascade;
  bool sideFall=cascade&&lightness>1.10;
  bool raincourse=cascade&&world.z<17.&&lightness<.40;
  // Small surface overlays still have their original grounded curves.
  // Choose the correct local field for e.g. the toe of a fall, which
  // joins the creek instead of inheriting the hillside's velocity.
  int region=ford?1:cascade?2:0;
  if(kind==27){
    if(world.z>124.)region=1;
    if(world.z>34.&&world.z<51.&&world.x<-.93&&normal0.y<.91)region=2;
  }
  vec4 field=motionMix>.001?currentAt(world.xz,region):vec4(0.);
  float solved=motionMix*(region==2?smoothstep(.003,.028,field.b):smoothstep(.007,.060,field.b));
  vec2 direction=field.rg;
  float speed=length(direction);
  vec2 along=speed>.004?direction/speed:region==1?vec2(.99,.13):region==2?vec2(.74,-.67):vec2(.0,-1.);
  if(cascade){
    // Gravity speeds up the thin downslope sheet; keep the projection's
    // angle so separate lanes advect differently before the common toe.
    vec2 down=vec2(.741,-.671);
    vec2 v=mix(down,along,smoothstep(.06,.33,speed));
    direction=normalize(v)*(speed+.27+.34*(1.-normal0.y));
  }
  const float loopTime=1.23;
  float f0=fract(time/loopTime),f1=fract(f0+.5);
  float front=1.-abs(2.*f0-1.);
  front=front*front*(3.-2.*front);
  float high=reflectionTier>.5&&distanceToWater<17.?1.:0.;
  vec2 stream0=vec2(0.),stream1=vec2(0.);
  if(solved>.002){
    stream0=trailSample(world.xz,direction,f0*loopTime,region,high);
    stream1=trailSample(world.xz,direction,f1*loopTime,region,high)+vec2(12.7,4.3);
  }
  if(kind==27){
    float rope=(1.-smoothstep(.38,1.,abs(uv.x)))*uv.y*(1.-uv.y)*2.26;
    float bubbles=.58*n(vec2(uv.x*.83+uv.y*.53,uv.y*1.48-time*.57))
                   +.42*n(vec2(uv.x*.59+uv.y*.24,uv.y*4.21-time*1.08));
    if(solved>.002){
      vec2 pattern=vec2(2.58,2.44);
      bubbles=mix(bubbles,mix(n(stream1*pattern),n(stream0*pattern),front),solved*.86);
    }
    float broken=smoothstep(.38,.72,bubbles);
    float shadow=sunlight(world,normal0);
    vec3 color=mix(vec3(.57,.68,.65),vec3(.91,.941,.904),shadow);
    pixel=vec4(color,rope*broken*min(.78,lightness)*(1.-solved*.32));
    return;
  }
  vec2 s=seep?uv*vec2(.57,.78):ford?uv*vec2(.31,.36):cascade?uv*vec2(.69,.48):world.xz*vec2(.19,.36);
  float rate=seep?mix(.56,.213,rillStill):ford?-.29:cascade?.62:.22;
  vec2 flow=s+vec2(.021*time,rate*time);
  vec2 crossflow=vec2(s.x*1.53+s.y*.29,s.y*.58)+vec2(.036*time,rate*1.51*time);
  vec2 t=vec2(delta(flow,vec2(.011,.0)),delta(flow,vec2(.0,.018)));
  vec2 q=vec2(delta(crossflow,vec2(.026,.0)),delta(crossflow,vec2(.0,.023)));
  vec2 slope=t*.57+q*.46;
  float quiet=ford?(1.-smoothstep(.16,.57,field.b))*(1.-smoothstep(.10,.51,field.a))*solved:0.;
  float surge=0.,aeration=0.,shortFoam=0.;
  if(solved>.002){
    vec2 wav0=filmGradient(stream0),wav1=filmGradient(stream1);
    vec2 form=mix(wav1,wav0,front);
    vec2 side=vec2(-along.y,along.x);
    vec2 rotated=form.x*side+form.y*along;
    slope=mix(slope,rotated*(.60+.25*field.a+.28*speed),solved*.93);
    slope*=1.-quiet*.34;
    vec2 bankFlakes=cascade?vec2(5.1,2.65):vec2(2.72,2.72);
    vec2 veins=cascade?vec2(3.94,.74):vec2(1.77,.74);
    vec2 a=vec2(n(stream0*bankFlakes),n(stream0*veins));
    vec2 b=vec2(n(stream1*bankFlakes),n(stream1*veins));
    vec2 shape=mix(b,a,front);
    surge=shape.x;
    shortFoam=smoothstep(cascade?.46:.515,cascade?.69:.716,.58*shape.x+.42*shape.y);
    aeration=field.a;
  }
  // The clear pockets retain still bottom texture. Along the edge, the
  // transverse speed gradients twist small ripples around bedrock.
  float edgeCurl=0.;
  if(!cascade&&solved>.027&&distanceToWater<20.&&field.b<.676){
    vec2 shear=bankShear(world.xz,along,field.b,region);
    float strength=(1.-smoothstep(11.,20.,distanceToWater))*(.41+.59*aeration);
    edgeCurl=(smoothstep(.11,.72,abs(shear.x))+.35*smoothstep(.022,.212,shear.y))*strength;
    vec2 rib=vec2(-along.y,along.x)*shear.x;
    float drift=n((world.xz-direction*.44*time)*vec2(1.27,1.67)+.29*surge);
    slope+=rib*.137*strength*(.37+.63*drift);
  }
  vec3 droplets=vec3(0.);
  if(seep&&distanceToWater<13.&&world.z>266.8&&world.z<278.4){
    droplets=rainAfterStorm(world.xz)*(1.-smoothstep(8.,13.,distanceToWater));
    slope+=droplets.xy*(.15+.07*rillStill);
  }
  vec2 plungeRipple;
  vec4 plunge=kind==4?plungePocket(world.xz,time,plungeRipple):vec4(0.);
  if(plunge.w>.002)
    slope+=plungeRipple*(1.-smoothstep(10.,24.,distanceToWater))*(.58+.42*solved);
  vec3 N=normalize(normal0+vec3(slope.x,0.,slope.y)*(seep?mix(.78,.46,rillStill):cascade?(sideFall?.56:.98):1.06));
  vec3 P=screen(world);vec2 original=clamp(P.xy,vec2(.001),vec2(.999));
  float zBed=sceneDepth(original);
  float vFacing=clamp(dot(-dir,N),0.,1.);
  float distanceUnder=clamp((zBed-P.z)/max(.12,dot(dir,forward)),0.,5.2);
  float thickness=distanceUnder*max(.13,abs(dot(dir,normal0)));
  vec3 refracted=refract(dir,N,.7519);
  float underwaterRay=clamp(thickness/max(.14,abs(dot(refracted,normal0))),0.,5.7);
  vec3 distorted=screen(world+refracted*underwaterRay);
  vec2 shift=original+(distorted.xy-original)*(cascade?(sideFall?.24:.41):.81+.055*quiet);
  float inView=smoothstep(.009,.06,margin(shift));
  float refractedDepth=sceneDepth(clamp(shift,vec2(.002),vec2(.998)));
  // Do not pull a dry stone, unrelated riverbank, or the sky through the
  // surface when the refracted ray leaves the water.
  float disjoint=abs(refractedDepth-zBed)/max(.64,distanceUnder*.88);
  float accept=inView*smoothstep(P.z-.009,P.z+.11,refractedDepth)*(1.-smoothstep(.77,2.6,disjoint));
  vec3 bed=linear(texture(beforeColor,mix(original,shift,accept)).rgb);
  float canyon=(!cascade&&!seep&&!ford)?smoothstep(43.,61.,world.z)*(1.-smoothstep(96.,112.,world.z)):0.;
  vec3 attenuation=mix(vec3(.96,.51,.395),vec3(.86,.410,.333),solved);
  attenuation=mix(attenuation,vec3(1.006,.535,.431),canyon*.77);
  float plungeDeep=plunge.x*smoothstep(.09,.58,mix(thickness,field.b,.51*solved));
  float plungeEdge=plunge.y*smoothstep(.052,.171,thickness)*(1.-smoothstep(.47,1.03,thickness));
  attenuation=mix(attenuation,vec3(1.53,.395,.291),.92*plungeDeep);
  if(seep)attenuation=mix(vec3(1.18,.856,.709),vec3(1.02,.728,.665),rillStill);
  float clarity=cascade||seep?0.:clearStreamWindow(thickness,aeration,distanceToWater,accept,solved,quiet,plungeDeep);
  // clear rock shelf is low suspension: soften extinction, not alpha;
  // optical path length and deep pools still preserve their color.
  attenuation=mix(attenuation,vec3(.49,.23,.16),clarity*.75);
  vec3 extinction=exp(-attenuation*underwaterRay);
  vec3 scattered=mix(vec3(.035,.108,.098),vec3(.024,.080,.063),solved*.79)*(1.+.20*n(flow*.73));
  scattered=mix(scattered,vec3(.021,.150,.131),.87*plungeDeep);
  if(seep)scattered*=vec3(.65,.61,.48);
  scattered*=1.-.42*clarity;
  float shadeValue=sunlight(world,N);
  float shiver=mix(n(crossflow*vec2(2.37,1.35)+slope*.24),surge,solved*.88);
  float caustic=(1.-smoothstep(.011,.074,abs(shiver-.519)))*smoothstep(.18,.83,shadeValue)
                *smoothstep(.078,.29,thickness)*(1.-smoothstep(.50,1.31,thickness))*(1.-aeration*.49);
  // Light lenses are allowed only on a continuous shallow bed under
  // the refracted ray. In this shaded valley they are sparse, not pool-blue.
  float webWeight=cascade?0.:bedLightWeight(thickness,shadeValue,distanceToWater,aeration);
  float fineBed=0.;
  if(webWeight>.012&&distanceUnder>.07){
    vec2 bedUV=mix(original,shift,accept);
    float reproject=sceneDepth(bedUV);
    vec3 hit=eye+eyeRay(bedUV)*reproject;
    vec2 advection=direction*(.11*sin(time*.72)+.17*cos(time*.28));
    float oldWeb=bladeWeb(hit.xz-advection,time,.041+.044*smoothstep(.23,1.1,thickness));
    float focus=refractedCaustic(hit.xz-direction*time*.079,time,thickness);
    // The wave lenses collect light only in an accepted shallow bed,
    // with the original soft web retaining a little fine-scale texture.
    fineBed=mix(oldWeb,focus,.74)*webWeight*(.43+.57*accept);
  }
  float spread=.98+caustic*mix(.26,.38,solved)+.12*quiet;
  vec3 paleBed=bed*spread*(1.+vec3(.85,.94,.78)*fineBed*.82)
    +vec3(.018,.029,.020)*fineBed;
  paleBed*=vec3(1.)+plungeEdge*vec3(.203,.141,.112);
  vec3 transmitted=paleBed*extinction+scattered*(1.-extinction);
  transmitted*=mix(vec3(1.),vec3(.71,.91,.91),plungeDeep*.54);
  // The river on the bridge look-down has luminous shallow stones, but
  // the narrow slot below the shaded bank is deep and desaturated.
  float poolShade=smoothstep(.18,.97,thickness)*canyon;
  transmitted*=mix(vec3(1.),vec3(.61,.79,.83),poolShade*(.44+.37*(1.-shadeValue)));
  transmitted=mix(transmitted,transmitted*vec3(.70,.95,1.06),.35*poolShade);
  if(ford){
    // Where clear water is thin enough to see the bed, keep granite
    // neutral rather than glazing it with the deep channel's green.
    // The screen-space depth check prevents a dry edge or sky popping in.
    float lithic=smoothstep(.027,.117,thickness)*(1.-smoothstep(.25,.78,thickness))
      *(1.-smoothstep(.23,.56,aeration))*(.55+.45*quiet)*accept;
    vec3 coldGravel=paleBed*mix(vec3(.89,.955,.982),vec3(.97,.98,.952),shadeValue);
    transmitted=mix(transmitted,coldGravel,lithic*.32);
    float deepBed=smoothstep(.46,1.35,thickness)*(.56+.44*solved);
    transmitted*=mix(vec3(1.),vec3(.76,.89,.92),deepBed*.45);
  }
  // Read the neutral granite only through an accepted ray. Where the
  // river falls away beside it, let the olive tone sit in the deep water
  // instead of applying the same pale green to every part of the channel.
  if(!cascade&&!seep&&plungeDeep<.94&&distanceToWater<23.){
    vec2 pocket=streamFinish(thickness,aeration,distanceToWater,accept,shadeValue);
    float visibleBed=pocket.x*(1.-.87*plungeDeep);
    vec3 graniteTone=paleBed*mix(vec3(.69,.755,.735),vec3(.89,.925,.872),shadeValue);
    transmitted=mix(transmitted,graniteTone,.48*visibleBed);
    float quietShade=pocket.y*(.43+.57*(1.-shadeValue))*(1.-.84*plungeDeep);
    transmitted*=mix(vec3(1.),vec3(.87,.79,.77),.51*quietShade);
  }
  vec3 reflectRay=reflect(dir,N);
  vec3 surfaceLook=cascade||seep?vec3(cascade?2.9:1.5,1.,cascade?65.:96.):
    streamReflectionFinish(speed,aeration,quiet,length(slope),distanceToWater,solved);
  vec3 reflected=reflectionProbe(reflectRay,surfaceLook.x);
  if(!cascade)reflected=localReflection(world,reflectRay,surfaceLook.x,reflected);
  float fresnel=.0204+.9796*pow(1.-vFacing,5.);
  if(reflectionTier>.5&&distanceToWater<30.&&fresnel>.073&&reflectRay.y>.037&&!cascade)
    reflected=mix(reflected,geometryReflection(world+N*.038,reflectRay,N,reflected),surfaceLook.y);
  float rippled=smoothstep(.30,.86,.72*surge+.28*n(crossflow*.94));
  reflected*=mix(vec3(1.),vec3(.64,.783,.76)+.20*rippled,canyon*(.27+.59*(1.-shadeValue)));
  vec3 c=mix(transmitted,reflected,fresnel*(cascade?.67:.90-.12*quiet));
  float banding=.43*n(flow)+.34*n(crossflow*vec2(2.3,.81))+.23*n(s*.61);
  float bit=smoothstep(.563,.733,banding);
  // Surface thickness still protects silhouettes, but thin aeration uses
  // mostly the world-space riverbed field. It will not draw a bright halo
  // that changes size when the camera turns around a rock.
  float bankDepth=mix(thickness,field.b,.72*solved*(cascade?0.:1.));
  float seam=smoothstep(.009,.039,bankDepth)*(1.-smoothstep(.071,.207,bankDepth));
  float movingBank=smoothstep(.064,.30,speed)*(.58+.42*smoothstep(.11,.62,aeration));
  float attached=1.-smoothstep(.066,.132,thickness);
  float sweep=.68*n(flow*vec2(1.61,.85))+.32*n(crossflow*vec2(2.47,1.17));
  float scatteredFroth=smoothstep(.603,.742,sweep)*smoothstep(.036,.143,thickness)
    *(1.-smoothstep(.33,.73,thickness));
  // The steeper sheets entrain air, but glassy pauses between the
  // drops still show submerged granite. Thin, irregular streams spend
  // less light on foam than a uniform white strip would.
  float drop=smoothstep(.071,.48,1.-normal0.y);
  float spark=smoothstep(.38,.81,.63*n(flow*vec2(2.6,1.41))+.37*n(crossflow*vec2(3.1,.93)));
  float turbulent=mix(.31,.91,drop)*(.59+.41*spark);
  float streak=smoothstep(.565,.756,.58*banding+.42*sweep);
  float plainFoam=bit*(cascade?turbulent:.021)
    +seam*streak*(cascade?.53:.37)+scatteredFroth*(cascade?.21+.23*drop:.18);
  float clear=smoothstep(cascade?.004:.012,cascade?.031:.046,thickness);
  // Slope aerates a film even when its refraction depth is below a finger.
  // Smooth shelves get only small broken flecks; steep drops retain their
  // narrow white legs without painting opaque colour all over the granite.
  float falling=cascade?drop*(.088+.74*shortFoam)*(.68+.32*clear):0.;
  float seeded=smoothstep(.17,.69,aeration)*shortFoam*clear*(cascade?.79:.64);
  float flecks=seam*smoothstep(.541,.733,.60*surge+.4*sweep)
    *(cascade?.42:.26+.13*movingBank)*(1.-.49*attached)
    +shortFoam*(cascade?.065:.018+.028*movingBank);
  float inherit=cascade?.33*drop:0.;
  float foam=mix(plainFoam,falling+seeded+flecks,solved*(1.-inherit));
  if(plunge.z>.01){
    // Small foam breaks are anchored to the toe but carried with the
    // existing local current. They cannot paint white on dry stones.
    float bubbles=plunge.z*smoothstep(.035,.16,bankDepth)*(.42+.58*shortFoam);
    foam+=bubbles*(.28+.29*aeration)*(1.-quiet*.54);
  }
  if(seep){
    float arm=seepSplit(world.xz);
    float ledge=smoothstep(.032,.21,1.-normal0.y);
    foam=foam*.09+seepMovement(uv,clear,ledge)+arm*clear*(.18+.22*ledge);
    float ribbon=rillWhitewater(world.z,uv.x,1.-normal0.y);
    // Independent world-space turbulence prevents the repeated UV
    // bands from becoming perfectly straight white slats on a fall.
    vec2 eddy=world.xz+vec2(.041*sin(world.z*9.7+time*.65),time*.32);
    float coarse=n(eddy*vec2(7.9,5.7)+vec2(.31,.72));
    float fine=n(eddy*vec2(19.6,14.2)+vec2(.47*time,-.37*time));
    foam=max(foam,rillBrokenFoam(ribbon,clear,coarse,fine));
  }
  if(!cascade&&edgeCurl>.015){
    float shape=.63*shortFoam+.37*sweep;
    float broken=smoothstep(.48,.83,shape)*smoothstep(.23,.76,surge);
    float wakes=shoreWeight(thickness,speed,edgeCurl,aeration)*broken;
    // Break the most energetic seams into little strands, rather than
    // outlining all the shallow stones in continuous white.
    foam+=wakes*(.29+.29*bit)*(.79+.21*smoothstep(.32,.68,rippled));
  }
  float whiteCore=0.;
  if(cascade){
    // Aeration begins where the sheet accelerates in the granite slot.
    // Fine streaks move lengthwise inside a continuous clear/white film;
    // don't make a second velocity model or an opaque white rectangle.
    float axis=.737*(world.x+1.52)+.675*(world.z-36.12);
    float channelT=(-9.32*(world.x+1.52)+10.30*(world.z-36.12))/192.9524;
    float cut=smoothstep(.115,.315,channelT)*(1.-smoothstep(.755,.917,channelT));
    float belly=1.-smoothstep(.38,1.07,abs(uv.x));
    float slit=1.-smoothstep(.43,1.18,abs(axis));
    float lace=n(vec2(uv.x*1.47+sin(uv.y*.77)*.09,uv.y*.41+time*.72));
    float body=belly*cut*slit*smoothstep(.069,.33,1.-normal0.y);
    foam=max(foam,.81*body*(.57+.43*smoothstep(.27,.74,lace)));
    if(!sideFall&&!raincourse){
      float split=cascadeLaceWeight(uv.x,channelT,1.-normal0.y,distanceToWater)*slit;
      if(split>.006){
        float ribbons=cascadeLace(uv,time,surge,distanceToWater);
        float glossThreads=smoothstep(.54,.88,ribbons)*split;
        foam=waterThreadFoam(foam,split,ribbons);
        c+=glossThreads*vec3(.025,.033,.037)*(.43+.57*shadeValue);
      }
    }
    whiteCore=hiryuWhiteCore(uv.x,channelT,1.-normal0.y,sideFall,raincourse)*slit;
    float flowCore=.73+.27*smoothstep(.23,.76,lace);
    foam=max(foam,.92*whiteCore*flowCore);
  }
  float shallowSpill=1.;
  if(sideFall){
    // A transparent rain-fed veneer flows over the shoulder. Most
    // aeration stays in the main granite slot, so the two short side
    // runs cannot read as another equally large waterfall.
    float roll=uv.y*.71+time*.92;
    float width=uv.x*.98+.14*sin(roll*1.71);
    float grit=n(vec2(width*1.44+roll*.22,roll*.61+7.));
    float widthFade=1.-smoothstep(.45,1.02,abs(uv.x));
    float shoulder=widthFade*smoothstep(.09,.392,1.-normal0.y);
    float streak=smoothstep(.30,.77,grit);
    foam=mix(.30*foam,.18*foam+.36*streak,shoulder*.61);
    shallowSpill=.38+.37*shoulder*streak+.12*pow(fresnel,1.55);
  }
  float solar=pow(max(0.,dot(reflectRay,sun)),surfaceLook.z)*(seep?.48:1.)
    *clamp(sqrt(surfaceLook.z/(cascade?65.:96.)),.72,1.15);
  c+=solar*vec3(.79,.68,.54)*shadeValue*(sideFall?.64:1.)*(.22+.88*mix(n(crossflow),surge,solved*.76));
  c+=vec3(.13,.19,.24)*smoothstep(.615,.78,mix(sweep,surge,solved*.74))*fresnel*(.38+.62*shadeValue);
  // Preserve the transparent riverbed above and below the shallow
  // contact; only the actual deeper plunge pocket absorbs the sky.
  if(!cascade&&!seep&&!ford)c*=mix(vec3(1.),vec3(.75,.94,.82),.56*hiryuPoolTint(thickness,plungeDeep));
  vec3 whiteWater=mix(vec3(.71,.78,.744),vec3(.842,.884,.862),whiteCore*.71);
  c=mix(c,whiteWater*(.72+.28*shadeValue),clamp(foam,.0,.84+.03*whiteCore));
  float haze=smoothstep(8.,45.,distanceToWater);
  if(seep){
    float ripple=smoothstep(.59,.81,n(vec2(uv.x*3.49,uv.y*3.46+time*.68)));
    float tea=1.-smoothstep(.16,.53,thickness);
    vec3 creek=transmitted*mix(vec3(.87,1.0,.91),vec3(.67,.82,.69),tea*.62);
    reflected*=vec3(.73,.86,.80);
    float gloss=ripple*(.09+.18*rillStill)*fresnel;
    float lightRibbon=smoothstep(.52,.78,n(vec2(uv.x*1.93+.30*sin(time*.22),uv.y*.76)));
    c=mix(c,mix(creek,reflected,.05+(.45+.19*lightRibbon)*fresnel+gloss),.64+.16*rillStill);
    c+=reflected*(.011+.052*ripple)*lightRibbon*(1.-tea*.46)*pow(fresnel,.72);
    c+=mix(vec3(.19,.25,.205),reflected,.60)*droplets.z
      *(.048+.095*fresnel)*smoothstep(.026,.14,thickness);
  }
  vec3 colour=mix(encoded(c),vec3(.474,.609,.647),haze*.54);
  float edge=1.-smoothstep(.81,1.045,abs(uv.x));
  float opacity=(cascade?(.86+.09*whiteCore):.95)*(.18+.82*edge)*shallowSpill;
  if(raincourse){
    float rumble=1.-smoothstep(.39,.96,abs(uv.x));
    float roll=n(vec2(uv.x*.92,uv.y*1.48+time*1.07));
    float white=rumble*smoothstep(.10,.54,1.-normal0.y)*(.30+.61*smoothstep(.26,.83,roll));
    float staircase=smoothstep(.10,.53,uv.y)*(1.-smoothstep(3.77,5.5,uv.y));
    colour=mix(colour,vec3(.56,.694,.667)*(.77+.23*shadeValue),white*(.39+.25*staircase));
    opacity*=.13+.87*smoothstep(.02,.41,uv.y)*(1.-smoothstep(4.78,5.60,uv.y));
  }
  if(seep)opacity=lightness*mix(.42,.96,smoothstep(.016,.171,thickness))
    *(.037+.963*(1.-smoothstep(.871,1.016,abs(uv.x))));
  pixel=vec4(colour,opacity);
}
`;
