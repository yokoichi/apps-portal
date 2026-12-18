// A weathered shelter in the woods. The official photograph is a
// visual reference, not a texture. This is exterior-only artwork.
const WOOD=3,ROOF=11,IRON=22,CONCRETE=60,PLASTER=61,GLASS=62,SIGN=63
const width=5.6,depth=4.32,s=.5224,c=.8527
export function hutGeometry(m,{path,floor,groundY}){
  const z=222.75,x=path(z)+6.20,base=floor(z)-.055
  const center=(u,h,v)=>[x+s*u+c*v,base+h,z-c*u+s*v]
  // Every exterior face owns its trim/material layer. Window openings
  // are real recesses, not a tinted square placed over an opaque block.
  const box=(U,H,V,w,h,d,k,l=.9,pitch=0)=>{
    const P=(u,y,v)=>center(U+u,H+y+v*pitch,V+v)
    const l0=-w/2,r0=w/2,a=-d/2,b=d/2,t=h/2,f=-h/2
    const q=[P(l0,f,a),P(r0,f,a),P(r0,f,b),P(l0,f,b)]
    const o=[P(l0,t,a),P(r0,t,a),P(r0,t,b),P(l0,t,b)]
    m.rect(o[0],o[3],o[2],o[1],k,l)
    m.rect(q[0],q[1],q[2],q[3],k,l*.69)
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
  wall(.22,2.33,4.70,.54)
  // Split the lower strip for the doorway; the room is not traversable.
  box(-1.57,1.17,front+.133,1.03,2.03,.026,GLASS,.36)
  box(-1.57,2.19,front+.019,1.16,.062,.267,IRON,.77)
  for(const u of [-2.126,-1.567,-1.037])box(u,1.20,front+.014,.051,2.09,.185,IRON,.76)
  box(-1.30,1.13,front-.092,.034,.17,.039,IRON,.93)
  // A rain-worn two-pane window and a narrower second pane.
  for(const [u,w,h,y] of [[1.07,2.35,1.04,1.49]]){
    box(u,y,front+.105,w-.046,h-.051,.039,GLASS,.64)
    for(const t of [-.5,0,.5])box(u+t*w,y,front-.008,.041,h+.087,.16,IRON,.84)
    for(const t of [-.5,.5])box(u,y+t*h,front-.014,w+.047,.038,.181,IRON,.89)
    box(u,y-h*.54,front-.042,w+.155,.070,.27,CONCRETE,.96)
  }
  // Low concrete roof slab, dark trim, rainwater drip line and the
  // separate shaded ledge over the left entry.
  box(0,2.733,.032,width+.58,.147,depth+.64,CONCRETE,1.04,-.035)
  box(0,2.826,.019,width+.62,.047,depth+.72,ROOF,.78,-.035)
  box(-1.71,2.668,front-.432,2.43,.104,1.08,CONCRETE,.96,.042)
  box(-1.71,2.732,front-.475,2.43,.028,1.14,ROOF,.85,.042)
  box(2.53,1.13,-1.84,.047,2.79,.062,IRON,.78)
  // Entrance step, shallow supported apron and an outdoor bench.
  box(-1.64,.116,front-.52,1.59,.19,.75,CONCRETE,.96)
  box(-1.67,.025,front-.91,1.79,.19,.40,CONCRETE,.90)
  box(.065,.125,front-.69,1.47,.105,.55,CONCRETE,.91)
  for(const y of [.38,.42])box(.27,y,front-1.08,1.40,.058,.29,WOOD,.83)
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
