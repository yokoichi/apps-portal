// The visible structural fittings of Satsuki Bridge. The planks, deck
// profile, navigable strip and riverbed are generated independently.
const WOOD=3,CABLE=7,FIXING=22,ZINC=59,CONCRETE=60
const xRail=.675,railEnd=89
const mainWire=.0365,handWire=.022
const rise=z=>1.24+2.4*((z-72)/15)**2
const up=([x,y,z],by)=>[x,y+by,z]
const line=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t)

function footing(m,x,z,width,depth,top,groundY,light){
  // Seat even the downhill edge in the rendered terrain triangles.
  let bottom=top-.21
  for(const u of [-.5,0,.5])for(const v of [-.5,0,.5])
    bottom=Math.min(bottom,groundY(x+u*width,z+v*depth)-.21)
  m.box([x,(top+bottom)*.5,z],width,top-bottom,depth,CONCRETE,light)
}

function tower(m,p,side,{path,groundY},phase){
  const [x,y,z]=p,a=x+side*.17
  const cap=y+3.85,base=y-1.24,rot=(z*.239+side*.38)
  footing(m,a,z,.502,.60,base+.15,groundY,.80)
  // The reference bridge uses round galvanized posts, a narrow cross
  // beam and flange-mounted feet, not broad dark timber-looking blocks.
  m.tube([base+.106,base+.177,base+.26,y+.25,y+2.54,y+3.72,cap,cap+.018].map(h=>[a,h,z]),
    [.245,.236,.157,.143,.139,.128,.123,.026],ZINC,18,.95,0,rot)
  for(const dx of [-.175,.175])for(const dz of [-.156,.156]){
    const q=[a+dx,base+.194,z+dz]
    m.box(q,.040,.038,.047,FIXING,.93)
    m.tube([up(q,-.066),up(q,.031)],[.013,.012],ZINC,6,.91,0,rot)
  }
  if(side<0){
    // I-section visible from the walkway; both flanges and end plates
    // are separate surfaces which close around the welded supports.
    m.box([path(z),y+3.55,z],1.77,.187,.105,ZINC,.81)
    for(const h of [3.437,3.661])m.box([path(z),y+h,z],1.83,.045,.261,ZINC,.95)
    for(const s of [-1,1]){
      m.box([path(z)+s*.827,y+3.55,z],.057,.258,.267,ZINC,.91)
      for(const h of [3.469,3.625])m.box([path(z)+s*.802,y+h,z-.099],.043,.063,.065,FIXING,.87)
    }
  }
  const saddle=up(p,rise(z))
  m.box(saddle,.213,.175,.35,ZINC,.95)
  m.box(up(saddle,.089),.185,.050,.329,ZINC,1.01)
  // A steel web physically joins the cable saddle to its round post.
  m.box([a-side*.062,saddle[1]-.051,z],.242,.14,.188,ZINC,.88)
  const close=z===57
  const bank=close?(side<0?51.63:51.77):(side<0?92.14:92.19)
  const d=close?(side<0?-1.212:1.67):(side<0?-1.58:1.19)
  const xx=path(bank)+d,top=groundY(xx,bank)+.14
  footing(m,xx,bank,.49,.65,top,groundY,.82)
  const socket=[xx,top+.074,bank]
  m.box([xx,top+.012,bank],.307,.055,.36,ZINC,.91)
  m.box(socket,.202,.174,.266,ZINC,.89)
  // A taut stay is not a perfectly straight pole. Its socket and cable
  // are coaxial; the terminal ring sits entirely inside the fixing.
  const stay=t=>up(line(saddle,socket,t),-.12*t*(1-t))
  m.tube([0,.24,.53,.78,1].map(stay),[.039,.038,.039,.038,.037],CABLE,10,.93,0,phase)
  m.tube([.903,.923,.985,1.016].map(stay),[.041,.052,.054,.044],FIXING,10,.92,0,0)
  for(const dx of [-.117,.117])for(const dz of [-.128,.128])
    m.box([xx+dx,top+.044,bank+dz],.042,.041,.041,FIXING,1.04)
}

