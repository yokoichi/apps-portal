// The shaded approach to the Seven-trunk Cedar has worn, weathered
// granite set at varying angles among roots; not equal factory stair treads.
import {band,smooth} from './trail.js?v=7'
const {sin,cos,abs,min}=Math
export const sevenStoneWeight=(z,r)=>band(225,233,255,264,z)*smooth(.22,.45,r)
const rotation=(seed,z)=>.18*sin(seed*2.47+z*.39)+.36*cos(seed*1.37-z*.31)
export function shapeSevenStone(p,{x,y,z,rx,ry,rz,f,a,seed},ground,path,floor){
 const w=sevenStoneWeight(z,rx)
 if(w<.001)return p
 const turn=rotation(seed,z)*w,cs=cos(turn),sn=sin(turn)
 const taper=.80+.15*sin(seed*.73+a*1.6)**2
 const crinkle=.92+.075*cos(a*3.2+seed)+.058*sin(a*5.1-seed)
 const dx=(p[0]-x)*(1-w+w*taper*crinkle),dz=(p[2]-z)*(1+w*(.13*sin(a*3.+seed)-.04))
 const X=x+dx*cs-dz*sn,Z=z+dx*sn+dz*cs+.044*w*sin(seed*2.2+z)
 const g=ground(X,Z)
 const worn=.018+.035*smooth(.25,.89,(.5+.5*sin(seed*2.7+a*.7)))*smooth(.02,.88,f)
 let Y=p[1]-w*worn
 // Bury the visible downhill heel and uneven edges into actual ground;
 // top stays no higher than the original walkable rock.
 if(f<.18){
   const settle=min(Y,g-.052+smooth(-.12,.19,f)*.046)
   Y=Y+(settle-Y)*w*(1-smooth(.02,.18,f))
 }
 if(f>.05&&abs(X-path(Z))<1.1)Y=min(Y,floor(Z)+.205)
 return [X,Y,Z]
}
export function sevenStoneNormal(n,seed,z,r){
 const a=rotation(seed,z)*sevenStoneWeight(z,r),c=cos(a),s=sin(a)
 return [n[0]*c-n[2]*s,n[1],n[0]*s+n[2]*c]
}
export const sevenStoneGLSL=`
vec3 sevenStoneFinish(vec3 base,vec3 p,vec2 uv,vec4 tile,vec4 fine,float coarse,float weight){
 float age=.5+.5*sin(uv.x*2.771+p.z*.297);
 float mineral=smoothstep(.27,.79,.48*tile.r+.32*fine.g+.20*coarse);
 float damp=(1.-smoothstep(.17,.73,uv.y))*(.31+.69*mineral);
 vec3 hue=mix(vec3(.74,.83,.87),vec3(1.08,1.02,.89),age);
 vec3 weather=mix(base*hue,vec3(.213,.204,.161)*(.71+.59*mineral),damp*.48);
 float iron=smoothstep(.62,.83,.59*tile.b+.41*fine.r)*age;
 weather=mix(weather,vec3(.388,.298,.202),iron*.17*(1.-damp));
 return mix(base,weather,weight*.80);
}
`;
