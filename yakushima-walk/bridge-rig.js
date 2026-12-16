// The visible structural fittings of Satsuki Bridge. The planks, deck
// profile, navigable strip and riverbed are generated independently.
const WOOD=3,CABLE=7,FIXING=22,STONE=26
const xRail=.675,railEnd=89
const rise=z=>1.24+2.4*((z-72)/15)**2
const up=([x,y,z],by)=>[x,y+by,z]
const line=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)

function footing(m,x,z,width,depth,top,groundY,light){
  // Seat even the downhill edge in the rendered terrain triangles.
  let bottom=top-.21
  for(const u of [-.5,0,.5])for(const v of [-.5,0,.5])
    bottom=Math.min(bottom,groundY(x+u*width,z+v*depth)-.21)
  m.box([x,(top+bottom)*.5,z],width,top-bottom,depth,STONE,light)
}

function tower(m,p,side,{path,groundY},phase){
  const [x,y,z]=p,a=x+side*.17
  const cap=y+3.85,base=y-1.24
  footing(m,a,z,.455,.52,base+.15,groundY,.78)
  m.box([a,(cap+base)*.5,z],.31,cap-base,.33,FIXING,.79)
  // A single cross member joins the two posts; the cast saddles on it
  // contain both the span cable and the backstay's first ring.
  if(side<0)m.box([path(z),y+3.55,z],1.82,.25,.33,FIXING,.82)
  const saddle=up(p,rise(z))
  m.box(saddle,.205,.173,.35,FIXING,.93)
  m.box(up(saddle,.088),.176,.046,.33,FIXING,.79)
  const close=z===57
  const bank=close?(side<0?51.63:51.77):(side<0?92.14:92.19)
  const d=close?(side<0?-1.212:1.67):(side<0?-1.58:1.19)
  const xx=path(bank)+d,top=groundY(xx,bank)+.14
  footing(m,xx,bank,.49,.65,top,groundY,.82)
  const socket=[xx,top+.074,bank]
  m.box([xx,top+.012,bank],.307,.055,.36,FIXING,.91)
  m.box(socket,.202,.174,.266,FIXING,.89)
  // A taut stay is not a perfectly straight pole. Its socket and cable
  // are coaxial; the terminal ring sits entirely inside the fixing.
  const stay=t=>up(line(saddle,socket,t),-.12*t*(1-t))
  m.tube([0,.24,.53,.78,1].map(stay),[.054,.054,.053,.052,.051],CABLE,8,.93,0,phase)
  m.tube([.903,.923,.985,1.016].map(stay),[.065,.076,.078,.066],FIXING,8,.92,0,0)
  for(const dx of [-.117,.117])for(const dz of [-.128,.128])
    m.box([xx+dx,top+.044,bank+dz],.042,.041,.041,FIXING,1.04)
}

export function bridgeStation(m,z,env){
  const {path,floor}=env
  const phase=()=>m.R()*11
  for(const side of [-1,1]){
    const rail=at=>[path(at)+side*xRail,floor(at),at],p=rail(z)
    const cableAt=at=>up(rail(at),rise(at))
    const foot=up(p,-.226)
    m.tube([foot,up(p,1.056)],[.026,.024],FIXING,7,.94,0,phase())
    // The sleeve ties the post and hanger through the deck edge into
    // the longitudinal timber. Existing nail meshes align with it.
    m.box(up(p,-.130),.141,.229,.112,FIXING,.82)
    for(const h of [1,.49,-.11]){
      const seed=phase()
      if(z>=railEnd)continue
      const end=rail(z+1),r=h<0?.121:.032
      m.tube([up(p,h),up(end,h)],[r,r],h<0?WOOD:CABLE,7,.98,0,seed)
    }
    if(z===55||z===railEnd){
      for(const h of [1,.49])m.box(up(p,h),.106,.103,.132,FIXING,.93)
    }
    if(z>=57&&z<87){
      const crown=cableAt(z)
      const span=[crown,cableAt(z+.5),cableAt(z+1)]
      m.tube(span,[.055,.055,.055],CABLE,8,.99,0,phase())
      m.tube([foot,crown],[.014,.013],CABLE,5,.91,0,phase())
      if(z>57){
        // A short tapered ferrule hugs the main wire; its small lug
        // catches the hanger from below without a bulky cube.
        m.tube([-.062,-.041,.041,.062].map(d=>cableAt(z+d)),
          [.054,.065,.065,.054],FIXING,8,.87,0,0)
        m.box(up(crown,-.067),.062,.059,.07,FIXING,.88)
      }
    }
    if(z===57||z===87)tower(m,p,side,env,phase())
  }
}
