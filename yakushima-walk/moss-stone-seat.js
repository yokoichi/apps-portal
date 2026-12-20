import {band,smooth} from './trail.js?v=7'
export function mossStoneWeight(d,z,r){
 const x=Math.abs(d)
 return band(268,279,307,325,z)*smooth(2.06,2.58,x)*
   (1-smooth(3.35,5.2,x))*smooth(.20,.34,r)*(1-smooth(.90,1.26,r))
}
export function seatMossStone(p,center,latitude,height,weight,ground){
 if(weight<=0)return p
 const [x,y,z]=p
 const tuck=(1-smooth(.11,.655,latitude))*weight*.23
 const X=x+(center[0]-x)*tuck,Z=z+(center[2]-z)*tuck
 const soil=ground(X,Z)
 const seam=soil-.057+height*.34*smooth(-.03,.66,latitude)
 const lower=Math.min(y,seam)
 const blend=weight*(1-smooth(.36,.78,latitude))
 return [X,y+(lower-y)*blend,Z]
}

// In the old glade the tread skirt is deeply worn. A line of evenly
// repeated exposed stones reads like paving. Keep their count and seeds,
// but taper, stagger and settle each into a natural interrupted edge.
export function treadStonePose(d,z,rx,ry,rz){
 const profile=.57+.43*Math.sin(2.631*z+d*.73)**2
 const seat=.48+.40*Math.sin(1.738*z+2.67*d)**2
 const sign=Math.sign(d),edge=.075+.116*Math.sin(3.27*z-.62*d)**2
 return {
  d:d+sign*edge,z:z+.14*Math.sin(z*3.827+d*1.833),
  rx:rx*(.68+.29*profile),ry:ry*(.53+.38*seat),rz:rz*(.74+.27*seat),
  sink:ry*(.11+.22*(1-profile)),
 }
}