// The handline is secured to each round post, not merged through it.
// A tapered galvanized sleeve wraps the wire, with the pin on the outside.
function handlineClip(m,p,side,h){
  const at=(dx,dy,dz)=>[p[0]+side*dx,p[1]+h+dy,p[2]+dz]
  const tone=.71+.065*Math.sin(p[2]*1.63+side*.62+h)
  m.tube([at(0,0,-.062),at(0,0,-.036),at(0,0,.034),at(0,0,.062)],
    [.022,.038,.037,.022],ZINC,8,tone,0,.2)
  // The solid ear bridges the post and pin even when the cable slopes.
  m.box(at(.020,-.015,0),.043,.050,.062,ZINC,tone*.87)
  m.tube([at(.019,-.019,0),at(.041,-.019,0),at(.048,-.019,0),at(.050,-.019,0)],
    [.012,.016,.015,.001],FIXING,6,tone*.90,0,0)
}

export function bridgeStation(m,z,env){
  const {path,floor}=env
  // Keep original chunk RNG sequence for the bank's trees: extra metal
  // hardware uses a station-local phase, not incidental foliage seeds.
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
      const end=rail(z+1)
      if(h<0)m.tube([up(p,h),up(end,h)],[.121,.121],WOOD,7,.98,0,seed)
      else {
        const t=.5+.09*Math.sin(z*.69+side*.38+h)
        const fall=.015+.014*(.5+.5*Math.sin(z*.52+side))
        // Light catenary between the fitted attachment points. A fixed
        // seam clock means individual strands line up across each clip.
        m.tube([up(p,h),up(line(p,end,t),h-fall),up(end,h)],
          [handWire,handWire,handWire],CABLE,10,.98,0,side*.275+h*.62)
      }
    }
    if(z>55&&z<railEnd){
      for(const h of [1,.49])handlineClip(m,p,side,h)
    }
    if(z===55||z===railEnd){
      for(const h of [1,.49])m.box(up(p,h),.087,.084,.114,FIXING,.93)
    }
    if(z>=57&&z<87){
      const crown=cableAt(z)
      const span=[crown,cableAt(z+.5),cableAt(z+1)]
      phase()
      m.tube(span,[mainWire,mainWire,mainWire],CABLE,12,.99,0,side*.446)
      m.tube([foot,crown],[.011,.010],CABLE,6,.91,0,phase())
      if(z>57){
        // A short tapered ferrule hugs the main wire; its small lug
        // catches the hanger from below without a bulky cube.
        m.tube([-.062,-.041,.041,.062].map(d=>cableAt(z+d)),
          [mainWire,.048,.048,mainWire],FIXING,10,.87,0,0)
        m.box(up(crown,-.048),.048,.045,.059,FIXING,.88)
      }
    }
    if(z===57||z===87)tower(m,p,side,env,phase())
  }
}


export function approachRail(m,z,env){
  const {path,floor,groundY}=env,near=z<57
  const edge=q=>near?xRail+.33*(55-q)/4:xRail+.20*(q-89)/4
  for(const s of [-1,1]){
    const at=q=>[path(q)+s*edge(q),floor(q),q]
    const p=at(z),end=at(z+1),seed=z*.773+s*.29
    if(z!==89){
      const anchor=[p[0],Math.min(p[1]-.21,groundY(p[0],p[2])-.179),p[2]]
      m.tube([anchor,up(p,-.08),up(p,1.07),up(p,1.092)],[.083,.073,.070,.045],
        WOOD,10,.81,0,seed)
    }
    for(const h of [.49,1.])m.tube([up(p,h),up(line(p,end,.51),h-.017),up(end,h)],
      [.049,.048,.046],WOOD,8,.88,0,seed)
  }
}
