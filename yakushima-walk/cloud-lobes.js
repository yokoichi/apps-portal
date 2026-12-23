// Broad, overlapping rain-clearing cumulus forms. The shape field stays
// inside the existing volume and therefore respects the exact ridge depth.
const lobes=[
 [[-.40,-.08,.03],[.65,.72,.86]],
 [[.01,.20,-.02],[.58,.81,.85]],
 [[.44,-.15,-.035],[.57,.71,.81]],
 [[.03,-.32,.04],[.86,.49,.84]]
]
export function cloudLobeEnvelope(p,salt){
 const q=salt>.5?[-p[0],p[1],p[2]]:p
 const outer=1-p.reduce((a,v)=>a+v*v,0)
 const core=Math.max(...lobes.map(([c,r])=>1-q.reduce((a,v,i)=>a+((v-c[i])/r[i])**2,0)))
 return .38*outer+.62*Math.min(outer,core+.095)
}
const glv=a=>'vec3('+a.map(n=>n.toFixed(4)).join(',')+')'
export const cloudLobeGLSL=`
float cloudLobe(vec3 p,vec3 c,vec3 r){
 vec3 q=(p-c)/r;
 return 1.-dot(q,q);
}
float cloudLobeEnvelope(vec3 p,float salt){
 vec3 q=vec3(salt>.5?-p.x:p.x,p.yz);
 float outer=1.-dot(p,p);
 float core=-4.;
 ${lobes.map(([c,r])=>'core=max(core,cloudLobe(q,'+glv(c)+','+glv(r)+'));').join('\n ')}
 return mix(outer,min(outer,core+.095),.62);
}
`;
