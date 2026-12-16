// Sky, opaque surfaces and a cached directional depth map. Render in
// scene-linear light, then compress highlights for ordinary sRGB screens.
const camera = `
uniform vec3 eye, forward, rightDir, upDir;
uniform vec2 lens;
uniform float openness, time;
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
uniform sampler2D foliage;
float leafMask(vec2 uv,int k){
  vec2 at=clamp(uv,vec2(.004),vec2(.996))*.5;
  if(k==6||k==25)at.x+=.5;
  if(k==6||k==13)at.y+=.5;
  return texture(foliage,at).a;
}
`
const textureFunctions = `
uniform sampler2D grain;
float n(vec2 p){return texture(grain,p).r;}
vec3 skyColor(vec3 dir){
  float facing=max(0.,dot(dir,sun));
  float blue=smoothstep(-.04,.55,dir.y);
  vec3 sky=mix(vec3(.84,.9,.96),vec3(.20,.46,.77),blue);
  vec2 p=dir.xz/(max(.016,dir.y+.042))*vec2(.014,.024)+vec2(time*.00018,0.);
  float cloud=.6*n(p)+.27*n(p*2.6+.0003*time)+.13*n(p*5.8);
  float clouds=smoothstep(.49,.664,cloud)*smoothstep(-.025,.08,dir.y);
  sky=mix(sky,vec3(1.,.99,.97)-.4*max(0.,.6-cloud),clouds*.92);
  sky+=vec3(1.,.80,.48)*(.16*pow(facing,11.)+1.15*pow(facing,480.));
  return mix(vec3(.66,.8,.8)+vec3(.87,.72,.43)*pow(facing,9.),sky,openness);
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
${camera}${textureFunctions}
void main(){
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  pixel=vec4(skyColor(ray),1.);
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
void main(){
  uv=props.zw;kind=int(props.x+.5);
  normal=norm;lightness=props.y;
  vec3 p=position;
  if(kind==6||kind==5||kind==13||kind==19||kind==25)
    p.xz+=vec2(.023,.012)*sin(time*1.12+p.z*.92+p.x*.54)*uv.y;
  world=p;
  ${depth?'gl_Position=vec4(lightSpace(p),1.);':`
  vec3 rel=p-eye;
  float z=dot(rel,forward);
  gl_Position=vec4(dot(rel,rightDir)*lens.x,dot(rel,upDir)*lens.y,z*1.000042-.11999,z);`}
}`
}
export const depthFragment = `#version 300 es
precision highp float;
in vec2 uv;
flat in int kind;
${leaves}
void main(){
  if(kind==4||kind==24)discard;
  if((kind==5||kind==6||kind==13||kind==25)&&leafMask(uv,kind)<.53)discard;
}`
export const fragment = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 world,normal;
in vec2 uv;
in float lightness;
flat in int kind;
out vec4 pixel;
uniform sampler2DShadow shade;
uniform sampler2D lettering;
uniform float shadowStep, garden;
uniform vec2 detailFade;
${camera}${light}${leaves}${textureFunctions}

