// Tiny fallen sugi awls and branch fragments along the damp path.
// They are molded over the actual terrain triangle and never extend
// into water or raised walkable obstacles. Existing leaf-litter shader,
// no new material, draw call, or fetch.
import {path,limit} from './trail.js?v=7'
import {DETAIL_SPAN,STRIDE,groundY,wetBank,random} from './world.js?v=20261224.4'
const allowed=z=>(z>=170&&z<190)||(z>=250&&z<320)||(z>=340&&z<390)
const empty=()=>({vertices:new Float32Array(0),indices:new Uint32Array(0)})
export function pathNeedleLitter(tile,lite){
 const start=tile*DETAIL_SPAN,end=start+DETAIL_SPAN
 if(!allowed(start+DETAIL_SPAN*.5))return empty()
 const R=random(641331^(tile*892093917)),v=[],ix=[]
 const valid=(x,z)=>{const d=x-path(z);return allowed(z)&&z>start+.012&&z<end-.012&&
   Math.abs(d)<Math.min(1.28,limit(z)+.16)&&!wetBank(d,z,.10)}
 for(let group=0;group<(lite?22:30);group++){
   const z=start+.48+R()*(DETAIL_SPAN-.96)
   const side=R()<.50?-1:1,offset=R()<.27?(R()-.50)*.88:side*(.52+.63*R())
   const x=path(z)+offset,angle=R()*Math.PI*2
   for(let j=0;j<(lite?5:8);j++){
    const a=angle+(R()-.5)*4.4,xx=x+(R()-.5)*.39,zz=z+(R()-.5)*.54
    const dx=Math.sin(a),dz=Math.cos(a),length=.039+.083*R(),width=.004+.007*R()
    const shape=[[-.50,0,.003],[-.07,-.5,.006],[.23,.58,.009],[.50,0,.005]]
    const points=shape.map(([t,k,h])=>{
     const X=xx+dx*length*t+dz*width*k,Z=zz+dz*length*t-dx*width*k
     return [X,groundY(X,Z)+h,Z]
    })
    if(!points.every(p=>valid(p[0],p[2])))continue
    if([[0,2,1],[1,2,3]].some(f=>{
      const p=f.map(i=>points[i]),X=(p[0][0]+p[1][0]+p[2][0])/3,Z=(p[0][2]+p[1][2]+p[2][2])/3
      const h=(p[0][1]+p[1][1]+p[2][1])/3-groundY(X,Z)
      return h<-.002||h>.017
    }))continue
    const base=v.length/STRIDE,shade=.68+.29*R(),kind=R()<.58?56:57
    for(let k=0;k<points.length;k++){
     const p=points[k],e=.025,u=groundY(p[0]-e,p[2])-groundY(p[0]+e,p[2]),
       w=groundY(p[0],p[2]-e)-groundY(p[0],p[2]+e),n=Math.hypot(u,.05,w)||1
     v.push(...p,u/n,.05/n,w/n,kind,shade,k===1?0:k===2?1:.5,k/3)
    }
    ix.push(base,base+2,base+1,base+1,base+2,base+3)
   }
 }
 return {vertices:new Float32Array(v),indices:new Uint32Array(ix)}
}
