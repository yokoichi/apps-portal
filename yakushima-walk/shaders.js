import {runnerPatinaGLSL} from './runner-patina.js?v=20261224.1'
import {summitStandLightGLSL} from './summit-stand-light.js?v=20261224.1'
import {wetGraniteGLSL} from './waterfall-mineral.js?v=20261224.1'
import {boardEndWearGLSL} from './board-endwear.js?v=20261224.1'
import {summitCliffAirGLSL} from './summit-cliff-air.js?v=20261224.1'
import {broadleafAgeGLSL} from './broadleaf-age.js?v=20261224.2'
import {localGraniteGLSL} from './local-granite-forest.js?v=20261224.1'
import {mossAgeGLSL} from './moss-colony-age.js?v=20261224.1'
import {sevenStoneGLSL} from './seven-tread-stones.js?v=20261224.2'
import {trunkMossColonyGLSL} from './trunk-moss-colony.js?v=20261224.1'
import {crownMosaicGLSL} from './summit-crown-mosaic.js?v=20261224.1'
import {cedarNeedleGLSL} from './cedar-needle-material.js?v=20261224.2'
import {summitSkyColorGLSL} from './summit-sky-color.js?v=20261224.1'
import {cardGlareGLSL} from './card-glare.js?v=20261224.1'
import {distantForestSilhouetteGLSL} from './distant-forest-silhouette.js?v=20261224.1'
import {summitSideGraniteGLSL} from './summit-side-granite.js?v=20261224.1'
import {rillGraniteGLSL} from './moss-rill-rock.js?v=20261224.3'
import {summitInterlockGLSL} from './summit-interlock.js?v=20261224.1'
import {summitClearGLSL} from './summit-clear-window.js?v=20261224.1'
import {crownClusterGLSL} from './dense-crown-cluster.js?v=20261224.2'
import {ravineAirDepthGLSL} from './ravine-air-depth.js?v=20261224.1'
import {summitCrownTissueGLSL} from './summit-crown-tissue.js?v=20261224.1'
import {groundContactGLSL} from './ground-contact.js?v=20261224.2'
import {mossFeltGLSL} from './moss-felt.js?v=20261224.1'
import {barkDetailGLSL} from './bark-detail.js?v=20261224.1'
import {needlePigmentGLSL} from './needle-pigment.js?v=20261224.1'
import {hiryuWallMaterialGLSL} from './hiryu-wall-material.js?v=20261224.1'
import {summitNearBounceGLSL} from './summit-near-bounce.js?v=20261224.1'
import {humusDetailGLSL} from './humus-detail.js?v=20261224.1'
import {fordStepGLSL} from './ford-step-profile.js?v=20261224.2'
import {shadowToeGLSL} from './shadow-toe.js?v=20261224.1'
import {rootSkinGLSL} from './root-skin.js?v=20261224.1'
import {trailEarthGLSL} from './trail-earth.js?v=20261224.1'
import {boughSkinGLSL} from './bough-skin.js?v=20261224.1'
import {crownReliefGLSL} from './summit-canopy-relief.js?v=20261224.1'
import {cedarBarkGLSL} from './cedar-bark-fissures.js?v=20261224.2'
import {canopySkyGapGLSL} from './canopy-sky-gap.js?v=20261224.1'
import {mossFiberGLSL} from './moss-fiber-light.js?v=20261224.1'
import {layeredAirGLSL} from './layered-air.js?v=20261224.1'
import {weatheredPebbleGLSL} from './weathered-pebbles.js?v=20261224.1'
import {pebbleContactGLSL} from './pebble-contact.js?v=20261221.1'
import {groveLeafGLSL} from './grove-leaf-shade.js?v=20261221.1'
import {summitStoneGLSL} from './summit-stone-skin.js?v=20261221.0'
import {summitReliefGLSL} from './summit-relief-light.js?v=20261221.0'
import {rootFinishGLSL} from './moss-root-finish.js?v=20261221.0'
import {evergreenSurfaceGLSL} from './evergreen-surface-finish.js?v=20261220.1'
import {treeLeafTissueGLSL} from './tree-leaf-tissue.js?v=20261220.1'
import {bridgeWireGLSL} from './bridge-wire-finish.js?v=20261219.3'
import {sevenLoamGLSL} from './seven-loam.js?v=20261219.3'
import {satsukiDeckGLSL} from './satsuki-deck-finish.js?v=20261219.3'
import {fordFinishGLSL} from './ford-finish.js?v=20261219.2'
import {glassInterior} from './hut-glass.js?v=20261219.2'
import {mossTreadGLSL,rainTrackGLSL} from './moss-tread.js?v=20261219.3'
import {ravineGlazeGLSL} from './ravine-profile.js?v=20261218.3'
import {forestVolumeGLSL,volumeUpsampleGLSL} from './forest-volume.js?v=20261218.3'
import {forestTreadGLSL} from './forest-tread.js?v=20261224.2'
import {riverMistGLSL} from './river-mist.js?v=20261219.2'
import {diffuseGLSL} from './diffuse-field.js?v=20261218.3'
import {leafMotionGLSL} from './leaf-motion.js?v=20261218.3'
import {grovePenumbraGLSL} from './grove-penumbra.js?v=20261219.1'
import {entryDeckRainGLSL} from './entry-deck-rain.js?v=20261219.2'
import {entryWetRockGLSL} from './entry-wet-rock.js?v=20261219.1'
import {scrambleWashGLSL} from './scramble-wash.js?v=20261219.2'
import {fieldGradeGLSL} from './field-grade.js?v=20261218.3'
import {beamPathGLSL,beamIntegrationGLSL} from './beam-paths.js?v=20261218.3'
import {ridgeLightGLSL} from './ridge-light.js?v=20261218.3'
import {summitAirGLSL} from './summit-air.js?v=20261219.2'
import {silhouetteGLSL} from './silhouette.js?v=20261218.3'
import {valleyLandGLSL} from './valley-land.js?v=20261218.3'
import {sceneLight} from './scene-light.js?v=20261218.3'
// Sky, opaque surfaces and a cached directional depth map. Render in
// scene-linear light, then compress highlights for ordinary sRGB screens.
import {SCRAMBLE_START,SCRAMBLE_END} from './trail.js?v=7'
import {summitAtmosphere} from './summit-atmosphere.js?v=20261219.2'
import {waterOptics} from './optics.js?v=20261221.2'
import {materialLight,contactLight} from './lighting.js?v=8'
import {cloudVolume,cloudFormation} from './atmosphere.js?v=20261218.3'
const camera = `
uniform vec3 eye, forward, rightDir, upDir;
uniform vec2 lens;
uniform float openness, time, forestMood, riverAir;
const vec3 sun=vec3(.433,.797,.421);
`
const light = `
uniform vec3 anchor;
vec3 lightSpace(vec3 p){
  vec3 q=p-anchor;
  vec3 east=normalize(vec3(sun.z,0.,-sun.x));
  return vec3(dot(q,east)/27., dot(q,cross(east,sun))/27., -dot(q,sun)/60.);
}
`
const leaves = `
uniform sampler2D foliage,crownAlpha;
${crownClusterGLSL}
vec4 leafSurface(vec2 uv,int k){
  if(k==40)return texture(crownAlpha,crownClusterUV(uv,textureSize(crownAlpha,0).x==512));
  bool denseNeedle=(k==25||k==6)&&uv.x>1.125;
  vec2 raw=vec2(denseNeedle?uv.x-1.25:uv.x,uv.y);
  if(denseNeedle&&textureSize(crownAlpha,0).x==512){
    vec2 q=clamp(raw,vec2(.004),vec2(.996))*.5+vec2(0.,.5);
    return texture(crownAlpha,q);
  }
  vec2 at=clamp(raw,vec2(.004),vec2(.996))*.5;
  if(k==6||k==25)at.x+=.5;
  if(k==6||k==13)at.y+=.5;
  return texture(foliage,at);
}
float leafMask(vec2 uv,int k){return leafSurface(uv,k).a;}
`
const textureFunctions = `
uniform sampler2D grain;
float n(vec2 p){return texture(grain,p).r;}
${canopySkyGapGLSL}
vec3 skyColor(vec3 dir){
  float facing=max(0.,dot(dir,sun));
  float blue=smoothstep(-.04,.55,dir.y);
  vec3 sky=mix(vec3(.81,.90,.96),vec3(.165,.508,.754),blue);
  vec2 p=dir.xz/(max(.016,dir.y+.042))*vec2(.014,.024)+vec2(time*.00018,0.);
  float cloud=.6*n(p)+.27*n(p*2.6+.0003*time)+.13*n(p*5.8);
  float clouds=smoothstep(.49,.664,cloud)*smoothstep(-.025,.08,dir.y);
  sky=mix(sky,vec3(1.,.99,.97)-.4*max(0.,.6-cloud),clouds*.87);
  if(openness>.018){
    // A soft lower cloud bank, shaped in angular coordinates so the
    // horizon stays legible and the clouds don't stretch into thin lines.
    vec2 q=vec2(atan(dir.x,dir.z)*.24,dir.y*.92)+vec2(.131+time*.00011,.337);
    float bulk=.59*n(q)+.27*n(q*2.7+.047*n(q*6.4)) +.15*n(q*5.9+vec2(0.,q.x*.44));
    float bias=.076*(1.-smoothstep(-.78,.43,dir.x))-.047*sin(dir.x*4.7);
    float bank=smoothstep(.485,.635,bulk+bias)*smoothstep(-.13,.066,dir.y)*(1.-smoothstep(.45,.77,dir.y));
    vec3 cloudLight=mix(vec3(.62,.724,.795),vec3(.985,.989,.967),smoothstep(.42,.693,bulk+.053*n(q*7.)));
    sky=mix(sky,cloudLight,bank*.68);
  }
  sky+=vec3(1.,.80,.48)*(.16*pow(facing,11.)+1.15*pow(facing,480.));
  vec3 canopy=mix(vec3(.66,.8,.8),vec3(.466,.589,.499),max(forestMood,riverAir*.49));
  canopy=canopySkyGap(canopy,dir.y,forestMood,clouds);
  canopy=ravineHorizon(canopy,dir.y,forestMood,riverAir,openness);
  canopy+=mix(vec3(.87,.72,.43),vec3(.93,.81,.45),forestMood)*pow(facing,9.);
  return mix(canopy,sky,openness);
}
`
export const skyVertex = `#version 300 es
precision highp float;
out vec2 xy;
void main(){
  xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
  gl_Position=vec4(xy,1.,1.);
}`
export const skyFragment = `#version 300 es
precision highp float;
in vec2 xy;
out vec4 pixel;
${camera}${textureFunctions}${cloudFormation}${cloudVolume}${summitAtmosphere}${summitSkyColorGLSL}
void main(){
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  vec3 atmosphere=mix(vec3(.680,.851,.926),vec3(.062,.448,.677),smoothstep(-.059,.45,ray.y));
  atmosphere+=vec3(.36,.288,.159)*pow(max(0.,dot(ray,sun)),14.);
  vec3 sky=cloudSky(ray,summitSkyColor(mix(skyColor(ray),atmosphere,smoothstep(.29,.95,openness)*.63),ray,openness));
  pixel=vec4(ridgeClouds(sky,ray,2280.),1.);
}`
export function vertex(depth=false) {
  return `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 norm;
layout(location=2) in vec4 props;
${camera}${light}
out vec3 world,normal;
out vec2 uv;
out float lightness;
flat out int kind;
${leafMotionGLSL}
void main(){
  uv=props.zw;kind=int(props.x+.5);
  normal=norm;lightness=props.y;
  vec3 p=position;
  if(kind==6||kind==5||kind==13||kind==19||kind==25||kind==40||kind==49){
    float size=kind==40?.51:kind==49?.19:kind==25?.72:.92;
    p+=leafFlex(p,uv.y,time)*size;
  }
  if(kind==50){
    float tip=clamp((fract(uv.y*2.)*384.-8.5)/367.,0.,1.);
    // The fern tip shivers in forest air; the base stays on its stem.
    p+=leafFlex(p,tip,time)*.37;
  }
  if(kind==54||kind==58||kind==86||kind==87||kind==88||kind==89||kind==90){
    vec3 flex=leafFlex(p,uv.y,time)*(kind==88?.065:kind==87?.16:kind==89?.34:kind==86?.42:1.);
    p+=flex;
    normal=normalize(norm+vec3(flex.x*.85,flex.y*.57,flex.z*.83));
  }
  world=p;
  ${depth?'gl_Position=vec4(lightSpace(p),1.);':`
  vec3 rel=p-eye;
  float z=dot(rel,forward);
  gl_Position=vec4(dot(rel,rightDir)*lens.x,dot(rel,upDir)*lens.y,z*1.000042-.11999,z);`}
}`
}
// Conservative opaque-only camera depth. Cutout and distance-dithered
// geometry remains solely in the normal color pass. Offset is applied
// in the renderer; visible triangles retain the original depth test.
export const opaquePreFragment = `#version 300 es
precision highp float;
flat in int kind;
out vec4 pixel;
void main(){
  if(kind==5||kind==6||kind==13||kind==25||kind==40||
     (kind>=18&&kind<=23)||kind==28||kind==56||kind==57||
     kind==4||kind==24||kind==27||kind==75)discard;
  pixel=vec4(0.,0.,0.,1.);
}
`
export const depthFragment = `#version 300 es
precision highp float;
in vec2 uv;
flat in int kind;
${leaves}
void main(){
  if(kind==4||kind==24||kind==27||kind==75)discard;
  if((kind==5||kind==6||kind==13||kind==25||kind==40)&&leafMask(uv,kind)<.53)discard;
}`
export const fragment = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
precision highp sampler2DArray;
in vec3 world,normal;
in vec2 uv;
in float lightness;
flat in int kind;
out vec4 pixel;
uniform sampler2DShadow shade;
uniform sampler2D lettering;
uniform float shadowStep, garden, coverageAA, farPreview;
uniform vec2 detailFade;
uniform sampler2DArray surfaceColor,surfaceRelief;
uniform sampler2D probeMap,mossMicro,canopyMap,leafAtlas,cuticleMap;
uniform float materialMix, fineTier, probeMix,canopyAvailable,leafInk,surfaceDetail,bakedMoss,cuticleMix,humusMix,barkMix,graniteMix,boardMix;
${camera}${light}${leaves}${needlePigmentGLSL}${cedarNeedleGLSL}${cardGlareGLSL}${textureFunctions}${cloudFormation}${materialLight}${summitAtmosphere}${diffuseGLSL}${groundContactGLSL}${forestTreadGLSL}${ravineGlazeGLSL}${hiryuWallMaterialGLSL}${sevenLoamGLSL}${sevenStoneGLSL}${trunkMossColonyGLSL}

