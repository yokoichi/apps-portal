import {packShelfGarden} from './cliff-shelf-garden.js?v=20261224.1'
// Broken granite outcrops inside the view cone from the bridge. All meshes
// overlap the terrain, preserve the river corridor, and live in two tiles.
import {Mesh,groundY,wetBank,random} from './world.js?v=20261221.2'
import {path,floor} from './trail.js?v=7'
const cuts=[
  [1.51,-11.96,1.44,1.13,1.03,.13],[4.66,-12.13,2.69,2.14,1.71,-.27],
  [8.01,-11.94,2.28,2.26,1.67,.19],[12.11,-12.53,1.93,1.88,1.05,.08],
  [16.08,-11.88,1.53,1.63,1.18,-.32],[20.41,-12.43,2.06,2.13,1.23,.33],
  [50.24,-11.88,1.30,1.53,.92,.33],[54.24,-11.64,2.64,2.83,1.14,.12],
  [57.76,-11.91,2.01,1.64,1.39,-.26],[61.45,-11.42,2.16,1.92,1.08,.41],
  // z, signed X, length, rise, breadth, skew. Saddle some between tall trunks.
  [54.02,7.31,2.38,1.73,.93,.33],[58.20,10.87,3.10,3.30,1.72,-.26],
  [60.51,12.85,3.21,3.90,2.55,.41],[63.29,13.71,3.40,4.85,2.39,-.24],
  [65.45,13.4,2.37,2.92,1.96,.31],[68.10,15.63,3.44,3.91,2.33,.50],
  [70.33,16.39,3.98,2.49,2.74,.28],[75.17,16.34,3.15,3.17,1.81,-.19],
  [80.16,15.80,2.83,2.95,1.65,-.30],[85.77,15.01,2.64,2.96,1.93,-.21],
  [58.85,-13.66,3.38,2.98,2.50,.50],[61.24,-15.39,2.86,3.25,2.55,.49],
  [64.60,-16.14,3.32,3.75,2.14,-.08],[67.90,-12.55,2.32,2.20,1.52,.29],
  [71.38,-12.81,2.91,3.62,1.84,-.50],[74.44,-13.85,4.62,4.14,2.99,.12],
  [78.77,-10.77,3.37,2.03,1.98,-.11],[81.73,-9.68,2.2,1.61,1.47,.38],
  [83.55,-10.79,3.51,3.22,1.96,.50],[88.48,-9.59,3.47,3.95,2.43,-.09],
  [89.74,-11.21,4.15,4.61,2.85,-.26],
  [90.34,14.59,2.37,2.02,1.41,-.17],[93.39,14.16,2.17,2.74,1.66,.34],
  [96.37,12.91,2.63,2.44,1.95,-.22],[98.71,12.87,2.22,2.03,1.33,.26],
  [102.68,11.41,2.84,1.51,1.57,-.38],[105.41,12.52,2.00,1.78,1.39,.15]
]
const sides=16,layers=[
 [1.09,-.57,.02],[1.23,-.23,-.01],[1.18,.04,-.04],[1.,.23,-.02],
 [.99,.42,.032],[.88,.46,.10],[.84,.66,.141],[.66,.77,.18],
 [.55,.80,.24],[.36,.94,.26],[.012,1.,.28]
]
const A=Math.abs,S=Math.sin,C=Math.cos
const norm=(x,y,z)=>{const d=Math.hypot(x,y,z)||1;return [x/d,y/d,z/d]}
const allowed=(x,z,ex=.51)=>A(x-path(z))>6.9&&(z>49&&z<109.6||z>0&&z<24)&&!wetBank(x-path(z),z,ex)

