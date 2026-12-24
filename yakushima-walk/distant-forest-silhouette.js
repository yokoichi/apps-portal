// The middle forest still has tree silhouettes when filtered through
// humid air. Use one cheap material approximation on the old opaque far
// path, instead of turning every distant leaf/trunk the same fog color.
import {smooth} from './trail.js?v=7'
export const distantForestTint=(dist,river,openness)=>smooth(23,48,dist)*(1-smooth(74,113,dist))*
  (.45+.55*river)*(1-openness)
export const distantForestSilhouetteGLSL=`
float distantForestTint(float dist,float river,float open){
 return smoothstep(23.,48.,dist)*(1.-smoothstep(74.,113.,dist))*(.45+.55*river)*(1.-open);
}
vec3 distantForestFog(vec3 fog,vec3 p,vec3 N,float dist,float river,float open,int kind,float lightness){
 float w=distantForestTint(dist,river,open);
 if(w<.002)return fog;
 // Distinguish material groups and broad incoming light on the upper
 // surface. No new texture, shadow or geometry in the distant fast path.
 float sunlit=smoothstep(-.43,.70,dot(N,normalize(vec3(.68,.64,.37))));
 float stand=.50+.24*sin(p.x*.27+p.z*.16)+.22*cos(p.z*.22-p.x*.14+p.y*.09);
 if(kind==6||kind==25||kind==40||kind==54||kind==86||kind==87||kind==88||kind==89||kind==90||kind==19){
    vec3 shade=mix(vec3(.60,.78,.71),vec3(.88,.966,.804),sunlit*.66+stand*.34);
    shade*=.95+.09*clamp(lightness,.6,1.2);
    return mix(fog,fog*shade,w*.79);
 }
 if(kind==2||kind==14||kind==31||kind==44||kind==47||kind==37||kind==42||kind==79){
    vec3 shade=mix(vec3(.66,.75,.77),vec3(.84,.875,.83),sunlit);
    return mix(fog,fog*shade,w*.76);
 }
 if(kind==0||kind==1||kind==26||kind==73||kind==36||kind==41||kind==43||kind==45){
    vec3 ground=mix(vec3(.64,.74,.71),vec3(.86,.91,.865),sunlit*.70+stand*.30);
    return mix(fog,fog*ground,w*.48);
 }
 return fog;
}
`