${grovePenumbraGLSL}
${cedarBarkGLSL}
${boughSkinGLSL}
${mossFiberGLSL}${summitCliffAirGLSL}${summitStandLightGLSL}${broadleafAgeGLSL}${localGraniteGLSL}${wetGraniteGLSL}${mossAgeGLSL}
${layeredAirGLSL}
${ravineAirDepthGLSL}
${distantForestSilhouetteGLSL}
${entryDeckRainGLSL}${boardEndWearGLSL}
${satsukiDeckGLSL}
${groveLeafGLSL}
${pebbleContactGLSL}
${weatheredPebbleGLSL}
${entryWetRockGLSL}
${scrambleWashGLSL}
${mossTreadGLSL}${rainTrackGLSL}${rillGraniteGLSL}
${trailEarthGLSL}${humusDetailGLSL}${barkDetailGLSL}${mossFeltGLSL}${rootFinishGLSL}
${rootSkinGLSL}${runnerPatinaGLSL}
${fordFinishGLSL}
${fordStepGLSL}
${glassInterior}
float visibleSun(vec3 p,vec3 normal,float soft){
  vec3 q=lightSpace(p+normal*.037)*.5+.5;
  float weight=1.-smoothstep(.402,.495,max(abs(q.x-.5),abs(q.y-.5)));
  if(weight<.01)return .35;
  q.z-=.00036;
  float tight=shadowStep*(.65+.47*smoothstep(4.,18.,length(p-eye)));
  // Same four to eight taps as before. Reuse the existing cross/ring
  // to average canopy gaps over a physical, world-space penumbra.
  float wide=mix(tight,.00490,soft*.88);
  vec2 d=vec2(tight,0.),e=vec2(wide,0.);
  float v=.25*(texture(shade,q+vec3(e.xy,0.))+texture(shade,q-vec3(e.xy,0.))
               +texture(shade,q+vec3(d.yx,0.))+texture(shade,q-vec3(d.yx,0.)));
  if(fineTier>.5&&v>.045&&v<.955){
    float rim=mix(tight,wide,.83);
    vec2 a=vec2(.73,.42)*rim,b=vec2(-.41,.84)*rim;
    v=mix(v,.25*(texture(shade,q+vec3(a,0.))+texture(shade,q-vec3(a,0.))
                +texture(shade,q+vec3(b,0.))+texture(shade,q-vec3(b,0.))),.56);
  }
  return mix(.35,v,weight);
}
${sceneLight}
vec3 tone(vec3 c){
  c=max(c,vec3(0.));
  return sqrt(c*(1.+.23*c)/(1.+c));
}
vec3 probe(vec3 ray,float lod) {
  vec2 uv=vec2(atan(ray.x,ray.z)/6.2831853+.5,acos(clamp(ray.y,-1.,1.))/3.14159265);
  vec3 logLight=textureLod(probeMap,uv,lod).rgb;
  return exp2(logLight*4.)-1.;
}
vec3 forestFill(vec3 N){
  // Cosine hemisphere sums of the licensed linear light probe, six axes.
  vec3 w=N*N;
  vec3 x=mix(vec3(.484,.5472,.432),vec3(.7858,.8615,.6536),step(0.,N.x));
  vec3 y=mix(vec3(.2417,.2756,.239),vec3(1.1364,1.2524,1.0055),step(0.,N.y));
  vec3 z=mix(vec3(.3919,.4365,.3097),vec3(.6469,.7234,.5194),step(0.,N.z));
  return (w.x*x+w.y*y+w.z*z)*vec3(.563,.596,.822);
}
struct Surface {
  vec3 tint;
  vec3 slope;
  float rough;
  float cavity;
};
vec4 mapped(sampler2DArray map,vec2 site,vec2 dx,vec2 dy,float layer){
  return textureGrad(map,vec3(site,layer),dx,dy);
}
vec2 reliefUV(vec2 st,vec2 dx,vec2 dy,float layer,vec2 ray,float facing,float amplitude,float access){
  if(amplitude<.0008)return st;
  vec2 slide=clamp(ray/max(.32,abs(facing)),vec2(-2.24),vec2(2.24))*amplitude;
  float first=mapped(surfaceRelief,st,dx,dy,layer).a;
  vec2 mid=st+slide*(first-.70);
  float second=mapped(surfaceRelief,mid,dx,dy,layer).a;
  vec2 fast=st+slide*(mix(first,second,.67)-.70);
  float texelScale=max(length(dx),length(dy));
  float enabled=step(.5,fineTier)*smoothstep(.019,.039,amplitude)*
    smoothstep(.35,1.05,length(slide)/max(.001,texelScale))*access;
  if(enabled<.071)return fast;
  // Search for the first hit along the view ray, not just the nearest
  // normal-map sample. The final linear step avoids terrace popping.
  float q=.958,previous=q-mapped(surfaceRelief,st+slide*(q-.70),dx,dy,layer).a;
  for(int i=0;i<5;i++){
    float h=q-.103;
    float under=h-mapped(surfaceRelief,st+slide*(h-.70),dx,dy,layer).a;
    if(under<=0.||i==4){
      float w=clamp(previous/max(1e-4,previous-under),0.,1.);
      return mix(fast,st+slide*(mix(q,h,w)-.70),enabled);
    }
    previous=under;q=h;
  }
  return fast;
}
float cavityProbe(vec2 st,vec2 dx,vec2 dy,float layer,vec2 sunDir,float amplitude,float access){
  if(amplitude<.014||access<.43)return 1.;
  vec2 along=normalize(sunDir+vec2(1.e-5))*(.014+.019*min(1.,amplitude*20.));
  float a=mapped(surfaceRelief,st,dx,dy,layer).a;
  float upstream=mapped(surfaceRelief,st+along,dx,dy,layer).a;
  float occlusion=smoothstep(.029,.271,upstream-a);
  return 1.-occlusion*access*.48*smoothstep(.013,.042,amplitude);
}
Surface sampledSurface(vec3 p,vec3 w,vec3 dx,vec3 dy,float layer,vec3 ray,float amplitude){
  Surface mat=Surface(vec3(0.),vec3(0.),0.,1.);
  // Only the dominant projection can justify a deeper height search.
  // Lesser axes retain the inexpensive continuous estimate at seams.
  if(w.x>.065){
    float access=smoothstep(.31,.81,w.x);
    vec2 st=reliefUV(p.zy+vec2(.16,.38),dx.zy,dy.zy,layer,ray.zy,ray.x,amplitude,access);
    mat.tint+=mapped(surfaceColor,st,dx.zy,dy.zy,layer).rgb*w.x;
    vec3 d=mapped(surfaceRelief,st,dx.zy,dy.zy,layer).rgb;
    mat.slope+=vec3(0.,-.5+d.g,.5-d.r)*w.x;
    mat.rough+=d.b*w.x;
    mat.cavity-=(1.-cavityProbe(st,dx.zy,dy.zy,layer,sun.zy,amplitude,access))*w.x;
  }
  if(w.y>.065){
    float access=smoothstep(.31,.81,w.y);
    vec2 st=reliefUV(p.xz+vec2(.45,.17),dx.xz,dy.xz,layer,ray.xz,ray.y,amplitude,access);
    mat.tint+=mapped(surfaceColor,st,dx.xz,dy.xz,layer).rgb*w.y;
    vec3 d=mapped(surfaceRelief,st,dx.xz,dy.xz,layer).rgb;
    mat.slope+=vec3(.5-d.r,0.,-.5+d.g)*w.y;
    mat.rough+=d.b*w.y;
    mat.cavity-=(1.-cavityProbe(st,dx.xz,dy.xz,layer,sun.xz,amplitude,access))*w.y;
  }
  if(w.z>.065){
    float access=smoothstep(.31,.81,w.z);
    vec2 st=reliefUV(p.xy+vec2(.75,.62),dx.xy,dy.xy,layer,ray.xy,ray.z,amplitude,access);
    mat.tint+=mapped(surfaceColor,st,dx.xy,dy.xy,layer).rgb*w.z;
    vec3 d=mapped(surfaceRelief,st,dx.xy,dy.xy,layer).rgb;
    mat.slope+=vec3(.5-d.r,-.5+d.g,0.)*w.z;
    mat.rough+=d.b*w.z;
    mat.cavity-=(1.-cavityProbe(st,dx.xy,dy.xy,layer,sun.xy,amplitude,access))*w.z;
  }
  return mat;
}
vec3 mountains(vec3 p,vec3 N,vec3 dir,float dist){
  vec2 at=vec2(p.x+p.z*.52,p.y+p.z*.74)*.002;
  vec3 aw=abs(N);aw/=dot(aw,vec3(1.));
  float cover=dot(aw,vec3(n(p.zy*.038),n(p.xz*.038),n(p.xy*.038)));
  float erosion=n(vec2(p.x*.013+p.z*.019,p.y*.0036-p.z*.0036));
  float edge=1.-smoothstep(145.,695.,dist);
  float seedling=n(p.xz*.39+vec2(.051*cover,.063*erosion));
  float canopy=.57*n(p.xz*.132+.07*erosion)+.43*n(p.zy*.137);
  float forest=.44*n(at)+.30*cover+.25*n(at*22.)+.18*erosion-.071;
  float rock=smoothstep(.54,.91,1.-N.y)*smoothstep(.47,.752,n(at*.33));
  vec3 stem=mix(vec3(.018,.086,.066),vec3(.307,.424,.178),
    smoothstep(.13,.9,forest+(canopy-.49)*.43*edge));
  vec3 base=stem*mix(1.,.66+.49*smoothstep(.27,.78,canopy)*(.68+.39*seedling),edge);
  base=mix(base,vec3(.361,.390,.333),rock*.77);
  float elevation=clamp((p.y+81.)*.006,0.,1.);
  float lit=dot(N,normalize(vec3(.72,.54,-.43)));
  float horizonGlow=smoothstep(.09,.56,elevation);
  vec3 fill=mix(vec3(.037,.099,.112),vec3(.100,.196,.233),horizonGlow);
  vec3 val=mix(fill,base,(.59+.31*elevation)*(.87+.14*forest));
  // Soft cloud shadows break up whole valleys independently of height.
  vec3 projected=p+sun*max(0.,(122.-p.y)/sun.y);
  float coverLight=1.-smoothstep(.11,.59,cloudFormationAt(projected));
  val*=(.51+.25*elevation+1.07*max(.0,lit-.042)*(.55+.45*coverLight))*(.87+.20*erosion);
  float aerial=1.-exp(-dist*.00086);
  float humidity=exp(-abs(p.y+14.-17.*(erosion-.42))*.020);
  float pooled=(1.-exp(-dist*.00156))*humidity;
  float breaks=smoothstep(.34,.66,.62*n(p.xz*.0057+vec2(time*.00016,.034))+.38*n(at*.53+.045*erosion));
  vec3 humid=vec3(.400,.565,.658);
  val=mix(val,humid,pooled*(.19+.30*breaks));
  vec3 blue=vec3(.534,.689,.872);
  return mix(val,blue,min(.92,aerial*(.94+.14*smoothstep(-.26,.09,dir.y))));
}
uniform sampler2D valleyLand;
uniform float valleyMix;
${valleyLandGLSL}
${ridgeLightGLSL}
${summitAirGLSL}
${summitReliefGLSL}
${summitNearBounceGLSL}
${summitStoneGLSL}
${summitSideGraniteGLSL}
${crownReliefGLSL}
${summitCrownTissueGLSL}
${crownMosaicGLSL}
${summitInterlockGLSL}
${summitClearGLSL}
// Regional relief from resampled elevation points. Triplanar shading
// leaves the lower, green Anbo valley distinct from the blue high crests.
vec3 taikoiwaTerrain(vec3 p,vec3 N,vec3 dir,float dist){
  vec3 w=pow(abs(N),vec3(2.1));w/=max(dot(w,vec3(1.)),.001);
  vec3 slope=N;
  float hill=dot(w,vec3(n(p.zy*.018+.21),n(p.xz*.017+.11),n(p.xy*.025+.38)));
  float forestPatch=dot(w,vec3(n(p.zy*.067+.512),n(p.xz*.071+.124),n(p.xy*.068+.666)));
  float crown=dot(w,vec3(n(p.zy*.321+.36),n(p.xz*.375+.57),n(p.xy*.331+.18)));
  float textureFade=1.-smoothstep(110.,620.,dist);
  float micro=dot(w,vec3(n(p.zy*.71),n(p.xz*.77),n(p.xy*.75)));
  float vegetation=smoothstep(.14,.85,hill*.43+forestPatch*.57);
  float contour=smoothstep(.40,.90,(1.-N.y)+.16*forestPatch);
  float altitude=kind==46?uv.x:(1050.+(p.y-69.6)/.19075)*.0005;
  float aboveTree=smoothstep(.723,.962,altitude+.056*(forestPatch-.5));
  float canopyDetail=0.,nearCrown=0.,nearRidge=0.;vec4 canopyShape=vec4(.5);
  float interlock=kind==46?canopyReliefStrength(dist,aboveTree,vegetation):0.;
  if(canopyAvailable>.5&&dist<730.&&aboveTree<.91){
    vec2 warp=vec2(hill+forestPatch*.4,forestPatch-hill*.28)*.21;
    mat2 turn=mat2(.83,.55,-.55,.83);
    float terrainRadius=length(p.xz-vec2(0.,552.));
    float terrainScale=mix(.049,.0246,smoothstep(64.,240.,terrainRadius));
    float foot=kind==48?smoothstep(.07,.82,uv.x):0.;
    // At the buried skirt the projected leaf scale is exactly the
    // surrounding slope's scale. Fine crown-specific tissue ramps in
    // toward the exposed top, instead of cutting the ground abruptly.
    float standScale=kind==46?terrainScale:mix(terrainScale,crownSurfaceScale(dist),foot);
    vec2 at=turn*(p.xz*standScale)+warp;
    vec4 upper=texture(canopyMap,at);
    vec2 topGrad=transpose(turn)*(upper.gb-.5);
    if(dist<522.){
      // The two stands only overlap over a well feathered boundary. Carry
      // their normals through the same rotated and scaled texture frames.
      float group=smoothstep(.27,.73,.68*forestPatch+.32*hill);
      mat2 twist=mat2(.53,-.849,.849,.53);
      float terrainSecond=mix(.019,.039,group);
      float scale=kind==46?terrainSecond:mix(terrainSecond,standScale*mix(.79,1.43,group),foot);
      vec2 branch=twist*(p.xz*scale)+vec2(.48,.31)+warp.yx;
      vec4 lower=texture(canopyMap,branch);
      float mixLeaves=(1.-smoothstep(345.,522.,dist))*(.22+.46*group);
      mixLeaves=interlockWeight(upper.r,lower.r,mixLeaves,interlock*.94);
      upper=mix(upper,lower,mixLeaves);
      topGrad=mix(topGrad,transpose(twist)*(lower.gb-.5)*(scale/standScale),mixLeaves);
    }
    vec4 crowns=upper;
    vec3 spread=vec3(topGrad.x,0.,topGrad.y)*w.y;
    if(w.y<.96){
      mat2 across=mat2(.59,.81,-.81,.59);
      mat2 along=mat2(.72,-.69,.69,.72);
      float crossScale=kind==48?mix(.043,standScale,foot):.043;
      vec4 a=texture(canopyMap,across*(p.zy*crossScale)+warp.yx+vec2(.37,.12));
      vec4 b=texture(canopyMap,along*(p.xy*crossScale*1.093)-warp+vec2(.18,.67));
      crowns=upper*w.y+a*w.x+b*w.z;
      vec2 dx=transpose(across)*(a.gb-.5),dz=transpose(along)*(b.gb-.5);
      spread+=vec3(0.,dx.y,dx.x)*w.x+vec3(dz.x,dz.y,0.)*w.z;
    }
    spread-=dot(spread,N)*N;
    canopyShape=crowns;
    canopyDetail=kind==46?crownReliefWeight(dist,aboveTree,vegetation):0.;
    nearCrown=kind==48?nearCrownTissue(dist,aboveTree)*smoothstep(.025,.61,uv.x):0.;
    nearRidge=kind==46?nearRidgeTissue(dist,aboveTree,vegetation):0.;
    N=normalize(N-spread*textureFade*(1.-aboveTree)*(1.05+1.04*canopyDetail+nearCrown*.62+nearRidge*.34+interlock*1.76));
    crown=mix(crown,crowns.a*.76+crowns.r*.24,textureFade);
    micro=mix(micro,crowns.r,textureFade*.94);
  }
  float canopy=vegetation*.60+.18+(crown-.49)*textureFade*.72;
  vec3 forest=mix(vec3(.043,.129,.092),vec3(.292,.418,.177),canopy);
  float reach=smoothstep(.22,.67,.46*forestPatch+.36*hill+.18*micro);
  float vernal=.34*smoothstep(.35,.68,reach)*(1.-aboveTree)*slope.y;
  forest=mix(forest,forest*vec3(1.26,1.03,.70),vernal);
  float canopyEdges=smoothstep(.55,.81,crown)*smoothstep(.39,.62,micro)*textureFade;
  forest*=.96+.19*canopyEdges;
  vec3 trees=mix(forest,vec3(.058,.154,.129),.25*(1.-vegetation));
  float scrub=clamp(.29*contour+.74*aboveTree*vegetation,0.,.89);
  trees=mix(trees,vec3(.345,.413,.250)*(.8+.36*forestPatch),scrub*.69);
  float mantle=smoothstep(.76,.976,(1.-slope.y))*smoothstep(.52,.85,forestPatch+.13*aboveTree);
  trees=mix(trees,vec3(.446,.437,.357)*(.81+.36*crown),mantle*.70);
  trees*=1.+(micro-.52)*textureFade*.66;
  if(kind==48){
    float shoulder=clamp(uv.x,0.,1.);
    trees*=mix(vec3(1.),crownRimTone(shoulder),smoothstep(.03,.72,shoulder));
    trees*=.96+.086*(lightness-.82);
    float specific=(1.-smoothstep(73.,245.,dist))*(1.-aboveTree);
    float age=.60*smoothstep(.03,.94,uv.y)+.40*forestPatch;
    vec3 cultivar=mix(vec3(.77,.90,.955),vec3(1.17,1.13,.883),age);
    float crownFoot=mix(.90,1.08,smoothstep(.09,.86,shoulder));
    trees*=mix(vec3(1.),cultivar*crownFoot,specific*.71*smoothstep(.015,.64,shoulder));
  }
  // A single directional source separates the spine from its leeward
  // fold; low cloud spots modulate it without painting false contours.
  vec3 slopeSun=normalize(vec3(.73,.36,.57));
  float strike=max(0.,dot(N,slopeSun));
  vec3 layer=mix(vec3(.39,.51,.665),vec3(1.67,1.52,1.205),pow(strike,.96));
  float cloud=cloudFormationAt(p+sun*max(0.,(142.-p.y)/sun.y));
  float cloudShade=smoothstep(-.014,.58,cloud);
  vec3 cloudLight=mix(vec3(1.029,1.01,.968),vec3(.59,.78,.92),cloudShade*.83);
  trees*=layer*cloudLight;
  // Larger wet/dry stands blend across the photogrammetric relief
  // without replacing real folds with regular procedural texture.
  float sheltered=smoothstep(.18,.69,(1.-slope.y)*.47+hill*.38+forestPatch*.15);
  float coolStand=sheltered*smoothstep(.38,.71,hill*.67+forestPatch*.33);
  float warmStand=(1.-sheltered)*smoothstep(.37,.71,vegetation)*pow(strike,.68);
  trees*=mix(vec3(1.),vec3(.78,.91,1.11),coolStand*.62);
  trees*=mix(vec3(1.),vec3(1.17,1.09,.84),warmStand*.65);
  // The cloud-free observation contributes native variations in canopy
  // and mineral exposure. Scale out the photographed lighting, then
  // light the actual DEM here, leaving no seam at the scan perimeter.
  float scan=0.,reliefLight=1.,openAnbo=0.;
  if(valleyMix>.01&&dist>42.){
    vec2 uvLand=valleyLandUV(p.xz);
    float margin=min(min(uvLand.x,uvLand.y),min(1.-uvLand.x,1.-uvLand.y));
    scan=smoothstep(.001,.155,margin)*smoothstep(44.,114.,dist)*valleyMix;
    if(scan>.004){
      vec4 observation=texture(valleyLand,uvLand);
      vec3 tileLand=observation.rgb;
      // Atlas alpha stores elevation-ray transmittance, not opacity.
      // Deep topographic shade changes colors even where mean albedo
      // would otherwise show the same bright forest on both sides.
      float sunVisibility=smoothstep(.07,.96,observation.a);
      reliefLight=mix(1.,sunVisibility,scan*.68);
      float lumaShift=smoothstep(.085,.62,tileLand.r);
      // Rare bright sites in the reserved blue range belong to the
      // observed open river corridor, not to bare rock on other slopes.
      openAnbo=smoothstep(.658,.919,tileLand.b)*scan;
      float realMineral=smoothstep(.24,.82,min(.79,tileLand.b/.617))*(1.-.34*tileLand.g);
      float conifers=smoothstep(.48,.92,tileLand.g);
      vec3 realTone=mix(vec3(.57,.70,.83),vec3(1.39,1.36,1.10),lumaShift);
      realTone=mix(realTone,realTone*vec3(.78,.95,.87),conifers*.64);
      trees*=mix(vec3(1.),realTone,scan*.79);
      trees=mix(trees,vec3(.398,.384,.308)*layer,scan*realMineral*.61);
    }
  }
  // Broken cloud cover directs the eye: short warm slopes, shaded
  // sides in cooler diffuse air, and a low far silhouette beyond both.
  float window=ridgeWindow(p,dist);
  float lateral=smoothstep(.10,.72,strike);
  float ridgeBreak=window*(.27+.73*lateral)*(.64+.36*hill);
  // Diffuse skylight is still present on the dark side. A warm shaft
  // extends across the entire illuminated flank, but can only hit what
  // the elevation-ray bake says is visible from the light.
  float incident=ridgeBreak*reliefLight;
  float diffuse=smoothstep(.08,.67,slope.y);
  float inShade=1.-smoothstep(.25,.81,reliefLight*.69+lateral*.31);
  vec3 fill=mix(vec3(.016,.026,.036),vec3(.039,.061,.069),diffuse)*inShade;
  float sunvein=smoothstep(.31,.70,incident)*(.83+.17*forestPatch);
  trees=trees*mix(vec3(.92,.955,1.006),vec3(1.53,1.33,1.06),incident)
      *mix(vec3(.76,.87,.986),vec3(1.),reliefLight)*(.76+.24*reliefLight)+fill;
  trees+=vec3(.139,.105,.052)*sunvein;
  float canopySpark=textureFade*ridgeBreak*(smoothstep(.36,.76,crown)*.18);
  trees+=vec3(.059,.067,.025)*canopySpark;
  // Small sun gaps move across whole stands, while canopy texture follows
  // the actual relief in three axes. This keeps opposite slopes distinct
  // instead of spreading the same dark green paint down both banks.
  vec2 slopeTile=p.xz*vec2(.0152,.0137)+vec2(.051*p.y,-.039*p.y);
  float standPatch=.70*n(slopeTile)+.30*n(slopeTile*.54+vec2(.17,.56));
  float midSlope=smoothstep(68.,180.,dist)*(1.-smoothstep(487.,1110.,dist));
  float openPocket=smoothstep(.32,.72,standPatch+.17*strike-.13*cloudShade);
  float sunStand=midSlope*(1.-aboveTree)*openPocket*(.29+.71*lateral)
       *(.56+.44*reliefLight);
  vec3 leafTint=mix(vec3(.855,.966,1.091),vec3(1.308,1.199,.929),openPocket);
  trees*=mix(vec3(1.),leafTint,midSlope*(1.-aboveTree)*.66);
  trees+=vec3(.059,.057,.024)*sunStand*(.42+.58*canopy);
  // Original modelled leaf-crown recesses remain discernible across
  // the middle slopes. No extra trees, no height-map or river change.
  trees*=crownRelief(canopyShape,canopyDetail*(1.-openAnbo),strike);
  trees*=interlockedCanopy(canopyShape,interlock*(1.-openAnbo)*canopyAvailable,strike);
  // Close clustered crowns read as many individual leaf-scale pockets,
  // not plain green polygonal mounds. Keep the blue ridges untouched.
  trees*=canopyFoliageTissue(canopyShape,(nearCrown+nearRidge)*(1.-openAnbo),strike);
  float greenContrast=smoothstep(.17,.69,vegetation)*textureFade*(1.-aboveTree);
  trees=mix(trees,trees*vec3(.88+micro*.28,.96+micro*.17,1.035-.138*micro),greenContrast*.81);
  float midAir=ridgeAirFill(dist,strike)*(1.-openAnbo)*smoothstep(490.,533.,eye.z);
  if(midAir>.002){
    float gorge=smoothstep(.18,.79,(1.-slope.y)*.46+cloudShade*.29+standPatch*.25);
    float shadedSlope=.41+.59*(1.-reliefLight);
    trees=ridgeReliefTint(trees,midAir*shadedSlope,gorge,standPatch,incident);
  }
  if(kind==48){
    float mosaic=crownMosaicWeight(kind,dist,aboveTree)*canopyAvailable*(1.-openAnbo);
    if(mosaic>.003){
      // A second, wider scale separates leafy branch clumps from the
      // tiny grain of the existing crown material. Keep projection
      // continuous across sloping sides instead of vertical stripes.
      vec2 seed=vec2(uv.y*.19,uv.y*.38);
      mat2 turn=mat2(.705,.709,-.709,.705);
      vec4 cluster=texture(canopyMap,turn*(p.xz*.117)+seed)*w.y;
      if(w.y<.98){
        cluster+=texture(canopyMap,turn*(p.zy*.121)+seed+vec2(.31,.12))*w.x;
        cluster+=texture(canopyMap,turn*(p.xy*.114)+seed+vec2(.07,.56))*w.z;
      }
      trees*=crownMosaic(cluster,canopyShape,strike,mosaic);
    }
    // Low near-canopy lobes must feel illuminated by the valley's
    // diffuse sky, even when their direct face is in deep shade.
    float bounce=summitNearBounce(dist,strike,aboveTree,openAnbo);
    float exposure=.45+.55*smoothstep(.14,.77,slope.y);
    vec3 shadeTint=mix(vec3(.017,.035,.028),vec3(.036,.065,.043),forestPatch);
    trees+=shadeTint*bounce*exposure*(.72+.28*micro);
  }
  // Clear sky fills the actual foreground woodland on the left and
  // the middle exposed slopes. Keep the dark gullies and blue ridge
  // silhouette; cloud visibility still limits every sunlit patch.
  float clearing=summitClearWindow(p,dist,slope.y,cloudShade,strike,openAnbo,aboveTree);
  if(clearing>.002){
    float opening=clearing*(.62+.38*reliefLight);
    float litCrown=smoothstep(.24,.74,.49*canopyShape.r+.31*canopyShape.a+.20*micro);
    vec3 leafBounce=mix(vec3(.043,.083,.054),vec3(.116,.16,.075),litCrown);
    trees=trees*mix(vec3(1.),vec3(1.47,1.56,1.36),opening)+leafBounce*opening;
  }
  float standLight=summitTissueWeight(kind,dist,uv.x,aboveTree,openAnbo);
  if(standLight>.003){
    float branch=n(p.xz*.92+vec2(.46,-.37)*p.y+vec2(.31,.13));
    float cells=.55*branch+.45*canopyShape.a;
    float face=smoothstep(-.48,.74,dot(slope,normalize(vec3(.68,.64,.37))))*.73+.27*strike;
    // Preserve the existing filtered leaf structures while making the
    // brightest little rounded tops less identical on the near slopes.
    vec3 tissue=summitTissueTint(forestPatch,uv.y,cells,uv.x,face);
    trees*=mix(vec3(1.),tissue,standLight*.72);
  }
  float aerial=1.-exp(-dist*.00106);
  float below=smoothstep(135.,590.,dist)*(1.-smoothstep(-49.,67.,p.y));
  float hazeRay=.85+.18*smoothstep(-.28,.14,dir.y);
  float ridgeFog=clamp(aerial*hazeRay + below*.083,0.,.92);

  if(kind==46&&lightness>0.&&abs(uv.y)<18.){
    float spine=abs(uv.y+.61*sin(.16*p.x+.23*p.z));
    float wet=lightness*(1.-smoothstep(1.70,8.65,spine));
    float pools=n(p.xz*vec2(.082,.284)+vec2(.17,.51));
    float ripples=n(p.xz*vec2(.46,.70)+vec2(time*.014,-time*.009));
    float shine=smoothstep(.37,.73,.58*pools+.42*ripples)+.17*(1.-smoothstep(1.8,4.3,spine));
    vec3 river=mix(vec3(.101,.205,.193),vec3(.516,.659,.693),clamp(shine,0.,1.));
    trees=mix(trees,river,wet*(.46+.43*shine)*(1.-ridgeFog*.44)*(1.-.84*scan));
  }
  if(kind==46&&openAnbo>.005){
    float current=n(p.xz*vec2(.35,.51)+vec2(time*.012,-time*.007));
    vec3 shallows=mix(vec3(.272,.353,.352),vec3(.702,.724,.665),smoothstep(.29,.75,current));
    trees=mix(trees,shallows,openAnbo*(.68+.14*(1.-ridgeFog)));
  }
  // The first few DEM rings blend into the outcrop below the lip.
  // On the visible steep faces of that join, stone breaks through the
  // canopy rather than stretching the forest texture down a wall.
  if(kind==46&&dist>12.&&dist<70.&&p.y<61.&&slope.y<.78&&dir.z>.11){
    float wall=cliffWallWeight(dist,p.y,slope.y,dir.z,openAnbo);
    vec2 faultPlane=vec2(p.x*.73+p.z*.35-p.y*.21,p.y+p.x*.22-p.z*.17);
    vec2 plate=faultPlane*vec2(.052,.084);
    float boulder=n(plate+vec2(.25,.65));
    float joints=n(vec2(.170,.438)*faultPlane+vec2(.26*boulder,.38*forestPatch));
    float slab=smoothstep(.26,.71,.66*boulder+.34*joints);
    float porous=smoothstep(.29,.74,.42*boulder+.58*forestPatch);
    float grooves=(1.-smoothstep(.027,.113,abs(joints-.523)))*(.52+.48*porous);
    vec3 granite=mix(vec3(.141,.158,.161),vec3(.423,.418,.371),slab);
    granite*=mix(vec3(.75,.82,.88),layer,.68)*cloudLight*(.67+.33*reliefLight);
    granite=mix(granite,granite*vec3(.53,.67,.69),grooves*.61);
    vec3 seamMoss=mix(vec3(.040,.064,.038),vec3(.179,.224,.139),porous);
    granite=mix(granite,seamMoss*(.58+.42*reliefLight),grooves*porous*.72);
    float ledge=cliffLedgeShade(slope.y,forestPatch,boulder);
    float run=n(faultPlane*vec2(.084,.194)+vec2(.33,.27));
    float mineral=smoothstep(.28,.80,.62*run+.38*slab);
    // Cool reflected light in wet gullies remains much dimmer than the
    // sunlit ridge. Layered rock scars retain depth at the dark join.
    vec3 reflected=mix(vec3(.062,.085,.092),vec3(.116,.135,.128),mineral);
    granite+=reflected*(.40+.60*porous)*(.65+.35*ledge)*(1.-aboveTree);
    float rooted=ledge*smoothstep(.27,.82,.57*forestPatch+.43*run);
    vec3 mossPocket=mix(vec3(.041,.077,.043),vec3(.155,.214,.109),mineral);
    granite=mix(granite,mossPocket,rooted*.51);
    trees=mix(trees,granite,wall*(.54+.46*smoothstep(.21,.71,boulder))*(1.-.48*rooted));
  }
  // Wet shoulders reflect neutral sky between the varied green tree
  // species. Keep the sunny face warm but lift deep greens toward the
  // blue canopy shadows visible from Taikoiwa.
  float gorgeShade=(1.-smoothstep(.25,.72,strike))*.59+.24*cloudShade;
  float forestTone=dot(trees,vec3(.214,.714,.072));
  vec3 greenCast=mix(vec3(.76,1.00,.89),vec3(.642,.886,1.045),gorgeShade);
  trees=mix(trees,forestTone*greenCast,.40+.23*gorgeShade);
  if(altitude<.0025)trees=mix(vec3(.081,.196,.251),trees,smoothstep(.0002,.0025,altitude));
  return ridgeClouds(overGorge(airThroughSummit(trees,p,dir,dist,cloudShade),dir,dist),dir,dist);
}

vec3 opaqueGroveFog(float humid,float lee,float ravineAir,float facing){
  vec3 fog=mix(mix(vec3(.477,.564,.574),vec3(.427,.561,.581),humid),vec3(.70,.819,.905),openness);
  vec3 groveAir=mix(vec3(.313,.438,.368),vec3(.414,.526,.426),1.-humid);
  fog=mix(fog,groveAir,max(forestMood*.81,riverAir*.19)*(1.-openness));
  vec3 ravineTint=mix(vec3(.411,.498,.528),vec3(.537,.56,.531),lee);
  fog=mix(fog,ravineTint,ravineAir*.39);
  fog+=pow(facing,6.)*mix(vec3(.38,.335,.173),vec3(.46,.425,.232),forestMood);
  return fog;
}

