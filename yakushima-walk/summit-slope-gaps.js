// Smaller native-forest crowns between the existing dominant
// canopies on the visible slopes below Taikoiwa. No extra draw, no
// DEM deformation or skyline growth, no tree placed in the river.
import {END,floor} from './trail.js?v=7'
import {makeSummitFloorSampler} from './summit-forest-floor.js?v=20261224.1'
const S=10,TAU=Math.PI*2,MAX=18600,{abs,min,max,hypot,cos,sin,atan2}=Math
export function fillSteepSummitGaps(dem,mesh){
  const {at,visible}=makeSummitFloorSampler(dem),v=mesh.vertices,grid=new Map(),step=3
  const key=(x,z)=>Math.floor(x/step)+':'+Math.floor(z/step)
  const add=(x,z,r)=>{const k=key(x,z),list=grid.get(k)??[];list.push([x,z,r]);grid.set(k,list)}
  const check=(x,z,r)=>{
    const a=Math.floor(x/step),b=Math.floor(z/step);let nearest=Infinity,space=Infinity
    for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)for(const [px,pz,pr] of grid.get((a+i)+':'+(b+j))??[]){
      const d=hypot(x-px,z-pz);nearest=min(nearest,d);space=min(space,d-.58*(pr+r))
    }
    return {nearest,space}
  }
  for(let i=0;i<v.length/S;){
    let end=i+1;while(end<v.length/S&&v[end*S+8]!==1)end++
    if(v[i*S+8]!==1){i=end;continue}
    const x=v[i*S],z=v[i*S+2],d=hypot(x,z-END)
    if(d>30&&d<245){
      let r=.28
      for(let j=i+1;j<end;j++)if(v[j*S+8]<.60)r=max(r,hypot(x-v[j*S],z-v[j*S+2]))
      add(x,z,min(3.5,r))
    }
    i=end
  }
  let seed=24122477
  const R=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const candidates=[]
  for(let z=END+25;z<END+223;z+=1.72)for(let x=-184;x<184;x+=1.72){
    const X=x+(R()-.5)*1.46,Z=z+(R()-.5)*1.46,d=hypot(X,Z-END)
    if(d<39||d>225||abs(atan2(X,Z-END))>1.42)continue
    const g=at(X,Z)
    if(!g||g.height>floor(END)-11||g.ny<.36||g.alt>.795||(g.river>.067&&abs(g.drain)<17))continue
    // Favor places where a larger visible forest already exists. Bare
    // vertical scars and further high peaks remain bare.
    const age=.48+.28*sin(X*.112+Z*.087)+.22*cos(X*.139-Z*.077)
    const slope=1-g.ny
    if(R()>.46+.31*age+.19*slope)continue
    const r=(.38+.64*R()**1.02)*(d>145?1.14:1),width=r*(.72+.48*R()),h=r*(.45+.41*R())
    const {nearest,space}=check(X,Z,r)
    if(nearest>5.3||nearest<.54||space<.035||!visible(g,g.height+h))continue
    candidates.push({x:X,z:Z,d,g,r,width,h,sort:d*.34+R()*18+max(0,g.ny-.58)*18})
  }
  candidates.sort((a,b)=>a.sort-b.sort)
  const vertices=[],indices=[],base=v.length/S
  const point=(x,y,z,nx,ny,nz,shade,part,id)=>{
    const n=hypot(nx,ny,nz)||1,q=base+vertices.length/S
    vertices.push(x,y,z,nx/n,ny/n,nz/n,48,shade,part,id);return q
  }
  for(const {x,z,d,g,r,width,h} of candidates){
    if(indices.length/3+18>MAX)break
    const {nearest,space}=check(x,z,r)
    if(nearest<.54||space<.025)continue
    const az=TAU*R(),shape=R(),sides=d<86?7:6
    const tone=.83+.20*R(),rim=[],shoulder=[]
    let safe=true
    for(let k=0;k<sides;k++){
      const a=az+TAU*(k+.19*(R()-.5))/sides,dx=cos(a),dz=sin(a),s=.78+.45*R()
      const px=x+r*dx*s,pz=z+width*dz*s,root=at(px,pz)
      const qx=x+r*.62*dx,qz=z+width*.62*dz,seat=at(qx,qz)
      if(!root||!seat||root.ny<.27||root.river>.074&&abs(root.drain)<17||abs(root.height-g.height)>2.2*r){safe=false;break}
      rim.push([px,root.height-.096,pz,dx,.40,dz])
      shoulder.push([qx,seat.height+h*(.58+.19*sin(a*3+az)),qz,dx*.58,.82,dz*.58])
    }
    if(!safe)continue
    const high=d<89&&shape>.25
    const peak=point(x,g.height+h,z,g.nx*.38,1,g.nz*.38,tone,1,shape)
    const ring=rim.map(q=>point(...q,tone,0,shape)),sh=high?shoulder.map(q=>point(...q,tone,.67,shape)):null
    for(let j=0;j<sides;j++){
      const k=(j+1)%sides
      if(sh)indices.push(peak,sh[k],sh[j],sh[j],ring[k],ring[j],sh[k],ring[k],sh[j])
      else indices.push(peak,ring[k],ring[j])
    }
    add(x,z,r)
  }
  const out=new Float32Array(v.length+vertices.length),faces=new Uint32Array(mesh.indices.length+indices.length)
  out.set(v);out.set(vertices,v.length);faces.set(mesh.indices);faces.set(indices,mesh.indices.length)
  return {vertices:out,indices:faces}
}
