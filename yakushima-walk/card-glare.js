// A cluster card's plane normal is an approximation of many bent
// leaflets. Avoid the physically implausible mirror highlight over the
// entire flattened sheet. Actual modeled leaves retain their own BRDF.
import {smooth} from './trail.js?v=7'
export function nearCardGloss(kind,d,optics,glance){
 if(![6,25,40].includes(kind))return 1
 const near=1-smooth(10,24,d)
 return 1-near*(.23+.35*(1-smooth(.24,.78,optics)))*(.66+.34*(1-glance))
}
export const cardGlareGLSL=`
float nearCardGloss(int k,float d,float optics,float glance){
 if(k!=6&&k!=25&&k!=40)return 1.;
 float near=1.-smoothstep(10.,24.,d);
 return 1.-near*(.23+.35*(1.-smoothstep(.24,.78,optics)))*(.66+.34*(1.-glance));
}
`