${treeLeafTissueGLSL}
${evergreenSurfaceGLSL}
${bridgeWireGLSL}
void main(){
  vec3 p=world,N=normalize(normal);
  vec3 ray=p-eye;
  float dist=length(ray);
  vec3 dir=ray/max(dist,.001);
  if(kind==46){
    pixel=vec4(taikoiwaTerrain(p,N,dir,dist),1.);
    return;
  }
  if(kind==48){
    vec3 canopyNormal=normalize(mix(vec3(0.,1.,0.),N,mix(.24,.42,smoothstep(.04,.78,uv.x))));
    pixel=vec4(taikoiwaTerrain(p,canopyNormal,dir,dist),1.);
    return;
  }
  if(kind==9){
    pixel=vec4(mountains(p,N,dir,dist),1.);
    return;
  }
  if(kind==34){
    float d=n(vec2(uv.y*3.7,time*.012));
    vec3 water=mix(vec3(.128,.265,.29),vec3(.398,.485,.484),smoothstep(.18,.80,d));
    float haze=1.-exp(-dist*.0017);
    pixel=vec4(mix(water,vec3(.433,.557,.625),haze*.60),1.);
    return;
  }
  bool underside=dot(N,dir)>0.;
  bool cutout=kind==5||kind==6||kind==13||kind==25||kind==40;
  bool leaf=cutout||kind==19||kind==49||kind==50||kind==54||kind==58||kind==86||kind==87||kind==88||kind==89||kind==90;
  float leafCoverage=1.,crownOptics=1.,fernOptics=.80,needleOptics=1.,broadleafOptics=1.;
  if(cutout){
    vec4 stamp=leafSurface(uv,kind);
    float mask=stamp.a;
    if(kind==6)crownOptics=stamp.b;
    if(kind==5)fernOptics=stamp.b;
    if(kind==25)needleOptics=stamp.b;
    if(kind==40)broadleafOptics=stamp.b;
    if(coverageAA>.5){
      float edge=clamp(fwidth(mask)*.77,.048,.147);
      leafCoverage=smoothstep(.375-edge,.375+edge,mask);
      if(leafCoverage<.026)discard;
    }else if(mask<.375)discard;
  }
  if((kind>=18&&kind<=23)||kind==28||kind==56||kind==57){
    float grainFade=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    if(smoothstep(detailFade.x,detailFade.y,length(ray.xz))>grainFade)discard;
  }
  // In the closed forest, beyond 52 units the final mist blend is
  // exactly one. Preserve all cutout and dither coverage, but skip the
  // shadow and material work that no longer contributes to this pixel.
  if((fineTier<.5||farPreview>.5)&&dist>=52.&&openness==0.&&kind!=4&&kind!=24&&kind!=27&&kind!=75){
    float humid=1.-smoothstep(1.75,12.2,p.y-eye.y);
    float lowBank=1.-smoothstep(2.7,10.2,p.y-eye.y);
    float lee=lowBank*smoothstep(-5.4,5.1,abs(p.x-eye.x)-4.8);
    float facing=max(.0,dot(dir,sun));
    vec3 fog=distantForestFog(opaqueGroveFog(humid,lee,riverAir,facing),p,N,dist,riverAir,openness,kind,lightness);
    pixel=vec4(fog+vec3(.46,.365,.22)*pow(facing,18.)*(.046+.157),leafCoverage);
    return;
  }
  vec2 st=vec2(p.x+p.y*.59,p.z-p.y*.77);
  // On steep sculpted boulders, a blended vertex normal can select
  // an axis that is edge-on to the actual face. That projection streaks
  // moss horizontally. Correct the texture frame without flattening
  // the directional lighting of neighbouring rounded faces.
  vec3 dpdx=dFdx(p),dpdy=dFdy(p);
  vec3 faceNormal=cross(dpdx,dpdy);
  faceNormal*=inversesqrt(max(dot(faceNormal,faceNormal),1e-12));
  if(dot(faceNormal,N)<0.)faceNormal=-faceNormal;
  bool stoneFace=kind==1||kind==8||kind==10||kind==23||kind==26||
    kind==35||kind==36||kind==41||kind==52||kind==66||kind==72||kind==73||kind==76;
  float misaligned=stoneFace?(1.-smoothstep(.23,.86,dot(N,faceNormal))):0.;
  vec3 planar=mix(N,faceNormal,misaligned*.92);
  vec3 axes=planar*planar;
  axes=axes*axes;
  axes/=max(dot(axes,vec3(1.)),.001);
  vec4 tile=texture(grain,p.zy*.116)*axes.x+texture(grain,p.xz*.116)*axes.y+texture(grain,p.xy*.116)*axes.z;
  vec4 fine=texture(grain,p.zy*.63)*axes.x+texture(grain,p.xz*.63)*axes.y+texture(grain,p.xy*.63)*axes.z;
  float coarse=dot(axes,vec3(n(p.zy*.026),n(p.xz*.026),n(p.xy*.026)));
  float grove=smoothstep(244.,271.,p.z)*(1.-smoothstep(324.,391.,p.z));
  float rockGrove=max(grove,.56*forestMood);
  float breakup=.53*tile.r+.29*fine.r+.18*fine.g;
  float facing=max(.0,dot(dir,sun));
  float gloss=.0,wirePatina=0.;
  vec3 base,windowReflection=vec3(0.);
  float moss=0.,wetness=0.,rough=.74,layer=-1.,scan=.0,scale=.56,opacity=leafCoverage,graniteSeam=1.;
  float bladeRib=0.,bladeWet=0.,bladeAge=0.,leafDew=0.,seamShade=1.,leafTransmission=.52;
  float channel=kind==0?clamp(uv.y,0.,1.):kind==30?1.:0.;
  float strength=kind==0?.036:.071;
  vec3 warp=vec3(tile.r-.5,coarse-.5,tile.b-.5)*strength;
  vec3 warpX=dFdx(warp),warpY=dFdy(warp);
  vec2 du=dFdx(uv),dv=dFdy(uv);
  vec3 original=N;
  if(kind==0||kind==1||kind==8||kind==10||kind==2||kind==14||kind==20||kind==23||kind==26||kind==30||kind==31||kind==35||kind==36||kind==37||kind==38||kind==41||kind==42||kind==44||kind==47||kind==52||kind==66||kind==73||kind==76||kind==79){
    bool trunk=kind==2||kind==14||kind==31||kind==37||kind==38||kind==42||kind==44||kind==47||kind==79;
    bool trail=kind==0;
    float shoulder=(trail&&p.z>545.)?smoothstep(3.0,6.10,-uv.x)*smoothstep(546.,553.,p.z):0.;
    bool summit=kind==10||kind==23||kind==66||trail&&p.z>541.;
    float rockTongue=smoothstep(541.4,549.4,p.z+(tile.r-.5)*2.3)
      *(1.-smoothstep(2.74,5.92,abs(uv.x)+(coarse-.5)*1.27));
    if(trail)rockTongue*=1.-.94*shoulder;
    float rise=trail?smoothstep(${SCRAMBLE_START}.0,443.,p.z)*(1.-smoothstep(538.,${SCRAMBLE_END}.0,p.z)):0.;
    float forestTread=trail?treadAmount(p.z):0.;
    float offset=trail?treadOffset(uv.x,p.z):0.;
    float worn=abs(uv.x-offset)+(.52-.11*rise)*(tile.r-.5)+.87*(coarse-.5);
    float wear=trail?1.-smoothstep(mix(.72-.18*forestTread,.40,rise),mix(1.54-.14*forestTread,.94,rise),worn):0.;
    if(trail&&p.z>212.&&p.z<225.&&uv.x>0.){
      float spur=smoothstep(212.,215.,p.z)*(1.-smoothstep(222.,225.,p.z));
      wear=max(wear,spur*(1.-smoothstep(.24,.69,abs(uv.x-(p.z-213.)*.78))));
    }
    if(trunk){
      layer=2.;scan=.89;scale=.79;
      bool alongWood=kind==14||kind==31||kind==37||kind==42||kind==44||kind==79;
      vec2 trunkUV=alongWood?vec2(uv.x*.53,uv.y*.079):vec2((p.x+p.z*.65)*.43,p.y*.043);
      float fibre=alongWood?n(vec2(uv.x*1.93,uv.y*.055)+.034*tile.r)
        :mix(n(p.zy*vec2(.88,.059)+.028*tile.r),n(p.xy*vec2(.88,.059)+.031*tile.r),N.z*N.z);
      float split=n(trunkUV*vec2(3.8,1.6)+.019*tile.r);
      float ageRidges=n(trunkUV*vec2(2.29,.76)+.038*tile.b);
      float strips=smoothstep(.44,.57,ageRidges)*smoothstep(.26,.56,tile.r);
      float bark=.47*fibre+.32*split+.21*breakup-.16*strips;
      base=mix(vec3(.053,.035,.023),vec3(.61,.464,.35),smoothstep(.18,.78,bark));
      float root=kind==31?.085:kind==14?.113+.114*garden:.28*exp(-uv.y*.65);
      moss=smoothstep(.621,.76,.71*coarse+.29*tile.r+.30*N.y+root+.10*garden);
      if(kind==31)moss*=.48+.29*smoothstep(.43,.68,tile.r);
      if(kind==14)moss*=.58+.42*smoothstep(.15,.67,N.y+.30*coarse);
      if(kind==37){
        float silver=smoothstep(.28,.70,.57*fibre+.43*split);
        base=mix(vec3(.161,.141,.100),vec3(.593,.575,.514),silver);
        moss*=.23;
        if(p.z>557.&&p.z<564.5&&p.x<-6.){
          // Silvered high grain catches the open sky between the deep
          // twists where bark split from the weathered leader.
          float weather=n(vec2(uv.x*5.7+.095*sin(uv.y*11.),p.y*.093));
          float peel=smoothstep(.33,.76,.57*weather+.29*fibre+.14*fine.r);
          vec3 exposed=mix(vec3(.233,.191,.143),vec3(.608,.535,.421),peel);
          base=mix(base,exposed,.57);
        }
        scan=.78;
      }
      if(kind==38){
        float seams=smoothstep(.43,.69,.47*strips+.53*fibre);
        base*=.64+.27*seams;
        base=mix(base,vec3(.276,.185,.101),.32*seams*(1.-moss));
        moss*=.63+.34*smoothstep(.42,.72,.73*tile.r+.27*breakup);
        scale=.69;
      }
      if(kind==79){
        // Torsion across older hardwood makes distinct lighter bark plates.
        // Mineral-grey lichen sits near occluded crevices, not brushed on top.
        vec2 worn=trunkUV*vec2(1.47,.575)+vec2(p.z*.086+p.x*.23,.029);
        float plates=smoothstep(.38,.72,.66*n(worn)+.34*fine.r);
        float cheek=smoothstep(.58,.82,.54*fine.g+.30*tile.b+.16*coarse);
        float furrow=smoothstep(.49,.76,n(vec2(worn.x*1.85+.045*tile.r,worn.y*.75)));
        float collar=smoothstep(.44,.78,.43*plates+.36*ageRidges+.21*tile.b);
        vec3 silver=mix(vec3(.231,.195,.153),vec3(.582,.536,.445),.71*plates+.29*cheek);
        vec3 lichens=vec3(.356,.424,.341)*(.87+.23*fine.g);
        base=mix(silver,lichens,cheek*(.21+.39*collar))*(1.-furrow*.25);
        moss=smoothstep(.52,.765,.52*coarse+.25*tile.g+.12*ageRidges+.17*max(N.y,0.)
          +.12*exp(-uv.y*4.1));
      }
      if(kind==42){
        float splitRun=smoothstep(.48,.74,.64*split+.36*ageRidges);
        base*=.76+.25*splitRun;
        base=mix(base,vec3(.228,.142,.073),splitRun*.26);
        moss*=.40+.29*smoothstep(.30,.82,N.y);
        scan=.83;
      }
      if(kind==44){
        float slit=n(vec2((p.x*.81+p.z*.57)*2.04,p.y*.091)+.058*tile.r);
        float oldWood=smoothstep(.32,.72,.54*slit+.35*fibre+.11*breakup);
        base=mix(vec3(.061,.045,.036),vec3(.332,.245,.171),oldWood);
        moss*=smoothstep(.21,.68,N.y+.28*coarse)*.61;
        scan=.62;scale=1.36;
      }
      if(kind==47){
        float darkFibre=n(vec2((p.x-p.z*.447)*1.9,p.y*.064)+.042*sin(p.y*.82)+.051*tile.r);
        float checks=smoothstep(.41,.68,.51*darkFibre+.32*fibre+.17*split);
        base=mix(vec3(.061,.046,.029),vec3(.326,.247,.177),checks);
        moss*=.66+.31*smoothstep(.23,.76,N.y+.38*coarse);
        scale=1.48;scan=.62;
      }
      if(kind==14||kind==31){
        float nearbyRoot=rootFinishWeight(p.z,dist);
        if(nearbyRoot>.015){
          vec4 rootAccent=mossRootAccent(uv,tile,fine,N.y);
          base*=mix(vec3(1.),rootAccent.xyz,nearbyRoot*.56);
          moss=mix(moss,max(moss,rootAccent.a*.62),.59*nearbyRoot);
        }
      }
      float trunkMoss=trunkMossWeight(kind,p.z,uv.y,dist)*(1.-smoothstep(2.7,5.0,p.y-eye.y));
      if(trunkMoss>.003){
        vec2 furrow=vec2(p.x*.68+p.z*.73,uv.y);
        float wetStripe=n(furrow*vec2(.36,.054)+vec2(.091*tile.r,.27));
        float edge=n(furrow*vec2(1.44,.21)+vec2(.022*fine.g,.53));
        float colony=trunkMossColony(wetStripe,coarse,edge,uv.y);
        // Soft, low clumps connect the actual little tufts to the basal
        // root colonies, leaving the long red-brown bark grooves visible.
        moss=max(moss,colony*.92*trunkMoss);
        float wetFurrow=smoothstep(.40,.69,wetStripe)*(.49+.51*edge);
        base*=mix(vec3(1.),vec3(.72,.80,.75),wetFurrow*trunkMoss*.30*(1.-moss));
        float mineral=smoothstep(.54,.79,.55*fine.g+.45*edge)*(1.-smoothstep(.20,.58,moss));
        base=mix(base,vec3(.337,.363,.306),mineral*trunkMoss*.12);
      }
      moss*=1.-rockGrove*.22;
      gloss=.15-.09*moss;
      wetness=(kind==31?.39:kind==38?.43:kind==42?.42:kind==44?.61:kind==79?.39:.23)*(1.-moss);
      N=normalize(N+vec3((split-.5)*.43,(coarse-.5)*.08,(ageRidges-.5)*.46));
    }else if(summit){
      // Summit slab, not a flat pale tint: slightly darker mica bands,
      // wet fissures across weathered granite and occasional pale quartz.
      layer=0.;scan=.69;scale=1.06;
      vec2 cut=vec2(p.x*.87+p.z*.49,p.z*.87-p.x*.49);
      float stria=n(cut*vec2(.245,.037)+tile.r*.049);
      float quartz=fine.g;
      float vein=n(st*.091+tile.r*.064+fine.r*.023);
      base=mix(vec3(.203,.175,.168),vec3(.655,.591,.548),.28*stria+.43*breakup+.29*quartz);
      base*=.55+.53*smoothstep(.30,.58,stria)+.16*smoothstep(.41,.54,vein);
      moss=smoothstep(.66,.77,.67*coarse+.31*breakup)*(.70+.30*(1.-smoothstep(.36,.88,N.y)));
      vec2 ridge=cut*vec2(.196,.217);
      float fault=n(ridge*.77+tile.b*.10)+.36*n(ridge*3.84);
      float fracture=(1.-smoothstep(.015,.061,abs(fault-.685)))*smoothstep(.34,.65,coarse);
      float mica=smoothstep(.63,.91,fine.b)*(.40+.60*fine.g);
      float quartzEdge=(1.-smoothstep(.021,.068,abs(vein-.545)))*smoothstep(.44,.69,breakup);
      base=mix(base,vec3(.16,.17,.16),fracture*.62);
      float crystals=smoothstep(.64,.785,n(cut*2.78+.105*fine.g))*mica;
      float edgeChalk=smoothstep(.28,.83,abs(N.z))*(.33+.67*stria);
      base=mix(base,vec3(.828,.805,.747),quartzEdge*.31+mica*.15+crystals*.09);
      base=mix(base,vec3(.417,.403,.390),edgeChalk*.12);
      if(kind==66){
        float oxide=.57*n(cut*vec2(.091,.14)+.049*coarse)+.43*stria;
        base=mix(base*.83,vec3(.452,.369,.373),smoothstep(.41,.70,oxide)*.51);
        if(p.z<32.){
          // The river bench is cool feldspar and charcoal. Weathered
          // water routes follow the rough faces, not a single pink dome.
          float shell=smoothstep(.32,.79,.54*mica+.46*stria);
          float joint=smoothstep(.14,.71,1.-N.y)*smoothstep(.39,.73,oxide+.12*fracture);
          vec3 slate=mix(vec3(.281,.276,.310),vec3(.554,.551,.557),shell);
          base=mix(base,slate,.67-.22*moss);
          base*=1.-.25*joint;
          wetness=max(wetness,.46*joint);
        }
        moss*=.22+.57*(1.-smoothstep(.37,.81,N.y));
        wetness=max(wetness,.16+.42*fracture);
      }
      gloss=.11+.16*mica;
      wetness=max(wetness,fracture*.19);
      if((kind==10||kind==66)&&p.z>544.){
        // Freshly dried feldspar is warmer than damp grey mica. A thin
        // remaining film catches the sky only in the shallow channels.
        float chisel=n(cut*vec2(.091,.39)+vec2(.13*coarse,.025*breakup));
        float basin=smoothstep(.49,.78,.63*chisel+.37*stria);
        float stoneFold=smoothstep(.21,.68,N.y+.38*stria);
        float rainFilm=clamp(.73*fracture+.37*basin*stoneFold,0.,1.);
        float proximity=1.-smoothstep(10.,24.,dist);
        float contrastingGrain=(quartzEdge*.24+mica*.13+crystals*.11)*proximity;
        vec3 dried=base*vec3(.99,.904,.917);
        vec3 settled=dried*vec3(.72,.755,.795);
        base=mix(mix(dried,settled,rainFilm*.61),vec3(.713,.654,.623),contrastingGrain);
        wetness=max(wetness,rainFilm*.69);
        rough=mix(.81,.35,rainFilm);
        gloss+=rainFilm*.20;
        if(proximity>.001){
          float crust,whiteGrain;
          base=summitStoneBed(base,cut,original,fine,breakup,rainFilm,stria,p.z,dist,crust,whiteGrain);
          base=mix(base,vec3(.307,.363,.252),crust*.67);
          rough=min(.87,rough+.10*crust+.036*whiteGrain);
          gloss+=.065*whiteGrain*(.45+.55*rainFilm);
        }
      }
      if(trail){
        vec3 grit=mix(vec3(.114,.102,.078),vec3(.467,.409,.302),breakup);
        vec3 leafSoil=mix(grit,vec3(.179,.244,.102),coarse*.32*smoothstep(.91,3.2,abs(uv.x)));
        base=mix(leafSoil,base,rockTongue);
        moss*=rockTongue;
        gloss*=rockTongue;
        wetness*=rockTongue;
        float snagSide=snagShoulderWeight(p,dist);
        if(snagSide>.004){
          float mossSide,dampSide;
          vec3 shaped=snagSideGranite(p,N,fine,tile,coarse,mossSide,dampSide);
          base=mix(base,shaped,snagSide*.94);
          moss=max(moss,mossSide*snagSide);
          wetness=max(wetness,dampSide*snagSide);
          rough=mix(rough,.68,snagSide);
          scan=mix(scan,.54,snagSide);
        }
        layer=mix(1.,0.,step(.49,rockTongue));
        scan*=.22+.53*rockTongue;
      }

    }else{
      vec3 granite=mix(vec3(.095,.106,.11),vec3(.5,.498,.463),smoothstep(.14,.88,breakup));
      layer=(kind==26||kind==20||kind==8||kind==30||kind==35||kind==36||kind==41||kind==52||kind==73||kind==76)?0.:1.;
      scan=kind==26?.82:kind==8?.67:.79;scale=kind==8?.99:kind==30?1.87:kind==52?2.4:.56;
      if(kind==26||kind==30)granite=mix(vec3(.131,.171,.175),vec3(.71,.675,.594),smoothstep(.09,.83,breakup));
      if(kind==52){
        // Small submerged quartz and iron-stained faces. The mineral tone
        // follows the actual pebbles, not a printed gravel bed.
        float mineral=n(vec2(uv.x*.23,p.x*.47+p.z*.37));
        float brightness=smoothstep(.21,.81,.55*fine.b+.45*coarse);
        vec3 quartz=mix(vec3(.31,.329,.31),vec3(.81,.769,.657),brightness);
        vec3 oxide=mix(vec3(.29,.224,.152),vec3(.59,.419,.253),brightness);
        granite=mix(oxide,quartz,smoothstep(.32,.69,mineral));
        scan=.31;rough=.71;
      }
      if(kind==35)granite=mix(vec3(.171,.153,.125),vec3(.62,.551,.447),smoothstep(.16,.87,breakup));
      if(kind==41){
        granite=mix(vec3(.074,.101,.107),vec3(.460,.457,.399),smoothstep(.13,.9,breakup));
        granite*=.74+.28*smoothstep(.33,.77,fine.r);
        scan=.82;scale=.79;
      }
      if(kind==36||kind==73){
        float stratum=n(vec2(p.x*.127+p.z*.21,p.y*.93-p.z*.071)+vec2(.046*tile.r,.028*fine.g));
        float cleft=smoothstep(.54,.76,stratum);
        float mica=smoothstep(.53,.74,fine.b);
        granite=mix(vec3(.093,.126,.136),vec3(.487,.478,.414),.31*breakup+.59*cleft+.10*mica);
        granite*=.73+.33*smoothstep(.38,.56,coarse);
        scan=.77;scale=.93;
      }
      if(kind==76){
        // Ford granite is irregularly chipped; never draw a regular
        // horizontal joint at repeated world-space Y bands.
        float sheet=n(vec2(p.x*.37+p.z*.47,p.y*.69-p.z*.15)+vec2(.043*tile.r,.021*fine.g));
        float flake=smoothstep(.32,.75,.50*sheet+.50*breakup);
        float salts=smoothstep(.60,.89,.74*tile.b+.26*fine.r);
        vec3 g=mix(vec3(.128,.154,.146),vec3(.438,.449,.386),flake);
        granite=mix(g,vec3(.538,.531,.46),salts*.26);
        scale=.76;scan=.66;
      }
      if(trail){
        vec3 soil=mix(vec3(.128,.084,.06),vec3(.57,.405,.265),smoothstep(.18,.83,breakup));
        base=mix(granite*.84,soil,.72);
        layer=(wear>.3)?3.:4.;scan=wear>.3?.85:.76;scale=wear>.3?.83:.68;
        float wall=hiryuRockWallWeight(p,uv.x,N);
        float cliff=max(gorgeGranite(p,uv.x,N),wall*.93);
        if(cliff>.04){
          float pulse=p.y*1.96+p.z*.08+.25*sin(p.z*1.71+p.x*.93);
          float split=(1.-smoothstep(.023,.142,abs(fract(pulse)-.315)))*(.32+.68*coarse);
          vec3 g=mix(vec3(.102,.148,.149),vec3(.421,.416,.353),.58*tile.r+.42*fine.g);
          base=mix(base,g*(1.-.26*split),cliff);
          float cliffRock=cliff+.15*(coarse-.5)+.13*(tile.b-.5);
          layer=cliffRock>.42?0.:1.;scale=.82;scan=.76;
          // Neither scanned material should draw a hard contour where
          // it ends. Unify the transition with the world-space glaze.
          graniteSeam=1.-(1.-smoothstep(.018,.244,abs(cliffRock-.42)))
            *smoothstep(.08,.34,cliff)*.88;
          wetness=max(wetness,.38*cliff+.21*cliff*split);
          if(wall>.002){
            float humid,plant;
            vec3 bank=hiryuRockWall(p,tile,fine,breakup,humid,plant);
            base=mix(base,bank,.72*wall);
            wetness=max(wetness,wall*humid*.66);
            moss=max(moss,wall*plant*.48);
          }
        }
        if(forestTread>.002){
          float edge=1.-smoothstep(.64,1.65,abs(uv.x-offset));
          float ditch=smoothstep(.11,.46,abs(uv.x-offset))*(1.-smoothstep(.54,1.1,abs(uv.x-offset)));
          float soilNoise=n(p.xz*vec2(.611,.35)+vec2(.034,coarse*.24));
          float rainTrack=(1.-smoothstep(.051,.159,abs(soilNoise-.50)))*ditch*(.36+.64*coarse);
          float scar= .12+.44*smoothstep(.42,.78,.61*tile.r+.39*fine.g);
          vec3 mineral=mix(vec3(.305,.230,.178),vec3(.55,.463,.324),scar);
          vec3 humus=mix(vec3(.13,.113,.077),vec3(.292,.301,.193),scar);
          float damp=smoothstep(.23,.73,.54*tile.b+.46*soilNoise+.28*rainTrack);
          vec3 floorTint=mix(mineral,humus,damp*.86);
          base=mix(base,floorTint,forestTread*edge*(.43+.49*wear));
          wetness=max(wetness,forestTread*edge*rainTrack*.48);
          gloss+=rainTrack*.154*forestTread;
        }
        if(rise>.0){
          float erosion=.48*n(vec2(p.x*.42,p.z*.16)+fine.g*.059)+.35*fine.r+.17*coarse;
          float rut=(.73+.46*smoothstep(.24,.75,erosion))*rise*wear;
          float channel=n(vec2(p.x*.55+p.z*.142,p.z*.043+.076*tile.g));
          float rill=(1.-smoothstep(.013,.069,abs(channel-.489)))
            *smoothstep(.40,.69,.57*coarse+.43*fine.r);
          vec3 wetClay=mix(vec3(.423,.339,.259),vec3(.19,.137,.105),rill*.78);
          base=mix(base,wetClay*(.65+.67*erosion),rut*.785);
          wetness=max(wetness,rise*rill*.51);
          scan*=1.-.24*rise*wear;
        }
      }else base=granite;
      float cover=.39*tile.r+.37*coarse+.24*fine.r+.17*N.y+.055*garden;
      if(kind==8)cover-=.22;
      if(kind==20||kind==30)cover-=.19;
      if(kind==52)cover-=.34;
      if(kind==26){
        cover-=.079;
        float rill=rillGraniteBand(p,p.x-(4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034)));
        // Moss creeps along the damp shoulder above the local water,
        // not onto the constantly swept submerged granite.
        if(rill>.005){
          float low=p.y-rillGraniteLevel(p.z);
          float cap=smoothstep(.065,.245,low)*smoothstep(.12,.69,N.y);
          float growth=smoothstep(.28,.72,.59*coarse+.26*tile.g+.15*fine.r);
          cover+=rill*(.20*cap*growth+.072*cap-.11*(1.-smoothstep(-.085,.11,low)));
          float damp=1.-smoothstep(.07,.41,abs(low));
          base*=mix(vec3(1.),vec3(.66,.83,.78),rill*damp*.57);
          wetness=max(wetness,rill*damp*.70);
        }
      }
      if(kind==36)cover+=.08*uv.y-.077;
      if(kind==76){
        float rain=n(vec2(p.x*.22+p.z*.35,p.y*.057)+vec2(.15,.09));
        float damp=smoothstep(.33,.73,.63*rain+.37*coarse);
        float organic=.22*damp+.18*smoothstep(.23,.91,N.y);
        base=mix(base,base*vec3(.79,.88,.82),damp*.36);
        cover+=organic-.17*smoothstep(.61,.94,uv.y);
        wetness=max(wetness,damp*.42+.18*(1.-uv.y));
      }
      if(kind==73){
        // Exposed Yakushima granite is split by a few broken, inclined
        // fractures. Avoid repeated horizontal levels like laid masonry.
        vec2 face=vec2(.31*p.x+.461*p.z,.47*p.y-.11*p.z+.13*p.x);
        float shear=n(face*vec2(.42,.38)+vec2(.2,1.07));
        float wash=n(vec2(face.x*.73+.17*shear,face.y*.30+.074*coarse));
        float shearEdge=n(face*vec2(1.28,.72)+vec2(.25*shear,.14*tile.g));
        float across=n(vec2(face.x*.93-face.y*.31,face.y*.55+.54*shear+.09*tile.r));
        float fracture=(1.-smoothstep(.019,.106,abs(shearEdge-.523)))
          *smoothstep(.39,.74,across)*smoothstep(.35,.65,shear);
        float seam=(1.-smoothstep(.022,.093,abs(across-.469)))
          *smoothstep(.33,.81,shearEdge)*smoothstep(.42,.71,wash);
        float rain=smoothstep(.35,.76,.69*wash+.22*across+.09*coarse);
        float facets=smoothstep(.18,.81,.57*shear+.31*shearEdge+.12*tile.b);
        vec3 inland=mix(vec3(.122,.154,.159),vec3(.484,.438,.370),facets);
        vec3 salt=mix(vec3(.393,.377,.335),vec3(.572,.556,.492),fine.g);
        base=mix(base,inland,.67);
        base=mix(base,salt,.27*smoothstep(.48,.83,across)*(1.-.63*rain));
        base=mix(base,base*vec3(.60,.71,.71),rain*.38);
        base*=1.-.32*fracture-.24*seam;
        cover+=.22*rain+.24*fracture+.14*seam+.26*smoothstep(.13,.80,N.y)-.285;
        wetness=max(wetness,.38*rain+.22*seam);
        rough=mix(rough,.53,.48*rain);
        scan=.62;
      }
      moss=smoothstep(.55,.677,cover)*(1.-wear);
      if((kind==0||kind==36||kind==73)&&p.z>20.&&p.z<47.){
        // On tall slabs, coherent growth follows damp cracks instead of
        // covering the whole face with equally bright moss speckles.
        float escarpment=kind==0?smoothstep(7.28,9.30,-uv.x):1.;
        float slope=(1.-smoothstep(.38,.86,N.y))*escarpment*
          smoothstep(20.,25.,p.z)*(1.-smoothstep(43.,47.,p.z));
        if(slope>.02){
          vec2 exposed=vec2(.641*p.x+.445*p.z,p.y*.53+.18*p.z);
          float slot=n(exposed*vec2(.51,.245)+vec2(.056,.591));
          float weather=n(exposed*vec2(1.940,.66)+vec2(.351,slot*.17));
          float sponge=smoothstep(.39,.78,.54*slot+.34*weather+.12*tile.b);
          float seep=smoothstep(.42,.74,.78*slot+.22*coarse);
          float green=(.20+.55*sponge)*seep;
          moss=mix(moss,green,slope*.64);
          base=mix(base,base*vec3(.74,.81,.77),slope*seep*.32);
        }
      }
      if(kind==41)moss=max(moss*.35,smoothstep(.225,.759,uv.y+(fine.r-.50)*.26)*.95);
      float byCreek=(1.-smoothstep(89.,111.,p.z))+.7*(smoothstep(123.,130.,p.z)*(1.-smoothstep(138.,146.,p.z)));
      wetness=max(wetness,clamp((.16+.84*byCreek)*smoothstep(.31,.64,tile.b+.17*(1.-original.y)),0.,1.)*(1.-moss));
      if(shoulder>.0){
        // Forest soil/cliff transition on the outside of the exposed shelf.
        float profile=smoothstep(.22,.7,.42*coarse+.24*tile.r+.34*fine.r);
        layer=1.;scale=.64;scan=.56;
        moss=max(moss,shoulder*(.33+profile*.55));
        base=mix(base,vec3(.143,.206,.102),shoulder*.48);
        wetness*=.68;
      }
      if(kind==26||kind==30||kind==52)wetness=max(wetness,(kind==30?.94:kind==52?.52:.57)*(1.-moss));
      wetness=max(wetness,rockGrove*(trail?.36:.29)*smoothstep(.23,.74,tile.b+.17*(1.-original.y))*(1.-moss));
      if(kind==36||kind==73)wetness=max(wetness,(.24+.68*(1.-uv.y))*(1.-moss));
      if(kind==41)wetness=max(wetness,(.20+.61*uv.y)*(1.-moss*.82));
      gloss+=(trail?.11:(kind==20||kind==26)?.42:.37)*(1.-moss);
      moss*=1.-channel*.81;
      wetness=max(wetness,channel*.77);
    }
    vec3 green=mix(vec3(.025,.091,.044),vec3(.51,.578,.201),
      smoothstep(.28,.88,.45*tile.r+.32*fine.r+.23*fine.g));
    vec3 wetMoss=mix(vec3(.023,.099,.063),vec3(.243,.493,.191),
      smoothstep(.24,.77,.44*tile.r+.43*fine.r+.13*fine.g));
    green=mix(green,wetMoss,rockGrove*.86);
    base=mix(base,green,moss)*(.82+.36*fine.b);
    if(dist<13.&&materialMix<.9){
      float pores=smoothstep(.42,.74,fine.b*.8+.2*fine.g);
      base*=mix(1.,.87+.28*pores,(1.-smoothstep(6.,13.,dist))*(trunk?.24:.76));
    }
    N=normalize(N+(fine.rgb-.5)*vec3(.36,.21,.39)*(1.-.59*materialMix)+(tile.rgb-.5)*.17);
  } else if(kind==33){
    // Small shadow notches between broadleaf clusters; near canopy isn't
    // painted onto the distant mountains and doesn't use flat billboards.
    float leaves=.46*n(p.xz*2.8)+.34*n(p.zy*3.37)+.20*n(p.xy*6.4);
    float cavity=smoothstep(.19,.62,leaves);
    base=mix(vec3(.036,.107,.055),vec3(.293,.428,.153),cavity*.79+.21*coarse);
    base=mix(base,vec3(.368,.426,.146),smoothstep(.55,.76,tile.r)*.34);
    float foliageTrace=.58*n(p.xz*vec2(6.1,7.6))+.42*n(p.xy*8.7);
    base*=mix(.63,1.06,smoothstep(-.50,.83,N.y))*(.79+.35*smoothstep(.33,.71,foliageTrace));
    N=normalize(N+vec3(fine.r-.5,leaves-.48,fine.g-.5)*.48);
    gloss=.035+.056*cavity;
  } else if(kind==18||kind==28||kind==43||kind==45||kind==69){
    float tiny=smoothstep(.18,.82,.45*tile.r+.33*fine.b+.22*fine.g);
    base=mix(vec3(.063,.132,.044),vec3(.41,.548,.152),tiny);
    base=mix(base,vec3(.296,.37,.087),.18*smoothstep(.39,.73,coarse));
    vec3 damp=mix(vec3(.036,.153,.088),vec3(.302,.517,.212),tiny);
    base=mix(base,damp,max(rockGrove*.78,kind==45?.88:0.));
    base*=.93+.14*fine.g;
    if(N.y<.28)base*=.72+.2*tile.r;
    gloss=.038+.065*tiny;
    if(kind==28){
      // Fibres lie on a larger colony, not opaque silhouettes of fern
      // leaves. Their olive tips subtly match the moss body behind them.
      float edge=smoothstep(.19,.96,uv.y);
      float small=smoothstep(.32,.79,.59*fine.g+.41*tile.b);
      vec3 felt=mix(vec3(.109,.202,.087),vec3(.385,.464,.192),small);
      base=mix(base,felt,.51+.21*edge)*(1.01+.12*edge);
      gloss=.031+.048*edge;rough=.82;wetness=.31;
    }
    if(kind==43)base*=mix(vec3(.79,.92,.67),vec3(.99,1.07,.96),smoothstep(.26,.81,uv.x));
    if(kind==69){
      base=mix(vec3(.074,.141,.066),vec3(.276,.379,.124),tiny)*
        (.76+.22*smoothstep(.32,.81,uv.x));
      wetness=.33;rough=.87;gloss=.035;
    }
  } else if(kind==50){
    if(dot(N,dir)>0.)N=-N;
    vec2 cell=floor(uv*2.);
    vec2 across=clamp((fract(uv*2.)*384.-8.5)/367.,0.,1.);
    vec3 mapped=leafInk>.001?texture(leafAtlas,uv).rgb:vec3(.37,.54,.49);
    mapped=mix(vec3(.37,.54,.49),mapped,leafInk);
    float breadth=1.-abs(across.x-.5)*2.;
    float mainRib=(1.-smoothstep(.012,.082,abs(across.x-.5)))*(1.-across.y*.68);
    bladeRib=clamp(.75*mainRib+.45*smoothstep(.46,.77,mapped.r),0.,1.);
    bladeAge=clamp(lightness*.83,0.,1.);
    float a=clamp(mapped.b*.82+bladeAge*.34+fine.b*.14-.15,0.,1.);
    vec3 shaded=mix(vec3(.089,.217,.103),vec3(.299,.511,.190),a);
    vec3 fresh=mix(vec3(.106,.279,.093),vec3(.449,.572,.158),a);
    shaded=mix(shaded,fresh,smoothstep(.5,1.,cell.y)*(.39+.49*cell.x));
    if(cell.x>.5&&cell.y<.5)shaded=mix(shaded,vec3(.182,.392,.133),.27*a);
    float rim=smoothstep(.78,.995,1.-breadth)*smoothstep(.48,.87,mapped.b);
    base=shaded*(.82+.26*mapped.b);
    float seam=smoothstep(.39,.65,mapped.r)*leafInk;
    base*=.87+.26*smoothstep(.38,.62,mapped.b);
    vec3 dryRib=vec3(.393,.538,.196);
    base=mix(base,dryRib,max(.28*bladeRib,.47*seam));
    base=mix(base,base*vec3(1.19,.99,.57),rim*.47);
    rough=clamp(mapped.g+.086*fine.b,.22,.79);
    bladeWet=(1.-smoothstep(.28,.57,mapped.g))*(1.-.42*bladeRib);
    wetness=.28*bladeWet+.16;
    gloss=.08+.088*bladeWet;
    float understoryShade=groveShadeLeaf(p.z,dist,bladeAge);
    base*=mix(vec3(1.),vec3(.64,.83,.94),understoryShade*(.77+.23*mapped.b));
    rough=mix(rough,.52,.38*understoryShade);
    gloss*=1.-.22*understoryShade;
    if(dist<9.&&leafInk>.05){
      // A true UV-space bump, on top of the curved, triangulated lamina.
      // Long-range leaves keep the Blender silhouette without extra taps.
      float h=mapped.r;
      float dxLeaf=texture(leafAtlas,uv+vec2(1./768.,0.)).r-h;
      float dyLeaf=texture(leafAtlas,uv+vec2(0.,1./768.)).r-h;
      vec3 T=dpdx*dv.y-dpdy*du.y,B=dpdy*du.x-dpdx*dv.x;
      float signUV=sign(du.x*dv.y-dv.x*du.y);
      vec3 t=T*signUV*inversesqrt(max(1e-12,dot(T,T)));
      vec3 b=B*signUV*inversesqrt(max(1e-12,dot(B,B)));
      float detail=(1.-smoothstep(2.8,9.,dist))*leafInk;
      N=normalize(N-(t*dxLeaf+b*dyLeaf)*detail*1.30);
    }
  } else if(kind==86){
    if(dot(N,dir)>0.)N=-N;
    float wax,age,keel;
    base=cedarNeedlePigment(uv,tile,fine,coarse,lightness,wax,age,keel);
    rough=.45+.12*(1.-wax);
    gloss=.097+.15*wax;
    wetness=.27+.29*wax;
    bladeAge=age;bladeRib=keel;leafTransmission=.29+.14*age;
  } else if(kind==54||kind==58||kind==87||kind==88||kind==89||kind==90){
    if(dot(N,dir)>0.)N=-N;
    float rib=1.-smoothstep(.014,.052,abs(uv.x-.5));
    float vein=1.-smoothstep(.022,.19,abs(fract(uv.y*10. + abs(uv.x-.5)*2.4)-.5));
    float age=clamp(.61*lightness+.23*tile.g+.16*fine.b,0.,1.);
    vec3 shade=mix(vec3(.055,.159,.081),mix(vec3(.269,.405,.179),vec3(.374,.518,.177),
                   smoothstep(.37,.72,coarse)),smoothstep(.40,.85,age));
    base=shade*(.87+.13*uv.y)+vec3(.041,.062,.013)*vein;
    base=mix(base,vec3(.363,.477,.148),rib*.63);
    if(kind==58||kind==87||kind==88){
      float serration=smoothstep(.30,.50,abs(uv.x-.5))*
        smoothstep(.52,.79,fine.b)*smoothstep(.14,.62,uv.y);
      base=mix(base*vec3(1.04,1.09,.81),vec3(.331,.465,.111),serration*.31);
    }
    gloss=.169;rough=((kind==58||kind==87||kind==88)?.29:.33)+.19*breakup;wetness=.52;
    if(cuticleMix>.002&&dist<26.){
      vec2 leafUV=(vec2((kind==58||kind==87||kind==88)?260.:4.,4.)+clamp(uv,0.,1.)*248.)/vec2(512.,256.);
      vec4 cuticle=texture(cuticleMap,leafUV);
      float degree=cuticleMix*(1.-smoothstep(16.,26.,dist));
      float cells=smoothstep(.35,.77,cuticle.b+.12*fine.r);
      float branch=smoothstep(.593,.821,cuticle.r);
      float soft=smoothstep(.28,.67,cuticle.b);
      vec3 tissue=mix(vec3(.044,.146,.066),vec3(.325,.436,.119),soft*.79+.19*age);
      tissue=mix(tissue,mix(vec3(.235,.346,.141),vec3(.427,.497,.174),age),branch*.41);
      tissue*=.836+.246*cells;
      base=mix(base,tissue,degree*.88);
      float oily=1.-smoothstep(.29,.52,cuticle.g);
      rough=mix(rough,cuticle.g+(underside?.155:.015),degree*.88);
      wetness=mix(wetness,.18+.52*oily,degree*(underside?.60:.95));
      gloss=mix(gloss,.093+.22*oily,degree*(underside?.46:.94));
      bladeAge=mix(age,soft,degree*.72);
      bladeRib=max(branch,rib*.65);
      leafTransmission=mix(leafTransmission,1.-cuticle.a,degree);
      if(dist<7.2&&fineTier>.5){
        float dxLeaf=texture(cuticleMap,leafUV+vec2(1./512.,0.)).r-cuticle.r;
        float dyLeaf=texture(cuticleMap,leafUV+vec2(0.,1./256.)).r-cuticle.r;
        vec3 T=dpdx*dv.y-dpdy*du.y,B=dpdy*du.x-dpdx*dv.x;
        float signUV=sign(du.x*dv.y-dv.x*du.y);
        vec3 t=T*signUV*inversesqrt(max(1e-12,dot(T,T))),b=B*signUV*inversesqrt(max(1e-12,dot(B,B)));
        float footprint=max(length(du),length(dv));
        float surfaceReliefScale=mix(.38,1.05,1.-smoothstep(.012,.049,footprint));
        N=normalize(N-(t*dxLeaf+b*dyLeaf)*degree*surfaceReliefScale*(1.-smoothstep(3.,7.2,dist)));
      }
    }
    // Whole-blade pigment variation survives the UV cuticle lookup.
    // Mature leaves stay deep green; the few new tips remain chartreuse.
    base*=leafMaturity(lightness,fine.b,coarse);
    bladeAge=.58*bladeAge+.42*smoothstep(.58,.91,lightness);
    if(underside){
      base=mix(base,base*vec3(.96,1.00,.85),.34);
      gloss*=.83;
    }
    if(kind==90){
      vec4 aged=agedBroadleaf(uv,fine.b,coarse);
      // Older attached leaves retain green chlorophyll through the body,
      // with tiny dry margins and lower wax, as in humid evergreen stands.
      base=mix(base,aged.rgb,.37+.41*aged.a);
      rough=max(rough,.49+.23*aged.a);
      wetness*=.87-.35*aged.a;gloss*=.74-.29*aged.a;
      leafTransmission*=.75-.21*aged.a;
    }
    if(kind==88){
      base*=vec3(.94,.99,.74);
      rough=max(rough,.53);wetness*=.75;gloss*=.61;leafTransmission=.28;
    }
    if(dist<11.){
      // Keep this leaf-local: the side veins bend into the tip rather
      // than inheriting world noise streaks or UV-independent bands.
      vec2 veins=leafVeinFinish(uv,dist,fine.r);
      vec3 pale=mix(base*vec3(1.17,1.09,.81),vec3(.23,.34,.095),.32);
      base=mix(base,pale,veins.x*.55);
      base*=1.-.113*veins.y;
      bladeRib=max(bladeRib,veins.x*.63);
      rough=mix(rough,.58,veins.x*.26);
    }
    // Glassy film traces short runs along the blade, not white painted
    // dots. When the real highlight is hidden there is no apparent glow.
    if(fineTier>.5&&dist<4.3&&!underside){
      float strands=1.-smoothstep(.025,.091,abs(fract(uv.x*12.4+.26*uv.y)-.5));
      float cluster=smoothstep(.69,.83,n(vec2(uv.y*4.7+.19*fine.r,uv.x*3.6+.49)));
      leafDew=strands*cluster*(1.-smoothstep(1.2,4.3,dist))*(1.-.55*vein)*(1.-rib);
    }
  } else if(kind==74){
    if(dot(dir,N)>0.)N=-N;
    float blade=smoothstep(.10,.83,uv.y);
    float rib=(1.-smoothstep(.03,.22,abs(uv.x-.51)))*blade;
    vec3 low=mix(vec3(.039,.127,.083),vec3(.134,.311,.110),breakup);
    vec3 tip=mix(vec3(.134,.260,.095),vec3(.487,.542,.177),.58*coarse+.42*fine.r);
    base=mix(low,tip,blade*.69)*(1.+rib*.18)*(.63+.37*lightness);
    wetness=.44+.27*blade;rough=.66-.27*rib;gloss=.08+.15*blade;
  } else if(kind==51){
    float stalk=.39*coarse+.36*fine.r+.25*tile.b;
    base=mix(vec3(.059,.068,.036),vec3(.282,.244,.093),smoothstep(.27,.77,stalk));
    gloss=.07;wetness=.19;rough=.79;
  } else if(leaf){
    if(dot(N,dir)>0.)N=-N;
    float variation=.52*tile.r+.3*fine.g+.18*uv.y;
    base=mix(vec3(.052,.146,.058),vec3(.44,.65,.184),variation);
    if(kind==40){
      float lower=.38+.62*smoothstep(.04,.85,uv.y);
      base=mix(vec3(.029,.133,.057),vec3(.394,.552,.208),variation)*(.84+.16*lower);
      if(uv.x>1.125&&textureSize(crownAlpha,0).x==512){
        float depth=smoothstep(.18,.87,broadleafOptics);
        base*=mix(vec3(.66,.83,.74),vec3(.93,1.02,.92),depth);
      }
    }else if(kind==13){
      // Separate muted established foliage from a handful of young leaves.
      // Avoid the alternating neon ribbons that made cards look like cloth.
      float flush=smoothstep(.37,.79,.49*tile.r+.29*fine.b+.22*coarse);
      vec3 old=mix(vec3(.037,.127,.061),vec3(.204,.361,.137),flush);
      vec3 young=mix(vec3(.092,.225,.084),vec3(.421,.508,.173),flush);
      base=mix(old,young,smoothstep(.47,.81,coarse)*smoothstep(.15,.73,uv.y));
    }else if(kind==5){
      // A mature fern has a more subdued leathery green and an
      // irregular midrib, not repeated bright bars along the card.
      float bud=smoothstep(.33,.78,.41*tile.r+.33*fine.r+.26*coarse);
      base=mix(vec3(.042,.135,.065),vec3(.282,.434,.154),bud);
      float rachis=(1.-smoothstep(.015,.049,abs(uv.x-.5)))*(1.-.62*uv.y);
      base=mix(base,vec3(.204,.281,.096),rachis*.44);
      float tissue=smoothstep(.55,.93,fernOptics);
      base*=mix(vec3(.79,.89,.79),vec3(1.17,1.13,1.06),tissue)*(.93+.13*fine.g);
    }else if(kind==6||kind==25)base*=vec3(.73,.81,.88);
    else if(kind==19){
      float rib=(1.-smoothstep(.0,.096,abs(uv.x-.48)))*(1.-smoothstep(.15,1.,uv.y));
      base*=vec3(.83,.92,.78)*(.76+.24*tile.r+.23*fine.r+.19*rib);
    }
    else if(kind==49){
      float rib=(1.-smoothstep(.0,.063,abs(uv.x-.5)))*(1.-smoothstep(.37,1.,uv.y));
      float side=smoothstep(.05,.52,abs(uv.x-.5));
      base=mix(vec3(.041,.151,.063),vec3(.199,.513,.181),variation*.94)*(.99-.22*side);
      base=mix(base,vec3(.255,.401,.184),rib*.37);
    }else base*=.88+.24*cos(uv.y*53.+sin(uv.x*11.));
    base=mix(base,base*vec3(.78,.95,.93),rockGrove*.66);
    gloss=.085+rockGrove*.066*smoothstep(.48,.73,fine.b);
    if((kind==6||kind==25||kind==40)&&dist<38.){
      float tide=(1.-smoothstep(15.,38.,dist));
      float age=smoothstep(.16,.88,.43*tile.r+.23*coarse+.34*lightness);
      float damp=smoothstep(.22,.81,.60*fine.r+.40*tile.b);
      vec3 skin=treeLeafTissue(uv.y,age,damp,underside);
      vec3 pigment=canopyFinish(kind,skin.x,damp,underside);
      base=mix(base,base*pigment,tide*.83);
      if(kind==40){
        float tissue=smoothstep(.20,.82,broadleafOptics);
        base*=mix(vec3(.72,.78,.67),vec3(1.05,1.035,.98),tissue);
      }
      if(kind==25){
        // The 3D bake contains the optical depth of the real woody twig
        // and its curved needles. In shadow these differ naturally.
        float tissue=smoothstep(.20,.81,needleOptics);
        base*=mix(vec3(.68,.73,.63),vec3(1.04,1.035,.98),tissue);
        if(uv.x>1.125&&textureSize(crownAlpha,0).x==512)
          base*=mix(vec3(.83,.95,.82),vec3(.99,1.03,.95),tissue);
      }
      if(kind==6){
        if(uv.x>1.125&&textureSize(crownAlpha,0).x==512)base*=mix(vec3(.78,.93,.83),vec3(.96,1.03,.92),smoothstep(.22,.87,crownOptics));
        float cut=(1.-smoothstep(7.,22.,dist))*smoothstep(.24,.74,1.-crownOptics);
        base=mix(base,base*vec3(.74,.89,.78),cut*.44);
      }
      gloss=mix(gloss,skin.z,tide);
      if(kind==6)gloss*=1.-.37*(1.-smoothstep(7.,22.,dist))*smoothstep(.24,.74,1.-crownOptics);
      wetness=mix(wetness,.17+.31*damp,tide*.56);
      rough=mix(rough,skin.y,tide);
      bladeAge=skin.x*tide;
    }
  } else if(kind==27){
    float fray=texture(grain,vec2(uv.x*1.3+uv.y*.27,uv.y*1.4-time*.38)).r;
    opacity=(1.-smoothstep(.31,1.,abs(uv.x)))*smoothstep(.28,.58,fray)*uv.y*(1.-uv.y)*1.76;
    base=vec3(.746,.795,.774);
  } else if(kind==4||kind==24||kind==75) {
    bool cascade=kind==24&&p.z<61.;
    bool ford=kind==24&&!cascade;
    vec2 at=ford?vec2(uv.x*.21,uv.y*.32):cascade?vec2(uv.x*.47,uv.y*.38):p.xz*vec2(.14,.26);
    float speed=ford?-.27:cascade?.58:.178;
    vec4 flow=texture(grain,at+vec2(.041*time,speed*time));
    vec4 wake=texture(grain,at*vec2(.56,1.55)+vec2(-time*.023,speed*1.45*time));
    float current=n(at*vec2(3.6,.52)+vec2(.02*time,(speed*1.31)*time));
    float gravel=texture(grain,st*.74+flow.b*.022).r;
    float eddy=n(st*.057+vec2(.0,.017*time));
    float whitewater=cascade?.104:ford?-.022:-.03;
    float foam=smoothstep(.573,.715,.31*flow.r+.19*wake.r+.24*current+.26*eddy+.04*abs(uv.x)+whitewater);
    N=normalize(original+vec3((flow.r-.5)*.85,0.,(wake.r-.5)*.74));
    float glint=.025+.975*pow(1.-clamp(dot(-dir,N),.0,1.),4.35);
    opacity=clamp(.274+glint*.62+foam*.43+(cascade?.25:.0),.18,.97);
    opacity*=mix(1.,.065,smoothstep(.76,1.04,abs(uv.x)));
    if(kind==75)opacity*=lightness*.65;
    vec3 shallows=mix(vec3(.043,.175,.16),vec3(.225,.378,.326),gravel);
    vec3 rayReflection=reflect(dir,N);
    vec3 reflected=skyColor(rayReflection)*.69+vec3(.028,.047,.07);
    if(probeMix>.01)reflected=mix(reflected,tone(probe(rayReflection,cascade?2.74:1.73))*.73,probeMix*.82);
    vec3 wet=mix(shallows,reflected,.05+min(.91,glint*.81+current*.093));
    wet+=vec3(.18,.27,.32)*smoothstep(.56,.7,current)*glint*.32;
    wet=mix(wet,vec3(.90,.934,.921),(cascade?.97:.85)*foam);
    wet+=.75*vec3(.69,.84,1.)*pow(max(0.,dot(reflect(dir,N),sun)),35.);
    base=wet;gloss=.24;
  } else if(kind==81){
    float linear=n(vec2(uv.x*5.2+.14*uv.y,uv.y*.69));
    float resin=n(vec2(uv.x*14.2+.35*linear,uv.y*1.17));
    float side=smoothstep(.02,.76,original.y);
    float crack=(1.-smoothstep(.031,.096,abs(linear-.477)))
      *smoothstep(.47,.77,.53*resin+.47*tile.r);
    float joinAxis=uv.y-.145*cos(6.283185*uv.x)-.04*sin(6.283185*uv.x);
    float joint=(1.-smoothstep(.008,.031,abs(fract(.25*joinAxis+.5)-.5)*4.))
      *smoothstep(.24,.80,.64*fine.r+.36*tile.b);
    vec3 wood=mix(vec3(.181,.132,.091),vec3(.514,.429,.332),.50*linear+.34*tile.b+.16*fine.r);
    float wet=smoothstep(.29,.72,.53*resin+.29*coarse+.18*(1.-side));
    base=mix(wood,wood*vec3(.55,.65,.65),wet*.62);
    base=mix(base,vec3(.498,.453,.351),side*smoothstep(.41,.77,.54*tile.r+.46*linear)*.22);
    base*=1.-.32*crack-.33*joint;
    rough=mix(.76,.40,wet);
    wetness=max(wetness,.64*wet);
    gloss=.082+.097*wet;
    layer=5.;scale=.87;scan=.27;
  } else if(kind==80){
    // Real side faces use end-grain coordinates from each cambered plank.
    // Curved growth rings are visible at the edge, not painted across
    // the tread or restarted on individual triangles of the same cap.
    float board=floor(p.z*4.+.51);
    float seed=fract(sin(board*8.482+.95)*3874.521);
    vec2 ring=vec2((uv.x-.42+(seed-.5)*.65)*1.43,uv.y+.31+.59*seed);
    float run=length(ring*vec2(1.27,.76))*11.+.76*tile.r+.31*coarse;
    float calm=1.-smoothstep(.21,.66,fwidth(run));
    float knot=smoothstep(.63,.854,fract(run))*(1.-smoothstep(.875,.98,fract(run)));
    float weather=smoothstep(.51,.81,.64*coarse+.36*fine.r);
    vec3 pale=mix(vec3(.261,.183,.114),vec3(.57,.459,.325),.32+.66*tile.b);
    vec3 bark=mix(vec3(.126,.086,.059),vec3(.314,.258,.189),.67*weather+.15);
    base=mix(pale,bark,.13+.41*weather+.45*knot*calm);
    base*=.75+.24*smoothstep(.02,.79,uv.y);
    rough=.65+.22*weather;wetness=.34+.36*(1.-calm*knot);gloss=.095+.045*fine.g;
  } else if(kind==77){
    if(dot(N,dir)>0.)N=-N;
    // Stony soil caught between exposed roots is matte, unlike the wet bark.
    float grains=smoothstep(.36,.775,.41*fine.g+.37*tile.r+.22*breakup);
    float aggregate=smoothstep(.50,.82,.69*breakup+.31*tile.b);
    float settled=smoothstep(.58,.81,.52*coarse+.31*tile.b+.17*fine.g)
      *smoothstep(-.41,.45,N.y);
    // Dark mineral clods still have visible fibrous soil on the
    // shaded root plate; do not shade this as polished rubber.
    float crumbs=n(p.xz*36.+vec2(p.y*15.,p.y*-21.));
    float flecks=smoothstep(.53,.79,crumbs);
    vec3 crumb=mix(vec3(.183,.134,.084),vec3(.431,.348,.239),
      .31*grains+.39*aggregate+.22*flecks);
    base=mix(crumb,vec3(.200,.282,.104)*(.77+.28*tile.g),.85*settled);
    rough=.94+.055*grains;
    moss=.47*settled;
    wetness=.08+.11*(1.-aggregate);
    gloss=.007;
  } else if(kind==55){
    if(dot(N,dir)>0.)N=-N;
    // The nurse log opening is an annular shell; the fitted grain is
    // darkest deeper inside, and lighter along torn fibres on the lip.
    float pore=n(vec2(uv.x*13.8,uv.y*.53)+vec2(.057*tile.r,.13));
    float split=smoothstep(.37,.71,.65*pore+.35*tile.r);
    float depth=smoothstep(.03,.77,uv.y);
    vec3 bark=mix(vec3(.081,.048,.029),vec3(.363,.249,.152),split);
    base=bark*(.91-.59*depth)*(.88+.24*fine.r);
    rough=.76+.12*coarse;
    wetness=.21+.37*split*depth;
    gloss=.046+.08*split;
  } else if(kind==53){
    if(dot(N,dir)>0.)N=-N;
    // Decayed Cryptomeria: narrow raised latewood follows the exposed
    // endgrain rather than the world axes. Sapwood is warm but never polished.
    float f=uv.y*12.9+1.37*(tile.r-.5)+.52*n(st*1.88+vec2(uv.x,.41));
    float cell=fract(f);
    float ring=smoothstep(.70,.84,cell)*(1.-smoothstep(.895,.977,cell));
    float checking=n(vec2(uv.x*7.12,uv.y*.39)+st*.027);
    float rot=smoothstep(.49,.81,.43*coarse+.57*fine.r);
    vec3 heart=mix(vec3(.105,.060,.036),vec3(.433,.246,.123),.44+.39*coarse);
    vec3 sap=mix(vec3(.204,.131,.074),vec3(.60,.389,.206),fine.b*.65+.22);
    base=mix(heart,sap,smoothstep(.46,.95,uv.y)*.79);
    base*=1.-ring*.18-rot*.23-.20*smoothstep(.66,.78,checking);
    // Fissures in the years-old break keep the deep heartwood dark.
    // On old broken wood the damp fibres never look like exposed bone.
    float ruin=smoothstep(.32,.72,.50*checking+.39*tile.r+.11*fine.r);
    if(p.z>270.&&p.z<301.)base*=mix(vec3(.56,.54,.47),vec3(.96,.85,.70),ruin);
    gloss=.063+.084*rot;
    wetness=.23+.19*rot;
    rough=.79;
  } else if(kind==32){
    float cracks=n(st*vec2(.37,1.9)+vec2(fine.r*.058,tile.r*.012));
    float knots=n(p.xy*.63+fine.r*.11);
    base=mix(vec3(.097,.054,.027),vec3(.534,.377,.205),smoothstep(.16,.79,knots));
    float latewood=smoothstep(.38,.63,cracks);
    base*=.63+.48*latewood+.19*tile.g;
    base=mix(base,base*vec3(.51,.57,.57),smoothstep(.63,.76,fine.r)*.77);
    gloss=.073;
  } else if(kind==84){
    // Tight growth rings on the leathery fan, the light underside and
    // a thin newer edge. Stable world material; no emissive spots.
    if(dot(N,dir)>0.)N=-N;
    float top=smoothstep(.22,.79,normal.y);
    float warp=.46*n(vec2(uv.x*.74,p.z*.23))+.54*fine.r;
    float rings=uv.y*42.+uv.x*3.72+(warp-.5)*3.8;
    float stripes=.57+.26*sin(rings)+.17*sin(rings*2.69+.39*uv.x);
    float mature=smoothstep(.17,.77,uv.y);
    float rim=smoothstep(.85,.98,uv.y+.07*warp);
    vec3 chestnut=mix(vec3(.140,.086,.051),vec3(.412,.288,.178),.29*stripes+.54*warp+.17*mature);
    vec3 edge=mix(vec3(.371,.292,.198),vec3(.550,.446,.307),warp);
    base=mix(vec3(.276,.215,.145)*(.80+.29*fine.r),mix(chestnut,edge,rim*.78),top);
    wetness=.33+.16*mature;
    gloss=.112+.075*rim;
    rough=.64+.11*warp;
  } else if(kind==56||kind==57){
    float vein=(1.-smoothstep(.016,.10,abs(uv.x-.50)))*(1.-.47*uv.y);
    float lace=(1.-smoothstep(.05,.20,abs(fract(uv.y*8.+abs(uv.x-.5)*2.05)-.50)));
    float rot=smoothstep(.35,.78,.54*tile.r+.46*fine.g);
    float edge=smoothstep(.43,.90,abs(uv.x-.5)*1.93+.24*fine.b);
    vec3 umber=mix(vec3(.105,.057,.030),vec3(.451,.287,.107),.48*lightness+.52*rot);
    vec3 faded=mix(vec3(.154,.080,.035),vec3(.608,.399,.148),.62*lightness+.38*fine.g);
    base=(kind==56?umber:faded)*(.97+.13*lace+.20*vein-.20*edge);
    float wet=1.-smoothstep(.34,.71,fine.b+.14*vein);
    wetness=.15+.47*wet;rough=.57+.23*rot;gloss=.076+.082*wet;
  } else if(kind==17||kind==21){
    float autumn=.8*coarse+.2*tile.r;
    base=mix(vec3(.153,.064,.029),vec3(.613,.393,.170),smoothstep(.24,.72,autumn));
    base=mix(base,vec3(.24,.327,.112),.54*smoothstep(.57,.76,tile.r));
    gloss=.046;
  } else if(kind==70||kind==71){
    if(dot(N,dir)>0.)N=-N;
    vec2 at=vec2(uv.x*3.7+p.z*.034,uv.y*.87+p.x*.14);
    float orange=smoothstep(.21,.74,.58*n(at*.58)+.27*n(at*2.48)+.15*fine.b);
    float grain=smoothstep(.51,.79,n(at*vec2(3.8,1.56)));
    vec3 under=mix(vec3(.289,.141,.083),vec3(.584,.309,.172),orange);
    vec3 peel=mix(vec3(.160,.088,.057),vec3(.474,.311,.225),fine.r);
    base=mix(under,peel,kind==71?.77:grain*.43);
    float mossLine=smoothstep(.67,.87,coarse+.096*tile.b)*(1.-smoothstep(.55,3.2,p.y-eye.y));
    base=mix(base,vec3(.143,.242,.097),mossLine*.37);
    gloss=kind==71?.086:.36;
    wetness=kind==71?.23:.43;
    rough=kind==71?.78:.47+.18*grain;
  } else if(kind==64){
    if(dot(N,dir)>0.)N=-N;
    // Amber-red cavities and old ruptures where the root arches over
    // the trail. Unlike the log's cut end, grain runs along the split.
    float rasp=n(vec2(uv.x*8.3+.077*tile.b,uv.y*1.65));
    float checks=smoothstep(.34,.72,.44*rasp+.31*fine.r+.25*tile.g);
    float heart=smoothstep(.30,.79,.68*coarse+.32*fine.b);
    vec3 cedar=mix(vec3(.124,.055,.039),vec3(.452,.255,.151),checks);
    base=mix(cedar,vec3(.548,.377,.226),.31*heart);
    base*=1.-.22*smoothstep(.559,.69,rasp);
    gloss=.064;wetness=.42;rough=.80;
  } else if(kind==78){
    // Alternating intact lime finish and rough concrete where rain works
    // back under the projecting eaves. The chips have non-regular fronts.
    vec2 at=vec2(p.x*.68+p.z*.31,p.x*-.323+p.z*.65);
    float coarseFlake=.68*n(at*.25+vec2(.42,.65))+.32*n(at*.88);
    float fineEdge=n(at*2.66+vec2(.08,.71));
    float lost=smoothstep(.520,.646,coarseFlake+.26*(fineEdge-.5));
    float lip=smoothstep(.478,.521,coarseFlake+.21*(fineEdge-.5))*(1.-lost);
    vec3 finish=mix(vec3(.651,.618,.551),vec3(.782,.739,.647),coarse);
    vec3 exposed=mix(vec3(.335,.323,.294),vec3(.52,.492,.435),breakup);
    base=mix(finish,exposed,lost)*(1.-.21*lip);
    rough=.80+.15*lost;wetness=.17+.21*lost;gloss=.043;
  } else if(kind==61){
    // Limewashed cement: rain runs under the eaves, beads at the sill
    // and then fans out on the lower splash skirt. Work in house space,
    // so thin runs align instead of jumping at each wall panel.
    vec2 q=p.xz-vec2(12.26036,222.75);
    vec2 horizontal=vec2(dot(q,vec2(.5224,-.8527)),dot(q,vec2(.8527,.5224)));
    float h=p.y-15.945;
    float front=1.-smoothstep(.073,.186,abs(horizontal.y+2.165));
    float along=mix(horizontal.y,horizontal.x,smoothstep(.19,.82,abs(dot(N.xz,vec2(.8527,.5224)))));
    float longGrain=n(vec2(along*.57+.22,h*.70+1.80));
    float run=n(vec2(along*10.1+.049*(fine.g-.5),h*.41+.19));
    float thin=n(vec2(along*25.7,h*.29+longGrain*.50));
    float wash=smoothstep(.46,.77,.40*run+.60*longGrain);
    float splash=(1.-smoothstep(.28,.78+.088*sin(along*3.71),h))*(.50+.50*wash);
    float algae=smoothstep(.31,.68,.41*tile.g+.47*wash+.12*thin)*splash;
    float roof=smoothstep(2.24,2.63,h)*smoothstep(.32,.70,.55*longGrain+.45*run);
    float sill=min(abs(horizontal.x+.105),abs(horizontal.x-2.245));
    float drips=(1.-smoothstep(.022,.21+.061*longGrain,sill+.028*(thin-.5)))
      *front*smoothstep(.30,.75,h)*(1.-smoothstep(.927,1.007,h));
    float mortar=smoothstep(.26,.77,.59*fine.r+.41*tile.g);
    base=mix(vec3(.647,.621,.554),vec3(.772,.739,.650),mortar);
    base*=1.-.095*wash-.222*splash-.18*roof;
    base=mix(base,vec3(.254,.302,.163),.53*algae);
    base=mix(base,vec3(.459,.359,.269),.55*drips);
    base+=vec3(.078,.071,.051)*smoothstep(.65,.83,thin)*wash*(1.-splash)*.42;
    wetness=.17+.39*splash+.20*drips;rough=.86;gloss=.039;
  } else if(kind==72){
    vec2 cut=vec2(p.x*.76+p.z*.49,p.z*.84-p.x*.41);
    float grainBand=n(cut*vec2(1.61,.46)+p.y*.59);
    float damp=smoothstep(.34,.79,.48*tile.r+.35*coarse+.17*grainBand);
    float oxide=smoothstep(.41,.77,.57*grainBand+.43*n(cut*.91));
    float edge=1.-smoothstep(.4,.98,N.y);
    float mica=smoothstep(.54,.88,.63*fine.g+.37*tile.b);
    base=mix(vec3(.242,.231,.203),vec3(.467,.455,.397),.39*breakup+.34*grainBand+.27*oxide);
    base=mix(base,vec3(.553,.515,.458),mica*.18);
    moss=smoothstep(.51,.78,.62*damp+.22*edge+.16*n(st*.34))*(.42+.58*edge);
    base=mix(base,vec3(.204,.273,.126),.63*moss);
    wetness=.20+.39*damp;rough=.65-.12*damp-.14*mica;gloss=.10+.14*mica;
    layer=0.;scale=.71;scan=.49;
  } else if(kind==62){
    float facingGlass=clamp(abs(dot(dir,N)),0.,1.);
    vec2 w=vec2(dot(p.xz-vec2(12.26036,222.75),vec2(.5224,-.8527)),p.y-15.945);
    float drip=smoothstep(.50,.79,n(w*vec2(18.1,.83)+vec2(.032*tile.g,.15)));
    float haze=smoothstep(.31,.78,.46*tile.r+.37*fine.r+.17*coarse);
    float veil=haze*.63+.37*drip;
    vec3 R=reflect(dir,N);
    vec3 transmitted=mix(vec3(.022,.030,.021),vec3(.089,.115,.093),.36*veil+.28*lightness);
    vec3 capture=probe(R,1.62+veil*2.3);
    vec3 reflected=capture/(.98+.81*capture);
    // Dark wired glazing, not an open rectangle. Only very low-contrast
    // foliage and sky appear in the glass. The crossed embedded wire
    // fades when it is too small to reproduce, rather than shimmering.
    float glancing=.084+.52*pow(1.-facingGlass,4.1);
    vec3 darkGlass=transmitted*(1.-.32*drip);
    vec3 forest=mix(vec3(.108,.143,.131)*(.61+.39*max(R.y,0.)),reflected,probeMix*.64);
    base=mix(darkGlass,forest,glancing);
    float down=(.32+.68*smoothstep(.05,.46,R.y));
    float leafLine=n(R.xz*7.2+vec2(.06,.54));
    float crown=.45+.55*smoothstep(.35,.65,leafLine+.24*R.y);
    windowReflection=forest*forest*down*crown*(.045+.27*glancing)*(1.-.37*veil);
    windowReflection+=vec3(.010,.015,.012)*smoothstep(.15,.62,R.y)*(.31+.69*crown)*glancing;
    // Windows have real faces and aluminum dividers. Add only a soft,
    // angle-dependent echo of nearby forest; the door stays subdued.
    float pane=smoothstep(-.22,-.002,w.x)*(1.-smoothstep(14.,26.,dist));
    if(pane>.003)windowReflection+=reflectHutForest(p,R,veil,glancing,capture)*pane;
    vec2 lattice=vec2(w.x+w.y,w.x-w.y)*24.61;
    vec2 cell=abs(fract(lattice)-.5),px=fwidth(lattice);
    vec2 wires=(vec2(1.)-smoothstep(vec2(.036),vec2(.036)+min(vec2(.34),px*.54),cell))
      *(vec2(1.)-smoothstep(vec2(.19),vec2(.53),px));
    base+=mix(vec3(.018,.024,.022),vec3(.057,.065,.061),veil)*.58*max(wires.x,wires.y);
    gloss=.31+.17*glancing;wetness=.19+.16*drip;rough=.34+.24*veil;
  } else if(kind==81){
    // Slim, oxidized aluminum glazing bead. It sits proud of the
    // dark rubber stops, keeping the pane readable from the trail.
    float abrasion=smoothstep(.31,.74,.62*tile.g+.38*fine.r);
    float oxide=smoothstep(.47,.82,.51*coarse+.49*n(vec2(p.z*2.5,p.y*.84)));
    vec3 metal=mix(vec3(.374,.399,.367),vec3(.651,.704,.667),abrasion);
    base=mix(metal,vec3(.332,.346,.296),oxide*.55);
    gloss=.47;wetness=.10+.27*oxide;rough=.34+.25*oxide;
  } else if(kind==91){
    // The white adhesive tags on the actual hut are not legible at
    // trail distance; low-contrast aged ink, not fictitious instructions.
    float fiber=.55*fine.r+.45*tile.g;
    float vertical=smoothstep(.22,.38,uv.x)*(1.-smoothstep(.62,.80,uv.x));
    float rows=1.-smoothstep(.035,.13,abs(fract(uv.y*12.+.12)-.5));
    float faded=vertical*rows*smoothstep(.28,.70,fiber);
    base=mix(vec3(.67,.665,.598),vec3(.79,.765,.69),fiber);
    base=mix(base,vec3(.36,.37,.34),faded*.28);
    rough=.90;wetness=.12;gloss=.025;
  } else if(kind==63||kind==65||kind==67||kind==68){
    float slot=kind==63?2.:kind==65?3.:kind==67?4.:5.;
    float label=texture(lettering,vec2(kind==63?1.-uv.x:uv.x,(slot+1.-uv.y)/8.)).a;
    vec3 plaque=kind==65?vec3(.428,.225,.143):vec3(.177,.135,.096);
    base=mix(plaque*(.79+.33*fine.r),vec3(.82,.767,.60),label);
    rough=.70;gloss=.067;
  } else if(kind==85){
    float label=texture(lettering,vec2(uv.x,(6.+2.*(1.-uv.y))/8.)).a;
    float age=smoothstep(.27,.76,.64*tile.r+.36*fine.g);
    vec3 brown=mix(vec3(.356,.193,.121),vec3(.520,.296,.181),age);
    base=mix(brown,vec3(.87,.84,.72),label);rough=.79;gloss=.055;
  } else if(kind==59){
    // Galvanized steel holds a cool broad highlight and restrained zinc
    // mottling, not the same warm wood or near-black handrail material.
    vec2 at=vec2(p.x*.54+p.z*.71,p.y*.48);
    float patina=smoothstep(.27,.77,.55*n(at*.48)+.32*fine.r+.13*coarse);
    float waterTrack=n(vec2(at.x*2.87,at.y*.36)+vec2(.17*coarse,.26));
    float oxide=smoothstep(.67,.88,waterTrack)*smoothstep(.48,.72,coarse);
    base=mix(vec3(.218,.265,.253),vec3(.54,.579,.544),patina);
    base=mix(base,vec3(.228,.218,.157),oxide*.51);
    rough=.385+.24*patina;wetness=.21+.19*waterTrack;gloss=.43;
  } else if(kind==60){
    float sand=smoothstep(.32,.66,.56*fine.r+.44*tile.g);
    float pores=smoothstep(.56,.75,n(p.xz*3.18+p.y*.87));
    // White-grey face grit stays fine when close; most of the green
    // rain spatter belongs to the lower shaded skirt, not a tiled pattern.
    vec2 q=p.xz-vec2(12.26036,222.75);
    float crossSlope=dot(q,vec2(.8527,.5224));
    float h=p.y-15.945;
    float slope=(1.-smoothstep(-2.97,-2.14,crossSlope))*smoothstep(.88,.99,N.y);
    float spill=smoothstep(.39,.76,.61*pores+.27*coarse+.12*tile.g);
    float capillary=(1.-smoothstep(.23,.72,h))*smoothstep(.39,.82,.62*coarse+.38*tile.g);
    base=mix(vec3(.312,.310,.283),vec3(.547,.530,.493),.69*sand+.31*coarse);
    base*=1.-.13*pores;
    base=mix(base,vec3(.224,.259,.187),.48*capillary);
    base=mix(base,base*vec3(.72,.78,.81),slope*spill*.54);
    rough=mix(.89,.58,slope*spill);
    wetness=.15+.28*capillary+.38*spill*slope;
    gloss=.045+.15*slope*spill;
  } else if(kind==22){
    base=mix(vec3(.14,.151,.155),vec3(.355,.271,.179),smoothstep(.34,.74,tile.r));
    gloss=.34;
    if(p.z>54.&&p.z<90.){
      float grey=smoothstep(.24,.76,.61*tile.r+.39*fine.g);
      float oxide=smoothstep(.66,.87,.68*tile.b+.32*fine.r);
      base=mix(vec3(.192,.214,.205),vec3(.292,.327,.318),grey);
      base=mix(base,vec3(.295,.236,.155),oxide*.28);
      gloss=.19+.12*grey;wetness=.14+.20*oxide;rough=.58+.18*grey;
    }
  } else if(kind==7) {
    // Rounded rope strands, not a broad bright tube. The circumferential
    // coordinate is seamed on the mesh; world distance keeps each twisted
    // run coherent when the camera crosses a length joint or looks back.
    vec3 tangent=dpdy*du.x-dpdx*dv.x;
    float hand=sign(du.x*dv.y-dv.x*du.y);
    tangent*=hand*inversesqrt(max(1e-12,dot(tangent,tangent)));
    vec3 around=normalize(cross(tangent,N)+vec3(0.,1e-5,0.));
    float along=abs(tangent.y)>.88?p.y*.98:p.z;
    float strand=uv.x*6.+along*11.36;
    float fibre=uv.x*18.-along*38.14;
    vec2 braid=wireBraidProfile(strand);
    float roll=braid.x,trench=braid.y;
    float anti=1.-smoothstep(.102,.73,fwidth(strand));
    float hair=cos(6.283185*fibre)*(1.-smoothstep(.086,.56,fwidth(fibre)));
    float zinc=smoothstep(.28,.82,.57*fine.r+.43*tile.r);
    float damp=smoothstep(.35,.73,n(vec2(p.z*.297,p.y*.54)+vec2(.3,.913)));
    float oxide=smoothstep(.65,.86,.40*fine.g+.44*tile.r+.16*coarse);
    vec3 steel=mix(vec3(.105,.136,.142),vec3(.298,.382,.391),zinc*.84+.081);
    steel=mix(steel,vec3(.269,.218,.161),oxide*.44*(.64+.36*damp));
    base=steel*(.80+.36*roll*anti-.43*trench*anti+.12*fine.b+.065*hair);
    wirePatina=weatherBridgeWire(roll,dist,.61*fine.r+.39*tile.b,damp);
    N=normalize(N+(around+tangent*.18)*sin(strand*6.283185)*anti*(.33-.16*wirePatina));
    rough=.40+.19*zinc-.12*roll*anti;wetness=.31+.26*damp*(1.-oxide);
    gloss=.210+.165*roll*anti;
    if(wirePatina>.001){
      vec3 coolGrey=mix(vec3(.085,.102,.100),vec3(.224,.267,.258),zinc);
      base=mix(base,coolGrey*(.78+.25*roll*anti+.19*fine.b),wirePatina*.88);
      rough=mix(rough,.55+.17*tile.b,wirePatina*.79);
      gloss*=1.-.62*wirePatina;
    }
  } else if(kind==11)base=vec3(.275,.19,.156)*(.75+.48*tile.r);
  else if(kind==15){base=vec3(.102,.194,.217);gloss=.4;}
  else {
    vec2 grainUV=vec2((p.z+p.y)*.485,p.x*.079);
    float lines=n(grainUV*vec2(4.82,.6)+vec2(.034*tile.r,.032*coarse));
    float timber=smoothstep(.16,.83,.41*n(grainUV)+.23*tile.r+.19*fine.g+.17*lines);
    float grainFissure=smoothstep(.575,.71,lines)*smoothstep(.32,.67,fine.r);
    base=mix(vec3(.167,.125,.085),vec3(.604,.514,.394),timber);
    if(kind==12)base=vec3(.678,.643,.53)*(.82+tile.r*.28);
    if(kind==16){
      float stamp=texture(lettering,vec2(uv.x,(uv.y+step(lightness,.7))/8.)).a;
      base=mix(base*.74,vec3(1.28),stamp);
    }
    if(kind==3||kind==29){
      layer=5.;scan=kind==29?.55:.33;scale=.75;wetness=smoothstep(.46,.72,.68*tile.r+.4*coarse)*.51;
      base*=.88+.18*fine.b;
      base=mix(base,base*.48,grainFissure*.43);
      base=mix(base,vec3(.209,.283,.128),smoothstep(.62,.76,.7*coarse+.22*tile.r)*.79);
    }
    gloss=.095;
  }
  if(layer>=0.&&materialMix>.01&&dist<50.){
    vec3 weights=axes;
    // Bark photo grain follows the dominant axis. Raised moss reduces the
    // photographed substrate rather than ink-painting the same moss everywhere.
    float alive=materialMix*(1.-smoothstep(27.,50.,dist))*(1.-.68*moss)*graniteSeam;
    if(fineTier<.5&&max(weights.x,max(weights.y,weights.z))>.83)
      weights=step(vec3(.78),weights);
    Surface mat;
    if(kind==29){
      // The planks span the bridge. Restart the grain for each board so
      // the photo's seams cannot run along its entire length.
      float board=floor(p.z*4.+.51);
      float season=fract(sin(board*.918+9.69)*4372.183);
      vec3 site=p.zyx*scale+vec3(season*.729,0.,season*.339);
      mat=sampledSurface(site,weights.zyx,dpdx.zyx*scale,dpdy.zyx*scale,layer,dir.zyx,0.);
      mat.slope=mat.slope.zyx;
      float gray=dot(mat.tint,vec3(.3,.59,.11));
      mat.tint=mix(vec3(gray)*vec3(1.09,1.034,.937),mat.tint,.16+.43*wetness);
      mat.tint*=.81+.24*season;
      // Cedar grain is visible at walking distance, but filters away
      // toward the other bank. Fine cracks follow rather than cross it.
      float id=floor(p.z*4.+.51),crosscut=uv.y;
      float grainAmp=1.-smoothstep(.017,.076,length(fwidth(p.xz)));
      float knots=n(vec2(p.x*.78+id*.13,id*.113+2.));
      float seam=smoothstep(.22,.78,crosscut)*smoothstep(.19,.61,1.-crosscut);
      float fibre=n(vec2(p.x*2.1+season*3.,(crosscut+.098*knots)*5.9+id*.386));
      float crack=smoothstep(.54,.83,fibre)*smoothstep(.45,.71,knots)*seam;
      float patina=smoothstep(.45,.75,n(vec2(p.x*1.9,p.z*.54+id*.021)));
      mat.tint*=mix(vec3(1.),vec3(.73,.79,.74),.70*patina+.28*(1.-seam));
      mat.tint*=1.-crack*.45*grainAmp;
      float edge=(1.-smoothstep(.065,.235,abs(crosscut-.042)))+
        smoothstep(.83,.985,crosscut);
      float lowGrain=smoothstep(.42,.76,.45*patina+.55*n(vec2(p.x*.941+id*.151,p.z*.842)));
      float rain=clamp(edge*.39+lowGrain*.61,0.,1.);
      mat.tint*=mix(vec3(1.022,.971,.884),vec3(.552,.611,.606),rain*.68);
      mat.rough=mix(mat.rough,.38,rain*.38);
      wetness=max(wetness,rain*.66);
      if(original.y>.71&&dist<12.){
        float endSide=abs(uv.x-.5);
        float pooled=smoothstep(.48,.735,.69*patina+.31*fibre)*(1.-smoothstep(.10,.28,abs(uv.y-.48)));
        float nailSite=(1.-smoothstep(.011,.047,abs(endSide-.42)))*(1.-smoothstep(.13,.29,abs(uv.y-.513)));
        float toneDown=(1.-smoothstep(5.,12.,dist))*pooled;
        mat.tint=mix(mat.tint,mat.tint*vec3(.671,.757,.743),toneDown*.42);
        float nail=1.-step(.1,mod(board+8.,3.));
        mat.tint=mix(mat.tint,mat.tint*vec3(.614,.504,.394),nailSite*nail*.414);
        wetness=max(wetness,toneDown*.81);
        gloss+=.116*toneDown;
      }
    }else if(kind==14||kind==31||kind==37||kind==42||kind==44){
      // Along-axis UVs are transported by the rings of limbs and logs.
      // Derivatives keep the photographed relief in that same tangent frame.
      vec2 grainUV=vec2(uv.x,uv.y*.81);
      vec2 dx=vec2(du.x,du.y*.81),dy=vec2(dv.x,dv.y*.81);
      vec3 tint=mapped(surfaceColor,grainUV,dx,dy,layer).rgb;
      vec3 relief=mapped(surfaceRelief,grainUV,dx,dy,layer).rgb;
      float handed=sign(dx.x*dy.y-dy.x*dx.y);
      vec3 x=(dpdx*dy.y-dpdy*dx.y)*handed,y=(dpdy*dx.x-dpdx*dy.x)*handed;
      x*=inversesqrt(max(1e-12,dot(x,x)));
      y*=inversesqrt(max(1e-12,dot(y,y)));
      if(kind==37){
        float gray=dot(tint,vec3(.296,.611,.093));
        tint=mix(vec3(gray*.97+.074)*vec3(1.058,1.013,.921),tint,.23);
      }
      mat=Surface(tint*(kind==31?.79:kind==42?.84:1.),x*(.5-relief.r)+y*(relief.g-.5),relief.b,1.);
    }else{
      // Unique material phases on neighbouring stones, with a gentle
      // domain warp that avoids obvious straight texture repeats.
      vec3 drift=warp;
      if(kind==1||kind==8||kind==20||kind==23||kind==26||kind==35||kind==41)
        drift+=vec3(.133,.049,.089)*uv.x;
      float nearRelief=(1.-smoothstep(4.2,11.5,dist))*surfaceDetail;
      float relief=(kind==0?.059:kind==35?.042:kind==1||kind==26||kind==36?.075:.051)*
        scale*nearRelief*(.54+.46*fineTier)*(1.-.55*moss);
      mat=sampledSurface(p*scale+drift,weights,dpdx*scale+warpX,dpdy*scale+warpY,layer,dir,relief);
    }
    vec3 tint=mat.tint;
    if(kind==10||kind==23||kind==66||(kind==0&&p.z>545.&&layer<.5)){
      float value=dot(tint,vec3(.29,.61,.10));
      tint=mix(tint*.73,vec3(value*.71+.132)*vec3(1.040,.980,.944),.88);
      if(kind==66&&p.z<32.)tint=mix(tint*.80,vec3(.897,.903,.973)*(value*.70+.11),.72);
    }else if(layer<1.5){
      tint*=1.-wetness*.34;
      if(kind==35)tint=mix(tint,vec3(.343,.283,.202),.31);
      if(kind==36)tint*=.77+.24*smoothstep(.15,.75,uv.y);
      if(kind==41)tint*=.662+.23*smoothstep(.31,.70,coarse);
      if(kind==8)tint*=.72+.21*coarse+.04*step(p.z,149.);
      if(kind==26)tint*=mix(vec3(1.),vec3(.76,.86,.89),rockGrove*.63);
    }else if(layer>2.5&&layer<4.5){
      tint*=1.-wetness*.22;
    }
    base=mix(base,tint,scan*alive);
    if(kind==8&&p.z>129.4&&p.z<138.3&&dist<23.){
      base*=fordStepGrain(p,uv,fine.r,coarse,wetness,dist);
    }
    if(kind==44||kind==47)base*=.49+.34*smoothstep(.24,.83,breakup);
    if(kind==44&&dist<22.){
      float skin=boughSkinWeight(p.z,dist,moss);
      vec3 fibres=boughBarkFibre(uv,tile,fine);
      // The raised bark receives broad diffuse light through crevices;
      // the original baked occlusion still darkens where branches join.
      base=mix(base,max(base*1.23,fibres+vec3(.083,.063,.039)),skin*.72);
      rough=mix(rough,.76,skin*.39);
    }
    if(kind==31||kind==38)base*=mix(1.,.81+.13*smoothstep(.28,.73,tile.r),rockGrove);
    if(kind==0){
      vec3 sediment=vec3(.282,.337,.319)*(1.+.42*(fine.b-.54));
      base=mix(base,sediment,channel*.38);
      if(p.z>541.&&p.z<551.){
        // Carry moss and loose earth into the weathered edges rather
        // than switching to stone at a straight route coordinate.
        float fade=smoothstep(541.,543.,p.z)*(1.-smoothstep(549.7,551.,p.z));
        float edge=smoothstep(1.13,3.7,abs(uv.x)+.81*(tile.r-.5));
        vec3 shoreMoss=mix(base,vec3(.199,.293,.126)*(1.+.30*(fine.b-.5)),fade*edge*.50);
        base=mix(shoreMoss,base,smoothstep(.36,.93,breakup));
      }
      vec3 rainClay=base*vec3(.84,.79,.71)+vec3(.022,.009,.008);
      base=mix(base,rainClay,grove*.51);
    }
    vec3 tangent=mat.slope-N*dot(N,mat.slope);
    float tactile=surfaceDetail*(1.-smoothstep(9.,22.,dist))*(1.-.5*moss);
    float reliefPower=(kind==3||kind==29)?.68:kind==2?.89:kind==14?.69:1.02;
    N=normalize(N+tangent*reliefPower*alive*(1.+.32*tactile));
    if(kind==1||kind==26||kind==36||kind==41)wetness=max(wetness,
      tactile*.57*smoothstep(.28,.71,1.-mat.rough)*(.44+.56*riverAir)*(1.-.68*moss));
    seamShade=mix(1.,mat.cavity,alive);
    rough=mix(rough,mat.rough,alive);
  }
  if(kind==29&&p.z>157.0&&p.z<164.6){
    // The short worn cedar sleepers are not bridge decking. Their pale
    // exposed grain runs across the trail; rain and earth darken the lips.
    float lip=smoothstep(.075,.285,abs(uv.y-.50));
    float grain=n(vec2(p.x*1.72,p.z*31.0+tile.r*.81));
    float splits=smoothstep(.63,.82,grain)*smoothstep(.34,.66,fine.r);
    float worn=(1.-lip)*smoothstep(.27,.66,coarse);
    vec3 cedar=base*vec3(1.14,1.03,.85);
    base=mix(base,cedar,.56+.36*worn);
    base*=1.-.28*splits*(1.-smoothstep(6.,16.,dist));
    base*=mix(1.,.67,lip*.70+.28*tile.g);
    wetness=max(wetness,lip*.62+.16*tile.g);
    rough=mix(rough,.49,worn*.42);
  }
  vec3 actualMineral=vec3(1.);float actualMineralWeight=0.;
  if(graniteMix>.002&&(kind==10||kind==23||kind==66)&&p.z>544.&&dist<19.){
    // Coarse Yakushima biotite granite: pale tabular orthoclase phenocrysts
    // among feldspar, quartz and discrete darker biotite. Same mineral map
    // supplies tint, roughness and tiny faceted normal changes.
    float mineralMix=graniteMix*smoothstep(544.,547.,p.z)*(1.-smoothstep(8.,19.,dist))*(1.-.72*moss);
    vec3 drift=vec3(coarse,tile.r,tile.g)*.019;
    vec3 mw=axes;
    if(fineTier<.5&&max(mw.x,max(mw.y,mw.z))>.83)mw=step(vec3(.78),mw);
    // Weathered zones desaturate the mineral tint, without
    // smoothing out its centimetre-scale individual grains.
    Surface mineral=sampledSurface(p*1.333+drift,mw,dpdx*1.333,dpdy*1.333,8.,dir,.006);
    float weather=smoothstep(.40,.73,.67*coarse+.33*tile.b);
    float bandAge=.19+.38*weather;
    vec3 pigment=mineral.tint*(1.-wetness*.18);
    // Preserve existing large-scale water staining and weathering.
    base=mix(base,pigment*(.81+.25*coarse),mineralMix*.28);
    actualMineral=clamp(mineral.tint/vec3(.58,.565,.539),vec3(.66),vec3(1.29));
    actualMineral=mix(actualMineral,vec3(dot(actualMineral,vec3(.29,.59,.12))),bandAge*.46);
    actualMineralWeight=mineralMix;
    vec3 grain=mineral.slope-N*dot(N,mineral.slope);
    N=normalize(N+grain*mineralMix*.92);
    rough=mix(rough,mineral.rough,mineralMix*.58);
  }
  if(graniteMix>.002&&dist<22.&&(kind==1||kind==26||kind==36||kind==41||kind==73||kind==76)){
    float w=graniteMix*wetGraniteWeight(p.z,dist,moss,wetness);
    if(w>.002){
      vec3 axis=axes;
      if(fineTier<.5&&max(axis.x,max(axis.y,axis.z))>.83)axis=step(vec3(.78),axis);
      vec3 phase=vec3(.013,.041,.027)*uv.x;
      Surface mineral=sampledSurface(p*1.333+phase,axis,dpdx*1.333,dpdy*1.333,8.,dir,.0065);
      vec3 ratio=clamp(mineral.tint/vec3(.58,.565,.539),vec3(.66),vec3(1.36));
      // Preserve the wet blue-grey rock and the dark water line. Quartz
      // and biotite only modulate the original opaque material.
      base*=mix(vec3(1.),ratio,w*.59);
      vec3 slope=mineral.slope-N*dot(N,mineral.slope);
      N=normalize(N+slope*w*.78);
      rough=mix(rough,mineral.rough,w*.27*(1.-wetness*.67));
    }
  }
  if(graniteMix>.002&&dist<17.&&(kind==1||kind==8||kind==20||kind==36||kind==41||kind==76)){
    float w=graniteMix*localGraniteWeight(p.z,dist,moss);
    if(w>.003){
      // Avoid the stretched vein texture on steep exposed slabs. The
      // real coarse grains are projected from their actual face normals.
      vec3 axis=axes;
      if(fineTier<.5&&max(axis.x,max(axis.y,axis.z))>.83)axis=step(vec3(.78),axis);
      vec3 phase=vec3(.013,.041,.027)*uv.x;
      Surface m=sampledSurface(p*1.333+phase,axis,dpdx*1.333,dpdy*1.333,8.,dir,.0045);
      float patina=smoothstep(.29,.72,.64*coarse+.36*tile.b);
      vec3 damp=m.tint*mix(vec3(.62,.69,.64),vec3(.86,.85,.78),patina)*(1.-wetness*.22);
      float substrate=kind==8?.42:.61;
      base=mix(base,damp,w*substrate);
      vec3 grain=m.slope-N*dot(N,m.slope);
      N=normalize(N+grain*w*.64);
      rough=mix(rough,m.rough,w*.35);
    }
  }
  if((kind==10||kind==23||kind==66)&&p.z>547.){
    // Water tracks start at real seams over the lip; lichen only takes
    // hold on quiet mineral patches, not along a painted terrain band.
    vec2 lip=p.xz-vec2(0.,552.);
    float rise=n(lip*vec2(.18,.27)+vec2(.56,.11));
    float staining=n(lip*.14+vec2(.14,.58));
    float track=(1.-smoothstep(.025,.133,abs(fract(p.x*.38+p.z*.22+.43*rise)-.52)))
       *smoothstep(.36,.73,.64*rise+.36*coarse);
    float clot=smoothstep(.47,.82,.45*tile.g+.35*fine.r+.20*staining)
       *(1.-smoothstep(.04,.54,track))*smoothstep(.25,.57,1.-abs(N.y-.68));
    float shellWet=track*smoothstep(.09,.58,1.-N.y);
    float ore=smoothstep(.39,.73,.54*staining+.46*breakup);
    vec3 stain=mix(vec3(.452,.403,.323),vec3(.529,.529,.51),ore);
    vec3 mineral=mix(vec3(.537,.557,.415),vec3(.661,.672,.552),fine.r);
    base=mix(base,stain,.42*ore+.17*shellWet);
    base=mix(base,mineral,.59*clot);
    base*=1.-.23*shellWet;
    wetness=max(wetness,.67*shellWet);
    rough=mix(rough,.38,.58*shellWet);
  }
  if(kind==10&&p.z>549.){
    float trace=abs((p.z-552.)-(p.x*.391-.86+.16*sin(p.x*1.57+.11*p.z)));
    float split=(1.-smoothstep(.032,.104,trace))*smoothstep(-4.62,-3.87,p.x)*(1.-smoothstep(1.94,2.59,p.x));
    float quartz=smoothstep(.64,.89,n(p.xz*2.40+.037*tile.r));
    base=mix(base,base*.49,split*.54);
    base=mix(base,vec3(.848,.817,.734),quartz*.084);
    float stratum=n(vec2(p.x*.21+p.z*.34,p.y*.39-p.z*.102)+vec2(.049*tile.r,.018*fine.g));
    float rusty=n(p.xz*.33+.032*tile.b);
    float iron=smoothstep(.43,.77,rusty)*smoothstep(.11,.64,1.-N.y);
    base=mix(base,base*vec3(1.01,.81,.65),iron*.27);
    float darkBand=smoothstep(.58,.77,stratum)*smoothstep(.29,.60,coarse);
    base*=1.-.17*darkBand;
    // The old slab is pale only on its high, dry faces. Dark pools
    // collect in shallow depressions and continue into the worn split.
    float eroded=n(p.xz*vec2(.15,.23)+vec2(1.74,-.068)+.061*tile.b);
    float dryRim=smoothstep(.09,.76,.72*N.y+.28*coarse);
    float puddle=smoothstep(.49,.77,.68*eroded+.32*coarse+.18*split)*dryRim;
    float seam=smoothstep(.42,.79,n(vec2((p.x+p.z*.61)*.79,p.y*1.42-p.z*.20))
      +.15*tile.b-.06)*smoothstep(.30,.63,eroded);
    base=mix(base,base*vec3(.55,.65,.64),max(.34*puddle,.37*seam));
    float lichen=smoothstep(.62,.86,.53*tile.g+.31*fine.b+.16*eroded)
      *smoothstep(.30,.68,coarse)*(1.-smoothstep(.26,.58,puddle));
    base=mix(base,vec3(.335,.389,.246),lichen*.52);
    wetness=max(wetness,puddle*.72);
    rough=mix(rough,.29,puddle*.65);
    // Granite is a collection of grains and slightly different sheets.
    // In particular the lip faces turn cold rather than reflecting the
    // same pale light as the flat face next to the player's feet.
    float cutAxis=(p.z-552.)+p.x*.329+.13*sin(p.x*1.13+(p.z-552.)*.67);
    float plates=smoothstep(-.66,-.48,cutAxis)*(1.-smoothstep(.04,.23,cutAxis));
    float lower=smoothstep(.71,.87,cutAxis)*(1.-smoothstep(1.15,1.38,cutAxis));
    float shell=plates*smoothstep(.12,.78,eroded)+lower*.69;
    float pits=smoothstep(.56,.88,.52*fine.r+.48*fine.b);
    float faceAge=(1.-smoothstep(.23,.91,N.y))*.68+.32*shell;
    base*=mix(vec3(1.039,1.005,1.016),vec3(.70,.769,.804),faceAge);
    float silver=smoothstep(.25,.76,.52*breakup+.48*fine.r);
    float cloudy=smoothstep(.32,.76,.57*coarse+.43*eroded);
    vec3 feldspar=mix(vec3(.224,.224,.259),vec3(.617,.589,.609),silver);
    base=mix(base,feldspar*(.86+.26*cloudy),openness*.50*(1.-.46*shell));
    base=mix(base,vec3(.29,.33,.233),lichen*.49+shell*pits*.16);
    base*=1.-pits*.18*(.26+.74*shell);
    gloss+=.10*quartz*(1.-darkBand)+.12*puddle+.079*shell;
    // Mineral transitions follow the shallow joint modelled in the slab.
    // Soft broken edges along the dry uphill side expose blonder feldspar.
    float joint=(p.z-552.)-(p.x*.391-.86+.16*sin(p.x*1.57+.11*p.z));
    float fractured=(1.-smoothstep(.085,.295,abs(joint-.045-.137*(eroded-.46))))
      *smoothstep(-4.80,-3.94,p.x)*(1.-smoothstep(2.07,2.74,p.x));
    float band=smoothstep(.31,.68,.50*rusty+.31*stratum+.19*fine.b);
    float oxidation=smoothstep(.17,.59,N.y)*band*(1.-.74*split);
    float lime=smoothstep(.35,.66,.65*breakup+.35*stratum)*pow(max(0.,N.y),.60);
    vec3 eig=mix(vec3(.391,.379,.388),vec3(.683,.653,.579),lime);
    base=mix(base,eig,.35*fractured*(.40+.60*band));
    base=mix(base,base*vec3(.77,.79,.82),.30*fractured*puddle);
    // Warm granular islands stop around the wetter, darker mica seam.
    // Filter to the existing texture bands to avoid sparkle while moving.
    float flake=smoothstep(.63,.82,.37*tile.b+.34*fine.r+.29*fine.g);
    float discoloured=smoothstep(.46,.74,.47*eroded+.38*rusty+.15*coarse);
    float film=oxidation*discoloured*(1.-.78*puddle);
    base=mix(base,base*vec3(1.067,1.034,.921)+vec3(.014,.009,.001),film*.60);
    base*=1.-.31*flake*(1.-.45*shell);
    rough=mix(rough,.43,.38*fractured*puddle);
  }
  // Individual minerals remain legible through the later macro stain,
  // preserving both brown wet patches and the texture of the rock.
  if(actualMineralWeight>.002){
    float age=1.-.32*wetness;
    base*=mix(vec3(1.),actualMineral,actualMineralWeight*(.57+.16*age));
  }
  if((kind==0||kind==1||kind==26||kind==36||kind==41||kind==52||kind==73||kind==76)&&p.z<46.&&dist<31.){
    // Deepening the actual wet seam brings the near boulders forward.
    // Rain reads as a dark mineral skin, not as a glossy painted stripe.
    float stain,run;
    float bed=entryRockWetness(p,.65*tile.r+.35*fine.g,N,stain,run);
    float front=(1.-smoothstep(16.,31.,dist))*(kind==0?.76:1.);
    float wet=clamp(bed+run*.37,0.,1.)*front;
    vec3 stone=mix(vec3(.235,.279,.254),vec3(.445,.427,.355),.49*coarse+.51*tile.g);
    float profile=(1.-.48*moss);
    base=mix(base,base*vec3(.59,.72,.75),wet*.64*profile);
    base=mix(base,stone*(.79+.21*fine.r),stain*.35*front*profile);
    base*=1.-run*front*.146;
    wetness=max(wetness,wet*(.64+.19*run));
    rough=mix(rough,.40,wet*.55);
    gloss=max(gloss,wet*(.18+.10*stain)*profile);
  }
  if(kind==0&&p.z>225.&&p.z<265.&&dist<23.&&uv.x>-6.59&&uv.x<1.49){
    float rain,local;
    vec3 loam=sevenLoam(p,uv.x,fine,tile,coarse,dist,rain,local);
    float detail=local*(1.-.88*moss)*smoothstep(.07,.81,N.y);
    base=mix(base,loam,.73*detail);
    rough=mix(rough,.58,rain*detail*.36);
    wetness=max(wetness,.44*rain*detail);
  }
  if(kind==44&&p.z>241.61&&p.z<246.28&&p.y<18.99&&p.x<-.84&&dist<17.){
    // The dark lower woods are shaded in their moister contact zone,
    // without painting the young higher bark or the actual seven leaders.
    float contact=(1.-smoothstep(17.20,19.0,p.y))*(1.-smoothstep(9.,17.,dist));
    float grain=smoothstep(.24,.72,.54*tile.b+.46*fine.r);
    base=mix(base,base*vec3(.59,.71,.68),(.33+.43*grain)*contact);
    wetness=max(wetness,.29*grain*contact);
    rough=mix(rough,.62,.43*grain*contact);
  }
  if(kind==0&&p.z>237.&&p.z<338.&&dist<31.){
    float d=uv.x;
    float shade=shadedDirt(d,p.z)*(1.-smoothstep(17.,31.,dist));
    float damp,detail;
    vec3 loam=wetMulch(p,d,fine,tile,coarse,damp,detail);
    float cover=shade*(1.-.84*moss);
    base=mix(base,loam,.63*cover*(.83+.17*coarse));
    base*=1.-.19*cover*detail*damp;
    wetness=max(wetness,.52*cover*damp);
    rough=mix(rough,.44,cover*damp*.35);
    gloss=max(gloss,.08*cover*detail*damp);
    if(p.z>267.3&&p.z<315.9&&abs(d)<1.2&&dist<29.){
      float channel=oldGroveWetTrace(d,p.z)*(1.-smoothstep(12.,29.,dist));
      vec2 sedimentUV=vec2(p.x*.567+p.z*.188,p.z*.247-p.x*.469);
      float silt=.69*n(sedimentUV+vec2(.173,.087))+.31*fine.r;
      float wash=channel*mix(.49,.94,smoothstep(.30,.73,silt))*(1.-.82*moss);
      float heightBreak=smoothstep(.27,.78,silt);
      vec3 fresh=mix(vec3(.112,.109,.096),vec3(.283,.242,.176),heightBreak);
      base=mix(base,fresh,wash*.78);
      float lip=(1.-smoothstep(.07,.38,abs(channel-.39)))*smoothstep(.44,.83,silt)*cover;
      base=mix(base,vec3(.419,.332,.225)*(.72+.40*fine.r),lip*.53);
      wetness=max(wetness,wash*.73);
      gloss+=.14*wash;
      rough=mix(rough,.43,wash*.53);
    }
  }
  if(kind==0&&p.z>250.&&p.z<335.&&dist<27.&&abs(uv.x)<1.82){
    float weight=treadEarthWeight(uv.x,p.z,dist)*(1.-.78*moss);
    float groundDamp,mossTongue;
    vec3 earth=wetForestEarth(p,uv.x,tile,fine,coarse,groundDamp,mossTongue);
    base=mix(base,base*vec3(.76,.78,.70),weight*groundDamp*.46);
    float pressed=1.-smoothstep(.18,.75,abs(uv.x));
    float fragments=smoothstep(.25,.74,.61*coarse+.25*fine.g+.14*tile.r);
    // Brown humus pockets collect near the wetter edges; pale gravel
    // is still visible at the compressed center, not a smooth clay road.
    float organic=weight*(.22+.41*groundDamp+.16*(1.-pressed)*fragments);
    base=mix(base,earth,organic);
    base*=mix(vec3(1.),vec3(.84,.86,.78),(1.-pressed)*fragments*weight*.36);
    vec3 mossDust=mix(vec3(.096,.181,.087),vec3(.262,.299,.151),fine.b);
    base=mix(base,mossDust,weight*mossTongue*.74);
    moss=max(moss,weight*mossTongue*.60);
    wetness=max(wetness,weight*groundDamp*.63);
    rough=mix(rough,.48,weight*groundDamp*.44);
    gloss+=.083*weight*groundDamp;
    if(humusMix>.002&&dist<15.){
      float w=humusDetailWeight(uv.x,p.z,dist)*humusMix*(1.-.81*moss);
      if(w>.004){
        // Physical granular relief authored independently of the scan.
        // Existing photo soil remains the substrate; the deposited fine
        // leaf and grit layer is local to the walking tread.
        vec2 site=p.xz*.94+warp.xz*.49;
        vec4 sediment=texture(surfaceColor,vec3(site,6.));
        vec4 grains=texture(surfaceRelief,vec3(site,6.));
        vec3 earthTint=sediment.rgb*(.78+.28*(1.-groundDamp));
        base=mix(base,earthTint,w*(.36+.24*groundDamp));
        vec3 slope=vec3(.5-grains.r,0.,grains.g-.5);
        slope-=N*dot(slope,N);
        N=normalize(N+slope*w*1.16);
        rough=mix(rough,grains.b,w*.57);
        seamShade*=1.-w*.12*(1.-smoothstep(.47,.83,grains.a));
      }
    }
  }
  float soilFilm=0.;
  if(kind==0&&p.z>145.&&p.z<411.&&dist<29.&&abs(uv.x)<1.42){
    float moisture=contactMoisture(p,uv.x,dist)*(1.-.83*moss);
    float pressed=smoothstep(.28,.82,original.y);
    float slick=smoothstep(.25,.66,moisture)*pressed;
    // Rain follows the sampled local basin and actual downhill flow.
    // At exposed grains the shallow wet film breaks rather than looking
    // like an opaque puddle decal spanning a root or boulder.
    float interruption=smoothstep(.21,.82,.56*fine.r+.44*tile.g);
    base*=mix(vec3(1.),vec3(.60,.70,.67),moisture*(.57+.24*interruption));
    wetness=max(wetness,moisture*.92);
    rough=mix(rough,.28,slick*.72);
    gloss=max(gloss,.36*slick);
    soilFilm=slick*(.64+.36*interruption);
  }
  if(dist<34.&&p.z>449.&&p.z<540.){
    float visible=scrambleRain(p.z)*(1.-smoothstep(20.,34.,dist));
    if(kind==0){
      float d=abs(uv.x),rim=(1.-smoothstep(1.05,1.87,d));
      float runnel=washGroove(uv.x,p.z)*(.64+.36*coarse)*rim;
      float shoulder=smoothstep(.41,.94,d)*(1.-smoothstep(1.16,2.51,d));
      float bed=n(vec2(p.x*.89+.23*p.z,p.z*.124-.15*p.x)+.12*tile.b);
      float aggregate=smoothstep(.34,.72,.46*bed+.39*fine.b+.15*tile.r);
      float exposed=smoothstep(.46,.83,.54*bed+.46*coarse)*rim;
      vec3 gravel=mix(vec3(.259,.205,.166),vec3(.563,.492,.386),aggregate);
      vec3 bedHue=mix(vec3(.234,.151,.104),vec3(.436,.321,.211),aggregate);
      float damp=visible*(.53*runnel+.24*shoulder*smoothstep(.22,.69,bed));
      base=mix(base,bedHue,visible*rim*.37*(1.-.66*moss));
      base=mix(base,gravel,exposed*visible*.26*(1.-moss));
      base*=mix(vec3(1.),vec3(.46,.61,.63),damp);
      wetness=max(wetness,runnel*.69);
      rough=mix(rough,.47,damp);
      gloss=max(gloss,.24*runnel*visible);
    }else if(kind==1||kind==35||kind==36){
      vec2 fracture=tiltedGraniteJoints(p,N,.61*tile.r+.39*fine.b);
      float skin=smoothstep(.17,.78,.58*coarse+.42*tile.r);
      float inner=fracture.x*visible*(1.-.57*moss);
      float crystal=fracture.y*visible*(1.-moss);
      float sand=smoothstep(.36,.90,skin+.16*N.y);
      vec3 mineral=mix(vec3(.216,.240,.229),vec3(.587,.516,.398),sand);
      base=mix(base,mineral,.25*visible*(1.-moss)*(1.-.39*skin));
      base=mix(base,base*vec3(.48,.58,.57),inner*.55);
      base=mix(base,vec3(.742,.694,.579),crystal*.21);
      rough=mix(rough,.39,inner*.58);
      gloss+=.10*inner+.13*crystal;
    }
  }
  if((kind==0||kind==31)&&p.z>409.&&p.z<425.&&dist<18.){
    // Compact soil around the rest clearing lets the older root ribs
    // show through. Feather uncrossed moss and earth between the roots.
    float feather=smoothstep(409.4,412.2,p.z)*(1.-smoothstep(420.5,425.,p.z));
    float edge=smoothstep(1.03,1.37,abs(uv.x))*(1.-smoothstep(3.27,5.93,abs(uv.x)));
    float swept=n(p.xz*vec2(.32,.238)+vec2(p.y*.053,.14));
    float crushed=smoothstep(.21,.79,.46*swept+.36*coarse+.18*fine.r);
    float floorLight=.26+.30*smoothstep(.40,.75,breakup);
    vec3 crumb=mix(vec3(.281,.238,.182),vec3(.511,.456,.347),crushed);
    if(kind==0){
      float place=feather*edge*floorLight*(1.-smoothstep(10.,18.,dist));
      base=mix(base,crumb*(.82+.29*fine.g),place*.90);
      moss*=1.-place*.77;wetness*=1.-place*.53;
    }else if(kind==31){
      float top=smoothstep(.04,.87,N.y+.17*tile.r)*feather;
      base=mix(base,vec3(.491,.428,.326)*(.72+.39*crushed),.32*top);
      gloss*=1.-top*.54;
    }
  }
  if(kind==8&&p.z>225.&&p.z<264.&&dist<26.){
    float here=smoothstep(225.,233.,p.z)*(1.-smoothstep(255.,264.,p.z))*(1.-smoothstep(12.,26.,dist));
    base=sevenStoneFinish(base,p,uv,tile,fine,coarse,here);
    float groundStain=(1.-smoothstep(.18,.79,uv.y))*here;
    wetness=max(wetness,groundStain*.46);
    rough=mix(rough,.77,groundStain*.58);
    gloss*=1.-groundStain*.27;
  }
  if(dist<36.&&p.z>120.&&p.z<151.&&
    (kind==0||kind==1||kind==8||kind==18||kind==26||kind==30||kind==43||kind==52||kind==73||kind==76)){
    // The capillary band follows the crossing's river cut, rather than
    // painting every rock beside the trail equally. Water geometry and
    // transparency are unchanged.
    float pathX=(4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034))*smoothstep(90.,123.,p.z);
    float shoreX=p.x-pathX;
    float centre=134.1+1.34*sin(.206*shoreX)+.133*shoreX+.3*sin(.73*shoreX);
    float breadth=1.56+.38*sin(.26*shoreX+.41)+.10*cos(1.14*shoreX);
    float freeboard=p.y-(6.25-.056*shoreX+.022*sin(.38*shoreX));
    float flood=(1.-smoothstep(.50,2.20,abs(p.z-centre)-breadth))
        *(1.-smoothstep(.21,1.06,freeboard+.21*(tile.r-.5)));
    float rockSkin=kind==26||kind==30||kind==52||kind==1||kind==73||kind==76?1.:.63;
    float edge=(1.-smoothstep(.052,.186,abs(freeboard-.16+.19*(coarse-.5))))*flood;
    base=mix(base,base*vec3(.67,.815,.85),flood*.52*rockSkin);
    base=mix(base,base*vec3(.66,.75,.56),edge*.41*rockSkin);
    rough=mix(rough,.31,flood*.76*rockSkin);
    gloss=max(gloss,.27*flood*rockSkin);
    wetness=max(wetness,.83*flood*rockSkin);
    if(dist<28.&&p.z>123.&&p.z<143.&&(kind==1||kind==8||kind==26||kind==76)){
      float here=fordStoneWeight(p.z,dist)*(1.-.84*moss);
      float chips,pores;
      vec3 mineral=mineralFord(p,N,fine,tile,coarse,freeboard,chips,pores);
      float ledge=smoothstep(.18,.91,N.y);
      base=mix(base,mineral,here*(.62-.23*ledge));
      base*=1.-chips*.136*here;
      gloss*=1.-here*(.32+.22*pores)*(1.-chips*.5);
      rough=mix(rough,.66+.17*pores,here*.27*(1.-chips));
    }
  }
  // In drizzle the shaded south of a woody root reads as rich humus and
  // oxidized bark, not the saturated green of the exposed leaf above.
  float groveShade=rockGrove*(1.-smoothstep(10.,33.,dist));
  if(groveShade>.006&&(kind==0||kind==1||kind==18||kind==28||kind==31||kind==36||kind==43||kind==45||kind==44||kind==52)){
    vec2 stainAt=vec2(p.x*.19+p.z*.22,p.y*.34-p.z*.046);
    float stainSpread=n(stainAt+vec2(.051*coarse,.025*fine.g));
    float matt=smoothstep(.39,.75,.52*stainSpread+.31*tile.b+.17*fine.b);
    float shroom=smoothstep(.61,.83,fine.g)*smoothstep(.40,.65,coarse);
    float plantLike=kind==18||kind==28||kind==43||kind==45?1.:moss;
    float slate=(1.-smoothstep(.18,.61,plantLike))*matt;
    vec3 stoneDust=mix(vec3(.287,.303,.28),vec3(.409,.383,.298),stainSpread);
    base=mix(base,stoneDust,groveShade*slate*.265);
    vec3 foliage=mix(vec3(.10,.228,.121),vec3(.288,.368,.153),matt);
    float trampling=kind==0?smoothstep(1.0,3.3,abs(uv.x)):1.;
    base=mix(base,foliage*(.79+.36*shroom),groveShade*plantLike*trampling*(.28+.32*stainSpread));
    wetness*=1.-groveShade*plantLike*.29*matt;
    rough=mix(rough,.79,groveShade*plantLike*matt*.43);
  }
  float pebblePatina=kind==20?grovePebblePatina(p.z,dist,uv.y,.53*tile.r+.47*fine.g):0.;
  if(pebblePatina>.002){
    // Darkened, earth-stained footing. Light chips at the crown remain.
    base*=mix(vec3(1.),vec3(.53,.61,.55),pebblePatina);
    rough=mix(rough,.77,pebblePatina*.57);
    gloss*=1.-.47*pebblePatina;
  }
  if((kind==20||kind==1||kind==8)&&dist<25.){
    float localPath=(4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034))*
      (1.-smoothstep(17.,53.,p.z)*(1.-smoothstep(90.,123.,p.z)))*(1.-smoothstep(502.,544.,p.z));
    float offset=p.x-localPath;
    float footprint=kind==20?1.:(1.-smoothstep(1.46,2.82,abs(offset)));
    float bed=kind==20?1.:groundSkirt(p,offset);
    float amount=dryPebbleWeight(p.z,dist)*(1.-moss*.83)*footprint*bed*(kind==8?.36:kind==1?.56:.86);
    vec3 stain=pebbleColour(uv.x,uv.y,.47*coarse+.31*tile.b+.22*fine.g);
    // The quarry-like scatter of identical white stones becomes a mix
    // of weathered biotite granite, soil and occasional exposed quartz.
    vec3 oxidized=mix(vec3(.62,.62,.53),vec3(.83,.79,.71),stain.x);
    vec3 mineral=mix(oxidized,vec3(.96,.916,.828),stain.y*.70);
    float buried=stain.z*(1.-.34*stain.y);
    base=mix(base,base*mineral,amount*.91);
    base=mix(base,base*vec3(.76,.74,.67),buried*amount*.61);
    rough=mix(rough,.70+.12*stain.z,amount*.44);
    gloss*=1.-amount*buried*.37;
  }
  if(boardMix>.002&&kind==29&&p.z>55.&&p.z<89.&&dist<16.&&original.y>.52){
    float weight=boardMix*smoothstep(55.,57.,p.z)*(1.-smoothstep(87.,89.,p.z))*
      (1.-smoothstep(8.,16.,dist))*smoothstep(.52,.84,original.y);
    float id=floor(p.z*4.+.5),seed=fract(sin(id*6.728+.2)*11371.57);
    vec2 site=vec2(uv.x*.96+seed*2.1,uv.y+seed*.73);
    vec2 gx=du*vec2(.96,1.),gy=dv*vec2(.96,1.);
    vec4 grain=mapped(surfaceColor,site,gx,gy,9.);
    vec4 relief=mapped(surfaceRelief,site,gx,gy,9.);
    vec3 timber=grain.rgb*(.77+.26*(1.-wetness));
    float old=.68+.24*seed;
    base=mix(base,timber*old,weight*.64);
    vec3 slope=vec3(.5-relief.r,0.,relief.g-.5);slope-=N*dot(slope,N);
    N=normalize(N+slope*weight*1.02);
    rough=mix(rough,relief.b,weight*.41);
  }
  if(kind==29&&dist<13.){
    vec3 endgrain=boardEndWear(p,uv,du,dv,dist,original.y);
    base*=1.-endgrain.x*.76;
    base=mix(base,base*vec3(1.12,1.04,.92),endgrain.y*.64);
    rough=mix(rough,.77,endgrain.x*.32);
  }
  vec4 bridgeFinish=kind==29?satsukiDeck(p,uv,original,dist,fine,tile):vec4(0.);
  if(bridgeFinish.w>.002){
    float damp=bridgeFinish.x*bridgeFinish.w;
    float puddle=bridgeFinish.y*bridgeFinish.w;
    float scuff=bridgeFinish.z*bridgeFinish.w;
    vec3 washed=vec3(dot(base,vec3(.295,.599,.106)))*vec3(.891,.941,.897);
    base=mix(base,washed,.30*bridgeFinish.w);
    base*=mix(vec3(1.),vec3(.51,.61,.58),.55*damp+.24*puddle);
    base=mix(base,base*vec3(1.22,1.13,.95),.32*scuff);
    rough=mix(rough,.36,.60*puddle);
    wetness=max(wetness,.70*damp+.18*puddle);
    gloss+=.11*puddle;
  }
  vec3 deckRain=kind==29?entryDeckRain(p,uv,original.y,dist):vec3(0.);
  deckRain=max(deckRain,vec3(.13*bridgeFinish.x,.38*bridgeFinish.y,.10*bridgeFinish.z)*bridgeFinish.w);
  if(deckRain.x>.006||deckRain.y>.006){
    // Capillary darkening remains in the wood; only shallow pools
    // reflect the broken canopy. Both effects stay on each board.
    base*=mix(vec3(1.),vec3(.661,.723,.705),.42*deckRain.x+.22*deckRain.y);
    wetness=max(wetness,deckRain.x*.77+deckRain.y*.12);
    rough=mix(rough,.29,.59*deckRain.y);
  }
  // Long cedar bark fissures continue across more than one texture tile.
  // The vertical trunk gets readable macro relief; do not tint the moss,
  // upward-facing roots, landmark wood, or other materials.
  if((kind==2||kind==38||kind==47)&&moss<.89&&dist<32.){
    float u=.83*p.x+.557*p.z;
    float curl=n(vec2(u*.28,p.y*.073)+.033*tile.g);
    float longitudinal=n(vec2(u*2.87+.39*curl,p.y*.094+.031*coarse));
    float fiber=n(vec2(u*6.74+.32*curl,p.y*.297+.03*tile.b));
    vec3 bark=cedarBarkFinish(longitudinal,fiber,coarse,tile.r,moss,abs(original.y),dist);
    vec3 oldFibre=base*vec3(.58,.62,.59);
    vec3 raised=base*vec3(1.14,1.10,1.025)+vec3(.065,.054,.041);
    base=mix(base,oldFibre,.69*bark.x);
    base=mix(base,raised,(.46*bark.y+.15*bark.z)*(1.-.61*bark.x));
    seamShade*=1.-.20*bark.x;
    rough=mix(rough,.86,.28*bark.y);
  }
  float mossResponse=kind==18||kind==28||kind==43||kind==45?1.:moss;
  float dew=.0,mossFiberTexture=.55,mossFiberWeight=.0;
  if(mossResponse>.075&&dist<20.&&kind!=9){
    vec2 uv,dx,dy;
    vec3 blend=abs(N);
    int tangent=blend.x>blend.y&&blend.x>blend.z?0:blend.y>blend.z?1:2;
    if(tangent==0){uv=p.zy;dx=dpdx.zy;dy=dpdy.zy;}
    else if(tangent==1){uv=p.xz;dx=dpdx.xz;dy=dpdy.xz;}
    else{uv=p.xy;dx=dpdx.xy;dy=dpdy.xy;}
    float scale=mix(.83,1.41,bakedMoss);
    vec4 micro=textureGrad(mossMicro,uv*scale,dx*scale,dy*scale);
    float rim=(1.-smoothstep(8.,20.,dist))*smoothstep(.075,.91,mossResponse);
    float tint=smoothstep(.15,.75,micro.b);
    vec3 tip=mix(vec3(.59,.715,.55),vec3(1.33,1.21,.956),tint);
    tip=mix(tip,mix(vec3(.60,.75,.68),vec3(1.17,1.22,1.05),tint),rockGrove);
    float grainBend=kind==28?.42:1.15;
    vec2 flex=(micro.rg-.5)*grainBend*rim;
    vec3 slope=tangent==0?vec3(0.,flex.y,flex.x):
      tangent==1?vec3(flex.x,0.,flex.y):vec3(flex.x,flex.y,0.);
    if(bakedMoss>.04&&dist<12.&&max(blend.x,max(blend.y,blend.z))<.94){
      // Blend the neighboring projection only at a close fold; changing
      // from top to side never leaves a rectangular seam in the moss.
      vec3 w=blend*blend;
      int secondary=tangent==0?(w.y>w.z?1:2):tangent==1?(w.x>w.z?0:2):(w.x>w.y?0:1);
      vec2 uvB=secondary==0?p.zy:secondary==1?p.xz:p.xy;
      vec2 dxB=secondary==0?dpdx.zy:secondary==1?dpdx.xz:dpdx.xy;
      vec2 dyB=secondary==0?dpdy.zy:secondary==1?dpdy.xz:dpdy.xy;
      vec4 second=textureGrad(mossMicro,uvB*scale+vec2(.19,.37),dxB*scale,dyB*scale);
      vec2 b=(second.rg-.5)*grainBend*rim;
      vec3 normalB=secondary==0?vec3(0.,b.y,b.x):secondary==1?vec3(b.x,0.,b.y):vec3(b.x,b.y,0.);
      float wB=(secondary==0?w.x:secondary==1?w.y:w.z)/max(.01,w.x+w.y+w.z);
      slope=mix(slope,normalB,wB*bakedMoss);
      micro=mix(micro,second,wB*bakedMoss*.77);
    }
    float fineGreen=smoothstep(.32,.66,micro.b);
    mossFiberTexture=.24+.76*micro.b;
    mossFiberWeight=.84*rim*bakedMoss;
    vec3 leafDark=vec3(.64,.79,.64),leafVeil=vec3(1.27,1.18,.91);
    tip=mix(tip,mix(leafDark,leafVeil,fineGreen),bakedMoss*.69);
    // Different colonies age on the wet stone, in the shade, or where
    // sun reaches the upper edge. Preserve leaf-scale bump and dampness.
    vec3 colony=mossSpeciesTint(coarse,tile.g,wetness,.5+.5*N.y);
    tip*=mix(vec3(1.),colony,.67);
    float ageWeight=mossAgeWeight(p.z,dist,mossResponse)*bakedMoss;
    if(ageWeight>.002){
      float mosaic=n(p.xz*.215+vec2(p.y*.113,-p.y*.068)+vec2(.41,.13));
      float branch=.69*mosaic+.31*tile.g;
      vec3 tissue=mossAgeTint(branch,micro.b,wetness,.5+.5*N.y);
      // Reduce over-contrasty stipple within individual cushions, while
      // preserving the actual little leaf normals and broader colonies.
      tip=mix(tip,vec3(.78)+.23*tip,ageWeight*.46);
      tip*=mix(vec3(1.),tissue,ageWeight*.66);
    }
    base*=mix(vec3(1.),tip,(kind==28?.46:.90)*rim);
    N=normalize(N+(slope-N*dot(slope,N)));
    dew=mix(micro.a,max(0.,micro.a-.168)*1.36,bakedMoss)*rim;
  }
  if(barkMix>.002&&dist<21.&&(kind==2||kind==14||kind==38||kind==42||kind==44||kind==47||kind==79)){
    float barkWeight=barkMix*barkDetailWeight(p.z,dist,original.y,moss);
    if(barkWeight>.003){
      // Follow the actual limb's longitudinal UV, not world up: a
      // horizontal or leaning bough must never acquire vertical pinstripes.
      float packed=kind==42||kind==44||kind==47||kind==79?1.:0.;
      vec2 scaleBark=mix(vec2(1.52,.69),vec2(4.3,5.2),packed);
      vec2 grainUV=uv*scaleBark;
      vec2 gx=du*scaleBark,gy=dv*scaleBark;
      float determinant=gx.x*gy.y-gy.x*gx.y;
      vec3 across=dpdx*gy.y-dpdy*gx.y,along=dpdy*gx.x-dpdx*gy.x;
      float valid=smoothstep(1e-11,2e-9,abs(determinant));
      float handed=sign(determinant);
      across*=handed*inversesqrt(max(1e-12,dot(across,across)));
      along*=handed*inversesqrt(max(1e-12,dot(along,along)));
      // A vertical cedar's old circumference UV can collapse at its
      // silhouette. Keep a world-projected, still longitudinal strip
      // there instead of losing all the freshly authored physical bark.
      float alternate=kind==2?(1.-valid):0.;
      barkWeight*=max(valid,alternate*.76);
      vec4 ink=textureGrad(surfaceColor,vec3(grainUV,7.),gx,gy);
      vec4 relief=textureGrad(surfaceRelief,vec3(grainUV,7.),gx,gy);
      if(alternate>.003){
        bool side=abs(original.x)>abs(original.z);
        vec2 uv2=side?p.zy*scaleBark:p.xy*scaleBark;
        vec2 dx2=side?dpdx.zy*scaleBark:dpdx.xy*scaleBark;
        vec2 dy2=side?dpdy.zy*scaleBark:dpdy.xy*scaleBark;
        vec3 worldAcross=side?vec3(0.,0.,1.):vec3(1.,0.,0.);
        worldAcross=normalize(worldAcross-N*dot(worldAcross,N)+vec3(.00001));
        vec3 worldAlong=normalize(vec3(0.,1.,0.)-N*N.y+vec3(.00001));
        ink=mix(ink,textureGrad(surfaceColor,vec3(uv2,7.),dx2,dy2),alternate);
        relief=mix(relief,textureGrad(surfaceRelief,vec3(uv2,7.),dx2,dy2),alternate);
        across=mix(across,worldAcross,alternate);along=mix(along,worldAlong,alternate);
      }
      vec3 pigment=ink.rgb;
      vec3 ratio=clamp(pigment/vec3(.212,.152,.108),vec3(.57),vec3(1.58));
      float nearPlate=1.-smoothstep(3.2,8.8,dist);
      // The upright bole has its real unwrapped circumference at eye
      // level. Let the authored broken plates carry more color there
      // instead of the overly regular legacy procedural pinstripes.
      float adoption=kind==2?.64+.16*nearPlate:.47+.12*nearPlate;
      base*=mix(vec3(1.),ratio,barkWeight*adoption);
      base=mix(base,pigment,barkWeight*(kind==2?.25+.10*nearPlate:.17+.07*nearPlate));
      vec3 slope=across*(.5-relief.r)+along*(relief.g-.5);
      slope-=N*dot(slope,N);
      N=normalize(N+slope*barkWeight*(1.05+.13*nearPlate));
      rough=mix(rough,relief.b,barkWeight*.51);
      seamShade*=1.-barkWeight*.15*(1.-smoothstep(.54,.83,relief.a));
    }
  }
  // Moss colonies retain their collective cushion form even in deep
  // diffuse shade. A thin organic frontier blends against damp mineral
  // surfaces; high-frequency contrast is lower than the granular stone.
  float felt=mossFeltWeight(p.z,dist);
  if(felt>.003&&(kind==0||kind==1||kind==18||kind==28||kind==43||kind==45||kind==41||kind==36||kind==73)){
    bool fiberMat=kind==18||kind==28||kind==43||kind==45;
    float colony=fiberMat?1.:moss;
    float boundary=fiberMat?0.:mossSoilBoundary(colony,.67*coarse+.33*tile.g);
    float leafLight=.51*mossFiberTexture+.31*tile.g+.18*fine.r;
    float fresh=smoothstep(.29,.74,.58*coarse+.42*tile.g);
    vec3 loam=mix(vec3(.126,.154,.103),vec3(.249,.268,.170),fresh);
    base=mix(base,loam,boundary*felt*.33);
    float pile=smoothstep(.47,.94,colony)*felt*(fiberMat?.72:.88);
    vec3 shaded=mix(vec3(.048,.158,.095),vec3(.123,.249,.119),fresh);
    vec3 tips=mix(vec3(.193,.353,.136),vec3(.34,.438,.174),fresh);
    vec3 velvet=mix(shaded,tips,smoothstep(.26,.78,leafLight));
    base=mix(base,max(velvet,base*.88),pile*.40);
    rough=mix(rough,.86,pile*.41);
    seamShade*=1.-boundary*felt*.13;
  }
  if(underside&&(kind==49||kind==50||kind==54||kind==58||kind==86||kind==87||kind==88||kind==89||kind==90)){
    base*=vec3(.91,1.02,.88);
    wetness*=.48;rough=max(.49,rough);
    gloss*=.70;
  }
  float broadFloor=grovePenumbra(p,original,kind,uv);
  float beam=visibleSun(p,N,broadFloor);
  const vec3 skylightDirection=normalize(vec3(-.37,.71,-.58));
  float treeGap=dist<58.?lightPools(p.xz+vec2(.41,.35)*min(6.,dist*.12)*(1.-broadFloor)):0.;
  // Leaves retain the good bright edge response; exposed mineral and
  // earth receive the softer average through the upper canopy openings.
  float indirectFloor=0.;
  if(broadFloor>.012){
    float width=kind==0?uv.x:p.x-(4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034));
    indirectFloor=groveFloorBounce(p.z,width,(coarse-.5)*2.);
  }
  float gladeFill=.15*smoothstep(.15,.74,treeGap)+.044;
  beam=mix(beam,beam*.64+gladeFill*.33+indirectFloor*.145,broadFloor*.78);
  float skyBounce=max(0.,dot(N,skylightDirection));
  float face=leaf?.095+.905*abs(dot(N,sun)):max(0.,dot(N,sun));
  float top=.5+.5*N.y,canopy=(.59+.41*beam)*(1.-openness)+openness;
  vec3 sky=mix(vec3(.234,.299,.353),vec3(.72,.825,.927),top);
  if(probeMix>.01)sky=mix(sky,forestFill(N),probeMix*(1.-openness)*.71);
  vec3 bounce=mix(vec3(.157,.198,.064),vec3(.183,.188,.085),rockGrove*.72)
    *(1.-top*.62)*(.51+garden*.43);
  vec3 fill=(sky+bounce)*(.77+.29*coarse)*(.75+.25*canopy);
  // Shaded wood has green-blue diffuse fill only; sunlight through the
  // broken upper canopy brings back the crisp chartreuse at leaf edges.
  fill*=mix(vec3(1.),vec3(.79,.885,.886)+vec3(.157,.104,.044)*beam,rockGrove*.77);
  // Soft opposing sky windows interrupt the wall of uniform shadow.
  // Blend in world coordinates so they are stable through a camera turn.
  float pocketLight=0.;
  if(grove>.03){
    vec2 w0=(p.xz-vec2(-6.1,292.5))*vec2(.118,.09);
    vec2 w1=(p.xz-vec2(4.1,281.9))*vec2(.146,.126);
    float lowLight=(1.-smoothstep(16.,35.,dist))*.48+.52;
    pocketLight=max(.86*exp(-dot(w0,w0)),exp(-dot(w1,w1)))*grove*lowLight;
    // The damp glade is cool, but bounced earth and leaf litter warm the
    // underside of low branches. Dapple still comes from the shadow map.
    float lo=1.-smoothstep(1.1,6.1,p.y-eye.y);
    fill+=pocketLight*mix(vec3(.12,.245,.221),vec3(.197,.221,.133),lo)*(.40+.60*top);
  }
  // Keep the bright patches associated with actual mesh shadows. Cool
  // diffuse sky fills the back of each object, not its specular layer.
  fill*=1.-.17*(1.-beam)*(1.-openness)*(.26+.74*(1.-top));
  fill+=vec3(.18,.39,.42)*treeGap*(.20+.80*skyBounce)*(1.-openness);
  if(diffuseMix>.007&&dist<52.&&p.z>12.&&p.z<546.){
    // Fold dynamic direct light over the baked skylight access. The
    // bake can color the shade but never moves a cast shadow or a beam.
    bool woodWall=kind==2||kind==14||kind==37||kind==38||kind==42||kind==44||kind==47||kind==64||kind==70||kind==71||kind==79;
    float upper=leaf?.81:woodWall?.48+.43*smoothstep(.13,.62,uv.y):.16+.17*(1.-top);
    float influence=smoothstep(12.,23.,p.z)*(1.-smoothstep(528.,546.,p.z));
    influence*=(1.-openness)*(1.-smoothstep(38.,52.,dist));
    vec3 room=diffuseField(p,N,upper);
    fill*=mix(vec3(1.),room,influence);
  }

  if(contactMix>.003&&kind==0&&dist<21.){
    // Blender visibility at the actual terrain surface, independent of
    // directional sun shadows. This tightens the shaded gaps under
    // adjacent stones and old wood without darkening open trail.
    vec2 occlusion=groundContact(p,uv.x);
    float local=1.-smoothstep(12.,21.,dist);
    fill*=mix(vec3(1.),vec3(pow(occlusion.x,.78)),local*.85);
    fill+=vec3(.015,.045,.022)*occlusion.y*local;
  }
  // Extend the real terrain contact bake a short way onto the bottom
  // of nearby boulders and root/trunk sides. Airborne branches aren't
  // darkened, and the ground lighting/route do not move.
  if(contactMix>.003&&dist<24.&&p.z>12.&&p.z<536.&&
     (kind==1||kind==2||kind==8||kind==14||kind==31||kind==36||kind==37||kind==38||
      kind==41||kind==42||kind==43||kind==44||kind==45||kind==47||kind==52||kind==73||kind==76||kind==79)){
    float center=(4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034))*
      (1.-smoothstep(17.,53.,p.z)*(1.-smoothstep(90.,123.,p.z)))*(1.-smoothstep(502.,544.,p.z));
    vec2 local=objectContact(p,p.x-center,dist);
    fill*=mix(vec3(1.),vec3(pow(local.x,.71)),.69);
    fill+=vec3(.013,.033,.016)*local.y;
  }
  vec3 daylight=mix(vec3(2.94,2.417,1.64),vec3(3.24,2.57,1.694),rockGrove*.71);
  daylight=mix(daylight,vec3(2.73,2.675,2.492),openness*.74);
  daylight=mix(daylight,vec3(2.73,2.486,1.985),broadFloor*(.71-.20*indirectFloor));
  fill+=vec3(.093,.105,.084)*broadFloor*(1.-beam*.71)*(.37+.37*treeGap+.19*indirectFloor);
  vec3 direct=daylight*face*beam;
  direct*=1.+treeGap*(.40+.15*(leaf?1.:0.))*(1.-openness);
  vec2 nearWindow=(p.xz-vec2(1.12,296.4))*vec2(.245,.16);
  vec2 farWindow=(p.xz-vec2(-3.23,312.5))*vec2(.185,.115);
  float windows=max(exp(-dot(nearWindow,nearWindow)),.76*exp(-dot(farWindow,farWindow)));
  float falling=smoothstep(22.,31.,p.y)*(1.-smoothstep(35.,43.,p.y));
  vec3 reflectedLeaves=vec3(.26,.34,.176)*grove*windows*falling*(.39+.61*top);
  if(kind==61||kind==78||kind==81)fill+=vec3(.17,.162,.115)*(.63+.37*top);
  if(kind==77)fill+=vec3(.18,.116,.071)*(.68+.32*top); // bounced earth in root plate recesses
  // Side-facing old wood gets a neutral reflected tone rather than
  // borrowing the saturated green coat of ground moss or young needles.
  bool timberWall=kind==2||kind==14||kind==37||kind==38||kind==42||kind==44||kind==47||kind==64||kind==70||kind==71||kind==79;
  if(timberWall&&dist<29.){
    float graphite=(1.-moss)*smoothstep(.32,.76,.65*coarse+.35*tile.r);
    float ash=.15+.22*smoothstep(.27,.79,breakup);
    float side=1.-smoothstep(.10,.71,max(N.y,0.));
    vec3 reflectedWood=mix(vec3(.31,.26,.19),vec3(.47,.42,.32),ash);
    base=mix(base,reflectedWood,graphite*side*(.18+.25*rockGrove)*(1.-smoothstep(17.,29.,dist)));
  }
  // In contact shadow, ambient bounce from the real earth is still
  // present on the exposed wooden crown. Avoid a pitch-black ribbon.
  // Nearby small dry granite shows damp umber at contact, while its
  // hard quartz crown can remain pale. Use a shared soil-color field
  // along the moss path rather than applying an identical gray tint.
  if((kind==1||kind==52)&&dist<18.&&p.z>270.&&p.z<318.){
    float stonePath=4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034);
    float dryEdge=1.-smoothstep(1.60,2.46,abs(p.x-stonePath));
    float contact=(1.-smoothstep(.13,.78,original.y))*.70+.30*smoothstep(.27,.78,coarse);
    float tint=dryEdge*contact*(1.-smoothstep(9.,18.,dist))*(1.-moss);
    vec3 soil=mix(vec3(.245,.225,.181),vec3(.453,.411,.337),.55*tile.r+.45*fine.r);
    base=mix(base,soil,tint*.36);
  }
  if(kind==31&&dist<16.){
    float crown=rootSkinWeight(p.z,dist,original.y,moss);
    vec3 wood=wornRootSkin(uv,fine.r,coarse,tile.g);
    base=mix(base,max(wood,base*.97),crown*.81);
    fill+=vec3(.184,.156,.120)*crown*(.70+.30*top)*(1.-.45*beam);
    rough=mix(rough,.78,crown*.44);
    // Weathered root crowns along the walked moss-valley soil retain
    // the damp bark grain but show a little mineral soil rubbed into it.
    float rootPath=4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034);
    float runner=smoothstep(274.,279.,p.z)*(1.-smoothstep(315.,321.,p.z))*
      (1.-smoothstep(1.35,2.87,abs(p.x-rootPath)))*smoothstep(.08,.68,original.y);
    float grit=smoothstep(.24,.77,.55*tile.g+.31*fine.r+.14*coarse);
    vec3 dusty=mix(vec3(.30,.24,.16),vec3(.43,.36,.24),fine.r);
    vec3 treadWood=mix(wood*vec3(.94,.96,.94),dusty,.16*grit);
    base=mix(base,max(treadWood,base*.96),runner*.68);
    fill+=vec3(.060,.049,.031)*runner*(1.-.58*beam);
    rough=mix(rough,.83,runner*.41);
    float humidRoot=runnerPatinaWeight(p.z,p.x-rootPath,dist,original.y,moss);
    if(humidRoot>.002){
      float fibres=n(vec2(uv.x*6.12+.22*sin(uv.y*.82),uv.y*.64)+.12*tile.g);
      base*=mix(vec3(1.),runnerPatina(fibres,fine.b,coarse),humidRoot*.84);
      if(barkMix>.002){
        // Reuse the genuine broken bark-plate relief on the exposed
        // runner crown. Worn high ridges remain paler, old cracks
        // carry irregular dark bark, not uniform clean yellow wood.
        vec2 scale=vec2(1.34,.78),site=uv*scale;
        vec4 plate=mapped(surfaceColor,site,du*scale,dv*scale,7.);
        vec4 relief=mapped(surfaceRelief,site,du*scale,dv*scale,7.);
        float old=smoothstep(.26,.78,.61*fibres+.23*relief.a+.16*coarse);
        float worn=.66+.34*smoothstep(.32,.88,original.y);
        vec3 timber=plate.rgb*mix(vec3(.87,.91,.92),vec3(1.42,1.38,1.25),worn*.62);
        base=mix(base,timber,humidRoot*barkMix*(.28+.45*old));
        vec2 gx=du*scale,gy=dv*scale;
        float det=gx.x*gy.y-gx.y*gy.x;
        vec3 across=dpdx*gy.y-dpdy*gx.y,along=dpdy*gx.x-dpdx*gy.x;
        across*=sign(det)*inversesqrt(max(1e-12,dot(across,across)));
        along*=sign(det)*inversesqrt(max(1e-12,dot(along,along)));
        float valid=smoothstep(1e-11,2e-9,abs(det));
        vec3 reliefSlope=across*(.5-relief.r)+along*(relief.g-.5);
        reliefSlope-=N*dot(N,reliefSlope);
        N=normalize(N+reliefSlope*humidRoot*barkMix*.55*valid);
      }
      rough=mix(rough,.79,humidRoot*.26);
    }
  }
  float gradeLight=kind==24&&lightness>1.10?.99:lightness;
  vec3 c=base*base*(fill*(.90+.10*seamShade)+direct*(.64+.36*seamShade)+reflectedLeaves)*gradeLight*gradeLight+windowReflection;
  bool porous=kind==18||kind==28||kind==43||kind==45||kind==69||kind==77;
  // Porous moss: an optical fiber layer, not wet plastic or self-luminous paint.
  // Respect actual sun visibility, coarse surface normal and underlying color.
  float carpet=porous?1.:smoothstep(.12,.90,moss);
  if(!leaf&&carpet>.015&&dist<31.&&kind!=52&&kind!=24&&kind!=27&&kind!=4){
    float textureLight=mix(.57*tile.r+.29*fine.g+.14*coarse,mossFiberTexture,mossFiberWeight);
    float macroFacing=max(0.,dot(original,-dir));
    float macroSun=dot(original,sun);
    vec3 fiber=mossFiberResponse(carpet,dist,macroFacing,macroSun,beam,textureLight,max(wetness,.22));
    vec3 pigment=base*base*gradeLight*gradeLight;
    c=(c-windowReflection)*fiber.x+windowReflection;
    c+=pigment*(daylight*vec3(.78,1.14,.65)*fiber.y+
                vec3(1.51,1.66,.67)*fiber.z);
  }
  float coat=wetness*(1.-moss*.89);
  float r=mix(max(.43,rough),.217,coat*.94);
  r=max(r,moss*.78+.07);
  if(leaf)r=(kind==54||kind==58||kind==86||kind==87||kind==88||kind==89||kind==90)?rough:kind==50?max(.243,rough-.094*bladeWet):kind==49?.296+.30*fine.r:.37+.30*fine.r;
  if((kind==6||kind==25||kind==40)&&dist<38.)
    r=mix(r,rough,(1.-smoothstep(15.,38.,dist))*.84);
  bool mature=kind==44||kind==47||kind==79;
  float barkWet=smoothstep(.52,.77,coarse*.57+.43*tile.b);
  if(mature)r=max(r,.77-.22*barkWet);
  if(porous)r=.82+.13*fine.r;
  vec3 f0=mix(vec3(.033,.036,.032),vec3(.022,.025,.025),coat);
  if(kind==59)f0=mix(vec3(.17,.21,.19),vec3(.41,.45,.42),smoothstep(.27,.73,.52*tile.r+.48*fine.r));
  if(kind==7)f0=mix(mix(vec3(.128,.164,.173),vec3(.304,.341,.348),fine.b),
                    vec3(.099,.115,.106),wirePatina*.73);
  if(leaf)f0=kind==50?vec3(.024,.028,.022)+vec3(.007)*bladeWet:vec3(.025,.031,.018);
  float facingView=clamp(dot(N,-dir),0.,1.);
  vec3 reflected=reflect(dir,N);
  vec3 spec=ggxSun(N,-dir,sun,r,f0);
  vec3 incoming=mix(vec3(.081,.145,.207),vec3(.41,.53,.63),top);
  if(probeMix>.01&&dist<22.&&((leaf&&dist<10.)||coat>.27)){
    vec3 capture=probe(reflected,1.6+5.4*r);
    incoming=mix(incoming,capture/(1.+.55*capture),probeMix*.71*(1.-openness));
  }
  float exposed=clamp((.17+.83*gloss)*(1.-moss*.71)+coat*.61+(leaf?.21:0.),.02,1.);
  if(mature)exposed*=.26+.22*barkWet;
  if(kind==50)exposed*=.54+.43*bladeWet;
  if(kind==77)exposed*=.07; // earth on a windthrown root plate is matte
  if(leaf)exposed*=1.+treeGap*max(0.,skyBounce)*.23;
  if(kind==6||kind==25||kind==40){
    float optical=kind==6?crownOptics:kind==25?needleOptics:broadleafOptics;
    exposed*=nearCardGloss(kind,dist,optical,facingView);
  }
  if(kind==26||kind==41||kind==36)exposed*=1.+treeGap*coat*.48;
  c+=exposed*beam*seamShade*min(vec3(1.29),spec*vec3(2.91,2.37,1.69));
  if(leafDew>.01){
    float glint=pow(max(0.,dot(reflected,sun)),79.);
    c+=leafDew*glint*beam*vec3(.195,.24,.221);
  }
  if(dew>.01){
    float glisten=pow(max(0.,dot(reflected,sun)),42.);
    c+=dew*glisten*beam*vec3(.19,.251,.221);
  }
  c+=exposed*schlick(f0,facingView)*incoming*(.48+.52*canopy)*(1.-r*.56)*.90;
  if(soilFilm>.006){
    float glance=pow(1.-facingView,3.2);
    // Tiny dark wet pockets reflect the current canopy probe only at a
    // grazing view, not a white or self-luminous painted strip.
    c=mix(c,c*.70+incoming*(.15+.11*canopy),soilFilm*glance*.48);
  }
  if(deckRain.y>.004||deckRain.z>.01){
    float glance=pow(1.-facingView,2.55);
    float lacquer=.27+.73*glance;
    // Directions come from the same existing probe. Display does not
    // depend on a new texture or widen screen-space post effects.
    vec3 skyLacquer=mix(vec3(.112,.170,.174),incoming,.58);
    float patina=.18+.28*deckRain.z;
    float puddleMask=deckRain.y*lacquer*(.77+.46*beam);
    c=mix(c,c*.72+skyLacquer*(.44+.36*canopy),min(.62,puddleMask*1.29));
    c+=patina*deckRain.y*vec3(.202,.182,.119)*pow(max(0.,dot(reflected,sun)),46.)*beam;
  }
  if(leaf){
    float back=max(0.,dot(-N,sun)),through=pow(facing,2.1);
    if(kind==50){
      float tissue=(1.-.62*bladeRib)*(.34+.66*bladeAge);
      vec3 transmission=vec3(.115,.230,.042);
      c+=transmission*(.043+.072*top+(pow(back,1.61)*beam*(.14+.32*through)))*tissue;
    }else if(kind==86){
      vec3 transmission=mix(vec3(.070,.141,.045),vec3(.144,.252,.077),bladeAge);
      c+=transmission*(.55+.45*leafTransmission)*beam*(.048+.44*pow(back,1.58))*(.38+.62*through)*(1.-.36*top);
    }else if(kind==54||kind==58||kind==87||kind==88||kind==89||kind==90){
      vec3 transmission=mix(vec3(.103,.216,.070),vec3(.31,.388,.081),bladeAge*.61);
      float tissue=(.51+.53*leafTransmission)*(1.-.31*bladeRib);
      c+=transmission*tissue*beam*(.073+.62*pow(back,1.50))*(.39+.61*through)*(1.-.39*top);
    }else if((kind==6||kind==25||kind==40)&&dist<38.){
      vec3 neutral=vec3(.171,.299,.054);
      vec3 tissue=mix(vec3(.089,.164,.044),vec3(.229,.297,.078),bladeAge);
      float vein=kind==6?mix(.37+.79*crownOptics,1.,smoothstep(9.,24.,dist)):
        kind==25?mix(.32+.68*needleOptics,1.,smoothstep(12.,30.,dist)):
        kind==40?mix(.40+.66*broadleafOptics,1.,smoothstep(12.,30.,dist)):1.;
      c+=mix(neutral,tissue,1.-smoothstep(15.,38.,dist))*beam*(.13+back*.57)*(.38+.62*through)*(1.-.39*top)*vein;
    }else c+=vec3(.171,.299,.054)*beam*(.13+back*.57)*(.38+.62*through)*(1.-.39*top)*(kind==13?.67:1.);
  }
  if(channel>.05){
    float ripple=n(p.xz*vec2(.37,.82)+vec2(.026*time,-.19*time));
    c+=vec3(.024,.042,.036)*smoothstep(.58,.74,ripple)*(.25+.75*beam)*channel;
  }
  // A slight cold response in the darkest exposed mineral light; warm
  // directional highlights remain legible against the shaded ravine.
  float shadowTone=1.-smoothstep(.18,.70,beam);
  if((kind==1||kind==41||kind==36||kind==26||kind==73||kind==76)&&dist<26.){
    float mineralPatch=smoothstep(.35,.75,.54*coarse+.46*tile.g);
    c*=mix(vec3(1.),vec3(.76,.91,1.05),shadowTone*mineralPatch*.21);
  }
  if(kind==4||kind==24||kind==27)c=mix(c,base*base,(kind==24||kind==27)?.79:.67);
  if(kind==15)c+=vec3(.1,.17,.16)*(.23+.54*(1.-tile.r));
  vec3 col=tone(c);
  if(dist<25.&&forestMood>.04&&(kind==18||kind==43||kind==49||kind==54||kind==58||kind==69||kind==86||kind==87||kind==88||kind==89||kind==90)){
    // Cool reflected light in the near shadows; preserve the contrast
    // between leaf surfaces, deep hollows and rain-dark wood.
    float pocket=1.-smoothstep(.13,.51,col.g);
    float growth=.49+.51*smoothstep(.24,.73,breakup);
    col+=vec3(.025,.040,.025)*growth*pocket*forestMood*(1.-smoothstep(8.,25.,dist));
  }
  float humid=1.-smoothstep(1.75,12.2,p.y-eye.y);
  // Moisture sits under the crowns and in open pockets of the ravine.
  // The camera never carries a uniform veil over nearby hard surfaces.
  float ravineAir=riverAir*(1.-openness);
  float lowBank=(1.-smoothstep(2.7,10.2,p.y-eye.y));
  float lee=lowBank*smoothstep(-5.4,5.1,abs(p.x-eye.x)-4.8);
  float fogScale=(.0168+.0085*garden)*(.68+.43*humid)*(1.-.92*openness);
  fogScale*=1.-ravineAir*(.24-.075*lee);
  fogScale*=mix(1.,.88,forestMood);
  fogScale*=layeredAirScale(dist,p.y-eye.y,ravineAir,lee,openness);
  fogScale*=ravineAirDepth(eye.z,dist,riverAir,openness);
  // Give the near trunks true contrast; light from gaps is visible only
  // across the middle of the forest, not as a milky camera overlay.
  fogScale*=1.+pocketLight*.37*smoothstep(7.,19.,dist);

  float mist=1.-exp(-pow(max(0.,dist-1.75*ravineAir)*fogScale,1.47));
  if(kind==7||kind==59||kind==60)mist*=1.-.41*(1.-smoothstep(2.,17.,dist))*ravineAir;
  mist=mix(mist,1.,smoothstep(37.5,52.,dist)*(1.-openness));
  vec3 fog=distantForestFog(opaqueGroveFog(humid,lee,ravineAir,facing),p,N,dist,riverAir,openness,kind,lightness);
  col=mix(col,fog,mist);
  if((kind==6||kind==25||kind==40)&&dist<26.){
    float pale=paleCardWeight(kind,dist,col,mist);
    float leafDepth=kind==6?crownOptics:kind==25?needleOptics:broadleafOptics;
    float seams=smoothstep(.13,.79,leafDepth)*(.68+.32*fine.r);
    float plant=pale*(.78+.22*seams)*(1.-.26*beam);
    vec3 pigment=col*mix(vec3(.64,.84,.62),vec3(.79,.94,.75),seams);
    col=mix(col,pigment,plant);
  }
  col+=vec3(.46,.365,.22)*pow(facing,18.)*(.046+.157*mist);
  pixel=vec4(col,opacity);
}`

export const waterFragment = `#version 300 es
precision highp float;
in vec3 world,normal;
in vec2 uv;
in float lightness;
flat in int kind;
out vec4 pixel;
${camera}${light}${textureFunctions}${waterOptics}
`;

export const forestVolumeFragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec2 xy;
out vec4 pixel;
uniform highp sampler2D zBuffer;
uniform sampler2DShadow shade;
uniform vec2 texel;
uniform float garden,lowCost;
${camera}${light}${contactLight}${sceneLight}${beamPathGLSL}${beamIntegrationGLSL}${forestVolumeGLSL}
void main(){
  vec2 p=.5+.5*xy;
  float z=cameraDepth(p);
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  pixel=vec4(forestVolume(ray,z,jitter,lowCost,true),volumeDepth(z));
}`
// Short-range depth pairs darken contact seams. A handful of light-space
// probes integrate sunlit mist over the first meters of the eye ray.
export const finishFragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec2 xy;
out vec4 pixel;
uniform sampler2D colorBuffer;
uniform highp sampler2D zBuffer;
uniform sampler2DShadow shade;
uniform vec2 texel;
uniform float garden, lowCost;
${camera}${light}${contactLight}${sceneLight}${silhouetteGLSL}${beamPathGLSL}${beamIntegrationGLSL}${fieldGradeGLSL}${shadowToeGLSL}${riverMistGLSL}${forestVolumeGLSL}${volumeUpsampleGLSL}
void main(){
  vec2 p=.5+.5*xy;
  vec3 centre=texture(colorBuffer,p).rgb;
  float z=cameraDepth(p);
  vec3 l=texture(colorBuffer,p-vec2(texel.x,0.)).rgb;
  vec3 r=texture(colorBuffer,p+vec2(texel.x,0.)).rgb;
  vec3 d=texture(colorBuffer,p-vec2(0.,texel.y)).rgb;
  vec3 u=texture(colorBuffer,p+vec2(0.,texel.y)).rgb;
  vec3 close=(l+r+d+u)*.25;
  float resolvedEdge;
  vec3 c=settleSilhouette(p,centre,l,r,d,u,z,lowCost,resolvedEdge);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if(z<24.){
    float near=contactOcclusion(p,z,lowCost)*(1.-smoothstep(11.,24.,z));
    c*=1.-vec3(.49,.43,.35)*pow(near,.89);
  }
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  vec3 shafts=volumeAvailable>.5?sampleVolume(p,z):forestVolume(ray,z,jitter,lowCost,false);
  c+=shafts;
  float moisture=riverMoisture(ray,min(37.,z/max(.31,dot(ray,forward))));
  if(moisture>.001){
    float luminance=.22+.52*smoothstep(.12,.84,max(c.r,max(c.g,c.b)));
    vec3 whiten=mix(vec3(.49,.61,.58),vec3(.87,.91,.835),luminance);
    c=mix(c,whiten,moisture*(.65+.35*smoothstep(-.50,.41,dot(ray,sun))));
  }
  vec3 edges=centre-close;
  c+=clamp(edges,vec3(-.049),vec3(.049))*(lowCost>.5?.095:.185)*(1.-resolvedEdge*1.51);
  float glow=max(0.,max(close.r,max(close.g,close.b))-.81);
  c+=glow*glow*vec3(.170,.121,.064);
  // Soft rolloff protects sky and wet-rock highlights; the black
  // point stays low rather than adding a green haze across the picture.
  c=forestShadowToe(c,forestMood,openness);
  vec3 shoulder=max(vec3(0.),c-.69);
  c-=.19*shoulder*shoulder;
  float photographic=clamp(.16+.51*forestMood+.257*riverAir+.18*garden,0.,.81)*(1.-openness);
  c=fieldGrade(c,photographic);
  c*=1.-.091*dot(xy,xy);
  pixel=vec4(c+(jitter-.5)/238.,1.);
}`
