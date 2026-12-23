// The depth shader uses the same fixed sun basis and orthographic
// extents. Packets entirely outside that clip volume cannot cast a
// shadow in its map; camera visibility is deliberately not involved.
const sun=[.433,.797,.421]
const len=Math.hypot(sun[2],sun[0])
const east=[sun[2]/len,0,-sun[0]/len]
const cross=[east[1]*sun[2]-east[2]*sun[1],east[2]*sun[0]-east[0]*sun[2],east[0]*sun[1]-east[1]*sun[0]]
export const shadowAxes=Object.freeze([
 {axis:Object.freeze(east),extent:27},
 {axis:Object.freeze(cross),extent:27},
 {axis:Object.freeze(sun.map(x=>-x)),extent:60}
])
export function shadowCutVisible(b,anchor){
 const q=b.slice(0,3).map((v,i)=>v-anchor[i])
 for(const {axis,extent} of shadowAxes){
  const centre=axis[0]*q[0]+axis[1]*q[1]+axis[2]*q[2]
  const radius=Math.abs(axis[0])*b[3]+Math.abs(axis[1])*b[4]+Math.abs(axis[2])*b[5]
  // Extra margin preserves polygon offset and tiny wind animation.
  if(Math.abs(centre)>radius+extent+.15)return false
 }
 return true
}
