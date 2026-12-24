// A weathered shelter in the woods. The official photograph is a
// visual reference, not a texture. This is exterior-only artwork.
const WOOD=3,ROOF=11,IRON=22,CONCRETE=60,PLASTER=61,GLASS=62,SIGN=63,SOFFIT=78,ALUMINUM=81,NOTICE=91
const width=5.6,depth=4.32,s=.5224,c=.8527
export function hutGeometry(m,{path,floor,groundY}){
  const z=222.75,x=path(z)+6.20,base=floor(z)-.055
  const center=(u,h,v)=>[x+s*u+c*v,base+h,z-c*u+s*v]
  // Every exterior face owns its trim/material layer. Window openings
  // are real recesses, not a tinted square placed over an opaque block.
  const box=(U,H,V,w,h,d,k,l=.9,pitch=0,soffit=k)=>{
    const P=(u,y,v)=>center(U+u,H+y+v*pitch,V+v)
    const l0=-w/2,r0=w/2,a=-d/2,b=d/2,t=h/2,f=-h/2
    const q=[P(l0,f,a),P(r0,f,a),P(r0,f,b),P(l0,f,b)]
    const o=[P(l0,t,a),P(r0,t,a),P(r0,t,b),P(l0,t,b)]
    m.rect(o[0],o[3],o[2],o[1],k,l)
    m.rect(q[0],q[1],q[2],q[3],soffit,l*(soffit===k?.69:.94))
    for(let i=0;i<4;i++){
      const w=(i+1)%4
      m.rect(q[w],q[i],o[i],o[w],k,l*(i===0?1.:.92))
    }
  }
  const slabTop=.17
  let lo=base-.28
  for(const u of [-width*.54,0,width*.54])for(const v of [-depth*.57,0,depth*.57]){
    const t=center(u,0,v)
    lo=Math.min(lo,groundY(t[0],t[2])-.30)
  }
  const bottom=lo-base,thick=slabTop-bottom
  box(0,bottom+thick*.5,0,width+.41,thick,depth+.36,CONCRETE,.83)
  // Foundation skirt, damp lower facade, and white cement paneling.
  const front=-depth/2
  box(.86,.36,front+.11,3.88,.38,.29,CONCRETE,.814)
  box(-2.46,.36,front+.11,.64,.38,.29,CONCRETE,.814)
  box(-width/2+.13,1.44,.08,.26,2.46,depth-.15,PLASTER,.97)
  box(width/2-.13,1.44,.08,.26,2.46,depth-.15,PLASTER,.98)
  box(0,1.44,depth/2-.12,width,2.46,.24,PLASTER,.87)
  const wall=(u,h,w,d)=>box(u,h,front+.12,w,d,.25,PLASTER,1)
  wall(-2.55,1.58,.48,2.20)
  wall(-.65,1.58,.81,2.20)
  wall(2.50,1.58,.59,2.20)
  wall(.61,.61,3.31,.40)
  // The park reference shows a dark transom above the sliding entrance,
  // distinct from the opaque facade. Leave its real narrow opening.
  wall(.78,2.33,3.58,.54)
  wall(-1.57,2.56,1.12,.08)
  wall(-1.57,2.075,1.12,.066)
  // Split the lower strip for the doorway; the room is not traversable.
  box(-1.57,1.10,front+.133,1.03,1.88,.026,GLASS,.36)
  box(-1.57,2.315,front+.112,1.015,.32,.026,GLASS,.38)
  for(const h of [2.125,2.516])box(-1.57,h,front+.011,1.125,.040,.161,IRON,.83)
  for(const u of [-2.126,-1.037])box(u,2.316,front+.015,.043,.426,.158,IRON,.78)
  box(-1.57,2.065,front+.019,1.16,.062,.267,IRON,.77)
  for(const u of [-2.126,-1.567,-1.037])box(u,1.12,front+.014,.051,1.94,.185,IRON,.76)
  box(-1.30,1.13,front-.092,.034,.17,.039,IRON,.93)
  // A rain-worn two-pane window and a narrower second pane.
  for(const [u,w,h,y] of [[1.07,2.35,1.04,1.49]]){
    // Both dark wired panes are behind the outer seal. The different
    // seats are in the original window recess, not an extension.
    box(u-w*.245,y,front+.106,w*.472,h-.051,.033,GLASS,.55)
    box(u+w*.245,y,front+.080,w*.472,h-.051,.033,GLASS,.62)
    for(const t of [-.5,0,.5])box(u+t*w,y,front-.008,.041,h+.087,.16,IRON,.84)
    for(const t of [-.5,.5])box(u,y+t*h,front-.014,w+.047,.038,.181,IRON,.89)
    for(const t of [-.5,0,.5]){
      const rail=u+t*w
      box(rail,y,front-.094,t===0?.029:.037,h+.053,.015,ALUMINUM,.86)
      if(t)box(rail-(t<0?-.021:.021),y,front-.086,.009,h+.035,.014,ALUMINUM,.70)
    }
    for(const t of [-.5,.5])
      box(u,y+t*h,front-.097,w+.022,.029,.012,ALUMINUM,t>0?.78:.94)
    box(u,y-h*.54,front-.042,w+.155,.070,.27,CONCRETE,.96)
    // Two pale vertical notices adhere to the wired panes in the
    // official photo. Keep the writing visually weathered and unreadable
    // rather than inventing a hiking or facility instruction.
    box(u-w*.32,y+.026,front+.086,.047,.38,.003,NOTICE,.96)
    box(u+w*.34,y-.116,front+.060,.048,.35,.003,NOTICE,.91)
  }
  for(const [u,h,w,d,light] of [[-.26,1.54,.095,.186,.86],[.18,1.56,.084,.184,.91]])
    box(u,h,front-.010,w,d,.006,NOTICE,light)
  // Low concrete roof slab, dark trim, rainwater drip line and the
  // separate shaded ledge over the left entry.
  box(0,2.733,.032,width+.58,.147,depth+.64,CONCRETE,1.04,-.035,SOFFIT)
  box(0,2.826,.019,width+.62,.047,depth+.72,ROOF,.78,-.035)
  box(-1.71,2.668,front-.432,2.43,.104,1.08,CONCRETE,.96,.042,SOFFIT)
  box(-1.71,2.732,front-.475,2.43,.028,1.14,ROOF,.85,.042)
  box(2.53,1.13,-1.84,.047,2.79,.062,IRON,.78)
  // The small covered entrance is enclosed on one side. Its original
  // weather perforations are represented by real openings, not decals.
  const alcove=-2.68,alcoveV=front-.40
  box(alcove,.315,alcoveV,.197,.39,.75,CONCRETE,.86)
  box(alcove,2.126,alcoveV,.185,.89,.75,PLASTER,.95)
  for(const v of [-.318,-.106,.106,.318])box(alcove,1.075,alcoveV+v,.185,1.24,.100,PLASTER,.96)
  for(const h of [.599,.815,1.031,1.247,1.463,1.657])
    box(alcove,h,alcoveV,.182,.077,.63,PLASTER,.91)
  // A small sheltered timber shelf beneath the open ventilation blocks.
  box(-2.27,.721,front-.37,.51,.054,.49,WOOD,.77)
  box(-2.27,.352,front-.37,.50,.041,.43,WOOD,.72)
  for(const u of [-2.49,-2.06])for(const v of [front-.57,front-.17])
    box(u,.365,v,.058,.70,.058,WOOD,.74)
  // Scuffed rainwater conduit follows the foot of the pale outside wall.
  const line=[center(.47,.292,front-.039),center(1.54,.278,front-.052),center(2.29,.272,front-.039)]
  m.tube(line,[.025,.026,.026],IRON,7,.93,0,5.97)
  for(const u of [.59,1.37,2.19])box(u,.29,front-.018,.047,.09,.085,IRON,.81)
  // The sloping concrete forecourt in the park reference carries rain
  // away from the limewashed wall. Seat the join and front edges into
  // the rendered ground rather than putting a floating slab over moss.
  for(const [left,right,outer] of [[-2.62,-1.02,-2.90],[-1.02,.56,-2.79],[.56,2.58,-2.72]]){
    const inside=front+.018,mid=(left+right)*.5,frontH=.057,backH=.081
    const u=[left+.007,right-.007]
    const frontLip=u.map(x=>center(x,frontH,outer))
    const seam=u.map(x=>center(x,backH,inside))
    const footing=p=>[p[0],Math.min(p[1]-.18,groundY(p[0],p[2])-.19),p[2]]
    m.rect(frontLip[0],seam[0],seam[1],frontLip[1],CONCRETE,.94+.029*mid)
    m.rect(frontLip[1],footing(frontLip[1]),footing(frontLip[0]),frontLip[0],CONCRETE,.80)
    m.rect(frontLip[0],footing(frontLip[0]),footing(seam[0]),seam[0],CONCRETE,.78)
    m.rect(seam[1],footing(seam[1]),footing(frontLip[1]),frontLip[1],CONCRETE,.82)
  }
  // Step onto the recessed entrance and bench overlooking the trail.
  box(-1.64,.116,front-.52,1.59,.19,.75,CONCRETE,.96)
  box(-1.67,.025,front-.91,1.79,.19,.40,CONCRETE,.90)
  box(.065,.125,front-.69,1.47,.105,.55,CONCRETE,.91)
  for(const v of [-.172,-.058,.058,.172])
    box(.27,.418+v*.036,front-1.08+v,1.40,.059,.103,WOOD,.89-v*v*.30)
  box(.27,.368,front-1.080,1.38,.093,.325,WOOD,.77)
  for(const u of [-.19,.73]){
    const q=center(u,0,front-1.074)
    const low=Math.min(-.12,groundY(q[0],q[2])-base-.13)
    box(u,(.37+low)*.5,front-1.074,.083,.37-low,.232,WOOD,.74)
  }
  box(-.49,1.92,front-.031,.49,.194,.032,SIGN,.94)
  // Weathered apron meets gravel at actual mesh height, with no paved
  // spur added to the original trail or outside walkable bounds.
  for(let j=0;j<71;j++){
    const u=2.72*Math.sin(j*2.399963),v=front-.72-.66*(.5+.5*Math.cos(j*2.74))
    const q=center(u,0,v),size=.019+.092*(.5+.5*Math.cos(j*239.42))**2.45
    q[1]=groundY(q[0],q[2])-size*.26
    m.rock(q,size,size*.53,size*.86,20,.71+.14*Math.sin(j*8.4),5,.0)
  }
}
