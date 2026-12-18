// Two exposed caps in the plunge pool looked like a wet cylinder and a
// glass plate. Shape only above the incoming water; the wetted obstacle
// and its exact current bake remain as before.
const {min,max,sin,cos,hypot}=Math
const smooth=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
export const isRoundHiryuWetStone=(x,z)=>x> -2.52&&x< -2.23&&z>33.19&&z<33.32

export function shapeHiryuCap(mesh,first,[cx,,cz],level,tall){
  const V=mesh.v
  for(let i=first*10;i<mesh.n*10;i+=10){
    const x=V[i],y=V[i+1],z=V[i+2]
    const dry=y-level(x,z)-.063
    if(dry<=0)continue
    const u=x-cx,w=z-cz
    // Ease the warp near the waterline. Horizontal movement is much
    // smaller than the initial clearance, so the seam cannot move
    // into the water because a higher corner was rounded or lowered.
    const influence=smooth(0,tall?.22:.31,dry)
    const crown=.48+.52*sin(u*4.78+w*3.44+.74)
    const shrink=tall?(.074+.06*crown):(.23+.104*crown)
    V[i]=x+influence*(-u*shrink+(tall?.083:.045)*min(1,dry*3.2))
    V[i+1]=y-dry*influence*(tall?(.60+.13*crown):(.33+.29*crown))
    V[i+2]=z+influence*(-w*shrink+.045*min(1,dry*3.)*cos(u*4.))
    const nx=V[i+3]+.14*u*influence,ny=V[i+4]*(1.+(tall?.43:.32)*influence),nz=V[i+5]+.13*w*influence
    const l=hypot(nx,ny,nz)||1
    V[i+3]=nx/l;V[i+4]=ny/l;V[i+5]=nz/l
    if(V[i+6]===26)V[i+7]*=1.-.22*influence
    if(!tall&&V[i+6]===1)V[i+7]*=1.+.08*influence
  }
}