float visibleSun(vec3 p,vec3 normal){
  vec3 q=lightSpace(p+normal*.037)*.5+.5;
  float weight=1.-smoothstep(.402,.495,max(abs(q.x-.5),abs(q.y-.5)));
  if(weight<.01)return .35;
  q.z-=.00036;
  vec2 d=vec2(shadowStep*.62,0.);
  float v=.25*(texture(shade,q+vec3(d.xy,0.))+texture(shade,q-vec3(d.xy,0.))
               +texture(shade,q+vec3(d.yx,0.))+texture(shade,q-vec3(d.yx,0.)));
  return mix(.35,v,weight);
}
vec3 tone(vec3 c){
  c=max(c,vec3(0.));
  return sqrt(c*(1.+.23*c)/(1.+c));
}
vec3 mountains(vec3 p,vec3 N,vec3 dir,float dist){
  vec2 at=vec2(p.x+p.z*.52,p.y+p.z*.74)*.002;
  vec3 aw=abs(N);aw/=dot(aw,vec3(1.));
  float cover=dot(aw,vec3(n(p.zy*.038),n(p.xz*.038),n(p.xy*.038)));
  float erosion=n(vec2(p.x*.013+p.z*.019,p.y*.0036-p.z*.0036));
  float forest=.49*n(at)+.38*cover+.29*n(at*22.)+.17*erosion-.15;
  float rock=smoothstep(.48,.89,1.-N.y)*smoothstep(.42,.68,n(at*.26));
  vec3 base=mix(vec3(.03,.119,.13),vec3(.30,.416,.206),smoothstep(.13,.91,forest));
  base=mix(base,vec3(.40,.43,.4),rock);
  float elevation=clamp((p.y+81.)*.006,.0,1.);
  float lit=dot(N,normalize(vec3(.89,.56,-.25)));
  vec3 fill=mix(vec3(.032,.09,.146),vec3(.122,.215,.274),elevation);
  vec3 val=mix(fill,base,(.49+.4*elevation)*(.9+.16*forest));
  val*=(.56+.26*elevation+.98*max(.0,lit-.036))*(.89+.19*erosion);
  float haze=1.-exp(-dist*.00121);
  float wisps=smoothstep(.45,.62,n(at*.17+vec2(time*.0003,0.)));
  haze+=.32*wisps*exp(-abs(p.y-18.)*.042);
  return mix(val,vec3(.544,.709,.911),min(.94,haze));
}
void main(){
  vec3 p=world,N=normalize(normal);
  vec3 ray=p-eye;
  float dist=length(ray);
  vec3 dir=ray/max(dist,.001);
  if(kind==9){
    pixel=vec4(mountains(p,N,dir,dist),1.);
    return;
  }
  bool cutout=kind==5||kind==6||kind==13||kind==25;
  bool leaf=cutout||kind==19;
  if(cutout&&leafMask(uv,kind)<.375)discard;
  if(kind>=18&&kind<=23){
    float grainFade=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    if(smoothstep(detailFade.x,detailFade.y,length(ray.xz))>grainFade)discard;
  }
  vec2 st=vec2(p.x+p.y*.59,p.z-p.y*.77);
  vec3 axes=N*N;
  axes=axes*axes;
  axes/=max(dot(axes,vec3(1.)),.001);
  vec4 tile=texture(grain,p.zy*.116)*axes.x+texture(grain,p.xz*.116)*axes.y+texture(grain,p.xy*.116)*axes.z;
  vec4 fine=texture(grain,p.zy*.63)*axes.x+texture(grain,p.xz*.63)*axes.y+texture(grain,p.xy*.63)*axes.z;
  float coarse=dot(axes,vec3(n(p.zy*.026),n(p.xz*.026),n(p.xy*.026)));
  float breakup=.53*tile.r+.29*fine.r+.18*fine.g;
  float facing=max(.0,dot(dir,sun));
  float gloss=.0;
  vec3 base;
  float moss=0.;
  if(kind==0||kind==1||kind==8||kind==10||kind==2||kind==14||kind==20||kind==23||kind==26){
    bool trunk=kind==2||kind==14;
    bool trail=kind==0;
    bool summit=kind==10||kind==23||trail&&p.z>545.;
    float wear=trail?1.-smoothstep(.72,1.53,abs(uv.x)+.51*(tile.r-.5)+.86*(coarse-.5)):0.;
    if(trail&&p.z>212.&&p.z<225.&&uv.x>0.){
      float spur=smoothstep(212.,215.,p.z)*(1.-smoothstep(222.,225.,p.z));
      wear=max(wear,spur*(1.-smoothstep(.24,.69,abs(uv.x-(p.z-213.)*.78))));
    }
    if(trunk){
      vec2 trunkUV=vec2((p.x+p.z*.65)*.43,p.y*.043);
      float fibre=mix(n(p.zy*vec2(.88,.059)+.028*tile.r),n(p.xy*vec2(.88,.059)+.031*tile.r),N.z*N.z);
      float split=n(trunkUV*vec2(3.8,1.6)+.019*tile.r);
      float ageRidges=n(trunkUV*vec2(2.29,.76)+.038*tile.b);
      float strips=smoothstep(.44,.57,ageRidges)*smoothstep(.26,.56,tile.r);
      float bark=.47*fibre+.32*split+.21*breakup-.16*strips;
      base=mix(vec3(.053,.035,.023),vec3(.61,.464,.35),smoothstep(.18,.78,bark));
      float root=kind==14?.16:.28*exp(-uv.y*.65);
      moss=smoothstep(.624,.75,.72*coarse+.27*tile.r+.38*N.y+root+.09*garden);
      gloss=.15-.09*moss;
      N=normalize(N+vec3((split-.5)*.43,(coarse-.5)*.08,(ageRidges-.5)*.46));
    }else if(summit){
      float stria=n(st*vec2(.17,.032)+tile.r*.055);
      float quartz=fine.g;
      float vein=n(st*.09+tile.r*.064+fine.r*.023);
      base=mix(vec3(.169,.156,.148),vec3(.795,.746,.699),.27*stria+.43*breakup+.30*quartz);
      base*=.46+.64*smoothstep(.34,.51,stria)+.21*smoothstep(.42,.54,vein);
      moss=smoothstep(.66,.77,.67*coarse+.31*breakup);
      vec2 ridge=st*vec2(.186,.21);
      float fault=n(ridge*.77+tile.b*.10)+.41*n(ridge*3.9);
      float fracture=(1.-smoothstep(.022,.105,abs(fault-.697)))*smoothstep(.39,.56,coarse);
      float mica=smoothstep(.60,.91,fine.b)*(.4+.6*fine.g);
      base=mix(base,vec3(.28,.252,.216),fracture*.49);
      base=mix(base,vec3(.91,.867,.776),mica*.16);
      gloss=.14+.21*mica;
    }else{
      vec3 granite=mix(vec3(.095,.106,.11),vec3(.5,.498,.463),smoothstep(.14,.88,breakup));
      if(kind==26)granite=mix(vec3(.131,.171,.175),vec3(.71,.675,.594),smoothstep(.09,.83,breakup));
      if(trail){
        vec3 soil=mix(vec3(.128,.084,.06),vec3(.57,.405,.265),smoothstep(.18,.83,breakup));
        base=mix(granite*.84,soil,.72);
      }else base=granite;
      float cover=.39*tile.r+.37*coarse+.24*fine.r+.17*N.y+.055*garden;
      if(kind==8)cover-=.22;
      if(kind==20)cover-=.18;
      if(kind==26)cover-=.079;
      moss=smoothstep(.55,.677,cover)*(1.-wear);
      gloss=(trail?.12:(kind==20||kind==26)?.61:.49)*(1.-moss);
    }
    vec3 green=mix(vec3(.025,.091,.044),vec3(.51,.578,.201),
      smoothstep(.28,.88,.45*tile.r+.32*fine.r+.23*fine.g));
    base=mix(base,green,moss)*(.82+.36*fine.b);
    if(dist<13.){
      float pores=smoothstep(.42,.74,fine.b*.8+.2*fine.g);
      base*=mix(1.,.87+.28*pores,(1.-smoothstep(6.,13.,dist))*(trunk?.24:.76));
    }
    N=normalize(N+(fine.rgb-.5)*vec3(.36,.21,.39)+(tile.rgb-.5)*.21);
  } else if(kind==18){
    float tiny=smoothstep(.18,.82,.45*tile.r+.33*fine.b+.22*fine.g);
    base=mix(vec3(.063,.132,.044),vec3(.41,.548,.152),tiny);
    base=mix(base,vec3(.296,.37,.087),.18*smoothstep(.39,.73,coarse));
    base*=.93+.14*fine.g;
    if(N.y<.28)base*=.72+.2*tile.r;
    gloss=.038+.065*tiny;
  } else if(leaf){
    if(dot(N,dir)>0.)N=-N;
    float variation=.52*tile.r+.3*fine.g+.18*uv.y;
    base=mix(vec3(.052,.146,.058),vec3(.44,.65,.184),variation);
    if(kind==6||kind==25)base*=vec3(.73,.81,.88);
    else if(kind==19)base*=vec3(.83,.92,.78)*(.8+.27*tile.r+.23*fine.r);
    else base*=.88+.24*cos(uv.y*53.+sin(uv.x*11.));
    gloss=.085;
  } else if(kind==4||kind==24) {
    bool cascade=kind==24&&p.z<61.;
    bool ford=kind==24&&!cascade;
    vec2 at=ford?vec2(uv.x*.21,uv.y*.32):cascade?vec2(uv.x*.47,uv.y*.38):p.xz*vec2(.14,.26);
    vec4 flow=texture(grain,at+vec2(.041*time,(cascade?.59:.16)*time));
    vec4 wake=texture(grain,at*vec2(.56,1.55)+vec2(-time*.023,time*.21));
    float current=n(at*vec2(3.6,.52)+vec2(.02*time,(cascade?.75:.192)*time));
    float gravel=texture(grain,st*.74+flow.b*.022).r;
    float eddy=n(st*.057+vec2(.0,.017*time));
    float whitewater=cascade?.12:ford?.017:-.008;
    float foam=smoothstep(.553,.716,.31*flow.r+.19*wake.r+.24*current+.26*eddy+.04*abs(uv.x)+whitewater);
    N=normalize(vec3((flow.r-.5)*1.36,1.,(wake.r-.5)*1.8));
    float glint=pow(1.-clamp(dot(-dir,N),.0,1.),2.6);
    vec3 shallows=mix(vec3(.043,.175,.16),vec3(.225,.378,.326),gravel);
    vec3 wet=mix(shallows,vec3(.57,.743,.841),.05+min(.99,glint*.91+current*.093));
    wet+=vec3(.18,.27,.32)*smoothstep(.56,.7,current)*glint*.32;
    wet=mix(wet,vec3(.91,.975,1.),(cascade?.98:.84)*foam);
    wet+=.75*vec3(.69,.84,1.)*pow(max(0.,dot(reflect(dir,N),sun)),35.);
    base=wet;gloss=.24;
  } else if(kind==17||kind==21){
    float autumn=.8*coarse+.2*tile.r;
    base=mix(vec3(.153,.064,.029),vec3(.613,.393,.170),smoothstep(.24,.72,autumn));
    base=mix(base,vec3(.24,.327,.112),.54*smoothstep(.57,.76,tile.r));
    gloss=.046;
  } else if(kind==22){
    base=mix(vec3(.14,.151,.155),vec3(.355,.271,.179),smoothstep(.34,.74,tile.r));
    gloss=.34;
  } else if(kind==7) {
    base=vec3(.188,.17,.13)*(.79+.46*tile.r);
    gloss=.33;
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
      float stamp=texture(lettering,vec2(uv.x,uv.y*.5+step(lightness,.7)*.5)).a;
      base=mix(base*.74,vec3(1.28),stamp);
    }
    if(kind==3){
      base*=.88+.18*fine.b;
      base=mix(base,base*.48,grainFissure*.43);
      base=mix(base,vec3(.209,.283,.128),smoothstep(.62,.76,.7*coarse+.22*tile.r)*.79);
    }
    gloss=.095;
  }
  float beam=visibleSun(p,N);
  float face=leaf?.24+.76*abs(dot(N,sun)):max(0.,dot(N,sun));
  float top=.5+.5*N.y;
  vec3 sky=mix(vec3(.246,.319,.397),vec3(.67,.822,.965),top);
  vec3 bounce=vec3(.13,.19,.065)*(1.-top*.65)*(.54+garden*.41);
  vec3 fill=(sky+bounce)*(.76+.29*coarse);
  vec3 direct=vec3(2.76,2.214,1.49)*face*beam;
  vec3 c=base*base*(fill+direct)*lightness*lightness;
  float fresnel=pow(1.-max(0.,dot(N,-dir)),3.);
  c+=gloss*(.018+.139*fresnel)*vec3(.52,.75,.885)*top;
  c+=gloss*vec3(1.,.91,.73)*beam*pow(max(0.,dot(sun,reflect(dir,N))),28.);
  if(leaf)c+=vec3(.31,.41,.055)*beam*pow(facing,3.)*.58;
  if(kind==4||kind==24)c=mix(c,base*base,kind==24?.72:.58);
  if(kind==15)c+=vec3(.1,.17,.16)*(.23+.54*(1.-tile.r));
  float glaze=smoothstep(.45,.71,tile.r)*pow(max(.0,dot(normalize(N),normalize(sun-dir))),9.);
  c+=gloss*vec3(.27,.33,.435)*glaze;
  vec3 col=tone(c);
  float fogScale=(.025+.011*garden)*(1.-.92*openness);
  float mist=1.-exp(-pow(dist*fogScale,1.47));
  mist=mix(mist,1.,smoothstep(36.,49.,dist)*(1.-openness));
  vec3 fog=mix(vec3(.48,.618,.677),vec3(.70,.819,.905),openness);
  fog+=pow(facing,6.)*vec3(.52,.394,.15);
  col=mix(col,fog,mist);
  col+=vec3(.5,.41,.29)*pow(facing,18.)*(.055+.19*mist);
  pixel=vec4(col,1.);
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
${camera}${light}
float depthAt(vec2 p){
  return .059995/max(.000021,1.000021-texture(zBuffer,p).r);
}
float edge(float z,float test,float range){
  float d=(z-test)/range;
  return clamp(d*2.9,-.66,1.)*(1.-smoothstep(.4,1.35,abs(d)));
}
void main(){
  vec2 p=.5+.5*xy;
  vec3 c=texture(colorBuffer,p).rgb;
  float z=depthAt(p);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if(z<28.){
    vec2 a=vec2(.802,.598);
    float occ=0.;
    int checks=lowCost>.5?4:6;
    for(int i=0;i<6;i++){
      if(i>=checks)break;
      float r=.049+(.36/float(checks))*float(i);
      vec2 probe=a*lens*r*(.18+.08*jitter)/max(.65,z);
      float d=edge(z,depthAt(p+probe),r)+edge(z,depthAt(p-probe),r);
      occ+=max(d-.16,.0);
      a=mat2(.57,.8216,-.8216,.57)*a;
    }
    c*=1.-min(.46,.60*occ/float(checks))*(1.-smoothstep(9.,28.,z));
  }
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  if(openness<.999){
    float d=min(z,17.);
    float scatter=0.;
    int probes=lowCost>.5?4:7;
    for(int k=0;k<7;k++){
      if(k>=probes)break;
      vec3 at=lightSpace(eye+ray*d*(float(k)+jitter)/float(probes))*.5+.5;
      scatter+=texture(shade,at);
    }
    float where=max(0.,dot(ray,sun));
    c+=vec3(1.,.865,.59)*scatter/float(probes)*(d/17.)*(.095+.56*where*where*where)*(1.-openness);
    c+=vec3(.013,.022,.027)*garden*smoothstep(4.,24.,z);
  }
  vec3 close=(texture(colorBuffer,p+vec2(texel.x,0.)).rgb+texture(colorBuffer,p-vec2(texel.x,0.)).rgb
        +texture(colorBuffer,p+vec2(0.,texel.y)).rgb+texture(colorBuffer,p-vec2(0.,texel.y)).rgb)*.25;
  c=mix(c,close,.18);
  c=(c-.22)*1.076+.22;
  c*=1.-.115*dot(xy,xy);
  pixel=vec4(c+(jitter-.5)/174.,1.);
}`
