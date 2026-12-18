// Muted reflections of reeds and trunks already standing outside the
// hut. These are reconstructed shapes, not a photo or an added interior.
import {smooth} from './trail.js?v=7'
export const glassStems=Object.freeze([
 [5.174,219.726,.182,16.05],
 [3.617,222.051,.229,16.15],
 [2.704,226.121,.184,15.96],
 [11.698,212.905,.249,15.99],
 [2.051,218.270,.183,17.09],
].map(Object.freeze))
export function reflectedTree(p,r,[x,z,radius,y]){
 const d=[x-p[0],z-p[2]],v=[r[0],r[2]],dot=v[0]**2+v[1]**2
 const along=(d[0]*v[0]+d[1]*v[1])/Math.max(.004,dot)
 if(along<1.4)return 0
 const q=p[1]+along*r[1]-y
 const across=Math.abs(d[0]*v[1]-d[1]*v[0])/Math.sqrt(Math.max(.004,dot))
 return (1-smooth(radius*.61,radius*2.06+.25,across))
        *smooth(-.3,.55,q)*(1-smooth(7,13,q))
}
export const glassInterior=`
float softHutTrunk(vec3 p,vec3 R,vec4 tree){
  vec2 displacement=tree.xy-p.xz;
  float vv=max(.004,dot(R.xz,R.xz));
  float along=dot(displacement,R.xz)/vv;
  if(along<1.4)return 0.;
  float height=p.y+along*R.y-tree.w;
  float across=abs(displacement.x*R.z-displacement.y*R.x)*inversesqrt(vv);
  float crown=smoothstep(-.30,.55,height)*(1.-smoothstep(7.,13.,height));
  return (1.-smoothstep(tree.z*.61,tree.z*2.06+.25,across))*crown;
}
vec3 reflectHutForest(vec3 p,vec3 ray,float moisture,float angle,vec3 irradiance){
  float trim=0.;
  ${glassStems.map(site=>`trim=max(trim,softHutTrunk(p,ray,vec4(${site.map(x=>x.toFixed(3)).join(',')})));`).join('\n  ')}
  float canopy=n(ray.xz*vec2(3.7,4.21)+vec2(.22*ray.y,.13));
  float mottled=.53+.47*smoothstep(.25,.78,.63*canopy+.37*max(.0,ray.y));
  float ground=1.-smoothstep(-.26,.07,ray.y);
  vec3 soft=mix(vec3(.14,.175,.129),vec3(.245,.288,.269),1.-ground);
  vec3 mixed=mix(soft,clamp(irradiance*1.1,vec3(.08),vec3(.46)),.21);
  float coating=(.280+.236*angle)*(1.-.48*moisture);
  return mixed*mixed*coating*mottled*(1.-trim*.66);
}
`