export function satsukiCliff(tile,span,{shelfPlants=false}={}){
 const m=new Mesh(40797+tile*77,2750),shelfSites=[]
 if(tile<0||tile===1||tile>4)return m.pack()
 for(const [zz,d,len,height,wide,lean] of cuts){
   if(Math.floor(zz/span)!==tile)continue
   const R=random(Math.round(zz*9157+d*1043)),widths=[],shift=R()*6.28,side=Math.sign(d)
   for(let i=0;i<sides;i++)widths.push(.86+.25*R()+.155*S(i*.91+shift))
   const P=[]
   for(let j=0;j<layers.length;j++){
     const [scale,h,f]=layers[j],row=[]
     for(let i=0;i<sides;i++){
       const a=i*2*Math.PI/sides,r=widths[i]*scale
       const u=Math.sign(C(a))*A(C(a))**.66,v=Math.sign(S(a))*A(S(a))**.72
       const z=zz+v*len*r+lean*u*.93
       const xx=d+u*wide*r+v*lean*len+side*f*wide
       // The inward ends may not intrude into or shade the actual stream.
       const x=path(z)+xx
       const g=groundY(x,z),scar=(.094*S(a*2+shift)+.056*C(a*4.8+j*.17))*scale
       const y=g+(h+scar)*height
       row.push([x,j<2?Math.min(y,g-.23):y,z])
     }
     P.push(row)
   }
   if(!P.every(row=>row.every(p=>allowed(p[0],p[2]))))continue
   const foliage=[],shelves=[]
   const at=m.n
   for(let j=0;j<layers.length;j++)for(let i=0;i<sides;i++){
     const p=P[j][i],a=P[j][(i+1)%sides],b=P[j][(i+sides-1)%sides]
     const low=P[Math.max(0,j-1)][i],high=P[Math.min(j+1,layers.length-1)][i]
     const u=a.map((x,k)=>x-b[k]),v=high.map((x,k)=>x-low[k])
     const n=norm(v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0])
     const next=at+j*sides+(i+1)%sides
     const shade=.64+.19*S(shift+i*.59+zz)+.16*R()+.15*j/layers.length
     const k=m.point(p,n,73,shade,i/sides,j/10)
     if(j)m.cell(k-sides,next-sides,next,k)
     if(shelfPlants&&tile>=2&&j>=5&&j<=9&&n[1]>.39&&n[0]*side<.30&&
        p[2]>50&&p[2]<108&&p[1]>floor(p[2])-2.36&&A(p[0]-path(p[2]))>8.2&& !wetBank(p[0]-path(p[2]),p[2],1.05)){
       const seed=Math.trunc(zz*3571+d*1624+j*987+i*1317)
       const score=n[1]*.46-n[0]*side*.69-.052*A(p[0]-path(p[2]))+.13*S(seed*.162)+.046*(p[1]-floor(p[2]))
       shelves.push({p,n,score,seed,size:1.04+.73*(.5+.5*C(seed*.073)),broadleaf:seed%3!==0})
     }
     if(j>2&&j<10&&n[1]>.37&&R()<.29){
       foliage.push([p,n,R(),R()])
     }
   }
   if(shelves.length){
     shelves.sort((a,b)=>b.score-a.score)
     const first=shelves[0]
     shelfSites.push(first)
     const second=shelves.find(s=>Math.hypot(...s.p.map((v,k)=>v-first.p[k]))>1.56)
     if(second)shelfSites.push({...second,size:second.size*.83})
   }
   for(const [p,n,k,q] of foliage){
     const span=.124+.16*k
     if(!allowed(p[0]-span,p[2]+span)||!allowed(p[0]+span,p[2]-span))continue
     m.tuft(p,n,span,.66+.24*R(),Math.round(1e5*q))
     if(n[1]>.59&&q>.48){
       const b=[p[0]-.016*n[0],p[1]-.023,p[2]-.012*n[2]]
       for(let i=0;i<6;i++){
         const a=i*1.047+9*k,l=(.34+.36*q)*(.68+.44*R())
         m.spray(b,a,l,.49*l,.37*l,i%4===0?6:5,.79+.21*R(),l*.22)
       }
     }
   }
 }
 if(shelfPlants&&tile>=2)packShelfGarden(m,shelfSites,{Mesh,path,groundY,wetBank,random})
 return m.pack()
}
