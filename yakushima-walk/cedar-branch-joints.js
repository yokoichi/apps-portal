// The branch insertion follows the actual curved centerline at its
// selected height. The old generator moved the base up/down while
// retaining the previous knot's X/Z; on a leaning trunk it could float.
import {mix,clamp} from './trail.js?v=7'
export function branchAxisAt(axis,y){
 const h=clamp(y,axis[0][1],axis.at(-1)[1])
 let i=1
 while(i<axis.length-1&&h>axis[i][1])i++
 const a=axis[i-1],b=axis[i],t=(h-a[1])/Math.max(.001,b[1]-a[1])
 return [mix(a[0],b[0],t),h,mix(a[2],b[2],t)]
}
export function nearBranchOrigin(axis,old,near,z,d,r){
 const side=Math.abs(d),middle=!near&&side>=9&&side<13
 if((near&&side>9)||(!near&&!middle)||z<17||z>540||side>=13||r<.12)return old
 const seated=branchAxisAt(axis,old[1]),gap=Math.hypot(seated[0]-old[0],seated[2]-old[2])
 // Slender leaning saplings are precisely the stems where the old
 // fixed-height offset could exceed the entire radius. Mid-distance
 // visible low limbs get the same physical attachment when necessary.
 const tolerance=middle?Math.max(.024,r*.30):r<.24?Math.max(.020,r*.09):Math.max(.045,r*.11)
 return gap>tolerance?seated:old
}
